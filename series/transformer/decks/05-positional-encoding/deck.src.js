/* Positional Encoding deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 표기: 평면 번호 i = 0..d/2-1, 주파수 θ_i = b^{-2i/d}, 파장 λ_i = 2π/θ_i. 예시 구성은 d_h = 128, b = 10^4, L = 4K → L' = 32K(s = 8).
 * 방법별 장에서 초록(g)은 바로 앞 방법에 없던 항이고, 호박색(am)은 같은 장 안에서 초록과 구별할 두 번째 대상이다.
 * 계보도의 갈래 색: 절대 검정, 상대 호박색, 회전(RoPE) 초록, NoPE 파랑, 수치 안정성 회색 점선. */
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
/* 논문 서사 부품(Linear Attention deck과 같음): 첫 장에 막힌 지점(p)·핵심 통찰(i), 마지막 장에 근거(e)·남은 한계(l)를 화면 본문으로 둔다.
 * 항목의 셋째 값은 머리글을 바꾼다(한 장에 두 논문이 있을 때). 글 높이는 글자 폭 근사(textW)로 줄 수를 어림해 위에서부터 쌓는다.
 * NC는 세로 카드, NS는 무대 아래(y = 940)에 붙는 가로 띠(ws = 칸 너비) */
const NAR = { p: '막힌 지점', i: '핵심 통찰', e: '근거', l: '남은 한계' };
const hr = (t) => '<div class="abs" style="left:30px;right:30px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
const nH = (h, w, z) => { z = z || 19; return 30 + Math.max(1, Math.ceil(textW(h.replace(/<[^>]+>/g, ''), z) * 1.06 / w)) * z * 1.45; };
const nItem = (x, y, w, it, z) => inner(x, y, w, 17, it[2] || NAR[it[0]], 'b8 g') + inner(x, y + 30, w, z || 19, it[1], 'b5');
/* nz: 글자 폭 근사가 보수적이라 렌더로 확인한 장에서만 글자 크기를 직접 정한다 */
const NC = (x, y, w, h, items, d, nz) => { const need = (z) => items.reduce((a, it) => a + nH(it[1], w - 60, z) + 36, 26);
  const z = nz || [22, 21, 20, 19, 18, 17].find((v) => need(v) <= h - 30) || 17; let t = 26, s = '';
  items.forEach((it, k) => { if (k) { s += hr(t); t += 22; } s += nItem(30, t, w - 60, it, z); t += nH(it[1], w - 60, z) + 14; }); return cardS({ x, y, w, h, d: d == null ? .4 : d, cls: 'gl' }, s); };
const NS = (items, ws, d) => { const h = 44 + Math.max.apply(null, items.map((it, k) => nH(it[1], ws[k] - 60))), top = 940 - h; let x = 0, s = '';
  items.forEach((it, k) => { if (k) s += '<div class="abs" style="left:' + x + 'px;top:18px;bottom:18px;border-left:1.5px solid var(--line)"></div>'; s += nItem(x + 30, 22, ws[k] - 60, it); x += ws[k]; });
  return { top, html: cardS({ x: 120, y: top, w: 1680, h, d: d == null ? .5 : d, cls: 'gl' }, s) }; };
/* 유도 장. nar가 있으면 오른쪽 NC 카드(폭 nw, 기본 475)에 서사 항목을 두고 식 카드를 그만큼 줄인다.
 * 이때 식 글자는 zr배(줄 높이는 그대로), 오른쪽 미니 그림(폭 470 기준)은 fk배로 줄여 식 카드 오른쪽에 붙인다 */
const drv = (o) => { const nar = !!o.nar, nw = o.nw || 475, cw = nar ? 1655 - nw : (o.w || 1680), fk = o.fk || .72, zr = nar ? (o.zr || (o.fig ? .8 : 1)) : 1, lw = nar ? (o.nlw || (o.fig ? 770 : 1100)) : (o.lw || 1060);
  let y = o.top || 88;
  const body = o.rows.map((r, i) => { const h = r[2] || 120, nx = o.rows.map((q) => q[1]).filter((b) => b > r[1]), s = Hs(r[1], inner(44, y, lw, (o.z || 30) * zr, KT(r[0]), 'b5 nw'))
    + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, lw + (nar ? 16 : 40), h - 4)) : ''); y += h; return s; }).join('');
  let fig = o.fig || '';
  if (nar && fig) fig = fig.replace(/^<div class="abs" style="left:\d+px;top:\d+px">/, '<div class="abs" style="left:' + (cw - 470 * fk - 24).toFixed(0) + 'px;top:' + (84 + 490 * (1 - fk) / 2).toFixed(0) + 'px;transform:scale(' + fk + ');transform-origin:0 0">');
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps, cues: o.cues, foot: o.foot,
    body: cardS({ x: 120, y: 352, w: cw, h: 588, d: .2, cls: 'gl', head: o.head }, body + fig) + (nar ? NC(120 + cw + 25, 352, nw, 588, o.nar, null, o.nz) : '') + (o.extra || '') }); };
/* 근거 장: 왼쪽 그림 카드, 오른쪽 근거·남은 한계 카드(폭 nw) */
const evid = (o) => { const nw = o.nw || 475, cw = 1655 - nw; slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, cues: o.cues || [], foot: o.foot,
  body: (o.body || cardS({ x: 120, y: 352, w: cw, h: 588, d: .2, head: o.head }, o.fig)) + NC(120 + cw + 25, 352, nw, 588, o.nar, null, o.nz) }); };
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
const table = (x, y, cols, rows, rh, size, hl, d) => {
  const W = cols.reduce((a, b) => a + b, 0);
  return cardS({ x, y, w: W + 40, h: rows.length * rh + 24, d }, rows.map((r, i) => {
    let cx = 20; const top = 12 + i * rh;
    return (i ? '<div class="abs" style="left:20px;right:20px;top:' + top + 'px;border-top:1.5px solid var(--line)"></div>' : '<div class="abs" style="left:0;right:0;top:0;height:' + (rh + 12) + 'px;background:var(--soft)"></div>')
      + r.map((c, j) => { const h = inner(cx + 8, top + (rh - size * 1.45) / 2, cols[j] - 16, i ? size : size - 1, c, i === 0 ? 'b8 m' : (hl && hl(i, j) ? 'b7 g' : (j === 0 ? 'b8' : 'b5'))); cx += cols[j]; return h; }).join('');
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
/* 가로 막대 한 줄: 라벨(왼쪽, 끝 정렬), 값, 최대값 기준 길이 */
const hbar = (x, y, w, h, v, max, c, lab, val) => T(x - 14, y + h / 2 + 7, lab, { a: 'end', z: 18, b: 700 }) + '<rect x="' + x + '" y="' + y + '" width="' + Math.max(3, v / max * w).toFixed(1) + '" height="' + h + '" rx="5" style="fill:' + c + ';fill-opacity:.82"/>'
  + T(x + Math.max(3, v / max * w) + 12, y + h / 2 + 7, val, { a: 'start', z: 18, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : c === BLUE ? 'blue' : 'ink' });




/* 행렬 크기 라벨 색: 같은 크기 기호는 같은 색(tools/deck-common.js 참고) */
const DIMC = { '1': '#8a8a8e', 'd-h': '#0a84ff', 'd': '#ff9f0a', '2': '#30d158', 'd-z': '#bf5af2', 'd-k': '#ff375f', '|D|': '#40c8e0', '64': '#ac8e68' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '절대·상대' },
  { id: 'p3', tag: 'PART 3', name: 'RoPE' },
  { id: 'p4', tag: 'PART 4', name: '길이 확장' },
  { id: 'p5', tag: 'PART 5', name: '변형' },
  { id: 'p6', tag: 'PART 6', name: 'NoPE' },
  { id: 'p7', tag: 'PART 7', name: '안정성' },
  { id: 'p8', tag: 'PART 8', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];
LN.l = 'RoPE local 층'; LN.n = 'NoPE global 층'; LN.r = 'KDA 층';

/* ---------- 이 deck의 부품 ---------- */
/* 예시 구성: d_h = 128(평면 64개), b = 10^4, 학습 길이 L = 4096, 목표 L' = 32768, s = 8 */
const D = 128, NP = 64, BASE = 1e4, LT = 4096, LX = 32768, SC = 8;
const th = (i, b) => Math.pow(b || BASE, -2 * i / D);
const lam = (i, b) => 2 * Math.PI / th(i, b);
const deg = (r) => r * 180 / Math.PI;
/* 같은 막대 그림: 평면 i(왼쪽 고주파 → 오른쪽 저주파)마다 파장 λ_i를 log 축 막대로 그린다.
 * f(i)는 [바뀐 λ, 색] 또는 'off'(회전 없음)를 돌려준다. 바뀐 막대에는 원래 λ 높이에 짧은 검정 눈금을 남긴다 */
const LGMIN = .5, LGMAX = 6.7;
const fbars = (W, H, f, o) => { o = o || {}; const x0 = 78, y0 = 14, pw = W - x0 - 10, ph = H - y0 - 58, bw = pw / NP;
  const Y = (l) => y0 + ph - (Math.log10(l) - LGMIN) / (LGMAX - LGMIN) * ph;
  let s = (o.tk || [1, 2, 3, 4, 5, 6]).map((k) => L(x0, Y(Math.pow(10, k)), x0 + pw, Y(Math.pow(10, k)), 'stroke:var(--line);stroke-width:1') + T(x0 - 10, Y(Math.pow(10, k)) + 6, k === 1 ? '10' : ['', '', '100', '1K', '10K', '100K', '1M'][k], { a: 'end', z: 16, b: 600, c: 'mute' })).join('');
  for (let i = 0; i < NP; i++) { const x = x0 + i * bw, r = f(i), l0 = lam(i);
    if (r === 'off') { s += '<rect x="' + (x + 1).toFixed(1) + '" y="' + y0 + '" width="' + (bw - 2).toFixed(1) + '" height="' + ph + '" style="fill:none;stroke:var(--mute);stroke-width:1.2;stroke-dasharray:4 3"/>'; continue; }
    const l = r ? r[0] : l0, c = r ? r[1] : 'var(--soft2)';
    s += '<rect x="' + (x + 1).toFixed(1) + '" y="' + Y(l).toFixed(1) + '" width="' + (bw - 2).toFixed(1) + '" height="' + (y0 + ph - Y(l)).toFixed(1) + '" style="fill:' + c + '"/>';
    if (r && Math.abs(l / l0 - 1) > .05) s += L(x, Y(l0), x + bw, Y(l0), 'stroke:var(--ink);stroke-width:2.5'); }
  const hl = (v, lab, c) => L(x0, Y(v), x0 + pw, Y(v), 'stroke:' + c + ';stroke-width:2;stroke-dasharray:8 5') + T(x0 + 8, Y(v) - 8, lab, { a: 'start', z: 17, b: 800, c: c === SUB ? 'amber' : 'ink' });
  s += hl(LT, 'L = 4K', 'var(--ink)') + (o.lx ? hl(LX, "L' = 32K", SUB) : '');
  s += L(x0, y0 + ph, x0 + pw, y0 + ph, 'stroke:var(--mute);stroke-width:1.5')
    + T(x0, y0 + ph + 26, 'i = 0 (고주파)', { a: 'start', z: 16, b: 600, c: 'mute' }) + T(x0 + pw, y0 + ph + 26, 'i = 63 (저주파)', { a: 'end', z: 16, b: 600, c: 'mute' })
    + T(x0 + pw / 2, y0 + ph + 50, '평면 i', { z: 16, b: 700, c: 'mute' }) + T(18, y0 + ph / 2, '파장 λ (토큰)', { z: 16, b: 700, c: 'mute', a: 'middle' }).replace('<text ', '<text transform="rotate(-90 18 ' + (y0 + ph / 2) + ')" ');
  return s; };
/* 원 위의 각도 그림: 각도는 도 단위, 반시계 방향 */
const P = (cx, cy, r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)];
const arc = (cx, cy, r, a0, a1, c, w, dash) => { const p0 = P(cx, cy, r, a0), p1 = P(cx, cy, r, a1), big = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return '<path d="M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + big + ' ' + (a1 > a0 ? 0 : 1) + ' ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + '" style="fill:none;stroke:' + c + ';stroke-width:' + (w || 8) + (dash ? ';stroke-dasharray:6 5' : '') + '"/>'; };
const circ = (cx, cy, r) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" style="fill:none;stroke:var(--soft2);stroke-width:2"/>' + L(cx - r - 14, cy, cx + r + 14, cy, 'stroke:var(--line);stroke-width:1') + L(cx, cy - r - 14, cx, cy + r + 14, 'stroke:var(--line);stroke-width:1');
const vec = (cx, cy, r, a, c, w) => { const p = P(cx, cy, r, a); return AR(cx, cy, p[0], p[1], c, w || 4); };
/* 선 그래프의 점 목록 → path */
const poly = (pts, c, w, dash) => '<path d="M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + '" style="fill:none;stroke:' + c + ';stroke-width:' + (w || 3.5) + (dash ? ';stroke-dasharray:8 6' : '') + '"/>';
const dot = (x, y, c, r) => '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (r || 7) + '" style="fill:' + c + '"/>';
/* 그림 머리 글(카드 안 SVG의 왼쪽 위 소제목) */
const GH = (x, y, s) => T(x, y, s, { a: 'start', z: 19, b: 800, c: 'mute' });

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * attention 한 층: token embedding(+ 위치 벡터) → QKV 투영 → q·k 정규화 → q·k 회전(← 주파수 θ) → logit bias → logit 배율 → softmax → value 가중합 → 출력 역회전.
 * 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  emb: [80, 190, 110, 48, '+ 위치 벡터', [2], 1, 'sin/cos'], proj: [220, 190, 110, 48, 'QKV 투영', [7], 0, 'W 행렬'], norm: [360, 190, 110, 48, 'q·k 정규화', [5, 7], 1, 'ℓ2 · LN · RMS'],
  rot: [500, 190, 110, 48, 'q·k 회전', [3, 5, 6], 1], freq: [500, 300, 110, 48, '주파수 θ', [3, 4, 5], 1, 'base b · 배율 s'],
  bias: [640, 190, 110, 48, 'logit bias', [2], 1, 'b(m − n)'], scale: [780, 190, 110, 48, 'logit 배율', [4, 6, 7], 1, '온도 · softcap'], mask: [920, 190, 110, 48, 'softmax', [6], 0, 'causal · window'],
  sum: [1060, 190, 110, 48, 'value 가중합', [2]], out: [1060, 300, 110, 48, '출력 역회전', [5], 1] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~7: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 절대·상대', '위치 벡터 덧셈 → logit bias'], [3, 'PART 3 RoPE', 'q·k를 평면마다 회전'], [4, 'PART 4 길이 확장', '주파수 θ 재조정, 온도'],
    [5, 'PART 5 변형', '일부 평면·차원만 회전, 역회전'], [6, 'PART 6 NoPE', '회전 빼기, window · 온도'], [7, 'PART 7 안정성', '투영 · q·k 정규화 · softcap']],
  2: [['sinusoidal', ['emb'], 'embedding에 sin/cos 벡터'], ['Shaw', ['bias', 'sum'], '거리 벡터를 key·value에'], ['T5 bias', ['bias'], 'bucket별 head 스칼라'], ['ALiBi', ['bias'], 'head별 기울기의 직선']],
  3: [['RoPE', ['rot', 'freq'], 'q, k를 평면마다 mθ만큼 회전']],
  4: [['PI', ['freq'], '위치를 s = 8로 나눔'], ['NTK-aware', ['freq'], 'base를 8.3만으로'], ['YaRN', ['freq', 'scale'], '평면별 ramp + 온도 t'], ['ABF', ['freq'], 'base 10K → 500K']],
  5: [['p-RoPE', ['freq'], '저주파 25% 평면 θ = 0'], ['DeepSeek-V4', ['rot', 'norm', 'out'], '64차원 RoPE, 출력 −t 역회전']],
  6: [['NoPE', ['rot'], '위치 인코딩 없이 causal mask만'], ['Rope to NoPE', ['rot', 'mask'], 'window RoPE 3 : NoPE 1'], ['Llama 4 iRoPE (후보)', ['rot', 'mask', 'scale'], 'chunked RoPE 3 : NoPE 1, 온도'],
    ['Kimi Linear', ['rot'], 'MLA 전 층 NoPE']],
  7: [['Entropy Collapse', ['proj'], 'σReparam: W를 γ/σ(W)로'], ['QK-Norm', ['norm'], 'q, k 정규화로 logit 상한'], ['Gemma 2 softcap', ['scale'], 'logit을 50·tanh(x/50)']] };
/* 고정 선: 왼쪽 token embedding이 위 줄 칸들을 지나 value 가중합에 닿고, value는 투영에서 위쪽 선으로 건너간다. 주파수 θ는 아래에서 회전으로, 출력 역회전은 가중합 아래 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'), lb = (x, y, s, a) => T(x, y, s, { a: a || 'start', z: 15, b: 700, c: 'mute' });
  return B(10, 100, 1220, 350, 'var(--line)', 'var(--soft)', 20) + T(30, 128, 'attention 한 층 · query 위치 m, key 위치 n', { a: 'start', z: 17, b: 700, c: 'mute' })
    + lb(35, 219, 'token', 'middle') + ar(62, 214, 79, 214) + [190, 330, 470, 610, 750, 890, 1030].map((x) => ar(x, 214, x + 29, 214)).join('')
    + ln(275, 190, 275, 156) + ln(275, 156, 1115, 156) + ar(1115, 156, 1115, 189) + lb(560, 148, 'value v')
    + ar(555, 300, 555, 239) + ar(1115, 238, 1115, 299) + ar(1115, 348, 1115, 392) + lb(1115, 416, '출력', 'middle'); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 300, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음. m, n은 query · key 위치(통일 표기). multi-head와 층 쌓기는 생략한 개념도.',
    '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음. multi-head와 층 쌓기는 생략한 개념도.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Positional Encoding', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Positional<br>Encoding')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'sinusoidal에서 YaRN · NoPE · DeepSeek-V4 partial RoPE까지 · 필수 묶음 8개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['① 넣는 자리', [['embedding 덧셈', 'sinusoidal'], ['logit bias', 'Shaw · T5 · ALiBi'], ['q·k 회전', 'RoPE']]],
    ['② 길이 맞추기', [['위치 압축', 'PI'], ['base 확대', 'NTK · ABF'], ['평면별 혼합 + 온도', 'YaRN']]],
    ['③ 일부에서 빼기', [['저주파 평면', 'p-RoPE'], ['마지막 64차원만', 'DeepSeek-V4'], ['global 층 전체', 'NoPE · iRoPE · Kimi']]]];
  slides.push({ part: 'p1', sub: '결론', title: '위치는 자리를 옮기고 주파수를 맞추다 일부에서 빠졌고\n**logit 크기는 정규화로** 묶였습니다', short: '결론', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 356, w: 540, h: 384, d: .2 + i * .12, cls: i === 1 ? 'gl' : '', head: k[0] },
      k[1].map((m, j) => inner(30, 96 + j * 92, 250, 23, m[0], 'b7') + inner(290, 96 + j * 92, 230, 23, m[1], j === 2 ? 'b8 g' : 'b8')
        + (j < 2 ? '<div class="abs" style="left:30px;right:30px;top:' + (166 + j * 92) + 'px;border-top:1.5px solid var(--line)"></div>' : '')).join(''))).join('')
      + cardS({ x: 120, y: 766, w: 1680, h: 174, d: .6, cls: 'gl', head: '같은 시기 logit 안정성' },
        inner(40, 84, 1600, 24, 'logit 크기를 묶는 <b class="g">QK-Norm</b>과 <b class="am">softcap</b>이 대규모 학습의 발산을 막는 장치로 자리 잡았습니다', 'b5')) });
}
/* 동기 ①: 순서를 바꾼 두 입력에서 마지막 토큰의 출력 */
{
  const tok = (x, y, t, c) => B(x, y, 150, 60, c || 'var(--soft2)', 'var(--card)', 8) + T(x + 75, y + 39, t, { z: 22, b: 800 });
  const row = (y, toks, lab) => T(0, y + 38, lab, { a: 'start', z: 19, b: 700, c: 'mute' }) + toks.map((t, i) => tok(150 + i * 175, y, t, i === 2 ? NEW : 'var(--soft2)')).join('')
    + AR(150 + 2 * 175 + 150 + 8, y + 30, 760, y + 30, 'var(--mute)', 3) + B(770, y, 290, 60, NEW, 'var(--gs)', 8) + ML(915, y + 40, ['물었다의 출력 ', tex(String.raw`o = \sum_{j} a_j v_j`)], { z: 20 });
  const s = row(30, ['개', '사람', '물었다'], '입력 A') + row(150, ['사람', '개', '물었다'], '입력 B')
    + T(915, 260, '두 출력이 같음', { z: 21, b: 800, c: 'g' })
    + B(0, 300, 1060, 118, 'var(--soft2)', 'var(--soft)', 8)
    + ML(30, 346, ['위치가 없으면 ', tex(String.raw`a_j \propto \exp(q^\top k_j)`), '는 ', tex(String.raw`\{k_j, v_j\}`), ' 집합에만 의존합니다'], { a: 'start', z: 21, b: 600 })
    + T(30, 392, '마지막 토큰은 causal mask에서도 같은 집합을 보므로 결과가 같습니다', { a: 'start', z: 19, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '왜 위치가 필요한가 ① 순서', short: '동기: 순서',
    title: '순서를 바꿔도 attention 출력은 따라 바뀔 뿐\n**위치 자체는 보지 못합니다**',
    cues: [],
    foot: foot('예시 문장. ' + tex(String.raw`P`) + ': 순열 행렬.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '"개 사람 물었다"와 "사람 개 물었다"를 구별하나?' }, sv(40, 100, 1100, 440, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, cls: 'gl', head: '순열 등변' },
        '<div class="abs nw" style="left:30px;top:110px;font-size:28px">' + tex(String.raw`\mathrm{Attn}(\class{g}{P}X) = \class{g}{P}\,\mathrm{Attn}(X)`) + '</div>'
        + inner(30, 220, 415, 21, '그래서 위치를 <b class="g">어딘가에 넣어야</b> 합니다', 'b7') + '<div class="abs" style="left:30px;right:30px;top:300px;border-top:1.5px solid var(--line)"></div>' + inner(30, 326, 415, 20, '예외: causal mask는 앞쪽 토큰마다 보는 집합을 다르게 만듭니다. 이 틈을 쓰는 것이 PART 6의 NoPE입니다', 'b5 m')) });
}
/* 동기 ②: 위치 각도 m·θ_i. plane 0: θ=1, plane 63: θ = 10^4^{-126/128} */
{
  const a63L = deg(LT * th(63)), a63X = deg(LX * th(63));
  const cA = circ(200, 220, 150) + arc(200, 220, 150, 0, 359.9, NEW, 10) + T(200, 420, '평면 0: λ = 6.3토큰', { z: 20, b: 800 }) + T(200, 450, '4K 안에서 652바퀴', { z: 19, b: 600, c: 'g' });
  const cB = circ(620, 220, 150) + arc(620, 220, 150, a63L, a63X, SUB, 10, true) + arc(620, 220, 150, 0, a63L, NEW, 12)
    + vec(620, 220, 150, a63L, NEW) + vec(620, 220, 150, a63X, SUB)
    + T(620 + 175, 210, a63L.toFixed(1) + '°', { a: 'start', z: 20, b: 800, c: 'g' }) + T(430, 330, a63X.toFixed(1) + '°', { a: 'start', z: 20, b: 800, c: 'amber' })
    + T(620, 420, '평면 63: λ ≈ 54K토큰', { z: 20, b: 800 }) + T(620, 450, '4K까지 27.1°만 봄', { z: 19, b: 600, c: 'amber' });
  const lg = B(0, 476, 24, 20, NEW, NEW, 4) + T(34, 493, '학습 길이 4K 안에서 본 각도', { a: 'start', z: 18, b: 600 })
    + '<rect x="420" y="476" width="24" height="20" rx="4" style="fill:none;stroke:var(--amber);stroke-width:3;stroke-dasharray:6 4"/>' + T(454, 493, '32K까지 늘렸을 때 새로 나오는 각도', { a: 'start', z: 18, b: 600 });
  slides.push({ part: 'p1', sub: '왜 위치가 필요한가 ② 길이', short: '동기: 길이',
    title: '학습 길이 4K를 넘으면 저주파 평면은\n**처음 보는 각도로** 들어갑니다',
    cues: [cue('관측', 'ALiBi 논문에서 sinusoidal은 학습 길이를 몇십 토큰만 넘어도 perplexity가 무너졌습니다')],
    foot: foot('예시 구성 ' + tex(String.raw`d_h = 128,\ b = 10^4`) + '. 각도 ' + tex(String.raw`m\theta_i,\ \theta_i = b^{-2i/d}`) + '. 평면 63: ' + tex(String.raw`4096 \times 10^{-4 \cdot 126/128} = 0.473`) + ' rad = 27.1°, ' + tex(String.raw`32768 \times \theta_{63} = 3.78`) + ' rad = 216.8°. 평면 0: ' + tex(String.raw`4096 / 2\pi = 652`) + '바퀴.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '위치 m에서 평면 i의 각도 ' + tex(String.raw`m\theta_i`) + '는 학습 중 어디까지 나왔나?' }, sv(330, 66, 1060, 510, cA + cB + lg)) });
}
/* 계보도: 열 = 갈래, 줄 = 순서. 화살표 라벨 = 앞 논문이 남긴 한계, 또는 뒤 논문의 막힌 지점이 온 곳(점선: 통념·다른 갈래) */
{
  const CX = [0, 270, 540, 810, 1080, 1420], W = 220, H = 42, P = 66, Yr = (r) => r * P;
  const ST = { ab: ['var(--ink)', 'var(--soft)'], re: [SUB, 'var(--soft)'], ro: [NEW, 'var(--gs)'], no: [BLUE, 'var(--bs)'], st: ['var(--mute)', 'none'], root: ['var(--mute)', 'var(--soft)'] };
  const N = {}, node = (id, c, r, name, sub, k, dx, w) => { const x = CX[c] + (dx || 0), y = Yr(r), ww = w || W; N[id] = { x, y, w: ww };
    return B(x, y, ww, H, ST[k][0], ST[k][1], 9, k === 'st') + T(x + ww / 2, y + 19, name, { z: 16.5, b: 800 }) + T(x + ww / 2, y + 36, sub, { z: 13, b: 500, c: 'mute' }); };
  const s = [['SIN', 1, 0, 'sinusoidal', '2017 · embedding 덧셈', 'ab'],
    ['SH', 0, 1, 'Shaw', '2018 · 거리 벡터', 're'], ['T5', 0, 2, 'T5 bias', '2019 · head별 스칼라', 're'], ['AL', 0, 3, 'ALiBi', '2021 · 고정 선형 bias', 're'],
    ['RO', 1, 2, 'RoPE', '2021 · q·k 회전', 'ro'], ['AB', 1, 4, 'ABF', '2023 · base 500K 연속 학습', 'ro'], ['PR', 1, 6, 'p-RoPE', '2024 · 저주파 평면 끔', 'ro'],
    ['PI', 2, 3, 'PI', '2023 · 위치 압축', 'ro'], ['NT', 2, 4, 'NTK-aware · Dynamic', '2023 · base 확대', 'ro'], ['YA', 2, 5, 'YaRN', '2023 · 평면별 혼합 + 온도', 'ro'],
    ['NO', 3, 5, 'NoPE', '2023 · causal mask만', 'no'], ['RN', 3, 7, 'Rope to NoPE', '2025 · SWA RoPE 3 : NoPE 1', 'no'], ['KL', 3, 8, 'Kimi Linear', '2025 · MLA 전 층 NoPE', 'no'],
    ['ML', 4, 3, 'MLA decoupled', '2024 · KV deck', 'ro'], ['V4', 4, 7, 'DeepSeek-V4', '2026 · 64차원 + 출력 역회전', 'ro'],
    ['LG', 5, 0, 'logit 폭주', '세 장치의 공통 문제', 'root', -40, 240], ['QK', 5, 1, 'QK-Norm', '2020 Henry · 2023 ViT-22B', 'st'], ['EC', 5, 2, 'Entropy Collapse', '2023 · σReparam', 'st'], ['SC', 5, 3, 'Gemma 2 softcap', '2024 · cap · tanh(x/cap)', 'st']].map((a) => node.apply(null, a)).join('');
  const cx = (id) => N[id].x + N[id].w / 2, my = (id) => N[id].y + H / 2, bot = (id) => N[id].y + H, top = (id) => N[id].y;
  const EL = (x, y, lines, a) => [].concat(lines).map((t, k) => T(x, y + k * 17, t, { a: a || 'start', z: 13.5, b: 700, c: 'mute' })).join('');
  const ln = (x1, y1, x2, y2, c, dash) => L(x1, y1, x2, y2, 'stroke:' + c + ';stroke-width:2' + (dash ? ';stroke-dasharray:6 4' : ''));
  const VA = (x, y1, y2, c, lab, dash, a) => (dash ? ln(x, y1, x, y2 - 13, c, 1) + AR(x, y2 - 14, x, y2 - 1, c, 2) : AR(x, y1, x, y2 - 1, c, 2))
    + (lab ? EL(x + (a === 'end' ? -8 : 8), (y1 + y2) / 2 + 5 - ([].concat(lab).length - 1) * 8.5, lab, a) : '');
  const e = ln(N.SIN.x, my('SIN'), cx('SH'), my('SIN'), SUB) + VA(cx('SH'), my('SIN'), top('SH'), SUB, '절대 표현이 길이에 묶임')
    + VA(cx('SH'), bot('SH'), top('T5'), SUB, 'value 항 불필요 · 층마다 벡터') + VA(cx('T5'), bot('T5'), top('AL'), SUB, 'T5 느림 · sinusoidal 외삽 붕괴')
    + VA(cx('SIN'), bot('SIN'), top('RO'), NEW, ['위치 덧셈은', 'linear attention과 안 맞음'])
    + ln(N.RO.x + W, my('RO'), cx('ML'), my('RO'), NEW) + VA(cx('PI'), my('RO'), top('PI'), NEW, '긴 파장 평면이 L 밖에서 새 각도') + VA(cx('ML'), my('RO'), top('ML'), NEW, 'RoPE 회전이 key 흡수를 막음(KV deck)', false, 'end')
    + VA(cx('RO'), bot('RO'), top('AB'), NEW, ['연속 사전학습해도', '4~6K 너머 못 봄']) + VA(cx('AB'), bot('AB'), top('PR'), NEW, ['통념: 감쇠가 돕는다', '(q, k 상수 가정)'], true)
    + VA(cx('PI'), bot('PI'), top('NT'), NEW, '모든 평면 s배: 고주파 손실, s ≈ 8') + VA(cx('NT'), bot('NT'), top('YA'), NEW, 'base를 실험으로, 일부 평면 외삽')
    + ln(cx('YA'), bot('YA'), cx('YA'), my('RN'), BLUE) + AR(cx('YA'), my('RN'), N.RN.x - 1, my('RN'), BLUE, 2) + EL(cx('YA') + 8, (bot('YA') + my('RN')) / 2 - 4, ['RoPE 확장(PI·YaRN)도', '긴 길이에서 성능 한계'])
    + VA(900, top('NO') - 54, top('NO'), BLUE, '통념: 상대 PE가 길이 일반화에 낫다', true)
    + VA(960, bot('NO'), top('RN'), BLUE, ['대규모 사전학습 미검증,', '짧은 길이 성능 낮음'])
    + VA(cx('RN'), bot('RN'), top('KL'), BLUE, '다른 갈래: KDA가 위치를 맡음', true)
    + VA(cx('ML'), bot('ML'), top('V4'), NEW, ['다른 출발점: V3 attention을', 'shared-KV MQA로 바꾸자', '위치가 value로 샘'], true)
    + ln(1400, bot('LG'), 1400, my('SC'), 'var(--mute)') + ['QK', 'EC', 'SC'].map((k) => AR(1400, my(k), N[k].x - 1, my(k), 'var(--mute)', 2)).join('')
    + EL(1426, top('QK') - 5, '포화 · 8B에서 logit 5만 초과') + EL(1426, top('EC') - 5, 'LayerNorm을 써도 불안정') + EL(1426, top('SC') - 5, '동기 없음(Bello 2016 인용)')
    + VA(cx('SC'), bot('SC'), bot('SC') + 30, 'var(--mute)', null, true) + EL(cx('SC'), bot('SC') + 48, ['Gemma 3: softcap → QK-norm', '(ViT-22B 등 인용)'], 'middle');
  const LGD = [['ab', '절대'], ['re', '상대(bias)'], ['ro', '회전(RoPE)'], ['no', 'NoPE'], ['st', 'logit 수치 안정성']];
  const lg = LGD.map((g, i) => B(i * 230, 600, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'st') + T(38 + i * 230, 619, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + L(1160, 612, 1210, 612, 'stroke:var(--mute);stroke-width:2.2;stroke-dasharray:6 4') + T(1222, 619, '점선 화살표: 통념이나 다른 갈래에서 출발', { a: 'start', z: 17, b: 600 })
    + T(0, 656, '같은 갈래의 선택 논문 · 절대·상대: learned APE(BERT · GPT-2) · Transformer-XL · KERPLE · FIRE\u2003\u2003길이 확장: xPos · PoSE · LongRoPE\u2003\u2003변형: partial rotary(GPT-NeoX)', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(0, 680, 'NoPE 갈래 후보: Llama 4 iRoPE(NoPE 층 교차, 블로그가 NoPE 논문 인용)', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 방법이 남긴 한계를 다음 방법이 풀며\n**위치를 넣는 자리가 옮겨 가고 일부 층·차원에서 빠졌습니다**', short: '계보도',
    cues: [cue('읽는 법', '열은 갈래, 아래로 갈수록 나중 방법입니다. 화살표 라벨은 뒤 논문 첫 장의 막힌 지점을 줄인 말입니다')],
    body: svg(120, 318, 1680, 690, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const C = [['embedding 덧셈', tex(String.raw`x_m = e_m + \class{g}{p_m}`), '절대 m, n이 섞임', 'sinusoidal'],
    ['logit bias', tex(String.raw`\class{dl_1_d-h}{q_m^\top} \class{dl_d-h_1}{k_n} + \class{g}{b(m - n)}`), '거리 m − n', 'Shaw · T5 · ALiBi'],
    ['q·k 회전', tex(String.raw`(\class{dl_d-h_d-h}{\class{g}{R_m}} \class{dl_d-h_1}{q_m})^\top (\class{dl_d-h_d-h}{\class{g}{R_n}} \class{dl_d-h_1}{k_n})`), '거리 m − n', 'RoPE 계열'],
    ['없음', tex(String.raw`\class{dl_1_d-h}{q_m^\top} \class{dl_d-h_1}{k_n},\ \ n \le m`), 'causal mask뿐', 'NoPE']];
  slides.push({ part: 'p1', sub: '통일 표기', title: '모든 방법을 넣는 자리와\n**내적이 무엇의 함수인가로** 읽습니다', short: '통일 표기',
    cues: [],
    foot: foot(tex(String.raw`m`) + ': query 위치, ' + tex(String.raw`n`) + ': key 위치, ' + tex(String.raw`R_m`) + ': 평면마다 ' + tex(String.raw`m\theta_i`) + ' 회전. 예시 구성 ' + tex(String.raw`d_h = 128`) + '(평면 64개), ' + tex(String.raw`b = 10^4`) + ', ' + tex(String.raw`L = 4\text{K} \to L' = 32\text{K}\ (s = 8)`) + '.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 400, h: 272, d: .2 + i * .1, cls: i === 2 ? 'gl' : '', head: c[0] },
      '<div class="abs nw" style="left:0;right:0;text-align:center;top:84px;font-size:25px">' + c[1] + '</div>'
      + '<div class="abs" style="left:24px;right:24px;top:186px;border-top:1.5px solid var(--line)"></div>'
      + inner(24, 200, 350, 21, c[2], i === 0 ? 'b8' : 'b8 g') + inner(24, 236, 350, 19, c[3], 'b5 m'))).join('')
      + cardS({ x: 120, y: 646, w: 1680, h: 294, d: .6, head: 'RoPE 계열은 같은 막대 그림으로: 평면 i의 주파수 ' + tex(String.raw`\theta_i`) + '와 파장 ' + tex(String.raw`\lambda_i`) },
        '<div class="abs nw" style="left:40px;top:140px;font-size:30px">' + tex(String.raw`\theta_i = b^{-2i/d},\qquad \lambda_i = \frac{2\pi}{\theta_i}`) + '</div>'
        + sv(820, 70, 820, 216, fbars(820, 216, (i) => null, { tk: [1, 3, 5] })) ) });
}
mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 attention 한 층에서\n**위치를 넣는 자리와 logit 크기를** 바꿨습니다', '구조 지도');

/* ---------- PART 2 절대·상대 ---------- */
mapSlide(MAPCFG, 'p2', 2, '절대·상대 갈래는 위치를 embedding에 더하다가\n**logit에 거리 bias로 더하는 쪽으로** 옮겼습니다', '절대·상대 지도');
{
  const hm = heat(0, 30, 24, 16, 17, (r, c) => { const i = Math.floor(c / 2), a = r * Math.pow(1e4, -2 * i / 16); return ((c % 2 ? Math.cos(a) : Math.sin(a)) + 1) / 2; });
  const fig = sv(1180, 86, 420, 480, ML(136, 14, ['위치 벡터 ', tex(String.raw`p_m`), ' (d = 16)'], { z: 18, b: 800 }) + hm + T(136, 466, '차원 → (오른쪽일수록 느림)', { z: 16, b: 600, c: 'mute' }) + T(-12, 50, 'm', { a: 'end', z: 16, b: 700, c: 'mute' }) + T(-12, 72, '↓', { a: 'end', z: 16, b: 700, c: 'mute' }));
  drv({ part: 'p2', sub: 'sinusoidal: 유도', short: 'sinusoidal 유도', steps: 3,
    title: '순서를 모르는 attention에 sin/cos 위치를 더했더니\n**logit에 절대 위치 항이** 섞입니다',
    head: '순서를 모르는 입력 embedding에 위치를 더하면?',
    rows: [[tex(String.raw`x_m = e_m\qquad(\text{토큰 embedding만})`), 0, 100],
      [tex(String.raw`x_m = e_m + \class{g}{p_m},\qquad p_{m,2i} = \sin(m\theta_i),\ \ p_{m,2i+1} = \cos(m\theta_i)`), 1, 100],
      [tex(String.raw`\theta_i = 10000^{-2i/d}\qquad(\lambda_i:\ 2\pi \sim 10^4 \cdot 2\pi)`), 2, 100],
      ['<span style="display:inline-block;padding-left:14px">' + tex(String.raw`\class{dl_1_d}{x_m^\top} \class{dl_d_d}{W} \class{dl_d_1}{x_n} = \underbrace{e_m^\top W e_n}_{\text{내용}} + \underbrace{e_m^\top W \class{g}{p_n} + \class{g}{p_m}^\top W e_n + \class{g}{p_m}^\top W \class{g}{p_n}}_{\text{절대 위치 m, n이 섞임}}`) + '</span>', 3, 140]],
    z: 26, top: 90, fig, cues: [],
    nar: [['p', 'recurrence와 convolution이 없는 Transformer는 순서를 쓸 방법이 없어, 위치 정보를 입력 어딘가에 넣어야 함'],
      ['i', '고정 offset k에 대해 ' + tex(String.raw`p_{m+k}`) + '가 ' + tex(String.raw`p_m`) + '의 선형 함수이므로 <b class="g">상대 위치를 배우기 쉽고</b>, 학습보다 긴 길이로 외삽될 것이라고 가정(둘 다 원문의 가설)']],
    foot: foot(paper('Attention Is All You Need', 2017, '1706.03762') + '. ' + tex(String.raw`W = W_Q^\top W_K`) + '. 오른쪽 그림은 위치 0~23 예시(진할수록 값이 큼).') });
}
{
  const fig2 = (() => { const cx = 260, cy = 220, R = 170, a = 50, k = 70;
    return circ(cx, cy, R) + vec(cx, cy, R, a, 'var(--ink)') + vec(cx, cy, R, a + k, NEW) + arc(cx, cy, 70, a, a + k, NEW, 4)
      + ML(P(cx, cy, R, a)[0] + 12, P(cx, cy, R, a)[1] - 4, [tex(String.raw`p_m`)], { a: 'start', z: 22 })
      + ML(P(cx, cy, R, a + k)[0] - 14, P(cx, cy, R, a + k)[1] - 8, [tex(String.raw`p_{m+k}`)], { a: 'end', z: 22, c: 'g' })
      + ML(cx + 92, cy - 64, [tex(String.raw`k\theta_i`)], { a: 'start', z: 20, c: 'g' }); })();
  evid({ part: 'p2', sub: 'sinusoidal: 근거와 한계', short: 'sinusoidal 근거',
    title: 'sinusoidal의 거리 k 이동은 같은 각도의 회전이지만\n**learned 위치와 BLEU가 같고 외삽은 시험하지 않았습니다**',
    cues: [cue('PART 3', '이 회전을 embedding이 아니라 q·k에 직접 거는 것이 RoPE입니다')],
    head: '위치 m+k의 벡터는 위치 m의 벡터로 어떻게 표현되나?',
    fig: '<div class="abs nw" style="left:36px;top:120px;font-size:25px">' + KT(tex(String.raw`\class{dl_2_1}{\begin{pmatrix}\sin (m+k)\theta_i \\ \cos (m+k)\theta_i\end{pmatrix}} = \class{g}{\underbrace{\class{dl_2_2}{\begin{pmatrix}\cos k\theta_i & \sin k\theta_i \\ -\sin k\theta_i & \cos k\theta_i\end{pmatrix}}}_{m\text{과 무관, 거리 }k\text{만}}}\class{dl_2_1}{\begin{pmatrix}\sin m\theta_i \\ \cos m\theta_i\end{pmatrix}}`)) + '</div>'
      + '<div class="abs" style="left:36px;width:690px;top:320px;border-top:1.5px solid var(--line)"></div>'
      + '<div class="abs nw" style="left:36px;top:360px;font-size:25px">' + KT(tex(String.raw`\class{dl_1_d}{p_m^\top} \class{dl_d_1}{p_n} = \underbrace{\sum_i \cos\big(\class{g}{(m - n)}\theta_i\big)}_{\text{위치끼리 내적은 거리만의 함수}}`)) + '</div>'
      + svk(760, 110, 520, 440, .78, fig2),
    nar: [['e', '통제 비교: Transformer base, newstest2013 dev에서 sinusoid를 learned 위치 embedding으로 바꿔도 BLEU 25.8 → 25.7로 거의 같음(Table 3 (E)). 외삽 가설은 시험하지 않음'],
      ['l', '외삽 가설은 이후 깨짐: L = 512로 학습한 247M LM이 1012에서 PPL 43.54, 15512에서 406.01(ALiBi Table 2). 내적을 펼치면 절대 위치 m, n 항이 logit에 섞임(앞 장)']],
    foot: foot('덧셈 정리 ' + tex(String.raw`\sin(a+b) = \sin a\cos b + \cos a \sin b`) + ', ' + tex(String.raw`\cos(a+b) = \cos a\cos b - \sin a\sin b`) + '로 유도. 아래 식은 ' + tex(String.raw`\sin a \sin b + \cos a \cos b = \cos(a - b)`) + '로 직접 유도.') });
}
{
  const WT = [tex(String.raw`w_{-3}`), tex(String.raw`w_{-2}`), tex(String.raw`w_{-1}`), tex(String.raw`w_{0}`), tex(String.raw`w_{1}`), tex(String.raw`w_{2}`), tex(String.raw`w_{3}`)];
  const fig = sv(1170, 100, 440, 460, (() => { let s = T(200, 14, 'query i = 5, clip k = 3', { z: 18, b: 800 });
    for (let j = 0; j < 11; j++) { const d = Math.max(-3, Math.min(3, j - 5)), y = 36 + j * 38, sat = Math.abs(j - 5) >= 3;
      s += T(70, y + 26, 'j = ' + j, { a: 'end', z: 17, b: 600, c: 'mute' }) + B(86, y, 170, 32, sat ? SUB : 'var(--soft2)', sat ? 'var(--soft)' : 'var(--card)', 5) + ML(171, y + 23, [WT[d + 3]], { z: 21, b: 800, c: sat ? 'amber' : 'ink' }); }
    return s + T(330, 64, 'j − i ≤ −3', { z: 17, b: 700, c: 'amber' }) + T(330, 88, '같은 벡터', { z: 17, b: 600, c: 'amber' }) + T(330, 372, 'j − i ≥ 3', { z: 17, b: 700, c: 'amber' }) + T(330, 396, '같은 벡터', { z: 17, b: 600, c: 'amber' }); })());
  drv({ part: 'p2', sub: 'Shaw relative: 유도', short: 'Shaw 유도', steps: 3,
    title: '절대 위치 표현이 시퀀스 길이에 묶여 있어\n**거리별 학습 벡터를 key·value에** 더했습니다',
    head: '절대 위치 대신 두 토큰 사이 거리를 attention 식에 넣으면?',
    rows: [[tex(String.raw`e_{ij} = \frac{x_i W^Q (x_j W^K)^\top}{\sqrt{d_z}}`), 0, 100],
      [tex(String.raw`e_{ij} = \frac{x_i W^Q (x_j W^K + \class{dl_1_d-z}{\class{g}{a^K_{ij}}})^\top}{\sqrt{d_z}}`), 1, 112],
      [tex(String.raw`a^K_{ij} = \class{g}{w^K_{\mathrm{clip}(j-i,\,k)}},\qquad \mathrm{clip}(x, k) = \max(-k, \min(k, x))`), 2, 100],
      [tex(String.raw`z_i = \sum_j \alpha_{ij}\,(x_j W^V + \class{dl_1_d-z}{\class{g}{a^V_{ij}}})\qquad \underbrace{2k+1}_{\text{거리 종류}}\ \text{개 벡터를 학습}`), 3, 130]],
    z: 26, top: 90, fig, cues: [],
    nar: [['p', 'Transformer는 구조에 위치가 없어 입력에 절대 위치 표현을 더해야 하고, 그 표현은 전체 시퀀스 길이에 묶임'],
      ['i', '상대 위치 표현은 길이와 무관하고, 먼 거리의 정확한 값은 쓸모가 적으니 <b class="g">거리를 k에서 자르면</b> 학습 때 못 본 길이로도 일반화할 수 있다고 봄']],
    foot: foot(paper('Self-Attention with Relative Position Representations', 2018, '1803.02155') + '. 기계 번역 실험은 base ' + tex(String.raw`k = 16`) + ', big ' + tex(String.raw`k = 8`) + '. 오른쪽은 ' + tex(String.raw`k = 3`) + ' 예시.') });
}
{
  const g = GH(0, 22, 'newstest2014 BLEU: sinusoidal → Shaw')
    + hbar(300, 44, 520, 44, .3, 1.4, NEW, 'EN-DE base', '+0.3 (26.5 → 26.8)') + hbar(300, 102, 520, 44, 1.3, 1.4, NEW, 'EN-DE big', '+1.3 (27.9 → 29.2)') + hbar(300, 160, 520, 44, .3, 1.4, NEW, 'EN-FR big', '+0.3 (41.2 → 41.5)')
    + L(0, 236, 1100, 236, 'stroke:var(--line);stroke-width:2')
    + GH(0, 278, 'newstest2013 dev BLEU: 두 항 중 무엇을 빼나 (base)')
    + hbar(300, 298, 520, 40, 25.8, 26, 'var(--mute)', '둘 다', '25.8') + hbar(300, 346, 520, 40, 25.8, 26, NEW, 'key 항만', '25.8')
    + hbar(300, 394, 520, 40, 25.3, 26, 'var(--mute)', 'value 항만', '25.3') + hbar(300, 442, 520, 40, 12.5, 26, SUB, '둘 다 없음', '12.5');
  evid({ part: 'p2', sub: 'Shaw relative: 근거와 한계', short: 'Shaw 근거',
    title: '같은 코드의 sinusoidal보다 BLEU가 0.3~1.3 올랐고\n**value 쪽 항은 빼도 같았습니다**',
    head: '같은 Transformer에서 위치 표현만 바꾸면?', fig: sv(40, 84, 1100, 490, g),
    nar: [['e', '통제 비교(Transformer base·big, WMT14): 같은 코드로 재현한 sinusoidal 대비 newstest2014 BLEU EN-DE base 26.5 → 26.8, big 27.9 → <b class="g">29.2</b>, EN-FR big 41.2 → 41.5. 절대 위치를 함께 넣어도 더 오르지 않음'],
      ['l', 'step당 속도가 7% 줄어듦. value 쪽 항은 빼도 BLEU가 같고 k ≥ 2면 차이가 거의 없음. 다른 과제에서도 그런지는 후속 과제로 남김']],
    foot: foot(paper('Self-Attention with Relative Position Representations', 2018, '1803.02155') + '. Table 1·3. 상승폭 ' + tex(String.raw`26.8 - 26.5 = 0.3,\ 29.2 - 27.9 = 1.3,\ 41.5 - 41.2 = 0.3`) + '. 아래 막대는 0부터.') });
}
drv({ part: 'p2', sub: 'T5 bias → ALiBi: 유도', short: 'T5·ALiBi 유도', steps: 3,
  title: 'T5는 거리 벡터를 head별 스칼라로 줄였고\n**ALiBi는 외삽되도록 그 스칼라를 직선으로** 고정했습니다',
  head: 'Shaw의 key 쪽 벡터를 logit에 더하는 스칼라 하나로 줄이면?',
  rows: [[tex(String.raw`\class{dl_1_d-z}{q_i^\top} (\class{dl_d-z_1}{k_j} + \class{dl_d-z_1}{a^K_{ij}})\qquad(\text{Shaw: 벡터})`), 0, 110],
    [tex(String.raw`q_i^\top k_j + \class{g}{b_h\big(\mathrm{bucket}(i - j)\big)}\qquad(\text{T5})`), 1, 100],
    [tex(String.raw`\class{dl_1_d-k}{q_i^\top} \class{dl_d-k_1}{k_j} - \class{am}{m_h\,(i - j)}\qquad(\text{ALiBi})`), 2, 110],
    [tex(String.raw`m_h = 2^{-8h/n_h}\ \ \Rightarrow\ \ n_h = 8:\ \underbrace{\tfrac12, \tfrac14, \dots, \tfrac1{256}}_{\text{head마다 다른 기울기}}`), 3, 140]],
  z: 26, top: 90, nw: 640, nlw: 900, cues: [],
  nar: [['p', 'Shaw는 층마다 거리 벡터를 key·value에 학습하는데 value 쪽 항은 빼도 BLEU가 같았음. T5 원문은 단순화 동기를 쓰지 않고 층 간 공유만 효율 때문이라 씀', 'T5 · 막힌 지점'],
    ['i', '한 층은 128 너머를 구별하지 못해도 뒤 층이 앞 층의 지역 정보를 조합해 먼 거리를 알 수 있다고 봄. 파라미터는 head별 스칼라 32개', 'T5 · 핵심 통찰'],
    ['p', 'sinusoidal은 학습 길이를 몇십 token만 넘어도 PPL이 무너지고, 외삽이 되는 T5 bias는 느리고 메모리를 더 씀', 'ALiBi · 막힌 지점'],
    ['i', '위치를 표현으로 외삽하지 말고 거리 페널티를 score에 <b class="g">같은 직선으로 계속</b> 적용하면 학습 길이 밖에서도 처음 보는 값이 없음. 학습 파라미터 0개', 'ALiBi · 핵심 통찰']],
  foot: foot(paper('T5', 2019, '1910.10683') + ' · ' + paper('ALiBi', 2021, '2108.12409') + '. ALiBi bias는 ' + tex(String.raw`\sqrt{d_k}`) + '로 나누지 않음.') });
{
  /* T5 개략도: 칸 폭이 로그로 넓어지다 128 이상은 한 칸 */
  const WD = [1, 1, 1, 1, 2, 2, 4, 4, 8, 8, 16, 16, 32, 32], X = (d) => 40 + Math.log2(d + 1) / Math.log2(257) * 700;
  let t5 = '', acc = 0; WD.forEach((w, k) => { t5 += '<rect x="' + X(acc).toFixed(1) + '" y="80" width="' + (X(acc + w) - X(acc) - 2).toFixed(1) + '" height="60" rx="3" style="fill:' + SUB + ';fill-opacity:' + (.25 + .05 * k).toFixed(2) + '"/>'; acc += w; });
  t5 += '<rect x="' + X(128).toFixed(1) + '" y="80" width="' + (X(256) - X(128)).toFixed(1) + '" height="60" rx="3" style="fill:' + SUB + '"/>' + T((X(128) + X(256)) / 2, 66, '≥ 128: 한 칸', { z: 18, b: 800, c: 'amber' });
  t5 += [0, 4, 16, 64, 128].map((d) => L(X(d), 146, X(d), 156, 'stroke:var(--mute);stroke-width:2') + T(X(d), 180, '' + d, { z: 17, b: 600, c: 'mute' })).join('') + T(390, 214, '거리 i − j (로그 축)', { z: 17, b: 700, c: 'mute' })
    + T(40, 30, '가까운 거리: 칸이 좁음', { a: 'start', z: 19, b: 700 }) + T(560, 30, '먼 거리: 칸이 넓음', { a: 'end', z: 19, b: 700 });
  /* ALiBi: bias = −m·d, d = 0..32 */
  const ax = (d) => 60 + d / 32 * 500, ay = (b) => 40 + (-b) / 16 * 260;
  let al = L(60, 40, 560, 40, 'stroke:var(--mute);stroke-width:1.5') + L(60, 40, 60, 300, 'stroke:var(--mute);stroke-width:1.5')
    + [0, 8, 16, 24, 32].map((d) => T(ax(d), 22, '' + d, { z: 16, b: 600, c: 'mute' })).join('') + [-4, -8, -12, -16].map((b) => T(50, ay(b) + 6, '' + b, { a: 'end', z: 16, b: 600, c: 'mute' })).join('');
  for (let h = 1; h <= 8; h++) { const m = Math.pow(2, -h), dEnd = Math.min(32, 16 / m); al += poly([[ax(0), ay(0)], [ax(dEnd), ay(-m * dEnd)]], NEW, h === 1 || h === 8 ? 4 : 2); }
  al += T(ax(32) + 12, ay(-16) + 6, 'head 1: m = 1/2', { a: 'start', z: 18, b: 800, c: 'g' }) + T(ax(32) + 12, ay(-0.125) + 6, 'head 8: m = 1/256', { a: 'start', z: 18, b: 800, c: 'g' })
    + T(310, 340, '거리 i − j → (bias는 −m·(i − j))', { z: 17, b: 700, c: 'mute' });
  const ns = NS([['e', '통제 비교 없음: T5 원문은 위치 방식 비교를 future work로 미뤘고, 위치 방식에 대한 headline 결과도 없음', 'T5 · 근거'],
    ['l', '한 층 안에서 128 너머는 같은 bias. ALiBi의 측정에서 T5 bias는 약 2L 근처가 최저 PPL이고 그 뒤 나빠지며, 느리고 긴 길이에서 OOM', 'T5 · 남은 한계']], [840, 840]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'T5 bias · ALiBi: 거리 곡선', short: 'bias 그림',
    title: 'T5 bias는 거리 128부터 한 칸으로 묶이고\n**ALiBi는 head마다 기울기만** 다릅니다',
    cues: [],
    foot: foot('T5 그림은 개략도: 칸 폭과 개수는 예시이고, 원문은 32칸이 offset 128까지 로그로 넓어진다고만 씀. ALiBi 기울기는 ' + tex(String.raw`n_h = 8`) + '의 ' + tex(String.raw`2^{-1}, \dots, 2^{-8}`) + '.'),
    body: cardS({ x: 120, y: 352, w: 830, h: ch, d: .2, head: 'T5: 거리를 몇 칸으로 묶나?' }, svk(30, 84, 790, 300, Math.min(1, (ch - 100) / 300), t5))
      + cardS({ x: 970, y: 352, w: 830, h: ch, d: .4, cls: 'gl', head: 'ALiBi: 거리에 따라 logit을 얼마나 깎나?' }, svk(30, 78, 790, 350, Math.min(1, (ch - 96) / 350), al)) + ns.html });
}
{
  /* 원리 장: 가로 20칸은 위치(거리) 개략, 10칸째가 학습 길이 L = 512 */
  const ends = (l1, c1, l2, r2, c2) => L(420, 44, 420, 250, 'stroke:var(--ink);stroke-width:2;stroke-dasharray:7 5') + T(60, 274, '0', { a: 'start', z: 16, b: 600, c: 'mute' }) + T(420, 274, 'L = 512', { z: 16, b: 700 }) + T(780, 274, '15512', { a: 'end', z: 16, b: 600, c: 'mute' })
    + T(240, 300, '학습 범위', { z: 17, b: 700, c: 'mute' }) + T(600, 300, r2, { z: 17, b: 800, c: c2 }) + T(24, 350, l1, { a: 'start', z: 21, b: 800, c: c1 }) + T(24, 386, l2, { a: 'start', z: 18, b: 600, c: 'mute' });
  const sinF = heat(60, 60, 5, 20, 36, (r, c) => (Math.sin(c * Math.pow(4, -r)) + 1) / 2, (r, c) => c >= 10 ? SUB : 'var(--mute)');
  const aliF = L(60, 60, 780, 60, 'stroke:var(--mute);stroke-width:1.5') + [[.5, '1/2'], [.25, '1/4'], [.125, '1/8']].map((m) => poly([[60, 60], [780, 60 + m[0] * 20 * 18]], NEW, m[0] === .5 ? 4 : 2.5)
    + T(776, 48 + m[0] * 20 * 18 - (m[0] === .5 ? 22 : 0), 'm = ' + m[1], { a: 'end', z: 16, b: 800, c: 'g' })).join('') + T(52, 66, '0', { a: 'end', z: 15, b: 600, c: 'mute' });
  principle({ part: 'p2', sub: 'ALiBi: sinusoidal 비교', short: 'ALiBi 비교',
    title: '위치 벡터 대신 거리에 비례하는 bias를 logit에 더하면\n**15512 평가 PPL이 406에서 18.3으로** 내려갑니다', metric: '15512 PPL (낮을수록 좋음)',
    B: { h: 'sinusoidal: embedding에 위치 벡터', fig: T(24, 30, '위치마다 더하는 sin/cos 벡터 (20칸 예시)', { a: 'start', z: 18, b: 600, c: 'mute' }) + sinF
      + ends('L 밖 위치는 학습에 없던 벡터', 'amber', '내적에 절대 위치 m, n 항이 섞임', '처음 보는 위치 벡터', 'amber'), v: 406.01, t: '406.01' },
    A: { h: 'ALiBi: logit에 −m·(i − j)', fig: T(24, 30, 'head마다 기울기 m만 다른 거리 bias (20칸 예시)', { a: 'start', z: 18, b: 600, c: 'mute' }) + aliF
      + ends('L 밖에서도 같은 직선: 처음 보는 값 없음', 'g', '학습 파라미터 0개, 거리 페널티만 더함', '같은 직선이 이어짐', 'g'), v: 18.31, t: '18.31' },
    keep: '247M LM · WikiText-103 · 학습 L = 512 · 평가 길이와 seed는 같고, 위치 방식만 바꿨습니다',
    foot: foot('<span style="word-break:keep-all">' + paper('ALiBi', 2021, '2108.12409') + ' Table 2. 그림은 위치 20칸 개략도(가로축은 비례 아님, 위치 벡터 값은 예시). 막대는 같은 표의 ' + tex(String.raw`L_{\text{valid}} = 15512`) + ' PPL이고 0에서 시작. 같은 표에서 rotary 79.25, T5 bias는 OOM.</span>') });
}
{
  const LV = [512, 1012, 2512, 4512, 8512, 12512, 15512];
  const S = [['sinusoidal', [20.05, 43.54, 132.41, 209.37, 305.65, 373.17, 406.01], 'var(--ink)'], ['rotary', [20.07, 21.37, 31.58, 39.15, 54.98, 69.70, 79.25], NEW],
    ['T5 bias', [19.65, 18.79, 20.41, 25.91, 43.08, 64.94, null], SUB], ['ALiBi', [19.73, 18.73, 18.41, 18.41, 18.34, 18.31, 18.31], BLUE]];
  const X = (v) => 90 + (Math.log10(v) - Math.log10(512)) / (Math.log10(15512) - Math.log10(512)) * 780, Y = (v) => 380 - (Math.log10(v) - 1) / (Math.log10(500) - 1) * 340;
  let g = [10, 20, 50, 100, 200, 500].map((v) => L(90, Y(v), 870, Y(v), 'stroke:var(--line);stroke-width:1') + T(80, Y(v) + 6, '' + v, { a: 'end', z: 15, b: 600, c: 'mute' })).join('')
    + [512, 1012, 2512, 4512, 8512, 15512].map((v) => T(X(v), 406, '' + v, { z: 15, b: 600, c: 'mute' })).join('') + T(480, 434, '평가 길이 L_valid (로그 축, 학습 L = 512)', { z: 16, b: 700, c: 'mute' })
    + T(20, 200, 'PPL', { z: 16, b: 700, c: 'mute' });
  S.forEach((s) => { const pts = LV.map((v, k) => s[1][k] == null ? null : [X(v), Y(s[1][k])]).filter(Boolean); g += poly(pts, s[2], s[0] === 'ALiBi' ? 5 : 3.5) + pts.map((p) => dot(p[0], p[1], s[2], 5)).join('');
    const last = pts[pts.length - 1], v = s[1][pts.length - 1]; g += T(s[1][6] == null ? X(2512) : last[0] + 12, s[1][6] == null ? Y(13) : last[1] + 6, s[1][6] == null ? 'T5 bias: 12512에서 ' + v + ', 13512부터 OOM' : s[0] + ' ' + v, { a: 'start', z: 16, b: 800, c: s[2] === NEW ? 'g' : s[2] === SUB ? 'amber' : s[2] === BLUE ? 'blue' : 'ink' }); });
  evid({ part: 'p2', sub: 'ALiBi: 통념과 근거', short: 'ALiBi 근거',
    title: '통념: sinusoidal은 학습 길이 밖으로 외삽된다\n→ ALiBi: **15512 평가에서 PPL 406 대 18.3입니다**',
    head: '같은 247M LM을 L = 512로 학습하고 더 길게 평가하면?', fig: sv(40, 84, 1100, 490, g),
    nar: [['e', '통제 비교(WikiText-103, 247M, 위치 방식과 학습 길이 외 설정·seed 동일): L = 512 학습 뒤 15512에서 sinusoidal 406.01, rotary 79.25, T5 bias OOM, ALiBi <b class="g">18.31</b>. 1.3B에서는 ALiBi L = 1024가 2048 평가에서 sinusoidal L = 2048보다 PPL이 0.09 낮고 메모리는 3.1GB 적음'],
      ['l', 'sliding window로 평가해 앞쪽 token의 문맥 부족(early token curse)을 없애면 길이를 늘려도 PPL이 평평함(L = 512 모델 17.98 → 18.30). 원문은 ALiBi가 학습 길이보다 긴 문맥을 쓰지 않을 수 있다고 씀']],
    foot: foot(paper('ALiBi', 2021, '2108.12409') + '. Table 2(L = 512), Table 11(1.3B, ' + tex(String.raw`9.01 - 8.92 = 0.09`) + '), Table 15(sliding window). 통념 출처: Vaswani §3.5 "may allow the model to extrapolate to sequence lengths longer than the ones encountered during training"(가설).') });
}

/* ---------- PART 3 RoPE ---------- */
mapSlide(MAPCFG, 'p3', 3, 'RoPE는 위치를 더하지 않고\n**q와 k를 평면마다 회전시켰습니다**', 'RoPE 지도');
{
  const fig = sv(1160, 96, 460, 460, (() => { let s = ML(200, 14, ['회전 행렬 ', tex(String.raw`R_m`), ' (d = 8)'], { z: 18, b: 800 }); const cs = 46, x0 = 16, y0 = 40;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const on = Math.floor(r / 2) === Math.floor(c / 2); s += '<rect x="' + (x0 + c * cs) + '" y="' + (y0 + r * cs) + '" width="' + (cs - 3) + '" height="' + (cs - 3) + '" rx="3" style="fill:' + (on ? NEW : 'var(--soft)') + ';fill-opacity:' + (on ? .25 + .15 * (3 - Math.floor(r / 2)) : 1) + '"/>'; }
    ['1', '0.1', '0.01', '0.001'].forEach((v, k) => { s += ML(x0 + 8 * cs + 14, y0 + k * 2 * cs + cs + 6, [[tex(String.raw`\theta_0`), tex(String.raw`\theta_1`), tex(String.raw`\theta_2`), tex(String.raw`\theta_3`)][k], ' = ' + v], { a: 'start', z: 17, b: 700, c: 'g' }); });
    return s + ML(200, y0 + 8 * cs + 36, ['2×2 블록마다 각도 ', tex(String.raw`m\theta_i`)], { z: 17, b: 600, c: 'mute' }); })());
  drv({ part: 'p3', sub: 'RoPE: 유도', short: 'RoPE 유도', steps: 3,
    title: '위치를 더하는 방식은 linear attention과 맞지 않아\n**q와 k를 회전시켰더니 내적에 거리 n − m만** 남습니다',
    head: '위치를 더하지 않고 q, k를 위치만큼 회전시키면?',
    rows: [[tex(String.raw`\class{dl_1_d}{q_m^\top} \class{dl_d_1}{k_n} = (W_q x_m)^\top (W_k x_n)`), 0, 100],
      [tex(String.raw`q_m = \class{dl_d_d}{\class{g}{R_m}}\, W_q x_m,\qquad k_n = \class{dl_d_d}{\class{g}{R_n}}\, W_k x_n`), 1, 100],
      [tex(String.raw`\class{dl_1_d}{q_m^\top} \class{dl_d_1}{k_n} = x_m^\top W_q^\top\, \class{g}{\class{dl_d_d}{R_m^\top} \class{dl_d_d}{R_n}}\, W_k x_n`), 2, 100],
      [tex(String.raw`= x_m^\top W_q^\top\, \boxed{\class{dl_d_d}{\class{g}{R_{n-m}}}}\, W_k x_n\qquad \underbrace{\class{dl_d_d}{R_m^\top} \class{dl_d_d}{R_n} = R_{n-m}}_{\text{회전은 직교, 각도끼리 뺄셈}}`), 3, 140]],
    z: 26, top: 90, fig, cues: [cue('구현', '2×2 블록 대각 행렬이라 행렬곱 없이 짝수·홀수 좌표에 cos·sin을 원소별로 곱합니다')],
    nar: [['p', 'sinusoidal처럼 위치를 token 표현에 더하면 logit에 절대 위치 m, n 항이 섞이고(앞 장), 상대 위치 방식은 attention 행렬의 모든 쌍에 항을 더해야 해서 linear attention과 결합하기 어려움'],
      ['i', 'q와 k를 위치만큼 회전하면 회전의 직교성 때문에 내적에 ' + tex(String.raw`R_{n-m}`) + '만 남아, <b class="g">절대 위치를 넣고도 상호작용은 상대 거리</b>로 표현됨']],
    foot: foot(paper('RoFormer: Enhanced Transformer with Rotary Position Embedding', 2021, '2104.09864') + '. ' + tex(String.raw`R_m = \mathrm{diag}\big(\rho(m\theta_0), \dots, \rho(m\theta_{d/2-1})\big)`) + ', ' + tex(String.raw`\rho`) + ': 2×2 회전. 오른쪽은 ' + tex(String.raw`d = 8,\ b = 10^4`) + ' 예시.') });
}
{
  const pane = (cx, m, n) => { const R = 150, aq = deg(m), ak = deg(n);
    return circ(cx, 200, R) + vec(cx, 200, R, ak, SUB) + vec(cx, 200, R, aq, NEW) + arc(cx, 200, 62, ak, aq, 'var(--ink)', 4)
      + T(cx, 420, '(m, n) = (' + m + ', ' + n + ')', { z: 22, b: 800 }) + T(cx, 452, 'q 회전 ' + aq.toFixed(1) + '°, k 회전 ' + ak.toFixed(1) + '°', { z: 18, b: 600, c: 'mute' }); };
  const s = pane(220, 2, 0) + pane(740, 5, 3) + T(480, 200, '사잇각', { z: 20, b: 800 }) + T(480, 230, '둘 다 114.6°', { z: 20, b: 800, c: 'g' })
    + B(0, 490, 24, 20, NEW, NEW, 4) + T(34, 507, 'q (위치 m)', { a: 'start', z: 18, b: 600 }) + B(200, 490, 24, 20, SUB, SUB, 4) + T(234, 507, 'k (위치 n)', { a: 'start', z: 18, b: 600 });
  slides.push({ part: 'p3', sub: 'RoPE: 회전 기하', short: 'RoPE 그림',
    title: '위치 쌍 (2, 0)과 (5, 3)은 회전량이 달라도\n**사잇각이 같아 점수가 같습니다**',
    cues: [],
    foot: foot('평면 0(' + tex(String.raw`\theta_0 = 1`) + ' rad), 회전 전 q와 k가 같은 방향인 예시. 사잇각 ' + tex(String.raw`(m - n)\theta_0 = 2`) + ' rad = 114.6°. 286.5° = 5 rad.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '평면 0에서 q는 ' + tex(String.raw`m\theta_0`) + ', k는 ' + tex(String.raw`n\theta_0`) + '만큼 돌면 사잇각은?' }, sv(360, 70, 960, 520, s)) });
}
{
  const W = 1100, x0 = 78, pw = W - x0 - 10, bw = pw / NP;
  const s = fbars(W, 470, (i) => lam(i) > LT ? [lam(i), SUB] : null)
    + T(x0 + 10, 34, 'i = 0~45: 4K 안에서 여러 바퀴 → 가까운 거리 구별', { a: 'start', z: 17, b: 800 })
    + T(x0 + pw, 34, 'i = 46~63: 한 바퀴 미만', { a: 'end', z: 17, b: 800, c: 'amber' }) + L(x0 + 46 * bw, 44, x0 + 46 * bw, 400, 'stroke:var(--amber);stroke-width:1.5;stroke-dasharray:4 4');
  evid({ part: 'p3', sub: 'RoPE: 근거와 한계', short: 'RoPE 파장',
    title: 'WMT14 BLEU는 27.3 → 27.5였지만 평면 64개 중 18개는\n**학습 길이 4K 안에서 한 바퀴도 돌지 못합니다**',
    head: '예시 구성(' + tex(String.raw`d_h = 128,\ b = 10^4`) + ')에서 평면별 파장은?', fig: sv(30, 86, W, 470, s),
    nar: [['e', '통제 비교: WMT14 EN-DE, Transformer-base에서 위치 방식만 바꿔 BLEU 27.3 → <b class="g">27.5</b>. BERT 사전학습에서 MLM loss가 더 빨리 수렴(Fig. 3, 수치 없음)'],
      ['l', '원문은 왜 더 빨리 수렴하고 장문에서 나은지 설명하지 못했다고 씀. 파장이 L보다 긴 평면은 절대 위치처럼 쓰여 L 밖에서 처음 보는 각도에 들어감(YaRN §3.2) → 길이 확장']],
    foot: foot(tex(String.raw`\lambda_i = 2\pi \cdot 10^{4 \cdot 2i/128}`) + ': ' + tex(String.raw`\lambda_0 = 6.3`) + ', ' + tex(String.raw`\lambda_{63} = 54{,}410`) + '. ' + tex(String.raw`\lambda_i > 4096`) + '은 ' + tex(String.raw`i \ge 46`) + '(18개). RoFormer Table 1.') });
}

/* ---------- PART 4 길이 확장 ---------- */
mapSlide(MAPCFG, 'p4', 4, '길이 확장 갈래는 회전은 그대로 두고\n**평면별 주파수와 온도만** 바꿨습니다', '길이 확장 지도');
{
  const a63 = deg(LT * th(63));
  const fig = sv(1120, 96, 500, 470, circ(180, 200, 160) + arc(180, 200, 160, a63, deg(LX * th(63)), SUB, 8, true) + arc(180, 200, 160, 0, a63, NEW, 12)
    + vec(180, 200, 160, a63, NEW) + T(356, 124, 'PI: 32K → 27.1°', { a: 'start', z: 18, b: 800, c: 'g' })
    + T(180, 410, '평면 63', { z: 19, b: 800 }) + T(180, 440, '점선: PI 없이 32K → 216.8°', { z: 17, b: 600, c: 'amber' }));
  drv({ part: 'p4', sub: 'PI: 유도', short: 'PI 유도', steps: 3,
    title: 'RoPE를 학습 길이 밖으로 외삽하면 score가 폭주해\n**위치를 s = 8로 나눠 모든 각도를 학습 범위 안에** 넣었습니다',
    head: '4K로 학습한 RoPE에 32K 입력을 넣으려면?',
    rows: [[tex(String.raw`\text{각도 } m\,\theta_i,\qquad m \in [0, L'),\ L' = 32\text{K}`), 0, 100],
      [tex(String.raw`\class{g}{\frac{m}{s}}\,\theta_i,\qquad s = \frac{L'}{L} = 8`), 1, 110],
      [tex(String.raw`\text{평면 63:}\ \ \frac{32768}{8}\,\theta_{63} = 0.473\ \text{rad} = 27.1^\circ\ \ (\text{학습 범위 안})`), 2, 100],
      [tex(String.raw`\text{평면 0:}\ \ \underbrace{\theta_0 / s = 0.125\ \text{rad}}_{\text{이웃 토큰 각도 차가 1/8로}}\ \ (\text{원래 } 1\ \text{rad})`), 3, 130]],
    z: 26, top: 86, fig, cues: [],
    nar: [['p', 'RoPE 모델에 학습 길이 밖 위치를 넣으면 attention score가 폭주해 LLaMA 7B는 2048 너머 PPL이 10³을 넘음. 8192로 직접 미세조정해도 10,000 step 뒤 유효 문맥이 2560'],
      ['i', '범위 밖으로 외삽하지 말고 위치를 학습 범위 안으로 압축해 <b class="g">보간</b>하면, 보간 오차 상한이 외삽보다 약 600배 작음(LLaMA 7B 설정)']],
    foot: foot(paper('Extending Context Window of Large Language Models via Position Interpolation', 2023, '2306.15595') + '. 각도는 예시 구성.') });
}
{
  const s = fbars(1180, 470, (i) => [lam(i) * SC, NEW], { lx: 1 });
  slides.push({ part: 'p4', sub: 'PI: 파장 변화', short: 'PI 그림',
    title: 'PI는 64개 평면의 파장을 모두 8배로 늘려\n**고주파 평면의 해상도까지** 잃습니다',
    cues: [],
    foot: foot(tex(String.raw`\lambda_i' = s\,\lambda_i = 8\lambda_i`) + '. 평면 0: 6.3 → 50.3, 평면 63: 54K → 435K.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'PI 뒤 평면별 파장은? (초록 막대: 바뀐 파장, 가로 눈금: 원래 파장)' }, sv(240, 86, 1180, 470, s)) });
}
{
  const PX = (v) => (v - 6.5) / 1.3 * 560;
  const grp = (y, lab, ft, pi) => T(0, y + 34, lab, { a: 'start', z: 18, b: 800 })
    + hbar(240, y, 560, 30, PX(ft), 560, 'var(--mute)', '직접 FT', '' + ft.toFixed(2)) + hbar(240, y + 36, 560, 30, PX(pi), 560, NEW, 'PI', '' + pi.toFixed(2));
  const g = GH(0, 22, 'PG19 PPL (막대는 6.5에서 시작, 낮을수록 좋음)') + grp(44, '2K', 7.21, 7.13) + grp(130, '4K', 7.34, 6.96) + grp(216, '8K', 7.69, 6.95)
    + L(0, 318, 1100, 318, 'stroke:var(--line);stroke-width:2') + GH(0, 358, 'passkey 유효 문맥 (토큰)')
    + hbar(240, 378, 560, 36, 2560, 8192, 'var(--mute)', '직접 FT 10,000 step', '2560') + hbar(240, 424, 560, 36, 8192, 8192, NEW, 'PI 200 step', '8192');
  evid({ part: 'p4', sub: 'PI: 근거와 한계', short: 'PI 근거',
    title: '직접 미세조정 10,000 step보다 PI 1,000 step이\n**8K perplexity가 낮고 유효 문맥 8192에** 닿습니다',
    head: 'LLaMA 7B를 8192로 늘릴 때 직접 미세조정과 PI는?', fig: sv(40, 84, 1100, 480, g),
    nar: [['e', '통제 비교(LLaMA 7B, 8192 목표, Pile로 미세조정): 직접 미세조정(10,000 step) PG19 PPL 7.21 / 7.34 / 7.69(2K / 4K / 8K) 대 PI(1,000 step) 7.13 / 6.96 / <b class="g">6.95</b>. passkey 유효 문맥은 직접 미세조정 2560, PI는 200 step만에 8192'],
      ['l', '모든 평면을 똑같이 s배 늘려 고주파 성분을 잃고, PI 계열 미세조정은 s ≈ 8 근처부터 출력이 나빠짐(YaRN §3.1)']],
    foot: foot(paper('Position Interpolation', 2023, '2306.15595') + '. Table 1(PG19), Table 4(유효 문맥).') });
}
{
  const fig = sv(1120, 90, 470, 470, fbars(470, 400, (i) => [lam(i) * Math.pow(SC, 2 * i / (D - 2)), NEW], { lx: 1 }));
  drv({ part: 'p4', sub: 'NTK-aware · Dynamic NTK', short: 'NTK 유도', steps: 3,
    title: 'PI가 고주파 평면까지 늘려 s ≈ 8에서 막히자\n**base를 8.3만으로 키워 고주파는 두고 저주파만** 늘렸습니다',
    head: '위치를 나누지 않고 base b를 바꾸면?',
    rows: [[tex(String.raw`\theta_i = b^{-2i/d},\qquad b = 10^4`), 0, 100],
      [tex(String.raw`\theta_i' = \class{g}{b'}^{-2i/d},\qquad b' = b\, s^{d/(d-2)} = 82{,}685`), 1, 100],
      [tex(String.raw`\frac{\lambda_i'}{\lambda_i} = s^{2i/(d-2)}:\ \ \underbrace{i = 0 \to 1}_{\text{고주파 유지}},\ \ \underbrace{i = 63 \to 8}_{\text{저주파는 PI만큼}}`), 2, 130],
      [tex(String.raw`\text{Dynamic NTK:}\ \ s = \class{am}{\max(1,\ l'/L)}\ \ (l':\ \text{현재 길이})`), 3, 110]],
    z: 26, top: 86, nw: 640, fig, fk: .55, nlw: 640, cues: [],
    nar: [['p', 'PI는 모든 평면을 같은 비율로 늘려 고주파 성분을 지우고, 배율이 클수록 손상이 커져 s ≈ 8에서 막힘'],
      ['i', '고주파는 덜, 저주파는 더 늘리면 가까운 순서를 지키며 길이를 늘릴 수 있고, <b class="g">base를 바꾸면</b> 이것이 한 번에 됨'],
      ['e', '원 게시글의 근거는 미확인. YaRN의 재현(LLaMA 7B, s = 16): 미세조정 없이 16K PPL 6.85로 PI(10² 초과)보다 낫지만, 400 step 미세조정 뒤 32K에서 8.49로 PI(3.57)보다 나쁨'],
      ['l', '최적 base를 실험으로 찾아야 하고, 일부 평면이 범위 밖으로 외삽돼 s를 목표보다 크게 잡아야 함']],
    foot: foot('NTK-aware: bloc97, 2023, ' + ref('Reddit r/LocalLLaMA 게시글', 'https://www.reddit.com/r/LocalLLaMA/comments/14lz7j5/ntkaware_scaled_rope_allows_llama_models_to_have/') + ' · Dynamic NTK: emozilla, 2023, Reddit 게시글. 식은 ' + paper('YaRN', 2023, '2309.00071') + ' Appendix A.2, 수치는 Table 5. ' + tex(String.raw`b' = 10^4 \cdot 8^{128/126}`) + '.') });
}
{
  const fig = sv(1130, 90, 500, 470, (() => { const X = (r) => 40 + (Math.log10(r) + 1.3) / 4.3 * 420, Yg = (g) => 320 - g * 260;
    let s = L(40, 320, 460, 320, 'stroke:var(--mute);stroke-width:1.5') + L(40, 40, 40, 320, 'stroke:var(--mute);stroke-width:1.5')
      + poly([[X(.05), Yg(0)], [X(1), Yg(0)], ...[2, 4, 8, 16, 32].map((r) => [X(r), Yg((r - 1) / 31)]), [X(1000), Yg(1)]], NEW, 4)
      + [[1, 'α = 1'], [32, 'β = 32']].map((p) => L(X(p[0]), 40, X(p[0]), 320, 'stroke:var(--ink);stroke-width:1.5;stroke-dasharray:5 4') + T(X(p[0]), 350, p[1], { z: 17, b: 700 })).join('')
      + T(14, Yg(0) + 6, '0', { z: 16, b: 600, c: 'mute' }) + T(14, Yg(1) + 6, '1', { z: 16, b: 600, c: 'mute' }) + T(250, 22, 'γ(r): 원래 θ를 남기는 비율', { z: 17, b: 800 })
      + T(X(.2), 300, '보간', { z: 18, b: 800, c: 'g' }) + T(X(200), Yg(1) + 30, '외삽(그대로)', { z: 18, b: 800, c: 'g' }) + ML(250, 390, [tex(String.raw`r(i) = L/\lambda_i`), ' (로그 축)'], { z: 16, b: 700, c: 'mute' });
    return s; })());
  drv({ part: 'p4', sub: 'YaRN: 유도', short: 'YaRN 유도', steps: 3,
    title: 'PI는 고주파를, NTK는 범위를 잃어\n**바퀴 수 r(i)에 따라 평면마다 섞고 온도까지** 보정했습니다',
    head: '어느 평면은 그대로 두고 어느 평면을 늘리나?',
    rows: [[tex(String.raw`r(i) = \frac{L}{\lambda_i}\qquad(\text{4K 안에서 도는 바퀴 수})`), 0, 110],
      [tex(String.raw`\gamma(r) = \begin{cases} 0 & r < \alpha \\ \frac{r - \alpha}{\beta - \alpha} & \alpha \le r \le \beta \\ 1 & r > \beta \end{cases}`), 1, 140],
      [tex(String.raw`h(\theta_i) = \big(1 - \gamma\big)\,\class{g}{\frac{\theta_i}{s}} + \gamma\,\theta_i`), 2, 100],
      [tex(String.raw`\mathrm{softmax}\!\Big(\frac{\class{dl_1_|D|}{q^\top} \class{dl_|D|_1}{k}}{\class{am}{t}\sqrt{|D|}}\Big),\ \ \sqrt{1/t} = 0.1 \ln s + 1 = 1.208`), 3, 120]],
    z: 25, top: 80, fig, cues: [cue('구현', '온도는 q, k의 회전 table에 √(1/t)를 곱해 넣으므로 attention kernel을 고치지 않습니다')],
    nar: [['p', 'PI는 고주파를 잃고 s ≈ 8에서 막히며, NTK-aware는 최적 base를 실험으로 찾아야 하고 일부 평면을 범위 밖으로 외삽함'],
      ['i', 'RoPE는 상대 위치만 담지 않음. 파장이 L보다 긴 평면은 절대 위치를 담으므로 <b class="g">보간하고 짧은 평면은 그대로</b> 둠. logit에 온도 t를 걸면 데이터·위치와 무관하게 PPL이 고르게 낮아짐']],
    foot: foot(paper('YaRN: Efficient Context Window Extension of Large Language Models', 2023, '2309.00071') + '. LLaMA 계열 권장 ' + tex(String.raw`\alpha = 1,\ \beta = 32`) + '. ' + tex(String.raw`s = 8`) + ': ' + tex(String.raw`0.1 \ln 8 + 1 = 1.208`) + ', logit 배율 ' + tex(String.raw`1/t = 1.459`) + '.') });
}
{
  const X = (i) => 110 + i / 63 * 1060, Yf = (f) => 400 - (f - 1) / 7 * 360;
  const gm = (i) => { const r = LT / lam(i); return r < 1 ? 0 : r > 32 ? 1 : (r - 1) / 31; };
  const S = [['PI', (i) => SC, 'var(--mute)', true], ['NTK-aware', (i) => Math.pow(SC, 2 * i / (D - 2)), SUB], ['YaRN', (i) => 1 / ((1 - gm(i)) / SC + gm(i)), NEW]];
  let s = [1, 2, 4, 6, 8].map((f) => L(110, Yf(f), 1170, Yf(f), 'stroke:var(--line);stroke-width:1') + T(96, Yf(f) + 6, f + '×', { a: 'end', z: 16, b: 600, c: 'mute' })).join('');
  s += '<rect x="' + X(20.5) + '" y="40" width="' + (X(45.5) - X(20.5)) + '" height="360" style="fill:var(--gs)"/>' + T((X(20.5) + X(45.5)) / 2, 30, 'ramp: i = 21~45', { z: 18, b: 800, c: 'g' });
  S.forEach((sr) => { s += poly([...Array(64).keys()].map((i) => [X(i), Yf(sr[1](i))]), sr[2], sr[0] === 'YaRN' ? 5 : 3.5, sr[3]); });
  s += S.map((sr, k) => '<rect x="' + (110 + k * 230) + '" y="470" width="36" height="6" style="fill:' + sr[2] + '"/>' + T(156 + k * 230, 480, sr[0], { a: 'start', z: 19, b: 700 })).join('')
    + T(110, 430, 'i = 0 (고주파)', { a: 'start', z: 16, b: 600, c: 'mute' }) + T(1170, 430, 'i = 63 (저주파)', { a: 'end', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p4', sub: 'PI · NTK · YaRN 비교', short: 'YaRN 그림',
    title: 'YaRN은 평면 0~20은 그대로, 46~63은 8배로\n**그 사이만 ramp로** 늘립니다',
    cues: [],
    foot: foot('세로축: 평면별 파장 배율 ' + tex(String.raw`\lambda_i'/\lambda_i`) + '. YaRN ' + tex(String.raw`= 1 / \big((1-\gamma)/s + \gamma\big)`) + ', NTK ' + tex(String.raw`= s^{2i/(d-2)}`) + ', 예시 구성 ' + tex(String.raw`s = 8,\ L = 4096`) + '로 계산. ' + tex(String.raw`r(20) = 36.7,\ r(46) = 0.87`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '평면마다 파장을 몇 배로 늘리나?' }, sv(230, 70, 1220, 500, s)) });
}
{
  /* 원리 장: 예시 구성(s = 8)의 평면별 파장. YaRN 배율은 YaRN 그림 장과 같은 γ(r)로 계산 */
  const gm = (i) => { const r = LT / lam(i); return r < 1 ? 0 : r > 32 ? 1 : (r - 1) / 31; };
  const fy = (i) => { const f = 1 / ((1 - gm(i)) / SC + gm(i)); return f < 1.01 ? null : [lam(i) * f, NEW]; };
  principle({ part: 'p4', sub: 'YaRN: PI 비교', short: 'YaRN 비교',
    title: 'PI처럼 모든 평면을 늘리지 않고 저주파 평면만 늘리면\n**같은 400 step에서 32K PPL이 3.57에서 2.77로** 내려갑니다', metric: '32K PPL (낮을수록 좋음)',
    B: { h: 'PI: 모든 평면의 파장을 s배', fig: fbars(800, 340, (i) => [lam(i) * SC, i <= 20 ? SUB : 'var(--mute)'], { lx: 1 })
      + T(24, 378, '고주파 평면까지 8배: 이웃 토큰 구별이 흐려짐', { a: 'start', z: 21, b: 800, c: 'amber' }), v: 3.57, t: '3.57' },
    A: { h: 'YaRN: 평면마다 배율을 섞고 온도 t', fig: fbars(800, 340, fy, { lx: 1 })
      + T(24, 378, '평면 0~20 그대로, 21~45 ramp, 46~63만 8배', { a: 'start', z: 21, b: 800, c: 'g' }), v: 2.77, t: '2.77' },
    keep: 'LLaMA 7B · s = 16(2K → 32K) · 같은 400 step 미세조정 · Proof-pile 평가는 같고, 평면별 배율과 온도만 바꿨습니다',
    foot: foot('<span style="word-break:keep-all">' + paper('YaRN', 2023, '2309.00071') + ' Table 5. 그림은 예시 구성(' + tex(String.raw`d_h = 128,\ b = 10^4,\ s = 8`) + ')이고 실험은 ' + tex(String.raw`s = 16`) + '. 가로 눈금은 원래 파장. 막대는 같은 표의 400 step 뒤 32K PPL이고 0에서 시작. 같은 표에서 NTK-aware 8.49, NTK-by-parts 2.81.</span>') });
}
{
  const g = GH(0, 22, '400 step 미세조정 뒤 32K PPL (낮을수록 좋음)')
    + hbar(260, 40, 600, 38, 3.57, 9, 'var(--mute)', 'PI', '3.57') + hbar(260, 86, 600, 38, 8.49, 9, SUB, 'NTK-aware', '8.49')
    + hbar(260, 132, 600, 38, 2.81, 9, 'var(--mute)', 'NTK-by-parts', '2.81') + hbar(260, 178, 600, 38, 2.77, 9, NEW, 'YaRN', '2.77')
    + L(0, 252, 1100, 252, 'stroke:var(--line);stroke-width:2') + GH(0, 292, '미세조정 없이 32K PPL')
    + hbar(260, 312, 600, 38, 9, 9, 'var(--mute)', 'PI', '10² 초과(막대 잘림)') + hbar(260, 358, 600, 38, 3.45, 9, NEW, 'YaRN', '3.45')
    + T(0, 446, 'Llama 2 7B 4K → 8K: YaRN 400 step 3.35, PI 1,000 step 3.34(8K PPL)', { a: 'start', z: 17, b: 600, c: 'mute' });
  evid({ part: 'p4', sub: 'YaRN: 근거와 한계', short: 'YaRN 근거',
    title: '같은 400 step 미세조정에서 32K perplexity가\n**PI 3.57, NTK 8.49, YaRN 2.77입니다**',
    head: 'LLaMA 7B를 s = 16(2K → 32K)으로 늘리면?', fig: sv(40, 84, 1100, 470, g),
    nar: [['e', '통제 비교(LLaMA 7B, s = 16, 같은 400 step, Proof-pile sliding window PPL): 32K에서 PI 3.57, NTK-aware 8.49, NTK-by-parts 2.81, YaRN <b class="g">2.77</b>. 미세조정 없이는 YaRN 3.45, PI 10² 초과. Llama 2 7B 4K → 8K에서 YaRN 400 step이 PI 1,000 step과 같은 PPL'],
      ['l', 'α, β와 온도식은 LLaMA·Llama 2에서 맞춘 값이고, 긴 문맥 평가는 perplexity와 passkey뿐. Rope to NoPE는 PI·YaRN 같은 RoPE 확장을 쓴 모델도 긴 길이에서 성능이 떨어진다고 봄']],
    foot: foot(paper('YaRN', 2023, '2309.00071') + '. Table 5(LLaMA 7B), Table 6(Llama 2 7B).') });
}
{
  const fig = sv(1120, 90, 470, 470, fbars(470, 400, (i) => [lam(i, 5e5), NEW], { lx: 1 }));
  drv({ part: 'p4', sub: 'ABF: 유도', short: 'ABF 유도', steps: 2,
    title: '4~6K 너머를 못 보는 원인을 RoPE의 감쇠로 보고\n**base를 10K에서 500K로 키워 연속 사전학습합니다**',
    head: 'RoPE의 먼 거리 감쇠가 원인이라면 base를 키우면?',
    rows: [[tex(String.raw`\theta_i = (10^4)^{-2i/d}`), 0, 100],
      [tex(String.raw`\theta_i = (\class{g}{5 \times 10^5})^{-2i/d}\ \ +\ \ \text{장문맥 데이터로 연속 사전학습}`), 1, 110],
      [tex(String.raw`\lambda_{63}:\ 54{,}410 \to 2{,}559{,}196\ \ (\times 47)\qquad \lambda_0 = 6.3\ \ (\text{그대로})`), 2, 110]],
    z: 26, top: 86, fig, cues: [],
    nar: [['p', 'Llama 2 구조 그대로 장문맥 연속 사전학습을 해도 4,000~6,000 token 너머를 attend하지 못함(first-sentence-retrieval). 원문은 RoPE가 먼 token의 score를 크게 감쇠시키기 때문이라고 봄'],
      ['i', 'base를 키우면 평면마다 회전각이 줄어 <b class="g">먼 거리 감쇠가 줄어듦</b>(q, k를 all-ones로 둔 Fig. 4). 같은 생각을 NTK-aware 게시글과 Code Llama가 동시에 제안']],
    foot: foot(paper('Effective Long-Context Scaling of Foundation Models', 2023, '2309.16039') + '. Llama 2에서 시작한 연속 사전학습. ' + tex(String.raw`\lambda_{63} = 2\pi (5 \times 10^5)^{126/128}`) + ', 배율 ' + tex(String.raw`50^{126/128} = 47`) + '.') });
}
{
  const PX = (v) => (v - 6.2) / .4 * 600;
  const g = GH(0, 22, '32K 검증 PPL, Books (막대는 6.2에서 시작, 낮을수록 좋음)')
    + hbar(260, 40, 600, 42, PX(6.548), 600, 'var(--mute)', 'RoPE', '6.548') + hbar(260, 92, 600, 42, PX(6.341), 600, 'var(--mute)', 'PI', '6.341')
    + hbar(260, 144, 600, 42, PX(6.323), 600, NEW, 'ABF', '6.323') + hbar(260, 196, 600, 42, PX(6.331), 600, 'var(--mute)', 'xPos ABF', '6.331')
    + L(0, 276, 1100, 276, 'stroke:var(--line);stroke-width:2') + GH(0, 316, 'first-sentence-retrieval (Fig. 5b, 수치는 그림에만)')
    + T(0, 356, 'ABF만 32,768까지 성능을 유지', { a: 'start', z: 20, b: 800, c: 'g' }) + T(0, 392, 'RoPE · PI · xPos ABF는 그 전에 떨어짐', { a: 'start', z: 18, b: 600, c: 'mute' });
  evid({ part: 'p4', sub: 'ABF: 근거와 한계', short: 'ABF 근거',
    title: '같은 80B token 연속 사전학습에서 32K perplexity는\n**RoPE 6.548 → ABF 6.323, PI와는 0.02 차이입니다**',
    head: 'Llama 2 7B를 32,768 길이로 80B token 연속 사전학습하면?', fig: sv(40, 84, 1100, 420, g),
    nar: [['e', '통제 비교(Llama 2 7B, 32,768 길이 80B token 연속 사전학습): 32K PPL(Books / CC / Wikipedia) RoPE 6.548 / 6.816 / 3.802, PI 6.341 / 6.786 / 3.775, ABF <b class="g">6.323 / 6.780 / 3.771</b>. first-sentence-retrieval은 ABF만 32,768까지 유지'],
      ['l', '동기로 삼은 감쇠는 q, k를 all-ones로 둔 계산(Fig. 4)이고, 다음 파트의 p-RoPE가 이것을 통념으로 반박함. Limitations(§6)에는 위치 인코딩 한계가 없음']],
    foot: foot(paper('Effective Long-Context Scaling of Foundation Models', 2023, '2309.16039') + '. Table 5, Fig. 5b. PI와의 차이 ' + tex(String.raw`6.341 - 6.323 = 0.018`) + '.') });
}

/* ---------- PART 5 RoPE 변형 ---------- */
mapSlide(MAPCFG, 'p5', 5, 'RoPE 변형은 일부 평면·차원에서만 회전하고\n**V4는 출력의 회전까지 되돌렸습니다**', '변형 지도');
{
  /* 예시 구성(d = 128, b = 10^4)에서 q^T R_r k / (|q||k|): all-ones와 가우시안 q, k. 난수는 고정 seed */
  let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const gau = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * Math.PI * rnd());
  const cosr = (q, k, r) => { let s = 0, nq = 0, nk = 0; for (let i = 0; i < NP; i++) { const a = r * th(i), c = Math.cos(a), sn = Math.sin(a), q0 = q[2 * i], q1 = q[2 * i + 1], k0 = k[2 * i], k1 = k[2 * i + 1];
    s += q0 * (c * k0 - sn * k1) + q1 * (sn * k0 + c * k1); nq += q0 * q0 + q1 * q1; nk += k0 * k0 + k1 * k1; } return s / Math.sqrt(nq * nk); };
  const RS = [...Array(80).keys()].map((j) => Math.round(Math.pow(4096, j / 79)));
  const ones = Array(D).fill(1), pairs = [...Array(256).keys()].map(() => [[...Array(D)].map(gau), [...Array(D)].map(gau)]);
  const X = (r) => 100 + Math.log10(r) / Math.log10(4096) * 940, Y = (v) => 60 + (1 - v) / 1.3 * 330;
  let g = [1, .5, 0, -.3].map((v) => L(100, Y(v), 1040, Y(v), 'stroke:var(--line);stroke-width:' + (v === 0 ? 2 : 1)) + T(88, Y(v) + 6, '' + v, { a: 'end', z: 15, b: 600, c: 'mute' })).join('')
    + [1, 10, 100, 1000, 4096].map((r) => T(X(r), Y(-.3) + 28, '' + r, { z: 15, b: 600, c: 'mute' })).join('') + T(570, Y(-.3) + 54, '상대 거리 r (로그 축)', { z: 16, b: 700, c: 'mute' });
  g += poly(RS.map((r) => [X(r), Y(cosr(pairs[0][0], pairs[0][1], r))]), 'var(--soft2)', 2.5)
    + poly(RS.map((r) => [X(r), Y(cosr(ones, ones, r))]), SUB, 4.5)
    + poly(RS.map((r) => [X(r), Y(pairs.reduce((a, p) => a + cosr(p[0], p[1], r), 0) / pairs.length)]), NEW, 4.5);
  g += T(X(40), Y(.95), 'q = k = all-ones: 거리에 따라 줄어듦', { a: 'start', z: 17, b: 800, c: 'amber' })
    + T(X(1) + 6, Y(-.3) - 8, '초록: 가우시안 256쌍 평균, 모든 거리에서 0', { a: 'start', z: 17, b: 800, c: 'g' }) + T(X(4096), Y(-.3) - 8, '회색: 가우시안 한 쌍', { a: 'end', z: 15, b: 700, c: 'mute' });
  evid({ part: 'p5', sub: 'p-RoPE: 통념과 반례', short: 'p-RoPE 통념',
    title: '통념: RoPE는 거리가 멀수록 attention을 감쇠시켜 돕는다\n→ p-RoPE: **q, k가 가우시안이면 감쇠가 없습니다**',
    head: '상대 거리 r가 커지면 ' + tex(String.raw`q^\top R_r k`) + '는 줄어드나?', fig: sv(40, 84, 1100, 470, g),
    nar: [['p', '통념: RoPE는 상대 거리가 멀수록 token 의존을 감쇠시켜 유용하다(RoFormer의 논거, ABF가 base 500K의 근거로 씀). 이 감쇠는 q, k를 all-ones 같은 상수 벡터로 둔 계산에서 나옴. 가우시안 q, k에서는 기댓값이 모든 거리에서 0(Prop. 3.2)'],
      ['i', 'Gemma 7B는 고주파 평면으로 위치 head를 만들고 큰 norm의 저주파 평면을 의미 채널로 씀. 저주파 채널은 긴 문맥에서 회전이 쌓여 믿을 수 없으므로 <b class="g">가장 낮은 주파수의 회전을 끄면</b> 의미 채널이 견고해짐']],
    foot: foot(paper('Round and Round We Go! What makes Rotary Positional Encodings useful?', 2024, '2410.06205') + '. 그림은 예시 구성으로 직접 계산한 ' + tex(String.raw`q^\top R_r k / (\|q\|\|k\|)`) + ': all-ones는 ' + tex(String.raw`\frac{1}{64}\sum_i \cos r\theta_i`) + ', 가우시안은 ' + tex(String.raw`q, k \sim \mathcal{N}(0, I)`) + ' 256쌍 평균과 한 쌍. 통념 출처(Abstract): "A common belief is that RoPE is useful because it helps to decay token dependency as relative distance increases".') });
}
{
  const fig = sv(1100, 90, 540, 470, fbars(540, 400, (i) => i >= 48 ? 'off' : null) + T(78 + (540 - 88) * 56 / 64, 4, '회전 없음', { z: 18, b: 800, c: 'mute' }));
  drv({ part: 'p5', sub: 'p-RoPE: 유도', short: 'p-RoPE 유도', steps: 3,
    title: '저주파 평면이 의미 채널로 쓰이므로 p-RoPE는\n**가장 낮은 주파수 평면의 회전을 끕니다**',
    head: 'RoPE에서 저주파 평면의 θ를 0으로 두면?',
    rows: [[tex(String.raw`\theta_i = b^{-2i/d}\qquad(i = 0, \dots, d/2 - 1)`), 0, 100],
      [tex(String.raw`\theta_i = \begin{cases} b^{-2i/d} & i < p\,d/2 \\ \class{g}{0} & i \ge p\,d/2 \end{cases}`), 1, 120],
      [tex(String.raw`p = 1:\ \text{RoPE},\qquad p = 0:\ \text{NoPE}`), 2, 90],
      [tex(String.raw`p = 0.75,\ d = 128:\ \ \underbrace{i = 48 \sim 63}_{\text{16개 평면: 회전 없음}}`), 3, 130]],
    z: 26, top: 84, lw: 980, fig, cues: [],
    foot: foot(paper('Round and Round We Go!', 2024, '2410.06205') + '. ' + tex(String.raw`p`) + ': 회전을 남기는 평면 비율.') });
}
{
  const R = [['NoPE', 4.8594], ['RoPE θ = 10K', 4.4627], ['RoPE θ = 500K', 4.4485], ['0.75-RoPE reversed', 4.4592], ['0.25-RoPE', 4.5302], ['0.75-RoPE', 4.4414]];
  const x0 = 270, bw = 640, v0 = 4.3, v1 = 4.9, X = (v) => x0 + (v - v0) / (v1 - v0) * bw;
  let s = [4.3, 4.5, 4.7, 4.9].map((v) => L(X(v), 0, X(v), 420, 'stroke:var(--line);stroke-width:1') + T(X(v), 446, v.toFixed(1), { z: 16, b: 600, c: 'mute' })).join('');
  R.forEach((r, i) => { const y = 10 + i * 68, best = i === 5; s += T(0, y + 30, r[0], { a: 'start', z: 19, b: 800, c: best ? 'g' : 'ink' })
    + '<rect x="' + x0 + '" y="' + y + '" width="' + (X(r[1]) - x0).toFixed(1) + '" height="42" rx="5" style="fill:' + (best ? NEW : i === 0 ? SUB : 'var(--soft2)') + '"/>'
    + T(X(r[1]) + 12, y + 30, r[1].toFixed(4), { a: 'start', z: 19, b: best ? 800 : 600, c: best ? 'g' : 'ink' }); });
  s += T(x0 + bw / 2, 476, 'Wiki 검증 perplexity (낮을수록 좋음, 축은 4.3부터)', { z: 17, b: 700, c: 'mute' });
  evid({ part: 'p5', sub: 'p-RoPE: 근거와 한계', short: 'p-RoPE 결과',
    title: '최저 주파수 25%를 끈 0.75-RoPE가 θ = 500K와\n**최고 주파수를 끈 쪽보다 perplexity가 낮았습니다**',
    head: 'Gemma 2B를 8K로 처음부터 학습하면 어느 평면을 끄는 게 낫나?', fig: sv(60, 86, 1100, 480, s),
    nar: [['e', '통제 비교(Gemma 2B, 8K 문맥으로 처음부터 학습, 10,000 step, batch 512, θ = 10K): Wiki PPL 0.75-RoPE <b class="g">4.4414</b>, RoPE 4.4627, θ = 500K 4.4485, 최고 주파수를 끈 reversed 4.4592. FlanV2에서도 0.75-RoPE가 6.4422로 가장 낮음'],
      ['l', '8K는 짧아 기대한 장문맥 이득은 자원 부족으로 시험하지 않았고, perplexity가 낮다고 downstream이 낫다는 보장은 없다고 원문이 씀(Appendix B.5)']],
    foot: foot('원문(arXiv:2410.06205) Table 2.') });
}
drv({ part: 'p5', sub: 'DeepSeek-V4 partial RoPE: 유도', short: 'V4 유도', steps: 3,
  title: 'KV entry가 value를 겸해 출력에 절대 위치가 실리자\n**출력의 RoPE 차원을 −t만큼 되돌렸습니다**',
  head: 'KV entry 하나가 key와 value를 겸하면 RoPE 위치는 어디로 새나?',
  rows: [[tex(String.raw`o_t = \sum_{s \le t} a_{ts}\, v_s,\qquad a_{ts} \propto \exp\!\big(q_t^\top R_{s-t}\, k_s\big)\qquad(\text{value에는 위치 없음})`), 0, 100],
    [tex(String.raw`k_s = v_s = c_s = \big[\,c_s^{\text{nope}};\ \class{dl_64_64}{\class{am}{R_s}}\, \class{dl_64_1}{c_s^{R}}\,\big]\qquad(c_s^R:\ \text{마지막 64차원})`), 1, 100],
    [tex(String.raw`o_t^{R} = \sum_{s} a_{ts}\, \underbrace{\class{dl_64_64}{\class{am}{R_s}}\, \class{dl_64_1}{c_s^R}}_{\text{절대 위치 } s\text{가 남음}}`), 2, 132],
    [tex(String.raw`\class{dl_64_64}{\class{g}{R_{-t}}}\, \class{dl_64_1}{o_t^R} = \sum_s a_{ts}\, \underbrace{\class{dl_64_64}{\class{g}{R_{s-t}}}\, \class{dl_64_1}{c_s^R}}_{\text{거리 } s - t\text{만}}\qquad +\ q,\ c\text{에 RMSNorm}`), 3, 130]],
  z: 26, top: 90, fig: sv(1180, 110, 460, 440, B(0, 40, 300, 60, 'var(--soft2)', 'var(--soft)', 6) + B(300, 40, 120, 60, SUB, 'var(--soft)', 6) + T(150, 78, '나머지 차원', { z: 19, b: 700 }) + T(360, 78, '64 RoPE', { z: 19, b: 800, c: 'amber' }) + T(210, 24, 'KV entry 하나 (shared KV MQA)', { z: 18, b: 800 })
    + AR(120, 104, 120, 200, 'var(--mute)') + AR(330, 104, 330, 200, SUB) + B(30, 206, 180, 56, 'var(--soft2)', 'var(--card)', 6) + T(120, 242, 'key로 쓰임', { z: 19, b: 700 }) + B(240, 206, 180, 56, SUB, 'var(--card)', 6) + T(330, 242, 'value로도 쓰임', { z: 19, b: 700, c: 'amber' })
    + AR(330, 266, 330, 340, SUB) + B(200, 346, 260, 56, NEW, 'var(--gs)', 6) + ML(330, 382, ['출력에 ', tex(String.raw`R_{-t}`)], { z: 19, b: 800, c: 'g' })), cues: [],
  nar: [['p', 'V4는 V3의 attention을 압축 KV를 읽는 shared-KV MQA로 바꿔, KV entry 하나가 key와 value를 겸함. 그대로 RoPE를 걸면 core attention 출력에 절대 위치가 실림'],
    ['i', '출력의 RoPE 차원을 query 위치만큼 되돌리면 각 KV entry가 출력에 기여하는 정도가 <b class="g">query와의 거리에만</b> 관계됨']],
  foot: foot(paper('DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence', 2026, '2606.19348') + '. 원문 표기는 ' + tex(String.raw`-i`) + '이나 ' + tex(String.raw`i`) + '는 head 첨자라 뜻은 query 위치 ' + tex(String.raw`-t`) + '.') });
{
  const panel = (inv) => { const rows = [['원래 위치', 't = 10', 's = 3, 7', inv ? ['−7', '−3'] : ['3', '7']], ['전체 +100', 't = 110', 's = 103, 107', inv ? ['−7', '−3'] : ['103', '107']]];
    let s = T(0, 26, '입력', { a: 'start', z: 18, b: 700, c: 'mute' }) + T(330, 26, '출력 RoPE 차원의 회전각 (×θ)', { a: 'start', z: 18, b: 700, c: 'mute' });
    rows.forEach((r, i) => { const y = 56 + i * 140; s += T(0, y + 38, r[0], { a: 'start', z: 21, b: 800 }) + T(0, y + 72, r[1] + ', ' + r[2], { a: 'start', z: 18, b: 600, c: 'mute' })
      + r[3].map((v, k) => B(330 + k * 150, y + 10, 130, 66, inv ? NEW : SUB, inv ? 'var(--gs)' : 'var(--soft)', 8) + T(395 + k * 150, y + 54, v, { z: 26, b: 800, c: inv ? 'g' : 'amber' })).join(''); });
    return s + T(0, 360, inv ? '두 줄이 같음: 거리 s − t만 남음' : '두 줄이 다름: 절대 위치가 출력에 섞임', { a: 'start', z: 21, b: 800, c: inv ? 'g' : 'amber' }); };
  const ns = NS([['e', '통제 비교 없음: partial RoPE, 역회전, q·KV RMSNorm 어느 것도 ablation이 없음(원문에 ablation 절이 없음). headline은 모델 전체 성능이라 이 장치의 근거가 되지 못함'],
    ['l', '원문에 이 장치의 한계 서술이 없음. RMSNorm도 "학습 안정성을 높일 수 있다"고만 씀. RoPE 64차원은 BF16, 나머지는 FP8로 저장']], [840, 840]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 136) / 380);
  slides.push({ part: 'p5', sub: 'DeepSeek-V4: 근거와 한계', short: 'V4 그림',
    title: '문장 전체를 100칸 밀어도 역회전한 출력은 같은 각도지만\n**이 장치만 떼어 본 비교는 원문에 없습니다**',
    cues: [],
    foot: foot('예시: query 위치 t, key 위치 s 두 개. 역회전 없음은 ' + tex(String.raw`R_s`) + ', 역회전 있음은 ' + tex(String.raw`R_{s-t}`) + '의 각도(θ 단위). 3 − 10 = −7, 7 − 10 = −3.'),
    body: cardS({ x: 120, y: 352, w: 830, h: ch, d: .2, head: '역회전 없음: ' + tex(String.raw`o_t^R = \sum a_{ts} R_s c_s^R`) }, svk(40, 120, 760, 380, k, panel(false)))
      + cardS({ x: 970, y: 352, w: 830, h: ch, d: .4, cls: 'gl', head: '역회전 있음: ' + tex(String.raw`R_{-t}\, o_t^R`) }, svk(40, 120, 760, 380, k, panel(true))) + ns.html });
}

/* ---------- PART 6 NoPE ---------- */
mapSlide(MAPCFG, 'p6', 6, 'NoPE 갈래는 전 층이나 일부 층에서\n**q·k 회전 자체를 뺐습니다**', 'NoPE 지도');
{
  /* 원문 §4 · Fig. 1의 평균 순위 순서만 옮긴다(순위 수치는 그림에만 있어 쓰지 않음) */
  const box = (x, y, w, t, c, f) => B(x, y, w, 52, c, f, 8) + T(x + w / 2, y + 34, t, { z: 20, b: 800 });
  const colA = GH(0, 22, '통념이 예상한 순서') + box(0, 48, 420, '상대: T5 bias · ALiBi · Rotary', SUB, 'var(--soft)') + T(210, 136, '>', { z: 26, b: 800, c: 'mute' }) + box(0, 152, 420, '절대: APE', 'var(--ink)', 'var(--soft)')
    + box(0, 256, 420, '위치 없음: 고려 대상 밖', 'var(--soft2)', 'none');
  const R = [['1', 'NoPE', BLUE, 'var(--bs)'], ['2', 'T5 bias (NoPE와 비슷)', SUB, 'var(--soft)'], ['3', 'ALiBi (중간)', SUB, 'var(--soft)'], ['4', 'APE · Rotary (나쁨)', 'var(--ink)', 'var(--soft)']];
  const colB = GH(560, 22, '원문 결과: 평균 순위 순서') + R.map((r, i) => T(580, 48 + i * 70 + 34, r[0], { z: 22, b: 800, c: 'mute' }) + box(610, 48 + i * 70, 470, r[1], r[2], r[3])).join('');
  const g = colA + colB + AR(430, 74, 600, 74 + 3 * 70 - 6, 'var(--mute)', 2) + T(478, 152, 'Rotary', { a: 'end', z: 16, b: 700, c: 'mute' })
    + T(0, 370, 'Rotary는 상대 방식으로 여겨지지만 결과는 APE에 가까움(§4)', { a: 'start', z: 17, b: 700, c: 'g' });
  evid({ part: 'p6', sub: 'NoPE: 통념과 반례', short: 'NoPE 통념',
    title: '통념: 상대 위치 인코딩이 길이 일반화에 낫다\n→ NoPE: **위치 인코딩이 없는 decoder가 평균 순위 1위입니다**',
    head: '약 107M decoder, 합성 과제 10개, 길이 20으로 학습해 40까지 평가하면?', fig: sv(40, 90, 1100, 440, g),
    nar: [['p', '통념: 상대 PE(Shaw·T5)가 절대 PE보다 길이 일반화에 낫다. 그런데 Press et al.은 Rotary도 길이 일반화가 나쁠 수 있음을 보였고, 위치 방식 평가는 downstream과 어긋나는 perplexity에 기댐'],
      ['i', 'decoder-only는 causal mask만으로 첫 층이 절대 위치를 복원하고(Theorem 1) 뒤 층이 상대 위치를 구현할 수 있어(Theorem 2) <b class="g">명시적 위치 인코딩이 필수가 아님</b>']],
    foot: foot(paper('The Impact of Positional Encoding on Length Generalization in Transformers', 2023, '2305.19466') + '. §1, §4, Fig. 1. 통념 출처(§1): "The prevailing belief is that relative PEs ... are more effective in length generalization than APE variants".') });
}
{
  const fig = sv(1170, 100, 460, 460, (() => { let s = T(170, 14, '균등 attention, BOS 열만 v = 1', { z: 17, b: 800 }); const cs = 56, x0 = 30, y0 = 40;
    for (let t = 0; t < 5; t++) { for (let k = 0; k <= t; k++) s += cell(x0 + k * cs, y0 + t * cs, cs, cs, k === 0 ? .85 : .3, '1/' + (t + 1), k === 0 ? NEW : 'var(--mute)');
      s += T(x0 + 5 * cs + 24, y0 + t * cs + 36, 'o = 1/' + (t + 1), { a: 'start', z: 19, b: 800, c: 'g' }); }
    return s + T(x0, y0 - 6 + 5 * cs + 40, 'key →', { a: 'start', z: 16, b: 600, c: 'mute' }) + T(x0 - 8, y0 + 36, 't=1', { a: 'end', z: 16, b: 600, c: 'mute' }); })());
  drv({ part: 'p6', sub: 'NoPE: 유도와 근거', short: 'NoPE 유도', steps: 3,
    title: 'causal mask가 앞쪽 token 수 t를 드러내므로\n**위치 인코딩 없이도 1/t라는 절대 위치를** 만들 수 있습니다',
    head: '위치 인코딩을 빼면 decoder는 순서를 전혀 모르나?',
    rows: [[tex(String.raw`a_{ts} = \frac{\exp(q_t^\top k_s)}{\sum_{s' \le \class{g}{t}} \exp(q_t^\top k_{s'})},\qquad s \le t\ \ (\text{causal mask})`), 0, 110],
      [tex(String.raw`q_t^\top k_s = 0\ \ \Rightarrow\ \ a_{ts} = \class{g}{1/t}\qquad(\text{앞 } t\text{개에 균등})`), 1, 100],
      [tex(String.raw`v_s = \begin{cases} 1 & s = \text{BOS} \\ 0 & \text{그 밖} \end{cases}`), 2, 120],
      [tex(String.raw`o_t = \sum_s a_{ts} v_s = \underbrace{\class{g}{1/t}}_{\text{위치마다 다른 값}}`), 3, 120]],
    z: 26, top: 84, fig, cues: [],
    nar: [['e', '통제 비교(약 107M decoder, 모든 PE에 같은 hyperparameter, 학습 길이 L = 20, 평가 최대 2L, seed 3개): copy·reverse·덧셈·SCAN·PCFG 등 10개 과제의 평균 순위에서 NoPE가 1위, T5 bias와 같거나 나음. ALiBi는 중간, APE와 Rotary는 나쁨'],
      ['l', '사후 1B 실험(StarCoder, 문맥 1024)에서 NoPE와 ALiBi는 약 2배 길이까지 일반화했고 더 길면 ALiBi가 더 안정적. 미세조정 뒤에는 PE 사이 차이가 없었고, 대규모 사전학습 효과는 보지 못함']],
    foot: foot(paper('The Impact of Positional Encoding on Length Generalization in Transformers', 2023, '2305.19466') + '. 원문 Theorem 1의 첫 층 구성.') });
}
{
  const g = GH(0, 22, 'Needles 65K (8B · 750B token, SFT 뒤, 높을수록 좋음)')
    + hbar(260, 40, 600, 36, 9.82, 10, 'var(--mute)', 'RoPE', '9.82') + hbar(260, 84, 600, 36, 7.93, 10, SUB, 'QK-Norm', '7.93') + hbar(260, 128, 600, 36, 9.03, 10, BLUE, 'NoPE', '9.03')
    + L(0, 196, 1100, 196, 'stroke:var(--line);stroke-width:2') + GH(0, 236, 'RULER retrieval (8B · 5T token, 같은 설정)')
    + hbar(260, 254, 600, 36, 83.0, 100, 'var(--mute)', '128K RoPE baseline', '83.0') + hbar(260, 298, 600, 36, 90.0, 100, BLUE, '128K RNoPE-SWA', '90.0')
    + hbar(260, 352, 600, 36, 57.1, 100, 'var(--mute)', '256K RoPE baseline', '57.1') + hbar(260, 396, 600, 36, 74.8, 100, BLUE, '256K RNoPE-SWA', '74.8');
  evid({ part: 'p6', sub: 'Rope to NoPE: 문제·방법·근거', short: 'Rope to NoPE',
    title: 'RoPE 확장도 긴 길이에서 무너져 RoPE 3 : NoPE 1로 섞었더니\n**RULER 256K가 57.1에서 74.8로** 올랐습니다',
    head: '같은 8B에서 위치 구성만 바꾸면 긴 문맥 검색은?', fig: sv(40, 84, 960, 460, g), nw: 640, nz: 19,
    nar: [['p', 'PI·YaRN 같은 RoPE 확장도 긴 길이에서 성능이 제한됨. NoPE는 대규모 사전학습 효과가 검증되지 않았고(NoPE §7), 짧은 길이 성능이 낮다는 선행 보고가 있음(원문 §2.1). QK-Norm은 장문맥을 해칠 수 있음'],
      ['i', '두 층을 섞으면 제약 없이도 <b class="g">RoPE 층은 가까운 정보, NoPE 층은 먼 검색</b>을 맡는 분업이 생김'],
      ['e', '통제 비교: 8B·750B token에서 65K needles RoPE 9.82, QK-Norm 7.93, NoPE 9.03. 8B·5T token에서 RULER 256K 57.1 → <b class="g">74.8</b>, MMLU 57.5 → 59.5'],
      ['l', 'hybrid가 나은 이유는 거의 밝히지 못했고 preference 학습은 미룸. hybrid에서는 θ를 키우면 needles가 8.04 → 6.20']],
    foot: foot(paper('Rope to Nope and Back Again: A New Hybrid Attention Strategy', 2025, '2501.18795') + '. Table 2·3·4·6. NoPE 층 1 : sliding window RoPE 층 3(1:1, 1:7과 비교).') });
}
{
  const C = [['Llama 4 iRoPE (후보)', 'llln'.repeat(2), ['RoPE 층: chunked attention 8192, 4층 중 3층', 'NoPE 층: 전체 문맥, 이 층에만 온도 조정', '① 길이 일반화를 높여 장기적으로 "무한" 문맥', '② NoPE 층 교차(NoPE 논문 인용) + 추론 온도']],
    ['Kimi Linear', 'rrrn'.repeat(2), ['KDA 3 : MLA 1, MLA 전 층 NoPE', 'KDA가 위치·최근성 담당', '추론에서 MLA를 순수 MQA로 변환']]];
  slides.push({ part: 'p6', sub: 'Llama 4 · Kimi Linear', short: 'NoPE 배치',
    title: 'Llama 4·Kimi도 global 층을 NoPE로 두며, Kimi는\nMLA에 RoPE를 넣으면 **RULER 128K가 84.3에서 78.8로** 떨어집니다',
    cues: [cue('앞 deck', '세 구성의 층 비율과 KV 계산은 Hybrid Architecture deck에 있습니다')],
    foot: foot('Llama 4: ' + ref('Meta 블로그', 'https://ai.meta.com/blog/llama-4-multimodal-intelligence/') + '(①②) · ' + ref('HF 블로그 "Welcome Llama 4 Maverick & Scout"', 'https://huggingface.co/blog/llama4-release') + '(층 구성), 2025 · ' + paper('Kimi Linear', 2025, '2510.26692') + ' Table 5. 스택은 8층 예시(아래가 1층).'),
    body: C.map((c, i) => cardS({ x: 120 + i * 565, y: 352, w: 540, h: 588, d: .2 + i * .12, cls: i === 1 ? 'gl' : '', head: c[0] },
      sv(40, 90, 500, 250, stack(40, 20, 80, 220, c[1]) + legend(160, 70, i === 1 ? ['r', 'n'] : ['l', 'n'], 40))
      + c[2].map((t, k) => inner(40, 352 + k * 50, 470, 19, t, k >= 2 && i === 0 ? 'b5 m' : 'b5')).join(''))).join('')
      + NC(1250, 352, 550, 588, [['p', 'RoPE를 쓰면 문맥을 늘릴 때 base 조정이나 YaRN이 필요하고, MLA를 추론에서 순수 MQA로 바꾸기 어려움', 'Kimi · 막힌 지점'],
        ['i', 'KDA의 data-dependent 전이 행렬을 RoPE 같은 곱셈형 위치 인코딩으로 볼 수 있어 <b class="g">MLA 층은 위치를 빼도 됨</b>(Rope to NoPE의 분업 결과 인용)', 'Kimi · 핵심 통찰'],
        ['e', '통제 비교(1.4T token, 같은 구성에서 MLA 층에만 RoPE): RULER 128K 78.8 대 <b class="g">84.3</b>, 장문 평균 51.8 대 54.5. RoPE를 넣으면 MLA 단독(81.3)보다도 낮음', 'Kimi · 근거'],
        ['l', 'KDA의 감쇠가 순서 신호를 준다는 전제에 기대며, 감쇠가 1에 가까운 경우는 재지 않음(원문 한계 문장은 미확인)', 'Kimi · 남은 한계']]) });
}
{
  /* 원리 장: Kimi Linear 8층 예시(KDA 3 : MLA 1, 아래가 1층) */
  const st = (rope, l1, c1, l1b, l2) => [...Array(8).keys()].map((i) => { const y = 40 + (7 - i) * 38, mla = i % 4 === 3, c = mla ? (rope ? SUB : NEW) : 'var(--soft2)';
      return B(60, y, 300, 30, c, mla ? (rope ? 'var(--soft)' : 'var(--gs)') : 'var(--card)', 5) + T(210, y + 21, mla ? (rope ? 'MLA + RoPE' : 'MLA · NoPE') : 'KDA', { z: 16, b: 800, c: mla ? (rope ? 'amber' : 'g') : 'mute' }); }).join('')
    + T(60, 360, '8층 예시, 아래가 1층', { a: 'start', z: 15, b: 600, c: 'mute' })
    + T(400, 60, 'KDA 3 : MLA 1', { a: 'start', z: 18, b: 700, c: 'mute' }) + T(400, 170, l1, { a: 'start', z: 21, b: 800, c: c1 }) + T(400, 206, l1b, { a: 'start', z: 18, b: 600, c: 'mute' }) + T(400, 270, l2, { a: 'start', z: 18, b: 600, c: 'mute' });
  principle({ part: 'p6', sub: 'Kimi Linear: MLA RoPE 비교', short: 'Kimi 비교',
    title: 'KDA가 위치를 맡는 Kimi Linear에서 MLA의 RoPE를 빼면\n**RULER 128K가 78.8에서 84.3으로** 오릅니다', metric: 'RULER 128K (높을수록 좋음)',
    B: { h: 'Kimi Linear (RoPE): MLA 층에도 RoPE', fig: st(true, 'KDA와 RoPE 두 곳에서 위치', 'amber', 'KDA 전이도 곱셈형 위치 인코딩', '문맥을 늘리면 base 조정·YaRN 필요'), v: 78.8, t: '78.8' },
    A: { h: 'Kimi Linear: MLA 층은 NoPE', fig: st(false, 'MLA 층은 위치 없이 내용만', 'g', '위치·최근성은 KDA가 담당', '추론에서 MLA를 순수 MQA로 변환'), v: 84.3, t: '84.3' },
    keep: '1.4T token 학습과 KDA 3 : MLA 1 구성은 같고, MLA 층의 RoPE 유무만 바꿨습니다',
    foot: foot('<span style="word-break:keep-all">' + paper('Kimi Linear', 2025, '2510.26692') + ' Table 5. 그림은 8층 예시. 막대는 같은 표의 RULER 128K이고 0에서 시작. 같은 표에서 장문 평균 51.8 → 54.5, MLA 단독 RULER 81.3.</span>') });
}

/* ---------- PART 7 수치 안정성 ---------- */
mapSlide(MAPCFG, 'p7', 7, '안정성 갈래는 위치가 아니라\n**q·k 투영과 logit 크기를** 묶었습니다', '안정성 지도');
{
  const SG = [1, 4, 16], Z = [1, .5, 0, -.5];
  const fig = sv(1150, 90, 480, 470, (() => { let s = T(230, 14, 'logit [1, .5, 0, −.5] × σ', { z: 17, b: 800 });
    SG.forEach((g, k) => { const e = Z.map((z) => Math.exp(g * z)), S = e.reduce((a, b) => a + b, 0), p = e.map((v) => v / S), H = -p.reduce((a, q) => a + q * Math.log(q), 0), y = 40 + k * 140;
      s += T(0, y + 60, 'σ = ' + g, { a: 'start', z: 19, b: 800 }) + p.map((q, j) => '<rect x="' + (110 + j * 56) + '" y="' + (y + 100 - q * 100).toFixed(1) + '" width="44" height="' + (q * 100).toFixed(1) + '" rx="3" style="fill:' + (k === 2 ? SUB : NEW) + '"/>').join('')
        + T(360, y + 60, 'H = ' + H.toFixed(2), { a: 'start', z: 19, b: 800, c: k === 2 ? 'amber' : 'g' }); });
    return s; })());
  drv({ part: 'p7', sub: 'Attention Entropy Collapse: 유도', short: 'Entropy 유도', steps: 3,
    title: '정규화를 많이 써도 학습이 불안정해 attention을 보니\n**entropy 하한이 σ에 대해 지수로** 떨어집니다',
    head: 'q·k 가중치가 커지면 attention 분포는 어떻게 되나?',
    rows: [[tex(String.raw`\sigma = \|W_K W_Q^\top\|_2\, \|XX^\top\|_2,\qquad \beta = \exp\!\Big(-\sigma \sqrt{\tfrac{T}{T-1}}\Big)`), 0, 110],
      [tex(String.raw`\mathrm{Ent}(A_i) \ge \log\big(1 + (T-1)\beta\big) + \frac{\sigma\sqrt{T(T-1)}\,\beta}{1 + (T-1)\beta}`), 1, 110],
      [tex(String.raw`\approx \Omega\big(T\sigma\, \class{am}{e^{-\sigma}}\big)\qquad \underbrace{\text{entropy 붕괴}}_{\text{loss 진동·발산과 함께 관찰(인과는 미확립)}}`), 2, 120],
      [tex(String.raw`\sigma\text{Reparam:}\ \ \hat W = \class{g}{\frac{\gamma}{\sigma(W)}}\, W`), 3, 110]],
    z: 25, top: 84, fig, cues: [],
    nar: [['p', 'Transformer는 학습 안정을 LayerNorm에 크게 기대지만 정규화를 많이 써도 불안정이 생기고, SpectralNorm은 용량을 묶어 성능을 잃으며 warmup 연장 같은 처방은 사례별임'],
      ['i', '불안정은 attention entropy 붕괴와 함께 나타나고, entropy 하한이 q·k 투영의 spectral norm σ에 대해 지수로 줄어드므로 <b class="g">σ를 제어하면</b> 붕괴를 막을 수 있음']],
    foot: foot(paper('Stabilizing Transformer Training by Preventing Attention Entropy Collapse', 2023, '2303.06296') + '. 원문 Theorem 3.1. 오른쪽은 key 4개 예시 계산(최대 entropy ' + tex(String.raw`\ln 4 = 1.39`) + ').') });
}
{
  const grid = (x, y, f) => [...Array(8).keys()].map((k) => { const ok = f(k); return B(x + k * 70, y, 60, 60, ok ? NEW : SUB, ok ? 'var(--gs)' : 'var(--soft)', 6) + T(x + k * 70 + 30, y + 40, ok ? '수렴' : '발산', { z: 16, b: 800, c: ok ? 'g' : 'amber' }); }).join('');
  const g = GH(0, 22, 'ViT-B · ImageNet1k: baseLR × batch × warmup 8개 조합')
    + T(0, 82, 'baseline', { a: 'start', z: 19, b: 800 }) + grid(200, 46, (k) => k === 7) + T(780, 82, '7개 발산', { a: 'start', z: 19, b: 800, c: 'amber' })
    + T(0, 162, 'σReparam', { a: 'start', z: 19, b: 800 }) + grid(200, 126, () => true) + T(780, 162, '8개 수렴, top-1 81.4%', { a: 'start', z: 19, b: 800, c: 'g' })
    + L(0, 228, 1100, 228, 'stroke:var(--line);stroke-width:2') + GH(0, 268, "WMT'17 En-De post-LN 50L-50L, seed 3개")
    + hbar(260, 290, 560, 38, 0, 30, SUB, 'post-LN', '3개 모두 발산') + hbar(260, 336, 560, 38, 28.5, 30, NEW, '+ σReparam', '발산 0개, test BLEU 28.5')
    + hbar(260, 382, 560, 38, 29.2, 30, 'var(--mute)', 'DeepNorm', '발산 0개, test BLEU 29.2');
  evid({ part: 'p7', sub: 'Entropy Collapse: 근거와 한계', short: 'Entropy 근거',
    title: 'ViT 하이퍼파라미터 8개 조합 중 7개가 발산했는데\n**σReparam을 걸면 8개 모두 수렴합니다**',
    head: '같은 ViT-B · ImageNet1k와 깊은 MT에서 σReparam만 더하면?', fig: sv(40, 84, 1100, 440, g),
    nar: [['e', '통제 비교: ImageNet1k ViT-B에서 baseLR · batch · warmup 8개 조합 중 baseline은 7개 발산, σReparam(pre-LN 제거)은 8개 모두 수렴해 평균 top-1 <b class="g">81.4%</b>(±0.52). WMT\'17 post-LN 50L-50L은 seed 3개 모두 발산하나 σReparam을 더하면 0개, test BLEU 28.5'],
      ['l', 'entropy 붕괴와 학습 불안정 사이에 인과가 있는지는 불분명하다고 저자가 씀. σReparam은 만능이 아니고 50L-50L에서 DeepNorm(29.2)보다 BLEU가 낮음']],
    foot: foot(paper('Stabilizing Transformer Training by Preventing Attention Entropy Collapse', 2023, '2303.06296') + '. §4.1, Table 4.') });
}
drv({ part: 'p7', sub: 'QK-Norm', short: 'QK-Norm 유도', steps: 3,
  title: 'softmax 포화와 8B 모델의 logit 폭주를 막으려\n**q와 k를 정규화해 logit 크기에 상한을** 둡니다',
  head: 'q·k 내적의 크기를 가중치와 무관하게 묶으려면?',
  rows: [[tex(String.raw`\frac{\class{dl_1_d-h}{q^\top} \class{dl_d-h_1}{k}}{\sqrt{d_h}}\qquad(\|q\|, \|k\|\text{가 커지면 무제한})`), 0, 112],
    [tex(String.raw`\text{Henry et al.:}\ \ \class{g}{g}\cdot \class{dl_1_d-h}{\hat q^\top} \class{dl_d-h_1}{\hat k} \in [-g, g],\qquad \hat q = \frac{q}{\|q\|}`), 1, 112],
    [tex(String.raw`\text{ViT-22B:}\ \ \frac{\class{g}{\mathrm{LN}}(XW_Q)\, \class{g}{\mathrm{LN}}(XW_K)^\top}{\sqrt{d_h}}`), 2, 110],
    [tex(String.raw`\text{gain } 1:\ \|\mathrm{LN}(q)\| = \sqrt{d_h}\ \Rightarrow\ \underbrace{|\text{logit}| \le \sqrt{d_h}}_{|\class{dl_1_d-h}{\mathrm{LN}(q)^\top} \class{dl_d-h_1}{\mathrm{LN}(k)}| \le d_h}`), 3, 140]],
  z: 25, top: 84, nw: 640, nz: 18, cues: [],
  nar: [['p', 'Henry: 내적이 무제한이라 softmax가 포화해 승자 독식이 됨. ViT-22B: 약 8B 모델에서 수천 step 뒤 logit이 5만을 넘어 attention이 거의 one-hot이 되고 발산'],
    ['i', 'q, k를 정규화하면 logit이 범위에 묶여 포화가 줄어듦. ViT-22B는 Gilmer et al.(2023)을 따라 LayerNorm을 씀(Henry는 ℓ2 + 학습 스칼라)'],
    ['e', '유무만 바꾼 통제 비교는 약함: Henry는 같은 코드로 IWSLT16 de→en BLEU 19.4 → 24.33(heatmap 예시, 체계적 실험 아님). ViT-22B는 8B logit 곡선(Fig. 1)뿐'],
    ['l', 'Henry는 고자원에서도 이득이 남는지를 후속 과제로 남김. Rope to NoPE: 같은 8B에서 QK-Norm 모델의 65K needles가 7.93으로 최저']],
  foot: foot(paper('Query-Key Normalization for Transformers', 2020, '2010.04245') + ' · ' + paper('Scaling Vision Transformers to 22 Billion Parameters', 2023, '2302.05442') + '. 마지막 줄은 gain 1·bias 0 가정의 직접 유도.') });
{
  const X = (x) => 80 + x / 200 * 1000, Yv = (y) => 420 - y / 60 * 380;
  const cap = (x) => 50 * Math.tanh(x / 50);
  let s = [0, 20, 40, 60].map((y) => L(80, Yv(y), 1080, Yv(y), 'stroke:var(--line);stroke-width:1') + T(66, Yv(y) + 6, '' + y, { a: 'end', z: 16, b: 600, c: 'mute' })).join('')
    + [0, 50, 100, 150, 200].map((x) => T(X(x), 450, '' + x, { z: 16, b: 600, c: 'mute' })).join('')
    + poly([[X(0), Yv(0)], [X(60), Yv(60)]], 'var(--mute)', 3, true) + poly([...Array(101).keys()].map((k) => [X(k * 2), Yv(cap(k * 2))]), NEW, 5)
    + L(80, Yv(50), 1080, Yv(50), 'stroke:var(--amber);stroke-width:2;stroke-dasharray:8 5') + T(1080, Yv(50) - 10, 'cap = 50', { a: 'end', z: 18, b: 800, c: 'amber' });
  [[20, 19.0], [50, 38.1], [100, 48.2]].forEach((p) => { s += dot(X(p[0]), Yv(p[1]), NEW) + T(X(p[0]) + 12, Yv(p[1]) + 30, p[0] + ' → ' + p[1].toFixed(1), { a: 'start', z: 19, b: 800, c: 'g' }); });
  s += T(X(66), Yv(60) + 18, 'y = x', { a: 'start', z: 17, b: 700, c: 'mute' }) + T(580, 490, '원래 logit x', { z: 17, b: 700, c: 'mute' });
  evid({ part: 'p7', sub: 'Gemma 2 logit softcap', short: 'softcap 그림',
    title: 'Gemma 2는 동기를 밝히지 않은 채 logit을 50·tanh(x/50)으로 눌러\n**100을 48.2로** 묶습니다',
    head: tex(String.raw`\text{logit} \leftarrow \text{cap}\cdot\tanh(\text{logit}/\text{cap})`) + '는 큰 값을 얼마나 누르나?', fig: svk(30, 70, 1160, 500, .86, s), nw: 640,
    nar: [['p', '원문에 동기 없음. soft-capping 문단은 Bello et al.(2016)을 인용할 뿐 이유를 쓰지 않음("To stabilize training"은 다음 문단 RMSNorm의 문장)'],
      ['i', '원문에 동기 없음. softcap은 이미 나온 logit 값을 누르고, QK-Norm은 logit을 만드는 q와 k를 누른다는 대비는 이 deck의 정리'],
      ['e', '통제 비교 없음: §5 ablation(distillation, GQA, 깊이, window 등)에 softcap이 없고 headline도 softcap에 대한 것이 없음'],
      ['l', '원문에 한계 서술 없음. 다음 세대 Gemma 3은 softcap을 QK-norm으로 바꿨다고 씀(ViT-22B 등에서 영감, Gemma 3 §2)']],
    foot: foot(paper('Gemma 2: Improving Open Language Models at a Practical Size', 2024, '2408.00118') + ' · Gemma 3, 2025, arXiv:2503.19786. attention 층 cap 50, 최종 층 30. 점은 ' + tex(String.raw`50\tanh(x/50)`) + '로 계산.') });
}

/* ---------- PART 8 정리 ---------- */
{
  const R = [['방법', '넣는 자리', 'q·k가 무엇의 함수', '학습 파라미터', '길이 밖에서'],
    ['sinusoidal', 'embedding 덧셈', '절대 m, n', '없음', '처음 보는 위치 벡터'],
    ['Shaw', 'key · value', 'clip(j − i, k)', '거리 벡터 2(2k+1)개', 'k 너머는 같은 벡터'],
    ['T5 bias', 'logit bias', 'bucket(i − j)', 'head별 스칼라 32개', '128 너머는 같은 bias'],
    ['ALiBi', 'logit bias', 'i − j', '없음', '같은 직선을 그대로'],
    ['RoPE', 'q·k 회전', 'n − m', '없음', '저주파 평면이 새 각도'],
    ['PI → YaRN · ABF', 'RoPE 주파수 재조정', 'n − m', '없음(미세조정)', '각도를 학습 범위로'],
    ['p-RoPE · V4', 'q·k 일부 차원', 'n − m (V4는 value도)', '없음', '꺼진 평면은 위치 무관'],
    ['NoPE', '없음', 'causal mask로 암묵적', '없음', '외삽할 위치 값 없음']];
  slides.push({ part: 'p8', sub: '요약표', title: '위치 방법들은 넣는 자리와\n**내적이 무엇의 함수인가로** 갈립니다', short: '요약표', cues: [],
    foot: foot('선택 논문: learned APE, Transformer-XL, KERPLE · FIRE, xPos, partial rotary(GPT-NeoX), PoSE, LongRoPE, DroPE. 학습 파라미터는 위치 인코딩 자체의 것만 셈.'),
    body: table(120, 350, [250, 320, 360, 330, 360], R, 60, 19, null, .2) });
}
{
  const R = [['모델', '위치 인코딩', 'logit 안정화'],
    ['DeepSeek-V4 (2026)', '마지막 64차원 RoPE + 출력 −t 역회전', 'q · KV entry RMSNorm'],
    ['Llama 4 (2025)', 'iRoPE: chunked RoPE 3 : NoPE 1, NoPE 층 온도', 'Scout: RoPE 층 q·k RMSNorm'],
    ['Kimi Linear (2025)', 'MLA 전 층 NoPE, 위치는 KDA', '—'],
    ['Qwen3-Next (2025)', 'global 층 partial RoPE 0.25', '—'],
    ['Gemma 3 (2025)', 'local θ 10K, global θ 1M', 'softcap → QK-Norm'],
    ['DeepSeek-V2 (2024)', 'decoupled RoPE ' + tex(String.raw`k^R`) + ' + YaRN s = 40', '—']];
  slides.push({ part: 'p8', sub: '2025~26 채택', title: '프런티어는 RoPE를 일부 차원·층에만 두고\n**q·k 정규화로 logit을** 묶습니다', short: '2026 채택',
    cues: [cue('—의 뜻', '이 deck에서 확인한 자료에 해당 장치가 적혀 있지 않다는 뜻입니다')],
    foot: foot('DeepSeek-V4 arXiv:2606.19348, Llama 4 ' + ref('HF 블로그 "Welcome Llama 4 Maverick & Scout"', 'https://huggingface.co/blog/llama4-release') + ', Kimi Linear arXiv:2510.26692, Qwen3-Next 공식 블로그, Gemma 3 arXiv:2503.19786, DeepSeek-V2 arXiv:2405.04434.'),
    body: table(120, 352, [400, 800, 440], R, 76, 20, (i, j) => j === 1 && i > 0 && i < 5, .2) });
}
{
  const C = [['정규화와 NoPE의 충돌', 'Rope to NoPE는 QK-Norm이 장문맥 검색을 해친다고 보고했습니다', 'DeepSeek-V4·Gemma 3은 정규화를 쓰므로 둘의 조합은 통제 실험이 더 필요합니다'],
    ['손으로 고른 값', 'NTK의 base, YaRN의 α · β와 온도식은 LLaMA 계열에서 실험으로 맞춘 값입니다', '다른 모델·길이에서 최적이라는 보장은 없습니다'],
    ['value 경로', 'KV entry가 value를 겸하면 RoPE 위치가 출력으로 샙니다', 'DeepSeek-V4는 역회전으로 막았지만 MLA·GQA 쪽 영향은 따로 봐야 합니다']];
  slides.push({ part: 'p8', sub: '한계와 다음 계보', title: '정규화와 NoPE의 충돌, 손으로 고른 값, value 경로가\n숙제로 남고 **QK-Clip은 Optimizer deck으로** 넘어갑니다', short: '한계',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 420, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 24, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:236px;border-top:1.5px solid var(--line)"></div>' + inner(34, 258, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, head: '다음으로' }, inner(40, 76, 1600, 23, 'MLA에서 logit 폭주를 사후에 깎는 <b class="g">QK-Clip / MuonClip</b>은 Optimizer deck에서 다룹니다', 'b5')) });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

window.DECK = { parts: PARTS, slides };
