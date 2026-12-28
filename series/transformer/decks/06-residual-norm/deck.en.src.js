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
const NAR = { p: 'Where it was stuck', i: 'Key insight', e: 'Evidence', l: 'Remaining limits' };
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
const LN = { r: 'fixed-state layer', l: 'local window layer', a: 'full global layer', s: 'gated global layer', n: 'NoPE global layer', m: 'gated + NoPE global layer', q: 'sparse global layer', u: 'global layer (type unknown)', f: 'FFN·MoE layer' };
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
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Placement' },
  { id: 'p3', tag: 'PART 3', name: 'Norm' },
  { id: 'p4', tag: 'PART 4', name: 'Scaling' },
  { id: 'p5', tag: 'PART 5', name: 'Streams' },
  { id: 'p6', tag: 'PART 6', name: 'Depth' },
  { id: 'p7', tag: 'PART 7', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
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
  if (o.rs) s += T(x + m * cs + 10, y - 8, 'row sum', { a: 'start', z: 15, b: 700, c: 'mute' }) + o.rs.map((v, i) => T(x + m * cs + 10, y + i * cs + cs / 2 + 6, v, { a: 'start', z: 17, b: 800, c: o.rsC || 'ink' })).join('');
  if (o.cs) s += T(x - 8, y + n * cs + 24, 'col sum', { a: 'end', z: 15, b: 700, c: 'mute' }) + o.cs.map((v, j) => T(x + j * cs + cs / 2 - 1, y + n * cs + 24, v, { z: 16, b: 800, c: o.csC || 'ink' })).join('');
  return s; };
/* 세로 막대 묶음: vals와 색, 0선 기준 위아래 */
const vbars = (x, y0, bw, gap, vals, sc, c, lab) => vals.map((v, i) => { const h = Math.abs(v) * sc, xx = x + i * (bw + gap);
  return '<rect x="' + xx + '" y="' + (v >= 0 ? y0 - h : y0).toFixed(1) + '" width="' + bw + '" height="' + Math.max(1, h).toFixed(1) + '" rx="3" style="fill:' + c + '"/>' + T(xx + bw / 2, v >= 0 ? y0 - h - 8 : y0 + h + 22, lab ? lab[i] : v.toFixed(2), { z: 16, b: 700 }); }).join('');


/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * decoder 한 층의 residual 경로: 이전 층 출력 → 깊이 가중합 → skip 줄(섞기 행렬 → skip 계수 → ⊕ → 덧셈 뒤 Norm)과
 * branch 줄(stream 읽기 → 입구 Norm → sublayer F → 출구 Norm → branch 계수 → ⊕). Norm 함수와 첫 층 V는 아래에서 들어온다.
 * 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  depth: [40, 180, 120, 48, 'depth sum', [6], 1, 'Σ α · v'], mix: [420, 180, 120, 48, 'mixing', [5], 1, 'n × n'], skip: [600, 180, 120, 48, 'skip coef', [4], 1, 'α > 1'],
  post: [1000, 180, 120, 48, 'post Norm', [2], 1, 'Post-LN'], read: [180, 330, 120, 48, 'read', [5], 1, 'n → 1'], pre: [340, 330, 120, 48, 'in Norm', [2], 0, 'Pre-LN'],
  F: [500, 330, 120, 48, 'sublayer F', 0, 0, 'attn · FFN'], out: [660, 330, 120, 48, 'out Norm', [2], 1, 'Peri-LN'], coef: [820, 330, 120, 48, 'branch coef', [4, 5], 1, 'α · λ · write'],
  prev: [40, 460, 120, 48, 'prev. out', [6], 0, 'incl. embedding'], fn: [340, 460, 120, 48, 'Norm fn', [3], 0, 'LN · RMS · tanh'], v1: [500, 460, 120, 48, 'first V', [6], 1, 'value input'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~6: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Placement', 'post-add Norm moved to branch in · out'], [3, 'PART 3 Norm', 'fewer statistics in the Norm function'], [4, 'PART 4 Scaling', 'branch and skip coefficients'],
    [5, 'PART 5 Streams', 'learned read · mix · write'], [6, 'PART 6 Depth', 'weighted sum of layers, first-layer V']],
  2: [['Pre-LN analysis', ['post', 'pre'], 'post-add LN moved to branch input'], ['Gemma 2 · Peri-LN', ['out'], 'adds a Norm at branch output'], ['OLMo 2', ['pre', 'out'], 'output Norm only, no input Norm']],
  3: [['RMSNorm', ['fn'], 'drops mean subtraction'], ['DyT', ['fn'], 'γ·tanh(αx) + β, no statistics']],
  4: [['ReZero', ['coef'], 'scalar α starting at 0'], ['LayerScale', ['coef'], 'per-channel diag(λ), small ε'], ['DeepNorm', ['skip'], 'skip α > 1, init β < 1']],
  5: [['Hyper-Connections', ['read', 'mix', 'coef'], 'n streams, learned read·mix·write'], ['mHC', ['mix'], 'mixing made doubly stochastic'], ['DeepSeek-V4', ['mix'], 'n = 4, 20 Sinkhorn iters at 1.6T'],
    ['Gated Residuals', ['read', 'mix', 'coef'], 'no mixing, elementwise read gate']],
  6: [['DenseFormer', ['depth'], 'static weighted mean of prior outputs'], ['Value Residual', ['v1'], 'first-layer V into every layer’s V'], ['Attention Residuals', ['depth', 'prev'], 'depth softmax with per-layer query'],
    ['Kimi K3', ['depth', 'prev'], 'Block AttnRes, keeps only 9']] };
/* 고정 선: 이전 층 출력이 깊이 가중합으로 올라가 skip 줄을 지나고, x 240에서 branch 줄로 갈라져 ⊕에서 다시 만난다 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'), lb = (x, y, s, a) => T(x, y, s, { a: a || 'start', z: 15, b: 700, c: 'mute' });
  return B(10, 100, 1220, 470, 'var(--line)', 'var(--soft)', 20) + T(30, 128, 'One decoder layer · residual path', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ar(140, 460, 140, 229) + ar(160, 204, 419, 204) + ar(540, 204, 599, 204) + ar(720, 204, 946, 204) + ar(973, 204, 999, 204) + ar(1120, 204, 1150, 204) + lb(1190, 209, 'next', 'middle')
    + '<circle cx="960" cy="204" r="13" style="fill:var(--card);stroke:var(--mute);stroke-width:2"/>' + T(960, 211, '+', { z: 20, b: 800, c: 'mute' }) + lb(252, 194, 'residual stream')
    + ar(240, 204, 240, 329) + [300, 460, 620, 780].map((x) => ar(x, 354, x + 39, 354)).join('') + ln(940, 354, 960, 354) + ar(960, 354, 960, 218) + ar(420, 460, 420, 379) + ar(590, 460, 590, 379); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 330, sub: 'Structure map',
  foot: ['Green border = box changed by this deck’s papers, number = the PART that changed it. Dashed boxes exist only in some methods. Sublayer F is the same for attention and FFN; layer stacking is omitted.',
    'Green border = box changed by this PART’s papers, number = paper on the right, faded text = box changed in another PART. Dashed boxes exist only in some methods. Sublayer F is the same for attention and FFN; layer stacking is omitted.'] };
/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Residual / Normalization', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Residual /<br>Normalization')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From Post-LN to mHC · Gated Residuals · AttnRes · 5 branches') });

/* ---------- PART 1 개요 ---------- */
{
  const K1 = [['Norm placement', 'Post-LN → Pre-LN → Peri-LN', 'from after the addition to the branch entry and exit'], ['Norm type', 'LayerNorm → RMSNorm → DyT', 'drop mean subtraction, then drop statistics'], ['Branch coefficient', 'ReZero → LayerScale → DeepNorm', 'start from 0 or scale up the skip']];
  const K2 = [['Widening the stream', 'HC → mHC → Gated Residuals', 'adopted by DeepSeek-V4 · Qwen3.8-Next'], ['Retrieval over depth', 'DenseFormer → Value Residual → AttnRes', 'adopted by Kimi K3']];
  const cd = (k, x, y, w, h, gl, d) => cardS({ x, y, w, h, d, cls: gl ? 'gl' : '', head: k[0] }, inner(30, 90, w - 60, 25, k[1], 'b8') + inner(30, 140, w - 60, 22, k[2], gl ? 'b7 g' : 'b5 m'));
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'The residual lineage first stabilized a single stream,\nthen moved on to **changing the aggregation operator A**', short: 'Conclusion', cues: [],
    body: inner(120, 348, 1680, 20, '2017–2022 · Norm and coefficients of a single stream', 'b8 m') + K1.map((k, i) => cd(k, 120 + i * 570, 390, 540, 200, false, .2 + i * .1)).join('')
      + inner(120, 652, 1680, 20, '2024–2026 · the aggregation ' + tex(String.raw`h_{l+1} = A(h_{\le l}, f_l)`) + ' itself', 'b8 g') + K2.map((k, i) => cd(k, 120 + i * 855, 700, 825, 200, true, .5 + i * .1)).join('') });
}
/* 동기 ①: Post-LN 마지막 층 gradient 상한의 L 의존 */
{
  const Ls = [6, 12, 24, 48], x0 = 110, y0 = 40, w = 860, h = 360, Y = (v) => y0 + h - v * h;
  let s = axes(x0, y0, w, h, [], [[0, '0'], [.5, '0.5'], [1, '1']], null, Y, 'Number of layers L', 'L-dependent part of the bound (Post-LN = 1)');
  Ls.forEach((L_, i) => { const cx = x0 + 70 + i * 205, p = 1 / Math.sqrt(L_);
    s += '<rect x="' + cx + '" y="' + Y(1) + '" width="56" height="' + h + '" rx="4" style="fill:' + SUB + '"/>' + '<rect x="' + (cx + 64) + '" y="' + Y(p).toFixed(1) + '" width="56" height="' + (p * h).toFixed(1) + '" rx="4" style="fill:' + NEW + '"/>'
      + T(cx + 92, Y(p) - 10, p.toFixed(2), { z: 18, b: 800, c: 'g' }) + T(cx + 60, y0 + h + 28, 'L = ' + L_, { z: 18, b: 700 }); });
  s += B(x0 + 10, 470, 22, 18, SUB, SUB, 4) + T(x0 + 42, 486, 'Post-LN: independent of L', { a: 'start', z: 18, b: 600 }) + B(x0 + 300, 470, 22, 18, NEW, NEW, 4) + ML(x0 + 332, 486, ['Pre-LN: ', tex(String.raw`1/\sqrt{L}`)], { a: 'start', z: 18, b: 600 });
  slides.push({ part: 'p1', sub: 'Why it matters ① the gradient of Post-LN', short: 'Motivation: gradient',
    title: 'Post-LN has large gradients near the output,\nso **training collapses without warmup**',
    cues: [],
    foot: foot(paper('On Layer Normalization in the Transformer Architecture', 2020, '2002.04745') + ' Theorem 1. ' + tex(String.raw`1/\sqrt{12} = 0.29`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, head: 'How does the last FFN layer’s gradient bound change with L?' }, sv(40, 70, 1000, 500, s))
      + cardS({ x: 1205, y: 352, w: 595, h: 588, d: .4, cls: 'gl', head: 'Bound at initialization' },
        inner(30, 96, 540, 20, 'Post-LN', 'b8 am') + '<div class="abs nw" style="left:30px;top:130px;font-size:26px">' + KT(tex(String.raw`\Big\|\tfrac{\partial \mathcal{L}}{\partial W^{2,L}}\Big\|_F \le O\big(d\sqrt{\ln d}\big)`)) + '</div>'
        + inner(30, 236, 540, 20, 'Pre-LN', 'b8 g') + '<div class="abs nw" style="left:30px;top:270px;font-size:26px">' + KT(tex(String.raw`\Big\|\tfrac{\partial \mathcal{L}}{\partial W^{2,L}}\Big\|_F \le O\big(d\sqrt{\ln d / \class{g}{L}}\big)`)) + '</div>'
        + '<div class="abs" style="left:30px;right:30px;top:380px;border-top:1.5px solid var(--line)"></div>'
        + inner(30, 404, 540, 20, 'Cause: the Jacobian of LN is ' + tex(String.raw`O(\sqrt{d}/\|x\|)`) + '. In Post-LN the LN input has the same size in every layer, so it cannot shrink the gradient', 'b5')) });
}
/* 동기 ②: Pre-LN hidden 크기 */
{
  const x0 = 110, y0 = 40, w = 860, h = 360, X = (l) => x0 + l / 48 * w, Y = (v) => y0 + h - v / 9 * h;
  let s = axes(x0, y0, w, h, [[0, '0'], [12, '12'], [24, '24'], [36, '36'], [48, '48']], [[0, '0'], [3, '3'], [6, '6'], [9, '9']], X, Y, 'Layer l', '');
  s += ML(x0, y0 - 14, [tex(String.raw`\|h_l\| / \sqrt{d}`), ' bound'], { a: 'start', z: 17, b: 700, c: 'mute' });
  s += poly([...Array(49).keys()].map((l) => [X(l), Y(Math.sqrt(1 + 1.5 * l))]), NEW, 4.5) + poly([[X(0), Y(Math.sqrt(1.5))], [X(48), Y(Math.sqrt(1.5))]], SUB, 4.5, true);
  [6, 24, 48].forEach((l) => { const v = Math.sqrt(1 + 1.5 * l); s += dot(X(l), Y(v), NEW) + T(X(l) - 12, Y(v) - 14, v.toFixed(2), { a: 'end', z: 18, b: 800, c: 'g' }); });
  s += T(X(48), Y(Math.sqrt(1.5)) - 14, 'Post-LN 1.22', { a: 'end', z: 18, b: 800, c: 'amber' }) + T(X(40), Y(8.5) + 4, 'Pre-LN', { a: 'end', z: 18, b: 800, c: 'g' });
  slides.push({ part: 'p1', sub: 'Why it matters ② the hidden size of Pre-LN', short: 'Motivation: hidden size',
    title: 'Pre-LN evens out the gradient, but\n**the hidden size grows with depth**',
    cues: [],
    foot: foot('Xiong et al. (arXiv:2002.04745) lemma: Post-LN ' + tex(String.raw`\mathbb{E}\|x\|^2 = \tfrac32 d`) + ', Pre-LN ' + tex(String.raw`\mathbb{E}\|x_l\|^2 \le (1 + \tfrac{3l}{2})d`) + '. Dots computed as ' + tex(String.raw`\sqrt{1 + 1.5l}`) + ' (l = 6, 24, 48).'),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, head: 'How does the hidden size at initialization change with layer l?' }, sv(40, 70, 1000, 500, s))
      + cardS({ x: 1205, y: 352, w: 595, h: 588, d: .4, cls: 'gl', head: 'It grows further during training' },
        '<div class="abs nw" style="left:30px;top:96px;font-size:24px">' + KT(tex(String.raw`\mathrm{Var}(h_{l+1}) = \mathrm{Var}(h_l) + \mathrm{Var}\big(F(\mathrm{Norm}(h_l))\big)`)) + '</div>'
        + inner(30, 160, 540, 20, 'If the output of F follows the size of ' + tex(String.raw`h_l`) + ', the growth can be exponential', 'b5')
        + '<div class="abs" style="left:30px;right:30px;top:270px;border-top:1.5px solid var(--line)"></div>'
        + inner(30, 300, 540, 22, 'Peri-LN observation: in a 3.2B Pre-LN model the top-100 hidden absolute values exceed <b class="am">the FP16 maximum (65,504)</b> by 0.5B tokens', 'b5')) });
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
  s += [['PO', 0, '2016~17', 'Post-LN', '2017 · LN(h + F(h))', 'po'], ['PR', 0, '2019~20', 'Pre-LN analysis', '2020 · h + F(LN(h))', 'po'], ['PE', 0, '2024', 'Gemma 2 · Peri-LN', '2024 · 2025 · entry + exit Norm', 'po'], ['OL', 0, '2025', 'OLMo 2', '2025 · exit Norm only', 'po'],
    ['LN', 1, '2016~17', 'LayerNorm', '2016 · mean · variance', 'ty'], ['RM', 1, '2019~20', 'RMSNorm', '2019 · no mean', 'ty'], ['DY', 1, '2025', 'DyT', '2025 · γ·tanh(αx) + β', 'ty'],
    ['RZ', 2, '2019~20', 'ReZero', '2020 · zero-init scalar α', 'co'], ['LS', 2, '2021', 'LayerScale', '2021 · per-channel diag(λ)', 'co'], ['DN', 2, '2022', 'DeepNorm', '2022 · skip α > 1, init β < 1', 'co'],
    ['HC', 3, '2024', 'Hyper-Connections', '2024 · n streams + learned matrices', 'st'], ['MH', 3, '2025', 'mHC', '2025 · doubly stochastic mixing', 'st'], ['V4', 3, '2026', 'DeepSeek-V4', '2026 · 1.6T', 'st'], ['GR', 3, "2026'", 'Gated Residuals', '2026 · Qwen3.8-Next', 'st'],
    ['DF', 4, '2024', 'DenseFormer', '2024 · static weighted avg of layers', 'de'], ['VR', 4, "2024'", 'Value Residual', '2024 · first-layer V to all layers', 'de'], ['AR', 4, '2026', 'Attention Residuals', '2026 · depth softmax', 'de'], ['K3', 4, "2026'", 'Kimi K3', '2026 · 2.78T', 'de']].map((a) => node.apply(null, a)).join('');
  s += tag('tSW', 0, "2024'", 'exit Norm of Swin v2 (2021)', 'gradient spikes in OLMo-0424') + tag('tTN', 1, "2024'", 'belief (DyT Abstract)', 'Norm layers seen as essential')
    + tag('tPO', 1, '2022', 'Post-LN (branch 1)', 'diverges from 18 layers', 0, 220) + tag('tHC', 3, '2022', 'Pre-LN · Post-LN (branch 1)', 'collapse vs vanishing gradient')
    + tag('tAR', 4, '2025', 'Pre-LN (branch 1)', 'O(L) hidden buries early layers');
  const EL = (x, y, t, a) => T(x, y, t, { a: a || 'start', z: 14, b: 700, c: 'mute' });
  const ax = (id) => N[id].x + 44, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, band = (a, b) => (bot(a) + N[b].y) / 2 + 5;
  const V = (a, b, c, lab, ly) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + EL(ax(a) + 10, ly || band(a, b), lab);
  const D = (a, b) => L(ax(a), bot(a), ax(b), N[b].y - 9, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(ax(b), N[b].y - 10, ax(b), N[b].y - 1, 'var(--mute)', 2);
  const e = V('PO', 'PR', 'var(--ink)', 'big output gradient: warmup needed') + V('PR', 'PE', 'var(--ink)', 'hidden variance grows with depth', Y['2021'] + 28) + D('tSW', 'OL')
    + V('LN', 'RM', SUB, 'mean · variance slow down each step') + D('tTN', 'DY')
    + V('RZ', 'LS', 'var(--mute)', 'scalar α fails to converge in deep ViT')
    + L(N.tPO.x + 220, cy('tPO'), X[2] - 12, cy('tPO'), 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(X[2] - 12, cy('tPO'), X[2] - 1, cy('tPO'), 'var(--mute)', 2)
    + D('tHC', 'HC') + V('HC', 'MH', NEW, 'unconstrained mix: 27B gain ≈ 3000', Y["2024'"] + 28) + V('MH', 'V4', NEW, 'adopted')
    + L(X[3], cy('MH'), X[3] - 30, cy('MH'), 'stroke:' + NEW + ';stroke-width:2.2') + L(X[3] - 30, cy('MH'), X[3] - 30, cy('GR'), 'stroke:' + NEW + ';stroke-width:2.2') + AR(X[3] - 30, cy('GR'), X[3] - 1, cy('GR'), NEW, 2.2)
    + EL(X[3] - 42, cy('GR') + 5, 'mixing reads the state once more', 'end')
    + V('DF', 'VR', BLUE, 'hidden mixing hurts attention') + D('tAR', 'AR') + V('AR', 'K3', BLUE, 'adopted')
    + L(X[4] + W, cy('DF'), X[4] + W + 20, cy('DF'), 'stroke:' + BLUE + ';stroke-width:2.2') + L(X[4] + W + 20, cy('DF'), X[4] + W + 20, cy('AR'), 'stroke:' + BLUE + ';stroke-width:2.2') + AR(X[4] + W + 20, cy('AR'), X[4] + W + 1, cy('AR'), BLUE, 2.2)
    + EL(X[4] + W + 10, band('VR', 'tAR'), 'fixed weights, hard to scale up', 'end');
  const LG = [['po', 'Norm placement'], ['ty', 'Norm type'], ['co', 'Branch coefficient'], ['st', 'Widening the stream'], ['de', 'Retrieval over depth']];
  const lg = LG.map((g, i) => B(80 + i * 260, 628, 28, 24, ST[g[0]][0], ST[g[0]][1], 6) + T(118 + i * 260, 647, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + B(1380, 628, 28, 24, 'var(--mute)', 'none', 6, true) + T(1418, 647, 'Dashed: other branch · belief · external', { a: 'start', z: 17, b: 600 })
    + T(80, 682, 'Selected papers in the same branch · Norm placement: Wang et al. Pre-LN · Sandwich-LN · NormFormer · ResiDual\u2003\u2003Norm type: nGPT\u2003\u2003Branch coefficient: Fixup · SkipInit · Admin', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(80, 706, 'Widening the stream: Frac-Connections · xHC · SimpleHC\u2003\u2003Retrieval over depth: Highway · DenseNet · LAuReL · MUDDFormer · Dual Attention Residuals · MSAR', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each paper solves the limit its predecessor left (arrow labels);\n**from 2024, two branches change A itself**', short: 'Lineage map',
    cues: [cue('How to read', 'Columns are branches. "adopted" marks a production model that uses the method as is')],
    body: svg(120, 318, 1680, 714, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const fig = blk({ pre: 1 });
  const tag = (x, y, n, t) => T(x - 14, y + 6, n + ' ' + t, { a: 'start', z: 18, b: 800, c: 'g' });
  const ann = tag(110, 206, '①', 'place') + tag(196, 206, '②', 'type') + tag(330, 12, '③', 'skip · branch coefficient');
  const sec = (x, n, lab, deep) => { const cw = n === 1 ? 72 : 36, ch = 28, cx = x + 120, yT = 30; let s = T(cx, 18, lab, { z: 18, b: 800 });
    for (let l = 0; l < 4; l++) for (let k = 0; k < n; k++) s += B(cx - n * cw / 2 + k * cw, yT + (3 - l) * ch, cw - 6, ch - 6, deep && l === 3 ? BLUE : n > 1 ? NEW : 'var(--soft2)', deep && l === 3 ? 'var(--bs)' : n > 1 ? 'var(--gs)' : 'var(--card)', 4);
    if (deep) { const xr = cx + cw / 2 - 2, yt = yT + (ch - 6) / 2; [0, 1, 2].forEach((l) => { const yl = yT + (3 - l) * ch + (ch - 6) / 2; s += '<path d="M' + xr + ' ' + yl + ' C' + (xr + 40 + l * 10) + ' ' + yl + ', ' + (xr + 40 + l * 10) + ' ' + yt + ', ' + (xr + 16) + ' ' + yt + '" style="fill:none;stroke:' + BLUE + ';stroke-width:2"/>'; }); s += AR(xr + 18, yt, xr + 2, yt, BLUE, 2); }
    return s + T(cx - n * cw / 2 - 12, yT + 3 * ch + 17, 'l = 1', { a: 'end', z: 14, b: 600, c: 'mute' }) + T(cx - n * cw / 2 - 12, yT + 17, 'l = 4', { a: 'end', z: 14, b: 600, c: 'mute' }); };
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'Every method is read through five slots of one block diagram\nand **a layer × stream cross-section**', short: 'Unified notation',
    cues: [],
    foot: foot(tex(String.raw`h_l`) + ': residual input of layer l, ' + tex(String.raw`f_l = F_l(\mathrm{Norm}(h_l))`) + ': sublayer output, ' + tex(String.raw`n`) + ': number of streams. The block diagram is Pre-LN.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 330, d: .2, head: 'What changes in the block equation ' + tex(String.raw`h_{l+1} = A(h_{\le l},\, f_l)`) + ' of one layer?' },
        sv(60, 84, 640, 230, fig + ann)
        + '<div class="abs" style="left:780px;top:96px;width:860px">' + [['Standard', tex(String.raw`A = h_l + f_l`)], ['④ streams and mixing', tex(String.raw`x_{l+1} = \class{dl_n_n}{H^{res}} \class{dl_n_C}{x_l} + \class{dl_n_1}{H^{post\top}} F(\class{dl_1_n}{H^{pre}} \class{dl_n_C}{x_l})`)], ['⑤ earlier-layer weights', tex(String.raw`h_l = \sum_{i<l} \alpha_{i\to l}\, v_i`)]]
          .map((r, i) => inner(0, [0, 70, 172][i], 300, 21, r[0], i ? 'b8 g' : 'b8') + inner(300, [0, 70, 172][i] - 4, 560, 24, r[1], 'b5 nw')).join('') + '</div>')
      + cardS({ x: 120, y: 700, w: 1680, h: 240, d: .4, cls: 'gl', head: 'Residual stream cross-section: layer l (bottom → top) × stream' },
        sv(160, 78, 1400, 150, sec(0, 1, 'Single stream (①–③)') + sec(500, 4, 'n = 4 streams (④)') + sec(1000, 1, 'Retrieval of earlier layers (⑤)', 1))) });
}
mapSlide(MAPCFG, 'p1', 0, 'The papers changed one layer’s residual path:\n**Norm · coefficients · streams · depth sum**', 'Structure map');

/* ---------- PART 2 Norm 위치 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'The placement branch moved the post-add Norm\n**to the branch input and output**', 'Placement map');
drv({ part: 'p2', sub: 'Pre-LN: derivation', short: 'Pre-LN derivation', steps: 2,
  title: 'Post-LN fails without warmup; moving LN into the branch\nputs **the identity path outside the Norm**',
  head: 'What if Post-LN’s LN moves from after the addition to the branch entry?',
  rows: [[tex(String.raw`h_{l+1} = \mathrm{LN}\big(h_l + F(h_l)\big)\qquad(\text{Post-LN})`), 0, 100],
    [tex(String.raw`h_{l+1} = h_l + F\big(\class{g}{\mathrm{LN}}(h_l)\big)\qquad(\text{Pre-LN})`), 1, 100],
    [tex(String.raw`\frac{\partial h_{l+1}}{\partial h_l} = \underbrace{\class{g}{I}}_{\text{bypasses LN}} + \frac{\partial F(\mathrm{LN}(h_l))}{\partial h_l}`), 2, 130]],
  z: 26, top: 84, lw: 1000, fig: sv(1120, 90, 520, 470, T(260, 14, 'Post-LN', { z: 18, b: 800, c: 'amber' }) + '<g transform="translate(-20,30) scale(.9)">' + blk({ post: 1, nm: 'LN', w: 600, hi: '' }) + '</g>'
    + T(260, 264, 'Pre-LN', { z: 18, b: 800, c: 'g' }) + '<g transform="translate(-20,280) scale(.9)">' + blk({ pre: 1, nm: 'LN', w: 600, hi: 'pre' }) + '</g>'), fw: 520, cues: [],
  nar: [['p', 'Warmup was considered essential for Transformer training, and it slows optimization and adds hyperparameters. On IWSLT14 De-En, Post-LN without warmup reaches BLEU <b class="am">8.45</b>, about 34 with warmup'],
    ['i', 'At initialization, Post-LN’s gradient bound near the last layer is large regardless of L, so large learning rates are unstable. Moving LN into the branch shrinks the bound to ' + tex(String.raw`O(d\sqrt{\ln d / L})`) + ', allowing large learning rates <b class="g">without warmup</b>']],
  foot: foot(paper('On Layer Normalization in the Transformer Architecture', 2020, '2002.04745') + '. BLEU from §3.2 Figure 2(a); 34 is read off the figure.') });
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
  slides.push({ part: 'p2', sub: 'Pre-LN: gradient path', short: 'Pre-LN figure',
    title: 'Post-LN’s gradient passes an LN in every layer;\n**Pre-LN’s passes only the final LN once**',
    cues: [],
    foot: foot('4-layer example.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'How many LNs lie on the path from the loss back to the first layer?' }, sv(150, 110, 1400, 400, s)
      + inner(1160, 150, 460, 22, '<b class="am">4 LNs</b>: a Jacobian multiplies in at every layer', 'b5') + inner(1160, 350, 460, 22, '<b class="g">1 LN</b>: the rest are identity additions', 'b5')) });
}
{
  /* 원리 장: 4층 예시에서 loss → 첫 층 gradient가 지나는 LN 수 */
  const chain = (post) => { const c = post ? SUB : NEW, cc = post ? 'amber' : 'g'; let s = ML(24, 70, [tex(String.raw`h_0`)], { a: 'start', z: 20 }), x = 60;
    const ln = (xx) => B(xx, 40, 56, 44, c, post ? 'var(--soft)' : 'var(--gs)', 8) + T(xx + 28, 70, 'LN', { z: 18, b: 800, c: cc });
    for (let l = 0; l < 4; l++) { s += AR(x, 62, x + 28, 62) + '<circle cx="' + (x + 44) + '" cy="62" r="14" style="fill:var(--card);stroke:var(--mute);stroke-width:2.5"/>' + T(x + 44, 69, '+', { z: 20, b: 800, c: 'mute' })
      + L(x + 44, 76, x + 44, 104, 'stroke:var(--line);stroke-width:2') + T(x + 44, 124, 'F', { z: 15, b: 700, c: 'mute' }); x += 58; if (post) { s += AR(x, 62, x + 24, 62) + ln(x + 26); x += 82; } }
    if (!post) { s += AR(x, 62, x + 24, 62) + ln(x + 26); x += 82; }
    return s + AR(x, 62, x + 30, 62) + T(x + 38, 69, 'loss', { a: 'start', z: 19, b: 700 }) + AR(x + 50, 160, 60, 160, c, 2.5) + T(70, 190, post ? 'the gradient passes 4 LNs' : 'the gradient passes 1 LN', { a: 'start', z: 18, b: 800, c: cc }); };
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  principle({ part: 'p2', sub: 'Pre-LN: vs Post-LN', short: 'Pre-LN comparison', labs: ['Before', 'After', 'Unchanged'],
    title: 'Moving LN from after the add to the branch input\n**reaches the same BLEU at epoch 9 without warmup**', metric: 'Epoch to BLEU ~34',
    B: { h: 'Post-LN: post-add LN, warmup 4,000', fig: chain(1) + lt(250, 'Trained without warmup: BLEU 8.45', 'amber', 21) + lt(290, 'Output-side gradient bound is large, independent of L')
      + ML(24, 340, [tex(String.raw`\|\partial \mathcal{L} / \partial W^{2,L}\|_F \le O\big(d\sqrt{\ln d}\big)`)], { a: 'start', z: 20, c: 'amber' }), v: 15, t: 'epoch 15' },
    A: { h: 'Pre-LN: LN at branch input, no warmup', fig: chain(0) + lt(250, 'No warmup, same lr_max', 'g', 21) + lt(290, 'The rest is identity addition, so the bound shrinks with L')
      + ML(24, 340, [tex(String.raw`\|\partial \mathcal{L} / \partial W^{2,L}\|_F \le O\big(d\sqrt{\ln d / \class{g}{L}}\big)`)], { a: 'start', z: 20 }), v: 9, t: 'epoch 9' },
    keep: 'IWSLT14 De-En · same model · same lr_max 5e−4; only LN placement and warmup (4,000 steps → none) differ',
    foot: foot(paper('On Layer Normalization in the Transformer Architecture', 2020, '2002.04745') + ' §4.1 Figure 4, Theorem 1. 4-layer example. Bars: epoch reaching the same validation loss · BLEU (about 34, read off the figure). Bars start at 0. BLEU 8.45 from §3.2 Figure 2(a).') });
}
{
  const g = T(0, 24, 'Post-LN’s BLEU without warmup?', { a: 'start', z: 18, b: 800, c: 'mute' })
      + hb(330, 50, 640, 44, 34, 0, 36, 'var(--soft2)', 'Post-LN + warmup', 'about 34') + hb(330, 108, 640, 44, 8.45, 0, 36, SUB, 'Post-LN, no warmup', '8.45')
      + T(0, 214, 'Epoch reaching the same validation BLEU (about 34)', { a: 'start', z: 18, b: 800, c: 'mute' })
      + hb(330, 240, 640, 44, 15, 0, 16, 'var(--soft2)', 'Post-LN + warmup 4,000', 'epoch 15') + hb(330, 298, 640, 44, 9, 0, 16, NEW, 'Pre-LN, no warmup', 'epoch 9');
  evid({ part: 'p2', sub: 'Pre-LN: belief and evidence', short: 'Pre-LN evidence',
    title: 'Belief: Transformer training requires warmup\n→ Pre-LN: **same BLEU in 9 epochs without warmup**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'IWSLT14 De-En: changing only warmup and LN placement' }, sv(40, 90, 1100, 360, g)
      + hr(470) + inner(40, 490, 1100, 18, 'Belief (paper Abstract): "one usually needs a carefully designed learning rate warm-up stage … shown to be crucial to the final performance"', 'b5 m')),
    nar: [['e', 'Controlled comparison (IWSLT14 De-En, same lr_max 5e−4): with Post-LN at 4,000 warmup steps and Pre-LN without warmup, Pre-LN’s <b class="g">epoch 9</b> reaches the same validation loss · BLEU as Post-LN’s epoch 15'],
      ['l', 'The paper has no limitations section. Pre-LN’s hidden size bound ' + tex(String.raw`(1 + \tfrac{3l}{2})d`) + ' grows each layer (slide 4), which Peri-LN and AttnRes take up as the problem. DeepNet reports Pre-LN BLEU 0.5–1.0 below a converged Post-LN']],
    foot: foot(paper('On Layer Normalization in the Transformer Architecture', 2020, '2002.04745') + '. Top bars from §3.2 Figure 2(a), bottom bars from §4.1 Figure 4. 34 is read off the figure. Bars start at 0.') });
}
drv({ part: 'p2', sub: 'Gemma 2 · OLMo 2 · Peri-LN: derivation', short: 'Peri-LN derivation', steps: 3,
  title: 'An exit Norm on the branch stops Pre-LN’s hidden blowup,\nso **variance grows linearly with depth**',
  head: 'What if one more Norm is applied to Pre-LN’s branch output?',
  rows: [[tex(String.raw`h_{l+1} = h_l + F\big(\mathrm{Norm}(h_l)\big)\qquad(\text{Pre-LN})`), 0, 100],
    [tex(String.raw`h_{l+1} = h_l + \class{g}{\mathrm{Norm}}\Big(F\big(\mathrm{Norm}(h_l)\big)\Big)\qquad(\text{Gemma 2, Peri-LN})`), 1, 100],
    [tex(String.raw`h_{l+1} = h_l + \class{g}{\mathrm{Norm}}\big(F(\class{am}{h_l})\big)\qquad(\text{OLMo 2: no entry Norm})`), 2, 100],
    [tex(String.raw`\mathrm{Var}(h_{l+1}) \approx \mathrm{Var}(h_l) + \class{g}{\beta_0}\ \Rightarrow\ \underbrace{\mathrm{Var}(h_L) \approx \mathrm{Var}(h_0) + L\beta_0}_{\text{linear in depth}}`), 3, 140]],
  z: 26, top: 84, lw: 1020, fig: sv(1130, 90, 520, 470, T(260, 14, 'Gemma 2 · Peri-LN', { z: 18, b: 800, c: 'g' }) + '<g transform="translate(-20,30) scale(.9)">' + blk({ pre: 1, out: 1, nm: 'Norm', hi: 'out' }) + '</g>'
    + T(260, 264, 'OLMo 2', { z: 18, b: 800, c: 'g' }) + '<g transform="translate(-20,280) scale(.9)">' + blk({ out: 1, nm: 'Norm', hi: 'out' }) + '</g>'), fw: 520,
  cues: [],
  nar: [['p', 'Peri-LN: Pre-LN is also unstable in large models. Hidden variance grows exponentially with depth, and in 3.2B the top-100 hidden absolute values exceed the FP16 maximum by 0.5B tokens. OLMo 2: its predecessor OLMo-0424 had frequent loss · gradient norm spikes, worse in larger models. The Gemma 2 paper only says "To stabilize training"'],
    ['i', 'Peri-LN: the exit Norm holds the variance a branch adds to a near-constant ' + tex(String.raw`\beta_0`) + ', so variance grows <b class="g">linearly with depth</b> and the gradient self-normalizes. The OLMo 2 paper gives no separate reason and cites Swin v2 (Liu et al. 2021) as the source']],
  foot: foot(paper('Gemma 2', 2024, '2408.00118') + ' · ' + paper('2 OLMo 2 Furious', 2025, '2501.00656') + ' · ' + paper('Peri-LN', 2025, '2502.02732') + '. ' + tex(String.raw`\beta_0`) + ': variance of the exit Norm output (set by the learned scale ' + tex(String.raw`\gamma`) + ').') });
{
  const C = [['① After the addition (Post-LN)', { post: 1, nm: 'LN' }, 'Transformer 2017', 'large output-side gradient, warmup required'],
    ['② Branch entry (Pre-LN)', { pre: 1, nm: 'LN' }, 'many decoders since Wang et al. 2019', 'even gradient, hidden grows'],
    ['③ Entry + exit (Peri-LN)', { pre: 1, out: 1, hi: 'out' }, 'Gemma 2 · name and analysis from Peri-LN', 'variance grows linearly with depth'],
    ['④ Exit only', { out: 1, hi: 'out' }, 'OLMo 2 (source: Swin v2)', 'fewer spikes together with QK-Norm']];
  slides.push({ part: 'p2', sub: 'Four Norm positions', short: 'Norm positions',
    title: 'Norm moved from after the sum to branch entry, then exit,\n**splitting the two problems between positions**',
    cues: [],
    foot: foot('The OLMo 2 paper (arXiv:2501.00656) §2.1 states that the exit Norm placement was first proposed by Swin Transformer v2 (Liu et al. 2021).'),
    body: C.map((c, i) => cardS({ x: 120 + (i % 2) * 850, y: 352 + Math.floor(i / 2) * 300, w: 830, h: 282, d: .2 + i * .1, cls: i >= 2 ? 'gl' : '', head: c[0] },
      sv(24, 84, 560, 190, '<g transform="scale(.9)">' + blk(Object.assign({ w: 600, nm: 'Norm' }, c[1])) + '</g>')
      + inner(580, 96, 230, 20, c[2], 'b8') + inner(580, 170, 230, 19, c[3], i >= 2 ? 'b7 g' : 'b5 m'))).join('') });
}

{
  const V = [['400M', 49.69, 51.57], ['1.5B', 53.71, 56.55], ['3.2B', 56.69, 58.56]];
  const g = V.map((v, i) => { const y = i * 112; return hb(160, y, 760, 40, v[1], 40, 60, 'var(--soft2)', v[0] + ' Pre-LN', v[1].toFixed(2)) + hb(160, y + 46, 760, 40, v[2], 40, 60, NEW, 'Peri-LN', v[2].toFixed(2)); }).join('');
  evid({ part: 'p2', sub: 'Peri-LN · OLMo 2 · Gemma 2: evidence', short: 'Peri-LN evidence',
    title: 'Is Pre-LN the safe default? At the same lr,\n**Peri-LN beat Pre-LN at every size from 400M to 3.2B**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Peri-LN Table 1: benchmark average, Pre-LN vs Peri-LN per size' }, sv(60, 84, 1060, 320, g)
      + hr(420) + inner(40, 436, 1100, 18, '<b>OLMo 2</b> (§3.3.2 Figure 7): the reordering alone has no effect ("In isolation, neither of these changes yield good results"); with QK-Norm the gradient spike score goes 0.108 → 0.069. Model size · token count for this figure not confirmed', 'b5')
      + inner(40, 520, 1100, 18, '<b>Gemma 2</b>: no controlled comparison. The paper’s §5 ablations do not cover Norm placement', 'b5')),
    nar: [['e', 'Controlled comparison (400M · 1.5B · 3.2B, DCLM-baseline 30B tokens, 5 seeds, lr 2e−3 for both): average 49.69 → <b class="g">51.57</b>, 53.71 → <b class="g">56.55</b>, 56.69 → <b class="g">58.56</b>. Post-LN 42.45 · 45.49 · 46.45. Diverged checkpoints (mostly Pre-LN) excluded from the average'],
      ['l', 'Peri-LN experiments go up to 3.2B · 30B tokens on DCLM only. OLMo 2’s spike removal (Figure 2) applies 8 measures (reordering · QK-Norm · z-loss etc.) plus data changes at once, so the exit Norm’s share is not isolated']],
    foot: foot(paper('Peri-LN', 2025, '2502.02732') + ' §4.1 Table 1 · ' + paper('2 OLMo 2 Furious', 2025, '2501.00656') + ' · ' + paper('Gemma 2', 2024, '2408.00118') + '. Bars start at 40. Spike score: fraction of values more than 7σ from the moving average of the last 1,000.') });
}

/* ---------- PART 3 Norm 종류 ---------- */
mapSlide(MAPCFG, 'p3', 3, 'The Norm-type branch keeps the Norm’s position\nand **cuts or removes its statistics**', 'Norm map');
drv({ part: 'p3', sub: 'RMSNorm: derivation', short: 'RMSNorm derivation', steps: 2,
  title: 'LayerNorm’s mean and variance slow each step, so\n**RMSNorm drops the mean and divides by RMS only**',
  head: 'What if LayerNorm drops the mean, one of its two statistics?',
  rows: [[tex(String.raw`\mathrm{LN}(x) = \gamma \odot \frac{x - \mu}{\sigma} + \beta,\qquad \mu = \tfrac1d \textstyle\sum_i x_i,\ \ \sigma = \sqrt{\tfrac1d \sum_i (x_i - \mu)^2}`), 0, 120],
    [tex(String.raw`\mathrm{RMSNorm}(x) = \gamma \odot \frac{x}{\class{g}{\mathrm{RMS}(x)}},\qquad \mathrm{RMS}(x) = \sqrt{\tfrac1d \textstyle\sum_i x_i^2}`), 1, 120],
    [tex(String.raw`\mu = 0\ \Rightarrow\ \mathrm{RMS}(x) = \sigma\qquad \underbrace{\text{the two match when the mean is 0}}_{\text{the paper keeps the bias}}`), 2, 130]],
  z: 26, top: 90, cues: [],
  nar: [['p', 'LayerNorm converges in fewer steps, but extra compute per step eats the gain. In GRU RNNSearch, when the baseline loss is 7.0, LayerNorm reaches 5.4 at the same step but <b class="am">5.9 at the same time</b>. The paper says this cost grows with larger, deeper networks'],
    ['i', 'Hypothesis: LayerNorm succeeds because of <b class="g">re-scaling invariance</b>, not re-centering. Mean subtraction does not reduce hidden · gradient variance, so dividing by RMS alone keeps re-scaling invariance']],
  foot: foot(paper('Root Mean Square Layer Normalization', 2019, '1910.07467') + '. Losses under Where it was stuck from the paper’s Figure 1.') });
{
  const x = [1, 2, 3, 6], ln = [-1.069, -0.535, 0, 1.604], rm = [0.283, 0.566, 0.849, 1.697];
  const panel = (px, lab, vals, c, sc, sub) => T(px + 130, 30, lab, { z: 20, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : 'ink' }) + T(px + 130, 56, sub, { z: 16, b: 600, c: 'mute' }) + L(px, 280, px + 260, 280, 'stroke:var(--mute);stroke-width:1.5') + vbars(px + 10, 280, 46, 18, vals, sc, c);
  const s = panel(0, 'Input x', x, 'var(--soft2)', 26, 'mean 3, RMS 3.54') + AR(290, 200, 350, 200) + panel(370, 'LayerNorm', ln, SUB, 80, 'subtracting the mean flips signs') + panel(740, 'RMSNorm', rm, NEW, 80, 'proportional to x, same direction');
  slides.push({ part: 'p3', sub: 'RMSNorm: example vector', short: 'RMSNorm figure',
    title: 'RMSNorm only adjusts the size\nand **keeps the vector’s direction**',
    cues: [],
    foot: foot('Example values, ' + tex(String.raw`\gamma = 1,\ \beta = 0`) + '. ' + tex(String.raw`\mu = 3,\ \sigma = \sqrt{3.5} = 1.87,\ \mathrm{RMS} = \sqrt{12.5} = 3.54`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'What if the same vector x = [1, 2, 3, 6] goes into both Norms? (d = 4)' }, sv(300, 110, 1080, 420, s)) });
}
{
  const g = T(0, 22, 'WMT14 En-De BLEU', { a: 'start', z: 18, b: 800, c: 'mute' })
      + hb(300, 40, 640, 40, 26.6, 0, 30, SUB, 'newstest2014 LayerNorm', '26.6') + hb(300, 86, 640, 40, 26.8, 0, 30, NEW, 'RMSNorm', '26.8')
      + hb(300, 146, 640, 40, 27.7, 0, 30, SUB, 'newstest2017 LayerNorm', '27.7') + hb(300, 192, 640, 40, 27.7, 0, 30, NEW, 'RMSNorm', '27.7')
      + T(0, 284, 'Training time per 1k steps (s)', { a: 'start', z: 18, b: 800, c: 'mute' })
      + hb(300, 302, 640, 40, 248, 0, 260, SUB, 'LayerNorm', '248') + hb(300, 348, 640, 40, 231, 0, 260, NEW, 'RMSNorm', '231 (−6.9%)');
  evid({ part: 'p3', sub: 'RMSNorm: evidence', short: 'RMSNorm evidence',
    title: 'Removing re-centering in a Transformer keeps BLEU the same\nand **cuts time per 1k steps by 6.9%**',
    head: 'Replacing only LayerNorm with RMSNorm in Transformer base', fig: sv(60, 90, 1060, 420, g),
    nar: [['e', 'Controlled comparison (WMT14 En-De, Transformer base, 300K steps, V100): without normalization training fails (BLEU 0). newstest2014 / 2017 BLEU: LayerNorm 26.6 / 27.7, RMSNorm 26.8 / 27.7; per 1k steps 248 s → <b class="g">231 s</b>'],
      ['l', 'RMSNorm is not invariant to every re-centering operation. Transformers have few sequential normalization ops, so the gain is small at 7–9%. The 64% in the abstract’s "7%~64%" is pRMSNorm on image-caption retrieval']],
    foot: foot(paper('Root Mean Square Layer Normalization', 2019, '1910.07467') + ' §6.1 Table 4. Bars start at 0. ' + tex(String.raw`(248 - 231) / 248 = 6.9\%`) + '.') });
}
drv({ part: 'p3', sub: 'DyT: derivation', short: 'DyT derivation', steps: 2,
  title: 'To test the belief that Norm layers are essential, DyT\n**replaces statistics with element-wise γ·tanh(αx) + β**',
  head: 'What if the RMS computed over d elements per token is removed?',
  rows: [[tex(String.raw`\mathrm{RMSNorm}(x) = \gamma \odot \frac{x}{\mathrm{RMS}(x)}\qquad(\text{statistics over } d \text{ elements per token})`), 0, 110],
    [tex(String.raw`\mathrm{DyT}(x) = \gamma \odot \tanh(\class{g}{\alpha}\, x) + \beta\qquad(\alpha:\ \text{learned scalar})`), 1, 110],
    [tex(String.raw`\alpha = 1:\ \ [0.5,\ 1,\ 3,\ 10] \mapsto [0.46,\ 0.76,\ 0.995,\ \class{g}{1.00}]`), 2, 110]],
  z: 26, top: 90, lw: 1040, fig: sv(1140, 100, 500, 450, (() => { const X = (v) => 40 + (v + 4) / 8 * 420, Y = (v) => 200 - v * 140;
    return L(40, 200, 460, 200, 'stroke:var(--line);stroke-width:1.5') + L(250, 40, 250, 360, 'stroke:var(--line);stroke-width:1.5')
      + poly([[X(-1.1), Y(-1.1)], [X(1.4), Y(1.4)]], 'var(--mute)', 3, true) + poly([...Array(81).keys()].map((k) => { const v = -4 + k * .1; return [X(v), Y(Math.tanh(v))]; }), NEW, 5)
      + T(X(1.5), Y(1.4) - 6, 'y = x', { a: 'start', z: 17, b: 700, c: 'mute' }) + T(X(4), Y(1) - 14, 'tanh(x)', { a: 'end', z: 18, b: 800, c: 'g' }) + T(250, 420, 'linear near 0, large values to ±1', { z: 17, b: 700, c: 'mute' }); })()), fw: 500, cues: [],
  nar: [['p', 'Belief: "Normalization layers are ubiquitous in modern neural networks and have long been considered essential" (paper Abstract). The paper sets out to test this belief'],
    ['i', 'In a trained Transformer, LN input–output in deep layers traces a tanh-like S curve. Mimicking this shape (linear near 0, squashing large values) with element-wise ' + tex(String.raw`\tanh(\alpha x)`) + ' keeps the Norm’s role <b class="g">without statistics</b>']],
  foot: foot(paper('Transformers without Normalization', 2025, '2503.10622') + '. The last line is an example computed with ' + tex(String.raw`\tanh`) + '.') });
{
  const X = (v) => 80 + (v + 8) / 16 * 1000, Y = (v) => 240 - v * 90;
  let s = axes(80, 40, 1000, 400, [[-8, '−8'], [-4, '−4'], [0, '0'], [4, '4'], [8, '8']], [[-2, '−2'], [0, '0'], [2, '2']], X, Y, 'Norm input x', 'Norm output');
  [[1, 'σ = 1'], [2, 'σ = 2'], [4, 'σ = 4']].forEach((t, k) => { const sg = t[0]; s += poly([[X(-2 * sg), Y(-2)], [X(2 * sg), Y(2)]], 'var(--mute)', 3); });
  s += T(X(1.2), Y(-1.2), 'Gray lines: tokens with σ = 1, 2, 4', { a: 'start', z: 19, b: 700, c: 'mute' }) + T(X(1.2), Y(-1.2) + 30, 'slopes 1, 1/2, 1/4', { a: 'start', z: 18, b: 600, c: 'mute' });
  s += poly([...Array(161).keys()].map((k) => { const v = -8 + k * .1; return [X(v), Y(2 * Math.tanh(v / 2))]; }), NEW, 5) + T(X(-7), Y(1.2), '2·tanh(x/2)', { a: 'start', z: 19, b: 800, c: 'g' });
  slides.push({ part: 'p3', sub: 'DyT: why tanh', short: 'DyT figure',
    title: 'Collect lines whose slope 1/σ differs per token, and\n**the Norm’s input–output forms an S curve**',
    cues: [],
    foot: foot('Example: three tokens with mean 0, each token’s elements within ±2σ. Green is a reference curve.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'What does input–output look like when three tokens of different variance share a Norm?' }, sv(260, 60, 1160, 500, s)) });
}

{
  const G3 = [['ViT-B top-1 (%)', 82.3, 82.5, 100, (v) => v.toFixed(1)], ['ViT-L top-1 (%)', 83.1, 83.6, 100, (v) => v.toFixed(1)], ['LLaMA 7B zero-shot average', .513, .513, .6, (v) => v.toFixed(3)]];
  const g = G3.map((r, i) => { const y = i * 126; return T(0, y + 18, r[0], { a: 'start', z: 18, b: 800, c: 'mute' }) + hb(200, y + 30, 760, 34, r[1], 0, r[3], SUB, 'LN', r[4](r[1])) + hb(200, y + 70, 760, 34, r[2], 0, r[3], NEW, 'DyT', r[4](r[2])); }).join('');
  evid({ part: 'p3', sub: 'DyT: belief and evidence', short: 'DyT evidence',
    title: 'Belief: Norm layers are essential for deep networks\n→ DyT: **swap only LN for tanh: same recipe, same results**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Replacing only LN with DyT under the same recipe · hyperparameters' }, sv(60, 84, 1060, 370, g)
      + hr(470) + inner(40, 490, 1100, 18, 'Belief (paper §1): Norm layers are "widely regarded as crucial, if not indispensable"', 'b5 m')),
    nar: [['e', 'Controlled comparison (only LN swapped): ImageNet-1K top-1 ViT-B 82.3 → 82.5, ViT-L 83.1 → 83.6. LLaMA 7B (Pile 200B tokens) average of 15 zero-shot tasks / loss 0.513 / 1.59 → 0.513 / 1.60, similar for 13B–70B. Norm-free alternatives (ViT-B, Table 9): Fixup 77.2, SkipInit 74.1, σReparam 82.5, <b class="g">DyT 82.8</b>'],
      ['l', 'Cannot directly replace BatchNorm in classic networks such as ResNet. Not faster than Norm models when properly compiled. LLMs need the α init tuned to width and a learned scalar added after the embedding']],
    foot: foot(paper('Transformers without Normalization', 2025, '2503.10622') + ' Table 1 · Table 4 · Table 9. Bars start at 0.') });
}

/* ---------- PART 4 초기화·스케일 ---------- */
mapSlide(MAPCFG, 'p4', 4, 'The scaling branch changes, instead of the Norm,\n**the branch and skip coefficients**', 'Scaling map');
drv({ part: 'p4', sub: 'ReZero: derivation', short: 'ReZero derivation', steps: 3,
  title: 'Deep Transformers diverge without warmup · LN, so ReZero\n**makes the initial network the identity with α starting at 0**',
  head: 'What if the branch size starts at 0 instead of using a Norm?',
  rows: [[tex(String.raw`h_{l+1} = h_l + F(h_l)`), 0, 100],
    [tex(String.raw`h_{l+1} = h_l + \class{g}{\alpha_l}\, F(h_l),\qquad \alpha_l = 0\ \text{at init}`), 1, 100],
    [tex(String.raw`\text{at init: } h_{l+1} = h_l\ \Rightarrow\ \underbrace{h_L = h_0}_{\text{identity regardless of depth}}`), 2, 130],
    [tex(String.raw`\text{toy: } x_L = (1 + \class{g}{\alpha} w)^L x_0,\qquad J = (1 + \alpha w)^L`), 3, 110]],
  z: 26, top: 84, lw: 1000, fig: sv(1130, 100, 500, 440, '<g transform="translate(-20,40) scale(.9)">' + blk({ coef: 'α', hi: 'coef' }) + '</g>' + T(250, 300, 'one α, no Norm', { z: 18, b: 700, c: 'g' })), fw: 500, cues: [],
  nar: [['p', 'Deep networks propagate signals poorly, so gradients vanish · explode exponentially with depth, and deep Transformers needed warmup · LayerNorm · auxiliary losses. Even a 12-layer Post-Norm Transformer <b class="am">diverges</b> without warmup'],
    ['i', 'Multiplying the branch by a zero-initialized α makes the initial network the identity, so signals are preserved regardless of depth (dynamical isometry). In the toy, with α = 0 the learning rate shrinks only <b class="g">polynomially</b> with depth (exponentially with α = 1)']],
  foot: foot(paper('ReZero is All You Need: Fast Convergence at Large Depth', 2020, '2003.04887') + '. The toy is the paper’s eq. (5): width 1, all layers share ' + tex(String.raw`w`) + ' and ' + tex(String.raw`\alpha`) + '.') });
{
  const x0 = 110, y0 = 30, w = 1000, h = 400, X = (l) => x0 + l / 32 * w, Y = (v) => y0 + h - Math.log10(v) / 10 * h;
  let s = axes(x0, y0, w, h, [[0, '0'], [8, '8'], [16, '16'], [24, '24'], [32, '32']], [[1, '1'], [100, '10²'], [1e4, '10⁴'], [1e6, '10⁶'], [1e8, '10⁸'], [1e10, '10¹⁰']], X, Y, 'Depth L', '');
  s += ML(x0, y0 - 14, ['Signal gain ', tex(String.raw`(1 + \alpha w)^L`), ', w = 1 (log axis)'], { a: 'start', z: 17, b: 700, c: 'mute' });
  [[1, SUB, 'α = 1 (standard residual)', 'amber'], [.1, 'var(--mute)', 'α = 0.1', 'mute'], [0, NEW, 'α = 0 (ReZero init)', 'g']].forEach((t) => { const a = t[0];
    s += poly([...Array(33).keys()].map((l) => [X(l), Y(Math.pow(1 + a, l))]), t[1], a === 0 ? 5 : 4) + dot(X(32), Y(Math.pow(1 + a, 32)), t[1])
      + T(X(32) + 14, Y(Math.pow(1 + a, 32)) + 6, t[2] + ': ' + (a === 1 ? '4.3 × 10⁹' : a === .1 ? '21.1' : '1'), { a: 'start', z: 18, b: 800, c: t[3] }); });
  slides.push({ part: 'p4', sub: 'ReZero: depth and signal gain', short: 'ReZero figure',
    title: 'At 32 layers, α = 1 amplifies the signal 4.3 billion times\nwhile **α = 0 keeps it at 1×**',
    cues: [],
    foot: foot(tex(String.raw`2^{32} = 4.3 \times 10^9`) + ', ' + tex(String.raw`1.1^{32} = 21.1`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'How does the input → output signal gain change as L grows?' }, sv(90, 80, 1500, 490, s)) });
}
{
  /* 원리 장: 같은 ReZero 블록에서 α 초기값만 1과 0 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const fig = (a) => '<g transform="translate(40,10) scale(.8)">' + blk({ coef: 'α = ' + a, hi: a ? '' : 'coef' }) + '</g>' + lt(214, 'toy: width 1, w = 1 in every layer, signal gain at 32 layers')
    + ML(24, 268, [a ? tex(String.raw`(1 + \alpha w)^{32} = 2^{32} = 4.3 \times 10^9`) : tex(String.raw`(1 + \alpha w)^{32} = 1^{32} = 1`)], { a: 'start', z: 24, c: a ? 'amber' : 'g' });
  principle({ part: 'p4', sub: 'ReZero: α init comparison', short: 'ReZero comparison', labs: ['Before', 'After', 'Unchanged'],
    title: 'Starting branch coefficient α at 0 instead of 1\n**cuts iterations to 1.2 BPB to 8,800**', metric: 'Iterations to 1.2 BPB',
    B: { h: 'α starts at 1: full branch from the start', fig: fig(1) + lt(320, 'The signal grows exponentially with depth', 'amber', 21), v: 14506, t: '14,506' },
    A: { h: 'α starts at 0: the initial net is the identity', fig: fig(0) + lt(320, 'The signal stays at 1× at any depth', 'g', 21), v: 8800, t: '8,800' },
    keep: '12-layer Transformer · enwiki8 · 1.2 BPB target are the same; only α’s initial value changes from 1 to 0',
    foot: foot(paper('ReZero is All You Need: Fast Convergence at Large Depth', 2020, '2003.04887') + ' §6.2 Table 3. Signal gain: the toy of the paper’s Eq. (5) with w = 1 (example). Bars start at 0. Same table: Post-Norm + warmup 13,690, Pre-Norm 17,765, Post-Norm without warmup diverges.') });
}
{
  const R = [['Post-Norm + warmup', 13690, 'var(--soft2)'], ['Pre-Norm', 17765, 'var(--soft2)'], ['ReZero α = 1', 14506, SUB], ['ReZero α = 0', 8800, NEW]];
  const g = T(0, 22, '12 layers, iterations to reach 1.2 BPB on enwiki8', { a: 'start', z: 18, b: 800, c: 'mute' })
    + R.map((r, i) => hb(280, 44 + i * 60, 700, 44, r[1], 0, 19000, r[2], r[0], r[1].toLocaleString('en-US'))).join('')
    + T(266, 44 + 4 * 60 + 29, 'Post-Norm, no warmup', { a: 'end', z: 18, b: 700 }) + T(280, 44 + 4 * 60 + 29, 'diverged', { a: 'start', z: 18, b: 800, c: 'amber' })
    + T(0, 378, '64 layers: Transformer · warmup · α = 1 all diverge; only α = 0 reaches 1.11 BPB', { a: 'start', z: 18, b: 800, c: 'g' });
  evid({ part: 'p4', sub: 'ReZero: evidence', short: 'ReZero evidence',
    title: 'Without warmup, ReZero converged 1.56× faster at 12 layers\nand **was the only one to converge at 64**',
    head: 'Changing only the residual form in the same Transformer', fig: sv(60, 90, 1060, 420, g),
    nar: [['e', 'Controlled comparison (12-layer Transformer, enwiki8, iterations to 1.2 BPB): Post-Norm + warmup 13,690, Pre-Norm 17,765, ReZero α = 1 14,506, <b class="g">α = 0 8,800</b> (1.56×). At 64 layers only α = 0 reaches 1.11 BPB'],
      ['l', 'Residual weights need a small constant learning rate, otherwise training easily diverges. LayerScale writes that vanilla ReZero does not converge in deep ViTs even with tuned hyperparameters, and DeepNet reports divergence at 18 layers in half precision']],
    foot: foot(paper('ReZero is All You Need: Fast Convergence at Large Depth', 2020, '2003.04887') + ' §6.2 Table 3 · §6.3 Table 4. Bars start at 0. ' + tex(String.raw`13690 / 8800 = 1.56`) + '.') });
}
drv({ part: 'p4', sub: 'LayerScale: derivation', short: 'LayerScale derivation', steps: 2,
  title: 'A scalar α fails to converge in deep ViTs, so LayerScale\n**starts a per-channel diagonal matrix at small values**',
  head: 'What if ReZero’s single scalar differs per channel?',
  rows: [[tex(String.raw`h_{l+1} = h_l + \alpha_l\, F(h_l)\qquad(\text{ReZero: scalar})`), 0, 100],
    [tex(String.raw`h_{l+1} = h_l + \class{dl_d_d}{\class{g}{\mathrm{diag}(\lambda_{l,1}, \dots, \lambda_{l,d})}}\, \class{dl_d_1}{F\big(\mathrm{Norm}(h_l)\big)}`), 1, 110],
    [tex(String.raw`\lambda_{l,i} = \varepsilon:\ \ \underbrace{0.1}_{\text{depth}\le 18},\ \ \underbrace{10^{-5}}_{\text{depth } 24},\ \ \underbrace{10^{-6}}_{\text{deeper}}`), 2, 140]],
  z: 26, top: 90, lw: 980, fig: sv(1120, 100, 500, 440, '<g transform="translate(-20,40) scale(.9)">' + blk({ pre: 1, coef: 'diag(λ)', hi: 'coef' }) + '</g>' + T(250, 300, 'keeps Pre-Norm + per-channel coefficients', { z: 18, b: 700, c: 'g' })), fw: 500, cues: [],
  nar: [['p', 'Trained on ImageNet alone, deeper ViTs bring no gain. The DeiT recipe does not converge beyond 18 layers without hyperparameter tuning (DeiT-S fails at 24 · 36 layers), and vanilla ReZero · Fixup <b class="am">do not converge</b> even with tuning'],
    ['i', 'Initializing the diagonal coefficients small keeps the branch contribution small at first; the paper sees the freedom of a separate coefficient <b class="g">per channel</b> as the decisive advantage over a scalar. It assumes the gain is mainly in optimization']],
  foot: foot(paper('Going deeper with Image Transformers (CaiT)', 2021, '2103.17239') + '. The paper’s eq. (4).') });
{
  const f = [2, -1, 3, .5], rz = f.map((v) => v * .1), lam = [.1, .5, .01, 1], ls = f.map((v, i) => v * lam[i]);
  const panel = (px, lab, vals, c, sub) => T(px + 120, 24, lab, { z: 20, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : 'ink' }) + T(px + 120, 50, sub, { z: 16, b: 600, c: 'mute' }) + L(px, 220, px + 250, 220, 'stroke:var(--mute);stroke-width:1.5') + vbars(px + 10, 220, 44, 18, vals, 38, c);
  const s = panel(0, 'Branch output F', f, 'var(--soft2)', 'example d = 4') + AR(270, 200, 330, 200) + panel(350, 'ReZero α = 0.1', rz, SUB, 'every channel ×0.1') + AR(620, 200, 680, 200) + panel(700, 'LayerScale', ls, NEW, 'λ = [0.1, 0.5, 0.01, 1]');
  slides.push({ part: 'p4', sub: 'LayerScale: per-channel coefficients', short: 'LayerScale figure',
    title: 'LayerScale opens the branch separately per channel,\n**shutting some channels and passing others as is**',
    cues: [],
    foot: foot('λ is an example assuming post-training values. Output is ' + tex(String.raw`\lambda_i f_i`) + ': ' + tex(String.raw`[0.2, -0.5, 0.03, 0.5]`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'What if the same branch output is multiplied by a scalar vs per-channel coefficients?' }, sv(320, 120, 1040, 420, s)) });
}
{
  const R = [['tuned drop rate', 81.9, 'var(--soft2)'], ['ReZero', 81.6, 'var(--soft2)'], ['T-Fixup', 82.1, 'var(--soft2)'], ['Fixup', 82.4, 'var(--soft2)'], ['scalar α = ε', 81.6, SUB], ['LayerScale', 82.9, NEW]];
  const g = R.map((r, i) => hb(240, i * 62, 740, 44, r[1], 80, 83.5, r[2], r[0], r[1].toFixed(1))).join('');
  evid({ part: 'p4', sub: 'LayerScale: evidence', short: 'LayerScale evidence',
    title: 'In 36-layer DeiT-S, per-channel λ reached 82.9%,\n**ahead of the scalar with the same ε at 81.6%**',
    head: 'ImageNet-1K top-1 (%), DeiT-S depth 36, 300 epochs', fig: sv(60, 100, 1060, 400, g),
    nar: [['e', 'Controlled comparison (ImageNet-1K, DeiT-S, 300 epochs, depth 36): LN and warmup restored for the compared methods. Scalar with the same ε 81.6 → per-channel <b class="g">82.9</b>, Fixup 82.4. At depth 36 the residual branch norm averages 20% of the main path norm'],
      ['l', 'LayerScale weights can be merged into the preceding matrix, so they add no expressivity. The per-depth drop rate formula does not generalize to other widths']],
    foot: foot(paper('Going deeper with Image Transformers (CaiT)', 2021, '2103.17239') + ' §4.1.2 Table 1. Bars start at 80.') });
}
drv({ part: 'p4', sub: 'DeepNorm: derivation', short: 'DeepNorm derivation', steps: 3,
  title: 'Post-LN diverges from 18 layers, so DeepNorm\n**scales the skip up by α and the branch init down by β**',
  head: 'How to stop exploding updates in deep layers while keeping Post-LN?',
  rows: [[tex(String.raw`h_{l+1} = \mathrm{LN}\big(h_l + F(h_l)\big)`), 0, 100],
    [tex(String.raw`h_{l+1} = \mathrm{LN}\big(\class{g}{\alpha}\, h_l + F(h_l)\big),\qquad \alpha > 1`), 1, 100],
    [tex(String.raw`W_V,\ W_O,\ W_{\mathrm{FFN}}\ \text{init gain } \class{am}{\beta} < 1\qquad(W_Q, W_K\text{: } 1)`), 2, 100],
    [tex(String.raw`M\text{-layer decoder:}\ \ \alpha = (2M)^{1/4},\ \ \beta = (8M)^{-1/4}`), 3, 110]],
  z: 26, top: 84, lw: 1000, fig: sv(1130, 100, 500, 440, '<g transform="translate(-20,40) scale(.9)">' + blk({ post: 1, skip: 'α', nm: 'LN', hi: 'skip' }) + '</g>' + T(250, 300, 'Post-LN + skip coefficient α', { z: 18, b: 700, c: 'g' })), fw: 500, cues: [],
  nar: [['p', 'Pre-LN is stable but its large lower-layer gradients hurt quality; Post-LN training becomes unstable as depth grows. On WMT-17 En-De, vanilla Post-LN <b class="am">diverges from 18L-18L</b>. No prior method reached 1,000 layers'],
    ['i', 'Post-LN’s instability comes from exploding model updates early in training. Scaling the skip up by α and part of the init down by β bounds the update by <b class="g">a constant independent of depth</b>, giving Post-LN’s quality with Pre-LN’s stability']],
  foot: foot(paper('DeepNet: Scaling Transformers to 1,000 Layers', 2022, '2203.00555') + '. Encoder-decoder uses a separate formula.') });
{
  const M = [6, 24, 100, 1000], A = M.map((m) => Math.pow(2 * m, .25)), Bt = M.map((m) => Math.pow(8 * m, -.25));
  let s = T(0, 24, 'Decoder layers M', { a: 'start', z: 18, b: 700, c: 'mute' });
  M.forEach((m, i) => { const y = 60 + i * 96; s += T(0, y + 34, 'M = ' + m, { a: 'start', z: 21, b: 800 })
    + '<rect x="170" y="' + y + '" width="' + (A[i] * 70).toFixed(1) + '" height="24" rx="4" style="fill:' + NEW + '"/>' + T(170 + A[i] * 70 + 10, y + 20, 'α = ' + A[i].toFixed(2), { a: 'start', z: 18, b: 800, c: 'g' })
    + '<rect x="170" y="' + (y + 32) + '" width="' + (Bt[i] * 700).toFixed(1) + '" height="24" rx="4" style="fill:' + SUB + '"/>' + T(170 + Bt[i] * 700 + 10, y + 52, 'β = ' + Bt[i].toFixed(3), { a: 'start', z: 18, b: 800, c: 'amber' }); });
  slides.push({ part: 'p4', sub: 'DeepNorm: α · β by depth', short: 'DeepNorm figure',
    title: 'Plugging M = 1000 into the decoder-only formula gives\na 6.7× skip and **a 0.11× branch init**',
    cues: [],
    foot: foot(tex(String.raw`\alpha = (2M)^{1/4},\ \beta = (8M)^{-1/4}`) + ' computed as an example. M = 1000: ' + tex(String.raw`2000^{1/4} = 6.69`) + ', ' + tex(String.raw`8000^{-1/4} = 0.106`) + '. The paper’s 1000-layer model (OPUS-100 translation) uses the encoder-decoder formula.'),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, head: 'What are α and β for each number of layers M?' }, sv(50, 90, 960, 470, s))
      + cardS({ x: 1205, y: 352, w: 595, h: 588, d: .4, cls: 'gl', head: 'Bound on model updates' },
        '<div class="abs nw" style="left:30px;top:100px;font-size:24px">' + KT(tex(String.raw`\|\Delta F\| \le \sum_{i=1}^{2N} \frac{\sqrt{v_i^2 + w_i^2}}{\class{g}{\alpha}}\, \|\theta_i^* - \theta_i\|`)) + '</div>'
        + inner(30, 200, 540, 21, 'Post-LN (α = 1): accumulates per layer to <b class="am">O(N)</b>', 'b5')
        + inner(30, 270, 540, 21, 'DeepNorm: β handles ' + tex(String.raw`v_i, w_i`) + ' and α the denominator, bounding it <b class="g">by a constant</b>', 'b5')
        + '<div class="abs" style="left:30px;right:30px;top:380px;border-top:1.5px solid var(--line)"></div>'
        + inner(30, 404, 540, 20, tex(String.raw`v_i, w_i`) + ': constants set by the weights of the i-th sublayer', 'b5 m')) });
}

{
  const D = ['6L-6L', '18L-18L', '50L-50L', '100L-100L'], PL = [27.0, 28.1, 28.0, 27.4], DN = [27.8, 28.8, 29.0, 28.9];
  const x0 = 110, w = 860, h = 330, X = (i) => x0 + 80 + i * 230, Y = (v) => 40 + h - (v - 26.5) / 3 * h;
  let g = axes(x0, 40, w, h, D.map((d, i) => [i, d]), [[27, '27'], [28, '28'], [29, '29']], X, Y, 'Number of layers (encoder-decoder)', 'BLEU');
  g += poly(PL.map((v, i) => [X(i), Y(v)]), 'var(--mute)', 4) + PL.map((v, i) => dot(X(i), Y(v), 'var(--mute)') + T(X(i), Y(v) + 30, v.toFixed(1), { z: 17, b: 700, c: 'mute' })).join('')
    + poly(DN.map((v, i) => [X(i), Y(v)]), NEW, 4.5) + DN.map((v, i) => dot(X(i), Y(v), NEW) + T(X(i), i ? Y(v) - 16 : Y(v) + 30, v.toFixed(1), { z: 17, b: 800, c: 'g' })).join('')
    + dot(X(0), Y(28.1), SUB, 8) + T(X(0), Y(28.1) - 16, 'Post-LN 28.1', { z: 17, b: 800, c: 'amber' }) + T(X(1), Y(26.75), 'Post-LN: diverges from 18L', { z: 17, b: 800, c: 'amber' })
    + T(X(3) + 20, Y(28.9) + 6, 'DeepNet', { a: 'start', z: 18, b: 800, c: 'g' }) + T(X(3) + 20, Y(27.4) + 6, 'Pre-LN', { a: 'start', z: 18, b: 800, c: 'mute' });
  evid({ part: 'p4', sub: 'DeepNorm: evidence', short: 'DeepNorm evidence',
    title: 'Is Pre-LN the safe default? At 100 layers\n**DeepNet’s 28.9 beat Pre-LN’s 27.4**',
    head: 'WMT-17 En-De, increasing only depth at the same hyperparameters', fig: sv(40, 80, 1100, 460, g),
    nar: [['e', 'Controlled comparison (WMT-17 En-De, base size, same hyperparameters for all, BLEU 6L / 18L / 50L / 100L): Post-LN 28.1 / diverged, Admin 27.9 / 28.8 / diverged, ReZero 26.9 / diverged, Pre-LN 27.0 / 28.1 / 28.0 / 27.4, DeepNet 27.8 / 28.8 / 29.0 / <b class="g">28.9</b>. Headline: a 200-layer 3.2B beats the 48-layer 12B M2M-100 by 5 BLEU'],
      ['l', 'All experiments are machine translation (Tables 1–3), so the paper gives no effect on decoder-only LMs']],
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
mapSlide(MAPCFG, 'p5', 5, 'The stream branch widens the residual to n streams\nand **learns read · mix · write**', 'Stream map');
drv({ part: 'p5', sub: 'Hyper-Connections: derivation', short: 'HC derivation', steps: 3,
  title: 'To escape the Pre-Norm vs Post-Norm seesaw, HC uses\n**learned matrices to read, write and mix n streams**',
  head: 'What if the residual stream grows from one row to n rows?',
  rows: [[tex(String.raw`h_{l+1} = h_l + F(h_l),\qquad h_l \in \mathbb{R}^{1 \times C}`), 0, 100],
    [tex(String.raw`x_l \in \mathbb{R}^{\class{g}{n} \times C}\qquad(n \text{ streams stacked as a matrix})`), 1, 100],
    [tex(String.raw`x_{l+1} = \underbrace{\class{dl_n_n}{\class{g}{H^{res}_l}}\, \class{dl_n_C}{x_l}}_{\text{mix}} + \underbrace{\class{dl_n_1}{\class{g}{H^{post\top}_l}}\, F(\class{dl_1_n}{\class{g}{H^{pre}_l}}\, \class{dl_n_C}{x_l})}_{\text{read and write}}`), 2, 150],
    [tex(String.raw`n = 1,\ \text{all } 1 \Rightarrow \text{standard residual}`), 3, 110]],
  z: 26, top: 84, lw: 1060, fig: sv(1180, 100, 440, 440, (() => { let s = T(200, 14, 'n = 4 streams', { z: 18, b: 800 });
    for (let k = 0; k < 4; k++) s += B(40, 40 + k * 50, 300, 38, NEW, 'var(--gs)', 6) + T(190, 66 + k * 50, 'stream ' + (k + 1), { z: 17, b: 700 }) + dimsvg(352, 67 + k * 50, ['1', 'C'], 26, 'start');
    return s + AR(190, 240, 190, 300, 'var(--mute)') + ML(206, 280, [TX.Hpre, ' to one row'], { a: 'start', z: 16, b: 700, c: 'mute' }) + B(40, 306, 300, 38, 'var(--soft2)', 'var(--card)', 6) + T(190, 332, 'F input', { z: 17, b: 700 }) + dimsvg(352, 333, ['1', 'C'], 26, 'start'); })()), fw: 440, cues: [],
  nar: [['p', 'Residual variants sit on a seesaw between vanishing gradients and representation collapse. With Pre-Norm, deep-layer representations become alike (collapse); Post-Norm brings vanishing gradients back. The paper calls them "two ends of a seesaw"'],
    ['i', 'Let the network learn connection strengths instead of the designer fixing them, and use several streams to split long-range preservation from local transformation. <b class="g">With n = 1</b> it cannot escape the seesaw']],
  foot: foot(paper('Hyper-Connections', 2024, '2409.19606') + '. Two forms: static (SHC) and input-dependent (DHC).') });
{
  const s = T(0, 24, '4 streams of layer l', { a: 'start', z: 18, b: 700, c: 'mute' })
    + [0, 1, 2, 3].map((k) => B(0, 44 + k * 60, 150, 46, NEW, 'var(--gs)', 6) + ML(75, 74 + k * 60, [TX.x[k]], { z: 19, b: 800 })).join('')
    + AR(160, 160, 242, 160) + T(198, 146, '×', { z: 22, b: 800, c: 'mute' })
    + ML(364, 24, [TX.Hres, ' (e.g., unconstrained)'], { z: 18, b: 800, c: 'amber' }) + mat(244, 44, HR, 60, SUB, { mx: 1.2, fmt: (v) => v.toFixed(1), rs: ['1.2', '1.3', '1.0', '1.5'], rsC: 'amber' })
    + AR(540, 160, 608, 160) + B(610, 120, 260, 80, 'var(--soft2)', 'var(--card)', 8) + T(740, 154, 'next-layer stream', { z: 19, b: 800 }) + ML(740, 182, ['+ F output written via ', TX.Hpost], { z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p5', sub: 'HC: mixing matrix', short: 'HC figure',
    title: 'HC’s mixing matrix has no row-sum constraint,\nso **each layer can grow or shrink a stream**',
    cues: [],
    foot: foot(tex(String.raw`H^{res}`) + ' values are an example. Costs for OLMo-1B-DHC×4: parameters from the paper (arXiv:2409.19606) Table 7, FLOPs Table 8, training memory Table 9 (8 GPUs).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Mixing 4 streams with ' + tex(String.raw`H^{res}`) + ': what is each stream’s total?' }, sv(60, 110, 1080, 420, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, cls: 'gl', head: 'Cost (n = 4)' },
        [['FLOPs', '+0.2%'], ['Training memory', '+26.1%'], ['Extra parameters', '0.03%']].map((r, i) => inner(30, 100 + i * 120, 420, 20, r[0], 'b5 m') + inner(30, 132 + i * 120, 420, 30, r[1], i === 1 ? 'b8 am' : 'b8')).join('')
        + inner(30, 470, 420, 19, 'The main cost is activations storing n× the stream', 'b5')) });
}
{
  const g = T(0, 22, 'V2 eval loss (lower is better)', { a: 'start', z: 18, b: 800, c: 'mute' })
      + hb(260, 40, 720, 42, 2.811, 2.75, 2.83, 'var(--soft2)', 'baseline', '2.811') + hb(260, 92, 720, 42, 2.819, 2.75, 2.83, SUB, 'DHC×1', '2.819') + hb(260, 144, 720, 42, 2.781, 2.75, 2.83, NEW, 'DHC×4', '2.781')
      + T(0, 248, 'Downstream average', { a: 'start', z: 18, b: 800, c: 'mute' })
      + hb(260, 266, 720, 42, 62.5, 60, 65, 'var(--soft2)', 'baseline', '62.5') + hb(260, 318, 720, 42, 63.8, 60, 65, NEW, 'DHC×4', '63.8');
  evid({ part: 'p5', sub: 'HC: evidence', short: 'HC evidence',
    title: 'In OLMo-1B, HC with 4 streams lowered the loss,\nwhile **1 stream (DHC×1) was actually worse**',
    head: 'OLMo-1B, 500B tokens, changing only the residual', fig: sv(60, 90, 1060, 400, g),
    nar: [['e', 'Controlled comparison (OLMo-1B, 500B tokens): V2 loss / V3 loss / downstream average are baseline 2.811 / 2.544 / 62.5, DHC×4 <b class="g">2.781 / 2.515 / 63.8</b>; DHC×1’s V2 loss is 2.819. In OLMoE-1B-7B it reaches the same loss 1.8× faster and ARC-C goes 41.8 → 47.8'],
      ['l', 'Training memory grows 26.1% at n = 4. The mHC paper reports that an unconstrained ' + TX.Hres + ' causes a loss surge around 12k steps and a composite gain of about 3000 at 27B']],
    foot: foot(paper('Hyper-Connections', 2024, '2409.19606') + ' Tables 1 · 2 · 6, memory from Table 9. Top bars start at 2.75, bottom bars at 60.') });
}
drv({ part: 'p5', sub: 'mHC: derivation', short: 'mHC derivation', steps: 3,
  title: 'HC’s mixing matrices blow up across depth, so mHC\n**projects them to doubly stochastic to stop growth**',
  head: 'What if HC’s ' + tex(String.raw`H^{res}`) + ' is constrained to row and column sums of 1?',
  rows: [[tex(String.raw`x_{l+1} = \class{dl_n_n}{H^{res}_l}\, \class{dl_n_C}{x_l} + \class{dl_n_1}{H^{post\top}_l} F(\class{dl_1_n}{H^{pre}_l} \class{dl_n_C}{x_l})\qquad(\text{HC})`), 0, 100],
    [tex(String.raw`H^{res}_l = \class{g}{\mathrm{Sinkhorn}}\big(\exp(\tilde H^{res}_l)\big) \in \mathcal{M}\qquad(20\text{ iterations})`), 1, 100],
    [tex(String.raw`\mathcal{M} = \{H \ge 0,\ \class{dl_n_n}{H}\class{dl_n_1}{\mathbf{1}} = \mathbf{1},\ \class{dl_1_n}{\mathbf{1}^\top} \class{dl_n_n}{H} = \mathbf{1}^\top\}\ \Rightarrow\ \underbrace{\|H\|_2 \le 1,\ \ \class{dl_n_n}{H_L} \cdots \class{dl_n_n}{H_1} \in \mathcal{M}}_{\text{products stay in the set}}`), 2, 140],
    [tex(String.raw`H^{pre} = \class{am}{\sigma}(\tilde H^{pre}) \in (0,1),\qquad H^{post} = \class{am}{2\sigma}(\tilde H^{post}) \in (0,2)`), 3, 110]],
  z: 26, top: 84, lw: 1080, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: 'Birkhoff polytope' }, inner(24, 80, 380, 20, 'The set of nonnegative matrices with row and column sums of 1. Its vertices are permutation matrices', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'n = 4, 30 layers (27B)' }, inner(24, 80, 380, 20, 'Experimental setup of the mHC paper. A DeepSeek-V3-style MoE', 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', 'HC’s ' + TX.Hres + ' is an unconstrained learned matrix, so the direct path between layers is their product, not the identity. At 27B, HC shows a loss surge around 12k steps and unstable gradient norms, and the composite gain reaches <b class="am">about 3000</b>'],
    ['i', 'Keeping ' + TX.Hres + ' in the set of doubly stochastic matrices gives spectral norm ≤ 1, and products stay in the set, so it <b class="g">does not grow when composed over depth</b>. In the paper’s ablation most of HC’s gain comes from ' + TX.Hres + ' (it alone gives loss −0.022, all three −0.027), so this matrix must be kept']],
  foot: foot(paper('mHC: Manifold-Constrained Hyper-Connections', 2025, '2512.24880') + '. ' + tex(String.raw`\tilde H`) + ': static parameters + an input-dependent term (a projection of RMSNormed ' + tex(String.raw`\mathrm{vec}(x_l)`) + ').') });
{
  const lab = [TX.eH, '① column normalize', '② row normalize', '20 iterations'];
  const RS = [['5.94', '6.07', '5.45', '6.67'], ['0.99', '1.02', '0.92', '1.08'], ['1', '1', '1', '1'], ['1', '1', '1', '1']];
  const CS = [['6.07', '5.94', '5.58', '6.54'], ['1', '1', '1', '1'], ['1.00', '1.00', '1.02', '0.98'], ['1', '1', '1', '1']];
  let s = '';
  SK.forEach((M, k) => { const x = k * 400; s += Gs(k, ML(x + 120, 20, [lab[k]], { z: 20, b: 800, c: k === 3 ? 'g' : 'ink' })
    + mat(x, 50, M, 58, k === 3 ? NEW : k === 0 ? SUB : 'var(--mute)', { mx: k ? .5 : 3.32, fmt: (v) => k ? v.toFixed(2) : v.toFixed(1), rs: RS[k], cs: CS[k], rsC: k >= 2 ? 'g' : 'ink', csC: k === 1 || k === 3 ? 'g' : 'ink' })
    + (k > 0 ? AR(x - 100, 166, x - 48, 166) : '')); });
  slides.push({ part: 'p5', sub: 'Sinkhorn-Knopp example', short: 'Sinkhorn figure', steps: 3,
    title: 'Sinkhorn alternately normalizes column and row sums to 1\nand **converges to a matrix where both sums are 1**',
    cues: [],
    foot: foot('Starts from the example ' + tex(String.raw`\tilde H`) + ' on the HC slide. Column normalization ' + tex(String.raw`M_{ij} / \sum_i M_{ij}`) + ', row normalization ' + tex(String.raw`M_{ij} / \sum_j M_{ij}`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'Normalizing an example 4 × 4 matrix step by step: what are the row and column sums?' }, sv(90, 120, 1540, 400, s)) });
}
{
  /* 원리 장: HC 그림 장의 예시 H^res와 Sinkhorn 20회 결과(SK[3]) */
  const lt = (y, t, c, z) => T(350, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const hd = ML(24, 30, [TX.Hres, ' (example)'], { a: 'start', z: 18, b: 800, c: 'mute' });
  principle({ part: 'p5', sub: 'mHC: vs HC', short: 'mHC comparison', labs: ['Before', 'After', 'Unchanged'],
    title: 'Constraining mixing rows and columns to sum to 1\n**cuts the 27B composite gain from ~3000 to ~1.6**', metric: 'Max composite gain (27B)',
    B: { h: 'HC: unconstrained mixing matrix', fig: hd + mat(76, 60, HR, 56, SUB, { mx: 1.2, fmt: (v) => v.toFixed(1), rs: ['1.2', '1.3', '1.0', '1.5'], cs: ['1.3', '1.2', '1.1', '1.4'], rsC: 'amber', csC: 'amber' })
      + lt(120, 'Row sums 1.0 to 1.5', 'amber', 21) + lt(160, 'Products over layers grow or shrink') + lt(230, '27B: loss surge near 12k steps', 'amber', 19) + lt(266, 'Gradient norm also unstable'), v: 3000, t: 'about 3000' },
    A: { h: 'mHC: doubly stochastic via Sinkhorn', fig: hd + mat(76, 60, SK[3], 56, NEW, { mx: .5, fmt: (v) => v.toFixed(2), rs: ['1', '1', '1', '1'], cs: ['1', '1', '1', '1'], rsC: 'g', csC: 'g' })
      + lt(120, 'Row and column sums all 1', 'g', 21) + lt(160, 'Spectral norm ≤ 1, closed under products') + lt(230, 'Gradient norm as stable as baseline', 'g', 19) + lt(266, '20 Sinkhorn iters: about 1.6, not 1'), v: 1.6, t: 'about 1.6' },
    keep: '27B MoE (DeepSeek-V3 style) and n = 4 streams are the same; the difference is the doubly stochastic constraint on ' + TX.Hres,
    foot: foot(paper('mHC: Manifold-Constrained Hyper-Connections', 2025, '2512.24880') + ' Figures 3 · 7. Matrices: the HC slide’s example and its 20-iteration Sinkhorn result (column sums computed from the example). Bars: maximum composite mapping gain (approx.). Bars start at 0. mHC also bounds ' + TX.Hpre + ' · ' + TX.Hpost + ' with σ · 2σ.') });
}
{
  const V = [['BBH', 43.8, 48.9, 51.0], ['DROP', 47.0, 51.6, 53.9]], C = [['baseline', 'var(--soft2)'], ['HC', SUB], ['mHC', NEW]];
  const g = V.map((v, k) => T(0, k * 190 + 22, v[0], { a: 'start', z: 19, b: 800, c: 'mute' }) + C.map((c, i) => hb(200, k * 190 + 40 + i * 48, 760, 40, v[i + 1], 40, 56, c[1], c[0], v[i + 1].toFixed(1))).join('')).join('');
  evid({ part: 'p5', sub: 'mHC: evidence', short: 'mHC evidence',
    title: 'At 27B, mHC held HC’s gain of about 3000 to about 1.6\nand **beat HC on BBH · DROP**',
    head: '27B MoE (n = 4), changing only the residual', fig: sv(60, 100, 1060, 400, g),
    nar: [['e', 'Controlled comparison (27B, DeepSeek-V3-style MoE, n = 4): final loss −0.021 vs baseline, and unlike HC the gradient norm is as stable as the baseline. Maximum composite gain: HC about 3000, mHC with 20 Sinkhorn iterations <b class="g">about 1.6</b>. Training time overhead 6.7%'],
      ['l', 'Sinkhorn stops at 20 iterations, so the composite gain is about 1.6, not 1, and the study centers on the n = 4 · 20-iteration setting. Gated Residuals points out that ' + TX.Hres + ' reads the residual state once more per block, adding memory traffic']],
    foot: foot(paper('mHC: Manifold-Constrained Hyper-Connections', 2025, '2512.24880') + ' Figures 5 · 7, Table 4. Bars start at 40.') });
}
{
  const R = [['Config', 'V4-Pro', 'V4-Flash'], ['Total / active', '1.6T / 49B', '284B / 13B'], ['Streams n', '4', '4'], ['Sinkhorn iterations', '20', '20']];
  slides.push({ part: 'p5', sub: 'DeepSeek-V4: adopting mHC', short: 'DeepSeek-V4',
    title: 'HC is unstable in deep stacks, so DeepSeek-V4 put mHC\n**into a 1.6T model with n = 4 and 20 Sinkhorn iterations**',
    cues: [],
    foot: foot(paper('DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence', 2026, '2606.19348') + '. I/O element counts are the mHC paper’s fused kernel figures (with n = 4: ' + tex(String.raw`(3n+1)C = 13C`) + ' → ' + tex(String.raw`(n+1)C = 5C`) + ', ' + tex(String.raw`3nC = 12C`) + ' → ' + tex(String.raw`nC = 4C`) + ').'),
    body: table(120, 352, [250, 180, 180], R, 62, 20, (i, j) => i === 1 && j === 1, .2)
      + cardS({ x: 120, y: 640, w: 650, h: 300, d: .35, head: 'Overhead cut to 6.7% of a 1F1B stage' }, [['fused kernel', 'H computation with RMSNorm, and mixing with writing, each in one kernel'], ['recompute', 'recompute most inter-layer hidden states and Norm inputs, keep heavy ops']].map((r, i) => inner(30, 90 + i * 90, 170, 21, r[0], 'b8 g') + inner(200, 90 + i * 90, 420, 20, r[1], 'b5')).join(''))
      + cardS({ x: 795, y: 352, w: 505, h: 588, d: .5, head: 'HBM elements, fused kernel' }, sv(30, 100, 450, 460,
        hbar(0, 20, 80, 300, 'read', 1, '13C', 'var(--soft2)') + hbar(0, 76, 80, 300, '', 5 / 13, '5C', NEW, 1)
        + hbar(0, 170, 80, 300, 'write', 1, '12C', 'var(--soft2)') + hbar(0, 226, 80, 300, '', 4 / 12, '4C', NEW, 1)
        + B(0, 320, 22, 18, 'var(--soft2)', 'var(--soft2)', 4) + T(32, 336, 'separate', { a: 'start', z: 18, b: 600 }) + B(180, 320, 22, 18, NEW, NEW, 4) + T(212, 336, 'fuse', { a: 'start', z: 18, b: 600 })
        + T(0, 390, 'C: hidden width.', { a: 'start', z: 17, b: 600, c: 'mute' }) + T(0, 418, 'for the kernel fusing post · residual paths', { a: 'start', z: 17, b: 600, c: 'mute' })))
      + NC(1325, 352, 475, 588, [['p', 'HC grows more unstable the deeper it is stacked'],
        ['i', 'mHC’s doubly stochastic constraint keeps the signal from growing even in deep stacks'],
        ['e', '<b class="g">No controlled comparison</b> (no mHC on/off, HC or Sinkhorn-count results). Headline: Pro · Flash use n = 4, 20 iterations, overhead 6.7% of a 1F1B stage (as in mHC’s 27B)'],
        ['l', 'mHC adds activation memory and pipeline traffic']]) });
}
drv({ part: 'p5', sub: 'Gated Residuals: derivation', short: 'GR derivation', steps: 3,
  title: 'Reading the mixing matrix costs extra, so Gated Residuals\n**drops mixing and makes reading an element-wise gate**',
  head: 'What if mHC’s stream mixing matrix is removed?',
  rows: [[tex(String.raw`x_{l+1} = \class{dl_n_n}{H^{res}} \class{dl_n_C}{x_l} + \class{dl_n_1}{H^{post\top}} F(\class{dl_1_n}{H^{pre}} \class{dl_n_C}{x_l})\qquad(\text{mHC})`), 0, 100],
    [tex(String.raw`\hat R_i = \mathrm{RMSNorm}(R_i; \gamma_i),\qquad x = \frac{1}{n} \sum_{i=1}^{n} \class{g}{G_i} \odot \hat R_i`), 1, 110],
    [tex(String.raw`R_i' = \class{am}{R_i} + \class{g}{s_i}\, y,\qquad y = F(x),\ \ s = 2\sigma(\cdot) \in (0, 2)^n`), 2, 100],
    [tex(String.raw`G = \sigma\Big(\class{dl_n.d_r}{W_u}\, \mathrm{SiLU}\big(\tfrac1n \class{dl_r_n.d}{W_d}\, \class{dl_n.d_1}{\mathrm{vec}(\hat R)}\big)\Big) \in \mathbb{R}^{n \times d},\quad r = d/8`), 3, 120]],
  z: 25, top: 84, lw: 1080, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: 'Amber: streams kept as is' }, inner(24, 80, 380, 20, 'Without ' + tex(String.raw`H^{res}`) + ', each stream is not mixed and is added to its own value', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'Merged with GatedNorm' }, inner(24, 80, 380, 20, 'The sigmoid self-gate after RMSNorm is reused as is for reading the widened streams', 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', 'With widened streams, decode is dominated by memory traffic, and mHC’s ' + TX.Hres + ' <b class="am">reads the whole residual state once more</b> per block. It also needs a separate constraint, which can cause instability. The paper faults HC · mHC only on cost'],
    ['i', 'Read resolution matters more than write. Making reads per branch · per channel helps, while the same change to writes barely does; once reads · writes are expressive enough, <b class="g">n×n mixing adds nothing</b>']],
  foot: foot(paper('On the Design of Qwen3.8-Next Architecture', 2026, '2608.30320') + ' eqs. (30)–(34). ' + tex(String.raw`n = 4`) + ', one GR module per attention and MLP block.') });
{
  const col = (x, gr) => { let s = T(x + 210, 20, gr ? 'Gated Residuals' : 'mHC', { z: 21, b: 800, c: gr ? 'g' : 'ink' });
    for (let k = 0; k < 4; k++) s += B(x, 50 + k * 46, 120, 36, 'var(--soft2)', 'var(--card)', 5) + ML(x + 60, 74 + k * 46, [TX.R[k]], { z: 17, b: 700 });
    s += AR(x + 126, 120, x + 176, 120) + B(x + 180, 82, 150, 76, gr ? NEW : 'var(--soft2)', gr ? 'var(--gs)' : 'var(--card)', 8) + ML(x + 255, 114, gr ? ['gate G'] : [TX.Hpre], { z: 19, b: 800, c: gr ? 'g' : 'ink' }) + dimsvg(x + 250, 143, gr ? ['4', 'd'] : ['1', '4'], 21, 'end') + T(x + 258, 142, gr ? 'elem.' : 'scalar', { a: 'start', z: 15, b: 600, c: 'mute' })
      + AR(x + 336, 120, x + 376, 120) + B(x + 380, 96, 60, 48, 'var(--soft2)', 'var(--card)', 8) + T(x + 410, 128, 'F', { z: 19, b: 800 })
      + L(x + 410, 144, x + 410, 300, 'stroke:var(--mute);stroke-width:3') + AR(x + 410, 300, x + 332, 300) + L(x + 180, 300, x + 60, 300, 'stroke:var(--mute);stroke-width:3') + AR(x + 60, 300, x + 60, 226) + B(x + 180, 268, 150, 64, gr ? NEW : 'var(--soft2)', gr ? 'var(--gs)' : 'var(--card)', 8) + ML(x + 255, 298, [gr ? TX.s : TX.Hpost], { z: 19, b: 800, c: gr ? 'g' : 'ink' }) + dimsvg(x + 250, 323, ['4'], 21, 'end') + T(x + 258, 322, 'scalar', { a: 'start', z: 15, b: 600, c: 'mute' });
    s += gr ? B(x, 360, 330, 64, SUB, 'var(--soft)', 8, true) + ML(x + 165, 398, ['no ', TX.Hres, ': streams kept'], { z: 18, b: 800, c: 'amber' })
      : B(x, 360, 330, 64, 'var(--soft2)', 'var(--card)', 8) + ML(x + 150, 388, [TX.Hres], { z: 19, b: 800 }) + dimsvg(x + 178, 389, ['4', '4'], 21, 'start') + T(x + 165, 412, 'reads the whole state once more', { z: 15, b: 600, c: 'mute' });
    return s; };
  slides.push({ part: 'p5', sub: 'mHC vs Gated Residuals', short: 'GR figure',
    title: 'Gated Residuals drops the mixing matrix, so\n**it reads the residual state once less per block**',
    cues: [],
    foot: foot('d: hidden width.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'With the same 4 streams, what does the reading, writing and mixing?' }, sv(140, 90, 1440, 450, col(0, 0) + L(700, 20, 700, 430, 'stroke:var(--line);stroke-width:2') + col(820, 1))) });
}

{
  const R = [['Pre-norm', 50.91, 'var(--soft2)'], ['mHC (static)', 52.49, 'var(--soft2)'], ['mHC (dynamic)', 54.47, SUB], ['Gated Residuals', 54.66, NEW]];
  const g = R.map((r, i) => hb(260, 20 + i * 76, 720, 50, r[1], 48, 56, r[2], r[0], r[1].toFixed(2))).join('');
  evid({ part: 'p5', sub: 'Gated Residuals: evidence', short: 'GR evidence',
    title: 'At 25B-A3B · 560B tokens, GR without a mixing matrix\n**matched mHC (dynamic)**',
    head: 'Average of 9 benchmarks, 25B-A3B MoE with only the residual changed', fig: sv(60, 110, 1060, 360, g),
    nar: [['e', 'Controlled comparison (25B-A3B MoE, 560B tokens, ' + tex(String.raw`n_r = 4`) + '): loss Pre-norm 1.617, mHC (static) 1.596, mHC (dynamic) 1.594, <b class="g">GR 1.590</b>. The paper says "at this scale the two perform comparably". At 28 layers GR (1.762) has the same final loss as Full AttnRes (1.762)'],
      ['l', 'Sparsifying to read only the top-2 branches kept pretraining metrics nearly the same but clearly hurt quality after post-training. Larger ' + tex(String.raw`n_r`) + ' was not explored due to memory cost, and the parity with mHC holds only at this scale']],
    foot: foot(paper('On the Design of Qwen3.8-Next Architecture', 2026, '2608.30320') + ' §2.2 Tables 5 · 6. Bars start at 48.') });
}

/* ---------- PART 6 깊이 방향 검색 ---------- */
mapSlide(MAPCFG, 'p6', 6, 'The depth branch replaced the layer input\nwith **a weighted sum of earlier outputs**', 'Depth map');
drv({ part: 'p6', sub: 'DenseFormer: derivation', short: 'DenseFormer derivation', steps: 3,
  title: 'Quality saturates as depth grows, so DenseFormer\n**feeds a weighted average (DWA) of all earlier outputs**',
  head: 'What if each block output is mixed with earlier ones before passing on?',
  rows: [[tex(String.raw`X_i = B_i(Y_{i-1}),\qquad Y_i = X_i\qquad(\text{standard Transformer})`), 0, 100],
    [tex(String.raw`Y_i = \mathrm{DWA}_i = \sum_{j=0}^{i} \class{g}{\alpha_{i,j}}\, X_j,\qquad X_0 = \text{embedding}`), 1, 110],
    [tex(String.raw`\text{init } \alpha_{i,i} = 1,\ \text{others } 0 \Rightarrow \text{starts as the standard Transformer}`), 2, 100],
    [tex(String.raw`\text{extra parameters } \sum_{j=1}^{d} (j+1) = \frac{d(d+3)}{2}:\ \ d = 12 \to 90`), 3, 120]],
  z: 26, top: 84, lw: 1060, fig: sv(1200, 100, 420, 440, ML(190, 14, [tex(String.raw`\alpha_{i,j}`), ' (d = 6)'], { z: 18, b: 800 }) + heat(40, 40, 6, 7, 46, (i, j) => j > i + 1 ? -1 : j === i + 1 ? .85 : .3, (i, j) => j === i + 1 ? 'var(--ink)' : NEW)
    + T(190, 380, 'dark: 1 at init, green: learned', { z: 16, b: 700, c: 'mute' })), fw: 420, cues: [],
  nar: [['p', 'Beyond some depth, adding layers barely improves quality; large models are costly, and there is not enough data to train small models longer. The standard skip forces deep layers to keep the current token representation while also predicting the next token'],
    ['i', 'Feeding each block a learned weighted average of all earlier block outputs and the embedding lets it <b class="g">reuse earlier features directly</b> instead of carrying them across many layers']],
  foot: foot(paper('DenseFormer: Enhancing Information Flow in Transformers via Depth Weighted Averaging', 2024, '2402.02622') + '. d: number of blocks; 90 is an example with d = 12 (' + tex(String.raw`12 \cdot 15 / 2`) + '). The grid on the right has row i, columns j = 0..i (0 is the embedding).') });
{
  /* 왼쪽 열 X_j, 오른쪽 열 DWA_i. j ≤ i인 쌍을 모두 잇는다 */
  const yX = (j) => 420 - j * 92, yD = (i) => 420 - i * 92; let s = '';
  for (let i = 1; i <= 4; i++) for (let j = 0; j <= i; j++) s += L(330, yX(j) + 27, 640, yD(i) + 27, 'stroke:' + (j === i ? 'var(--ink)' : NEW) + ';stroke-width:' + (j === i ? 3 : 1.8) + ';opacity:' + (j === i ? .9 : .55));
  for (let j = 0; j <= 4; j++) s += B(90, yX(j), 240, 54, j ? 'var(--soft2)' : BLUE, j ? 'var(--card)' : 'var(--bs)', 8) + ML(210, yX(j) + 35, [TX.X[j]], { z: 19, b: 800 });
  for (let i = 1; i <= 4; i++) s += B(640, yD(i), 160, 54, NEW, 'var(--gs)', 8) + ML(720, yD(i) + 35, [TX.D[i]], { z: 19, b: 800, c: 'g' });
  s += T(210, 22, 'Block outputs', { z: 18, b: 800, c: 'mute' }) + T(720, 22, 'Next block input Y', { z: 18, b: 800, c: 'mute' })
    + T(860, 140, 'Thick: own output, init 1', { a: 'start', z: 19, b: 700 }) + T(860, 180, 'Green: learned earlier outputs', { a: 'start', z: 19, b: 800, c: 'g' }) + T(860, 240, 'Weights α are learned', { a: 'start', z: 19, b: 600 }) + T(860, 270, 'scalars, input-independent', { a: 'start', z: 19, b: 600 });
  slides.push({ part: 'p6', sub: 'DenseFormer: connections', short: 'DenseFormer figure',
    title: 'DenseFormer’s DWA mixes all earlier outputs\n**with i + 1 scalars per layer**',
    cues: [cue('Observation', 'The paper reports that the learned α show structured patterns reusing outputs of distant layers')],
    foot: foot('4-layer example.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'Which earlier outputs does layer i’s input come from?' }, sv(200, 70, 1280, 500, s)) });
}
{
  const R = [['48-block Transformer', 18.61, 'var(--soft2)'], ['learned skip gain only', 18.45, 'var(--soft2)'], ['48-block DenseFormer', 17.84, NEW], ['72-block Transformer', 17.82, SUB]];
  const g = R.map((r, i) => hb(300, 20 + i * 76, 680, 50, r[1], 17, 19, r[2], r[0], r[1].toFixed(2))).join('');
  evid({ part: 'p6', sub: 'DenseFormer: evidence', short: 'DenseFormer evidence',
    title: 'A 48-block DenseFormer reaches perplexity 17.84,\n**on par with a 72-block Transformer (17.82)**',
    head: 'OpenWebText2 perplexity (lower is better)', fig: sv(60, 110, 1060, 360, g),
    nar: [['e', 'Controlled comparison (OpenWebText2, 40k steps · about 4.1B tokens, mean of 3 seeds): 48-block · 378M Transformer 18.61, learned skip gain only 18.45, DenseFormer 1×1 <b class="g">17.84</b>, 72-block · 548M Transformer 17.82. At the same training time (about 8 hours), 18.33 vs 4×5 DenseFormer 17.87'],
      ['l', '1×1 DWA drops inference throughput from 5.94 to 4.65 BPS, and compute limits ruled out large-scale experiments. Value Residual notes hidden mixing can harm the attention distribution; AttnRes notes such cross-layer access is hard to scale']],
    foot: foot(paper('DenseFormer', 2024, '2402.02622') + ' §4 Table 1 · Table 3. Bars start at 17.') });
}
drv({ part: 'p6', sub: 'Value Residual: derivation', short: 'Value Residual derivation', steps: 2,
  title: 'Hidden residuals lose early information, so Value Residual\n**mixes only first-layer V into every layer’s attention**',
  head: 'What if the skip from an earlier layer goes only on attention’s value path?',
  rows: [[tex(String.raw`U_n = \mathrm{Attn}(Q_n, K_n, V_n),\qquad V_n = H_{n-1} W^V_n`), 0, 100],
    [tex(String.raw`V_n = \class{g}{\lambda_{n,1}\, V_1} + \lambda_{n,2}\, H_{n-1} W^V_n,\qquad V_1 = H_0 W^V_1`), 1, 110],
    [tex(String.raw`\lambda_{n,1} = \lambda_{n,2}\ \text{fixed: Identity-ResFormer},\quad \text{layers with } \lambda_{n,1} = 0\text{: Sparse}`), 2, 110]],
  z: 26, top: 90, lw: 1060, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: 'DenseFormer' }, inner(24, 80, 380, 20, 'Mixes block-output hidden states ' + tex(String.raw`X_j`), 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'Value Residual' }, inner(24, 80, 380, 20, 'Mixes only values inside attention. Stores just the first-layer ' + tex(String.raw`V_1`), 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', 'Belief: "residual connections of hidden states ensure access to initial information throughout the network" (paper §1). The paper argues hidden residuals fail to keep early token information to deep layers, diluting it through over-smoothing, and notes that DenseFormer-style hidden mixing can harm the attention distribution'],
    ['i', 'Hypothesis: mixing the first-layer value into the current value lets both share the current layer’s attention matrix, so it <b class="g">harms the attention distribution less</b> than adding to the hidden state directly']],
  foot: foot(paper('Value Residual Learning', 2024, '2410.17897') + '. The paper’s eq. (5). ' + tex(String.raw`\lambda`) + ': learned or fixed scalar.') });
{
  /* 열 순서 V, Q, K. V₁에서 나온 버스가 왼쪽으로 돌아 위층 V의 왼쪽 끝에 닿는다 */
  const yr = (n) => 380 - (n - 1) * 110; let s = '';
  for (let n = 1; n <= 4; n++) { const y = yr(n); s += T(0, y + 40, 'Layer ' + n, { a: 'start', z: 19, b: 800 })
    + [TX.VV, TX.Q, TX.K].map((q, k) => B(150 + k * 90, y + 10, 70, 46, k === 0 ? (n === 1 ? BLUE : NEW) : 'var(--soft2)', k === 0 ? (n === 1 ? 'var(--bs)' : 'var(--gs)') : 'var(--card)', 6) + ML(185 + k * 90, y + 41, [q[n - 1]], { z: 18, b: 800 })).join('')
    + AR(420, y + 33, 470, y + 33) + B(474, y + 6, 170, 54, 'var(--soft2)', 'var(--card)', 8) + T(559, y + 40, 'Attn', { z: 19, b: 800 });
    if (n > 1) s += AR(110, y + 33, 146, y + 33, BLUE, 2.5); }
  s += L(150, yr(1) + 33, 110, yr(1) + 33, 'stroke:' + BLUE + ';stroke-width:2.5') + L(110, yr(1) + 33, 110, yr(4) + 33, 'stroke:' + BLUE + ';stroke-width:2.5');
  s += ML(720, 160, ['A single ', TX.V1], { a: 'start', z: 21, b: 700, c: 'blue' }) + T(720, 196, 'mixes into every V via λ', { a: 'start', z: 21, b: 800, c: 'blue' }) + T(720, 260, 'no skip is added', { a: 'start', z: 19, b: 600 }) + T(720, 290, 'to Q, K or hidden', { a: 'start', z: 19, b: 600 });
  slides.push({ part: 'p6', sub: 'Value Residual: connections', short: 'Value Residual figure',
    title: 'Value Residual stores only the first-layer value\nand **feeds it into the value input of every layer**',
    cues: [],
    foot: foot('4-layer example.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'What from the first layer goes where in which layer?' }, sv(260, 60, 1200, 500, s)) });
}
{
  const R = [['vanilla', 2.739, 'var(--soft2)'], ['hidden residual', 2.781, SUB], ['value residual', 2.705, NEW]];
  const g = R.map((r, i) => hb(260, 10 + i * 84, 720, 56, r[1], 2.68, 2.8, r[2], r[0], r[1].toFixed(3))).join('');
  evid({ part: 'p6', sub: 'Value Residual: belief and evidence', short: 'VR evidence',
    title: 'Belief: hidden residuals carry early information deep\n→ VR: **loss drops only when mixing into the value**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Validation loss at 82M · 8 layers, changing only where first-layer info mixes in' }, sv(60, 100, 1060, 270, g)
      + hr(400) + inner(40, 420, 1100, 18, 'Belief (paper §1): "One common answer is that residual connections of hidden states ensure access to initial information throughout the network. However, …"', 'b5 m')),
    nar: [['e', 'Controlled comparison (82M · 8 layers, SlimPajama about 20B tokens, only the residual changed, Table 4): vanilla 2.739, hidden residual 2.781, <b class="g">value residual 2.705</b>. Changing only where the residual goes (Table 6): value 2.712, query 2.742, key 2.746, post-softmax attention matrix 2.757. Headline: same loss with 16.11% fewer parameters and 20.3% less data (82M–468M)'],
      ['l', 'Learnable λ settles at a relative rather than true optimum; not validated on larger models, and seed variance is not reported']],
    foot: foot(paper('Value Residual Learning', 2024, '2410.17897') + ' Tables 4 · 6, Abstract. hidden residual: ' + tex(String.raw`0.5H_0 + 0.5H_n`) + ', value residual: ' + tex(String.raw`0.5V_1 + 0.5V_n`) + '. Bars start at 2.68.') });
}
drv({ part: 'p6', sub: 'Attention Residuals: derivation', short: 'AttnRes derivation', steps: 3,
  title: 'Early layers get buried in PreNorm’s fixed sum, so AttnRes\n**switches to a depth softmax with per-layer pseudo-queries**',
  head: 'What if attention weights are put on the unrolled standard residual sum?',
  rows: [[tex(String.raw`h_l = \sum_{i=0}^{l-1} v_i,\qquad v_0 = \text{embedding},\ \ v_i = f_i(h_i)\qquad(\text{standard residual unrolled})`), 0, 110],
    [tex(String.raw`h_l = \sum_{i=0}^{l-1} \class{g}{\alpha_{i\to l}}\, v_i`), 1, 100],
    [tex(String.raw`\alpha_{i\to l} = \frac{\exp\big(\class{dl_1_d}{\class{g}{w_l}^\top} \class{dl_d_1}{\mathrm{RMSNorm}(v_i)}\big)}{\sum_{j} \exp\big(\class{dl_1_d}{w_l^\top} \class{dl_d_1}{\mathrm{RMSNorm}(v_j)}\big)}\qquad(w_l:\ \text{learned per-layer vector})`), 2, 140],
    [tex(String.raw`\text{Block: store only } N \text{ block sums } b_n = \textstyle\sum_{j \in B_n} f_j(h_j),\ \ O(Ld) \to O(\class{g}{N}d)`), 3, 110]],
  z: 25, top: 84, lw: 1060, fig: '<div class="abs" style="left:1200px;top:110px;width:430px">' + cardS({ x: 0, y: 0, w: 430, h: 200, d: .3, head: 'Time ↔ depth' }, inner(24, 80, 380, 20, 'Just as attention replaced the RNN state, attention replaces the single state along depth', 'b5'))
    + cardS({ x: 0, y: 226, w: 430, h: 200, d: .4, cls: 'gl', head: 'Input-independent query' }, inner(24, 80, 380, 20, 'Key ' + tex(String.raw`v_i`) + ' differs per token, so the weights differ too', 'b5')) + '</div>', fw: 430, cues: [],
  nar: [['p', 'The standard residual adds every layer output with the same unit weight, so under PreNorm the hidden grows O(L) with depth and <b class="am">early-layer information gets buried</b> (PreNorm dilution, slide 4). DenseNet · DenseFormer-style cross-layer access is hard to scale, leaving aggregation over depth as the only part with fixed weights (paper §1)'],
    ['i', 'As an RNN compresses a sequence into one state, the residual compresses depth-wise information into a single ' + tex(String.raw`h_l`) + '. Just as attention replaced recurrence, putting <b class="g">attention over depth</b> lets each layer pick which earlier outputs to read']],
  foot: foot(paper('Attention Residuals', 2026, '2603.15031') + '.') });
{
  const A = [[1, 1, 1, 1, 1], [.1, .1, .2, .2, .4], [.35, .08, .12, .16, .29], [.17, .34, .09, .25, .15]];
  const RL = [['Standard residual', 'same for all tokens', 'var(--soft2)'], ['DenseFormer', 'same for all tokens', 'var(--mute)'], ['AttnRes · token A', 'softmax sums to 1', NEW], ['AttnRes · token B', 'softmax sums to 1', NEW]];
  let s = TX.v.map((t, j) => ML(420 + j * 170, 20, j ? [t] : [t, ' (emb)'], { z: 18, b: 800, c: 'mute' })).join('');
  A.forEach((r, i) => { const y = 50 + i * 104; s += T(0, y + 36, RL[i][0], { a: 'start', z: 20, b: 800, c: i >= 2 ? 'g' : 'ink' }) + T(0, y + 64, RL[i][1], { a: 'start', z: 16, b: 600, c: 'mute' })
    + r.map((v, j) => { const hh = Math.min(1, v) * 78; return '<rect x="' + (380 + j * 170) + '" y="' + (y + 84 - hh).toFixed(1) + '" width="80" height="' + hh.toFixed(1) + '" rx="4" style="fill:' + RL[i][2] + '"/>' + T(480 + j * 170, y + 80, v.toFixed(2), { a: 'start', z: 17, b: 700 }); }).join('')
    + L(380, y + 86, 1240, y + 86, 'stroke:var(--line);stroke-width:1'); });
  slides.push({ part: 'p6', sub: 'AttnRes: example depth weights', short: 'AttnRes figure',
    title: 'When building layer 5’s input, only AttnRes\n**picks different earlier layers for each token**',
    cues: [],
    foot: foot('Example values. The DenseFormer row assumes fixed scalars. AttnRes logits ' + tex(String.raw`w_5^\top \mathrm{RMSNorm}(v_i)`) + ': token A ' + tex(String.raw`[1.2, -0.3, 0.1, 0.4, 1.0]`) + ', token B ' + tex(String.raw`[0.2, 0.9, -0.4, 0.6, 0.1]`) + ', then softmax.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'What weights does layer l = 5 give to earlier outputs ' + tex(String.raw`v_0 \dots v_4`) + '?' }, sv(110, 80, 1460, 480, s)) });
}
{
  const R = [['baseline (PreNorm)', 1.766, 'var(--soft2)'], ['DenseFormer', 1.767, 'var(--soft2)'], ['mHC', 1.747, SUB], ['Block AttnRes (S = 4)', 1.746, NEW], ['Full AttnRes', 1.737, NEW]];
  const g = R.map((r, i) => hb(300, 10 + i * 72, 680, 50, r[1], 1.72, 1.775, r[2], r[0], r[1].toFixed(3))).join('');
  evid({ part: 'p6', sub: 'AttnRes: evidence', short: 'AttnRes evidence',
    title: 'In the same 16-head model, Full AttnRes at 1.737 was\n**lower than DenseFormer 1.767 · mHC 1.747**',
    head: 'Validation loss, 16-head model, only aggregation changed (Table 4)', fig: sv(60, 100, 1060, 380, g),
    nar: [['e', 'Controlled comparison (16-head model, validation loss): bars on the left. Scaling over five sizes with 194M–528M active: at 5.6 PFLOP/s-days Block AttnRes 1.692 vs baseline 1.714, about 1.25× compute efficiency. On Kimi Linear 48B-A3B · 1.4T tokens, GPQA-Diamond 36.9 → <b class="g">44.4</b>, MMLU 73.5 → 74.6'],
      ['l', 'The pseudo-query is input-independent. An input-dependent query was lower at 1.731 but needs sequential memory access, so it was not adopted. Large-scale experiments use only the Kimi Linear architecture']],
    foot: foot(paper('Attention Residuals', 2026, '2603.15031') + ' Table 4 · Figure 3 · Table 3. Bars start at 1.72.') });
}
{
  const x0 = 40, cw = 13; let s = T(x0, 22, 'Kimi K3: 93 layers = 7 blocks of 12 layers + last 9 layers', { a: 'start', z: 19, b: 800 });
  s += B(x0, 50, 40, 60, BLUE, 'var(--bs)', 4) + ML(x0 + 20, 136, [TX.b0], { z: 17, b: 800, c: 'blue' });
  for (let l = 0; l < 93; l++) { const bk = Math.floor(l / 12), x = x0 + 56 + l * cw + bk * 8; s += '<rect x="' + x + '" y="50" width="' + (cw - 3) + '" height="60" rx="2" style="fill:' + (bk % 2 ? NEW : 'var(--soft2)') + ';fill-opacity:' + (bk % 2 ? .55 : 1) + '"/>';
    if (l % 12 === 0) s += ML(x + (bk === 7 ? 54 : 72), 136, [TX.b[bk]], { z: 17, b: 800, c: 'g' }); }
  const bar = (y, lab, n, c, txt) => T(x0, y + 30, lab, { a: 'start', z: 19, b: 800 }) + '<rect x="' + (x0 + 300) + '" y="' + y + '" width="' + (n * 9).toFixed(1) + '" height="44" rx="5" style="fill:' + c + '"/>' + T(x0 + 310 + n * 9, y + 30, txt, { a: 'start', z: 20, b: 800, c: c === NEW ? 'g' : 'ink' });
  s += bar(200, 'Full AttnRes', 94, 'var(--soft2)', '94 (embedding + 93 layers)') + bar(280, 'Block AttnRes', 9, NEW, '') + ML(x0 + 400, 310, ['9 =  ', TX.b0, ' + 8 blocks'], { a: 'start', z: 20, b: 800, c: 'g' });
  s += T(x0, 380, 'Earlier output vectors stored per token', { a: 'start', z: 17, b: 700, c: 'mute' });
  slides.push({ part: 'p6', sub: 'Kimi K3: Block AttnRes', short: 'Block AttnRes',
    title: 'Storing every earlier output of 93 layers is costly, so Kimi K3\n**cuts 94 vectors to 9 with Block AttnRes**',
    cues: [cue('How to read', 'A layer inside a block sees the sums of finished blocks together with the partial sum of the current block')],
    foot: foot(paper('Kimi K3: Open Frontier Intelligence', 2026, '2607.24653') + '. The block formula is eq. (10) of the K3 report (eqs. (5)–(6) of the AttnRes paper).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Grouping 93 layers into 12-layer blocks: what is stored per token?' }, svk(30, 150, 1560, 460, .72, s))
      + NC(1325, 352, 475, 588, [['p', 'Kimi K3 grew from 61 to 93 layers and had to keep early-layer information in a deeper network. Full AttnRes needs ' + tex(String.raw`O(Ld)`) + ' memory, and pipeline training must keep · send every layer output between stages'],
        ['i', 'Grouping layers into about 8 blocks and using only block sums as key · value cuts memory and communication to ' + tex(String.raw`O(Nd)`) + ', and the AttnRes paper reports <b class="g">most of the gain remains at N ≈ 8</b>']]) });
}
{
  const R = [['Item', 'Kimi K3'], ['Total / active parameters', '2.78T / 104.2B'], ['Layers', '93'], ['token mixing', '(3 KDA layers + 1 Gated MLA layer) × 23 + 1 Gated MLA layer'], ['depth mixing', 'Block AttnRes, 8 blocks of 12 layers'], ['channel mixing', 'Stable LatentMoE, 16 of 896']];
  slides.push({ part: 'p6', sub: 'Kimi K3: adopting AttnRes', short: 'Kimi K3',
    title: 'Kimi K3 put Block AttnRes into a 2.78T model but\n**did not measure the effect of AttnRes alone**',
    cues: [],
    foot: foot(paper('Kimi K3: Open Frontier Intelligence', 2026, '2607.24653') + '.'),
    body: table(120, 352, [300, 820], R, 80, 20, (i, j) => i === 4 && j === 1, .2)
      + NC(1325, 352, 475, 588, [['e', '<b class="g">No controlled comparison</b> (no AttnRes on/off comparison reported). Headline: the about 2.5× scaling efficiency over K2 combines KDA · AttnRes · Stable LatentMoE · data · recipe'],
        ['l', 'Components changed all at once, so AttnRes’s share cannot be isolated']]) });
}

/* ---------- PART 7 정리 ---------- */
{
  const R = [['Method', 'Changed slot', 'Block equation', 'Effect'],
    ['Post-LN', 'Norm placement', tex(String.raw`\mathrm{LN}(h + F(h))`), 'large output-side gradient, warmup required'],
    ['Pre-LN', 'Norm placement', tex(String.raw`h + F(\mathrm{LN}(h))`), 'even gradient, hidden grows'],
    ['Gemma 2 · Peri-LN', 'Norm placement', tex(String.raw`h + \mathrm{N}(F(\mathrm{N}(h)))`), 'variance grows linearly with depth'],
    ['OLMo 2', 'Norm placement', tex(String.raw`h + \mathrm{N}(F(h))`), 'fewer spikes with QK-Norm'],
    ['RMSNorm · DyT', 'Norm function', tex(String.raw`\gamma\, x/\mathrm{RMS}(x),\ \ \gamma\tanh(\alpha x) + \beta`), 'mean removed, statistics removed'],
    ['ReZero · LayerScale', 'branch coefficient', tex(String.raw`h + \class{dl_d_d}{\mathrm{diag}(\lambda)} \class{dl_d_1}{F(\cdot)},\ \ \lambda_0 \approx 0`), 'near identity at init'],
    ['DeepNorm', 'skip coefficient · init', tex(String.raw`\mathrm{LN}(\alpha h + F(h)),\ \ \beta`), '1000-layer Post-LN']];
  slides.push({ part: 'p7', sub: 'Summary ① single stream', title: 'The single-stream branches handled stability with\nNorm placement and function, and **branch coefficients**', short: 'Summary ①', cues: [],
    foot: foot('N: Norm.'),
    body: table(120, 352, [280, 240, 620, 500], R, [62, 62, 62, 62, 62, 62, 112, 62], 20, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Method', 'Changed slot', 'Block equation', 'Effect'],
    ['HC', 'stream count · mixing', tex(String.raw`\class{dl_n_n}{H^{res}}\class{dl_n_C}{x} + \class{dl_n_1}{H^{post\top}}F(\class{dl_1_n}{H^{pre}}\class{dl_n_C}{x})`), 'n× wider residual, unconstrained composite gain'],
    ['mHC', 'mixing constraint', tex(String.raw`H^{res} \in \mathcal{M}\ (\text{Sinkhorn})`), 'gain near 1 even multiplied over depth'],
    ['Gated Residuals', 'mixing removed · gate', tex(String.raw`\tfrac1n \sum G_i \odot \hat R_i,\ \ R_i + s_i y`), 'mixing-matrix read removed'],
    ['DenseFormer', 'earlier-layer weights', tex(String.raw`\sum_j \alpha_{i,j} X_j`), 'fixed scalars'],
    ['Value Residual', 'skip on the value path', tex(String.raw`\lambda_1 V_1 + \lambda_2 H W^V`), 'stores only the first-layer value'],
    ['AttnRes', 'earlier-layer weights', tex(String.raw`\sum_i \mathrm{softmax}_i(\class{dl_1_d}{w_l^\top} \class{dl_d_1}{\mathrm{RMSNorm}(v_i)})\, v_i`), 'per-token choice over depth']];
  slides.push({ part: 'p7', sub: 'Summary ② aggregation operator A', title: 'The post-2024 branches changed **A itself**\nthrough stream width and weights on earlier layers', short: 'Summary ②', cues: [],
    body: table(120, 352, [280, 240, 640, 480], R, [64, 120, 64, 64, 64, 64, 120], 20, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Method', 'Extra parameters', 'Stored activations', 'Compute · memory access'],
    ['RMSNorm', 'same as LN', '—', 'mean reduction removed'],
    ['DyT', 'one scalar α', '—', 'element-wise, no reduction'],
    ['HC (n = 4)', '0.03%', '+26.1% (n× stream)', 'FLOPs +0.2%'],
    ['mHC (V4)', 'H projections', 'n× stream, recompute', '6.7% of a 1F1B stage'],
    ['Gated Residuals', 'gate (r = d/8)', 'n× stream', 'mixing-matrix read removed'],
    ['AttnRes', 'one ' + tex(String.raw`w_l`) + ' per layer', 'Full O(Ld) → Block O(Nd)', 'training under +4%, inference under +2%']];
  slides.push({ part: 'p7', sub: 'Cost grid', title: 'Widening multiplies activations by n, while\n**retrieval over depth caps storage with blocks**', short: 'Cost', cues: [],
    foot: foot('HC figures: OLMo-1B-DHC×4 (parameters from the paper (arXiv:2409.19606) Table 7, FLOPs Table 8, memory Table 9). AttnRes overhead from the AttnRes paper (arXiv:2603.15031, pipeline training, inference latency). Methods with no change (Norm placement, branch coefficients) omitted.'),
    body: table(120, 352, [300, 300, 520, 520], R, 76, 20, (i, j) => (i === 3 && j === 2) || (i === 6 && j === 2) || (i === 5 && j === 3), .2) });
}
{
  const R = [['Model', 'Residual aggregation', 'Norm placement'],
    ['DeepSeek-V4 (2026)', 'mHC, n = 4, 20 Sinkhorn iterations', 'RMSNorm'],
    ['Qwen3.8-Flash-Next (2026)', 'Gated Residuals, n = 4', 'per-stream RMSNorm, then gate'],
    ['Kimi K3 (2026)', 'Block AttnRes, 8 blocks of 12 layers', '—'],
    ['OLMo 2 (2025)', 'standard residual', 'exit RMSNorm + QK-Norm'],
    ['Gemma 2 (2024)', 'standard residual', 'entry + exit RMSNorm']];
  slides.push({ part: 'p7', sub: 'Adoption in 2026', title: 'Three frontier models put mHC · Gated Residuals ·\n**Block AttnRes** into production in 2026', short: 'Adoption 2026',
    cues: [cue('Meaning of —', 'The checked sources do not state this item')],
    body: table(120, 352, [460, 620, 560], R, 80, 21, (i, j) => j === 1 && i > 0 && i < 4, .2) });
}
{
  const C = [['Cost of stream width', 'The HC family stores n× the residual', 'xHC · TPHC · SimpleHC revisit the cost and scaling'],
    ['Approximate projection', '20 Sinkhorn iterations are not an exact projection, so the composite gain reaches about 1.6', 'Errors can accumulate with more depth or larger n'],
    ['Input-independent query', 'In the AttnRes ablation an input-dependent query had lower loss', 'It was not adopted because of sequential memory access']];
  slides.push({ part: 'p7', sub: 'Limits and the next lineage', title: 'Open: widening cost, inexact projection, fixed query;\n**work combining the two axes** continues', short: 'Limits',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 420, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 23, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:236px;border-top:1.5px solid var(--line)"></div>' + inner(34, 258, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, head: 'Next' }, inner(40, 76, 1600, 23, 'Combining both axes (<b class="g">Dual Attention Residuals · MSAR</b>) is next; Muon, the optimizer-side fix, is in the Optimizer deck', 'b5')) });
}

slides.push({ part: "end", plain: true, title: "End", short: "End", cues: [], body: el({ cls: "end-t" }, "End") });
window.DECK = { parts: PARTS, slides };
