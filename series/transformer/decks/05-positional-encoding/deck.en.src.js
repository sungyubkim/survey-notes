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
const NAR = { p: 'Where it was stuck', i: 'Key insight', e: 'Evidence', l: 'Remaining limits' };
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
/* 가로 막대 한 줄: 라벨(왼쪽, 끝 정렬), 값, 최대값 기준 길이 */
const hbar = (x, y, w, h, v, max, c, lab, val) => T(x - 14, y + h / 2 + 7, lab, { a: 'end', z: 18, b: 700 }) + '<rect x="' + x + '" y="' + y + '" width="' + Math.max(3, v / max * w).toFixed(1) + '" height="' + h + '" rx="5" style="fill:' + c + ';fill-opacity:.82"/>'
  + T(x + Math.max(3, v / max * w) + 12, y + h / 2 + 7, val, { a: 'start', z: 18, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : c === BLUE ? 'blue' : 'ink' });




/* 행렬 크기 라벨 색: 같은 크기 기호는 같은 색(tools/deck-common.js 참고) */
const DIMC = { '1': '#8a8a8e', 'd-h': '#0a84ff', 'd': '#ff9f0a', '2': '#30d158', 'd-z': '#bf5af2', 'd-k': '#ff375f', '|D|': '#40c8e0', '64': '#ac8e68' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Abs·Rel' },
  { id: 'p3', tag: 'PART 3', name: 'RoPE' },
  { id: 'p4', tag: 'PART 4', name: 'Long' },
  { id: 'p5', tag: 'PART 5', name: 'Slice' },
  { id: 'p6', tag: 'PART 6', name: 'NoPE' },
  { id: 'p7', tag: 'PART 7', name: 'Logit' },
  { id: 'p8', tag: 'PART 8', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];
LN.l = 'RoPE local layer'; LN.n = 'NoPE global layer'; LN.r = 'KDA layer';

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
    + T(x0, y0 + ph + 26, 'i = 0 (high freq.)', { a: 'start', z: 16, b: 600, c: 'mute' }) + T(x0 + pw, y0 + ph + 26, 'i = 63 (low freq.)', { a: 'end', z: 16, b: 600, c: 'mute' })
    + T(x0 + pw / 2, y0 + ph + 50, 'plane i', { z: 16, b: 700, c: 'mute' }) + T(18, y0 + ph / 2, 'wavelength λ (tokens)', { z: 16, b: 700, c: 'mute', a: 'middle' }).replace('<text ', '<text transform="rotate(-90 18 ' + (y0 + ph / 2) + ')" ');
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
  emb: [80, 190, 110, 48, '+ pos. vec', [2], 1, 'sin/cos'], proj: [220, 190, 110, 48, 'QKV proj.', [7], 0, 'W matrices'], norm: [360, 190, 110, 48, 'q·k norm', [5, 7], 1, 'ℓ2 · LN · RMS'],
  rot: [500, 190, 110, 48, 'q·k rotate', [3, 5, 6], 1], freq: [500, 300, 110, 48, 'freq. θ', [3, 4, 5], 1, 'base b · factor s'],
  bias: [640, 190, 110, 48, 'logit bias', [2], 1, 'b(m − n)'], scale: [780, 190, 110, 48, 'logit scale', [4, 6, 7], 1, 'temp. · softcap'], mask: [920, 190, 110, 48, 'softmax', [6], 0, 'causal · window'],
  sum: [1060, 190, 110, 48, 'weighted v', [2]], out: [1060, 300, 110, 48, 'un-rotate', [5], 1] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~7: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Abs·Rel', 'pos. vector add → logit bias'], [3, 'PART 3 RoPE', 'rotate q·k per plane'], [4, 'PART 4 Long', 'retune frequency θ, temperature'],
    [5, 'PART 5 Slice', 'rotate some planes/dims, un-rotate'], [6, 'PART 6 NoPE', 'drop rotation, window · temperature'], [7, 'PART 7 Logit', 'projection · q·k norm · softcap']],
  2: [['sinusoidal', ['emb'], 'sin/cos vector on the embedding'], ['Shaw', ['bias', 'sum'], 'distance vectors on key · value'], ['T5 bias', ['bias'], 'per-head scalar per bucket'], ['ALiBi', ['bias'], 'a line with per-head slope']],
  3: [['RoPE', ['rot', 'freq'], 'rotate q, k by mθ in each plane']],
  4: [['PI', ['freq'], 'divide positions by s = 8'], ['NTK-aware', ['freq'], 'base raised to 82,685'], ['YaRN', ['freq', 'scale'], 'per-plane ramp + temperature t'], ['ABF', ['freq'], 'base 10K → 500K']],
  5: [['p-RoPE', ['freq'], 'θ = 0 on the lowest 25% planes'], ['DeepSeek-V4', ['rot', 'norm', 'out'], 'RoPE on 64 dims, output un-rotated by −t']],
  6: [['NoPE', ['rot'], 'no position encoding, causal mask only'], ['Rope to NoPE', ['rot', 'mask'], 'window RoPE 3 : NoPE 1'], ['Llama 4 iRoPE (candidate)', ['rot', 'mask', 'scale'], 'chunked RoPE 3 : NoPE 1, temperature'],
    ['Kimi Linear', ['rot'], 'NoPE in every MLA layer']],
  7: [['Entropy Collapse', ['proj'], 'σReparam: W becomes γ/σ(W)'], ['QK-Norm', ['norm'], 'normalize q, k to bound logits'], ['Gemma 2 softcap', ['scale'], 'logits pressed to 50·tanh(x/50)']] };
/* 고정 선: 왼쪽 token embedding이 위 줄 칸들을 지나 value 가중합에 닿고, value는 투영에서 위쪽 선으로 건너간다. 주파수 θ는 아래에서 회전으로, 출력 역회전은 가중합 아래 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'), lb = (x, y, s, a) => T(x, y, s, { a: a || 'start', z: 15, b: 700, c: 'mute' });
  return B(10, 100, 1220, 350, 'var(--line)', 'var(--soft)', 20) + T(30, 128, 'one attention layer · query position m, key position n', { a: 'start', z: 17, b: 700, c: 'mute' })
    + lb(35, 219, 'token', 'middle') + ar(62, 214, 79, 214) + [190, 330, 470, 610, 750, 890, 1030].map((x) => ar(x, 214, x + 29, 214)).join('')
    + ln(275, 190, 275, 156) + ln(275, 156, 1115, 156) + ar(1115, 156, 1115, 189) + lb(560, 148, 'value v')
    + ar(555, 300, 555, 239) + ar(1115, 238, 1115, 299) + ar(1115, 348, 1115, 392) + lb(1115, 416, 'output', 'middle'); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 300, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s papers, number = PART that changed it. Dashed cells exist only in some methods. m, n are query · key positions (unified notation). Conceptual: multi-head and layer stacking omitted.',
    'Green border = cell changed by this PART’s papers, number = paper on the right, faded text = changed in another PART. Dashed cells exist only in some methods. Conceptual: multi-head and layer stacking omitted.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Positional Encoding', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Positional<br>Encoding')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From sinusoidal to YaRN · NoPE · DeepSeek-V4 partial RoPE · 8 core groups') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['① Where it goes', [['embedding addition', 'sinusoidal'], ['logit bias', 'Shaw · T5 · ALiBi'], ['q·k rotation', 'RoPE']]],
    ['② Fitting the length', [['position compression', 'PI'], ['larger base', 'NTK · ABF'], ['per-plane mix + temperature', 'YaRN']]],
    ['③ Removing it in places', [['low-frequency planes', 'p-RoPE'], ['only the last 64 dims', 'DeepSeek-V4'], ['all global layers', 'NoPE · iRoPE · Kimi']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Position moved, was retuned, then left some parts,\nand **normalization bounded the logit size**', short: 'Conclusion', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 356, w: 540, h: 384, d: .2 + i * .12, cls: i === 1 ? 'gl' : '', head: k[0] },
      k[1].map((m, j) => inner(30, 96 + j * 92, 250, 23, m[0], 'b7') + inner(290, 96 + j * 92, 230, 23, m[1], j === 2 ? 'b8 g' : 'b8')
        + (j < 2 ? '<div class="abs" style="left:30px;right:30px;top:' + (166 + j * 92) + 'px;border-top:1.5px solid var(--line)"></div>' : '')).join(''))).join('')
      + cardS({ x: 120, y: 766, w: 1680, h: 174, d: .6, cls: 'gl', head: 'Logit stability in the same period' },
        inner(40, 84, 1600, 24, '<b class="g">QK-Norm</b> and <b class="am">softcap</b>, which bound the logit size, became standard tools against divergence in large-scale training', 'b5')) });
}
/* 동기 ①: 순서를 바꾼 두 입력에서 마지막 토큰의 출력 */
{
  const tok = (x, y, t, c) => B(x, y, 150, 60, c || 'var(--soft2)', 'var(--card)', 8) + T(x + 75, y + 39, t, { z: 22, b: 800 });
  const row = (y, toks, lab) => T(0, y + 38, lab, { a: 'start', z: 19, b: 700, c: 'mute' }) + toks.map((t, i) => tok(150 + i * 175, y, t, i === 2 ? NEW : 'var(--soft2)')).join('')
    + AR(150 + 2 * 175 + 150 + 8, y + 30, 760, y + 30, 'var(--mute)', 3) + B(770, y, 290, 60, NEW, 'var(--gs)', 8) + ML(915, y + 40, ['output of bit ', tex(String.raw`o = \sum_{j} a_j v_j`)], { z: 20 });
  const s = row(30, ['dog', 'man', 'bit'], 'Input A') + row(150, ['man', 'dog', 'bit'], 'Input B')
    + T(915, 260, 'The two outputs match', { z: 21, b: 800, c: 'g' })
    + B(0, 300, 1060, 118, 'var(--soft2)', 'var(--soft)', 8)
    + ML(30, 346, ['Without position, ', tex(String.raw`a_j \propto \exp(q^\top k_j)`), ' depends only on the set ', tex(String.raw`\{k_j, v_j\}`)], { a: 'start', z: 21, b: 600 })
    + T(30, 392, 'Even with a causal mask the last token sees the same set, so the result is the same', { a: 'start', z: 19, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Why position matters ① order', short: 'Motivation: order',
    title: 'Reordering the input only reorders the attention output;\n**attention never sees position itself**',
    cues: [],
    foot: foot('Example sentence. ' + tex(String.raw`P`) + ': permutation matrix.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Can it tell "dog man bit" from "man dog bit"?' }, sv(40, 100, 1100, 440, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, cls: 'gl', head: 'Permutation equivariance' },
        '<div class="abs nw" style="left:30px;top:110px;font-size:28px">' + tex(String.raw`\mathrm{Attn}(\class{g}{P}X) = \class{g}{P}\,\mathrm{Attn}(X)`) + '</div>'
        + inner(30, 220, 415, 21, 'So position <b class="g">has to be put in somewhere</b>', 'b7') + '<div class="abs" style="left:30px;right:30px;top:300px;border-top:1.5px solid var(--line)"></div>' + inner(30, 326, 415, 20, 'Exception: a causal mask gives each prefix a different set. NoPE in PART 6 exploits this gap', 'b5 m')) });
}
/* 동기 ②: 위치 각도 m·θ_i. plane 0: θ=1, plane 63: θ = 10^4^{-126/128} */
{
  const a63L = deg(LT * th(63)), a63X = deg(LX * th(63));
  const cA = circ(200, 220, 150) + arc(200, 220, 150, 0, 359.9, NEW, 10) + T(200, 420, 'Plane 0: λ = 6.3 tokens', { z: 20, b: 800 }) + T(200, 450, '652 turns within 4K', { z: 19, b: 600, c: 'g' });
  const cB = circ(620, 220, 150) + arc(620, 220, 150, a63L, a63X, SUB, 10, true) + arc(620, 220, 150, 0, a63L, NEW, 12)
    + vec(620, 220, 150, a63L, NEW) + vec(620, 220, 150, a63X, SUB)
    + T(620 + 175, 210, a63L.toFixed(1) + '°', { a: 'start', z: 20, b: 800, c: 'g' }) + T(430, 330, a63X.toFixed(1) + '°', { a: 'start', z: 20, b: 800, c: 'amber' })
    + T(620, 420, 'Plane 63: λ ≈ 54K tokens', { z: 20, b: 800 }) + T(620, 450, 'only 27.1° seen up to 4K', { z: 19, b: 600, c: 'amber' });
  const lg = B(0, 476, 24, 20, NEW, NEW, 4) + T(34, 493, 'Angles seen within the 4K training length', { a: 'start', z: 18, b: 600 })
    + '<rect x="420" y="476" width="24" height="20" rx="4" style="fill:none;stroke:var(--amber);stroke-width:3;stroke-dasharray:6 4"/>' + T(454, 493, 'New angles when extended to 32K', { a: 'start', z: 18, b: 600 });
  slides.push({ part: 'p1', sub: 'Why position matters ② length', short: 'Motivation: length',
    title: 'Beyond the 4K training length, low-frequency planes\n**enter angles never seen in training**',
    cues: [cue('Observation', 'In the ALiBi paper, sinusoidal perplexity collapsed only a few dozen tokens past the training length')],
    foot: foot('Example configuration ' + tex(String.raw`d_h = 128,\ b = 10^4`) + '. Angle ' + tex(String.raw`m\theta_i,\ \theta_i = b^{-2i/d}`) + '. Plane 63: ' + tex(String.raw`4096 \times 10^{-4 \cdot 126/128} = 0.473`) + ' rad = 27.1°, ' + tex(String.raw`32768 \times \theta_{63} = 3.78`) + ' rad = 216.8°. Plane 0: ' + tex(String.raw`4096 / 2\pi = 652`) + ' turns.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'How far did the angle ' + tex(String.raw`m\theta_i`) + ' of plane i at position m get during training?' }, sv(330, 66, 1060, 510, cA + cB + lg)) });
}
/* 계보도: 열 = 갈래, 줄 = 순서. 화살표 라벨 = 앞 논문이 남긴 한계, 또는 뒤 논문의 막힌 지점이 온 곳(점선: 통념·다른 갈래) */
{
  const CX = [0, 270, 540, 810, 1080, 1420], W = 220, H = 42, P = 66, Yr = (r) => r * P;
  const ST = { ab: ['var(--ink)', 'var(--soft)'], re: [SUB, 'var(--soft)'], ro: [NEW, 'var(--gs)'], no: [BLUE, 'var(--bs)'], st: ['var(--mute)', 'none'], root: ['var(--mute)', 'var(--soft)'] };
  const N = {}, node = (id, c, r, name, sub, k, dx, w) => { const x = CX[c] + (dx || 0), y = Yr(r), ww = w || W; N[id] = { x, y, w: ww };
    return B(x, y, ww, H, ST[k][0], ST[k][1], 9, k === 'st') + T(x + ww / 2, y + 19, name, { z: 16.5, b: 800 }) + T(x + ww / 2, y + 36, sub, { z: 13, b: 500, c: 'mute' }); };
  const s = [['SIN', 1, 0, 'sinusoidal', '2017 · embedding addition', 'ab'],
    ['SH', 0, 1, 'Shaw', '2018 · distance vectors', 're'], ['T5', 0, 2, 'T5 bias', '2019 · per-head scalar', 're'], ['AL', 0, 3, 'ALiBi', '2021 · fixed linear bias', 're'],
    ['RO', 1, 2, 'RoPE', '2021 · q·k rotation', 'ro'], ['AB', 1, 4, 'ABF', '2023 · base 500K, cont. training', 'ro'], ['PR', 1, 6, 'p-RoPE', '2024 · low-freq. planes off', 'ro'],
    ['PI', 2, 3, 'PI', '2023 · position compression', 'ro'], ['NT', 2, 4, 'NTK-aware · Dynamic', '2023 · larger base', 'ro'], ['YA', 2, 5, 'YaRN', '2023 · per-plane mix + temp.', 'ro'],
    ['NO', 3, 5, 'NoPE', '2023 · causal mask only', 'no'], ['RN', 3, 7, 'Rope to NoPE', '2025 · SWA RoPE 3 : NoPE 1', 'no'], ['KL', 3, 8, 'Kimi Linear', '2025 · NoPE in all MLA layers', 'no'],
    ['ML', 4, 3, 'MLA decoupled', '2024 · KV deck', 'ro'], ['V4', 4, 7, 'DeepSeek-V4', '2026 · 64 dims + inverse rotation', 'ro'],
    ['LG', 5, 0, 'logit blow-up', 'common to the three tools', 'root', -40, 240], ['QK', 5, 1, 'QK-Norm', '2020 Henry · 2023 ViT-22B', 'st'], ['EC', 5, 2, 'Entropy Collapse', '2023 · σReparam', 'st'], ['SC', 5, 3, 'Gemma 2 softcap', '2024 · cap · tanh(x/cap)', 'st']].map((a) => node.apply(null, a)).join('');
  const cx = (id) => N[id].x + N[id].w / 2, my = (id) => N[id].y + H / 2, bot = (id) => N[id].y + H, top = (id) => N[id].y;
  const EL = (x, y, lines, a) => [].concat(lines).map((t, k) => T(x, y + k * 17, t, { a: a || 'start', z: 13.5, b: 700, c: 'mute' })).join('');
  const ln = (x1, y1, x2, y2, c, dash) => L(x1, y1, x2, y2, 'stroke:' + c + ';stroke-width:2' + (dash ? ';stroke-dasharray:6 4' : ''));
  const VA = (x, y1, y2, c, lab, dash, a) => (dash ? ln(x, y1, x, y2 - 13, c, 1) + AR(x, y2 - 14, x, y2 - 1, c, 2) : AR(x, y1, x, y2 - 1, c, 2))
    + (lab ? EL(x + (a === 'end' ? -8 : 8), (y1 + y2) / 2 + 5 - ([].concat(lab).length - 1) * 8.5, lab, a) : '');
  const e = ln(N.SIN.x, my('SIN'), cx('SH'), my('SIN'), SUB) + VA(cx('SH'), my('SIN'), top('SH'), SUB, 'abs. tied to length')
    + VA(cx('SH'), bot('SH'), top('T5'), SUB, 'no value term · per-layer vectors') + VA(cx('T5'), bot('T5'), top('AL'), SUB, 'T5 slow · sinusoidal fails past L')
    + VA(cx('SIN'), bot('SIN'), top('RO'), NEW, ['adding position does not', 'fit linear attention'])
    + ln(N.RO.x + W, my('RO'), cx('ML'), my('RO'), NEW) + VA(cx('PI'), my('RO'), top('PI'), NEW, 'long-λ planes: new angles past L') + VA(cx('ML'), my('RO'), top('ML'), NEW, 'RoPE blocks key absorption (KV deck)', false, 'end')
    + VA(cx('RO'), bot('RO'), top('AB'), NEW, ['cont. pretraining still', 'misses past 4–6K']) + VA(cx('AB'), bot('AB'), top('PR'), NEW, ['belief: decay helps', '(constant q, k)'], true)
    + VA(cx('PI'), bot('PI'), top('NT'), NEW, 'all planes ×s: high freq. lost, s ≈ 8') + VA(cx('NT'), bot('NT'), top('YA'), NEW, 'base by trial; some extrapolate')
    + ln(cx('YA'), bot('YA'), cx('YA'), my('RN'), BLUE) + AR(cx('YA'), my('RN'), N.RN.x - 1, my('RN'), BLUE, 2) + EL(cx('YA') + 8, (bot('YA') + my('RN')) / 2 - 4, ['RoPE extensions (PI·YaRN)', 'still limited at long length'])
    + VA(900, top('NO') - 54, top('NO'), BLUE, 'belief: relative PE generalizes better', true)
    + VA(960, bot('NO'), top('RN'), BLUE, ['untested in large pretraining,', 'weak at short lengths'])
    + VA(cx('RN'), bot('RN'), top('KL'), BLUE, 'other branch: KDA gives position', true)
    + VA(cx('ML'), bot('ML'), top('V4'), NEW, ['other start: V3 attention became', 'shared-KV MQA, so position', 'leaked into the value'], true)
    + ln(1400, bot('LG'), 1400, my('SC'), 'var(--mute)') + ['QK', 'EC', 'SC'].map((k) => AR(1400, my(k), N[k].x - 1, my(k), 'var(--mute)', 2)).join('')
    + EL(1426, top('QK') - 5, 'saturation · 8B logits exceed 50K') + EL(1426, top('EC') - 5, 'unstable even with LayerNorm') + EL(1426, top('SC') - 5, 'no motivation (cites Bello 2016)')
    + VA(cx('SC'), bot('SC'), bot('SC') + 30, 'var(--mute)', null, true) + EL(cx('SC'), bot('SC') + 48, ['Gemma 3: softcap → QK-norm', '(cites ViT-22B and others)'], 'middle');
  const LGD = [['ab', 'Absolute'], ['re', 'Relative (bias)'], ['ro', 'Rotary (RoPE)'], ['no', 'NoPE'], ['st', 'logit stability']];
  const lg = LGD.map((g, i) => B(i * 230, 600, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'st') + T(38 + i * 230, 619, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + L(1160, 612, 1210, 612, 'stroke:var(--mute);stroke-width:2.2;stroke-dasharray:6 4') + T(1222, 619, 'Dashed arrow: from a belief or another branch', { a: 'start', z: 17, b: 600 })
    + T(0, 656, 'Selected papers by branch · Abs·rel: learned APE (BERT · GPT-2) · Transformer-XL · KERPLE · FIRE\u2003\u2003Extension: xPos · PoSE · LongRoPE\u2003\u2003Variants: partial rotary (GPT-NeoX)', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(0, 680, 'NoPE branch candidate: Llama 4 iRoPE (interleaved NoPE layers; the blog cites the NoPE paper)', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each method fixed the limit left by the one before;\n**position moved, then left some layers and dimensions**', short: 'Lineage map',
    cues: [cue('How to read', 'Columns are branches; lower means later. Arrow labels shorten where the later paper was stuck, from its first slide')],
    body: svg(120, 318, 1680, 690, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const C = [['embedding addition', tex(String.raw`x_m = e_m + \class{g}{p_m}`), 'mixes absolute m, n', 'sinusoidal'],
    ['logit bias', tex(String.raw`\class{dl_1_d-h}{q_m^\top} \class{dl_d-h_1}{k_n} + \class{g}{b(m - n)}`), 'distance m − n', 'Shaw · T5 · ALiBi'],
    ['q·k rotation', tex(String.raw`(\class{dl_d-h_d-h}{\class{g}{R_m}} \class{dl_d-h_1}{q_m})^\top (\class{dl_d-h_d-h}{\class{g}{R_n}} \class{dl_d-h_1}{k_n})`), 'distance m − n', 'RoPE family'],
    ['None', tex(String.raw`\class{dl_1_d-h}{q_m^\top} \class{dl_d-h_1}{k_n},\ \ n \le m`), 'causal mask only', 'NoPE']];
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'Every method is read by where position goes and\n**what the dot product is a function of**', short: 'Unified notation',
    cues: [],
    foot: foot(tex(String.raw`m`) + ': query position, ' + tex(String.raw`n`) + ': key position, ' + tex(String.raw`R_m`) + ': rotates each plane by ' + tex(String.raw`m\theta_i`) + '. Example configuration ' + tex(String.raw`d_h = 128`) + ' (64 planes), ' + tex(String.raw`b = 10^4`) + ', ' + tex(String.raw`L = 4\text{K} \to L' = 32\text{K}\ (s = 8)`) + '.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 400, h: 272, d: .2 + i * .1, cls: i === 2 ? 'gl' : '', head: c[0] },
      '<div class="abs nw" style="left:0;right:0;text-align:center;top:84px;font-size:25px">' + c[1] + '</div>'
      + '<div class="abs" style="left:24px;right:24px;top:186px;border-top:1.5px solid var(--line)"></div>'
      + inner(24, 200, 350, 21, c[2], i === 0 ? 'b8' : 'b8 g') + inner(24, 236, 350, 19, c[3], 'b5 m'))).join('')
      + cardS({ x: 120, y: 646, w: 1680, h: 294, d: .6, head: 'The RoPE family in one bar chart: frequency ' + tex(String.raw`\theta_i`) + ' and wavelength ' + tex(String.raw`\lambda_i`) + ' of plane i' },
        '<div class="abs nw" style="left:40px;top:140px;font-size:30px">' + tex(String.raw`\theta_i = b^{-2i/d},\qquad \lambda_i = \frac{2\pi}{\theta_i}`) + '</div>'
        + sv(820, 70, 820, 216, fbars(820, 216, (i) => null, { tk: [1, 3, 5] })) ) });
}
mapSlide(MAPCFG, 'p1', 0, 'This deck’s papers changed, inside one attention layer,\n**where position enters and how large logits get**', 'Structure map');

/* ---------- PART 2 절대·상대 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'The absolute/relative branch moved position\nfrom the embedding to **a distance bias on the logit**', 'Abs·Rel map');
{
  const hm = heat(0, 30, 24, 16, 17, (r, c) => { const i = Math.floor(c / 2), a = r * Math.pow(1e4, -2 * i / 16); return ((c % 2 ? Math.cos(a) : Math.sin(a)) + 1) / 2; });
  const fig = sv(1180, 86, 420, 480, ML(136, 14, ['position vector ', tex(String.raw`p_m`), ' (d = 16)'], { z: 18, b: 800 }) + hm + T(136, 466, 'dimension → (slower to the right)', { z: 16, b: 600, c: 'mute' }) + T(-12, 50, 'm', { a: 'end', z: 16, b: 700, c: 'mute' }) + T(-12, 72, '↓', { a: 'end', z: 16, b: 700, c: 'mute' }));
  drv({ part: 'p2', sub: 'sinusoidal: derivation', short: 'sinusoidal derivation', steps: 3,
    title: 'Adding sin/cos positions to order-blind attention\n**mixes absolute-position terms into the logit**',
    head: 'What if position is added to the order-blind input embedding?',
    rows: [[tex(String.raw`x_m = e_m\qquad(\text{token embedding only})`), 0, 100],
      [tex(String.raw`x_m = e_m + \class{g}{p_m},\qquad p_{m,2i} = \sin(m\theta_i),\ \ p_{m,2i+1} = \cos(m\theta_i)`), 1, 100],
      [tex(String.raw`\theta_i = 10000^{-2i/d}\qquad(\lambda_i:\ 2\pi \sim 10^4 \cdot 2\pi)`), 2, 100],
      ['<span style="display:inline-block;padding-left:14px">' + tex(String.raw`\class{dl_1_d}{x_m^\top} \class{dl_d_d}{W} \class{dl_d_1}{x_n} = \underbrace{e_m^\top W e_n}_{\text{content}} + \underbrace{e_m^\top W \class{g}{p_n} + \class{g}{p_m}^\top W e_n + \class{g}{p_m}^\top W \class{g}{p_n}}_{\text{absolute positions m, n mixed in}}`) + '</span>', 3, 140]],
    z: 26, top: 90, fig, cues: [],
    nar: [['p', 'With no recurrence or convolution, the Transformer has no way to use order, so position must be put somewhere in the input'],
      ['i', 'For a fixed offset k, ' + tex(String.raw`p_{m+k}`) + ' is a linear function of ' + tex(String.raw`p_m`) + ', so <b class="g">relative position is easy to learn</b>, and it is assumed to extrapolate past the training length (both are the paper’s hypotheses)']],
    foot: foot(paper('Attention Is All You Need', 2017, '1706.03762') + '. ' + tex(String.raw`W = W_Q^\top W_K`) + '. The right figure is an example for positions 0–23 (darker = larger value).') });
}
{
  const fig2 = (() => { const cx = 260, cy = 220, R = 170, a = 50, k = 70;
    return circ(cx, cy, R) + vec(cx, cy, R, a, 'var(--ink)') + vec(cx, cy, R, a + k, NEW) + arc(cx, cy, 70, a, a + k, NEW, 4)
      + ML(P(cx, cy, R, a)[0] + 12, P(cx, cy, R, a)[1] - 4, [tex(String.raw`p_m`)], { a: 'start', z: 22 })
      + ML(P(cx, cy, R, a + k)[0] - 14, P(cx, cy, R, a + k)[1] - 8, [tex(String.raw`p_{m+k}`)], { a: 'end', z: 22, c: 'g' })
      + ML(cx + 92, cy - 64, [tex(String.raw`k\theta_i`)], { a: 'start', z: 20, c: 'g' }); })();
  evid({ part: 'p2', sub: 'sinusoidal: evidence and limits', short: 'sinusoidal evidence',
    title: 'A shift by k in sinusoidal is a fixed-angle rotation, but\n**BLEU ties learned positions; extrapolation was untested**',
    cues: [cue('PART 3', 'RoPE applies this rotation directly to q·k instead of the embedding')],
    head: 'How is the vector at position m+k expressed by the one at m?',
    fig: '<div class="abs nw" style="left:36px;top:120px;font-size:25px">' + KT(tex(String.raw`\class{dl_2_1}{\begin{pmatrix}\sin (m+k)\theta_i \\ \cos (m+k)\theta_i\end{pmatrix}} = \class{g}{\underbrace{\class{dl_2_2}{\begin{pmatrix}\cos k\theta_i & \sin k\theta_i \\ -\sin k\theta_i & \cos k\theta_i\end{pmatrix}}}_{\text{independent of }m\text{, only distance }k}}\class{dl_2_1}{\begin{pmatrix}\sin m\theta_i \\ \cos m\theta_i\end{pmatrix}}`)) + '</div>'
      + '<div class="abs" style="left:36px;width:690px;top:320px;border-top:1.5px solid var(--line)"></div>'
      + '<div class="abs nw" style="left:36px;top:360px;font-size:25px">' + KT(tex(String.raw`\class{dl_1_d}{p_m^\top} \class{dl_d_1}{p_n} = \underbrace{\sum_i \cos\big(\class{g}{(m - n)}\theta_i\big)}_{\text{position dot product depends only on distance}}`)) + '</div>'
      + svk(760, 110, 520, 440, .78, fig2),
    nar: [['e', 'Controlled comparison: Transformer base, newstest2013 dev; replacing the sinusoid with learned position embeddings leaves BLEU nearly equal, 25.8 → 25.7 (Table 3 (E)). The extrapolation hypothesis was not tested'],
      ['l', 'The extrapolation hypothesis later broke: a 247M LM trained at L = 512 has PPL 43.54 at 1012 and 406.01 at 15512 (ALiBi Table 2). Expanding the dot product mixes absolute m, n terms into the logit (previous slide)']],
    foot: foot('Derived with the angle-addition formulas ' + tex(String.raw`\sin(a+b) = \sin a\cos b + \cos a \sin b`) + ', ' + tex(String.raw`\cos(a+b) = \cos a\cos b - \sin a\sin b`) + '. The lower formula follows directly from ' + tex(String.raw`\sin a \sin b + \cos a \cos b = \cos(a - b)`) + '.') });
}
{
  const WT = [tex(String.raw`w_{-3}`), tex(String.raw`w_{-2}`), tex(String.raw`w_{-1}`), tex(String.raw`w_{0}`), tex(String.raw`w_{1}`), tex(String.raw`w_{2}`), tex(String.raw`w_{3}`)];
  const fig = sv(1170, 100, 440, 460, (() => { let s = T(200, 14, 'query i = 5, clip k = 3', { z: 18, b: 800 });
    for (let j = 0; j < 11; j++) { const d = Math.max(-3, Math.min(3, j - 5)), y = 36 + j * 38, sat = Math.abs(j - 5) >= 3;
      s += T(70, y + 26, 'j = ' + j, { a: 'end', z: 17, b: 600, c: 'mute' }) + B(86, y, 170, 32, sat ? SUB : 'var(--soft2)', sat ? 'var(--soft)' : 'var(--card)', 5) + ML(171, y + 23, [WT[d + 3]], { z: 21, b: 800, c: sat ? 'amber' : 'ink' }); }
    return s + T(330, 64, 'j − i ≤ −3', { z: 17, b: 700, c: 'amber' }) + T(330, 88, 'same vector', { z: 17, b: 600, c: 'amber' }) + T(330, 372, 'j − i ≥ 3', { z: 17, b: 700, c: 'amber' }) + T(330, 396, 'same vector', { z: 17, b: 600, c: 'amber' }); })());
  drv({ part: 'p2', sub: 'Shaw relative: derivation', short: 'Shaw derivation', steps: 3,
    title: 'Absolute positions were tied to sequence length, so\n**learned per-distance vectors went into key·value**',
    head: 'What if the distance between two tokens enters attention instead?',
    rows: [[tex(String.raw`e_{ij} = \frac{x_i W^Q (x_j W^K)^\top}{\sqrt{d_z}}`), 0, 100],
      [tex(String.raw`e_{ij} = \frac{x_i W^Q (x_j W^K + \class{dl_1_d-z}{\class{g}{a^K_{ij}}})^\top}{\sqrt{d_z}}`), 1, 112],
      [tex(String.raw`a^K_{ij} = \class{g}{w^K_{\mathrm{clip}(j-i,\,k)}},\qquad \mathrm{clip}(x, k) = \max(-k, \min(k, x))`), 2, 100],
      [tex(String.raw`z_i = \sum_j \alpha_{ij}\,(x_j W^V + \class{dl_1_d-z}{\class{g}{a^V_{ij}}})\qquad \text{learn}\ \underbrace{2k+1}_{\text{distance kinds}}\ \text{vectors}`), 3, 130]],
    z: 26, top: 90, fig, cues: [],
    nar: [['p', 'The Transformer has no position in its structure, so absolute position representations must be added to the input, and they are tied to the total sequence length'],
      ['i', 'Relative representations do not depend on length, and exact far distances matter little, so <b class="g">clipping distance at k</b> was expected to generalize to lengths unseen in training']],
    foot: foot(paper('Self-Attention with Relative Position Representations', 2018, '1803.02155') + '. Translation experiments use ' + tex(String.raw`k = 16`) + ' for base and ' + tex(String.raw`k = 8`) + ' for big. The right side is a ' + tex(String.raw`k = 3`) + ' example.') });
}
{
  const g = GH(0, 22, 'newstest2014 BLEU: sinusoidal → Shaw')
    + hbar(300, 44, 520, 44, .3, 1.4, NEW, 'EN-DE base', '+0.3 (26.5 → 26.8)') + hbar(300, 102, 520, 44, 1.3, 1.4, NEW, 'EN-DE big', '+1.3 (27.9 → 29.2)') + hbar(300, 160, 520, 44, .3, 1.4, NEW, 'EN-FR big', '+0.3 (41.2 → 41.5)')
    + L(0, 236, 1100, 236, 'stroke:var(--line);stroke-width:2')
    + GH(0, 278, 'newstest2013 dev BLEU: which of the two terms to drop (base)')
    + hbar(300, 298, 520, 40, 25.8, 26, 'var(--mute)', 'both', '25.8') + hbar(300, 346, 520, 40, 25.8, 26, NEW, 'key term only', '25.8')
    + hbar(300, 394, 520, 40, 25.3, 26, 'var(--mute)', 'value term only', '25.3') + hbar(300, 442, 520, 40, 12.5, 26, SUB, 'neither', '12.5');
  evid({ part: 'p2', sub: 'Shaw relative: evidence and limits', short: 'Shaw evidence',
    title: 'BLEU rose 0.3–1.3 over sinusoidal in the same code,\nand **dropping the value term changed nothing**',
    head: 'Same Transformer: what if only the position representation changes?', fig: sv(40, 84, 1100, 490, g),
    nar: [['e', 'Controlled comparison (Transformer base·big, WMT14): vs sinusoidal reproduced in the same code, newstest2014 BLEU EN-DE base 26.5 → 26.8, big 27.9 → <b class="g">29.2</b>, EN-FR big 41.2 → 41.5. Adding absolute positions too gives no further gain'],
      ['l', 'Speed per step drops 7%. Dropping the value term keeps BLEU, and k ≥ 2 makes little difference. Whether this holds on other tasks is left to future work']],
    foot: foot(paper('Self-Attention with Relative Position Representations', 2018, '1803.02155') + '. Table 1·3. Gains ' + tex(String.raw`26.8 - 26.5 = 0.3,\ 29.2 - 27.9 = 1.3,\ 41.5 - 41.2 = 0.3`) + '. Lower bars start at 0.') });
}
drv({ part: 'p2', sub: 'T5 bias → ALiBi: derivation', short: 'T5·ALiBi derivation', steps: 3,
  title: 'T5 reduced distance vectors to a per-head scalar,\nand **ALiBi fixed that scalar to a line to extrapolate**',
  head: 'What if Shaw’s key vector becomes one logit scalar?',
  rows: [[tex(String.raw`\class{dl_1_d-z}{q_i^\top} (\class{dl_d-z_1}{k_j} + \class{dl_d-z_1}{a^K_{ij}})\qquad(\text{Shaw: vector})`), 0, 110],
    [tex(String.raw`q_i^\top k_j + \class{g}{b_h\big(\mathrm{bucket}(i - j)\big)}\qquad(\text{T5})`), 1, 100],
    [tex(String.raw`\class{dl_1_d-k}{q_i^\top} \class{dl_d-k_1}{k_j} - \class{am}{m_h\,(i - j)}\qquad(\text{ALiBi})`), 2, 110],
    [tex(String.raw`m_h = 2^{-8h/n_h}\ \ \Rightarrow\ \ n_h = 8:\ \underbrace{\tfrac12, \tfrac14, \dots, \tfrac1{256}}_{\text{a different slope per head}}`), 3, 140]],
  z: 26, top: 90, nw: 640, nlw: 900, cues: [],
  nar: [['p', 'Shaw learns distance vectors for key·value in every layer, yet dropping the value term kept BLEU. The T5 paper gives no motive for simplifying; it only says sharing across layers is for efficiency', 'T5 · Where it was stuck'],
    ['i', 'One layer cannot tell distances past 128, but later layers can combine earlier local information to sense far distances. Parameters: 32 scalars per head', 'T5 · Key insight'],
    ['p', 'Sinusoidal PPL collapses a few dozen tokens past the training length, and T5 bias, which does extrapolate, is slow and uses more memory', 'ALiBi · Where it was stuck'],
    ['i', 'Instead of extrapolating a position representation, apply a distance penalty to the score <b class="g">along the same line</b>, so no unseen values appear past the training length. 0 learned parameters', 'ALiBi · Key insight']],
  foot: foot(paper('T5', 2019, '1910.10683') + ' · ' + paper('ALiBi', 2021, '2108.12409') + '. The ALiBi bias is not divided by ' + tex(String.raw`\sqrt{d_k}`) + '.') });
{
  /* T5 개략도: 칸 폭이 로그로 넓어지다 128 이상은 한 칸 */
  const WD = [1, 1, 1, 1, 2, 2, 4, 4, 8, 8, 16, 16, 32, 32], X = (d) => 40 + Math.log2(d + 1) / Math.log2(257) * 700;
  let t5 = '', acc = 0; WD.forEach((w, k) => { t5 += '<rect x="' + X(acc).toFixed(1) + '" y="80" width="' + (X(acc + w) - X(acc) - 2).toFixed(1) + '" height="60" rx="3" style="fill:' + SUB + ';fill-opacity:' + (.25 + .05 * k).toFixed(2) + '"/>'; acc += w; });
  t5 += '<rect x="' + X(128).toFixed(1) + '" y="80" width="' + (X(256) - X(128)).toFixed(1) + '" height="60" rx="3" style="fill:' + SUB + '"/>' + T((X(128) + X(256)) / 2, 66, '≥ 128: one bucket', { z: 18, b: 800, c: 'amber' });
  t5 += [0, 4, 16, 64, 128].map((d) => L(X(d), 146, X(d), 156, 'stroke:var(--mute);stroke-width:2') + T(X(d), 180, '' + d, { z: 17, b: 600, c: 'mute' })).join('') + T(390, 214, 'distance i − j (log axis)', { z: 17, b: 700, c: 'mute' })
    + T(40, 30, 'near: narrow buckets', { a: 'start', z: 19, b: 700 }) + T(560, 30, 'far: wide buckets', { a: 'end', z: 19, b: 700 });
  /* ALiBi: bias = −m·d, d = 0..32 */
  const ax = (d) => 60 + d / 32 * 500, ay = (b) => 40 + (-b) / 16 * 260;
  let al = L(60, 40, 560, 40, 'stroke:var(--mute);stroke-width:1.5') + L(60, 40, 60, 300, 'stroke:var(--mute);stroke-width:1.5')
    + [0, 8, 16, 24, 32].map((d) => T(ax(d), 22, '' + d, { z: 16, b: 600, c: 'mute' })).join('') + [-4, -8, -12, -16].map((b) => T(50, ay(b) + 6, '' + b, { a: 'end', z: 16, b: 600, c: 'mute' })).join('');
  for (let h = 1; h <= 8; h++) { const m = Math.pow(2, -h), dEnd = Math.min(32, 16 / m); al += poly([[ax(0), ay(0)], [ax(dEnd), ay(-m * dEnd)]], NEW, h === 1 || h === 8 ? 4 : 2); }
  al += T(ax(32) + 12, ay(-16) + 6, 'head 1: m = 1/2', { a: 'start', z: 18, b: 800, c: 'g' }) + T(ax(32) + 12, ay(-0.125) + 6, 'head 8: m = 1/256', { a: 'start', z: 18, b: 800, c: 'g' })
    + T(310, 340, 'distance i − j → (bias is −m·(i − j))', { z: 17, b: 700, c: 'mute' });
  const ns = NS([['e', 'No controlled comparison: the T5 paper left comparing position methods to future work and has no headline result on them', 'T5 · Evidence'],
    ['l', 'Within a layer, everything past 128 gets the same bias. In ALiBi’s measurements T5 bias is best near 2L and worse after, slow, and OOM at long lengths', 'T5 · Remaining limits']], [840, 840]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'T5 bias · ALiBi: distance curves', short: 'bias figure',
    title: 'T5 bias lumps distances from 128 into one bucket,\nand **ALiBi differs per head only in slope**',
    cues: [],
    foot: foot('The T5 figure is a sketch: bucket widths and count are illustrative; the paper only says 32 buckets widen logarithmically up to offset 128. ALiBi slopes are ' + tex(String.raw`2^{-1}, \dots, 2^{-8}`) + ' for ' + tex(String.raw`n_h = 8`) + '.'),
    body: cardS({ x: 120, y: 352, w: 830, h: ch, d: .2, head: 'T5: how are distances bucketed?' }, svk(30, 84, 790, 300, Math.min(1, (ch - 100) / 300), t5))
      + cardS({ x: 970, y: 352, w: 830, h: ch, d: .4, cls: 'gl', head: 'ALiBi: how much is the logit cut by distance?' }, svk(30, 78, 790, 350, Math.min(1, (ch - 96) / 350), al)) + ns.html });
}
{
  /* 원리 장: 가로 20칸은 위치(거리) 개략, 10칸째가 학습 길이 L = 512 */
  const ends = (l1, c1, l2, r2, c2) => L(420, 44, 420, 250, 'stroke:var(--ink);stroke-width:2;stroke-dasharray:7 5') + T(60, 274, '0', { a: 'start', z: 16, b: 600, c: 'mute' }) + T(420, 274, 'L = 512', { z: 16, b: 700 }) + T(780, 274, '15512', { a: 'end', z: 16, b: 600, c: 'mute' })
    + T(240, 300, 'training range', { z: 17, b: 700, c: 'mute' }) + T(600, 300, r2, { z: 17, b: 800, c: c2 }) + T(24, 350, l1, { a: 'start', z: 21, b: 800, c: c1 }) + T(24, 386, l2, { a: 'start', z: 18, b: 600, c: 'mute' });
  const sinF = heat(60, 60, 5, 20, 36, (r, c) => (Math.sin(c * Math.pow(4, -r)) + 1) / 2, (r, c) => c >= 10 ? SUB : 'var(--mute)');
  const aliF = L(60, 60, 780, 60, 'stroke:var(--mute);stroke-width:1.5') + [[.5, '1/2'], [.25, '1/4'], [.125, '1/8']].map((m) => poly([[60, 60], [780, 60 + m[0] * 20 * 18]], NEW, m[0] === .5 ? 4 : 2.5)
    + T(776, 48 + m[0] * 20 * 18 - (m[0] === .5 ? 22 : 0), 'm = ' + m[1], { a: 'end', z: 16, b: 800, c: 'g' })).join('') + T(52, 66, '0', { a: 'end', z: 15, b: 600, c: 'mute' });
  principle({ part: 'p2', sub: 'ALiBi: sinusoidal compared', short: 'ALiBi compare', labs: ['Before', 'After', 'Unchanged'],
    title: 'ALiBi swaps the position vector for a distance bias\n**and cuts PPL at 15512 from 406 to 18.3**', metric: 'PPL at 15512 (lower is better)',
    B: { h: 'sinusoidal: position vector added', fig: T(24, 30, 'sin/cos vector added per position (20-cell example)', { a: 'start', z: 18, b: 600, c: 'mute' }) + sinF
      + ends('Positions past L get unseen vectors', 'amber', 'absolute m, n terms mix into the dot product', 'unseen position vectors', 'amber'), v: 406.01, t: '406.01' },
    A: { h: 'ALiBi: −m·(i − j) on the logit', fig: T(24, 30, 'distance bias, only slope m differs per head (20-cell ex.)', { a: 'start', z: 18, b: 600, c: 'mute' }) + aliF
      + ends('Same line past L: no unseen values', 'g', 'zero learned parameters, only a distance penalty', 'the same line continues', 'g'), v: 18.31, t: '18.31' },
    keep: 'Same 247M LM, WikiText-103, training L = 512, eval lengths and seed; only the position method changed',
    foot: foot('<span style="word-break:keep-all">' + paper('ALiBi', 2021, '2108.12409') + ' Table 2. Figure is a 20-cell sketch (x axis not to scale, vector values illustrative). Bars: same table, PPL at ' + tex(String.raw`L_{\text{valid}} = 15512`) + '. Bars start at 0. Same table: rotary 79.25, T5 bias OOM.</span>') });
}
{
  const LV = [512, 1012, 2512, 4512, 8512, 12512, 15512];
  const S = [['sinusoidal', [20.05, 43.54, 132.41, 209.37, 305.65, 373.17, 406.01], 'var(--ink)'], ['rotary', [20.07, 21.37, 31.58, 39.15, 54.98, 69.70, 79.25], NEW],
    ['T5 bias', [19.65, 18.79, 20.41, 25.91, 43.08, 64.94, null], SUB], ['ALiBi', [19.73, 18.73, 18.41, 18.41, 18.34, 18.31, 18.31], BLUE]];
  const X = (v) => 90 + (Math.log10(v) - Math.log10(512)) / (Math.log10(15512) - Math.log10(512)) * 780, Y = (v) => 380 - (Math.log10(v) - 1) / (Math.log10(500) - 1) * 340;
  let g = [10, 20, 50, 100, 200, 500].map((v) => L(90, Y(v), 870, Y(v), 'stroke:var(--line);stroke-width:1') + T(80, Y(v) + 6, '' + v, { a: 'end', z: 15, b: 600, c: 'mute' })).join('')
    + [512, 1012, 2512, 4512, 8512, 15512].map((v) => T(X(v), 406, '' + v, { z: 15, b: 600, c: 'mute' })).join('') + T(480, 434, 'evaluation length L_valid (log axis, training L = 512)', { z: 16, b: 700, c: 'mute' })
    + T(20, 200, 'PPL', { z: 16, b: 700, c: 'mute' });
  S.forEach((s) => { const pts = LV.map((v, k) => s[1][k] == null ? null : [X(v), Y(s[1][k])]).filter(Boolean); g += poly(pts, s[2], s[0] === 'ALiBi' ? 5 : 3.5) + pts.map((p) => dot(p[0], p[1], s[2], 5)).join('');
    const last = pts[pts.length - 1], v = s[1][pts.length - 1]; g += T(s[1][6] == null ? X(2512) : last[0] + 12, s[1][6] == null ? Y(13) : last[1] + 6, s[1][6] == null ? 'T5 bias: ' + v + ' at 12512, OOM from 13512' : s[0] + ' ' + v, { a: 'start', z: 16, b: 800, c: s[2] === NEW ? 'g' : s[2] === SUB ? 'amber' : s[2] === BLUE ? 'blue' : 'ink' }); });
  evid({ part: 'p2', sub: 'ALiBi: belief and evidence', short: 'ALiBi evidence',
    title: 'Belief: sinusoidal extrapolates past the training length\n→ Paper: **at 15512 the PPL is 406 vs 18.3**',
    head: 'What if the same 247M LM is trained at L = 512 and evaluated longer?', fig: sv(40, 84, 1100, 490, g),
    nar: [['e', 'Controlled comparison (WikiText-103, 247M, same settings and seed except position method and training length): after training at L = 512, at 15512 sinusoidal 406.01, rotary 79.25, T5 bias OOM, ALiBi <b class="g">18.31</b>. At 1.3B, ALiBi L = 1024 evaluated at 2048 has 0.09 lower PPL than sinusoidal L = 2048 and uses 3.1GB less memory'],
      ['l', 'With sliding-window evaluation, which removes the missing context of early tokens (early token curse), PPL stays flat as length grows (L = 512 model 17.98 → 18.30). The paper says ALiBi may not use context longer than the training length']],
    foot: foot(paper('ALiBi', 2021, '2108.12409') + '. Table 2(L = 512), Table 11(1.3B, ' + tex(String.raw`9.01 - 8.92 = 0.09`) + '), Table 15 (sliding window). Source of the belief: Vaswani §3.5 "may allow the model to extrapolate to sequence lengths longer than the ones encountered during training" (a hypothesis).') });
}

/* ---------- PART 3 RoPE ---------- */
mapSlide(MAPCFG, 'p3', 3, 'RoPE adds no position vector;\nit **rotates q and k in every plane**', 'RoPE map');
{
  const fig = sv(1160, 96, 460, 460, (() => { let s = ML(200, 14, ['rotation matrix ', tex(String.raw`R_m`), ' (d = 8)'], { z: 18, b: 800 }); const cs = 46, x0 = 16, y0 = 40;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const on = Math.floor(r / 2) === Math.floor(c / 2); s += '<rect x="' + (x0 + c * cs) + '" y="' + (y0 + r * cs) + '" width="' + (cs - 3) + '" height="' + (cs - 3) + '" rx="3" style="fill:' + (on ? NEW : 'var(--soft)') + ';fill-opacity:' + (on ? .25 + .15 * (3 - Math.floor(r / 2)) : 1) + '"/>'; }
    ['1', '0.1', '0.01', '0.001'].forEach((v, k) => { s += ML(x0 + 8 * cs + 14, y0 + k * 2 * cs + cs + 6, [[tex(String.raw`\theta_0`), tex(String.raw`\theta_1`), tex(String.raw`\theta_2`), tex(String.raw`\theta_3`)][k], ' = ' + v], { a: 'start', z: 17, b: 700, c: 'g' }); });
    return s + ML(200, y0 + 8 * cs + 36, ['angle per 2×2 block: ', tex(String.raw`m\theta_i`)], { z: 17, b: 600, c: 'mute' }); })());
  drv({ part: 'p3', sub: 'RoPE: derivation', short: 'RoPE derivation', steps: 3,
    title: 'Adding position does not fit linear attention, so\n**rotating q and k leaves only distance n − m in the dot product**',
    head: 'What if q, k are rotated by their position instead of adding it?',
    rows: [[tex(String.raw`\class{dl_1_d}{q_m^\top} \class{dl_d_1}{k_n} = (W_q x_m)^\top (W_k x_n)`), 0, 100],
      [tex(String.raw`q_m = \class{dl_d_d}{\class{g}{R_m}}\, W_q x_m,\qquad k_n = \class{dl_d_d}{\class{g}{R_n}}\, W_k x_n`), 1, 100],
      [tex(String.raw`\class{dl_1_d}{q_m^\top} \class{dl_d_1}{k_n} = x_m^\top W_q^\top\, \class{g}{\class{dl_d_d}{R_m^\top} \class{dl_d_d}{R_n}}\, W_k x_n`), 2, 100],
      [tex(String.raw`= x_m^\top W_q^\top\, \boxed{\class{dl_d_d}{\class{g}{R_{n-m}}}}\, W_k x_n\qquad \underbrace{\class{dl_d_d}{R_m^\top} \class{dl_d_d}{R_n} = R_{n-m}}_{\text{rotations are orthogonal; angles subtract}}`), 3, 140]],
    z: 26, top: 90, fig, cues: [cue('Implementation', 'It is block-diagonal in 2×2 blocks, so cos·sin are multiplied elementwise into even·odd coordinates without a matmul')],
    nar: [['p', 'Adding position to the token representation as in sinusoidal mixes absolute m, n terms into the logit (earlier slide), and relative methods add a term to every pair of the attention matrix, which is hard to combine with linear attention'],
      ['i', 'Rotating q and k by their positions leaves only ' + tex(String.raw`R_{n-m}`) + ' in the dot product, because rotations are orthogonal: <b class="g">absolute positions go in, but the interaction is relative distance</b>']],
    foot: foot(paper('RoFormer: Enhanced Transformer with Rotary Position Embedding', 2021, '2104.09864') + '. ' + tex(String.raw`R_m = \mathrm{diag}\big(\rho(m\theta_0), \dots, \rho(m\theta_{d/2-1})\big)`) + ', ' + tex(String.raw`\rho`) + ': 2×2 rotation. The right side is a ' + tex(String.raw`d = 8,\ b = 10^4`) + ' example.') });
}
{
  const pane = (cx, m, n) => { const R = 150, aq = deg(m), ak = deg(n);
    return circ(cx, 200, R) + vec(cx, 200, R, ak, SUB) + vec(cx, 200, R, aq, NEW) + arc(cx, 200, 62, ak, aq, 'var(--ink)', 4)
      + T(cx, 420, '(m, n) = (' + m + ', ' + n + ')', { z: 22, b: 800 }) + T(cx, 452, 'q rotated ' + aq.toFixed(1) + '°, k rotated ' + ak.toFixed(1) + '°', { z: 18, b: 600, c: 'mute' }); };
  const s = pane(220, 2, 0) + pane(740, 5, 3) + T(480, 200, 'Angle between', { z: 20, b: 800 }) + T(480, 230, 'both 114.6°', { z: 20, b: 800, c: 'g' })
    + B(0, 490, 24, 20, NEW, NEW, 4) + T(34, 507, 'q (position m)', { a: 'start', z: 18, b: 600 }) + B(200, 490, 24, 20, SUB, SUB, 4) + T(234, 507, 'k (position n)', { a: 'start', z: 18, b: 600 });
  slides.push({ part: 'p3', sub: 'RoPE: rotation geometry', short: 'RoPE figure',
    title: 'Position pairs (2, 0) and (5, 3) rotate by different amounts,\nbut **the angle between is equal, so the score is equal**',
    cues: [],
    foot: foot('Plane 0 (' + tex(String.raw`\theta_0 = 1`) + ' rad), example where q and k point the same way before rotation. Angle between ' + tex(String.raw`(m - n)\theta_0 = 2`) + ' rad = 114.6°. 286.5° = 5 rad.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'In plane 0, if q turns by ' + tex(String.raw`m\theta_0`) + ' and k by ' + tex(String.raw`n\theta_0`) + ', what is the angle between?' }, sv(360, 70, 960, 520, s)) });
}
{
  const W = 1100, x0 = 78, pw = W - x0 - 10, bw = pw / NP;
  const s = fbars(W, 470, (i) => lam(i) > LT ? [lam(i), SUB] : null)
    + T(x0 + 10, 34, 'i = 0–45: many turns within 4K → tell near distances apart', { a: 'start', z: 17, b: 800 })
    + T(x0 + pw, 34, 'i = 46–63: under one turn', { a: 'end', z: 17, b: 800, c: 'amber' }) + L(x0 + 46 * bw, 44, x0 + 46 * bw, 400, 'stroke:var(--amber);stroke-width:1.5;stroke-dasharray:4 4');
  evid({ part: 'p3', sub: 'RoPE: evidence and limits', short: 'RoPE wavelengths',
    title: 'WMT14 BLEU went 27.3 → 27.5, but 18 of the 64 planes\n**never complete one turn within the 4K training length**',
    head: 'Wavelength of each plane in the example (' + tex(String.raw`d_h = 128,\ b = 10^4`) + ')?', fig: sv(30, 86, W, 470, s),
    nar: [['e', 'Controlled comparison: WMT14 EN-DE, Transformer-base, only the position method changed: BLEU 27.3 → <b class="g">27.5</b>. In BERT pretraining the MLM loss converges faster (Fig. 3, no numbers)'],
      ['l', 'The paper says it cannot explain why it converges faster and does better on long text. Planes with wavelength longer than L act like absolute position and enter unseen angles past L (YaRN §3.2) → length extension']],
    foot: foot(tex(String.raw`\lambda_i = 2\pi \cdot 10^{4 \cdot 2i/128}`) + ': ' + tex(String.raw`\lambda_0 = 6.3`) + ', ' + tex(String.raw`\lambda_{63} = 54{,}410`) + '. ' + tex(String.raw`\lambda_i > 4096`) + ' for ' + tex(String.raw`i \ge 46`) + ' (18 planes). RoFormer Table 1.') });
}

/* ---------- PART 4 길이 확장 ---------- */
mapSlide(MAPCFG, 'p4', 4, 'The length-extension branch kept the rotation\nand changed **only plane frequencies and temperature**', 'Long map');
{
  const a63 = deg(LT * th(63));
  const fig = sv(1120, 96, 500, 470, circ(180, 200, 160) + arc(180, 200, 160, a63, deg(LX * th(63)), SUB, 8, true) + arc(180, 200, 160, 0, a63, NEW, 12)
    + vec(180, 200, 160, a63, NEW) + T(356, 124, 'PI: 32K → 27.1°', { a: 'start', z: 18, b: 800, c: 'g' })
    + T(180, 410, 'Plane 63', { z: 19, b: 800 }) + T(180, 440, 'dashed: 32K without PI → 216.8°', { z: 17, b: 600, c: 'amber' }));
  drv({ part: 'p4', sub: 'PI: derivation', short: 'PI derivation', steps: 3,
    title: 'RoPE extrapolated past training length blows up scores,\nso **positions are divided by s = 8 to keep angles in range**',
    head: 'How to feed a 32K input to RoPE trained at 4K?',
    rows: [[tex(String.raw`\text{angle } m\,\theta_i,\qquad m \in [0, L'),\ L' = 32\text{K}`), 0, 100],
      [tex(String.raw`\class{g}{\frac{m}{s}}\,\theta_i,\qquad s = \frac{L'}{L} = 8`), 1, 110],
      [tex(String.raw`\text{plane 63:}\ \ \frac{32768}{8}\,\theta_{63} = 0.473\ \text{rad} = 27.1^\circ\ \ (\text{within training range})`), 2, 100],
      [tex(String.raw`\text{plane 0:}\ \ \underbrace{\theta_0 / s = 0.125\ \text{rad}}_{\text{neighbor angle gap shrinks to 1/8}}\ \ (\text{originally } 1\ \text{rad})`), 3, 130]],
    z: 26, top: 86, fig, cues: [],
    nar: [['p', 'Positions past the training length make RoPE attention scores blow up; LLaMA 7B exceeds PPL 10³ past 2048. Direct fine-tuning to 8192 still gives an effective context of 2560 after 10,000 steps'],
      ['i', 'Instead of extrapolating out of range, compress positions into the training range and <b class="g">interpolate</b>: the interpolation error bound is about 600× smaller than extrapolation (LLaMA 7B setting)']],
    foot: foot(paper('Extending Context Window of Large Language Models via Position Interpolation', 2023, '2306.15595') + '. Angles use the example configuration.') });
}
{
  const s = fbars(1180, 470, (i) => [lam(i) * SC, NEW], { lx: 1 });
  slides.push({ part: 'p4', sub: 'PI: wavelength change', short: 'PI figure',
    title: 'PI stretches the wavelengths of all 64 planes 8×\nand **loses even the resolution of high-frequency planes**',
    cues: [],
    foot: foot(tex(String.raw`\lambda_i' = s\,\lambda_i = 8\lambda_i`) + '. Plane 0: 6.3 → 50.3, plane 63: 54K → 435K.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'Wavelength per plane after PI? (green bar: new wavelength, tick: original)' }, sv(240, 86, 1180, 470, s)) });
}
{
  const PX = (v) => (v - 6.5) / 1.3 * 560;
  const grp = (y, lab, ft, pi) => T(0, y + 34, lab, { a: 'start', z: 18, b: 800 })
    + hbar(240, y, 560, 30, PX(ft), 560, 'var(--mute)', 'direct FT', '' + ft.toFixed(2)) + hbar(240, y + 36, 560, 30, PX(pi), 560, NEW, 'PI', '' + pi.toFixed(2));
  const g = GH(0, 22, 'PG19 PPL (bars start at 6.5, lower is better)') + grp(44, '2K', 7.21, 7.13) + grp(130, '4K', 7.34, 6.96) + grp(216, '8K', 7.69, 6.95)
    + L(0, 318, 1100, 318, 'stroke:var(--line);stroke-width:2') + GH(0, 358, 'passkey effective context (tokens)')
    + hbar(240, 378, 560, 36, 2560, 8192, 'var(--mute)', 'direct FT 10,000 steps', '2560') + hbar(240, 424, 560, 36, 8192, 8192, NEW, 'PI 200 steps', '8192');
  evid({ part: 'p4', sub: 'PI: evidence and limits', short: 'PI evidence',
    title: 'PI with 1,000 steps beats 10,000 steps of direct fine-tuning:\n**lower 8K perplexity, and effective context reaches 8192**',
    head: 'Extending LLaMA 7B to 8192: direct fine-tuning vs PI?', fig: sv(40, 84, 1100, 480, g),
    nar: [['e', 'Controlled comparison (LLaMA 7B, target 8192, fine-tuned on Pile): direct fine-tuning (10,000 steps) PG19 PPL 7.21 / 7.34 / 7.69 (2K / 4K / 8K) vs PI (1,000 steps) 7.13 / 6.96 / <b class="g">6.95</b>. Passkey effective context: 2560 for direct fine-tuning, 8192 for PI after only 200 steps'],
      ['l', 'Stretching every plane by the same s loses high-frequency components, and PI-style fine-tuning degrades from around s ≈ 8 (YaRN §3.1)']],
    foot: foot(paper('Position Interpolation', 2023, '2306.15595') + '. Table 1 (PG19), Table 4 (effective context).') });
}
{
  const fig = sv(1120, 90, 470, 470, fbars(470, 400, (i) => [lam(i) * Math.pow(SC, 2 * i / (D - 2)), NEW], { lx: 1 }));
  drv({ part: 'p4', sub: 'NTK-aware · Dynamic NTK', short: 'NTK derivation', steps: 3,
    title: 'PI stretched high frequencies too and stalled at s ≈ 8, so\n**the base grew to 83K, stretching only low frequencies**',
    head: 'What if the base b changes instead of dividing positions?',
    rows: [[tex(String.raw`\theta_i = b^{-2i/d},\qquad b = 10^4`), 0, 100],
      [tex(String.raw`\theta_i' = \class{g}{b'}^{-2i/d},\qquad b' = b\, s^{d/(d-2)} = 82{,}685`), 1, 100],
      [tex(String.raw`\frac{\lambda_i'}{\lambda_i} = s^{2i/(d-2)}:\ \ \underbrace{i = 0 \to 1}_{\text{high freq. kept}},\ \ \underbrace{i = 63 \to 8}_{\text{low freq. as in PI}}`), 2, 130],
      [tex(String.raw`\text{Dynamic NTK:}\ \ s = \class{am}{\max(1,\ l'/L)}\ \ (l':\ \text{current length})`), 3, 110]],
    z: 26, top: 86, nw: 640, fig, fk: .55, nlw: 640, cues: [],
    nar: [['p', 'PI stretches every plane by the same ratio, erasing high-frequency components; damage grows with the scale, so it stalls at s ≈ 8'],
      ['i', 'Stretching high frequencies less and low frequencies more extends length while keeping near order, and <b class="g">changing the base</b> does this in one step'],
      ['e', 'Evidence in the original post is unverified. YaRN’s reproduction (LLaMA 7B, s = 16): without fine-tuning, 16K PPL 6.85 beats PI (over 10²), but after 400 fine-tuning steps 32K gives 8.49, worse than PI (3.57)'],
      ['l', 'The best base must be found by trial, and some planes extrapolate out of range, so s must be set above the target']],
    foot: foot('NTK-aware: bloc97, 2023, ' + ref('Reddit r/LocalLLaMA post', 'https://www.reddit.com/r/LocalLLaMA/comments/14lz7j5/ntkaware_scaled_rope_allows_llama_models_to_have/') + ' · Dynamic NTK: emozilla, 2023, Reddit post. Formulas from ' + paper('YaRN', 2023, '2309.00071') + ' Appendix A.2, numbers from Table 5. ' + tex(String.raw`b' = 10^4 \cdot 8^{128/126}`) + '.') });
}
{
  const fig = sv(1130, 90, 500, 470, (() => { const X = (r) => 40 + (Math.log10(r) + 1.3) / 4.3 * 420, Yg = (g) => 320 - g * 260;
    let s = L(40, 320, 460, 320, 'stroke:var(--mute);stroke-width:1.5') + L(40, 40, 40, 320, 'stroke:var(--mute);stroke-width:1.5')
      + poly([[X(.05), Yg(0)], [X(1), Yg(0)], ...[2, 4, 8, 16, 32].map((r) => [X(r), Yg((r - 1) / 31)]), [X(1000), Yg(1)]], NEW, 4)
      + [[1, 'α = 1'], [32, 'β = 32']].map((p) => L(X(p[0]), 40, X(p[0]), 320, 'stroke:var(--ink);stroke-width:1.5;stroke-dasharray:5 4') + T(X(p[0]), 350, p[1], { z: 17, b: 700 })).join('')
      + T(14, Yg(0) + 6, '0', { z: 16, b: 600, c: 'mute' }) + T(14, Yg(1) + 6, '1', { z: 16, b: 600, c: 'mute' }) + T(250, 22, 'γ(r): share of the original θ kept', { z: 17, b: 800 })
      + T(X(.2), 300, 'interpolate', { z: 18, b: 800, c: 'g' }) + T(X(200), Yg(1) + 30, 'extrapolate (as is)', { z: 18, b: 800, c: 'g' }) + ML(250, 390, [tex(String.raw`r(i) = L/\lambda_i`), ' (log axis)'], { z: 16, b: 700, c: 'mute' });
    return s; })());
  drv({ part: 'p4', sub: 'YaRN: derivation', short: 'YaRN derivation', steps: 3,
    title: 'PI lost high frequencies and NTK lost range, so YaRN\n**mixes planes by their turn count r(i) and adds a temperature**',
    head: 'Which planes stay as they are, and which are stretched?',
    rows: [[tex(String.raw`r(i) = \frac{L}{\lambda_i}\qquad(\text{turns within 4K})`), 0, 110],
      [tex(String.raw`\gamma(r) = \begin{cases} 0 & r < \alpha \\ \frac{r - \alpha}{\beta - \alpha} & \alpha \le r \le \beta \\ 1 & r > \beta \end{cases}`), 1, 140],
      [tex(String.raw`h(\theta_i) = \big(1 - \gamma\big)\,\class{g}{\frac{\theta_i}{s}} + \gamma\,\theta_i`), 2, 100],
      [tex(String.raw`\mathrm{softmax}\!\Big(\frac{\class{dl_1_|D|}{q^\top} \class{dl_|D|_1}{k}}{\class{am}{t}\sqrt{|D|}}\Big),\ \ \sqrt{1/t} = 0.1 \ln s + 1 = 1.208`), 3, 120]],
    z: 25, top: 80, fig, cues: [cue('Implementation', 'The temperature multiplies √(1/t) into the q, k rotation table, so the attention kernel is unchanged')],
    nar: [['p', 'PI loses high frequencies and stalls at s ≈ 8; NTK-aware needs the best base found by trial and extrapolates some planes out of range'],
      ['i', 'RoPE does not carry only relative position. Planes with wavelength longer than L carry absolute position, so <b class="g">interpolate them and keep short ones unchanged</b>. A temperature t on the logit lowers PPL evenly regardless of data and position']],
    foot: foot(paper('YaRN: Efficient Context Window Extension of Large Language Models', 2023, '2309.00071') + '. Recommended for the LLaMA family: ' + tex(String.raw`\alpha = 1,\ \beta = 32`) + '. ' + tex(String.raw`s = 8`) + ': ' + tex(String.raw`0.1 \ln 8 + 1 = 1.208`) + ', logit scale ' + tex(String.raw`1/t = 1.459`) + '.') });
}
{
  const X = (i) => 110 + i / 63 * 1060, Yf = (f) => 400 - (f - 1) / 7 * 360;
  const gm = (i) => { const r = LT / lam(i); return r < 1 ? 0 : r > 32 ? 1 : (r - 1) / 31; };
  const S = [['PI', (i) => SC, 'var(--mute)', true], ['NTK-aware', (i) => Math.pow(SC, 2 * i / (D - 2)), SUB], ['YaRN', (i) => 1 / ((1 - gm(i)) / SC + gm(i)), NEW]];
  let s = [1, 2, 4, 6, 8].map((f) => L(110, Yf(f), 1170, Yf(f), 'stroke:var(--line);stroke-width:1') + T(96, Yf(f) + 6, f + '×', { a: 'end', z: 16, b: 600, c: 'mute' })).join('');
  s += '<rect x="' + X(20.5) + '" y="40" width="' + (X(45.5) - X(20.5)) + '" height="360" style="fill:var(--gs)"/>' + T((X(20.5) + X(45.5)) / 2, 30, 'ramp: i = 21~45', { z: 18, b: 800, c: 'g' });
  S.forEach((sr) => { s += poly([...Array(64).keys()].map((i) => [X(i), Yf(sr[1](i))]), sr[2], sr[0] === 'YaRN' ? 5 : 3.5, sr[3]); });
  s += S.map((sr, k) => '<rect x="' + (110 + k * 230) + '" y="470" width="36" height="6" style="fill:' + sr[2] + '"/>' + T(156 + k * 230, 480, sr[0], { a: 'start', z: 19, b: 700 })).join('')
    + T(110, 430, 'i = 0 (high freq.)', { a: 'start', z: 16, b: 600, c: 'mute' }) + T(1170, 430, 'i = 63 (low freq.)', { a: 'end', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p4', sub: 'PI · NTK · YaRN comparison', short: 'YaRN figure',
    title: 'YaRN keeps planes 0–20, stretches 46–63 by 8×,\nand **ramps only the planes in between**',
    cues: [],
    foot: foot('Vertical axis: wavelength scale per plane ' + tex(String.raw`\lambda_i'/\lambda_i`) + '. YaRN ' + tex(String.raw`= 1 / \big((1-\gamma)/s + \gamma\big)`) + ', NTK ' + tex(String.raw`= s^{2i/(d-2)}`) + ', computed with the example configuration ' + tex(String.raw`s = 8,\ L = 4096`) + '. ' + tex(String.raw`r(20) = 36.7,\ r(46) = 0.87`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'By how much is each plane’s wavelength stretched?' }, sv(230, 70, 1220, 500, s)) });
}
{
  /* 원리 장: 예시 구성(s = 8)의 평면별 파장. YaRN 배율은 YaRN 그림 장과 같은 γ(r)로 계산 */
  const gm = (i) => { const r = LT / lam(i); return r < 1 ? 0 : r > 32 ? 1 : (r - 1) / 31; };
  const fy = (i) => { const f = 1 / ((1 - gm(i)) / SC + gm(i)); return f < 1.01 ? null : [lam(i) * f, NEW]; };
  principle({ part: 'p4', sub: 'YaRN: PI compared', short: 'YaRN compare', labs: ['Before', 'After', 'Unchanged'],
    title: 'Stretching only low-frequency planes, unlike PI,\n**cuts 32K PPL from 3.57 to 2.77 at the same 400 steps**', metric: '32K PPL (lower is better)',
    B: { h: 'PI: every plane’s wavelength × s', fig: fbars(800, 340, (i) => [lam(i) * SC, i <= 20 ? SUB : 'var(--mute)'], { lx: 1 })
      + T(24, 378, 'High-frequency planes × 8 too: neighbors blur', { a: 'start', z: 21, b: 800, c: 'amber' }), v: 3.57, t: '3.57' },
    A: { h: 'YaRN: per-plane mix plus temperature t', fig: fbars(800, 340, fy, { lx: 1 })
      + T(24, 378, 'Planes 0–20 kept, 21–45 ramp, only 46–63 × 8', { a: 'start', z: 21, b: 800, c: 'g' }), v: 2.77, t: '2.77' },
    keep: 'Same LLaMA 7B, s = 16 (2K → 32K), 400 fine-tuning steps and Proof-pile eval; only per-plane factors and temperature changed',
    foot: foot('<span style="word-break:keep-all">' + paper('YaRN', 2023, '2309.00071') + ' Table 5. Figure uses the example setup (' + tex(String.raw`d_h = 128,\ b = 10^4,\ s = 8`) + '); the experiment uses ' + tex(String.raw`s = 16`) + '. Ticks mark the original wavelength. Bars: same table, 32K PPL after 400 steps. Bars start at 0. Same table: NTK-aware 8.49, NTK-by-parts 2.81.</span>') });
}
{
  const g = GH(0, 22, '32K PPL after 400 fine-tuning steps (lower is better)')
    + hbar(260, 40, 600, 38, 3.57, 9, 'var(--mute)', 'PI', '3.57') + hbar(260, 86, 600, 38, 8.49, 9, SUB, 'NTK-aware', '8.49')
    + hbar(260, 132, 600, 38, 2.81, 9, 'var(--mute)', 'NTK-by-parts', '2.81') + hbar(260, 178, 600, 38, 2.77, 9, NEW, 'YaRN', '2.77')
    + L(0, 252, 1100, 252, 'stroke:var(--line);stroke-width:2') + GH(0, 292, '32K PPL without fine-tuning')
    + hbar(260, 312, 600, 38, 9, 9, 'var(--mute)', 'PI', 'over 10² (bar clipped)') + hbar(260, 358, 600, 38, 3.45, 9, NEW, 'YaRN', '3.45')
    + T(0, 446, 'Llama 2 7B 4K → 8K: YaRN 400 steps 3.35, PI 1,000 steps 3.34 (8K PPL)', { a: 'start', z: 17, b: 600, c: 'mute' });
  evid({ part: 'p4', sub: 'YaRN: evidence and limits', short: 'YaRN evidence',
    title: 'With the same 400 fine-tuning steps, 32K perplexity is\n**PI 3.57, NTK 8.49, YaRN 2.77**',
    head: 'What if LLaMA 7B is extended by s = 16 (2K → 32K)?', fig: sv(40, 84, 1100, 470, g),
    nar: [['e', 'Controlled comparison (LLaMA 7B, s = 16, same 400 steps, Proof-pile sliding-window PPL): at 32K PI 3.57, NTK-aware 8.49, NTK-by-parts 2.81, YaRN <b class="g">2.77</b>. Without fine-tuning YaRN 3.45, PI over 10². For Llama 2 7B 4K → 8K, YaRN with 400 steps matches the PPL of PI with 1,000 steps'],
      ['l', 'α, β and the temperature formula were fitted on LLaMA·Llama 2, and the long-context evaluation is only perplexity and passkey. Rope to NoPE finds that models with RoPE extensions such as PI·YaRN still degrade at long lengths']],
    foot: foot(paper('YaRN', 2023, '2309.00071') + '. Table 5(LLaMA 7B), Table 6(Llama 2 7B).') });
}
{
  const fig = sv(1120, 90, 470, 470, fbars(470, 400, (i) => [lam(i, 5e5), NEW], { lx: 1 }));
  drv({ part: 'p4', sub: 'ABF: derivation', short: 'ABF derivation', steps: 2,
    title: 'Blaming RoPE’s decay for missing what lies beyond 4–6K,\n**ABF raises the base 10K → 500K in continued pretraining**',
    head: 'If RoPE’s long-range decay is the cause, what if the base grows?',
    rows: [[tex(String.raw`\theta_i = (10^4)^{-2i/d}`), 0, 100],
      [tex(String.raw`\theta_i = (\class{g}{5 \times 10^5})^{-2i/d}\ \ +\ \ \text{continued pretraining on long-context data}`), 1, 110],
      [tex(String.raw`\lambda_{63}:\ 54{,}410 \to 2{,}559{,}196\ \ (\times 47)\qquad \lambda_0 = 6.3\ \ (\text{unchanged})`), 2, 110]],
    z: 26, top: 86, fig, cues: [],
    nar: [['p', 'Even with long-context continued pretraining on the unchanged Llama 2 architecture, the model cannot attend beyond 4,000–6,000 tokens (first-sentence-retrieval). The paper attributes this to RoPE strongly decaying the score of far tokens'],
      ['i', 'A larger base shrinks the rotation angle of each plane, so <b class="g">long-range decay shrinks</b> (Fig. 4, with all-ones q, k). The NTK-aware post and Code Llama proposed the same idea at the same time']],
    foot: foot(paper('Effective Long-Context Scaling of Foundation Models', 2023, '2309.16039') + '. Continued pretraining starting from Llama 2. ' + tex(String.raw`\lambda_{63} = 2\pi (5 \times 10^5)^{126/128}`) + ', ratio ' + tex(String.raw`50^{126/128} = 47`) + '.') });
}
{
  const PX = (v) => (v - 6.2) / .4 * 600;
  const g = GH(0, 22, '32K validation PPL, Books (bars start at 6.2, lower is better)')
    + hbar(260, 40, 600, 42, PX(6.548), 600, 'var(--mute)', 'RoPE', '6.548') + hbar(260, 92, 600, 42, PX(6.341), 600, 'var(--mute)', 'PI', '6.341')
    + hbar(260, 144, 600, 42, PX(6.323), 600, NEW, 'ABF', '6.323') + hbar(260, 196, 600, 42, PX(6.331), 600, 'var(--mute)', 'xPos ABF', '6.331')
    + L(0, 276, 1100, 276, 'stroke:var(--line);stroke-width:2') + GH(0, 316, 'first-sentence-retrieval (Fig. 5b, numbers only in the figure)')
    + T(0, 356, 'Only ABF holds up to 32,768', { a: 'start', z: 20, b: 800, c: 'g' }) + T(0, 392, 'RoPE · PI · xPos ABF drop earlier', { a: 'start', z: 18, b: 600, c: 'mute' });
  evid({ part: 'p4', sub: 'ABF: evidence and limits', short: 'ABF evidence',
    title: 'In the same 80B-token continued pretraining, 32K PPL\ngoes **RoPE 6.548 → ABF 6.323, just 0.02 from PI**',
    head: 'Llama 2 7B, 80B tokens of continued pretraining at 32,768?', fig: sv(40, 84, 1100, 420, g),
    nar: [['e', 'Controlled comparison (Llama 2 7B, 80B tokens of continued pretraining at 32,768): 32K PPL (Books / CC / Wikipedia) RoPE 6.548 / 6.816 / 3.802, PI 6.341 / 6.786 / 3.775, ABF <b class="g">6.323 / 6.780 / 3.771</b>. On first-sentence-retrieval only ABF holds up to 32,768'],
      ['l', 'The motivating decay comes from a calculation with all-ones q, k (Fig. 4), which p-RoPE in the next part refutes as a belief. Limitations (§6) lists no positional-encoding limits']],
    foot: foot(paper('Effective Long-Context Scaling of Foundation Models', 2023, '2309.16039') + '. Table 5, Fig. 5b. Gap to PI: ' + tex(String.raw`6.341 - 6.323 = 0.018`) + '.') });
}

/* ---------- PART 5 RoPE 변형 ---------- */
mapSlide(MAPCFG, 'p5', 5, 'RoPE variants rotate only some planes or dims,\nand **V4 also un-rotates the output**', 'Variant map');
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
    + [1, 10, 100, 1000, 4096].map((r) => T(X(r), Y(-.3) + 28, '' + r, { z: 15, b: 600, c: 'mute' })).join('') + T(570, Y(-.3) + 54, 'relative distance r (log axis)', { z: 16, b: 700, c: 'mute' });
  g += poly(RS.map((r) => [X(r), Y(cosr(pairs[0][0], pairs[0][1], r))]), 'var(--soft2)', 2.5)
    + poly(RS.map((r) => [X(r), Y(cosr(ones, ones, r))]), SUB, 4.5)
    + poly(RS.map((r) => [X(r), Y(pairs.reduce((a, p) => a + cosr(p[0], p[1], r), 0) / pairs.length)]), NEW, 4.5);
  g += T(X(40), Y(.95), 'q = k = all-ones: shrinks with distance', { a: 'start', z: 17, b: 800, c: 'amber' })
    + T(X(1) + 6, Y(-.3) - 8, 'green: mean of 256 Gaussian pairs, 0 at every distance', { a: 'start', z: 17, b: 800, c: 'g' }) + T(X(4096), Y(-.3) - 8, 'gray: one Gaussian pair', { a: 'end', z: 15, b: 700, c: 'mute' });
  evid({ part: 'p5', sub: 'p-RoPE: belief and counterexample', short: 'p-RoPE belief',
    title: 'Belief: RoPE helps by decaying attention with distance\n→ Paper: **with Gaussian q, k there is no decay**',
    head: 'Does ' + tex(String.raw`q^\top R_r k`) + ' shrink as distance r grows?', fig: sv(40, 84, 1100, 470, g),
    nar: [['p', 'Belief: RoPE is useful because it decays token dependency as relative distance grows (RoFormer’s argument, used by ABF to justify base 500K). This decay comes from a calculation with constant q, k such as all-ones. For Gaussian q, k the expectation is 0 at every distance (Prop. 3.2)'],
      ['i', 'Gemma 7B builds positional heads from high-frequency planes and uses large-norm low-frequency planes as semantic channels. Rotation accumulates on those channels over long contexts, making them unreliable, so <b class="g">turning off rotation at the lowest frequencies</b> makes the semantic channels robust']],
    foot: foot(paper('Round and Round We Go! What makes Rotary Positional Encodings useful?', 2024, '2410.06205') + '. The figure is ' + tex(String.raw`q^\top R_r k / (\|q\|\|k\|)`) + ' computed here with the example configuration: all-ones gives ' + tex(String.raw`\frac{1}{64}\sum_i \cos r\theta_i`) + '; Gaussian is the mean of 256 pairs ' + tex(String.raw`q, k \sim \mathcal{N}(0, I)`) + ' and one pair. Source of the belief (Abstract): "A common belief is that RoPE is useful because it helps to decay token dependency as relative distance increases".') });
}
{
  const fig = sv(1100, 90, 540, 470, fbars(540, 400, (i) => i >= 48 ? 'off' : null) + T(78 + (540 - 88) * 56 / 64, 4, 'no rotation', { z: 18, b: 800, c: 'mute' }));
  drv({ part: 'p5', sub: 'p-RoPE: derivation', short: 'p-RoPE derivation', steps: 3,
    title: 'Low-frequency planes are semantic channels, so p-RoPE\n**turns off rotation on the lowest-frequency planes**',
    head: 'What if θ of the low-frequency planes in RoPE is set to 0?',
    rows: [[tex(String.raw`\theta_i = b^{-2i/d}\qquad(i = 0, \dots, d/2 - 1)`), 0, 100],
      [tex(String.raw`\theta_i = \begin{cases} b^{-2i/d} & i < p\,d/2 \\ \class{g}{0} & i \ge p\,d/2 \end{cases}`), 1, 120],
      [tex(String.raw`p = 1:\ \text{RoPE},\qquad p = 0:\ \text{NoPE}`), 2, 90],
      [tex(String.raw`p = 0.75,\ d = 128:\ \ \underbrace{i = 48 \sim 63}_{\text{16 planes: no rotation}}`), 3, 130]],
    z: 26, top: 84, lw: 980, fig, cues: [],
    foot: foot(paper('Round and Round We Go!', 2024, '2410.06205') + '. ' + tex(String.raw`p`) + ': fraction of planes that keep rotation.') });
}
{
  const R = [['NoPE', 4.8594], ['RoPE θ = 10K', 4.4627], ['RoPE θ = 500K', 4.4485], ['0.75-RoPE reversed', 4.4592], ['0.25-RoPE', 4.5302], ['0.75-RoPE', 4.4414]];
  const x0 = 270, bw = 640, v0 = 4.3, v1 = 4.9, X = (v) => x0 + (v - v0) / (v1 - v0) * bw;
  let s = [4.3, 4.5, 4.7, 4.9].map((v) => L(X(v), 0, X(v), 420, 'stroke:var(--line);stroke-width:1') + T(X(v), 446, v.toFixed(1), { z: 16, b: 600, c: 'mute' })).join('');
  R.forEach((r, i) => { const y = 10 + i * 68, best = i === 5; s += T(0, y + 30, r[0], { a: 'start', z: 19, b: 800, c: best ? 'g' : 'ink' })
    + '<rect x="' + x0 + '" y="' + y + '" width="' + (X(r[1]) - x0).toFixed(1) + '" height="42" rx="5" style="fill:' + (best ? NEW : i === 0 ? SUB : 'var(--soft2)') + '"/>'
    + T(X(r[1]) + 12, y + 30, r[1].toFixed(4), { a: 'start', z: 19, b: best ? 800 : 600, c: best ? 'g' : 'ink' }); });
  s += T(x0 + bw / 2, 476, 'Wiki validation perplexity (lower is better, axis starts at 4.3)', { z: 17, b: 700, c: 'mute' });
  evid({ part: 'p5', sub: 'p-RoPE: evidence and limits', short: 'p-RoPE results',
    title: '0.75-RoPE, with the lowest 25% of frequencies off, had lower\nperplexity than **θ = 500K and than turning off the highest**',
    head: 'Gemma 2B trained at 8K from scratch: which planes to turn off?', fig: sv(60, 86, 1100, 480, s),
    nar: [['e', 'Controlled comparison (Gemma 2B trained from scratch with 8K context, 10,000 steps, batch 512, θ = 10K): Wiki PPL 0.75-RoPE <b class="g">4.4414</b>, RoPE 4.4627, θ = 500K 4.4485, reversed (highest frequencies off) 4.4592. On FlanV2 too 0.75-RoPE is lowest at 6.4422'],
      ['l', '8K is short; the expected long-context gain was not tested for lack of resources, and the paper says lower perplexity does not guarantee better downstream results (Appendix B.5)']],
    foot: foot('The paper (arXiv:2410.06205) Table 2.') });
}
drv({ part: 'p5', sub: 'DeepSeek-V4 partial RoPE: derivation', short: 'V4 derivation', steps: 3,
  title: 'A KV entry doubling as value leaks absolute position\nto the output, so **output RoPE dims rotate back by −t**',
  head: 'If one KV entry is both key and value, where does position leak?',
  rows: [[tex(String.raw`o_t = \sum_{s \le t} a_{ts}\, v_s,\qquad a_{ts} \propto \exp\!\big(q_t^\top R_{s-t}\, k_s\big)\qquad(\text{no position in value})`), 0, 100],
    [tex(String.raw`k_s = v_s = c_s = \big[\,c_s^{\text{nope}};\ \class{dl_64_64}{\class{am}{R_s}}\, \class{dl_64_1}{c_s^{R}}\,\big]\qquad(c_s^R:\ \text{last 64 dims})`), 1, 100],
    [tex(String.raw`o_t^{R} = \sum_{s} a_{ts}\, \underbrace{\class{dl_64_64}{\class{am}{R_s}}\, \class{dl_64_1}{c_s^R}}_{\text{absolute position } s\text{ remains}}`), 2, 132],
    [tex(String.raw`\class{dl_64_64}{\class{g}{R_{-t}}}\, \class{dl_64_1}{o_t^R} = \sum_s a_{ts}\, \underbrace{\class{dl_64_64}{\class{g}{R_{s-t}}}\, \class{dl_64_1}{c_s^R}}_{\text{only distance } s - t}\qquad +\ \text{RMSNorm on }q,\ c`), 3, 130]],
  z: 26, top: 90, fig: sv(1180, 110, 460, 440, B(0, 40, 300, 60, 'var(--soft2)', 'var(--soft)', 6) + B(300, 40, 120, 60, SUB, 'var(--soft)', 6) + T(150, 78, 'other dims', { z: 19, b: 700 }) + T(360, 78, '64 RoPE', { z: 19, b: 800, c: 'amber' }) + T(210, 24, 'one KV entry (shared KV MQA)', { z: 18, b: 800 })
    + AR(120, 104, 120, 200, 'var(--mute)') + AR(330, 104, 330, 200, SUB) + B(30, 206, 180, 56, 'var(--soft2)', 'var(--card)', 6) + T(120, 242, 'used as key', { z: 19, b: 700 }) + B(240, 206, 180, 56, SUB, 'var(--card)', 6) + T(330, 242, 'value too', { z: 19, b: 700, c: 'amber' })
    + AR(330, 266, 330, 340, SUB) + B(200, 346, 260, 56, NEW, 'var(--gs)', 6) + ML(330, 382, ['on output: ', tex(String.raw`R_{-t}`)], { z: 19, b: 800, c: 'g' })), cues: [],
  nar: [['p', 'V4 replaced V3’s attention with shared-KV MQA that reads compressed KV, so one KV entry is both key and value. Applying RoPE as is puts absolute position into the core attention output'],
    ['i', 'Rotating the output’s RoPE dims back by the query position makes each KV entry’s contribution depend <b class="g">only on its distance to the query</b>']],
  foot: foot(paper('DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence', 2026, '2606.19348') + '. The paper writes ' + tex(String.raw`-i`) + ', but ' + tex(String.raw`i`) + ' is the head index, so the meaning is the query position ' + tex(String.raw`-t`) + '.') });
{
  const panel = (inv) => { const rows = [['original positions', 't = 10', 's = 3, 7', inv ? ['−7', '−3'] : ['3', '7']], ['all +100', 't = 110', 's = 103, 107', inv ? ['−7', '−3'] : ['103', '107']]];
    let s = T(0, 26, 'input', { a: 'start', z: 18, b: 700, c: 'mute' }) + T(330, 26, 'rotation angle of output RoPE dims (×θ)', { a: 'start', z: 18, b: 700, c: 'mute' });
    rows.forEach((r, i) => { const y = 56 + i * 140; s += T(0, y + 38, r[0], { a: 'start', z: 21, b: 800 }) + T(0, y + 72, r[1] + ', ' + r[2], { a: 'start', z: 18, b: 600, c: 'mute' })
      + r[3].map((v, k) => B(330 + k * 150, y + 10, 130, 66, inv ? NEW : SUB, inv ? 'var(--gs)' : 'var(--soft)', 8) + T(395 + k * 150, y + 54, v, { z: 26, b: 800, c: inv ? 'g' : 'amber' })).join(''); });
    return s + T(0, 360, inv ? 'rows match: only distance s − t remains' : 'rows differ: absolute position mixes into output', { a: 'start', z: 21, b: 800, c: inv ? 'g' : 'amber' }); };
  const ns = NS([['e', 'No controlled comparison: there is no ablation of partial RoPE, inverse rotation or q·KV RMSNorm (the paper has no ablation section). The headline is whole-model performance, so it is not evidence for this device'],
    ['l', 'The paper states no limits of this device, and says only that RMSNorm "can improve training stability". The 64 RoPE dims are stored in BF16, the rest in FP8']], [840, 840]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 136) / 380);
  slides.push({ part: 'p5', sub: 'DeepSeek-V4: evidence and limits', short: 'V4 figure',
    title: 'A +100 shift leaves inverse-rotated angles unchanged,\nbut **the paper never tests this device alone**',
    cues: [],
    foot: foot('Example: query position t and two key positions s. Without inverse rotation the angle is that of ' + tex(String.raw`R_s`) + ', with it that of ' + tex(String.raw`R_{s-t}`) + ' (in units of θ). 3 − 10 = −7, 7 − 10 = −3.'),
    body: cardS({ x: 120, y: 352, w: 830, h: ch, d: .2, head: 'Unrotated: ' + tex(String.raw`o_t^R = \sum a_{ts} R_s c_s^R`) }, svk(40, 120, 760, 380, k, panel(false)))
      + cardS({ x: 970, y: 352, w: 830, h: ch, d: .4, cls: 'gl', head: 'Rotated back: ' + tex(String.raw`R_{-t}\, o_t^R`) }, svk(40, 120, 760, 380, k, panel(true))) + ns.html });
}

/* ---------- PART 6 NoPE ---------- */
mapSlide(MAPCFG, 'p6', 6, 'The NoPE branch, in all layers or some of them,\n**removed the q·k rotation itself**', 'NoPE map');
{
  /* 원문 §4 · Fig. 1의 평균 순위 순서만 옮긴다(순위 수치는 그림에만 있어 쓰지 않음) */
  const box = (x, y, w, t, c, f) => B(x, y, w, 52, c, f, 8) + T(x + w / 2, y + 34, t, { z: 20, b: 800 });
  const colA = GH(0, 22, 'Order the belief expected') + box(0, 48, 420, 'Relative: T5 bias · ALiBi · Rotary', SUB, 'var(--soft)') + T(210, 136, '>', { z: 26, b: 800, c: 'mute' }) + box(0, 152, 420, 'Absolute: APE', 'var(--ink)', 'var(--soft)')
    + box(0, 256, 420, 'No position: not considered', 'var(--soft2)', 'none');
  const R = [['1', 'NoPE', BLUE, 'var(--bs)'], ['2', 'T5 bias (close to NoPE)', SUB, 'var(--soft)'], ['3', 'ALiBi (middle)', SUB, 'var(--soft)'], ['4', 'APE · Rotary (poor)', 'var(--ink)', 'var(--soft)']];
  const colB = GH(560, 22, 'Paper result: order by mean rank') + R.map((r, i) => T(580, 48 + i * 70 + 34, r[0], { z: 22, b: 800, c: 'mute' }) + box(610, 48 + i * 70, 470, r[1], r[2], r[3])).join('');
  const g = colA + colB + AR(430, 74, 600, 74 + 3 * 70 - 6, 'var(--mute)', 2) + T(478, 152, 'Rotary', { a: 'end', z: 16, b: 700, c: 'mute' })
    + T(0, 370, 'Rotary is considered relative, but its result is close to APE (§4)', { a: 'start', z: 17, b: 700, c: 'g' });
  evid({ part: 'p6', sub: 'NoPE: belief and counterexample', short: 'NoPE belief',
    title: 'Belief: relative encodings generalize better in length\n→ Paper: **a decoder with no encoding ranks first on average**',
    head: 'A ~107M decoder trained at length 20 on 10 tasks, tested to 40?', fig: sv(40, 90, 1100, 440, g),
    nar: [['p', 'Belief: relative PEs (Shaw·T5) generalize better in length than absolute PEs. Yet Press et al. showed Rotary can also generalize poorly, and position methods are evaluated by perplexity, which disagrees with downstream results'],
      ['i', 'In a decoder-only model, the causal mask alone lets the first layer recover absolute position (Theorem 1) and later layers implement relative position (Theorem 2), so <b class="g">explicit positional encoding is not required</b>']],
    foot: foot(paper('The Impact of Positional Encoding on Length Generalization in Transformers', 2023, '2305.19466') + '. §1, §4, Fig. 1. Source of the belief (§1): "The prevailing belief is that relative PEs ... are more effective in length generalization than APE variants".') });
}
{
  const fig = sv(1170, 100, 460, 460, (() => { let s = T(170, 14, 'uniform attention, v = 1 only in the BOS column', { z: 17, b: 800 }); const cs = 56, x0 = 30, y0 = 40;
    for (let t = 0; t < 5; t++) { for (let k = 0; k <= t; k++) s += cell(x0 + k * cs, y0 + t * cs, cs, cs, k === 0 ? .85 : .3, '1/' + (t + 1), k === 0 ? NEW : 'var(--mute)');
      s += T(x0 + 5 * cs + 24, y0 + t * cs + 36, 'o = 1/' + (t + 1), { a: 'start', z: 19, b: 800, c: 'g' }); }
    return s + T(x0, y0 - 6 + 5 * cs + 40, 'key →', { a: 'start', z: 16, b: 600, c: 'mute' }) + T(x0 - 8, y0 + 36, 't=1', { a: 'end', z: 16, b: 600, c: 'mute' }); })());
  drv({ part: 'p6', sub: 'NoPE: derivation and evidence', short: 'NoPE derivation', steps: 3,
    title: 'The causal mask reveals the prefix length t, so\n**an absolute position 1/t arises without any encoding**',
    head: 'Without positional encoding, does a decoder know nothing of order?',
    rows: [[tex(String.raw`a_{ts} = \frac{\exp(q_t^\top k_s)}{\sum_{s' \le \class{g}{t}} \exp(q_t^\top k_{s'})},\qquad s \le t\ \ (\text{causal mask})`), 0, 110],
      [tex(String.raw`q_t^\top k_s = 0\ \ \Rightarrow\ \ a_{ts} = \class{g}{1/t}\qquad(\text{uniform over the first } t)`), 1, 100],
      [tex(String.raw`v_s = \begin{cases} 1 & s = \text{BOS} \\ 0 & \text{otherwise} \end{cases}`), 2, 120],
      [tex(String.raw`o_t = \sum_s a_{ts} v_s = \underbrace{\class{g}{1/t}}_{\text{a different value per position}}`), 3, 120]],
    z: 26, top: 84, fig, cues: [],
    nar: [['e', 'Controlled comparison (~107M decoder, same hyperparameters for every PE, training length L = 20, evaluation up to 2L, 3 seeds): over 10 tasks such as copy, reverse, addition, SCAN and PCFG, NoPE ranks first on average, equal to or better than T5 bias. ALiBi is in the middle; APE and Rotary are poor'],
      ['l', 'In a follow-up 1B experiment (StarCoder, context 1024), NoPE and ALiBi generalized to about 2× length, with ALiBi more stable beyond that. After fine-tuning the PEs did not differ, and large-scale pretraining effects were not studied']],
    foot: foot(paper('The Impact of Positional Encoding on Length Generalization in Transformers', 2023, '2305.19466') + '. First-layer construction from the paper’s Theorem 1.') });
}
{
  const g = GH(0, 22, 'Needles 65K (8B · 750B tokens, after SFT, higher is better)')
    + hbar(260, 40, 600, 36, 9.82, 10, 'var(--mute)', 'RoPE', '9.82') + hbar(260, 84, 600, 36, 7.93, 10, SUB, 'QK-Norm', '7.93') + hbar(260, 128, 600, 36, 9.03, 10, BLUE, 'NoPE', '9.03')
    + L(0, 196, 1100, 196, 'stroke:var(--line);stroke-width:2') + GH(0, 236, 'RULER retrieval (8B · 5T tokens, same setup)')
    + hbar(260, 254, 600, 36, 83.0, 100, 'var(--mute)', '128K RoPE baseline', '83.0') + hbar(260, 298, 600, 36, 90.0, 100, BLUE, '128K RNoPE-SWA', '90.0')
    + hbar(260, 352, 600, 36, 57.1, 100, 'var(--mute)', '256K RoPE baseline', '57.1') + hbar(260, 396, 600, 36, 74.8, 100, BLUE, '256K RNoPE-SWA', '74.8');
  evid({ part: 'p6', sub: 'Rope to NoPE: problem · method · evidence', short: 'Rope to NoPE',
    title: 'RoPE extensions still fail at long lengths, so mixing\nRoPE 3 : NoPE 1 **raised RULER 256K from 57.1 to 74.8**',
    head: 'Same 8B, new position setup: how does long retrieval change?', fig: sv(40, 84, 960, 460, g), nw: 640, nz: 19,
    nar: [['p', 'PI·YaRN-style RoPE extensions stay limited at long lengths. NoPE is unverified at scale (NoPE §7) and reportedly weak at short lengths (paper §2.1). QK-Norm can hurt long context'],
      ['i', 'Mixing them yields an unforced split: <b class="g">RoPE layers take near information, NoPE layers far retrieval</b>'],
      ['e', 'Controlled comparison: at 8B·750B tokens, 65K needles RoPE 9.82, QK-Norm 7.93, NoPE 9.03. At 8B·5T tokens, RULER 256K 57.1 → <b class="g">74.8</b>, MMLU 57.5 → 59.5'],
      ['l', 'Why the hybrid wins is barely explained; preference training is deferred. In the hybrid, larger θ drops needles 8.04 → 6.20']],
    foot: foot(paper('Rope to Nope and Back Again: A New Hybrid Attention Strategy', 2025, '2501.18795') + '. Table 2·3·4·6. NoPE layer 1 : sliding-window RoPE layer 3 (compared with 1:1, 1:7).') });
}
{
  const C = [['Llama 4 iRoPE (candidate)', 'llln'.repeat(2), ['RoPE layers: chunked attention 8192, 3 of 4', 'NoPE layers: full context, temperature only here', '① length generalization → "infinite" context', '② interleaved NoPE (NoPE cited) + inference temp.']],
    ['Kimi Linear', 'rrrn'.repeat(2), ['KDA 3 : MLA 1, NoPE in all MLA layers', 'KDA handles position and recency', 'MLA becomes pure MQA at inference']]];
  slides.push({ part: 'p6', sub: 'Llama 4 · Kimi Linear', short: 'NoPE placement',
    title: 'Llama 4·Kimi also make global layers NoPE; in Kimi, adding\nRoPE to MLA **drops RULER 128K from 84.3 to 78.8**',
    cues: [cue('Earlier deck', 'Layer ratios and KV computation for the three setups are in the Hybrid Architecture deck')],
    foot: foot('Llama 4: ' + ref('Meta blog', 'https://ai.meta.com/blog/llama-4-multimodal-intelligence/') + '(①②) · ' + ref('HF blog "Welcome Llama 4 Maverick & Scout"', 'https://huggingface.co/blog/llama4-release') + ' (layer layout), 2025 · ' + paper('Kimi Linear', 2025, '2510.26692') + ' Table 5. Stacks are 8-layer examples (layer 1 at the bottom).'),
    body: C.map((c, i) => cardS({ x: 120 + i * 565, y: 352, w: 540, h: 588, d: .2 + i * .12, cls: i === 1 ? 'gl' : '', head: c[0] },
      sv(40, 90, 500, 250, stack(40, 20, 80, 220, c[1]) + legend(160, 70, i === 1 ? ['r', 'n'] : ['l', 'n'], 40))
      + c[2].map((t, k) => inner(40, 352 + k * 50, 470, 19, t, k >= 2 && i === 0 ? 'b5 m' : 'b5')).join(''))).join('')
      + NC(1250, 352, 550, 588, [['p', 'With RoPE, extending context needs base tuning or YaRN, and MLA is hard to turn into pure MQA at inference', 'Kimi · Where it was stuck'],
        ['i', 'KDA’s data-dependent transition matrix acts as a multiplicative positional encoding like RoPE, so <b class="g">MLA layers can drop position</b> (citing Rope to NoPE’s division of labor)', 'Kimi · Key insight'],
        ['e', 'Controlled comparison (1.4T tokens, same setup + RoPE in MLA layers): RULER 128K 78.8 vs <b class="g">84.3</b>, long-context mean 51.8 vs 54.5. With RoPE, below MLA alone (81.3)', 'Kimi · Evidence'],
        ['l', 'Assumes KDA’s decay gives an order signal; decay near 1 is unmeasured (limits statement unverified)', 'Kimi · Remaining limits']]) });
}
{
  /* 원리 장: Kimi Linear 8층 예시(KDA 3 : MLA 1, 아래가 1층) */
  const st = (rope, l1, c1, l1b, l2) => [...Array(8).keys()].map((i) => { const y = 40 + (7 - i) * 38, mla = i % 4 === 3, c = mla ? (rope ? SUB : NEW) : 'var(--soft2)';
      return B(60, y, 300, 30, c, mla ? (rope ? 'var(--soft)' : 'var(--gs)') : 'var(--card)', 5) + T(210, y + 21, mla ? (rope ? 'MLA + RoPE' : 'MLA · NoPE') : 'KDA', { z: 16, b: 800, c: mla ? (rope ? 'amber' : 'g') : 'mute' }); }).join('')
    + T(60, 360, '8-layer example, layer 1 at bottom', { a: 'start', z: 15, b: 600, c: 'mute' })
    + T(400, 60, 'KDA 3 : MLA 1', { a: 'start', z: 18, b: 700, c: 'mute' }) + T(400, 170, l1, { a: 'start', z: 21, b: 800, c: c1 }) + T(400, 206, l1b, { a: 'start', z: 18, b: 600, c: 'mute' }) + T(400, 270, l2, { a: 'start', z: 18, b: 600, c: 'mute' });
  principle({ part: 'p6', sub: 'Kimi Linear: MLA RoPE compared', short: 'Kimi compare', labs: ['Before', 'After', 'Unchanged'],
    title: 'With KDA carrying position, dropping RoPE from MLA\n**lifts RULER 128K from 78.8 to 84.3**', metric: 'RULER 128K (higher is better)',
    B: { h: 'Kimi Linear (RoPE): RoPE in MLA too', fig: st(true, 'Position from both KDA and RoPE', 'amber', 'KDA transition acts as multiplicative PE', 'longer context needs base tuning or YaRN'), v: 78.8, t: '78.8' },
    A: { h: 'Kimi Linear: NoPE in MLA layers', fig: st(false, 'MLA sees content only', 'g', 'KDA handles position and recency', 'MLA turns into pure MQA at inference'), v: 84.3, t: '84.3' },
    keep: 'Same 1.4T-token training and KDA 3 : MLA 1 layout; only RoPE in MLA layers changed',
    foot: foot('<span style="word-break:keep-all">' + paper('Kimi Linear', 2025, '2510.26692') + ' Table 5. Figure is an 8-layer example. Bars: same table, RULER 128K. Bars start at 0. Same table: long-context mean 51.8 → 54.5, MLA alone RULER 81.3.</span>') });
}

/* ---------- PART 7 수치 안정성 ---------- */
mapSlide(MAPCFG, 'p7', 7, 'The stability branch bounded not position\nbut **the q·k projection and logit size**', 'Stability map');
{
  const SG = [1, 4, 16], Z = [1, .5, 0, -.5];
  const fig = sv(1150, 90, 480, 470, (() => { let s = T(230, 14, 'logit [1, .5, 0, −.5] × σ', { z: 17, b: 800 });
    SG.forEach((g, k) => { const e = Z.map((z) => Math.exp(g * z)), S = e.reduce((a, b) => a + b, 0), p = e.map((v) => v / S), H = -p.reduce((a, q) => a + q * Math.log(q), 0), y = 40 + k * 140;
      s += T(0, y + 60, 'σ = ' + g, { a: 'start', z: 19, b: 800 }) + p.map((q, j) => '<rect x="' + (110 + j * 56) + '" y="' + (y + 100 - q * 100).toFixed(1) + '" width="44" height="' + (q * 100).toFixed(1) + '" rx="3" style="fill:' + (k === 2 ? SUB : NEW) + '"/>').join('')
        + T(360, y + 60, 'H = ' + H.toFixed(2), { a: 'start', z: 19, b: 800, c: k === 2 ? 'amber' : 'g' }); });
    return s; })());
  drv({ part: 'p7', sub: 'Attention Entropy Collapse: derivation', short: 'Entropy derivation', steps: 3,
    title: 'Normalization did not stop instability; in attention,\n**the entropy lower bound falls exponentially in σ**',
    head: 'What happens to the attention distribution as q·k weights grow?',
    rows: [[tex(String.raw`\sigma = \|W_K W_Q^\top\|_2\, \|XX^\top\|_2,\qquad \beta = \exp\!\Big(-\sigma \sqrt{\tfrac{T}{T-1}}\Big)`), 0, 110],
      [tex(String.raw`\mathrm{Ent}(A_i) \ge \log\big(1 + (T-1)\beta\big) + \frac{\sigma\sqrt{T(T-1)}\,\beta}{1 + (T-1)\beta}`), 1, 110],
      [tex(String.raw`\approx \Omega\big(T\sigma\, \class{am}{e^{-\sigma}}\big)\qquad \underbrace{\text{entropy collapse}}_{\text{seen with loss oscillation·divergence (causality unproven)}}`), 2, 120],
      [tex(String.raw`\sigma\text{Reparam:}\ \ \hat W = \class{g}{\frac{\gamma}{\sigma(W)}}\, W`), 3, 110]],
    z: 25, top: 84, fig, cues: [],
    nar: [['p', 'Transformers rely heavily on LayerNorm for stable training, yet instability appears even with heavy normalization; SpectralNorm limits capacity and loses performance, and fixes such as longer warmup are case by case'],
      ['i', 'Instability appears together with attention entropy collapse, and the entropy lower bound shrinks exponentially in the spectral norm σ of the q·k projection, so <b class="g">controlling σ</b> can prevent the collapse']],
    foot: foot(paper('Stabilizing Transformer Training by Preventing Attention Entropy Collapse', 2023, '2303.06296') + '. The paper’s Theorem 3.1. The right side is an example with 4 keys (max entropy ' + tex(String.raw`\ln 4 = 1.39`) + ').') });
}
{
  const grid = (x, y, f) => [...Array(8).keys()].map((k) => { const ok = f(k); return B(x + k * 70, y, 60, 60, ok ? NEW : SUB, ok ? 'var(--gs)' : 'var(--soft)', 6) + T(x + k * 70 + 30, y + 40, ok ? 'conv.' : 'div.', { z: 16, b: 800, c: ok ? 'g' : 'amber' }); }).join('');
  const g = GH(0, 22, 'ViT-B · ImageNet1k: 8 combinations of baseLR × batch × warmup')
    + T(0, 82, 'baseline', { a: 'start', z: 19, b: 800 }) + grid(200, 46, (k) => k === 7) + T(780, 82, '7 diverge', { a: 'start', z: 19, b: 800, c: 'amber' })
    + T(0, 162, 'σReparam', { a: 'start', z: 19, b: 800 }) + grid(200, 126, () => true) + T(780, 162, '8 converge, top-1 81.4%', { a: 'start', z: 19, b: 800, c: 'g' })
    + L(0, 228, 1100, 228, 'stroke:var(--line);stroke-width:2') + GH(0, 268, "WMT'17 En-De post-LN 50L-50L, 3 seeds")
    + hbar(260, 290, 560, 38, 0, 30, SUB, 'post-LN', 'all 3 diverge') + hbar(260, 336, 560, 38, 28.5, 30, NEW, '+ σReparam', '0 diverge, test BLEU 28.5')
    + hbar(260, 382, 560, 38, 29.2, 30, 'var(--mute)', 'DeepNorm', '0 diverge, test BLEU 29.2');
  evid({ part: 'p7', sub: 'Entropy Collapse: evidence and limits', short: 'Entropy evidence',
    title: '7 of 8 ViT hyperparameter combinations diverged,\nbut **with σReparam all 8 converge**',
    head: 'Add only σReparam to the same ViT-B · ImageNet1k and deep MT?', fig: sv(40, 84, 1100, 440, g),
    nar: [['e', 'Controlled comparison: on ImageNet1k ViT-B, of 8 baseLR · batch · warmup combinations the baseline diverges in 7, while σReparam (pre-LN removed) converges in all 8 with mean top-1 <b class="g">81.4%</b> (±0.52). WMT\'17 post-LN 50L-50L diverges on all 3 seeds, but with σReparam on none, test BLEU 28.5'],
      ['l', 'The authors say it is unclear whether entropy collapse causes training instability. σReparam is not a cure-all, and at 50L-50L its BLEU is below DeepNorm (29.2)']],
    foot: foot(paper('Stabilizing Transformer Training by Preventing Attention Entropy Collapse', 2023, '2303.06296') + '. §4.1, Table 4.') });
}
drv({ part: 'p7', sub: 'QK-Norm', short: 'QK-Norm derivation', steps: 3,
  title: 'To stop softmax saturation and logit blow-up in an 8B model,\n**q and k are normalized to cap the logit size**',
  head: 'How to bound the q·k dot product regardless of the weights?',
  rows: [[tex(String.raw`\frac{\class{dl_1_d-h}{q^\top} \class{dl_d-h_1}{k}}{\sqrt{d_h}}\qquad(\text{unbounded as }\|q\|, \|k\|\text{ grow})`), 0, 112],
    [tex(String.raw`\text{Henry et al.:}\ \ \class{g}{g}\cdot \class{dl_1_d-h}{\hat q^\top} \class{dl_d-h_1}{\hat k} \in [-g, g],\qquad \hat q = \frac{q}{\|q\|}`), 1, 112],
    [tex(String.raw`\text{ViT-22B:}\ \ \frac{\class{g}{\mathrm{LN}}(XW_Q)\, \class{g}{\mathrm{LN}}(XW_K)^\top}{\sqrt{d_h}}`), 2, 110],
    [tex(String.raw`\text{gain } 1:\ \|\mathrm{LN}(q)\| = \sqrt{d_h}\ \Rightarrow\ \underbrace{|\text{logit}| \le \sqrt{d_h}}_{|\class{dl_1_d-h}{\mathrm{LN}(q)^\top} \class{dl_d-h_1}{\mathrm{LN}(k)}| \le d_h}`), 3, 140]],
  z: 25, top: 84, nw: 640, nz: 18, cues: [],
  nar: [['p', 'Henry: the unbounded dot product saturates softmax into winner-take-all. ViT-22B: in a ~8B model logits pass 50,000 after a few thousand steps; attention goes near one-hot and diverges'],
    ['i', 'Normalizing q, k bounds the logit and reduces saturation. ViT-22B follows Gilmer et al. (2023) with LayerNorm (Henry uses ℓ2 + a learned scalar)'],
    ['e', 'On/off controlled comparisons are weak: Henry, same code, IWSLT16 de→en BLEU 19.4 → 24.33 (a heatmap example, not systematic). ViT-22B: only the 8B logit curve (Fig. 1)'],
    ['l', 'Henry leaves high-resource gains to future work. Rope to NoPE: in the same 8B, the QK-Norm model is lowest on 65K needles (7.93)']],
  foot: foot(paper('Query-Key Normalization for Transformers', 2020, '2010.04245') + ' · ' + paper('Scaling Vision Transformers to 22 Billion Parameters', 2023, '2302.05442') + '. The last line is derived here assuming gain 1·bias 0.') });
{
  const X = (x) => 80 + x / 200 * 1000, Yv = (y) => 420 - y / 60 * 380;
  const cap = (x) => 50 * Math.tanh(x / 50);
  let s = [0, 20, 40, 60].map((y) => L(80, Yv(y), 1080, Yv(y), 'stroke:var(--line);stroke-width:1') + T(66, Yv(y) + 6, '' + y, { a: 'end', z: 16, b: 600, c: 'mute' })).join('')
    + [0, 50, 100, 150, 200].map((x) => T(X(x), 450, '' + x, { z: 16, b: 600, c: 'mute' })).join('')
    + poly([[X(0), Yv(0)], [X(60), Yv(60)]], 'var(--mute)', 3, true) + poly([...Array(101).keys()].map((k) => [X(k * 2), Yv(cap(k * 2))]), NEW, 5)
    + L(80, Yv(50), 1080, Yv(50), 'stroke:var(--amber);stroke-width:2;stroke-dasharray:8 5') + T(1080, Yv(50) - 10, 'cap = 50', { a: 'end', z: 18, b: 800, c: 'amber' });
  [[20, 19.0], [50, 38.1], [100, 48.2]].forEach((p) => { s += dot(X(p[0]), Yv(p[1]), NEW) + T(X(p[0]) + 12, Yv(p[1]) + 30, p[0] + ' → ' + p[1].toFixed(1), { a: 'start', z: 19, b: 800, c: 'g' }); });
  s += T(X(66), Yv(60) + 18, 'y = x', { a: 'start', z: 17, b: 700, c: 'mute' }) + T(580, 490, 'original logit x', { z: 17, b: 700, c: 'mute' });
  evid({ part: 'p7', sub: 'Gemma 2 logit softcap', short: 'softcap figure',
    title: 'Gemma 2, giving no motive, caps logits with 50·tanh(x/50)\nand **bounds 100 to 48.2**',
    head: tex(String.raw`\text{logit} \leftarrow \text{cap}\cdot\tanh(\text{logit}/\text{cap})`) + ': how much are large values cut?', fig: svk(30, 70, 1160, 500, .86, s), nw: 640,
    nar: [['p', 'No motivation in the paper. The soft-capping paragraph only cites Bello et al. (2016) and gives no reason ("To stabilize training" belongs to the next paragraph, on RMSNorm)'],
      ['i', 'No motivation in the paper. The contrast (softcap squashes logit values after the fact; QK-Norm bounds the q and k that make them) is this deck’s summary'],
      ['e', 'No controlled comparison: the §5 ablations (distillation, GQA, depth, window, etc.) exclude softcap, and no headline concerns softcap'],
      ['l', 'No limits stated in the paper. The next generation, Gemma 3, says it replaced softcap with QK-norm (inspired by ViT-22B and others, Gemma 3 §2)']],
    foot: foot(paper('Gemma 2: Improving Open Language Models at a Practical Size', 2024, '2408.00118') + ' · Gemma 3, 2025, arXiv:2503.19786. Cap 50 in attention layers, 30 in the final layer. Points computed with ' + tex(String.raw`50\tanh(x/50)`) + '.') });
}

/* ---------- PART 8 정리 ---------- */
{
  const R = [['Method', 'Where it goes', 'q·k is a function of', 'Learned params', 'Beyond the length'],
    ['sinusoidal', 'embedding addition', 'absolute m, n', 'none', 'unseen position vectors'],
    ['Shaw', 'key · value', 'clip(j − i, k)', '2(2k+1) distance vectors', 'same vector past k'],
    ['T5 bias', 'logit bias', 'bucket(i − j)', '32 scalars per head', 'same bias past 128'],
    ['ALiBi', 'logit bias', 'i − j', 'none', 'the same line continues'],
    ['RoPE', 'q·k rotation', 'n − m', 'none', 'new angles on low-freq. planes'],
    ['PI → YaRN · ABF', 'RoPE frequency rescaling', 'n − m', 'none (fine-tuning)', 'angles kept in training range'],
    ['p-RoPE · V4', 'some q·k dims', 'n − m (V4: value too)', 'none', 'planes turned off ignore position'],
    ['NoPE', 'none', 'implicit via causal mask', 'none', 'no position value to extrapolate']];
  slides.push({ part: 'p8', sub: 'Summary', title: 'Position methods differ in where position goes and\n**what the dot product is a function of**', short: 'Summary', cues: [],
    foot: foot('Selected papers: learned APE, Transformer-XL, KERPLE · FIRE, xPos, partial rotary (GPT-NeoX), PoSE, LongRoPE, DroPE. Learned parameters count only those of the positional encoding itself.'),
    body: table(120, 350, [250, 320, 360, 330, 360], R, 60, 19, null, .2) });
}
{
  const R = [['Model', 'Positional encoding', 'Logit stabilization'],
    ['DeepSeek-V4 (2026)', 'RoPE on last 64 dims + output inverse rotation by −t', 'q · KV entry RMSNorm'],
    ['Llama 4 (2025)', 'iRoPE: chunked RoPE 3 : NoPE 1, temperature on NoPE layers', 'Scout: q·k RMSNorm in RoPE layers'],
    ['Kimi Linear (2025)', 'NoPE in all MLA layers, KDA for position', '—'],
    ['Qwen3-Next (2025)', 'partial RoPE 0.25 in global layers', '—'],
    ['Gemma 3 (2025)', 'local θ 10K, global θ 1M', 'softcap → QK-Norm'],
    ['DeepSeek-V2 (2024)', 'decoupled RoPE ' + tex(String.raw`k^R`) + ' + YaRN s = 40', '—']];
  slides.push({ part: 'p8', sub: 'Adoption in 2025–26', title: 'Frontier models keep RoPE only in some dims and layers\nand **bound the logit by normalizing q·k**', short: 'Adoption in 2026',
    cues: [cue('Meaning of —', 'The sources checked for this deck do not mention that device')],
    foot: foot('DeepSeek-V4 arXiv:2606.19348, Llama 4 ' + ref('HF blog "Welcome Llama 4 Maverick & Scout"', 'https://huggingface.co/blog/llama4-release') + ', Kimi Linear arXiv:2510.26692, Qwen3-Next official blog, Gemma 3 arXiv:2503.19786, DeepSeek-V2 arXiv:2405.04434.'),
    body: table(120, 352, [400, 800, 440], R, 76, 20, (i, j) => j === 1 && i > 0 && i < 5, .2) });
}
{
  const C = [['Normalization vs NoPE', 'Rope to NoPE reported that QK-Norm hurts long-context retrieval', 'DeepSeek-V4·Gemma 3 use normalization, so combining the two needs more controlled experiments'],
    ['Hand-picked values', 'NTK’s base and YaRN’s α · β and temperature formula were fitted by experiment on the LLaMA family', 'Nothing guarantees they are optimal for other models or lengths'],
    ['The value path', 'When a KV entry doubles as value, RoPE position leaks into the output', 'DeepSeek-V4 blocks it with inverse rotation, but effects on MLA·GQA need separate study']];
  slides.push({ part: 'p8', sub: 'Limits and the next lineage', title: 'Normalization vs NoPE, hand-picked values, the value path\nremain open, and **QK-Clip moves to the Optimizer deck**', short: 'Limits',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 420, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 24, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:236px;border-top:1.5px solid var(--line)"></div>' + inner(34, 258, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, head: 'Next' }, inner(40, 76, 1600, 23, '<b class="g">QK-Clip / MuonClip</b>, which trims logit blow-up in MLA after the fact, is covered in the Optimizer deck', 'b5')) });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

window.DECK = { parts: PARTS, slides };
