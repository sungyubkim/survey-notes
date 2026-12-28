/* Sparse Attention deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 모든 방법을 causal mask 격자(행 query t, 열 key s) 위에서 "어떤 칸을 계산하나"로 그리고, 식은 선택 집합 S_t로 통일한다.
 * 방법별 장에서 초록(g)은 바로 앞 방법 식에서 바뀐 항이고, 호박색(am)은 같은 장 안에서 초록과 구별할 두 번째 대상이다.
 * 계보도의 갈래 색은 고정 패턴 검정, 층 배치 호박색, 학습 선택 초록, indexer 파랑이다. */
const NEW = 'var(--g)', SUB = 'var(--amber)';
/* 사용자 승인 예외(2026-12-19): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

const DIMC = { '1': '#8a8a8e', 'd': '#0a84ff', 'd-k': '#0a84ff', 'k': '#ff9f0a', '2048': '#ff9f0a', "n.l'": '#ff9f0a', 't+1': '#30d158', 'N': '#30d158', 's': '#30d158', 'd-c': '#bf5af2', 'H~I': '#ff375f', 'd~I': '#40c8e0', '(s−l)/d': '#ac8e68', 'w': '#ff375f' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '고정 패턴' },
  { id: 'p3', tag: 'PART 3', name: '층 배치' },
  { id: 'p4', tag: 'PART 4', name: '학습 선택' },
  { id: 'p5', tag: 'PART 5', name: '2026 선택 단위' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];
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
const drv = (o) => { const ns = o.nar ? NS(o.nar, [840, 840]) : null, ch = ns ? ns.top - 20 - 352 : 588, top = o.top || 88;
  const sum = o.rows.reduce((a, r) => a + (r[2] || 120), 0), k = Math.min(1, (ch - top - 12) / sum), lw = o.lw || 1060; let y = top;
  const body = o.rows.map((r, i) => { const h = (r[2] || 120) * k, nx = o.rows.map((q) => q[1]).filter((b) => b > r[1]), s = Hs(r[1], inner(44, y, lw, (o.z || 30) * Math.min(1, k + .15), KT(r[0]), 'b5 nw'))
    + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8 * k, lw + 40, h - 4)) : ''); y += h; return s; }).join('');
  /* 첫 장 서사 띠가 있으면 오른쪽 그림을 카드 높이에 맞춰 오른쪽 위 기준으로 줄인다 */
  const kf = Math.min(1, (ch - 110) / (o.fh || 470)), fig = o.fig ? (kf < 1 ? '<div class="abs" style="left:0;top:0;transform:scale(' + kf.toFixed(3) + ');transform-origin:1640px 96px">' + o.fig + '</div>' : o.fig) : '';
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps, cues: o.cues, foot: o.foot,
    body: cardS({ x: 120, y: 352, w: o.w || 1680, h: ch, d: .2, cls: 'gl', head: o.head }, body + fig) + (ns ? ns.html : '') + (o.extra || '') }); };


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



/* 논문 서사 부품: 첫 장에 막힌 지점(p) · 핵심 통찰(i), 마지막 장에 근거(e) · 남은 한계(l)를 화면 본문으로 둔다.
 * 글 높이는 글자 폭 근사(textW)로 줄 수를 어림한다. NC는 세로 카드, NS는 아래 띠(ws = 칸 너비), N4는 한 장만 받는 논문의 2×2 띠.
 * NS · N4는 무대 아래(y = 940)에 붙고 top을 돌려주어 위 그림 카드의 높이를 정한다 */
const hr = (t) => '<div class="abs" style="left:30px;right:30px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
const NAR = { p: '막힌 지점', i: '핵심 통찰', e: '근거', l: '남은 한계' };
const nH = (h, w, z) => { z = z || 19; return 30 + Math.max(1, Math.ceil(textW(h.replace(/<[^>]+>/g, ''), z) * 1.06 / w)) * z * 1.45; };
const nItem = (x, y, w, it, z) => inner(x, y, w, 17, NAR[it[0]], 'b8 g') + inner(x, y + 30, w, z || 19, it[1], 'b5');
const NC = (x, y, w, h, items, d) => { const need = (z) => items.reduce((a, it) => a + nH(it[1], w - 60, z) + 36, 26);
  const z = [22, 21, 20].find((v) => need(v) <= h - 30) || 19; let t = 26, s = '';
  items.forEach((it, k) => { if (k) { s += hr(t); t += 22; } s += nItem(30, t, w - 60, it, z); t += nH(it[1], w - 60, z) + 14; }); return cardS({ x, y, w, h, d: d == null ? .4 : d, cls: 'gl' }, s); };
const NS = (items, ws, d) => { const h = 44 + Math.max.apply(null, items.map((it, k) => nH(it[1], ws[k] - 60))), top = 940 - h; let x = 0, s = '';
  items.forEach((it, k) => { if (k) s += '<div class="abs" style="left:' + x + 'px;top:18px;bottom:18px;border-left:1.5px solid var(--line)"></div>'; s += nItem(x + 30, 22, ws[k] - 60, it); x += ws[k]; });
  return { top, html: cardS({ x: 120, y: top, w: 1680, h, d: d == null ? .5 : d, cls: 'gl' }, s) }; };
const N4 = (items, d) => { const w = 780, a = Math.max(nH(items[0][1], w), nH(items[2][1], w)), b = Math.max(nH(items[1][1], w), nH(items[3][1], w)), h = 22 + a + 34 + b + 16, top = 940 - h;
  const s = '<div class="abs" style="left:840px;top:18px;bottom:18px;border-left:1.5px solid var(--line)"></div>' + hr(22 + a + 14)
    + nItem(30, 22, w, items[0]) + nItem(30, 22 + a + 34, w, items[1]) + nItem(870, 22, w, items[2]) + nItem(870, 22 + a + 34, w, items[3]);
  return { top, html: cardS({ x: 120, y: top, w: 1680, h, d: d == null ? .5 : d, cls: 'gl' }, s) }; };
/* 카드 안 SVG를 k배로 줄여 두는 부품(좌표는 원래 크기 기준) */
const svs = (l, t, w, h, k, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + (w * k).toFixed(0) + '" height="' + (h * k).toFixed(0) + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 가로 막대 한 줄: 라벨, 값, 최대값 기준 길이 */
const hbar = (x, y, w, h, v, max, c, lab, val) => T(x - 14, y + h / 2 + 7, lab, { a: 'end', z: 18, b: 700 }) + '<rect x="' + x + '" y="' + y + '" width="' + Math.max(3, v / max * w).toFixed(1) + '" height="' + h + '" rx="5" style="fill:' + c + ';fill-opacity:.82"/>'
  + T(x + v / max * w + 12, y + h / 2 + 7, val, { a: 'start', z: 18, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : 'ink' });

/* causal mask 격자: 행은 query 위치 t, 열은 key 위치 s다. f(t, s)가 색 이름(g·am·bl·ink)이면 계산하는 칸, 빈 값이면 계산하지 않는 칸이다. o.ov면 빈 칸을 그리지 않아 앞 단계 격자 위에 겹친다.
 * s > t(미래) 칸은 그리지 않는다. o.row는 테두리를 두를 query 행, o.ax는 축 라벨 표시 */
const CC = { g: 'var(--g)', am: 'var(--amber)', bl: 'var(--blue)', ink: 'var(--ink)', mute: 'var(--mute)' };
const box = (x, y, w, h, v, op) => '<rect x="' + x + '" y="' + y + '" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="2" style="fill:' + (v ? CC[v] : 'var(--soft)') + (v ? ';fill-opacity:' + (op || .85) : ';stroke:var(--soft2);stroke-width:1') + '"/>';
const mgrid = (x0, y0, n, cs, f, o) => { o = o || {}; let s = '';
  for (let t = 0; t < n; t++) for (let k = 0; k <= t; k++) { const v = f(t, k); if (v || !o.ov) s += box(x0 + k * cs, y0 + t * cs, cs, cs, v, o.op); }
  if (o.row != null) s += '<rect x="' + (x0 - 3) + '" y="' + (y0 + o.row * cs - 3) + '" width="' + ((o.row + 1) * cs + 4) + '" height="' + (cs + 4) + '" rx="4" style="fill:none;stroke:var(--ink);stroke-width:2.5"/>';
  if (o.ax) s += T(x0, y0 - 10, 'key s →', { a: 'start', z: 15, b: 600, c: 'mute' }) + T(x0 - 8, y0 + cs - 5, 't', { a: 'end', z: 15, b: 700, c: 'mute' }) + T(x0 - 8, y0 + 2 * cs + 4, '↓', { a: 'end', z: 15, b: 700, c: 'mute' });
  return s; };
/* key 한 줄: f(s)가 색 이름이면 읽는 칸 */
const strip = (x0, y0, n, cs, h, f, op) => { let s = ''; for (let k = 0; k < n; k++) s += box(x0 + k * cs, y0, cs, h, f(k), op); return s; };
/* 이 deck의 장난감 격자 크기 */
const N16 = 16;

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * attention 한 층: 위 줄은 query, 아래 줄은 K · V가 cache를 거쳐 고른 key만 attention에 닿는 길, 가운데는 위치로 정하는 패턴, 틀 아래는 layer 단위 결정.
 * 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  qproj: [115, 170, 130, 40, 'Q 투영'], kvproj: [115, 310, 130, 40, 'K · V 투영', [5]], comp: [275, 310, 120, 40, 'KV 압축', [4, 5], 1], cache: [425, 300, 120, 60, 'KV cache', [3]],
  score: [575, 310, 140, 40, '채점 · indexer', [4, 5], 1], topk: [745, 310, 100, 40, 'top-k', [4, 5], 1], pat: [640, 230, 205, 40, '위치 패턴 · window', [2, 3, 4]],
  attn: [915, 170, 120, 180, 'attention'], oproj: [1065, 240, 110, 40, '출력 투영'],
  layer: [115, 440, 180, 40, 'layer 배치', [3, 5], 0, '층마다 window · 전체 · 압축을 고름'], prev: [545, 440, 170, 40, '앞 layer의 선택'], reuse: [745, 440, 140, 40, 'layer 간 재사용', [5], 1] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 고정 패턴', '위치만 보고 정한 mask 패턴'], [3, 'PART 3 층 배치', 'window · sink cache, layer 배치'], [4, 'PART 4 학습 선택', '압축 · block 채점 · indexer top-k'],
    [5, 'PART 5 2026 선택 단위', '압축 엔트리 · block · layer 간 재사용']],
  2: [['Sparse Transformer', ['pat'], 'window + stride 두 head'], ['Longformer', ['pat'], 'window + global 토큰'], ['BigBird', ['pat'], '+ random 칸, global로 범용 근사']],
  3: [['Mistral SWA', ['pat', 'cache'], 'W = 4096 window, 원형 cache'], ['StreamingLLM', ['pat', 'cache'], '처음 4토큰 sink + 최근 window'], ['Gemma 2 → 3', ['layer'], 'local : global 5 : 1, W 1024']],
  4: [['NSA', ['comp', 'score', 'topk', 'pat'], '압축 · 선택 · window 세 갈래'], ['MoBA', ['score', 'topk'], 'block 평균 key로 top-k block'], ['DSA', ['score', 'topk'], 'indexer로 토큰 top-2048']],
  5: [['DeepSeek-V4 CSA/HCA', ['comp', 'topk', 'layer'], 'm = 4 압축 엔트리 위 top-k'], ['MSA', ['score', 'topk'], 'GQA 그룹별 block 128'], ['MSA2', ['kvproj', 'score'], 'MQA · K = V, block 16, lookahead'],
    ['QSA', ['score'], 'index key를 4토큰씩 pool'], ['IndexCache', ['reuse'], '앞 layer의 top-k를 재사용'], ['CSA2', ['reuse', 'topk'], 'KV 공유, 후보 풀 안 Reindex']] };
/* 고정 선: 왼쪽 hidden에서 두 줄로 갈라져 attention에서 만나고, 앞 layer의 선택은 틀 아래에서 top-k로 들어온다 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'),
    dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(80, 108, 1110, 292, 'var(--line)', 'var(--soft)', 20) + T(100, 136, 'attention 한 층 (layer l) · query t', { a: 'start', z: 17, b: 700, c: 'mute' })
    + T(34, 266, 'hidden', { z: 16, b: 700, c: 'mute' }) + ln(68, 260, 100, 260) + ln(100, 190, 100, 330) + ar(100, 190, 114, 190) + ar(100, 330, 114, 330)
    + ar(245, 190, 914, 190) + ar(245, 330, 274, 330) + ar(395, 330, 424, 330) + ar(545, 330, 574, 330) + ar(715, 330, 744, 330) + ar(845, 330, 914, 330) + ar(845, 250, 914, 250)
    + dl(600, 190, 600, 296) + ar(600, 294, 600, 309) + T(612, 250, 'q', { a: 'start', z: 16, b: 700, c: 'mute' })
    + ar(1035, 260, 1064, 260) + ar(1175, 260, 1205, 260) + T(1228, 266, 'out', { z: 16, b: 700, c: 'mute' })
    + ar(715, 460, 744, 460) + ar(795, 440, 795, 351); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 290, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음. head 수와 layer 수는 생략한 개념도.',
    '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음. head 수와 layer 수는 생략한 개념도.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Sparse Attention', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Sparse<br>Attention')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Sparse Transformer에서 MSA2 · CSA2까지 · 필수 묶음 12개') });

/* ---------- PART 1 개요 ---------- */
{
  const AX = [['모델 밖 고정 패턴', 'w', '2019~2020', tex(String.raw`\mathcal{S}_t = P(t)`), '위치만 보고 정함', ['Sparse Transformer', 'Longformer · BigBird']],
    ['층 배치', 'am', '2023~2025', tex(String.raw`\mathcal{S}^{(\ell)}_t = P_{\ell}(t)`), 'layer마다 window·전체를 정함', ['Mistral SWA · StreamingLLM', 'Gemma 2 → 3']],
    ['모델 안 학습 선택', 'g', '2025', tex(String.raw`\mathcal{S}_t = \mathrm{TopK}_b\, \mathrm{score}(q_t, K_b)`), 'query와 block 요약으로 고름', ['NSA · MoBA']],
    ['indexer 토큰 top-k', 'bl', '2025', tex(String.raw`\mathcal{S}_t = \mathrm{TopK}_s\, I_{t,s}`), '별도 indexer가 토큰을 고름', ['DSA (DeepSeek-V3.2)']]];
  slides.push({ part: 'p1', sub: '결론', title: 'sparse attention은 query가 읽는 key를\n**N개에서 k개로 줄여 온** 계보입니다', short: '결론',
    cues: [],
    body: AX.map((a, i) => cardS({ x: 120 + i * 427, y: 356, w: 400, h: 380, d: .2 + i * .12, cls: i === 3 ? 'gl' : '' },
      inner(30, 26, 340, 29, a[0], 'b8 ' + a[1]) + inner(30, 72, 340, 20, a[2], 'b5 m') + '<div class="abs nw" style="left:30px;top:116px;font-size:27px">' + a[3] + '</div>'
      + inner(30, 180, 340, 21, a[4], 'b5 m') + '<div class="abs" style="left:30px;right:30px;top:226px;border-top:1.5px solid var(--line)"></div>'
      + a[5].map((m, k) => inner(30, 246 + k * 46, 340, 23, m, 'b7')).join(''))).join('')
      + cardS({ x: 120, y: 760, w: 1680, h: 180, d: .7, cls: 'gl', head: '2026년' },
        inner(40, 86, 1600, 26, '선택 단위(<b class="g">압축 엔트리·block·micro-block</b>)와 layer 간 선택 재사용을 두고 DeepSeek·MiniMax·Qwen·GLM이 갈라졌고, 동적 선택은 KV 읽기만 줄이며 <b class="g">전체 KV 저장</b>은 그대로 남습니다', 'b5')) });
}
/* 동기 예시 구성: Llama-3-8B(L 32, n_h·d_h = 4096, 토큰당 KV 131,072 B, P ≈ 8e9)에서 attention 연산 2N²dL, 나머지 2PN */
{
  const share = (n) => n / (n + 8e9 / (4096 * 32));
  const RW = [['1K', 1024], ['8K', 8192], ['32K', 32768], ['128K', 131072]];
  const BW = 560;
  const left = B(110, 8, 26, 26, 'var(--soft2)', 'var(--soft2)', 4) + T(146, 28, 'attention 밖(선형층)', { a: 'start', z: 18, b: 600 })
    + B(360, 8, 26, 26, NEW, NEW, 4) + T(396, 28, 'attention', { a: 'start', z: 18, b: 700, c: 'g' })
    + RW.map((r, i) => { const y = 80 + i * 92, p = share(r[1]), last = i === 3;
      return T(0, y + 28, r[0] + ' 토큰', { a: 'start', z: 21, b: 700 }) + '<rect x="110" y="' + y + '" width="' + BW + '" height="40" rx="5" style="fill:var(--soft2)"/>'
        + '<rect x="' + (110 + BW * (1 - p)).toFixed(1) + '" y="' + y + '" width="' + (BW * p).toFixed(1) + '" height="40" rx="5" style="fill:var(--g)"/>'
        + T(110 + BW + 16, y + 28, (p * 100).toFixed(1) + '%', { a: 'start', z: last ? 23 : 21, b: last ? 800 : 600, c: last ? 'g' : 'ink' }); }).join('')
    + T(110, 452, '막대 = prefill 전체 연산, 초록 = attention 몫', { a: 'start', z: 16, b: 500, c: 'mute' });
  const BW2 = 480;
  const pair = (y, lab, dv, sv0, frac, dl, sl) => T(0, y, lab, { a: 'start', z: 21, b: 800 })
    + T(0, y + 46, 'dense', { a: 'start', z: 18, b: 600, c: 'mute' }) + '<rect x="110" y="' + (y + 22) + '" width="' + BW2 + '" height="34" rx="5" style="fill:var(--soft2)"/>' + T(110 + BW2 + 14, y + 46, dl, { a: 'start', z: 19, b: 600 })
    + T(0, y + 96, 'top-k', { a: 'start', z: 18, b: 700, c: 'g' }) + '<rect x="110" y="' + (y + 72) + '" width="' + Math.max(4, BW2 * frac).toFixed(1) + '" height="34" rx="5" style="fill:var(--g)"/>' + T(110 + Math.max(4, BW2 * frac) + 14, y + 96, sl, { a: 'start', z: 19, b: 800, c: 'g' });
  const right = pair(30, 'prefill attention 연산', 1, 1 / 32, 1 / 32, '4.5 PFLOP', '0.14 PFLOP (1/32)') + pair(240, 'decode 한 스텝 KV 읽기', 1, 1 / 64, 1 / 64, '17.2 GB', '0.27 GB (1/64)');
  slides.push({ part: 'p1', sub: '왜 줄이나 ① 비용', short: '동기: 비용',
    title: '128K 문맥에서 attention은 prefill의 68%,\n**decode 한 스텝에 KV 17 GB 읽기**입니다',
    cues: [cue('남는 비용', '고르기 위한 점수 계산과 전체 KV 저장은 PART 4~5에서 봅니다')],
    foot: foot('Llama-3-8B(' + tex(String.raw`L = 32,\ d = n_h d_h = 4096`) + ', BF16, ' + tex(String.raw`P \approx 8 \times 10^9`) + ') 예시. attention 연산 ' + tex(String.raw`2N^2 d L`) + '(causal ' + tex(String.raw`QK^\top`) + '과 ' + tex(String.raw`PV`) + '), 나머지 ' + tex(String.raw`2PN`) + ', 몫 ' + tex(String.raw`= N / (N + 61{,}035)`)
      + '. top-k 연산 ' + tex(String.raw`4NkdL`) + ', 비율 ' + tex(String.raw`2k/N = 1/32`) + '. KV 읽기 ' + tex(String.raw`N \cdot 131{,}072`) + ' B, ' + tex(String.raw`k = 2{,}048`) + '이면 ' + tex(String.raw`1/64`) + '.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 560, d: .2, head: '문맥이 길어지면 prefill 연산은 어디에 쓰이나?' }, sv(40, 96, 760, 470, left))
      + cardS({ x: 975, y: 352, w: 825, h: 560, d: .4, cls: 'gl', head: '128K에서 query가 읽는 key를 2,048개로 줄이면?' }, sv(40, 96, 760, 400, right)) });
}
{
  const TK = [['&lt;s&gt;', .31], ['회의', .02], ['는', .01], ['3월', .18], ['5일', .12], ['에', .01], ['서울', .03], ['에서', .01], ['열', .01], ['렸다', .02], ['.', .02], ['회의', .03], ['날짜', .14], ['는', .02], ['?', .07]];
  const top = [0, 3, 12, 4];
  const bars = TK.map((t, i) => { const h = t[1] / .31 * 250, on = top.indexOf(i) >= 0, x = 20 + i * 54;
    return '<rect x="' + x + '" y="' + (290 - h).toFixed(1) + '" width="42" height="' + Math.max(2, h).toFixed(1) + '" rx="4" style="fill:' + (on ? 'var(--g)' : 'var(--soft2)') + '"/>'
      + (on ? T(x + 21, 280 - h, t[1].toFixed(2), { z: 16, b: 800, c: 'g' }) : '') + T(x + 21, 322, t[0], { z: 17, b: on ? 800 : 500, c: on ? 'g' : 'ink' }); }).join('')
    + L(14, 292, 834, 292, 'stroke:var(--line);stroke-width:1.5') + T(20, 380, 'top-4 = 가중치의 75%', { a: 'start', z: 24, b: 800, c: 'g' })
    + T(20, 412, '나머지 11개 key는 합쳐 25%', { a: 'start', z: 18, b: 500, c: 'mute' });
  const R = [['근거', '읽은 key', '결과'], ['StreamingLLM, Llama-2-7B', '처음 4 + 최근 4,092', 'PPL 9.59 (최근 4,096만: 3359.95)'],
    ['MoBA, Llama-8B-1M, RULER 128K', '49,152 / 131,072', '0.7818 (full 0.7849)'], ['DSA, DeepSeek-V3.2, 128K', '2,048 / 131,072', '큰 성능 저하 없음 (원문 서술)']];
  slides.push({ part: 'p1', sub: '왜 줄이나 ② 고를 수 있나', short: '동기: 집중',
    title: 'attention 가중치는 소수 key에 몰려\n**일부만 읽어도 dense에 가깝습니다**',
    cues: [],
    foot: foot('왼쪽 가중치는 예시 값. MoBA 읽은 key ' + tex(String.raw`49{,}152 = 4{,}096 \times 12`) + '이고 마지막 3층은 Full, 생성 단계는 Full로 전환한 조건. StreamingLLM 2023 arXiv:2309.17453, MoBA 2025 arXiv:2502.13189, DeepSeek-V3.2 2025 arXiv:2512.02556(수치 표 없음).'),
    body: cardS({ x: 120, y: 352, w: 900, h: 560, d: .2, head: '“회의 날짜는?” 다음 토큰의 attention 가중치' }, sv(20, 100, 860, 430, bars))
      + table(1045, 352, [240, 200, 275], R, 118, 19, (i, j) => j === 2 && i > 0, .45) });
}
/* 계보도: 열 = 갈래, 줄 = 순서. 화살표 라벨 = 앞 논문이 남긴 한계, 또는 뒤 논문 첫 장의 "막힌 지점"이 가리키는 출처 */
{
  const CW = 240, W = 212, H = 48, P = 74, Yr = (r) => r * P;
  const ST = { fix: ['var(--ink)', 'var(--soft)'], lay: [SUB, 'var(--soft)'], lrn: [NEW, 'var(--gs)'], idx: [BLUE, 'var(--bs)'], re: [BLUE, 'none'], out: ['var(--mute)', 'none'] };
  const N = {}, node = (id, c, r, name, sub, k) => { const x = c * CW, y = Yr(r); N[id] = { x, y };
    return B(x, y, W, H, ST[k][0], ST[k][1], 10, k === 're' || k === 'out') + T(x + W / 2, y + 21, name, { z: name.length > 19 ? 15 : 17, b: 800, c: k === 'out' ? 'mute' : 'ink' }) + T(x + W / 2, y + 40, sub, { z: 13.5, b: 500, c: 'mute' }); };
  const s = [['D', 0, 0, 'dense causal', '모든 s ≤ t', 'fix'], ['ST', 0, 1, 'Sparse Transformer', '2019 · strided · fixed', 'fix'], ['LB', 0, 2, 'Longformer', '2020 · window · global', 'fix'], ['BB', 0, 3, 'BigBird', '2020 · + random · 이론', 'fix'],
    ['SWA', 1, 3, 'Mistral SWA', '2023 · rolling buffer', 'lay'], ['GM', 1, 4, 'Gemma 2 → 3', '2024~25 · local:global', 'lay'], ['SL', 1, 5, 'StreamingLLM', '2023 · sink 4 + window', 'lay'],
    ['INF', 3, 2, 'H2O · Quest · MInference', '2023~24 · 추론 때만 sparse', 'out'],
    ['MoBA', 2, 5, 'MoBA', '2025 · block 평균 key', 'lrn'], ['NSA', 3, 5, 'NSA', '2025 · 압축 · 선택 · window', 'lrn'], ['DSA', 5, 5, 'DSA (V3.2)', '2025 · 토큰 top-2048', 'idx'],
    ['MSA', 2, 6, 'MSA (M3)', '2026 · 그룹별 block', 'idx'], ['MSA2', 2, 7, 'MSA2 (M4)', '2026 · MQA · block 16', 'idx'], ['IC', 5, 6, 'IndexCache', '2026 · top-k 재사용', 're'], ['QSA', 4, 7, 'QSA (Qwen3.8)', '2026 · micro-block 4', 'idx'],
    ['CSA', 6, 6, 'CSA/HCA (V4)', '2026 · 압축 엔트리 선택', 'idx'], ['CSA2', 6, 7, 'CSA2 (V4.1-Flash)', '2026 · Reindex / Reuse', 'idx']].map((a) => node.apply(null, a)).join('');
  const cx = (id) => N[id].x + W / 2, cy = (id) => N[id].y + H / 2, bot = (id) => N[id].y + H;
  const EL = (x, y, t, a) => T(x, y, t, { a: a || 'start', z: 14, b: 700, c: 'mute' });
  const mid = (a, b) => (bot(a) + N[b].y) / 2 + 5, ln = (x1, y1, x2, y2, c) => L(x1, y1, x2, y2, 'stroke:' + c + ';stroke-width:2.2');
  const V = (a, b, c, lab, dx) => AR(cx(a) + (dx || 0), bot(a), cx(b) + (dx || 0), N[b].y - 1, c, 2.2) + EL(cx(a) + (dx || 0) + 8, mid(a, b), lab);
  /* a 오른쪽에서 수평으로 나가 b 위로 내려가는 꺾은 화살표 */
  const R = (a, b, c, lab) => { const x = cx(b); return ln(N[a].x + W, cy(a), x, cy(a), c) + AR(x, cy(a), x, N[b].y - 1, c, 2.2) + EL(x + 8, N[b].y - 10, lab); };
  const GX = N.SWA.x - 14, YB = mid('DSA', 'IC') - 5, YS = N.SL.y - 14;
  const e = V('D', 'ST', 'var(--ink)', '모든 쌍 O(N²)') + V('ST', 'LB', 'var(--ink)', '자기회귀 LM만 평가') + V('LB', 'BB', 'var(--ink)', '이론 보장 없음')
    /* Longformer의 window를 가져간 세 방법 */
    + ln(N.LB.x + W, cy('LB'), GX, cy('LB'), SUB) + ln(GX, cy('LB'), GX, cy('SL'), SUB) + ['SWA', 'GM', 'SL'].map((k) => AR(GX, cy(k), N[k].x - 1, cy(k), SUB, 2.2)).join('')
    + EL(N.LB.x + W + 8, cy('LB') - 10, 'window') + EL(N.SWA.x + W + 10, cy('SWA') + 6, 'SWA 출처로 인용') + EL(GX - 8, cy('GM') + 6, 'local-global 출처', 'end')
    + EL(GX - 8, cy('SL') + 6, 'window: 첫 토큰 밀리면 붕괴', 'end')
    /* 추론 때만 쓰는 sparse와 사전 정의 구조 → 학습 선택 */
    + V('INF', 'NSA', 'var(--mute)', '추론 때만, 한 단계만 줄임') + ln(N.INF.x, cy('INF'), cx('MoBA') + 70, cy('INF'), 'var(--mute)') + AR(cx('MoBA') + 70, cy('INF'), cx('MoBA') + 70, N.MoBA.y - 1, 'var(--mute)', 2.2) + EL(cx('MoBA') + 78, cy('INF') + 66, '학습 비용 그대로')
    + ln(cx('SL'), N.SL.y, cx('SL'), YS, NEW) + ln(cx('SL'), YS, N.MoBA.x + 40, YS, NEW) + AR(N.MoBA.x + 40, YS, N.MoBA.x + 40, N.MoBA.y - 1, NEW, 2.2)
    + EL(N.SL.x + W + 10, YS - 7, 'sink · window = 사전 구조')
    + R('D', 'DSA', BLUE, '긴 시퀀스에서 dense 비효율')
    + AR(cx('MoBA'), bot('MoBA'), cx('MSA'), N.MSA.y - 1, NEW, 2.2) + EL(cx('MoBA') - 8, mid('MoBA', 'MSA'), '평균 key · LM 손실로만 학습', 'end')
    + ln(N.DSA.x, cy('DSA'), N.DSA.x - 20, cy('DSA'), BLUE) + ln(N.DSA.x - 20, cy('DSA'), N.DSA.x - 20, YB, BLUE) + ln(N.DSA.x - 20, YB, cx('MSA') + 70, YB, BLUE)
    + AR(cx('MSA') + 70, YB, cx('MSA') + 70, N.MSA.y - 1, BLUE, 2.2) + EL(N.NSA.x + 10, YB + 18, '모든 head가 토큰 top-k 하나 공유')
    + V('MSA', 'MSA2', BLUE, 'FLOPs만큼 빨라지지 않음') + V('DSA', 'IC', BLUE, 'layer마다 indexer O(N²)')
    + AR(cx('QSA') - 50, YB, cx('QSA') - 50, N.QSA.y - 1, BLUE, 2.2) + EL(cx('QSA') - 58, N.QSA.y - 12, 'indexer O(N²)', 'end')
    + ln(N.IC.x, cy('IC'), cx('QSA') + 40, cy('IC'), BLUE) + AR(cx('QSA') + 40, cy('IC'), cx('QSA') + 40, N.QSA.y - 1, BLUE, 2.2) + EL(cx('QSA') + 48, N.QSA.y - 12, '하이브리드에선 공유 약함')
    + R('DSA', 'CSA', BLUE, '1M엔 제곱 비용') + AR(cx('CSA') + 40, bot('CSA'), cx('CSA2') + 40, N.CSA2.y - 1, BLUE, 2.2) + EL(cx('CSA') + 32, mid('CSA', 'CSA2'), 'global KV가 HBM 지배', 'end')
    + ln(cx('IC'), bot('IC'), cx('IC'), cy('CSA2'), BLUE) + AR(cx('IC'), cy('CSA2'), N.CSA2.x - 1, cy('CSA2'), BLUE, 2.2) + EL(cx('IC') + 8, cy('CSA2') - 8, 'KV 저장 그대로');
  const LG = [['fix', '고정 패턴'], ['lay', '층 배치 · cache'], ['lrn', '학습 선택'], ['idx', 'indexer top-k'], ['re', '선택 재사용'], ['out', '계보 밖 출처']];
  const lg = LG.map((g, i) => B(i * 280, 612, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 're' || g[0] === 'out') + T(38 + i * 280, 631, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + T(0, 666, '같은 갈래의 선택 논문 · 고정: Reformer · Routing\u2003층 배치: Llama 4 chunked · gpt-oss\u2003학습 선택: SeerAttention · InfLLM-V2', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(0, 692, 'indexer: GLM-5 · Kimi K3.1 Pro · HISA · LSA · DoSA · Multi-layer Indexer · LatentIndex\u2003재사용 · 하이브리드: HySparse · LoZA', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 논문이 남긴 한계를 다음 논문이 풀며\n**선택이 고정 패턴에서 indexer로** 옮겨 왔습니다', short: '계보도',
    cues: [cue('읽는 법', '열은 갈래, 아래로 갈수록 나중 방법입니다. 라벨은 뒤 논문 첫 장의 막힌 지점을 줄인 말입니다')],
    body: svg(120, 318, 1680, 700, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
{
  const sel = (t) => [0, t, (t * 7 + 3) % (t + 1), (t * 5 + 1) % (t + 1)];
  const cs = 16, R0 = 12;
  const dense = mgrid(30, 30, N16, cs, (t, s) => t === R0 ? 'g' : 'ink', { op: .28, row: R0, ax: 1 });
  const sparse = mgrid(30, 30, N16, cs, (t, s) => sel(t).indexOf(s) >= 0 ? (t === R0 ? 'g' : 'ink') : '', { op: .55, row: R0, ax: 1 });
  // 상자 안에 이름, 상자 오른쪽에 손글씨 크기(p[2])
  const path = [[tex(String.raw`h_t`), 'ink'], ['indexer · router', 'g'], ['점수', 'ink', ['t+1']], ['TopK', 'g'], [tex(String.raw`\mathcal{S}_t`), 'ink', ['k']], [['gather ', tex(String.raw`K, V`)], 'ink', ['k', 'd']]];
  const flow = path.map((p, i) => { const y = i * 46; return B(0, y, 300, 36, p[1] === 'g' ? NEW : 'var(--soft2)', p[1] === 'g' ? 'var(--gs)' : 'var(--soft)', 6) + ML(150, y + 26, p[0], { z: 20, c: p[1] === 'g' ? 'g' : 'ink' })
    + (p[2] ? dimsvg(316, y + 27, p[2], 26, 'start') : '') + (i < path.length - 1 ? AR(150, y + 36, 150, y + 46, 'var(--mute)', 2) : ''); }).join('');
  // 수식 카드: 행 간격을 넓혀 크기 라벨 자리를 둔다
  const eq2 = (rows, gap) => cardS({ x: 120, y: 352, w: 1680, h: 34 + rows.length * gap, d: .2 },
    rows.map((r, i) => inner(34, 30 + i * gap, 290, 22, r[0], i === rows.length - 1 ? 'b8' : 'b7 m') + inner(330, 20 + i * gap, 1320, 31, KT(r[1]), i === rows.length - 1 ? 'b5 nw' : 'b5 m nw')).join(''));
  slides.push({ part: 'p1', sub: '통일 표기', title: '모든 방법을 mask 격자의 칠한 칸과\n**선택 집합을 고르는 경로**로 읽습니다', short: '통일 표기',
    cues: [cue('두 질문', '방법마다 "언제 정하나"와 "몇 토큰을 한 단위로 고르나"만 바뀝니다')],
    foot: foot('격자는 ' + tex(String.raw`N = 16`) + '의 예시. 칠한 칸이 계산하는 (query, key) 쌍이고, 테두리 행은 ' + tex(String.raw`t = 12`) + '.'),
    body: eq2([['dense', tex(String.raw`o_t = \sum_{s \in \mathcal{S}_t} \mathrm{softmax}_s\!\big(\class{dl_1_d}{q_t^\top} \class{dl_d_1}{k_s} / \sqrt{d}\big)\, \class{dl_d_1}{v_s},\qquad \mathcal{S}_t = \{\, s : s \le t \,\},\ \ |\mathcal{S}_t| = t + 1`)],
      ['sparse', tex(String.raw`o_t = \sum_{s \in \class{g}{\mathcal{S}_t}} \mathrm{softmax}_s\!\big(\class{dl_1_d}{q_t^\top} \class{dl_d_1}{k_s} / \sqrt{d}\big)\, \class{dl_d_1}{v_s},\qquad \class{g}{\mathcal{S}_t \subset \{\, s : s \le t \,\},\ \ |\mathcal{S}_t| = k \ll t}`)]], 104)
      + cardS({ x: 120, y: 614, w: 540, h: 326, d: .35, head: 'dense: 아래 삼각형 전부' }, svs(150, 78, 340, 310, .78, dense))
      + cardS({ x: 690, y: 614, w: 540, h: 326, d: .45, cls: 'gl', head: 'sparse: 행마다 k칸만' }, svs(150, 78, 340, 310, .78, sparse))
      + cardS({ x: 1260, y: 614, w: 540, h: 326, d: .55, head: '동적 선택: 칸을 고르는 경로' }, svs(80, 80, 420, 270, .88, flow)) });
}
mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 attention 한 층에서\n**query가 읽을 key를 고르는 칸**을 바꿨습니다', '구조 지도');

/* ---------- PART 2 고정 패턴 ---------- */
mapSlide(MAPCFG, 'p2', 2, '고정 패턴 갈래는 내용을 보지 않고\n**위치만으로 mask 패턴**을 정했습니다', '고정 패턴 지도');
const STL = 4;
const strA1 = (t, s) => s >= Math.max(0, t - STL), strA2 = (t, s) => (t - s) % STL === 0;
{
  const cs = 22, g0 = (t, s) => 'ink';
  const fig = sv(1150, 96, 480, 470,
    Gs(0, mgrid(40, 40, N16, cs, g0, { op: .12, ax: 1 }))
    + Gs(1, mgrid(40, 40, N16, cs, (t, s) => strA1(t, s) ? 'am' : '', { op: .8, ov: 1 }))
    + Gs(2, mgrid(40, 40, N16, cs, (t, s) => strA2(t, s) && !strA1(t, s) ? 'g' : '', { op: .85, ov: 1 }))
    + Gs(3, T(40, 420, '행마다 window ' + (STL + 1) + '칸 + stride 칸', { a: 'start', z: 18, b: 700 })));
  drv({ part: 'p2', sub: 'Sparse Transformer: 유도', short: 'ST 유도', steps: 3,
    title: 'dense attention이 길이의 제곱이라 긴 시퀀스가 막혀\n**window · stride 두 head로 쪼개 O(N√N)으로** 줄였습니다',
    head: 'dense의 선택 집합을 무엇으로 바꿨나?',
    rows: [[tex(String.raw`\mathcal{S}_t = \{\, s : s \le t \,\},\quad |\mathcal{S}_t| = t + 1 \;\Rightarrow\; O(N^2)`), 0, 104],
      [tex(String.raw`A^{(1)}_t = \{\, \class{am}{\max(0,\, t - l), \dots, t} \,\}\qquad (\text{head 1: 최근 } l \text{칸})`), 1, 104],
      [tex(String.raw`A^{(2)}_t = \{\, s : \class{g}{(t - s) \bmod l = 0} \,\}\qquad (\text{head 2: } l \text{칸 간격})`), 2, 104],
      [tex(String.raw`|A^{(1)}_t| + |A^{(2)}_t| \approx l + \frac{N}{l} \;\xrightarrow{\ l \,=\, \sqrt{N}\ }\; 2\sqrt{N} \;\Rightarrow\; \boxed{O(N\sqrt{N})}`), 3, 130]],
    z: 27, top: 92, lw: 1040, fig, cues: [],
    nar: [['p', 'full self-attention은 시간 · 메모리가 길이의 제곱으로 늘어 긴 시퀀스에 쓸 수 없음(context 12,288이면 query · key 쌍 약 7,550만 개). CNN 계열은 receptive field를 넓히려면 깊이가 많이 필요함'],
      ['i', '128층 CIFAR-10 dense 모델이 학습한 attention을 보니 대부분 층이 이미 희소했으므로, <b class="g">두 번의 attention으로 모든 위치를 잇도록</b> 인수분해해도 표현을 크게 잃지 않음']],
    foot: foot(paper('Generating Long Sequences with Sparse Transformers', 2019, '1904.10509') + '. 그림은 ' + tex(String.raw`N = 16,\ l = 4`) + ' 예시. ' + tex(String.raw`l`) + ': stride. 쌍 수 ' + tex(String.raw`12{,}288^2 / 2 \approx 7.55 \times 10^7`) + '.') });
}
{
  /* 원리 장: 같은 N = 16 격자에서 dense와 fixed가 읽는 칸 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), rt = (y, t, c) => T(340, y, t, { a: 'start', z: 20, b: 700, c: c || 'ink' });
  const fA1 = (t, s) => Math.floor(s / STL) === Math.floor(t / STL), fA2 = (t, s) => s % STL === STL - 1;
  const B1 = lt(30, 'N = 16 예시 · 칠한 칸 = 계산하는 (query, key) 쌍') + mgrid(60, 64, N16, 15, () => 'am', { op: .5, ax: 1 })
    + rt(120, 'query t가 앞 key t + 1개를') + rt(150, '모두 읽음') + T(340, 200, '칠한 칸 136개', { a: 'start', z: 18, b: 600, c: 'mute' })
    + lt(340, '연산 · 메모리 O(N²)', 'amber', 21) + lt(374, 'Enwik8 iteration 시간 1.31');
  const A1 = lt(30, 'N = 16 예시 · 칠한 칸 = 계산하는 (query, key) 쌍') + mgrid(60, 64, N16, 15, (t, s) => fA1(t, s) || fA2(t, s) ? 'g' : '', { op: .85, ax: 1 })
    + rt(120, 'query t가 같은 block과') + rt(150, 'block 끝 요약 칸만 읽음') + T(340, 200, '칠한 칸 64개 (l = 4, c = 1)', { a: 'start', z: 18, b: 600, c: 'mute' })
    + lt(340, '연산 O(N√N), 두 걸음이면 모든 위치에 닿음', 'g', 21) + lt(374, 'Enwik8 iteration 시간 0.55');
  principle({ part: 'p2', sub: 'Sparse Transformer: 읽는 칸', short: 'ST 그림',
    title: 'query마다 같은 block과 요약 칸만 읽어도\n**Enwik8 bits/byte는 1.00 → 0.99**입니다', metric: 'bits/byte (작을수록 좋음)',
    B: { h: 'dense: 앞 key 전부', fig: B1, v: 1.00, t: '1.00' }, A: { h: 'fixed: 같은 block + 요약 칸', fig: A1, v: .99, t: '0.99' },
    keep: '같은 Enwik8 데이터와 context 12,288에서 비교했고, 바꾼 것은 query가 읽는 칸(선택 집합)뿐입니다',
    foot: foot(paper('Generating Long Sequences with Sparse Transformers', 2019, '1904.10509') + ' Table 2. 그림은 ' + tex(String.raw`N = 16,\ l = 4,\ c = 1`) + ' 예시이고 칸 수는 ' + tex(String.raw`16 \cdot 17 / 2 = 136`) + ', fixed는 이 격자에서 센 값. 막대는 같은 표의 Enwik8(30층 fixed, stride 128, ' + tex(String.raw`c = 32`) + ')이고 0에서 시작. iteration 시간 단위는 원문 표에 없음.') });
}
{
  const cs = 20, P = 40;
  const fixA1 = (t, s) => Math.floor(s / STL) === Math.floor(t / STL), fixA2 = (t, s) => s % STL === STL - 1;
  const strided = mgrid(P, 40, N16, cs, (t, s) => strA1(t, s) ? 'am' : strA2(t, s) ? 'g' : '', { ax: 1 });
  const fixed = mgrid(P, 40, N16, cs, (t, s) => fixA1(t, s) ? 'am' : fixA2(t, s) ? 'g' : '', { ax: 1 });
  const cx = (s) => P + s * cs + cs / 2 - 1, cy = (t) => 40 + t * cs + cs / 2 - 1;
  const path = mgrid(P, 40, N16, cs, (t, s) => strA1(t, s) || strA2(t, s) ? 'ink' : '', { op: .14, ax: 1 })
    + box(P + 2 * cs, 40 + 5 * cs, cs, cs, 'am', 1) + box(P + 5 * cs, 40 + 13 * cs, cs, cs, 'g', 1)
    + AR(cx(2) + 8, cy(5), cx(5) - 9, cy(5), 'var(--ink)', 2.5) + AR(cx(5), cy(5) + 9, cx(5), cy(13) - 10, 'var(--ink)', 2.5)
    + T(P, 390, '1층: query 5가 key 2를 읽음', { a: 'start', z: 17, b: 700, c: 'amber' }) + T(P, 418, '2층: query 13이 key 5를 읽음', { a: 'start', z: 17, b: 700, c: 'g' });
  const lg = (a, b) => T(P, 376, a, { a: 'start', z: 17, b: 700, c: 'amber' }) + T(P, 404, b, { a: 'start', z: 17, b: 700, c: 'g' });
  const ns = NS([['e', '통제 비교(같은 데이터 · context에서 dense 대비): Enwik8(context 12,288)에서 bits/byte Dense 1.00, Fixed <b class="g">0.99</b>, Strided 1.13, iteration 시간 Dense 1.31 → Fixed 0.55. CIFAR-10(context 3,072)에서는 Dense 2.82, Strided <b class="g">2.80</b>, Fixed 2.85'],
    ['l', '미리 정한 패턴이라 데이터에 따른 희소성을 학습하지 못하고, strided는 주기 구조가 없는 text에서 약함. 평가가 자기회귀 LM에 머물러 사전학습 후 전이 설정이 없다고 Longformer가 지적함']], [880, 800]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 84) / 440), cl = (html) => svs((540 - 420 * k) / 2, 80, 420, 440, k, html);
  slides.push({ part: 'p2', sub: 'Sparse Transformer', short: 'ST',
    title: 'strided · fixed는 두 걸음 안에 모든 위치를 이어\n**Enwik8에서 dense 수준 품질을 2.4배 빠르게** 냅니다',
    cues: [],
    foot: foot(paper('Generating Long Sequences with Sparse Transformers', 2019, '1904.10509') + ' Table 2. 그림은 ' + tex(String.raw`N = 16,\ l = 4,\ c = 1`) + ' 예시. Enwik8 모델은 30층 fixed, stride 128, ' + tex(String.raw`c = 32`) + '. ' + tex(String.raw`1.31 / 0.55 \approx 2.4`) + '(시간 단위는 원문 표에 없음).'),
    body: cardS({ x: 120, y: 352, w: 540, h: ch, d: .2, head: 'strided: 최근 l칸 + l칸 간격' }, cl(strided + lg('호박색: head 1 (window)', '초록: head 2 (stride)')))
      + cardS({ x: 690, y: 352, w: 540, h: ch, d: .35, head: 'fixed: 같은 block + 요약 칸' }, cl(fixed + lg('호박색: head 1 (같은 block)', '초록: head 2 (block 끝 c칸)')))
      + cardS({ x: 1260, y: 352, w: 540, h: ch, d: .5, cls: 'gl', head: 'key 2 → query 13: 두 걸음' }, cl(path)) + ns.html });
}
{
  const cs = 22, W3 = 3, D2 = 2;
  const rnd = (t) => [(t * 5 + 2) % (t + 1), (t * 3 + 7) % (t + 1)];
  const fig = sv(1150, 96, 480, 470,
    Gs(0, mgrid(40, 40, N16, cs, (t, s) => t - s < W3 ? 'am' : '', { op: .8, ax: 1 }))
    + Gs(1, mgrid(40, 40, N16, cs, (t, s) => t === 15 && (t - s) % D2 === 0 && (t - s) / D2 < W3 + 2 ? 'ink' : '', { op: .7, row: 15, ov: 1 }))
    + Gs(2, mgrid(40, 40, N16, cs, (t, s) => s === 0 ? 'bl' : '', { op: .85, ov: 1 }))
    + Gs(3, mgrid(40, 40, N16, cs, (t, s) => s !== 0 && t - s >= W3 && rnd(t).indexOf(s) >= 0 ? 'g' : '', { op: .9, ov: 1 })));
  drv({ part: 'p2', sub: 'Longformer · BigBird: 유도', short: 'LF·BB 유도', steps: 3,
    title: 'Longformer와 BigBird는 window에\n**global과 random 칸을 더해 선형 비용으로** 넓혔습니다',
    head: 'window 하나에 무엇을 더했나?',
    rows: [[tex(String.raw`\mathcal{S}_t = \{\, s : \class{am}{t - w < s \le t} \,\}\qquad (\text{window},\ O(Nw),\ \text{receptive field } \ell \cdot w)`), 0, 104],
      [tex(String.raw`\mathcal{S}^{\text{dil}}_t = \{\, t - d\,j : 0 \le j < w \,\}\qquad (\text{dilated},\ \text{receptive field } \ell \cdot d \cdot w)`), 1, 104],
      [tex(String.raw`\mathcal{S}_t \,\cup\, \class{bl}{G}\qquad (\text{global: } G \text{는 모두를 보고 모두가 } G \text{를 봄})`), 2, 104],
      [tex(String.raw`\mathcal{S}_t \,\cup\, G \,\cup\, \class{g}{R_t},\ \ |R_t| = r \;\Rightarrow\; \boxed{O\big(N(w + g + r)\big)}\qquad (\text{BigBird})`), 3, 120]],
    z: 26, top: 92, lw: 1040, fig, cues: [cue('causal 격자', 'char-LM 실험만 causal이고 dilation도 거기서만 썼습니다. 사전학습 모델은 양방향입니다')],
    foot: foot(paper('Longformer', 2020, '2004.05150') + ' · ' + paper('Big Bird', 2020, '2007.14062') + '. 그림은 ' + tex(String.raw`w = 3,\ d = 2,\ g = 1,\ r \le 2`) + ' 예시. ' + tex(String.raw`\ell`) + ': layer 수.') });
}
{
  const n4 = N4([['p', 'BERT 계열은 512 토큰 한계로 문서를 잘라 chunk 사이 정보를 잃고, 앞선 긴 시퀀스 모델(Sparse Transformer · Reformer 등)은 자기회귀 LM만 평가해 사전학습 후 fine-tuning을 다루지 않음'],
    ['i', 'layer를 쌓으면 window의 receptive field가 ℓ·w로 커지므로 문맥 표현은 window로 충분하고, task가 요구하는 전체 표현은 소수의 대칭 <b class="g">global 토큰</b>이 맡으면 됨'],
    ['e', '통제 비교(WikiHop dev, Longformer-base, 같은 하이퍼파라미터, acc): 기준 73.8, n² attention(seqlen 512) 71.7, global 전용 projection만 빼면 72.2, global attention과 projection을 함께 빼면 <b class="g">65.5(−8.3)</b>'],
    ['l', 'global 토큰은 task마다 사람이 지정해야 하고, RoBERTa 이어학습에서는 dilation이 성능을 떨어뜨림. BigBird는 이론 보장이 없다고, NSA는 내용으로 고르지 못하는 고정 패턴이라고 지적함']]);
  const RW = [['기준: window + global, 4,096', 73.8, NEW], ['n² attention, 512', 71.7, 'var(--mute)'], ['global projection 없음', 72.2, 'var(--mute)'], ['global attention · projection 없음', 65.5, SUB]];
  const ch = n4.top - 20 - 352, bars = RW.map((r, i) => hbar(420, i * 50, 600, 38, r[1] - 60, 15, r[2], r[0], r[1].toFixed(1))).join('') + T(420, 222, '막대는 60에서 시작', { a: 'start', z: 15, b: 500, c: 'mute' });
  slides.push({ part: 'p2', sub: 'Longformer', short: 'Longformer',
    title: '512 토큰 한계를 window + global로 넘었고\n**global을 통째로 빼면 WikiHop이 8.3점** 떨어집니다', cues: [],
    foot: foot(paper('Longformer: The Long-Document Transformer', 2020, '2004.05150') + ' Table 10(§6.5).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: '무엇을 빼면 WikiHop 정확도가 얼마나 떨어지나?' }, svs(160, 84, 1200, 230, Math.min(1, (ch - 96) / 230), bars)) + n4.html });
}
{
  const n = 12, gx = (i) => 40 + i * 74, R = 15, y = 70;
  const arc = (a, b, c, w) => '<path d="M' + gx(a) + ',' + (y - R) + ' Q' + ((gx(a) + gx(b)) / 2) + ',' + (y - 64) + ' ' + gx(b) + ',' + (y - R) + '" style="fill:none;stroke:' + c + ';stroke-width:' + (w || 2.5) + '"/>';
  const gX = (gx(0) + gx(n - 1)) / 2, gY = y + 76;
  let g = ''; for (let i = 0; i < n - 1; i++) g += L(gx(i) + R, y, gx(i + 1) - R, y, 'stroke:var(--amber);stroke-width:4');
  g += Gs(1, arc(0, 6, 'var(--g)', 4) + arc(4, 11, 'var(--g)', 4) + arc(2, 9, 'var(--soft2)'));
  g += Gs(2, [...Array(n).keys()].map((i) => L(gX, gY - 18, gx(i), y + R, 'stroke:' + (i === 0 || i === n - 1 ? 'var(--blue)' : 'var(--soft2)') + ';stroke-width:' + (i === 0 || i === n - 1 ? 4 : 1.2))).join('')
    + '<circle cx="' + gX + '" cy="' + gY + '" r="18" style="fill:var(--bs);stroke:var(--blue);stroke-width:2.5"/>' + T(gX, gY + 7, 'G', { z: 18, b: 800, c: 'blue' }));
  for (let i = 0; i < n; i++) g += '<circle cx="' + gx(i) + '" cy="' + y + '" r="' + R + '" style="fill:var(--soft);stroke:var(--mute);stroke-width:2"/>' + T(gx(i), y + 6, String(i), { z: 15, b: 700 });
  const hop = T(0, 24, '토큰 0 → 11 최단 걸음', { a: 'start', z: 18, b: 800 }) + Gs(0, T(0, 66, 'window만 (좌우 1칸): 11걸음', { a: 'start', z: 20, b: 800, c: 'amber' }))
    + Gs(1, T(0, 108, '+ random 3개: 4걸음 (0 → 6 → 5 → 4 → 11)', { a: 'start', z: 20, b: 800, c: 'g' })) + Gs(2, T(0, 150, '+ global G: 2걸음 (0 → G → 11)', { a: 'start', z: 20, b: 800, c: 'blue' }));
  const n4 = N4([['p', 'full attention은 512 토큰 정도가 하드웨어 한계이고, 기존 sparse(Sparse Transformer · Longformer 등)는 경험적이라 범용 근사 · Turing 완전성 같은 이론 보장이 없음'],
    ['i', 'attention을 그래프로 보면 random 간선은 경로를 log 길이로 줄이고, <b class="g">global 토큰이 star graph를 이루면</b> random 없이도 범용 근사가 증명됨'],
    ['e', '통제 비교(@512, global 없이, MLM / SQuAD / MNLI): BERT-base 64.2 / 88.5 / 83.4, Window 58.3 / 76.4 / 73.1, <b class="g">Random + Window 62.7 / 85.1 / 80.5</b>. global 포함 구성의 ablation은 없음'],
    ['l', 'no free lunch: 가장 먼 벡터 찾기는 full이 1층으로 풀지만 Õ(n) 간선 sparse는 다항적으로 많은 층이 필요함. QA 최고 구성은 random을 쓰지 않음(r = 0)']]);
  const ch = n4.top - 20 - 352, k = Math.min(1.05, (ch - 84) / 170);
  slides.push({ part: 'p2', sub: 'BigBird', short: 'BigBird', steps: 2,
    title: '경험적 sparse에는 표현력 보장이 없어\n**global로 범용 근사를 증명**했습니다',
    cues: [cue('Turing 완전', 'Turing complete 증명은 sparse encoder와 decoder를 함께 쓰고 임의 정밀도를 가정한 결과입니다')],
    foot: foot(paper('Big Bird: Transformers for Longer Sequences', 2020, '2007.14062') + ' Table 1, §3.2 · §3.4. 그래프의 random 연결 3개와 걸음 수는 예시 값. 회색 호는 경로에 쓰이지 않은 random 연결.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: '토큰 0에서 토큰 11까지 몇 걸음인가?' }, svs(60, 80, 900, 170, k, g) + svs(1100, 80, 560, 170, k, hop)) + n4.html });
}

/* ---------- PART 3 층 배치 ---------- */
mapSlide(MAPCFG, 'p3', 3, '층 배치 갈래는 window를 cache 관리로 옮기고\n**layer마다 local · global을 배치**했습니다', '층 배치 지도');
{
  const cs = 22, W = 4;
  const fig = sv(1150, 96, 480, 470,
    Gs(0, mgrid(40, 40, N16, cs, (t, s) => t - s < W ? 'am' : '', { op: .8, ax: 1 }))
    + Gs(1, [0, 1, 2, 3].map((k) => B(40 + k * 60, 398, 54, 40, NEW, 'var(--gs)', 6) + T(67 + k * 60, 424, 'slot ' + k, { z: 15, b: 700, c: 'g' })).join('') + T(300, 424, 'cache 4칸', { a: 'start', z: 17, b: 700, c: 'g' })));
  drv({ part: 'p3', sub: 'Mistral SWA: 유도', short: 'SWA 유도', steps: 3,
    title: 'cache가 문맥만큼 자라 throughput이 떨어져\n**모든 layer를 W = 4096 window와 원형 cache로** 바꿨습니다',
    head: 'window를 cache 관리로 어떻게 옮겼나?',
    rows: [[tex(String.raw`\mathcal{S}_t = \{\, s : \class{am}{t - W < s \le t} \,\},\quad W = 4096\ \ (\text{32개 layer 모두})`), 0, 104],
      [tex(String.raw`\text{cache 칸}(s) = \class{g}{s \bmod W} \;\Rightarrow\; \text{cache 크기} = W\ \ (N \text{과 무관})`), 1, 104],
      [tex(String.raw`\text{이론상 attention span} = L \cdot W = 32 \cdot 4096 = 131{,}072\ \ (\text{학습 문맥 } 8{,}192)`), 2, 104],
      [tex(String.raw`32\text{K 문맥에서 cache}:\ \ 32{,}768 \to 4{,}096 = \boxed{1/8}`), 3, 110]],
    z: 27, top: 92, lw: 1040, fig, cues: [],
    nar: [['p', 'vanilla attention은 연산이 길이의 제곱, 메모리가 토큰 수에 비례해 추론 지연이 커지고 cache 여유가 줄어 throughput이 떨어짐. 특정 선행 연구의 한계를 지목하지 않고, SWA 출처로 Sparse Transformer · Longformer를 인용'],
      ['i', 'layer마다 정보가 W칸씩 앞으로 이동하므로 <b class="g">k층 뒤에는 k·W까지 닿아</b> window 밖 토큰도 예측에 영향을 줌']],
    foot: foot(paper('Mistral 7B', 2023, '2310.06825') + '. 그림은 ' + tex(String.raw`N = 16,\ W = 4`) + ' 예시. ' + tex(String.raw`L`) + ': layer 수.') });
}
{
  const W = 4, cw = 130;
  const col = (t, i) => { const x = 90 + i * 140; let s = T(x + cw / 2, 0, 't = ' + t, { z: 19, b: 800 });
    for (let k = 0; k < W; k++) { const tok = t - ((t - k) % W + W) % W, nw = tok === t; s += B(x, 20 + k * 62, cw, 52, nw ? NEW : 'var(--soft2)', nw ? 'var(--gs)' : 'var(--soft)', 6) + T(x + cw / 2, 20 + k * 62 + 34, '토큰 ' + tok, { z: 18, b: nw ? 800 : 500, c: nw ? 'g' : 'ink' }); }
    return s; };
  const left = [0, 1, 2, 3].map((k) => T(0, 20 + k * 62 + 34, 'slot ' + k, { a: 'start', z: 17, b: 700, c: 'mute' })).join('')
    + Gs(0, col(3, 0) + col(4, 1), 0) + Gs(1, col(5, 2) + col(6, 3), 0) + Gs(2, col(7, 4) + col(8, 5), 0) + T(90, 300, '초록: 방금 쓴 칸', { a: 'start', z: 18, b: 700, c: 'g' });
  const ch0 = L(60, 300, 560, 300, 'stroke:var(--line);stroke-width:2') + L(60, 300, 60, 20, 'stroke:var(--line);stroke-width:2')
    + L(60, 300, 520, 40, 'stroke:var(--ink);stroke-width:3') + L(60, 300, 180, 232, 'stroke:var(--g);stroke-width:4') + L(180, 232, 540, 232, 'stroke:var(--g);stroke-width:4')
    + T(522, 34, 'dense: N에 비례', { a: 'end', z: 17, b: 700 }) + T(540, 222, 'SWA: W에서 멈춤', { a: 'end', z: 17, b: 800, c: 'g' })
    + T(180, 326, 'N = W', { z: 16, b: 600, c: 'mute' }) + T(560, 326, '문맥 길이 N →', { a: 'end', z: 16, b: 600, c: 'mute' }) + T(50, 30, 'cache', { a: 'end', z: 16, b: 600, c: 'mute' });
  const ns = NS([['e', '<b class="g">통제 비교 없음</b>(SWA 유무 ablation 없음). 원문 headline: 16K, W = 4096에서 수정한 FlashAttention · xFormers 구현이 vanilla attention보다 2배 빠르고, 32K에서 cache 메모리가 8배 줄며 품질 영향이 없다고 씀(근거 수치 없음)'],
    ['l', '131,072는 이론상 span이고 학습 문맥은 8,192이며, long-context 벤치마크 결과가 없음. 후속 논문이 Mistral SWA의 한계를 직접 지목한 문장은 찾지 못함(미확인)']], [880, 800]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 96) / 330);
  slides.push({ part: 'p3', sub: 'Mistral SWA', short: 'Mistral SWA', steps: 2,
    title: 'W칸 원형 버퍼로 cache를 문맥 길이와 떼어 냈지만\n**품질을 지킨다는 통제 비교는 없습니다**',
    cues: [],
    foot: foot(paper('Mistral 7B', 2023, '2310.06825') + '. 왼쪽은 ' + tex(String.raw`W = 4`) + ' 예시. 오른쪽 곡선은 모양만 보인 개형.'),
    body: cardS({ x: 120, y: 352, w: 1040, h: ch, d: .2, cls: 'gl', head: '토큰이 들어올 때 cache 4칸은 어떻게 바뀌나?' }, svs(40, 90, 960, 320, k, left))
      + cardS({ x: 1190, y: 352, w: 610, h: ch, d: .4, head: '문맥이 길어질 때 cache 크기' }, svs(10, 96, 590, 340, k, ch0)) + ns.html });
}
{
  const cs = 22, W = 5;
  const fig = sv(1150, 96, 480, 470,
    Gs(0, mgrid(40, 40, N16, cs, (t, s) => t - s < W + 4 ? 'am' : '', { op: .8, ax: 1 }))
    + Gs(1, mgrid(40, 40, N16, cs, (t, s) => t - s < W + 4 ? '' : 'ink', { op: .15, ov: 1 }) + T(40, 420, '흐린 칸: window 밖으로 밀려난 key', { a: 'start', z: 17, b: 600, c: 'mute' }))
    + Gs(2, mgrid(40, 40, N16, cs, (t, s) => s < 4 && t - s >= W + 4 ? 'g' : '', { op: .9, ov: 1 }) + T(40, 448, '초록: 다시 넣은 sink 4칸', { a: 'start', z: 17, b: 700, c: 'g' })));
  drv({ part: 'p3', sub: 'StreamingLLM: 통념과 반례', short: 'Sink 유도', steps: 3,
    title: '통념: 최근 KV window만 남기면 된다\n→ StreamingLLM: **처음 토큰이 빠지면 PPL 3359**로 무너집니다',
    head: 'window에서 처음 토큰이 빠지면 무엇이 깨지나?',
    rows: [[tex(String.raw`o_t = \sum_{s \in \mathcal{S}_t} \frac{\exp(\class{dl_1_d}{q_t^\top} \class{dl_d_1}{k_s})}{\underbrace{\textstyle\sum_{u \in \mathcal{S}_t} \exp(\class{dl_1_d}{q_t^\top} \class{dl_d_1}{k_u})}_{\text{처음 토큰이 큰 몫}}}\, \class{dl_d_1}{v_s}`), 0, 230],
      [tex(String.raw`\mathcal{S}_t = \{\, t - W < s \le t \,\}:\ \ \text{처음 토큰이 빠지면 분모가 무너짐}\ \Rightarrow\ \text{PPL } 3359.95`), 1, 66],
      [tex(String.raw`\mathcal{S}_t = \class{g}{\{0, 1, 2, 3\}} \cup \{\, t - W + 4 < s \le t \,\}\ \Rightarrow\ \text{PPL } \class{g}{9.59}`), 2, 66],
      [tex(String.raw`\text{위치는 cache 안 순서로 다시 매김}:\ [0,1,2,3,\,10,\dots,15] \to [0,\dots,9]`), 3, 70]],
    z: 26, top: 84, lw: 1040, fig, cues: [cue('이후 모델', 'DeepSeek-V4 CSA도 softmax 분모에 더하는 학습 가능한 sink logit을 둡니다')],
    nar: [['p', '통념: 최근 KV만 남기는 window attention이 "직관적 접근"(원문은 Longformer에 귀속). 그러나 <b class="g">full attention으로 학습한 모델</b>에 window cache를 씌우면 처음 토큰 KV가 밀려나는 순간 무너짐(Llama-2-13B, PG19 65K에서 PPL 5158). dense는 사전학습 길이를 넘으면 실패'],
      ['i', 'softmax 합이 1이라 모델은 쓸모없는 attention을 버릴 곳이 필요하고, 모든 뒤 토큰에게 보이는 처음 토큰이 그 <b class="g">sink</b>로 학습됨. sink KV를 내보내면 분모가 무너짐']],
    foot: foot(paper('Efficient Streaming Language Models with Attention Sinks', 2023, '2309.17453') + '. 식의 PPL은 Llama-2-7B, cache 0+4096과 4+4092. 그림은 ' + tex(String.raw`N = 16`) + ', window 9칸 예시.') });
}
{
  /* 원리 장: cache 칸 수는 같고 처음 4칸만 다르다 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const slot = (k, tok, c) => (c === 'g' ? kc(24 + k * 62, 64, 56, 56, 'a', String(tok)) : B(24 + k * 62, 64, 56, 56, c === 'am' ? SUB : 'var(--soft2)', c === 'am' ? 'var(--soft)' : 'var(--soft)', 6) + T(52 + k * 62, 99, String(tok), { z: 17, b: 700, c: c === 'am' ? 'amber' : 'ink' }));
  const gone = (toks) => toks.map((tok, k) => kc(24 + k * 62, 190, 56, 56, 'x') + T(52 + k * 62, 225, String(tok), { z: 17, b: 600, c: 'mute' })).join('');
  const B2 = lt(30, 'cache 12칸 예시 · 숫자 = 칸에 남은 토큰 (t = 23)') + [...Array(12).keys()].map((k) => slot(k, 12 + k, 'am')).join('')
    + lt(170, '밀려난 토큰') + gone([0, 1, 2, 3]) + lt(290, '처음 토큰이 빠지면 softmax 분모가 무너짐', 'ink', 20) + lt(340, 'sink 0 + 최근 4,096칸', 'amber', 21);
  const A2 = lt(30, 'cache 12칸 예시 · 숫자 = 칸에 남은 토큰 (t = 23)') + [...Array(12).keys()].map((k) => (k < 4 ? slot(k, k, 'g') : slot(k, 12 + k, ''))).join('')
    + lt(170, '밀려난 토큰') + gone([12, 13, 14, 15]) + lt(290, '처음 4토큰이 sink로 남아 분모를 받침', 'ink', 20) + lt(340, 'sink 4 + 최근 4,092칸', 'g', 21);
  principle({ part: 'p3', sub: 'StreamingLLM: 같은 cache 크기', short: 'Sink 그림',
    title: '같은 cache 4,096칸에서 처음 4칸만 sink로 남기면\n**PPL이 3359.95에서 9.59로** 돌아옵니다', metric: 'PPL (작을수록 좋음)',
    B: { h: 'window: 최근 토큰만', fig: B2, v: 3359.95, t: '3359.95' }, A: { h: 'StreamingLLM: sink 4 + window', fig: A2, v: 9.59, t: '9.59' },
    keep: 'Llama-2-7B, PG19 400K 토큰, cache 합 4,096칸은 그대로이고 처음 4칸을 sink로 남긴 것만 다릅니다',
    foot: foot(paper('Efficient Streaming Language Models with Attention Sinks', 2023, '2309.17453') + ' Table 2. 그림은 cache 12칸 예시. 막대는 같은 표의 cache 0 + 4,096 대 4 + 4,092이고 0에서 시작.') });
}
{
  const PP = [['0개', 3359.95], ['1개', 11.88], ['2개', 10.51], ['4개', 9.59], ['8개', 9.54]];
  const bars = PP.map((p, i) => { const y = 20 + i * 66, big = p[1] > 100, w = big ? 520 : p[1] / 12 * 460, on = i === 3;
    return T(0, y + 28, '처음 ' + p[0], { a: 'start', z: 20, b: 700, c: on ? 'g' : 'ink' }) + '<rect x="130" y="' + y + '" width="' + w.toFixed(1) + '" height="40" rx="5" style="fill:' + (big ? 'var(--amber)' : on ? 'var(--g)' : 'var(--soft2)') + '"/>'
      + (big ? '<rect x="560" y="' + (y - 4) + '" width="16" height="48" style="fill:var(--card)"/>' : '') + T(130 + w + 14, y + 28, String(p[1]), { a: 'start', z: 20, b: on || big ? 800 : 600, c: on ? 'g' : big ? 'amber' : 'ink' }); }).join('')
    + T(130, 360, '막대 길이: PPL (0개는 축을 잘라 그림)', { a: 'start', z: 16, b: 500, c: 'mute' });
  const slots = [...Array(12).keys()].map((k) => { const sink = k < 4; return B(k * 62, 0, 56, 56, sink ? NEW : SUB, sink ? 'var(--gs)' : 'var(--soft)', 6) + T(k * 62 + 28, 35, String(sink ? k : 12 + k), { z: 17, b: 700, c: sink ? 'g' : 'amber' }); }).join('')
    + T(0, 90, 'sink 4칸 (토큰 0~3)', { a: 'start', z: 17, b: 800, c: 'g' }) + T(248, 90, '최근 window 8칸 (토큰 16~23)', { a: 'start', z: 17, b: 800, c: 'amber' });
  const ns = NS([['e', '통제 비교(PG19 400K 토큰, Llama-2-7B, cache 합 4096): 처음 토큰 0 / 1 / 2 / 4 / 8개에서 PPL 3359.95 / 11.88 / 10.51 / <b class="g">9.59</b> / 9.54. 처음 4토큰을 줄바꿈 토큰으로 바꿔도 5.60(원래 5.40, 13B, 65K)이라 sink는 의미가 아니라 위치 덕'],
    ['l', 'context window를 늘리거나 장기 기억을 주지 못해 cache 밖 정보는 쓰지 못하고, cache를 키워도 PPL이 꾸준히 낮아지지 않음(Llama-2-7B 4+2044에서 9.08, 4+4092에서 9.59). MoBA는 sink · window를 과제 특화된 사전 정의 구조라고 지목']], [900, 780]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 90) / 370);
  slides.push({ part: 'p3', sub: 'StreamingLLM', short: 'StreamingLLM',
    title: '처음 4토큰만 남기면 PPL이 9.59로 돌아오지만\n**cache 밖 정보는 여전히 쓰지 못합니다**',
    cues: [],
    foot: foot(paper('Efficient Streaming Language Models with Attention Sinks', 2023, '2309.17453') + ' Table 1 · 2 · 6. 위 cache 그림은 ' + tex(String.raw`t = 23`) + ' 예시.'),
    body: cardS({ x: 120, y: 352, w: 860, h: ch, d: .2, cls: 'gl', head: '처음 몇 토큰을 남겨야 하나? (Llama-2-7B)' }, svs(40, 84, 800, 370, k, bars))
      + cardS({ x: 1010, y: 352, w: 790, h: ch, d: .4, head: 'cache = sink + 최근 window' }, sv(30, 110, 740, 120, slots)) + ns.html });
}
{
  const lay = (pat, n) => [...Array(n).keys()].map((i) => { const g = pat[i % pat.length] === 'G', y = (n - 1 - i) * 30; return B(0, y, 120, 26, g ? 'var(--ink)' : SUB, g ? 'var(--soft2)' : 'var(--soft)', 5) + T(60, y + 19, g ? 'global' : 'local', { z: 15, b: g ? 800 : 600, c: g ? 'ink' : 'amber' }); }).join('');
  const fig = sv(1180, 100, 440, 440,
    Gs(1, T(60, 0, 'Gemma 2', { z: 18, b: 800 }) + '<g transform="translate(0,16)">' + lay('LG', 12) + '</g>')
    + Gs(2, T(260, 0, 'Gemma 3', { z: 18, b: 800, c: 'g' }) + '<g transform="translate(200,16)">' + lay('LLLLLG', 12) + '</g>')
    + Gs(2, T(0, 420, '아래가 layer 1. 12층만 그림', { a: 'start', z: 16, b: 500, c: 'mute' })));
  drv({ part: 'p3', sub: 'Gemma 2 → 3: 유도', short: 'Gemma 유도', steps: 3,
    title: '긴 문맥에서 KV가 폭증해 window를 일부 layer에만 두고\n**global layer만 전체 KV를 갖게** 했습니다',
    head: 'window를 일부 layer에만 두면?',
    rows: [[tex(String.raw`\mathcal{S}^{(\ell)}_t = \{\, s : t - W < s \le t \,\}\qquad (\text{모든 } \ell \text{이 window})`), 0, 100],
      [tex(String.raw`\mathcal{S}^{(\ell)}_t = \begin{cases} \{\, s : t - W < s \le t \,\} & \ell:\ \text{local} \\ \{\, s : s \le t \,\} & \ell:\ \class{g}{\text{global}} \end{cases}\quad \text{Gemma 2: 1:1},\ W = 4096`), 1, 150],
      [tex(String.raw`\text{Gemma 3: local : global} = \class{g}{5 : 1},\ \ W = \class{g}{1024}`), 2, 96],
      [tex(String.raw`\text{KV} \;\propto\; \class{g}{G} \cdot N \;+\; L_{\text{local}} \cdot W`), 3, 100]],
    z: 26, top: 84, lw: 1040, fig, cues: [],
    nar: [['p', 'Gemma 2 원문은 local-global 교대를 Longformer(Beltagy 2020)에서 가져온 기존 기법으로만 소개하고 막힌 지점을 쓰지 않음(미확인). Gemma 3: 긴 문맥에서 KV cache 메모리가 폭증해, 2B · 32K에서 global-only 구성의 KV가 모델 메모리 대비 <b class="g">60%</b>'],
      ['i', '(Gemma 3) 긴 문맥은 global layer만 보면 되므로, local 비율을 올리고 window를 줄여도 perplexity는 거의 그대로이고 KV는 크게 줄어듦']],
    foot: foot(paper('Gemma 2', 2024, '2408.00118') + ' · ' + paper('Gemma 3', 2025, '2503.19786') + '. ' + tex(String.raw`G`) + ': global layer 수, ' + tex(String.raw`L_{\text{local}}`) + ': local layer 수.') });
}
{
  const bar = (y, lab, v, txt, c) => T(0, y + 30, lab, { a: 'start', z: 20, b: 700 }) + '<rect x="300" y="' + y + '" width="' + (v * 7).toFixed(0) + '" height="44" rx="5" style="fill:' + c + '"/>' + T(300 + v * 7 + 14, y + 30, txt, { a: 'start', z: 21, b: 800, c: c === NEW ? 'g' : 'ink' });
  const kv = bar(10, 'global-only 구성', 60, '60%', 'var(--soft2)') + bar(90, '“1:3, sw=1024” 구성', 14, '15% 미만', NEW);
  const R = [['inference window', '4096', '2048', '1024'], ['validation PPL', '1.63', '1.63', '1.64']];
  const ns = NS([['e', '통제 비교(Gemma 3, 텍스트 모델): local:global을 7:1까지 올려도 PPL 영향이 작고, window를 줄여도 PPL이 거의 같으며, 2B · 32K KV가 global-only 60% 대 “1:3, sw=1024” <b class="g">15% 미만</b>. Gemma 2(9B)는 학습 후 추론 window만 4096 → 1024로 줄여도 PPL 1.63 → 1.64'],
    ['l', '128K를 넘으면 PPL이 빠르게 나빠지고, 128K RULER가 32K보다 낮음(Gemma 3 IT 27B 91.1 → 66.0). Gemma 2 원문 결론은 KV 한계를 다루지 않음']], [960, 720]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 90) / 150);
  slides.push({ part: 'p3', sub: 'Gemma 2 → 3', short: 'Gemma',
    title: 'local 위주 · W 1024로 바꾸면 KV가\n**60%에서 15% 미만으로 줄고 PPL은 그대로**입니다',
    cues: [],
    foot: foot(paper('Gemma 3', 2025, '2503.19786') + ' Fig. 3~5(2B ablation, 막대는 본문 수치) · ' + paper('Gemma 2', 2024, '2408.00118') + ' Table 10(9B).'),
    body: cardS({ x: 120, y: 352, w: 1000, h: ch, d: .2, cls: 'gl', head: '2B · 32K에서 KV cache는 모델 메모리의 몇 %인가?' }, svs(40, 90, 920, 150, k, kv))
      + cardS({ x: 1150, y: 352, w: 650, h: ch, d: .35, head: 'Gemma 2: 추론 window만 줄이면?' }, svs(30, 90, 590, 150, k,
        R.map((r, i) => r.map((c, j) => T(j ? 230 + (j - 1) * 130 : 0, 40 + i * 90, c, { a: j ? 'middle' : 'start', z: j ? 24 : 19, b: i === 0 ? 600 : 800, c: i === 1 && j === 3 ? 'g' : (i === 0 ? 'mute' : 'ink') })).join('')).join('') + L(0, 70, 590, 70, 'stroke:var(--line);stroke-width:1.5')))
      + ns.html });
}

/* ---------- PART 4 학습 가능한 선택 ---------- */
mapSlide(MAPCFG, 'p4', 4, '학습 선택 갈래는 위치 패턴 대신\n**채점과 top-k로 key를 모델 안에서** 고릅니다', '학습 선택 지도');
/* NSA: 통념을 뒤집은 논문이라 첫 장 제목에 통념과 반례를 쓴다(원문 §2 절 제목이 통념을 직접 지목) */
{
  const RW = [['Full attention', .437, 'var(--mute)', 'Full 모델 그대로'], ['H2O', .303, SUB, 'Full 모델 + 추론 때 sparse'], ['Quest', .392, SUB, 'Full 모델 + 추론 때 sparse'], ['NSA', .469, NEW, '처음부터 sparse로 학습']];
  const s = RW.map((r, i) => hbar(220, 20 + i * 92, 520, 52, r[1], .5, r[2], r[0], r[1].toFixed(3)) + T(220, 20 + i * 92 + 76, r[3], { a: 'start', z: 15, b: 600, c: 'mute' })).join('')
;
  slides.push({ part: 'p4', sub: 'NSA: 통념과 반례', short: 'NSA 통념',
    title: '통념: sparse는 학습된 모델에 추론 때 얹는 근사다\n→ NSA: **처음부터 sparse로 학습하면 Full보다** 높습니다', cues: [],
    foot: foot(paper('Native Sparse Attention', 2025, '2502.11089') + ' Table 2. 27B MoE(활성 3B), 8K 사전학습 후 32K 이어학습. H2O · Quest는 같은 sparsity로 적용.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 27B · 같은 데이터에서 LongBench 평균' }, sv(60, 100, 1060, 420, s))
      + NC(1325, 352, 475, 588, [['p', '통념: sparse는 학습된 Full attention 위에 추론 때만 얹는 근사(원문 §2 "The Illusion of Efficient Inference", "The Myth of Trainable Sparsity"). 그러면 H2O는 decode만, MInference는 prefill만 줄고, 사후 적용은 상위 20% attention이 점수의 70%만 덮어 품질을 잃음'],
        ['i', 'attention 점수는 인접 key끼리 <b class="g">block 단위로 군집</b>하므로, 연속 block 단위로 고르면 중요한 패턴을 지키면서 연속 메모리 접근과 학습을 함께 얻음']]) });
}
/* key 한 줄(t = 15, key 0~15) 위에 세 갈래를 같은 x축으로 쌓는 그림 */
{
  const cs = 20, X0 = 120, lane = (y, lab, c, body) => T(X0 - 14, y + 24, lab, { a: 'end', z: 17, b: 800, c }) + body;
  const PHI = [tex(String.raw`\varphi(K_1)`), tex(String.raw`\varphi(K_2)`), tex(String.raw`\varphi(K_3)`), tex(String.raw`\varphi(K_4)`)];
  const keys = lane(4, 'key', 'mute', strip(X0, 10, N16, cs, 34, () => 'ink', .18) + [0, 4, 8, 12].map((s) => L(X0 + s * cs - 1, 0, X0 + s * cs - 1, 52, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:4 3')).join(''));
  const cmp = lane(84, '압축', 'amber', [0, 1, 2, 3].map((b) => B(X0 + b * 4 * cs, 90, 4 * cs - 4, 34, SUB, 'var(--soft)', 6) + ML(X0 + b * 4 * cs + 2 * cs - 2, 113, PHI[b], { z: 15, c: 'amber' })).join('') + ML(X0 + 16 * cs + 12, 113, tex(String.raw`p^{\text{cmp}}_t`), { a: 'start', z: 15, c: 'amber' }));
  const slc = lane(164, '선택', 'g', strip(X0, 170, N16, cs, 34, (s) => (s >= 4 && s < 8) || (s >= 12) ? 'g' : '', .85) + T(X0 + 16 * cs + 12, 193, 'top-2 block', { a: 'start', z: 15, b: 700, c: 'g' })
    + AR(X0 + 6 * cs, 126, X0 + 6 * cs, 168, 'var(--amber)', 2) + AR(X0 + 14 * cs, 126, X0 + 14 * cs, 168, 'var(--amber)', 2));
  const win = lane(244, 'window', 'ink', strip(X0, 250, N16, cs, 34, (s) => s >= 13 ? 'ink' : '', .6) + T(X0 + 16 * cs + 12, 273, '최근 3칸', { a: 'start', z: 15, b: 600 }));
  const fig = sv(1080, 96, 560, 460, Gs(0, keys) + Gs(1, win) + Gs(2, cmp) + Gs(3, slc)
    + Gs(3, T(0, 340, 'query t = 15, block 4칸 예시', { a: 'start', z: 16, b: 500, c: 'mute' })));
  drv({ part: 'p4', sub: 'NSA: 유도', short: 'NSA 유도', steps: 3,
    title: '학습할 수 있는 sparse를 위해 dense 한 갈래를\n**압축 · 선택 · window 세 갈래와 gate로** 바꿨습니다',
    head: 'query가 볼 KV를 세 갈래로 나누면?',
    rows: [[tex(String.raw`o_t = \mathrm{Attn}\big(q_t,\ K_{\le t},\ V_{\le t}\big)\qquad (\text{dense})`), 0, 92],
      [tex(String.raw`o^*_t = \sum_{c \,\in\, \{\text{cmp},\, \text{slc},\, \text{win}\}} \class{g}{g^c_t}\, \mathrm{Attn}\big(q_t,\ \tilde K^c_t,\ \tilde V^c_t\big),\quad g^c_t = \sigma\big(\mathrm{MLP}(x_t)\big)`), 1, 112],
      [tex(String.raw`\class{am}{\tilde K^{\text{cmp}}_t} = \big\{\varphi(k_{id+1\,:\,id+l})\big\},\quad p^{\text{cmp}}_t = \mathrm{softmax}\big(q_t^\top \tilde K^{\text{cmp}}_t\big)\quad (l = 32,\ d = 16)`), 2, 100],
      [tex(String.raw`\mathcal{I}_t = \mathrm{TopK}_{n}\Big(\class{g}{\textstyle\sum_{h \in \text{그룹}}} p^{\text{slc},(h)}_t\Big),\ \ \tilde K^{\text{slc}}_t = \mathrm{Cat}\{k_{il'+1\,:\,(i+1)l'}\}\quad (l' = 64,\ n = 16)`), 3, 120]],
    z: 25, top: 84, lw: 960, fig, cues: [cue('점수 재사용', '선택 갈래는 압축 갈래의 점수 ' + tex(String.raw`p^{\text{cmp}}_t`) + '를 block 점수로 재사용합니다')],
    foot: foot(paper('Native Sparse Attention', 2025, '2502.11089') + '. 선택 block 16개에는 첫 block 1개와 최근 block 2개가 고정으로 들어가고, window ' + tex(String.raw`w = 512`) + '.') });
}
{
  // dims: 상자 아래 손글씨 크기
  const bx = (x, y, w, lab, c, dims) => B(x, y, w, 50, c === 'g' ? NEW : c === 'am' ? SUB : 'var(--soft2)', c === 'g' ? 'var(--gs)' : 'var(--soft)', 8) + ML(x + w / 2, y + 32, lab, { z: 18, c: c === 'am' ? 'amber' : (c || 'ink') }) + (dims ? dimsvg(x + w / 2, y + 80, dims, 24) : '');
  const ys = [20, 150, 280], lab = [['압축', 'am', ['(s\u2212l)/d', 'd-k'], '4,094'], ['선택', 'g', ["n.l'", 'd-k'], '1,024'], ['window', 'ink', ['w', 'd-k'], '512']];
  const GT = [tex(String.raw`g^{\text{cmp}}_t`), tex(String.raw`g^{\text{slc}}_t`), tex(String.raw`g^{\text{win}}_t`)];
  let f = bx(0, 150, 150, [tex(String.raw`K, V`), ' cache'], '', ['s', 'd-k']);
  lab.forEach((r, i) => { f += AR(150, 175, 238, ys[i] + 25, 'var(--mute)', 2) + bx(240, ys[i], 230, r[0], r[1], r[2]) + AR(470, ys[i] + 25, 538, ys[i] + 25, 'var(--mute)', 2) + bx(540, ys[i], 150, 'Attn', '') + AR(690, ys[i] + 25, 758, 160 + i * 15, 'var(--mute)', 2)
    + T(590, ys[i] - 8, '× ' , { a: 'start', z: 17, b: 700, c: 'g' }) + ML(607, ys[i] - 8, GT[i], { a: 'start', z: 15, c: 'g' }); });
  f += bx(760, 143, 110, [tex(String.raw`\Sigma \to o_t`)], 'g');
  const rd = [['dense', 65536, 'var(--soft2)', 'ink'], ['압축 4,094', 4094, 'var(--amber)', 'amber'], ['선택 1,024', 1024, 'var(--g)', 'g'], ['window 512', 512, 'var(--ink)', 'ink']];
  let x = 0; const bar = T(0, 20, 'decode 한 스텝에 읽는 토큰 수 (64K)', { a: 'start', z: 18, b: 700 })
    + '<rect x="0" y="40" width="560" height="36" rx="5" style="fill:var(--soft2)"/>' + T(560, 100, 'dense 65,536', { a: 'end', z: 17, b: 600 });
  const nsa = rd.slice(1).map((r) => { const w = r[1] / 65536 * 560, s = '<rect x="' + x.toFixed(1) + '" y="130" width="' + w.toFixed(1) + '" height="36" style="fill:' + r[2] + '"/>'; x += w; return s; }).join('')
    + T(x + 12, 156, 'NSA 5,632 → 11.6배 적음', { a: 'start', z: 18, b: 800, c: 'g' }) + T(0, 196, '압축 4,094 · 선택 1,024 · window 512', { a: 'start', z: 16, b: 600, c: 'mute' });
  const ns = NS([['e', '통제 비교(27B MoE · 활성 3B, 같은 데이터로 Full과 NSA를 8K 사전학습 후 32K 이어학습): LongBench 평균 <b class="g">0.469</b> 대 Full 0.437, 일반 벤치 9종 평균 0.456 대 0.443, 64K needle 전 위치 정답, AIME24(SFT, 16K) 0.146 대 0.092'],
    ['l', '원문에 Limitations 절이 없음. 짧은 시퀀스에서는 효율 이점을 다 살리지 못할 수 있고 block 군집의 원인은 추가 연구가 필요하다고 씀. 세 갈래별 ablation은 없음']], [960, 720]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 90) / 420);
  slides.push({ part: 'p4', sub: 'NSA', short: 'NSA',
    title: 'NSA는 64K decode에서 5,632칸만 읽어\n**메모리 접근 기준 11.6배** 줄였습니다',
    cues: [cue('kernel', '64K에서 attention kernel이 Triton FlashAttention-2 대비 forward 9.0배, backward 6.0배 빨랐습니다')],
    foot: foot(paper('Native Sparse Attention', 2025, '2502.11089') + ' Table 4(메모리 접근량으로 계산한 기대 속도 향상, 실측 지연 아님). 압축 칸 ' + tex(String.raw`\lfloor (65536 - 32)/16 \rfloor = 4{,}094`) + ', 합 ' + tex(String.raw`4094 + 1024 + 512 = 5{,}630 \approx 5{,}632`) + '(원문 값), ' + tex(String.raw`65536 / 5632 = 11.6`) + '.'),
    body: cardS({ x: 120, y: 352, w: 980, h: ch, d: .2, cls: 'gl', head: '세 갈래를 어떻게 합치나? (텐서 shape)' }, svs(50, 84, 900, 420, k, f))
      + cardS({ x: 1125, y: 352, w: 675, h: ch, d: .4, head: '무엇을 덜 읽나?' }, svs(40, 96, 600, 220, Math.min(1, (ch - 96) / 220), bar + nsa)) + ns.html });
}
{
  const cs = 22, B4 = 4, pick = (t) => { const b = Math.floor(t / B4); return b ? (t * 3 + 1) % b : -1; };
  const fig = sv(1150, 96, 480, 470,
    Gs(0, mgrid(40, 40, N16, cs, () => 'ink', { op: .1, ax: 1 }) + [4, 8, 12].map((s) => L(40 + s * cs - 1, 30, 40 + s * cs - 1, 40 + N16 * cs, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:4 3')).join(''))
    + Gs(2, mgrid(40, 40, N16, cs, (t, s) => Math.floor(s / B4) === Math.floor(t / B4) ? 'am' : '', { op: .85, ov: 1 }))
    + Gs(1, mgrid(40, 40, N16, cs, (t, s) => Math.floor(s / B4) === pick(t) ? 'g' : '', { op: .85, ov: 1 }))
    + Gs(3, T(40, 420, '초록: 고른 과거 block, 호박색: 현재 block', { a: 'start', z: 16, b: 600 })));
  drv({ part: 'p4', sub: 'MoBA: 유도', short: 'MoBA 유도', steps: 3,
    title: 'sink · window 같은 사전 정의 구조 대신\n**query가 block을 MoE expert처럼** 고릅니다',
    head: 'block을 어떻게 고르나?',
    rows: [[tex(String.raw`I_i = \big[\,(i-1)B + 1,\ iB\,\big],\qquad i = 1, \dots, N/B`), 0, 92],
      [tex(String.raw`s_i = \big\langle\, q,\ \class{g}{\mathrm{mean\_pool}\big(K[I_i]\big)} \,\big\rangle\qquad (\text{추가 파라미터 없음})`), 1, 100],
      [tex(String.raw`g_i = \mathbf{1}\big[\, s_i \in \mathrm{Topk}(\{s_j\},\ k) \,\big],\qquad \mathcal{S}_t = \bigcup_{g_i = 1} I_i`), 2, 104],
      [tex(String.raw`\text{미래 block: } s_i = -\infty,\qquad \class{am}{\text{현재 block은 항상 포함}} + \text{causal mask}`), 3, 100]],
    z: 26, top: 92, lw: 1040, fig, cues: [cue('MoE와 대응', '현재 block은 MoE의 shared expert에 해당합니다')],
    nar: [['p', 'sink(StreamingLLM) · sliding window(Longformer) 같은 사전 정의 구조는 과제 특화라 일반화를 해칠 수 있고, 추론 때만 쓰는 동적 sparse(Quest · MInference)는 학습 비용을 못 줄이며, 선형 attention은 기존 모델 전환 비용이 큼'],
      ['i', 'MoE 라우팅을 attention에 옮겨 <b class="g">query가 스스로 block을 고르게</b> 하면("less structure") sink · window는 특수한 경우가 되고, 추가 파라미터 없이 full attention과 자유롭게 전환할 수 있음']],
    foot: foot(paper('MoBA: Mixture of Block Attention for Long-Context LLMs', 2025, '2502.13189') + '. 그림은 ' + tex(String.raw`N = 16,\ B = 4,\ k = 2`) + '(현재 block 포함) 예시. 고른 block은 예시 값.') });
}
{
  /* 원리 장: query t = 15가 읽는 key. block 4칸, k = 2(현재 block 포함), 점수는 MoBA 장의 예시 값 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), cw = 44, bx = (b) => 24 + b * 4 * cw;
  const am = (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" style="fill:' + SUB + ';fill-opacity:.3;stroke:' + SUB + ';stroke-width:1.5"/>';
  const lab = (b, t, c) => T(bx(b) + 2 * cw - 2, 76, t, { z: 16, b: 700, c: c || 'mute' });
  const B3 = lt(30, 'query t = 15 · key 16개 = block 4개 (B = 4) 예시') + [0, 1, 2, 3].map((b) => lab(b, 'block ' + (b + 1)) + am(bx(b), 90, 4 * cw - 6, 50)).join('')
    + lt(190, 'query가 앞 key를 모두 읽음', 'ink', 20) + lt(226, 'RULER 128K: key 131,072개 전부') + lt(340, '연산 · 읽기가 문맥 길이에 비례', 'amber', 21);
  const A3 = lt(30, 'query t = 15 · key 16개 = block 4개 (B = 4) 예시') + lab(0, '선택 s = 0.61', 'g') + lab(1, 's = 0.12') + lab(2, 's = 0.30') + lab(3, '현재 block', 'g')
    + kc(bx(0), 90, 4 * cw - 6, 50, 'a') + kc(bx(1), 90, 4 * cw - 6, 50, 'x') + kc(bx(2), 90, 4 * cw - 6, 50, 'x') + kc(bx(3), 90, 4 * cw - 6, 50, 'a')
    + lt(190, 'block 평균 key와 q의 내적으로 block을 고름', 'ink', 20) + lt(226, 'RULER 128K: 4,096 × 12 = 49,152개만 (62.5% 건너뜀)') + lt(340, '현재 block은 항상, 나머지는 점수 상위', 'g', 21);
  principle({ part: 'p4', sub: 'MoBA: 읽는 block', short: 'MoBA 그림',
    title: 'key를 모두 읽지 않고 block을 골라 읽어도\n**RULER 128K는 0.7849 → 0.7818**입니다', metric: 'RULER 128K (클수록 좋음)',
    B: { h: 'Full: 앞 key 전부', fig: B3, v: .7849, t: '0.7849' }, A: { h: 'MoBA: 현재 block + top-k block', fig: A3, v: .7818, t: '0.7818' },
    keep: '같은 Llama-3.1-8B를 같은 레시피로 1M까지 이어학습했고, MoBA 쪽도 마지막 3층과 생성 단계는 Full입니다',
    foot: foot(paper('MoBA', 2025, '2502.13189') + ' Table 2. 그림은 ' + tex(String.raw`N = 16,\ B = 4,\ k = 2`) + '(현재 block 포함) 예시이고 점수 ' + tex(String.raw`s_i`) + '는 예시 값. ' + tex(String.raw`4{,}096 \times 12 = 49{,}152`) + ', ' + tex(String.raw`1 - 49{,}152 / 131{,}072 = 62.5\%`) + '. 막대는 같은 표의 RULER@128K(block 4,096 · top-12)이고 0에서 시작.') });
}
{
  const Q = [[7, [0.42]], [11, [0.18, 0.55]], [15, [0.61, 0.12, 0.30]]];
  const col = (q, i) => { const x = i * 340, b = Math.floor(q[0] / 4), best = q[1].indexOf(Math.max.apply(null, q[1]));
    let s = T(x + 130, 0, 'query t = ' + q[0], { z: 20, b: 800 });
    for (let k = 0; k < 4; k++) { const y = 30 + (3 - k) * 70, fut = k > b, cur = k === b;
      s += T(x, y + 30, 'block ' + (k + 1), { a: 'start', z: 16, b: 600, c: 'mute' });
      if (fut) s += B(x + 80, y, 200, 44, 'var(--soft2)', 'none', 6, 1) + T(x + 180, y + 29, '미래: −∞', { z: 18, b: 500, c: 'mute' });
      else if (cur) s += B(x + 80, y, 200, 44, SUB, 'var(--soft)', 6) + T(x + 180, y + 29, '현재 block: 항상', { z: 18, b: 700, c: 'amber' });
      else { const v = q[1][k], on = k === best; s += '<rect x="' + (x + 80) + '" y="' + y + '" width="' + (v * 200).toFixed(0) + '" height="44" rx="6" style="fill:' + (on ? 'var(--g)' : 'var(--soft2)') + '"/>' + T(x + 90 + v * 200, y + 29, (on ? '선택 ' : '') + 's = ' + v.toFixed(2), { a: 'start', z: 18, b: on ? 800 : 500, c: on ? 'g' : 'ink' }); } }
    return s; };
  const R = [['설정', 'block × top-k', '건너뛴 비율'], ['8K 학습', '512 × 3', '81.25%'], ['1M 이어학습', '4,096 × 12', '95.31%'], ['RULER 128K', '4,096 × 12', '62.5%']];
  const ns = NS([['e', '통제 비교(Llama-3.1-8B를 1M까지 이어학습, 같은 레시피): RULER@128K MoBA <b class="g">0.7818</b> 대 Full 0.7849, LongBench@32K 0.4828 대 0.4821. 조건: block 4096 · top-12, 마지막 3층은 Full, 생성 단계는 Full로 전환. scaling law(568M~2.1B, 8K)에서 검증 loss 차이 1e-3 안'],
    ['l', 'MoBA만 쓰면 끝 토큰 loss가 Full보다 높아 마지막 층이나 학습 끝 10%를 Full로 섞어야 하고, SFT에서 결과가 나쁠 때가 있음. MSA는 큰 block을 평균 key로 채점하고 LM 손실로만 학습한다고 지목']], [960, 720]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 90) / 330);
  slides.push({ part: 'p4', sub: 'MoBA', short: 'MoBA', steps: 2,
    title: 'MoBA는 현재 block과 top-k block만 읽고\n**RULER 128K에서 Full과 0.003 차이**입니다',
    cues: [],
    foot: foot(paper('MoBA', 2025, '2502.13189') + ' Table 1 · 2. 왼쪽 점수 ' + tex(String.raw`s_i`) + '는 예시 값이고 ' + tex(String.raw`B = 4,\ k = 2`) + '. 건너뛴 비율 ' + tex(String.raw`= 1 - Bk/N`) + ', 예: ' + tex(String.raw`1 - 4096 \cdot 12 / 2^{20} = 95.31\%`) + '. ' + tex(String.raw`0.7849 - 0.7818 = 0.0031`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: ch, d: .2, cls: 'gl', head: 'query가 뒤로 갈수록 고르는 block은?' }, svs(40, 84, 1030, 330, k, Gs(0, col(Q[0], 0), 0) + Gs(1, col(Q[1], 1), 0) + Gs(2, col(Q[2], 2), 0)))
      + table(1245, 352, [180, 190, 145], R, Math.min(100, (ch - 24) / 4), 19, (i, j) => j === 2 && i > 0, .45) + ns.html });
}
{
  const cs = 22, sel = (t) => [0, t, (t * 7 + 3) % (t + 1), (t * 5 + 1) % (t + 1)];
  const fig = sv(1150, 96, 480, 470,
    Gs(0, mgrid(40, 40, N16, cs, (t, s) => Math.floor(s / 4) === Math.floor(t / 4) || Math.floor(s / 4) === (t > 3 ? (t * 3 + 1) % Math.floor(t / 4) : -1) ? 'ink' : '', { op: .25, ax: 1 }) + T(40, 420, '회색: block 단위 선택 (MoBA식, 비교용)', { a: 'start', z: 16, b: 600, c: 'mute' }))
    + Gs(2, mgrid(40, 40, N16, cs, (t, s) => sel(t).indexOf(s) >= 0 ? 'g' : '', { op: .9, ov: 1 }) + T(40, 448, '초록: DSA의 토큰 선택 (행마다 4칸)', { a: 'start', z: 16, b: 700, c: 'g' })));
  drv({ part: 'p4', sub: 'DSA: 유도', short: 'DSA 유도', steps: 3,
    title: '긴 시퀀스에서 dense가 비효율이라 기존 checkpoint에\n**가벼운 indexer를 증류해 토큰 top-k를** 고릅니다',
    head: 'attention 밖의 가벼운 경로로 토큰마다 채점하면?',
    rows: [[tex(String.raw`s_i = \big\langle q_t,\ \mathrm{mean\_pool}(K[I_i]) \big\rangle\qquad (\text{비교: block 단위, attention의 } q, K)`), 0, 84],
      [tex(String.raw`I_{t,s} = \sum_{j=1}^{H^I} \class{g}{w^I_{t,j}}\, \mathrm{ReLU}\big(\class{g}{\class{dl_d~I_1}{q^{I}_{t,j}}} \cdot \class{g}{\class{dl_d~I_1}{k^{I}_s}}\big)\qquad (\text{작은 head 수, FP8})`), 1, 160],
      [tex(String.raw`\mathcal{S}_t = \big\{\, s : I_{t,s} \in \mathrm{Top}\text{-}k(I_{t,:}) \,\big\},\ \ \class{g}{k = 2048},\qquad u_t = \mathrm{Attn}\big(h_t,\ \{c_s\}_{s \in \mathcal{S}_t}\big)`), 2, 92],
      [tex(String.raw`\mathcal{L}^I = \sum_t D_{\mathrm{KL}}\big(p_{t,:} \,\|\, \mathrm{softmax}(I_{t,:})\big),\quad p_{t,:} = \text{모든 head attention 합의 L1 정규화}`), 3, 90]],
    z: 25, top: 84, lw: 1040, fig, cues: [],
    nar: [['p', 'vanilla attention의 긴 시퀀스 비효율이 배포와 post-training 확장을 막음. 원문은 NSA를 kernel 효율 근거로만 인용하고 한계를 지목하지 않으며, MoBA는 인용하지 않음'],
      ['i', '(원문 명시 문장 없음, §2.1 구성 종합) dense attention 분포를 KL로 따라 하도록 가벼운 indexer를 학습해 top-k를 고르면, <b class="g">기존 dense checkpoint에 이어학습으로 이식</b>하면서 core attention을 O(Lk)로 줄임']],
    foot: foot(paper('DeepSeek-V3.2', 2025, '2512.02556') + '. ' + tex(String.raw`c_s`) + ': MLA의 KV latent(MQA mode). 첫 줄 block 점수는 비교용. 그림은 ' + tex(String.raw`N = 16,\ k = 4`) + ' 예시.') });
}
{
  // shp: 상자 아래 글(TeX) 또는 손글씨 크기 배열. sym을 주면 크기 왼쪽에 기호를 둔다
  const bx = (x, y, w, lab, c, shp, sym) => B(x, y, w, 50, c === 'g' ? NEW : c === 'bl' ? BLUE : 'var(--soft2)', c === 'g' ? 'var(--gs)' : c === 'bl' ? 'var(--bs)' : 'var(--soft)', 8) + ML(x + w / 2, y + 32, lab, { z: 18, c: c === 'am' ? 'amber' : (c || 'ink') })
    + (Array.isArray(shp) ? (sym ? ML(x + w / 2 - 6, y + 78, sym, { a: 'end', z: 16, c: 'mute' }) + dimsvg(x + w / 2 + 6, y + 78, shp, 20, 'start') : dimsvg(x + w / 2, y + 78, shp, 20)) : shp ? ML(x + w / 2, y + 74, shp, { z: 16, c: 'mute' }) : '');
  const f = T(0, 12, 'indexer 경로', { a: 'start', z: 17, b: 800, c: 'blue' }) + T(0, 142, 'attention 경로', { a: 'start', z: 17, b: 800 })
    + bx(0, 60, 120, tex(String.raw`h_t`), '') + AR(120, 85, 168, 45, 'var(--mute)', 2) + AR(120, 85, 168, 175, 'var(--mute)', 2)
    + bx(170, 20, 200, [tex(String.raw`q^I_t,\ w^I_t`)], 'bl', ['H~I', 'd~I']) + AR(370, 45, 418, 45, 'var(--mute)', 2)
    + bx(420, 20, 200, ['점수 ', tex(String.raw`I_{t,:}`)], 'bl', ['N']) + AR(620, 45, 668, 45, 'var(--mute)', 2)
    + bx(670, 20, 190, 'top-2048', 'g', ['2048'], tex(String.raw`\mathcal{S}_t`)) + AR(700, 70, 600, 148, 'var(--g)', 2.5)
    + bx(170, 150, 200, ['KV latent ', tex(String.raw`c`)], '', ['N', 'd-c']) + AR(370, 175, 418, 175, 'var(--mute)', 2)
    + bx(420, 150, 200, 'gather', 'g', ['2048', 'd-c']) + AR(620, 175, 668, 175, 'var(--mute)', 2)
    + bx(670, 150, 190, 'MLA (MQA mode)', '', tex(String.raw`u_t`)) + T(668, 122, '인덱스', { a: 'start', z: 15, b: 700, c: 'g' });
  const ns = NS([['e', '통제 비교(V3.1-Terminus 128K checkpoint에서 출발, 같은 데이터 분포 · 같은 post-training 레시피): 원문은 수치 표 없이 "큰 성능 저하가 관찰되지 않았다"고만 쓰고, 독립 평가 AA-LCR에서 추론 모드 <b class="g">+4점</b>'],
    ['l', 'indexer는 모든 앞 토큰을 채점해 여전히 O(L²)이고, 고르려면 모든 앞 토큰의 KV를 저장해야 함. MSA는 모든 head가 토큰 top-k 하나를 공유하는 토큰 단위 선택이 GPU 행렬 연산에 맞지 않는다고 지목']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'DSA', short: 'DSA',
    title: 'indexer가 고른 2,048토큰에만 MLA를 돌려\n**attention은 O(Nk), indexer는 O(N²)**입니다',
    cues: [cue('학습', 'dense warm-up 2.1B → sparse 943.7B 토큰으로 기존 checkpoint를 이어학습합니다')],
    foot: foot(paper('DeepSeek-V3.2', 2025, '2512.02556') + ' §2.2 · §2.3. 해설의 토큰 수: warm-up ' + tex(String.raw`1000 \times 16 \times 128\text{K} = 2.1\text{B}`) + ', sparse ' + tex(String.raw`15000 \times 480 \times 128\text{K} = 943.7\text{B}`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: '두 경로는 어디서 만나나? (텐서 shape)' }, svs(390, 90, 900, 250, Math.min(1, (ch - 100) / 250), f)) + ns.html });
}

/* ---------- PART 5 2026 선택 단위 ---------- */
mapSlide(MAPCFG, 'p5', 5, '2026 갈래는 indexer 선택을 이어받아\n**선택 단위와 layer 간 재사용**을 바꿨습니다', '선택 단위 지도');
{
  const cs = 13, X0 = 90, n = 32, lane = (y, lab, c) => T(X0 - 14, y + 22, lab, { a: 'end', z: 16, b: 800, c });
  const tok = lane(10, '토큰', 'mute') + strip(X0, 0, n, cs, 30, () => 'ink', .18);
  const dsa = lane(70, 'DSA', 'blue') + strip(X0, 60, n, cs, 30, (s) => [2, 9, 10, 17, 25, 30, 31].indexOf(s) >= 0 ? 'g' : '', .85);
  const ent = (y, m, sel, c) => { let s = ''; for (let i = 0; i < n / m; i++) { const on = sel.indexOf(i) >= 0; s += B(X0 + i * m * cs, y, m * cs - 3, 30, on ? (c === 'am' ? SUB : NEW) : 'var(--soft2)', on ? (c === 'am' ? 'var(--soft)' : 'var(--gs)') : 'var(--soft)', 5); } return s; };
  const csa = lane(130, 'CSA', 'g') + ent(120, 4, [2, 4, 7], 'g') + T(X0 + n * cs + 12, 142, 'm = 4', { a: 'start', z: 15, b: 700, c: 'g' });
  const hca = lane(190, 'HCA', 'amber') + ent(180, 16, [0, 1], 'am') + T(X0 + n * cs + 12, 202, '전부 읽음', { a: 'start', z: 15, b: 700, c: 'amber' });
  const fig = sv(1080, 100, 560, 440, Gs(0, tok + dsa) + Gs(2, csa) + Gs(3, hca)
    + Gs(3, T(0, 270, '키 32개 예시. HCA는 128 대신 16토큰으로 그림', { a: 'start', z: 15, b: 500, c: 'mute' })));
  drv({ part: 'p5', sub: 'DeepSeek-V4 CSA/HCA: 유도', short: 'CSA 유도', steps: 3,
    title: '1M 문맥에서는 attention 제곱 비용이 막아\n**KV를 1/4로 압축한 엔트리 위에서 top-k를** 고릅니다',
    head: 'DSA가 고르는 대상을 토큰에서 압축 엔트리로 바꾸면?',
    rows: [[tex(String.raw`\mathcal{S}_t = \mathrm{TopK}_s\, I_{t,s},\quad s \in \{0, \dots, t\}\qquad (\text{DSA: 토큰 } t + 1 \text{개 중})`), 0, 92],
      [tex(String.raw`C^{\text{Comp}}_i = \sum_{j} S^a_j \odot C^a_j + \sum_{j} S^b_j \odot C^b_j\qquad (\class{g}{m = 4}\text{토큰} \to \text{엔트리 1개})`), 1, 104],
      [tex(String.raw`\mathcal{S}_t = \mathrm{TopK}_i\, I_{t,i},\ \ i \le \class{g}{t/m},\ \ k = 512 / 1024\ \ \cup\ \text{SWA } 128`), 2, 100],
      [tex(String.raw`\text{HCA}:\ \ \class{am}{m' = 128}\text{토큰} \to \text{엔트리 1개},\ \ \text{top-k 없이 전부 attention}`), 3, 100]],
    z: 26, top: 90, lw: 980, fig, fh: 300, cues: [cue('겹침', '엔트리 하나는 ' + tex(String.raw`2m`) + '토큰에서 만들되 이웃과 ' + tex(String.raw`m`) + '토큰씩 겹쳐 실효 압축률은 ' + tex(String.raw`1/m`) + '입니다')],
    nar: [['p', 'vanilla attention의 제곱 비용이 초장문맥(1M)과 test-time scaling을 막음. 원문은 V3.2 DSA를 "already an efficient baseline"이라 부르고 한계를 직접 지목하지 않으며, NSA · MoBA는 인용하지 않음'],
      ['i', 'DSA의 top-k를 <b class="g">1/m로 압축한 엔트리 위에서</b> 고르면 KV와 indexer 비용이 함께 1/m로 줄고, top-k 없이 1/m′로 강하게 압축한 dense 층(HCA)을 교대로 두면 1M 문맥이 실용 범위에 들어옴']],
    foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + '. top-k는 Flash 512, Pro 1024. indexer QK는 FP4. 두 층 모두 softmax 분모에 더하는 head별 학습 sink logit을 둠(KV 엔트리 아님). 그림의 고른 엔트리는 예시 값.') });
}
{
  const bx = (x, y, w, lab, c) => B(x, y, w, 46, c === 'g' ? NEW : c === 'am' ? SUB : c === 'bl' ? BLUE : 'var(--soft2)', c === 'g' ? 'var(--gs)' : c === 'bl' ? 'var(--bs)' : 'var(--soft)', 8) + ML(x + w / 2, y + 30, lab, { z: 18, c: c === 'bl' ? 'blue' : c === 'am' ? 'amber' : (c || 'ink') });
  const row = (y, name, parts) => T(0, y + 30, name, { a: 'start', z: 19, b: 800 }) + parts;
  const r1 = row(0, 'NSA (비교)', bx(170, 0, 120, 'KV', '') + [-54, 0, 54].map((d) => AR(290, 23, 338, 23 + d, 'var(--mute)', 2) + AR(510, 23 + d, 558, 23 + d / 4, 'var(--mute)', 2)).join('') + bx(340, -54, 170, '압축 분기', 'am') + bx(340, 0, 170, '선택 분기', 'g') + bx(340, 54, 170, 'window 분기', '') + bx(560, 0, 150, 'gate 합', ''));
  const r2 = row(170, 'DSA', bx(170, 170, 120, 'KV', '') + AR(290, 193, 338, 193, 'var(--mute)', 2) + bx(340, 170, 170, 'indexer', 'bl') + AR(510, 193, 558, 193, 'var(--mute)', 2) + bx(560, 170, 150, '토큰 top-k', 'g'));
  const r3 = row(300, 'CSA', bx(170, 300, 120, 'KV', '') + AR(290, 323, 338, 323, 'var(--mute)', 2) + bx(340, 300, 170, '압축 (m=4)', 'am') + AR(510, 323, 558, 323, 'var(--mute)', 2) + bx(560, 300, 150, 'indexer', 'bl') + AR(710, 323, 758, 323, 'var(--mute)', 2) + bx(760, 300, 160, '엔트리 top-k', 'g') + T(940, 315, '+ SWA 128', { a: 'start', z: 16, b: 600 }) + T(940, 340, '+ sink logit', { a: 'start', z: 16, b: 600 }));
  const st = [...Array(8).keys()].map((i) => { const c = i % 2 === 0, y = (7 - i) * 44; return B(0, y, 150, 36, c ? NEW : SUB, c ? 'var(--gs)' : 'var(--soft)', 6) + T(75, y + 25, c ? 'CSA layer' : 'HCA layer', { z: 18, b: 700, c: c ? 'g' : 'amber' }); }).join('');
  const ns = NS([['e', '<b class="g">통제 비교 없음</b>(CSA/HCA 유무나 DSA 대비 같은 조건 비교 없음, Base 비교는 데이터 · mHC · Muon이 함께 바뀜). headline: 1M 문맥에서 V3.2 대비 단일 토큰 FLOPs · KV가 Pro <b class="g">27% · 10%</b>, Flash 10% · 7%'],
    ['l', '위험을 줄이려 검증된 구성 요소를 많이 남겨 구조가 복잡하다고 원문이 씀. CSA2는 CSA의 global KV(main KV + indexer K)가 긴 시퀀스에서 HBM을 지배한다고 지목']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'DeepSeek-V4 CSA/HCA', short: 'CSA/HCA',
    title: 'V4는 KV를 먼저 압축하고 DSA를 돌려\n**1M FLOPs를 V3.2의 27%로** 줄였습니다',
    cues: [],
    foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + ' Fig. 1, §2.3.4(Pro 수치). NSA 행은 비교용이고 V4 원문은 NSA를 인용하지 않음. 층 그림은 교대 배치 예시이고, 실제 앞 두 층은 Flash가 순수 SWA, Pro가 HCA.'),
    body: cardS({ x: 120, y: 352, w: 1200, h: ch, d: .2, cls: 'gl', head: '압축과 선택은 어떤 순서로 붙었나?' }, svs(40, 130, 1120, 400, Math.min(1, (ch - 140) / 360), r1 + r2 + r3))
      + cardS({ x: 1350, y: 352, w: 450, h: ch, d: .4, head: 'layer 배치' }, svs(150, 84, 160, 360, Math.min(1, (ch - 96) / 350), st)) + ns.html });
}
{
  const n = 16, bw = 30, G4 = [[3, 9, 14], [0, 6, 15], [2, 11, 15], [5, 8, 15]];
  const grp = (y0) => G4.map((g, r) => [...Array(n).keys()].map((b) => box(90 + b * bw, y0 + r * 38, bw, 34, g.indexOf(b) >= 0 ? 'g' : '', .85)).join('') + T(80, y0 + r * 38 + 24, '그룹 ' + (r + 1), { a: 'end', z: 15, b: 700 })).join('');
  const one = (y0) => [...Array(2 * n).keys()].map((b) => box(90 + b * bw / 2, y0, bw / 2, 34, [6, 7, 18, 19, 22, 28, 30, 31].indexOf(b) >= 0 ? 'g' : '', .85)).join('') + T(80, y0 + 24, '전체', { a: 'end', z: 15, b: 700 });
  const fig = sv(1080, 96, 600, 470,
    Gs(1, T(0, 14, 'MSA: 그룹마다 block 3개 (block 128)', { a: 'start', z: 16, b: 800 }) + grp(30))
    + Gs(2, T(0, 228, 'MSA2: 모든 head가 한 집합 (block 16)', { a: 'start', z: 16, b: 800, c: 'g' }) + one(244))
    + Gs(3, T(0, 330, '같은 칸 = 같은 key 구간. block 수는 예시', { a: 'start', z: 15, b: 500, c: 'mute' })));
  drv({ part: 'p5', sub: 'MSA → MSA2: 유도', short: 'MSA 유도', steps: 3,
    title: '토큰 단위 선택이 GPU 행렬 연산에 맞지 않아\n**MSA는 그룹별 block, MSA2는 block 16으로** 고릅니다',
    head: 'DSA의 선택을 block 단위 · 그룹 단위로 바꾸면?',
    rows: [[tex(String.raw`\mathcal{S}_t = \mathrm{TopK}_s\, I_{t,s}\qquad (\text{DSA: 모든 head가 한 토큰 집합})`), 0, 92],
      [tex(String.raw`M^{(r)}_{t,b} = \class{g}{\max_{j \in \mathcal{B}_b,\, j \le t}} S^{(r)}_{t,j},\quad \mathcal{I}^{(r)}_t = \mathrm{TopK}_b\big(M^{(r)}_{t,b},\ 16\big)\quad (\text{MSA, block 128})`), 1, 112],
      [tex(String.raw`s_b = \max_{h \le 16}\, \max_{j \in \mathcal{B}_b} s_{h,j},\quad \mathcal{I}_t = \mathrm{TopK}_b(s_b,\ 128)\quad (\text{MSA2, } \class{g}{\text{block 16}})`), 2, 112],
      [tex(String.raw`\text{indexer 입력}:\ x_n \;\to\; \class{g}{x'_{n-2}}\qquad (\text{두 layer 앞 상태로 미리 고름})`), 3, 96]],
    z: 25, top: 84, lw: 960, fig, cues: [],
    foot: foot(paper('MiniMax Sparse Attention', 2026, '2606.13392') + ' · ' + paper('MiniMax Sparse Attention 2', 2026, '2612.07395') + '. 두 방법 모두 query당 ' + tex(String.raw`16 \times 128 = 128 \times 16 = 2{,}048`) + '토큰.') });
}
{
  const n4 = N4([['p', 'head별 토큰 단위 선택은 GPU 행렬 연산에 매핑하기 어려움. DSA는 모든 query head가 토큰 top-k 하나를 공유하고, MoBA는 큰 block을 평균 key로 채점하며 indexer를 LM gradient로만 학습하고, NSA는 병렬 분기 셋을 둠'],
    ['i', '선택을 <b class="g">GQA 그룹 단위와 block 단위</b>에서 함께 하면 그룹마다 다른 장거리 패턴을 지키면서 KV 읽기가 연속이 되어 kernel 연산 강도가 올라감'],
    ['e', '통제 비교(109B · 활성 6B MoE, 3T 토큰, matched checkpoint, Full GQA 대 MSA): RULER-32K 75.0 대 <b class="g">75.7</b>, RULER-128K 72.00 대 72.12, HELMET-128K 46.53 대 45.93. 1M에서 attention FLOPs 28.4배 감소, H800 prefill 14.2배 · decode 7.6배. 그룹별 대 공유 선택 ablation은 없음'],
    ['l', 'MSA2가 네 병목을 지목: G = 16이라 MMA 타일이 덜 차 block 128이 강제되고, K · V를 따로 두는 KV head가 크며, indexer가 토큰 단위로 전체 이력을 계산 · 캐시하고, indexing과 KV fetch가 critical path에 있음']]);
  const RW = [['RULER-32K', 75.0, 75.7], ['RULER-128K', 72.00, 72.12], ['HELMET-128K', 46.53, 45.93]];
  const bars = RW.map((r, i) => { const x = i * 400; return T(x + 150, 16, r[0], { z: 18, b: 800 })
    + hbar(x + 90, 36, 220, 34, r[1], 80, 'var(--mute)', 'Full', String(r[1])) + hbar(x + 90, 80, 220, 34, r[2], 80, NEW, 'MSA', String(r[2])); }).join('');
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'MSA', short: 'MSA',
    title: '토큰 단위 선택을 GQA 그룹별 block으로 바꿔\n**Full 수준 품질에 1M FLOPs를 28배** 줄였습니다', cues: [],
    foot: foot(paper('MiniMax Sparse Attention', 2026, '2606.13392') + ' Table 2 · 3, §5.4 Fig. 4.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: '같은 checkpoint에서 Full GQA와 MSA의 장문 점수' }, svs(140, 84, 1200, 120, Math.min(1.1, (ch - 100) / 120), bars)) + n4.html });
}
{
  const lane = (y, lab) => T(0, y + 26, lab, { a: 'start', z: 16, b: 700, c: 'mute' });
  const blk = (x, y, w, lab, c) => B(x, y, w, 40, c === 'g' ? NEW : c === 'bl' ? BLUE : 'var(--soft2)', c === 'g' ? 'var(--gs)' : c === 'bl' ? 'var(--bs)' : 'var(--soft)', 6) + T(x + w / 2, y + 27, lab, { z: 18, b: 700, c: c === 'bl' ? 'blue' : c === 'g' ? 'g' : 'ink' });
  const msa = T(0, 0, 'MSA: layer n 안에서 차례로', { a: 'start', z: 18, b: 800 }) + lane(20, '계산')
    + blk(130, 20, 120, 'indexer n', 'bl') + blk(250, 20, 110, 'KV 가져옴', '') + blk(360, 20, 150, 'attention n', 'g') + blk(510, 20, 120, 'MoE n', '')
    + AR(250, 66, 250, 90, 'var(--mute)', 1.5) + T(250, 108, '선택이 끝나야 attention 시작', { z: 14, b: 600, c: 'mute' });
  const m2 = T(0, 160, 'MSA2: layer n의 선택을 layer n−2 때 미리', { a: 'start', z: 18, b: 800, c: 'g' }) + lane(180, '계산') + lane(230, '옆 줄')
    + blk(130, 180, 140, 'attn n−2', '') + blk(270, 180, 120, 'MoE n−2', '') + blk(390, 180, 120, 'layer n−1', '') + blk(510, 180, 120, 'attention n', 'g')
    + blk(270, 230, 120, 'indexer n', 'bl') + blk(390, 230, 120, 'KV 가져옴', '') + AR(510, 250, 548, 222, 'var(--g)', 2);
  const n4 = N4([['p', '이론 FLOPs를 줄여도 end-to-end 속도가 따라오지 않음. MSA indexer가 prefill의 16.6%(64K)~66.0%(1008K)를 차지하고, 앞 장의 네 병목이 남음'],
    ['i', '연산 강도는 그룹 크기 G에 비례하므로 <b class="g">MQA(G = 128)와 K = V 공유</b>로 강도를 올리고, indexer는 두 layer 앞 상태로 미리 골라 KV 로드를 critical path 밖으로 뺌'],
    ['e', '통제 비교(같은 backbone · 데이터, 소규모): MQA가 같은 compute · KV의 GQA와 같거나 낫고, lookahead를 학습 없이 넣으면 RULER-32K MK 81.80 → 70.20(학습 중 전환하면 회복). FP8 kernel TFLOP/s는 MSA 대비 prefill 4.48배 · decode <b class="g">8.00배</b>'],
    ['l', 'block 16 대 128 품질 비교와 MSA 대 MSA2 같은 조건 품질표가 없고, index-key 압축은 단일 토큰 검색 대상의 위치에 민감함']]);
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'MSA2', short: 'MSA2', steps: 1,
    title: 'FLOPs를 줄여도 속도가 따라오지 않아\n**MQA · block 16 · lookahead로** 바꿨습니다',
    cues: [],
    foot: foot(paper('MiniMax Sparse Attention 2', 2026, '2612.07395') + ' Table 1 · 5, Fig. 6 · 13. 8.00배는 kernel 처리량이고 MQA · block · lookahead별로 나누지 않음. 타임라인은 순서만 보인 개형.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: '선택을 언제 계산하나?' }, svs(60, 84, 1560, 130, Math.min(1, (ch - 96) / 130), Gs(0, msa, 0) + Gs(1, '<g transform="translate(880,-160)">' + m2 + '</g>', 0))) + n4.html });
}
{
  const cs = 24, X0 = 110, lane = (y, lab, c) => T(X0 - 14, y + 22, lab, { a: 'end', z: 16, b: 800, c });
  const KB = [tex(String.raw`\bar{k}_0`), tex(String.raw`\bar{k}_1`), tex(String.raw`\bar{k}_2`), tex(String.raw`\bar{k}_3`)];
  const fig = sv(1080, 96, 560, 470,
    Gs(0, lane(0, 'index key', 'mute') + strip(X0, 0, N16, cs, 30, () => 'ink', .2))
    + Gs(1, lane(70, 'pool', 'g') + [0, 1, 2, 3].map((b) => B(X0 + b * 4 * cs, 70, 4 * cs - 4, 30, NEW, 'var(--gs)', 5) + ML(X0 + b * 4 * cs + 2 * cs, 91, KB[b], { z: 15, c: 'g' })).join('') + [0, 1, 2, 3].map((b) => AR(X0 + b * 4 * cs + 2 * cs - 2, 32, X0 + b * 4 * cs + 2 * cs - 2, 68, 'var(--mute)', 1.5)).join(''))
    + Gs(2, lane(144, '점수', 'ink') + [.3, .8, .1, .6].map((v, b) => '<rect x="' + (X0 + b * 4 * cs + 10) + '" y="' + (180 - v * 40) + '" width="' + (4 * cs - 24) + '" height="' + (v * 40) + '" rx="3" style="fill:' + (v > .5 ? 'var(--g)' : 'var(--soft2)') + '"/>').join(''))
    + Gs(3, lane(210, 'KV 읽기', 'g') + strip(X0, 210, N16, cs, 30, (s) => (s >= 4 && s < 8) || s >= 12 ? 'g' : '', .85) + T(X0, 280, '점수 상위 2개를 토큰 4개씩으로 펼침', { a: 'start', z: 15, b: 600, c: 'mute' })));
  drv({ part: 'p5', sub: 'QSA: 유도', short: 'QSA 유도', steps: 3,
    title: 'DSA indexer의 O(n²) 채점이 문맥과 함께 커져\n**index key를 먼저 4토큰씩 묶어** 채점합니다',
    head: 'key를 채점하기 전에 묶으면?',
    rows: [[tex(String.raw`I_{t,s} = \sum_{h} \mathrm{ReLU}\big(\langle q^h_t,\ k_s \rangle\big),\quad s \le t\qquad (\text{DSA: 토큰마다 채점},\ N)`), 0, 92],
      [tex(String.raw`\hat{k}_b = \mathrm{RMSNorm}\big(\class{g}{\mathrm{AvgPool}}(k_{p_b\, :\, p_b + r - 1})\big),\qquad \class{g}{r = 4}`), 1, 100],
      [tex(String.raw`I_{t,b} = \sum_{h=1}^{4} \mathrm{ReLU}\big(\langle q^h_t,\ \bar{k}_b \rangle\big),\qquad p_b + r - 1 \le t\qquad (\text{채점 } N \to N / r)`), 2, 110],
      [tex(String.raw`\mathcal{S}_t = \mathrm{Expand}\big(\mathrm{TopK}_{K/r}\, I_{t,:}\big) \cup \text{꼬리},\qquad K = 2048 \to 512\ \text{block}`), 3, 110]],
    z: 25, top: 86, lw: 980, fig, fh: 300, cues: [cue('위치', 'block 시작 위치 하나로 RoPE를 걸어 회전 위상을 섞지 않습니다')],
    nar: [['p', 'DSA indexer는 문맥이 길어질수록 O(n²) 비용을 무시할 수 없고, IndexShare(IndexCache)는 GDN 하이브리드 구조에서 layer 간 유사도가 낮아 공유 효과가 제한됨'],
      ['i', 'key를 채점하기 전에 r토큰씩 압축하면 <b class="g">indexer가 훑는 길이 자체가 1/r</b>로 줄고, core attention은 원래 토큰 KV를 읽으며, layer 안 압축이라 layer 간 유사도에 기대지 않음']],
    foot: foot('On the Design of Qwen3.8-Next Architecture, 2026, arXiv:2608.30320. ' + tex(String.raw`\bar{k}_b`) + ': ' + tex(String.raw`\hat{k}_b`) + '에 RoPE를 건 key. 그림은 ' + tex(String.raw`N = 16`) + ' 예시.') });
}
{
  const bx = (x, y, w, lab, c) => B(x, y, w, 44, c === 'g' ? NEW : c === 'bl' ? BLUE : 'var(--soft2)', c === 'g' ? 'var(--gs)' : c === 'bl' ? 'var(--bs)' : 'var(--soft)', 7) + T(x + w / 2, y + 29, lab, { z: 18, b: 700, c: c === 'bl' ? 'blue' : c === 'g' ? 'g' : 'ink' });
  const A = (x, y) => AR(x, y + 22, x + 36, y + 22, 'var(--mute)', 2);
  const row = (y, name, a, b, c, cnt) => T(0, y + 29, name, { a: 'start', z: 19, b: 800 }) + bx(90, y, 170, a[0], a[1]) + A(260, y) + bx(300, y, 190, b[0], b[1]) + A(490, y) + bx(530, y, 190, c[0], c[1]) + T(740, y + 29, cnt, { a: 'start', z: 16, b: 700, c: 'mute' });
  const f = row(0, 'DSA', ['토큰 key', ''], ['토큰마다 채점', 'bl'], ['토큰 top-k', 'g'], '채점 N')
    + row(90, 'QSA', ['key 4개 pool', 'g'], ['block마다 채점', 'bl'], ['block top-k', 'g'], '채점 N/4');
  const lay = [...Array(8).keys()].map((i) => { const q = i % 4 === 3, y = (7 - i) * 40; return B(0, y, 140, 32, q ? NEW : 'var(--soft2)', q ? 'var(--gs)' : 'var(--soft)', 5) + T(70, y + 23, q ? 'QSA' : 'GDN', { z: 18, b: q ? 800 : 600, c: q ? 'g' : 'ink' }); }).join('');
  const ns = NS([['e', '통제 비교(35B-A3B CPT, RULER 최대 1M): QSA는 상대 indexer 지연 0.25에서 full attention 수준에 도달하고, training-aware IndexShare는 0.5에서도 그보다 낮음. full attention 대비(Qwen3.8-Flash-Next, CPT 256K): RULER 512K~1M 90.08 → <b class="g">93.00</b>, 짧은 문맥 평균 75.9 → 76.8'],
    ['l', '원문은 QSA의 한계를 쓰지 않음. 식으로 보면 indexer는 O(n²/4)로 여전히 이차이고, survey는 중요도가 block 안 일부에 몰리면 무관한 토큰도 읽는다고 block 선택 일반의 한계를 지적']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'QSA', short: 'QSA',
    title: 'pool을 채점 앞으로 옮겨 채점 수를 1/4로 줄이고\n**RULER 512K~1M이 full보다 높습니다**',
    cues: [],
    foot: foot('On the Design of Qwen3.8-Next Architecture, 2026, arXiv:2608.30320, Fig. 5, Tab. 2 · 3. 1M 문맥 커널 기준 dense 대비 prefill 7.6배, decode 4.9배. Fig. 5의 micro-block 크기별 값은 그림에만 있음. 층 그림은 8층만.'),
    body: cardS({ x: 120, y: 352, w: 1200, h: ch, d: .2, cls: 'gl', head: 'pool은 어디서 들어가나?' }, svs(40, 100, 1120, 140, Math.min(1.1, (ch - 160) / 140), f)
      + inner(40, ch - 62, 1100, 21, '주소(index key)는 4토큰 단위로 압축하고, 읽는 내용(KV)은 <b class="g">토큰 해상도</b>로 둡니다', 'b5'))
      + cardS({ x: 1350, y: 352, w: 450, h: ch, d: .4, head: 'Qwen3.8-Flash-Next 층' }, svs(155, 80, 140, 320, Math.min(1, (ch - 150) / 320), lay) + inner(30, ch - 64, 390, 18, 'GDN : QSA = 3 : 1. KV가 자라는 것은 QSA 층뿐', 'b5')) + ns.html });
}
{
  const n = 64, cs = 14, X0 = 0;
  const rowT = (y, sel) => strip(X0, y, n, cs, 30, (s) => sel.indexOf(s) >= 0 ? 'g' : '', .9);
  const rowB = (y, m, sel, c) => { let s = ''; for (let i = 0; i < n / m; i++) { const on = sel.indexOf(i) >= 0; s += B(X0 + i * m * cs, y, m * cs - 2, 30, on ? NEW : 'var(--soft2)', on ? (c ? 'var(--gs)' : 'var(--g)') : 'var(--soft)', 4); } return s; };
  const RW = [['DSA', '토큰', '2,048 토큰', rowT(0, [1, 5, 9, 14, 18, 22, 27, 31, 36, 40, 44, 49, 53, 58, 61, 63])],
    ['QSA', '4토큰 micro-block', '512 × 4', rowB(0, 4, [1, 5, 9, 15], 0)],
    ['MSA2', '16토큰 block', '128 × 16', rowB(0, 8, [2, 7], 0)],
    ['MSA', '128토큰 block (그룹별)', '16 × 128', rowB(0, 16, [3], 0)],
    ['CSA', '4토큰 압축 엔트리', '512 엔트리', rowB(0, 4, [1, 5, 9, 15], 1)]];
  const body = RW.map((r, i) => { const y = i * 96; return T(0, y + 22, r[0], { a: 'start', z: 21, b: 800 }) + T(0, y + 50, r[1], { a: 'start', z: 16, b: 600, c: 'mute' })
    + '<g transform="translate(250,' + (y + 10) + ')">' + r[3] + '</g>' + T(250 + n * cs + 24, y + 33, r[2], { a: 'start', z: 19, b: 800, c: 'g' }); }).join('');
  slides.push({ part: 'p5', sub: '선택 단위 비교', short: '선택 단위',
    title: '2026 방법들은 같은 2,048토큰 예산을\n**서로 다른 단위로 쪼개** 고릅니다',
    cues: [cue('trade-off', '단위가 클수록 커널이 빠르고, 작을수록 흩어진 토큰을 덜 놓칩니다')],
    foot: foot('줄마다 key 64개 중 16토큰 분량을 고른 예시(MSA2는 block 8칸, MSA는 16칸으로 줄여 그림). 오른쪽은 실제 query당 예산. CSA는 V4-Flash이고 엔트리 하나가 4토큰을 압축한 값이라 연한 초록으로 그림.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: '같은 key 줄에서 무엇을 한 단위로 고르나?' }, sv(60, 96, 1560, 480, body)) });
}
{
  const SEL = [[1, 4, 6, 10], [1, 4, 6, 9], [1, 4, 7, 9], [1, 4, 7, 9]];
  const grid = (y0, rows, lab, own) => rows.map((r, l) => { let s = T(0, y0 + l * 34 + 22, lab(l), { a: 'start', z: 16, b: 700, c: 'mute' });
    for (let t = 0; t < 12; t++) { const on = r.indexOf(t) >= 0, miss = own && on && SEL[l].indexOf(t) < 0;
      s += '<rect x="' + (70 + t * 30) + '" y="' + (y0 + l * 34) + '" width="26" height="28" rx="3" style="fill:' + (on ? (miss ? 'var(--amber)' : NEW) : 'var(--soft)') + ';stroke:var(--soft2);stroke-width:1"/>'; }
    return s; }).join('');
  const fig = sv(1120, 92, 470, 470,
    Gs(1, T(0, 16, '각 layer가 고른 top-4 (토큰 12개)', { a: 'start', z: 17, b: 700 }) + grid(30, SEL, (l) => 'L' + (l + 1)))
    + Gs(2, T(0, 210, 'F-S-S-S: L1의 선택을 재사용', { a: 'start', z: 17, b: 700, c: 'g' }) + grid(224, [SEL[0], SEL[0], SEL[0], SEL[0]], (l) => (l ? 'S' : 'F') + ' L' + (l + 1), 1)
      + T(0, 400, '호박색: 그 layer가 스스로는 고르지 않았을 토큰', { a: 'start', z: 15, c: 'amber' })));
  drv({ part: 'p5', sub: '선택 재사용: 유도', short: '재사용 유도', steps: 3,
    title: 'layer마다 도는 indexer를 줄이려\n**앞 layer 선택을 재사용하거나 후보 풀 안에서** 다시 고릅니다',
    head: 'layer마다 다시 고르지 않으려면?',
    rows: [[tex(String.raw`\mathcal{S}^{(\ell)}_t = \mathrm{TopK}_s\, I^{(\ell)}_{t,s}\qquad (\text{layer마다 indexer},\ L \cdot O(N^2))`), 0, 92],
      [tex(String.raw`\big|\mathcal{S}^{(\ell)}_t \cap \mathcal{S}^{(\ell+1)}_t\big| \,/\, k \;\approx\; 70\text{–}100\%\qquad (\text{인접 layer, IndexCache 측정})`), 1, 92],
      [tex(String.raw`\mathcal{S}^{(\ell)}_t = \mathcal{S}^{(\class{g}{f(\ell)})}_t\ \ (\text{Shared}),\quad f(\ell) = \text{가장 가까운 앞 Full layer}`), 2, 96],
      [tex(String.raw`\mathcal{S}^{(\ell)}_t = \mathrm{TopK}_{512}\big(I^{(\ell)}_{t,s},\ s \in \class{g}{\mathcal{P}_t}\big),\ \ |\mathcal{P}_t| = 2{,}048 \times 8 = 16{,}384\quad (\text{CSA2 Reindex})`), 3, 110]],
    z: 25, top: 90, lw: 1000, fig, cues: [],
    foot: foot(paper('IndexCache', 2026, '2603.12201') + ' · ' + paper('DeepSeek-V4.1-Flash', 2026, '2609.19969') + '. 겹침 70~100%는 IndexCache의 30B DSA · 200K 측정. 그림의 선택 집합은 예시 값. ' + tex(String.raw`\mathcal{P}_t`) + ': 첫 Full layer가 만든 후보 풀.') });
}
{
  const n4 = N4([['p', 'DSA indexer가 layer마다 O(L²)를 돌아 문맥이 길수록 지연 비중이 급격히 오르고, 선행 cross-layer 재사용(TidalDecode · Kascade · HySparse)은 full attention을 oracle로 삼아 DSA에 쓸 수 없음'],
    ['i', '인접 layer의 indexer top-k가 <b class="g">70~100% 겹치므로</b>(30B · 47층 · 200K · k = 2048) 대부분의 indexer 연산이 중복임'],
    ['e', '통제 비교(같은 30B DSA, training-free, Long 평균): 원본 50.2, indexer 1/4만 남길 때 균일 43.0 대 탐색 <b class="g">49.9</b>, 1/8에서 35.3 대 46.1. 200K · 1/4에서 prefill 19.5 → 10.7 s(1.82배, H100 · SGLang)'],
    ['l', '1/8에서는 탐색 배치도 46.1로 떨어지고 배치 탐색에 forward가 많이 듦. CSA2는 재사용만으로 main KV 저장이 줄지 않는다고, QSA는 하이브리드에서 공유 효과가 작다고 지목']]);
  const RW = [['원본 (indexer 전부)', 50.2, 'var(--mute)'], ['1/4 균일 배치', 43.0, SUB], ['1/4 탐색 배치', 49.9, NEW], ['1/8 균일 배치', 35.3, SUB], ['1/8 탐색 배치', 46.1, NEW]];
  const bars = RW.map((r, i) => hbar(240, i * 44, 640, 34, r[1], 55, r[2], r[0], r[1].toFixed(1))).join('');
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'IndexCache', short: 'IndexCache',
    title: 'layer마다 도는 indexer가 중복이라 1/4만 남기고\n**탐색한 배치로 장문 점수를 거의 지킵니다**', cues: [],
    foot: foot(paper('IndexCache', 2026, '2603.12201') + ' Tab. 1 · 2. GLM-5 744B에서도 원본 78.4, 1/4 탐색 78.0, 1/4 균일 72.7.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: 'indexer를 남길 layer를 어떻게 고르나? (Long 평균)' }, svs(300, 80, 1000, 216, Math.min(1, (ch - 92) / 216), bars)) + n4.html });
}
{
  const R = [['모드', 'indexer Q', 'top-k', '줄이는 것'], ['Full', '현재 layer', '새로 고름', '기준'], ['Reindex', '현재 layer', '후보 풀 안에서 새로', 'KV · indexer K 공유'], ['Reuse', 'Q · 점수 계산 안 함', '앞 선택 재사용', '+ indexer 연산']];
  const fun = [['전체 문맥', 'N 위치', 1, 'var(--soft2)', 'ink'], ['후보 풀', '2,048 block × 8 = 16,384', .7, 'var(--bs)', 'blue'], ['layer별 top-512', '512 위치', .45, 'var(--gs)', 'g']];
  const fn = fun.map((f, i) => { const w = 560 * f[2], x = (560 - w) / 2, y = i * 96; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="70" rx="8" style="fill:' + f[3] + ';stroke:var(--' + (f[4] === 'ink' ? 'soft2' : f[4] === 'blue' ? 'blue' : 'g') + ');stroke-width:2"/>'
    + T(280, y + 30, f[0], { z: 19, b: 800, c: f[4] }) + T(280, y + 56, f[1], { z: 16, b: 600 }) + (i < 2 ? AR(280, y + 70, 280, y + 94, 'var(--mute)', 2) : ''); }).join('')
    + T(600, 40, '첫 Full layer는 전체를 채점', { a: 'start', z: 16, b: 700 }) + T(600, 136, 'Reindex layer는 풀만 채점', { a: 'start', z: 16, b: 700, c: 'blue' }) + T(600, 232, 'Reindex 채점 수가 N과 무관', { a: 'start', z: 16, b: 700, c: 'g' });
  const n4 = N4([['p', 'V4 CSA에서는 긴 시퀀스의 global KV(main KV + indexer K)가 HBM을 지배하는데, IndexCache식 인덱스 재사용만으로는 main KV 저장이 줄지 않고 남은 indexer는 여전히 전 범위를 채점함'],
    ['i', '<b class="g">KV 공유와 인덱스 재사용을 분리</b>하면 같은 KV로 layer마다 다시 고를 수 있고, 얕은 indexer의 후보 풀로 깊은 indexer 범위를 좁히면 채점 수를 상수로 묶음'],
    ['e', '<b class="g">통제 비교 없음</b>(CSA 대비, Reindex 유무 ablation 없음). headline: FP4와 합쳐 global KV가 토큰당 890 bytes로 V4-Flash의 약 1/4, decode FLOPs가 문맥 길이에 따라 거의 늘지 않음'],
    ['l', '선택 오류가 검증하지 않은 경계 사례에서 성능을 떨어뜨릴 수 있다고 원문이 쓰고, 첫 Full layer는 여전히 전 범위를 채점함']]);
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'CSA2', short: 'CSA2',
    title: '인덱스 재사용만으로는 KV가 줄지 않아\n**KV는 공유하고 후보 풀 안에서** 다시 고릅니다',
    cues: [],
    foot: foot(paper('DeepSeek-V4.1-Flash', 2026, '2609.19969') + '. decoder 20층은 4층 그룹 5개(G1: Full + Reuse 3, G2~G5: Reindex + Reuse 3). 후보 풀은 block 점수(그 안 최대 indexer 점수) 상위 2,048개.'),
    body: cardS({ x: 120, y: 352, w: 860, h: ch, d: .2, cls: 'gl', head: 'decoder에서 채점 범위는 어떻게 좁아지나?' }, svs(40, 80, 820, 270, Math.min(1, (ch - 90) / 270), fn))
      + table(1005, 352, [140, 190, 205, 220], R, (ch - 24) / 4, 18, (i, j) => j === 3 && i > 1, .4) + n4.html });
}

/* ---------- PART 6 정리 ---------- */
{
  const R = [['방법', '언제 정하나', '선택 단위', 'query당 예산', '선택 비용'],
    ['Sparse Transformer', '위치 (고정)', '토큰 패턴', tex(String.raw`\approx 2\sqrt{N}`), '없음'],
    ['Longformer · BigBird', '위치 (고정)', '토큰 패턴', tex(String.raw`w + g + r`), '없음'],
    ['Mistral SWA', 'layer (모든 층)', 'window', '4,096', '없음'],
    ['StreamingLLM', '추론 시 cache', 'sink + window', '4 + W', '없음'],
    ['Gemma 2 → 3', 'layer 배치', 'window / 전체', '5 : 1, W 1,024', '없음'],
    ['NSA', '내용 (학습)', '압축 + block 64', '16 × 64 + 512 + 압축', '압축 갈래 점수 재사용'],
    ['MoBA', '내용 (학습)', 'block', 'k × B (1M: 12 × 4,096)', 'block 평균 key 내적'],
    ['DSA', '내용 (indexer)', '토큰', '2,048', tex(String.raw`O(N^2)`) + ', FP8'],
    ['CSA / HCA', '내용 (indexer)', '압축 엔트리 4', '512 / 1,024 엔트리', tex(String.raw`O(N^2/4)`) + ', FP4'],
    ['MSA → MSA2', '내용 (indexer)', 'block 128 → 16', '2,048 토큰', 'lookahead로 숨김'],
    ['QSA', '내용 (indexer)', 'micro-block 4', '512 × 4', tex(String.raw`O(N^2/4)`)],
    ['IndexCache · CSA2', '앞 layer 재사용', '앞 선택 / 후보 풀', 'CSA2: 512', 'indexer 1/4 · 풀 16,384']];
  slides.push({ part: 'p6', sub: '요약표', title: '열두 묶음은 선택을 정하는 시점을\n**위치에서 내용으로, 토큰에서 단위로** 옮겼습니다', short: '요약표', cues: [],
    foot: foot(tex(String.raw`N`) + ': 문맥 길이, ' + tex(String.raw`W`) + ': window. 예산은 각 논문 기본 설정. 풀 ' + tex(String.raw`16{,}384 = 2{,}048 \times 8`) + '.'),
    body: table(120, 350, [300, 250, 280, 400, 410], R, 46, 18, (i, j) => j === 1 && i > 5, .2) });
}
{
  const M = [['Sparse Transformer', 'd', 'd', '=', '0'], ['Longformer · BigBird', 'd', 'd', '=', '0'], ['Mistral SWA', 'd', 'd', 'd', '0'], ['StreamingLLM', '=', 'd', 'd', '0'], ['Gemma 2 → 3', 'd', 'd', 'd', '0'],
    ['NSA', 'd', 'd', '=', 'u'], ['MoBA', 'd', 'd', '=', 'u'], ['DSA', 'd', 'd', '=', 'u'], ['CSA / HCA', 'd', 'd', 'd', 'u'], ['MSA → MSA2', 'd', 'd', '=', 'u'], ['QSA', 'd', 'd', '=', 'u'], ['IndexCache · CSA2', '=', '=', '=', 'd']];
  const H = ['prefill 연산', 'decode KV 읽기', 'KV 저장', '선택 비용'];
  const ST = { d: [NEW, 'var(--gs)', '줄임', 'g'], '=': ['var(--soft2)', 'var(--soft)', '그대로', 'mute'], u: [SUB, 'var(--soft)', '추가', 'amber'], 0: ['var(--soft2)', 'none', '없음', 'mute'] };
  let s = H.map((h, j) => T(420 + j * 260 + 115, 20, h, { z: 18, b: 800 })).join('');
  M.forEach((r, i) => { const y = 40 + i * 42; s += T(0, y + 26, r[0], { a: 'start', z: 18, b: 700 });
    r.slice(1).forEach((v, j) => { const c = ST[v]; s += B(420 + j * 260, y + 3, 230, 34, c[0], c[1], 6, v === '0') + T(420 + j * 260 + 115, y + 26, c[2], { z: 18, b: v === 'd' || v === 'u' ? 800 : 500, c: c[3] }); }); });
  s += '<rect x="932" y="34" width="244" height="' + (M.length * 42 + 8) + '" rx="10" style="fill:none;stroke:var(--ink);stroke-width:2.5;stroke-dasharray:8 6"/>';
  slides.push({ part: 'p6', sub: '방법별 비용', title: '동적 선택은 연산과 읽기를 줄이지만\n**KV 저장은 대부분 그대로** 둡니다', short: '방법별 비용',
    cues: [cue('다음 축', 'KV를 줄이는 압축·공유는 KV Cache Sharing / Compression deck이 잇습니다')],
    foot: foot('dense attention 대비. StreamingLLM은 학습된 모델을 그대로 쓰는 추론 방법이라 prefill은 그대로로 둠. IndexCache · CSA2는 DSA 대비. MSA2의 shared-KV MQA처럼 KV 모양을 바꿔 줄인 저장은 KV 축이라 그대로로 둠.'),
    body: svg(120, 352, 1680, 590, s) });
}
{
  const R = [['모델', '공개', 'sparse 구성', '선택 단위 · 예산'],
    ['DeepSeek-V3.2', '2025-12', 'MLA(MQA mode) + DSA', '토큰 2,048'],
    ['DeepSeek-V4 Pro / Flash', '2026', 'CSA · HCA 교대 + SWA 128 + sink', '압축 엔트리 1,024 / 512'],
    ['DeepSeek-V4.1-Flash', '2026-09', 'CSA2 Full / Reindex / Reuse', '풀 16,384 → 512'],
    ['GLM-5 → GLM-5.2', '2026', 'MLA + DSA → + IndexShare', '토큰 top-k, indexer 재사용'],
    ['MiniMax-M3', '2026', 'MSA, 60 layer 중 57', '그룹별 block 128 × 16'],
    ['MiniMax-M4', '2026-12', 'MSA2, 모든 attention layer', 'block 16 × 128'],
    ['Qwen3.8-Flash-Next', '2026-08', 'GDN : QSA = 3 : 1', 'micro-block 4 × 512'],
    ['Qwen4-35B-A3B (미확인)', '2026-12', 'GDN 3 + QSA 1', '미확인']];
  slides.push({ part: 'p6', sub: '2026 채택', title: 'DeepSeek·GLM·MiniMax·Qwen은 모두\n**indexer 선택을 쓰고 단위와 재사용이** 다릅니다', short: '2026 채택',
    cues: [cue('밖의 갈래', 'Gemma 3·gpt-oss는 indexer 없이 SWA:global 층 배치를 씁니다')],
    foot: foot('Qwen4-35B-A3B 구조는 공식 model card가 아닌 2차 출처(' + ref('Raschka gallery', 'https://sebastianraschka.com/llm-architecture-gallery/models/qwen4-35b-a3b/') + ', ' + ref('MarkTechPost', 'https://www.marktechpost.com/2026/12/04/alibaba-qwen4-35b-a3b-open-weight-moe-1m-context/') + ')만 확인. GLM-5.2 IndexShare를 IndexCache(arXiv:2603.12201)로 본 근거는 survey arXiv:2609.39661 §4.4.2와 QSA 원문의 인용(IndexCache 원문에는 없음). MiniMax-M3 57/60은 HF MiniMaxAI/MiniMax-M3 config. 풀 ' + tex(String.raw`16{,}384 = 2{,}048 \times 8`) + '.'),
    body: table(120, 352, [420, 170, 560, 490], R, 62, 19, (i, j) => j === 3 && i > 0 && i < 8, .2) });
}
{
  const C = [['저장', '고르려면 후보 전체 KV를 들고 있어야 합니다', 'MSA2는 lookahead로 KV를 host 메모리에 두고 필요한 block만 가져옵니다'],
    ['indexer 비용', 'DSA indexer는 여전히 모든 앞 토큰을 채점합니다', 'QSA ' + tex(String.raw`N^2/4`) + ', IndexCache 1/4, CSA2 후보 풀 상수로 줄였습니다'],
    ['고정 예산', '2,048토큰 예산은 문맥 길이와 무관한 고정값입니다', '문맥 전체에 흩어진 정보를 모아야 하는 과제에서는 부족할 수 있습니다']];
  slides.push({ part: 'p6', sub: '한계와 다음 계보', title: '동적 선택은 읽기를 줄였지만\n**저장·indexer·고정 예산이 숙제로** 남았습니다', short: '한계',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 400, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 25, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:210px;border-top:1.5px solid var(--line)"></div>' + inner(34, 232, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 776, w: 1680, h: 164, d: .6, head: '다음 계보' }, inner(40, 80, 1600, 23, '<b class="g">Hybrid</b>: 일부 layer를 고정 크기 상태(GDN 등)로 바꿔 KV 자체를 없애고, sparse layer와 섞습니다', 'b5')) });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 방법 장의 비용 카드: dense 또는 앞 방법 대비 바뀐 칸(2×2: prefill 연산 · decode 읽기 / KV 저장 · 선택 비용). 초록은 줄임, 호박색은 추가 */
{
  const mini = (dn, up) => '<div class="abs" style="left:20px;top:30px"><svg width="62" height="62">' + [0, 1, 2, 3].map((k) => '<rect x="' + (k % 2 * 30) + '" y="' + (Math.floor(k / 2) * 30) + '" width="26" height="26" rx="3" style="fill:' + (dn.indexOf(k) >= 0 ? 'var(--g)' : up.indexOf(k) >= 0 ? 'var(--amber)' : 'var(--soft2)') + '"/>').join('') + '</svg></div>';
  const costCard = (dn, up, head, txt) => cardS({ x: 1440, y: 186, w: 360, h: 146, d: .6 }, mini(dn, up) + inner(100, 14, 240, 18, head, 'b7 g') + inner(100, 68, 240, 18, txt, 'b5'));
  const CC = {
    'ST': [[0, 1], [], 'dense 대비: 연산·읽기', tex(String.raw`O(N\sqrt{N})`)],
    'Longformer': [[0, 1], [], 'dense 대비: 연산·읽기', tex(String.raw`O\big(N(w + g)\big)`)],
    'BigBird': [[0, 1], [], 'dense 대비: 연산·읽기', tex(String.raw`O\big(N(w + g + r)\big)`)],
    'Mistral SWA': [[0, 1, 2], [], 'dense 대비: 연산·읽기·저장', 'KV가 W칸에서 멈춤'],
    'StreamingLLM': [[1, 2], [], 'dense 대비: 읽기·저장', 'cache 4 + W 고정'],
    'Gemma': [[2], [], 'global-only 대비: KV 저장', '2B · 32K: 60% → 15% 미만'],
    'NSA': [[0, 1], [3], 'dense 대비: 연산·읽기', '64K decode 접근량 1/11.6'],
    'MoBA': [[0, 1], [3], 'full 대비: 연산·읽기', '1M: 95.31% 건너뜀'],
    'DSA': [[0, 1], [3], 'dense 대비: 연산·읽기', 'indexer ' + tex(String.raw`O(N^2)`) + ' 추가'],
    'CSA/HCA': [[1, 2], [3], 'DSA 대비: 읽기·저장', '엔트리 1/4로 압축'],
    'MSA': [[0, 1], [3], 'Full 대비: 연산·읽기', '1M FLOPs 1/28.4'],
    'MSA2': [[0, 1], [], 'MSA 대비: kernel 처리량', 'decode 8.00배'],
    'IndexCache': [[3], [], 'DSA 대비: 선택 비용', 'indexer 3/4 제거'],
    'QSA': [[3], [], 'DSA 대비: 선택 비용', '채점 ' + tex(String.raw`O(N^2/4)`)],
    'CSA2': [[3], [], 'DSA 대비: 선택 비용', '채점 범위 16,384로 고정']};
  slides.forEach((sl) => { const c = CC[sl.short]; if (c) sl.body += costCard(c[0], c[1], c[2], c[3]); });
}

window.DECK = { parts: PARTS, slides };
