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
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Fixed' },
  { id: 'p3', tag: 'PART 3', name: 'Layers' },
  { id: 'p4', tag: 'PART 4', name: 'Learned' },
  { id: 'p5', tag: 'PART 5', name: 'Units 2026' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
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
const NAR = { p: 'Where it was stuck', i: 'Key insight', e: 'Evidence', l: 'Remaining limits' };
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
  qproj: [115, 170, 130, 40, 'Q proj.'], kvproj: [115, 310, 130, 40, 'K · V proj.', [5]], comp: [275, 310, 120, 40, 'compress', [4, 5], 1], cache: [425, 300, 120, 60, 'KV cache', [3]],
  score: [575, 310, 140, 40, 'indexer score', [4, 5], 1], topk: [745, 310, 100, 40, 'top-k', [4, 5], 1], pat: [640, 230, 205, 40, 'position pattern', [2, 3, 4]],
  attn: [915, 170, 120, 180, 'attention'], oproj: [1065, 240, 110, 40, 'out proj.'],
  layer: [115, 440, 180, 40, 'layer layout', [3, 5], 0, 'each layer: window, full or compressed'], prev: [545, 440, 170, 40, 'prev. layer’s pick'], reuse: [745, 440, 140, 40, 'cross-layer', [5], 1] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Fixed patterns', 'mask pattern set by position only'], [3, 'PART 3 Layer layout', 'window · sink cache, layer layout'], [4, 'PART 4 Learned selection', 'compress, block score, indexer top-k'],
    [5, 'PART 5 Selection units 2026', 'compressed entries · blocks · reuse']],
  2: [['Sparse Transformer', ['pat'], 'window + stride, two heads'], ['Longformer', ['pat'], 'window + global tokens'], ['BigBird', ['pat'], '+ random; universal approx. via global']],
  3: [['Mistral SWA', ['pat', 'cache'], 'W = 4096 window, rolling cache'], ['StreamingLLM', ['pat', 'cache'], '4 first-token sinks + recent window'], ['Gemma 2 → 3', ['layer'], 'local : global 5 : 1, W 1024']],
  4: [['NSA', ['comp', 'score', 'topk', 'pat'], 'compress · select · window branches'], ['MoBA', ['score', 'topk'], 'top-k blocks by mean-pooled key'], ['DSA', ['score', 'topk'], 'indexer picks top-2048 tokens']],
  5: [['DeepSeek-V4 CSA/HCA', ['comp', 'topk', 'layer'], 'top-k over m = 4 compressed entries'], ['MSA', ['score', 'topk'], 'block 128 per GQA group'], ['MSA2', ['kvproj', 'score'], 'MQA · K = V, block 16, lookahead'],
    ['QSA', ['score'], 'pool index keys over 4 tokens'], ['IndexCache', ['reuse'], 'reuse an earlier layer’s top-k'], ['CSA2', ['reuse', 'topk'], 'shared KV, Reindex in a candidate pool']] };
/* 고정 선: 왼쪽 hidden에서 두 줄로 갈라져 attention에서 만나고, 앞 layer의 선택은 틀 아래에서 top-k로 들어온다 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'),
    dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(80, 108, 1110, 292, 'var(--line)', 'var(--soft)', 20) + T(100, 136, 'one attention layer (layer l) · query t', { a: 'start', z: 17, b: 700, c: 'mute' })
    + T(34, 266, 'hidden', { z: 16, b: 700, c: 'mute' }) + ln(68, 260, 100, 260) + ln(100, 190, 100, 330) + ar(100, 190, 114, 190) + ar(100, 330, 114, 330)
    + ar(245, 190, 914, 190) + ar(245, 330, 274, 330) + ar(395, 330, 424, 330) + ar(545, 330, 574, 330) + ar(715, 330, 744, 330) + ar(845, 330, 914, 330) + ar(845, 250, 914, 250)
    + dl(600, 190, 600, 296) + ar(600, 294, 600, 309) + T(612, 250, 'q', { a: 'start', z: 16, b: 700, c: 'mute' })
    + ar(1035, 260, 1064, 260) + ar(1175, 260, 1205, 260) + T(1228, 266, 'out', { z: 16, b: 700, c: 'mute' })
    + ar(715, 460, 744, 460) + ar(795, 440, 795, 351); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 290, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s papers, number = PART that changed it. Dashed cells exist only in some methods. Conceptual: heads and layers omitted.',
    'Green border = cell changed by this PART’s papers, number = paper on the right, faded text = changed in another PART. Dashed cells exist only in some methods. Conceptual: heads and layers omitted.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Sparse Attention', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Sparse<br>Attention')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From Sparse Transformer to MSA2 · CSA2 · 12 core groups') });

/* ---------- PART 1 개요 ---------- */
{
  const AX = [['Fixed, outside model', 'w', '2019–2020', tex(String.raw`\mathcal{S}_t = P(t)`), 'decided by position only', ['Sparse Transformer', 'Longformer · BigBird']],
    ['Layer placement', 'am', '2023–2025', tex(String.raw`\mathcal{S}^{(\ell)}_t = P_{\ell}(t)`), 'window or full, set per layer', ['Mistral SWA · StreamingLLM', 'Gemma 2 → 3']],
    ['Learned, in the model', 'g', '2025', tex(String.raw`\mathcal{S}_t = \mathrm{TopK}_b\, \mathrm{score}(q_t, K_b)`), 'query vs block summaries', ['NSA · MoBA']],
    ['Indexer token top-k', 'bl', '2025', tex(String.raw`\mathcal{S}_t = \mathrm{TopK}_s\, I_{t,s}`), 'a separate indexer picks tokens', ['DSA (DeepSeek-V3.2)']]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Sparse attention is the lineage that\n**cut the keys a query reads from N to k**', short: 'Conclusion',
    cues: [],
    body: AX.map((a, i) => cardS({ x: 120 + i * 427, y: 356, w: 400, h: 380, d: .2 + i * .12, cls: i === 3 ? 'gl' : '' },
      inner(30, 26, 340, 29, a[0], 'b8 ' + a[1]) + inner(30, 72, 340, 20, a[2], 'b5 m') + '<div class="abs nw" style="left:30px;top:116px;font-size:27px">' + a[3] + '</div>'
      + inner(30, 180, 340, 21, a[4], 'b5 m') + '<div class="abs" style="left:30px;right:30px;top:226px;border-top:1.5px solid var(--line)"></div>'
      + a[5].map((m, k) => inner(30, 246 + k * 46, 340, 23, m, 'b7')).join(''))).join('')
      + cardS({ x: 120, y: 760, w: 1680, h: 180, d: .7, cls: 'gl', head: '2026' },
        inner(40, 86, 1600, 26, 'DeepSeek, MiniMax, Qwen and GLM split over the selection unit (<b class="g">compressed entry, block, micro-block</b>) and cross-layer reuse of selections; dynamic selection cuts only KV reads, and <b class="g">storing the full KV</b> remains', 'b5')) });
}
/* 동기 예시 구성: Llama-3-8B(L 32, n_h·d_h = 4096, 토큰당 KV 131,072 B, P ≈ 8e9)에서 attention 연산 2N²dL, 나머지 2PN */
{
  const share = (n) => n / (n + 8e9 / (4096 * 32));
  const RW = [['1K', 1024], ['8K', 8192], ['32K', 32768], ['128K', 131072]];
  const BW = 560;
  const left = B(110, 8, 26, 26, 'var(--soft2)', 'var(--soft2)', 4) + T(146, 28, 'non-attention (linear)', { a: 'start', z: 18, b: 600 })
    + B(360, 8, 26, 26, NEW, NEW, 4) + T(396, 28, 'attention', { a: 'start', z: 18, b: 700, c: 'g' })
    + RW.map((r, i) => { const y = 80 + i * 92, p = share(r[1]), last = i === 3;
      return T(0, y + 28, r[0] + ' tokens', { a: 'start', z: 21, b: 700 }) + '<rect x="110" y="' + y + '" width="' + BW + '" height="40" rx="5" style="fill:var(--soft2)"/>'
        + '<rect x="' + (110 + BW * (1 - p)).toFixed(1) + '" y="' + y + '" width="' + (BW * p).toFixed(1) + '" height="40" rx="5" style="fill:var(--g)"/>'
        + T(110 + BW + 16, y + 28, (p * 100).toFixed(1) + '%', { a: 'start', z: last ? 23 : 21, b: last ? 800 : 600, c: last ? 'g' : 'ink' }); }).join('')
    + T(110, 452, 'bar = total prefill compute, green = attention share', { a: 'start', z: 16, b: 500, c: 'mute' });
  const BW2 = 480;
  const pair = (y, lab, dv, sv0, frac, dl, sl) => T(0, y, lab, { a: 'start', z: 21, b: 800 })
    + T(0, y + 46, 'dense', { a: 'start', z: 18, b: 600, c: 'mute' }) + '<rect x="110" y="' + (y + 22) + '" width="' + BW2 + '" height="34" rx="5" style="fill:var(--soft2)"/>' + T(110 + BW2 + 14, y + 46, dl, { a: 'start', z: 19, b: 600 })
    + T(0, y + 96, 'top-k', { a: 'start', z: 18, b: 700, c: 'g' }) + '<rect x="110" y="' + (y + 72) + '" width="' + Math.max(4, BW2 * frac).toFixed(1) + '" height="34" rx="5" style="fill:var(--g)"/>' + T(110 + Math.max(4, BW2 * frac) + 14, y + 96, sl, { a: 'start', z: 19, b: 800, c: 'g' });
  const right = pair(30, 'prefill attention compute', 1, 1 / 32, 1 / 32, '4.5 PFLOP', '0.14 PFLOP (1/32)') + pair(240, 'KV read per decode step', 1, 1 / 64, 1 / 64, '17.2 GB', '0.27 GB (1/64)');
  slides.push({ part: 'p1', sub: 'Why reduce ① cost', short: 'Motivation: cost',
    title: 'At 128K context, attention is 68% of prefill\nand **each decode step reads 17 GB of KV**',
    cues: [cue('Remaining cost', 'Scoring for selection and storing the full KV are covered in PARTS 4–5')],
    foot: foot('Llama-3-8B(' + tex(String.raw`L = 32,\ d = n_h d_h = 4096`) + ', BF16, ' + tex(String.raw`P \approx 8 \times 10^9`) + ') example. Attention compute ' + tex(String.raw`2N^2 d L`) + ' (causal ' + tex(String.raw`QK^\top`) + ' and ' + tex(String.raw`PV`) + '), the rest ' + tex(String.raw`2PN`) + ', share ' + tex(String.raw`= N / (N + 61{,}035)`)
      + '. top-k compute ' + tex(String.raw`4NkdL`) + ', ratio ' + tex(String.raw`2k/N = 1/32`) + '. KV read ' + tex(String.raw`N \cdot 131{,}072`) + ' B; with ' + tex(String.raw`k = 2{,}048`) + ' it is ' + tex(String.raw`1/64`) + '.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 560, d: .2, head: 'Where does prefill compute go as context grows?' }, sv(40, 96, 760, 470, left))
      + cardS({ x: 975, y: 352, w: 825, h: 560, d: .4, cls: 'gl', head: 'What if a query reads only 2,048 keys at 128K?' }, sv(40, 96, 760, 400, right)) });
}
{
  const TK = [['&lt;s&gt;', .31], ['We', .02], ['met', .01], ['Mar', .18], ['5', .12], ['in', .01], ['Seoul', .03], [',', .01], ['all', .01], ['day', .02], ['.', .02], ['The', .03], ['date', .14], ['was', .02], ['?', .07]];
  const top = [0, 3, 12, 4];
  const bars = TK.map((t, i) => { const h = t[1] / .31 * 250, on = top.indexOf(i) >= 0, x = 20 + i * 54;
    return '<rect x="' + x + '" y="' + (290 - h).toFixed(1) + '" width="42" height="' + Math.max(2, h).toFixed(1) + '" rx="4" style="fill:' + (on ? 'var(--g)' : 'var(--soft2)') + '"/>'
      + (on ? T(x + 21, 280 - h, t[1].toFixed(2), { z: 16, b: 800, c: 'g' }) : '') + T(x + 21, 322, t[0], { z: 17, b: on ? 800 : 500, c: on ? 'g' : 'ink' }); }).join('')
    + L(14, 292, 834, 292, 'stroke:var(--line);stroke-width:1.5') + T(20, 380, 'top-4 = 75% of the weight', { a: 'start', z: 24, b: 800, c: 'g' })
    + T(20, 412, 'the other 11 keys together 25%', { a: 'start', z: 18, b: 500, c: 'mute' });
  const R = [['Evidence', 'Keys read', 'Result'], ['StreamingLLM, Llama-2-7B', 'first 4 + last 4,092', 'PPL 9.59 (last 4,096 only: 3359.95)'],
    ['MoBA, Llama-8B-1M, RULER 128K', '49,152 / 131,072', '0.7818 (full 0.7849)'], ['DSA, DeepSeek-V3.2, 128K', '2,048 / 131,072', 'no major degradation (paper’s wording)']];
  slides.push({ part: 'p1', sub: 'Why reduce ② can we select?', short: 'Motivation: focus',
    title: 'Attention weight concentrates on a few keys,\nso **reading only some stays close to dense**',
    cues: [],
    foot: foot('Weights on the left are example values. MoBA keys read ' + tex(String.raw`49{,}152 = 4{,}096 \times 12`) + ', with the last 3 layers Full and generation switched to Full. StreamingLLM 2023 arXiv:2309.17453, MoBA 2025 arXiv:2502.13189, DeepSeek-V3.2 2025 arXiv:2512.02556 (no numeric table).'),
    body: cardS({ x: 120, y: 352, w: 900, h: 560, d: .2, head: 'Attention weights of the token after “The date was?”' }, sv(20, 100, 860, 430, bars))
      + table(1045, 352, [240, 200, 275], R, 118, 19, (i, j) => j === 2 && i > 0, .45) });
}
/* 계보도: 열 = 갈래, 줄 = 순서. 화살표 라벨 = 앞 논문이 남긴 한계, 또는 뒤 논문 첫 장의 "막힌 지점"이 가리키는 출처 */
{
  const CW = 240, W = 212, H = 48, P = 74, Yr = (r) => r * P;
  const ST = { fix: ['var(--ink)', 'var(--soft)'], lay: [SUB, 'var(--soft)'], lrn: [NEW, 'var(--gs)'], idx: [BLUE, 'var(--bs)'], re: [BLUE, 'none'], out: ['var(--mute)', 'none'] };
  const N = {}, node = (id, c, r, name, sub, k) => { const x = c * CW, y = Yr(r); N[id] = { x, y };
    return B(x, y, W, H, ST[k][0], ST[k][1], 10, k === 're' || k === 'out') + T(x + W / 2, y + 21, name, { z: name.length > 19 ? 15 : 17, b: 800, c: k === 'out' ? 'mute' : 'ink' }) + T(x + W / 2, y + 40, sub, { z: 13.5, b: 500, c: 'mute' }); };
  const s = [['D', 0, 0, 'dense causal', 'all s ≤ t', 'fix'], ['ST', 0, 1, 'Sparse Transformer', '2019 · strided · fixed', 'fix'], ['LB', 0, 2, 'Longformer', '2020 · window · global', 'fix'], ['BB', 0, 3, 'BigBird', '2020 · + random · theory', 'fix'],
    ['SWA', 1, 3, 'Mistral SWA', '2023 · rolling buffer', 'lay'], ['GM', 1, 4, 'Gemma 2 → 3', '2024–25 · local:global', 'lay'], ['SL', 1, 5, 'StreamingLLM', '2023 · sink 4 + window', 'lay'],
    ['INF', 3, 2, 'H2O · Quest · MInference', '2023–24 · sparse at inference', 'out'],
    ['MoBA', 2, 5, 'MoBA', '2025 · block mean key', 'lrn'], ['NSA', 3, 5, 'NSA', '2025 · cmp · select · window', 'lrn'], ['DSA', 5, 5, 'DSA (V3.2)', '2025 · token top-2048', 'idx'],
    ['MSA', 2, 6, 'MSA (M3)', '2026 · per-group block', 'idx'], ['MSA2', 2, 7, 'MSA2 (M4)', '2026 · MQA · block 16', 'idx'], ['IC', 5, 6, 'IndexCache', '2026 · top-k reuse', 're'], ['QSA', 4, 7, 'QSA (Qwen3.8)', '2026 · micro-block 4', 'idx'],
    ['CSA', 6, 6, 'CSA/HCA (V4)', '2026 · picks cmp. entries', 'idx'], ['CSA2', 6, 7, 'CSA2 (V4.1-Flash)', '2026 · Reindex / Reuse', 'idx']].map((a) => node.apply(null, a)).join('');
  const cx = (id) => N[id].x + W / 2, cy = (id) => N[id].y + H / 2, bot = (id) => N[id].y + H;
  const EL = (x, y, t, a) => T(x, y, t, { a: a || 'start', z: 14, b: 700, c: 'mute' });
  const mid = (a, b) => (bot(a) + N[b].y) / 2 + 5, ln = (x1, y1, x2, y2, c) => L(x1, y1, x2, y2, 'stroke:' + c + ';stroke-width:2.2');
  const V = (a, b, c, lab, dx) => AR(cx(a) + (dx || 0), bot(a), cx(b) + (dx || 0), N[b].y - 1, c, 2.2) + EL(cx(a) + (dx || 0) + 8, mid(a, b), lab);
  /* a 오른쪽에서 수평으로 나가 b 위로 내려가는 꺾은 화살표 */
  const R = (a, b, c, lab) => { const x = cx(b); return ln(N[a].x + W, cy(a), x, cy(a), c) + AR(x, cy(a), x, N[b].y - 1, c, 2.2) + EL(x + 8, N[b].y - 10, lab); };
  const GX = N.SWA.x - 14, YB = mid('DSA', 'IC') - 5, YS = N.SL.y - 14;
  const e = V('D', 'ST', 'var(--ink)', 'all pairs O(N²)') + V('ST', 'LB', 'var(--ink)', 'only autoregressive LM') + V('LB', 'BB', 'var(--ink)', 'no theoretical guarantee')
    /* Longformer의 window를 가져간 세 방법 */
    + ln(N.LB.x + W, cy('LB'), GX, cy('LB'), SUB) + ln(GX, cy('LB'), GX, cy('SL'), SUB) + ['SWA', 'GM', 'SL'].map((k) => AR(GX, cy(k), N[k].x - 1, cy(k), SUB, 2.2)).join('')
    + EL(N.LB.x + W + 8, cy('LB') - 10, 'window') + EL(N.SWA.x + W + 10, cy('SWA') + 6, 'cited as SWA source') + EL(GX - 8, cy('GM') + 6, 'local-global source', 'end')
    + EL(GX - 8, cy('SL') + 6, 'window: fails w/o 1st tokens', 'end')
    /* 추론 때만 쓰는 sparse와 사전 정의 구조 → 학습 선택 */
    + V('INF', 'NSA', 'var(--mute)', 'inference only, one stage') + ln(N.INF.x, cy('INF'), cx('MoBA') + 70, cy('INF'), 'var(--mute)') + AR(cx('MoBA') + 70, cy('INF'), cx('MoBA') + 70, N.MoBA.y - 1, 'var(--mute)', 2.2) + EL(cx('MoBA') + 78, cy('INF') + 66, 'training cost unchanged')
    + ln(cx('SL'), N.SL.y, cx('SL'), YS, NEW) + ln(cx('SL'), YS, N.MoBA.x + 40, YS, NEW) + AR(N.MoBA.x + 40, YS, N.MoBA.x + 40, N.MoBA.y - 1, NEW, 2.2)
    + EL(N.SL.x + W + 10, YS - 7, 'sink · window = predefined')
    + R('D', 'DSA', BLUE, 'dense is inefficient on long seqs')
    + AR(cx('MoBA'), bot('MoBA'), cx('MSA'), N.MSA.y - 1, NEW, 2.2) + EL(cx('MoBA') - 8, mid('MoBA', 'MSA'), 'mean key · LM loss only', 'end')
    + ln(N.DSA.x, cy('DSA'), N.DSA.x - 20, cy('DSA'), BLUE) + ln(N.DSA.x - 20, cy('DSA'), N.DSA.x - 20, YB, BLUE) + ln(N.DSA.x - 20, YB, cx('MSA') + 70, YB, BLUE)
    + AR(cx('MSA') + 70, YB, cx('MSA') + 70, N.MSA.y - 1, BLUE, 2.2) + EL(N.NSA.x + 10, YB + 18, 'all heads share one token top-k')
    + V('MSA', 'MSA2', BLUE, 'speed lags FLOPs') + V('DSA', 'IC', BLUE, 'indexer O(N²) per layer')
    + AR(cx('QSA') - 50, YB, cx('QSA') - 50, N.QSA.y - 1, BLUE, 2.2) + EL(cx('QSA') - 58, N.QSA.y - 12, 'indexer O(N²)', 'end')
    + ln(N.IC.x, cy('IC'), cx('QSA') + 40, cy('IC'), BLUE) + AR(cx('QSA') + 40, cy('IC'), cx('QSA') + 40, N.QSA.y - 1, BLUE, 2.2) + EL(cx('QSA') + 48, N.QSA.y - 12, 'weak sharing in hybrids')
    + R('DSA', 'CSA', BLUE, 'quadratic at 1M') + AR(cx('CSA') + 40, bot('CSA'), cx('CSA2') + 40, N.CSA2.y - 1, BLUE, 2.2) + EL(cx('CSA') + 32, mid('CSA', 'CSA2'), 'global KV dominates HBM', 'end')
    + ln(cx('IC'), bot('IC'), cx('IC'), cy('CSA2'), BLUE) + AR(cx('IC'), cy('CSA2'), N.CSA2.x - 1, cy('CSA2'), BLUE, 2.2) + EL(cx('IC') + 8, cy('CSA2') - 8, 'KV unchanged');
  const LG = [['fix', 'fixed pattern'], ['lay', 'layer placement · cache'], ['lrn', 'learned selection'], ['idx', 'indexer top-k'], ['re', 'selection reuse'], ['out', 'source outside lineage']];
  const lg = LG.map((g, i) => B(i * 280, 612, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 're' || g[0] === 'out') + T(38 + i * 280, 631, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + T(0, 666, 'Selected papers in the same branches · fixed: Reformer · Routing\u2003layer placement: Llama 4 chunked · gpt-oss\u2003learned: SeerAttention · InfLLM-V2', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(0, 692, 'indexer: GLM-5 · Kimi K3.1 Pro · HISA · LSA · DoSA · Multi-layer Indexer · LatentIndex\u2003reuse · hybrid: HySparse · LoZA', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each paper solved the limit the previous one left,\nand **selection moved from fixed patterns to indexers**', short: 'Lineage map',
    cues: [cue('How to read', 'Columns are branches; lower means later. Labels shorten the “where it was stuck” of the later paper’s first slide')],
    body: svg(120, 318, 1680, 700, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
{
  const sel = (t) => [0, t, (t * 7 + 3) % (t + 1), (t * 5 + 1) % (t + 1)];
  const cs = 16, R0 = 12;
  const dense = mgrid(30, 30, N16, cs, (t, s) => t === R0 ? 'g' : 'ink', { op: .28, row: R0, ax: 1 });
  const sparse = mgrid(30, 30, N16, cs, (t, s) => sel(t).indexOf(s) >= 0 ? (t === R0 ? 'g' : 'ink') : '', { op: .55, row: R0, ax: 1 });
  // 상자 안에 이름, 상자 오른쪽에 손글씨 크기(p[2])
  const path = [[tex(String.raw`h_t`), 'ink'], ['indexer · router', 'g'], ['score', 'ink', ['t+1']], ['TopK', 'g'], [tex(String.raw`\mathcal{S}_t`), 'ink', ['k']], [['gather ', tex(String.raw`K, V`)], 'ink', ['k', 'd']]];
  const flow = path.map((p, i) => { const y = i * 46; return B(0, y, 300, 36, p[1] === 'g' ? NEW : 'var(--soft2)', p[1] === 'g' ? 'var(--gs)' : 'var(--soft)', 6) + ML(150, y + 26, p[0], { z: 20, c: p[1] === 'g' ? 'g' : 'ink' })
    + (p[2] ? dimsvg(316, y + 27, p[2], 26, 'start') : '') + (i < path.length - 1 ? AR(150, y + 36, 150, y + 46, 'var(--mute)', 2) : ''); }).join('');
  // 수식 카드: 행 간격을 넓혀 크기 라벨 자리를 둔다
  const eq2 = (rows, gap) => cardS({ x: 120, y: 352, w: 1680, h: 34 + rows.length * gap, d: .2 },
    rows.map((r, i) => inner(34, 30 + i * gap, 290, 22, r[0], i === rows.length - 1 ? 'b8' : 'b7 m') + inner(330, 20 + i * gap, 1320, 31, KT(r[1]), i === rows.length - 1 ? 'b5 nw' : 'b5 m nw')).join(''));
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'We read every method as filled cells of the mask grid\nand **the path that picks the selected set**', short: 'Unified notation',
    cues: [cue('Two questions', 'Across methods only “when is it decided” and “how many tokens form one unit” change')],
    foot: foot('The grid is an example with ' + tex(String.raw`N = 16`) + '. Filled cells are the computed (query, key) pairs; the outlined row is ' + tex(String.raw`t = 12`) + '.'),
    body: eq2([['dense', tex(String.raw`o_t = \sum_{s \in \mathcal{S}_t} \mathrm{softmax}_s\!\big(\class{dl_1_d}{q_t^\top} \class{dl_d_1}{k_s} / \sqrt{d}\big)\, \class{dl_d_1}{v_s},\qquad \mathcal{S}_t = \{\, s : s \le t \,\},\ \ |\mathcal{S}_t| = t + 1`)],
      ['sparse', tex(String.raw`o_t = \sum_{s \in \class{g}{\mathcal{S}_t}} \mathrm{softmax}_s\!\big(\class{dl_1_d}{q_t^\top} \class{dl_d_1}{k_s} / \sqrt{d}\big)\, \class{dl_d_1}{v_s},\qquad \class{g}{\mathcal{S}_t \subset \{\, s : s \le t \,\},\ \ |\mathcal{S}_t| = k \ll t}`)]], 104)
      + cardS({ x: 120, y: 614, w: 540, h: 326, d: .35, head: 'dense: the whole lower triangle' }, svs(150, 78, 340, 310, .78, dense))
      + cardS({ x: 690, y: 614, w: 540, h: 326, d: .45, cls: 'gl', head: 'sparse: only k cells per row' }, svs(150, 78, 340, 310, .78, sparse))
      + cardS({ x: 1260, y: 614, w: 540, h: 326, d: .55, head: 'dynamic: the path that picks cells' }, svs(80, 80, 420, 270, .88, flow)) });
}
mapSlide(MAPCFG, 'p1', 0, 'In one attention layer, this deck’s papers change\n**the cells that pick the keys a query reads**', 'Structure map');

/* ---------- PART 2 고정 패턴 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'The fixed-pattern branch ignores content and sets\n**the mask pattern from position alone**', 'Fixed map');
const STL = 4;
const strA1 = (t, s) => s >= Math.max(0, t - STL), strA2 = (t, s) => (t - s) % STL === 0;
{
  const cs = 22, g0 = (t, s) => 'ink';
  const fig = sv(1150, 96, 480, 470,
    Gs(0, mgrid(40, 40, N16, cs, g0, { op: .12, ax: 1 }))
    + Gs(1, mgrid(40, 40, N16, cs, (t, s) => strA1(t, s) ? 'am' : '', { op: .8, ov: 1 }))
    + Gs(2, mgrid(40, 40, N16, cs, (t, s) => strA2(t, s) && !strA1(t, s) ? 'g' : '', { op: .85, ov: 1 }))
    + Gs(3, T(40, 420, 'per row: window of ' + (STL + 1) + ' cells + stride cells', { a: 'start', z: 18, b: 700 })));
  drv({ part: 'p2', sub: 'Sparse Transformer: derivation', short: 'ST derivation', steps: 3,
    title: 'Dense attention is quadratic, blocking long sequences;\n**splitting into window and stride heads gives O(N√N)**',
    head: 'What replaced the selected set of dense attention?',
    rows: [[tex(String.raw`\mathcal{S}_t = \{\, s : s \le t \,\},\quad |\mathcal{S}_t| = t + 1 \;\Rightarrow\; O(N^2)`), 0, 104],
      [tex(String.raw`A^{(1)}_t = \{\, \class{am}{\max(0,\, t - l), \dots, t} \,\}\qquad (\text{head 1: last } l \text{ cells})`), 1, 104],
      [tex(String.raw`A^{(2)}_t = \{\, s : \class{g}{(t - s) \bmod l = 0} \,\}\qquad (\text{head 2: every } l \text{th cell})`), 2, 104],
      [tex(String.raw`|A^{(1)}_t| + |A^{(2)}_t| \approx l + \frac{N}{l} \;\xrightarrow{\ l \,=\, \sqrt{N}\ }\; 2\sqrt{N} \;\Rightarrow\; \boxed{O(N\sqrt{N})}`), 3, 130]],
    z: 27, top: 92, lw: 1040, fig, cues: [],
    nar: [['p', 'Full self-attention grows quadratically in time and memory, so it cannot handle long sequences (about 75.5M query-key pairs at context 12,288). CNNs need much depth to widen the receptive field'],
      ['i', 'Attention learned by a 128-layer dense CIFAR-10 model was already sparse in most layers, so factorizing it <b class="g">to connect all positions in two attention steps</b> loses little expressiveness']],
    foot: foot(paper('Generating Long Sequences with Sparse Transformers', 2019, '1904.10509') + '. Figure is an example with ' + tex(String.raw`N = 16,\ l = 4`) + '. ' + tex(String.raw`l`) + ': stride. Pair count ' + tex(String.raw`12{,}288^2 / 2 \approx 7.55 \times 10^7`) + '.') });
}
{
  /* 원리 장: 같은 N = 16 격자에서 dense와 fixed가 읽는 칸 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), rt = (y, t, c) => T(340, y, t, { a: 'start', z: 20, b: 700, c: c || 'ink' });
  const fA1 = (t, s) => Math.floor(s / STL) === Math.floor(t / STL), fA2 = (t, s) => s % STL === STL - 1;
  const B1 = lt(30, 'N = 16 example · filled cell = computed (query, key) pair') + mgrid(60, 64, N16, 15, () => 'am', { op: .5, ax: 1 })
    + rt(120, 'query t reads all t + 1') + rt(150, 'earlier keys') + T(340, 200, '136 filled cells', { a: 'start', z: 18, b: 600, c: 'mute' })
    + lt(340, 'compute · memory O(N²)', 'amber', 21) + lt(374, 'Enwik8 iteration time 1.31');
  const A1 = lt(30, 'N = 16 example · filled cell = computed (query, key) pair') + mgrid(60, 64, N16, 15, (t, s) => fA1(t, s) || fA2(t, s) ? 'g' : '', { op: .85, ax: 1 })
    + rt(120, 'query t reads its block') + rt(150, 'and block-end summary cells') + T(340, 200, '64 filled cells (l = 4, c = 1)', { a: 'start', z: 18, b: 600, c: 'mute' })
    + lt(340, 'compute O(N√N); any position in two steps', 'g', 21) + lt(374, 'Enwik8 iteration time 0.55');
  principle({ part: 'p2', sub: 'Sparse Transformer: cells read', short: 'ST figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Reading only the same block and summary cells,\n**Enwik8 bits/byte goes 1.00 → 0.99**', metric: 'bits/byte (lower is better)',
    B: { h: 'dense: all earlier keys', fig: B1, v: 1.00, t: '1.00' }, A: { h: 'fixed: same block + summary cells', fig: A1, v: .99, t: '0.99' },
    keep: 'Same Enwik8 data and context 12,288; only the cells each query reads (the selected set) change',
    foot: foot(paper('Generating Long Sequences with Sparse Transformers', 2019, '1904.10509') + ' Table 2. Figure is an example with ' + tex(String.raw`N = 16,\ l = 4,\ c = 1`) + '; cells ' + tex(String.raw`16 \cdot 17 / 2 = 136`) + ', fixed counted on this grid. Bars: Enwik8 in the same table (30-layer fixed, stride 128, ' + tex(String.raw`c = 32`) + '). Bars start at 0. The paper’s table gives no time unit.') });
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
    + T(P, 390, 'layer 1: query 5 reads key 2', { a: 'start', z: 17, b: 700, c: 'amber' }) + T(P, 418, 'layer 2: query 13 reads key 5', { a: 'start', z: 17, b: 700, c: 'g' });
  const lg = (a, b) => T(P, 376, a, { a: 'start', z: 17, b: 700, c: 'amber' }) + T(P, 404, b, { a: 'start', z: 17, b: 700, c: 'g' });
  const ns = NS([['e', 'Controlled comparison (vs dense, same data and context): on Enwik8 (context 12,288) bits/byte Dense 1.00, Fixed <b class="g">0.99</b>, Strided 1.13; iteration time Dense 1.31 → Fixed 0.55. On CIFAR-10 (context 3,072) Dense 2.82, Strided <b class="g">2.80</b>, Fixed 2.85'],
    ['l', 'The patterns are fixed in advance, so data-dependent sparsity is not learned, and strided is weak on text without periodic structure. Longformer notes the evaluation stays on autoregressive LM, with no pretrain-then-transfer setting']], [880, 800]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 84) / 440), cl = (html) => svs((540 - 420 * k) / 2, 80, 420, 440, k, html);
  slides.push({ part: 'p2', sub: 'Sparse Transformer', short: 'ST',
    title: 'Strided · fixed link all in two steps,\n**dense-level Enwik8 quality, 2.4× faster**',
    cues: [],
    foot: foot(paper('Generating Long Sequences with Sparse Transformers', 2019, '1904.10509') + ' Table 2. Figure is an example with ' + tex(String.raw`N = 16,\ l = 4,\ c = 1`) + '. The Enwik8 model is 30-layer fixed, stride 128, ' + tex(String.raw`c = 32`) + '. ' + tex(String.raw`1.31 / 0.55 \approx 2.4`) + ' (the paper’s table gives no time unit).'),
    body: cardS({ x: 120, y: 352, w: 540, h: ch, d: .2, head: 'strided: last l cells + every lth cell' }, cl(strided + lg('amber: head 1 (window)', 'green: head 2 (stride)')))
      + cardS({ x: 690, y: 352, w: 540, h: ch, d: .35, head: 'fixed: same block + summary cells' }, cl(fixed + lg('amber: head 1 (same block)', 'green: head 2 (last c of block)')))
      + cardS({ x: 1260, y: 352, w: 540, h: ch, d: .5, cls: 'gl', head: 'key 2 → query 13: two steps' }, cl(path)) + ns.html });
}
{
  const cs = 22, W3 = 3, D2 = 2;
  const rnd = (t) => [(t * 5 + 2) % (t + 1), (t * 3 + 7) % (t + 1)];
  const fig = sv(1150, 96, 480, 470,
    Gs(0, mgrid(40, 40, N16, cs, (t, s) => t - s < W3 ? 'am' : '', { op: .8, ax: 1 }))
    + Gs(1, mgrid(40, 40, N16, cs, (t, s) => t === 15 && (t - s) % D2 === 0 && (t - s) / D2 < W3 + 2 ? 'ink' : '', { op: .7, row: 15, ov: 1 }))
    + Gs(2, mgrid(40, 40, N16, cs, (t, s) => s === 0 ? 'bl' : '', { op: .85, ov: 1 }))
    + Gs(3, mgrid(40, 40, N16, cs, (t, s) => s !== 0 && t - s >= W3 && rnd(t).indexOf(s) >= 0 ? 'g' : '', { op: .9, ov: 1 })));
  drv({ part: 'p2', sub: 'Longformer · BigBird: derivation', short: 'LF·BB derivation', steps: 3,
    title: 'Longformer and BigBird widened the window\n**by adding global and random cells at linear cost**',
    head: 'What was added to a single window?',
    rows: [[tex(String.raw`\mathcal{S}_t = \{\, s : \class{am}{t - w < s \le t} \,\}\qquad (\text{window},\ O(Nw),\ \text{receptive field } \ell \cdot w)`), 0, 104],
      [tex(String.raw`\mathcal{S}^{\text{dil}}_t = \{\, t - d\,j : 0 \le j < w \,\}\qquad (\text{dilated},\ \text{receptive field } \ell \cdot d \cdot w)`), 1, 104],
      [tex(String.raw`\mathcal{S}_t \,\cup\, \class{bl}{G}\qquad (\text{global: } G \text{ sees all and all see } G)`), 2, 104],
      [tex(String.raw`\mathcal{S}_t \,\cup\, G \,\cup\, \class{g}{R_t},\ \ |R_t| = r \;\Rightarrow\; \boxed{O\big(N(w + g + r)\big)}\qquad (\text{BigBird})`), 3, 120]],
    z: 26, top: 92, lw: 1040, fig, cues: [cue('causal grid', 'Only the char-LM experiments are causal, and dilation was used only there. The pretrained models are bidirectional')],
    foot: foot(paper('Longformer', 2020, '2004.05150') + ' · ' + paper('Big Bird', 2020, '2007.14062') + '. Figure is an example with ' + tex(String.raw`w = 3,\ d = 2,\ g = 1,\ r \le 2`) + '. ' + tex(String.raw`\ell`) + ': number of layers.') });
}
{
  const n4 = N4([['p', 'BERT-style models truncate documents at 512 tokens and lose information across chunks; earlier long-sequence models (Sparse Transformer, Reformer, etc.) evaluate only autoregressive LM, not pretraining then fine-tuning'],
    ['i', 'Stacking layers grows the window’s receptive field to ℓ·w, so windows suffice for contextual representations, and a few symmetric <b class="g">global tokens</b> can handle the full representation a task needs'],
    ['e', 'Controlled comparison (WikiHop dev, Longformer-base, same hyperparameters, acc): baseline 73.8, n² attention (seqlen 512) 71.7, removing only the global projections 72.2, removing global attention and projections together <b class="g">65.5 (−8.3)</b>'],
    ['l', 'Global tokens must be chosen by hand per task, and dilation hurts in continued RoBERTa training. BigBird notes the lack of theoretical guarantees; NSA notes fixed patterns cannot select by content']]);
  const RW = [['baseline: window + global, 4,096', 73.8, NEW], ['n² attention, 512', 71.7, 'var(--mute)'], ['no global projection', 72.2, 'var(--mute)'], ['no global attention · projection', 65.5, SUB]];
  const ch = n4.top - 20 - 352, bars = RW.map((r, i) => hbar(420, i * 50, 600, 38, r[1] - 60, 15, r[2], r[0], r[1].toFixed(1))).join('') + T(420, 222, 'Bars start at 60', { a: 'start', z: 15, b: 500, c: 'mute' });
  slides.push({ part: 'p2', sub: 'Longformer', short: 'Longformer',
    title: 'Window + global got past 512 tokens;\n**removing all global costs WikiHop 8.3**', cues: [],
    foot: foot(paper('Longformer: The Long-Document Transformer', 2020, '2004.05150') + ' Table 10(§6.5).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'How much does WikiHop accuracy drop when each part is removed?' }, svs(160, 84, 1200, 230, Math.min(1, (ch - 96) / 230), bars)) + n4.html });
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
  const hop = T(0, 24, 'Shortest path from token 0 → 11', { a: 'start', z: 18, b: 800 }) + Gs(0, T(0, 66, 'window only (1 cell each side): 11 steps', { a: 'start', z: 20, b: 800, c: 'amber' }))
    + Gs(1, T(0, 108, '+ 3 random: 4 steps (0 → 6 → 5 → 4 → 11)', { a: 'start', z: 20, b: 800, c: 'g' })) + Gs(2, T(0, 150, '+ global G: 2 steps (0 → G → 11)', { a: 'start', z: 20, b: 800, c: 'blue' }));
  const n4 = N4([['p', 'Full attention hits the hardware limit around 512 tokens, and existing sparse methods (Sparse Transformer, Longformer, etc.) are empirical, with no theoretical guarantees such as universal approximation or Turing completeness'],
    ['i', 'Viewing attention as a graph, random edges shorten paths to log length, and <b class="g">when global tokens form a star graph</b> universal approximation is proven even without random edges'],
    ['e', 'Controlled comparison (@512, no global, MLM / SQuAD / MNLI): BERT-base 64.2 / 88.5 / 83.4, Window 58.3 / 76.4 / 73.1, <b class="g">Random + Window 62.7 / 85.1 / 80.5</b>. No ablation of configurations with global'],
    ['l', 'No free lunch: full attention finds the farthest vector in 1 layer, but sparse with Õ(n) edges needs polynomially many layers. The best QA configuration uses no random (r = 0)']]);
  const ch = n4.top - 20 - 352, k = Math.min(1.05, (ch - 84) / 170);
  slides.push({ part: 'p2', sub: 'BigBird', short: 'BigBird', steps: 2,
    title: 'No expressiveness guarantee existed, so\n**global proved universal approximation**',
    cues: [cue('Turing complete', 'The Turing completeness proof uses a sparse encoder and decoder together and assumes arbitrary precision')],
    foot: foot(paper('Big Bird: Transformers for Longer Sequences', 2020, '2007.14062') + ' Table 1, §3.2 · §3.4. The 3 random links and step counts in the graph are example values. The gray arc is a random link not used by the path.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: 'How many steps from token 0 to token 11?' }, svs(60, 80, 900, 170, k, g) + svs(1100, 80, 560, 170, k, hop)) + n4.html });
}

/* ---------- PART 3 층 배치 ---------- */
mapSlide(MAPCFG, 'p3', 3, 'The layer branch turns the window into cache rules\nand **lays out local · global layers**', 'Layer map');
{
  const cs = 22, W = 4;
  const fig = sv(1150, 96, 480, 470,
    Gs(0, mgrid(40, 40, N16, cs, (t, s) => t - s < W ? 'am' : '', { op: .8, ax: 1 }))
    + Gs(1, [0, 1, 2, 3].map((k) => B(40 + k * 60, 398, 54, 40, NEW, 'var(--gs)', 6) + T(67 + k * 60, 424, 'slot ' + k, { z: 15, b: 700, c: 'g' })).join('') + T(300, 424, '4-slot cache', { a: 'start', z: 17, b: 700, c: 'g' })));
  drv({ part: 'p3', sub: 'Mistral SWA: derivation', short: 'SWA derivation', steps: 3,
    title: 'The cache grew with context and cut throughput, so\n**every layer got a W = 4096 window and a ring cache**',
    head: 'How did the window turn into cache management?',
    rows: [[tex(String.raw`\mathcal{S}_t = \{\, s : \class{am}{t - W < s \le t} \,\},\quad W = 4096\ \ (\text{all 32 layers})`), 0, 104],
      [tex(String.raw`\text{cache slot}(s) = \class{g}{s \bmod W} \;\Rightarrow\; \text{cache size} = W\ \ (\text{independent of } N)`), 1, 104],
      [tex(String.raw`\text{theoretical attention span} = L \cdot W = 32 \cdot 4096 = 131{,}072\ \ (\text{training context } 8{,}192)`), 2, 104],
      [tex(String.raw`\text{cache at 32K context}:\ \ 32{,}768 \to 4{,}096 = \boxed{1/8}`), 3, 110]],
    z: 27, top: 92, lw: 1040, fig, cues: [],
    nar: [['p', 'In vanilla attention, compute is quadratic in length and memory linear in tokens, so inference latency grows and less cache room cuts throughput. No prior work’s limit is named; Sparse Transformer and Longformer are cited as the SWA source'],
      ['i', 'Information moves forward W cells per layer, so <b class="g">after k layers it reaches k·W</b> and tokens outside the window still affect the prediction']],
    foot: foot(paper('Mistral 7B', 2023, '2310.06825') + '. Figure is an example with ' + tex(String.raw`N = 16,\ W = 4`) + '. ' + tex(String.raw`L`) + ': number of layers.') });
}
{
  const W = 4, cw = 130;
  const col = (t, i) => { const x = 90 + i * 140; let s = T(x + cw / 2, 0, 't = ' + t, { z: 19, b: 800 });
    for (let k = 0; k < W; k++) { const tok = t - ((t - k) % W + W) % W, nw = tok === t; s += B(x, 20 + k * 62, cw, 52, nw ? NEW : 'var(--soft2)', nw ? 'var(--gs)' : 'var(--soft)', 6) + T(x + cw / 2, 20 + k * 62 + 34, 'token ' + tok, { z: 18, b: nw ? 800 : 500, c: nw ? 'g' : 'ink' }); }
    return s; };
  const left = [0, 1, 2, 3].map((k) => T(0, 20 + k * 62 + 34, 'slot ' + k, { a: 'start', z: 17, b: 700, c: 'mute' })).join('')
    + Gs(0, col(3, 0) + col(4, 1), 0) + Gs(1, col(5, 2) + col(6, 3), 0) + Gs(2, col(7, 4) + col(8, 5), 0) + T(90, 300, 'green: slot just written', { a: 'start', z: 18, b: 700, c: 'g' });
  const ch0 = L(60, 300, 560, 300, 'stroke:var(--line);stroke-width:2') + L(60, 300, 60, 20, 'stroke:var(--line);stroke-width:2')
    + L(60, 300, 520, 40, 'stroke:var(--ink);stroke-width:3') + L(60, 300, 180, 232, 'stroke:var(--g);stroke-width:4') + L(180, 232, 540, 232, 'stroke:var(--g);stroke-width:4')
    + T(522, 34, 'dense: grows with N', { a: 'end', z: 17, b: 700 }) + T(540, 222, 'SWA: stops at W', { a: 'end', z: 17, b: 800, c: 'g' })
    + T(180, 326, 'N = W', { z: 16, b: 600, c: 'mute' }) + T(560, 326, 'context length N →', { a: 'end', z: 16, b: 600, c: 'mute' }) + T(50, 30, 'cache', { a: 'end', z: 16, b: 600, c: 'mute' });
  const ns = NS([['e', '<b class="g">No controlled comparison</b> (no ablation with vs without SWA). Paper headline: at 16K with W = 4096 the modified FlashAttention / xFormers is 2× faster than vanilla attention, and at 32K cache memory shrinks 8× with no quality impact (no supporting numbers)'],
    ['l', '131,072 is a theoretical span; the training context is 8,192, and there are no long-context benchmark results. No later paper sentence directly naming Mistral SWA’s limit was found (unverified)']], [880, 800]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 96) / 330);
  slides.push({ part: 'p3', sub: 'Mistral SWA', short: 'Mistral SWA', steps: 2,
    title: 'A W-slot ring buffer decouples cache size,\nbut **no controlled comparison tests quality**',
    cues: [],
    foot: foot(paper('Mistral 7B', 2023, '2310.06825') + '. Left is an example with ' + tex(String.raw`W = 4`) + '. The right curve is a schematic showing shape only.'),
    body: cardS({ x: 120, y: 352, w: 1040, h: ch, d: .2, cls: 'gl', head: 'How do the 4 cache slots change as tokens arrive?' }, svs(40, 90, 960, 320, k, left))
      + cardS({ x: 1190, y: 352, w: 610, h: ch, d: .4, head: 'Cache size as context grows' }, svs(10, 96, 590, 340, k, ch0)) + ns.html });
}
{
  const cs = 22, W = 5;
  const fig = sv(1150, 96, 480, 470,
    Gs(0, mgrid(40, 40, N16, cs, (t, s) => t - s < W + 4 ? 'am' : '', { op: .8, ax: 1 }))
    + Gs(1, mgrid(40, 40, N16, cs, (t, s) => t - s < W + 4 ? '' : 'ink', { op: .15, ov: 1 }) + T(40, 420, 'faded: keys pushed out of the window', { a: 'start', z: 17, b: 600, c: 'mute' }))
    + Gs(2, mgrid(40, 40, N16, cs, (t, s) => s < 4 && t - s >= W + 4 ? 'g' : '', { op: .9, ov: 1 }) + T(40, 448, 'green: 4 sink cells put back', { a: 'start', z: 17, b: 700, c: 'g' })));
  drv({ part: 'p3', sub: 'StreamingLLM: belief and counterexample', short: 'Sink derivation', steps: 3,
    title: 'Belief: keeping a window of recent KV is enough\n→ Paper: **without the first tokens PPL collapses to 3359**',
    head: 'What breaks when the first tokens leave the window?',
    rows: [[tex(String.raw`o_t = \sum_{s \in \mathcal{S}_t} \frac{\exp(\class{dl_1_d}{q_t^\top} \class{dl_d_1}{k_s})}{\underbrace{\textstyle\sum_{u \in \mathcal{S}_t} \exp(\class{dl_1_d}{q_t^\top} \class{dl_d_1}{k_u})}_{\text{first tokens take a large share}}}\, \class{dl_d_1}{v_s}`), 0, 230],
      [tex(String.raw`\mathcal{S}_t = \{\, t - W < s \le t \,\}:\ \ \text{without first tokens the denominator collapses}\ \Rightarrow\ \text{PPL } 3359.95`), 1, 66],
      [tex(String.raw`\mathcal{S}_t = \class{g}{\{0, 1, 2, 3\}} \cup \{\, t - W + 4 < s \le t \,\}\ \Rightarrow\ \text{PPL } \class{g}{9.59}`), 2, 66],
      [tex(String.raw`\text{positions renumbered by order in cache}:\ [0,1,2,3,\,10,\dots,15] \to [0,\dots,9]`), 3, 70]],
    z: 26, top: 84, lw: 1040, fig, cues: [cue('Later models', 'DeepSeek-V4 CSA also has a learnable sink logit added to the softmax denominator')],
    nar: [['p', 'Belief: window attention keeping only recent KV is the "intuitive approach" (the paper attributes it to Longformer). But a window cache on <b class="g">a model trained with full attention</b> collapses once the first tokens’ KV is evicted (Llama-2-13B, PPL 5158 on PG19 65K). Dense fails beyond the pretraining length'],
      ['i', 'Softmax sums to 1, so the model needs a place to dump unneeded attention, and the first tokens, visible to all later tokens, are learned as that <b class="g">sink</b>. Evicting the sink KV collapses the denominator']],
    foot: foot(paper('Efficient Streaming Language Models with Attention Sinks', 2023, '2309.17453') + '. PPL in the formulas: Llama-2-7B, cache 0+4096 and 4+4092. Figure is an example with ' + tex(String.raw`N = 16`) + ' and a 9-cell window.') });
}
{
  /* 원리 장: cache 칸 수는 같고 처음 4칸만 다르다 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const slot = (k, tok, c) => (c === 'g' ? kc(24 + k * 62, 64, 56, 56, 'a', String(tok)) : B(24 + k * 62, 64, 56, 56, c === 'am' ? SUB : 'var(--soft2)', c === 'am' ? 'var(--soft)' : 'var(--soft)', 6) + T(52 + k * 62, 99, String(tok), { z: 17, b: 700, c: c === 'am' ? 'amber' : 'ink' }));
  const gone = (toks) => toks.map((tok, k) => kc(24 + k * 62, 190, 56, 56, 'x') + T(52 + k * 62, 225, String(tok), { z: 17, b: 600, c: 'mute' })).join('');
  const B2 = lt(30, '12-slot cache example · number = token kept (t = 23)') + [...Array(12).keys()].map((k) => slot(k, 12 + k, 'am')).join('')
    + lt(170, 'evicted tokens') + gone([0, 1, 2, 3]) + lt(290, 'dropping the first tokens breaks the softmax denominator', 'ink', 20) + lt(340, 'sink 0 + recent 4,096 slots', 'amber', 21);
  const A2 = lt(30, '12-slot cache example · number = token kept (t = 23)') + [...Array(12).keys()].map((k) => (k < 4 ? slot(k, k, 'g') : slot(k, 12 + k, ''))).join('')
    + lt(170, 'evicted tokens') + gone([12, 13, 14, 15]) + lt(290, 'the first 4 tokens stay as sinks for the denominator', 'ink', 20) + lt(340, 'sink 4 + recent 4,092 slots', 'g', 21);
  principle({ part: 'p3', sub: 'StreamingLLM: same cache size', short: 'Sink figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Same 4,096-slot cache, first 4 slots kept as sinks:\n**PPL drops from 3359.95 to 9.59**', metric: 'PPL (lower is better)',
    B: { h: 'window: recent tokens only', fig: B2, v: 3359.95, t: '3359.95' }, A: { h: 'StreamingLLM: 4 sinks + window', fig: A2, v: 9.59, t: '9.59' },
    keep: 'Llama-2-7B, PG19 400K tokens and a 4,096-slot total cache are fixed; only keeping the first 4 slots as sinks differs',
    foot: foot(paper('Efficient Streaming Language Models with Attention Sinks', 2023, '2309.17453') + ' Table 2. Figure is a 12-slot example. Bars: cache 0 + 4,096 vs 4 + 4,092 in the same table. Bars start at 0.') });
}
{
  const PP = [['0', 3359.95], ['1', 11.88], ['2', 10.51], ['4', 9.59], ['8', 9.54]];
  const bars = PP.map((p, i) => { const y = 20 + i * 66, big = p[1] > 100, w = big ? 520 : p[1] / 12 * 460, on = i === 3;
    return T(0, y + 28, 'first ' + p[0], { a: 'start', z: 20, b: 700, c: on ? 'g' : 'ink' }) + '<rect x="130" y="' + y + '" width="' + w.toFixed(1) + '" height="40" rx="5" style="fill:' + (big ? 'var(--amber)' : on ? 'var(--g)' : 'var(--soft2)') + '"/>'
      + (big ? '<rect x="560" y="' + (y - 4) + '" width="16" height="48" style="fill:var(--card)"/>' : '') + T(130 + w + 14, y + 28, String(p[1]), { a: 'start', z: 20, b: on || big ? 800 : 600, c: on ? 'g' : big ? 'amber' : 'ink' }); }).join('')
    + T(130, 360, 'bar length: PPL (axis cut for 0)', { a: 'start', z: 16, b: 500, c: 'mute' });
  const slots = [...Array(12).keys()].map((k) => { const sink = k < 4; return B(k * 62, 0, 56, 56, sink ? NEW : SUB, sink ? 'var(--gs)' : 'var(--soft)', 6) + T(k * 62 + 28, 35, String(sink ? k : 12 + k), { z: 17, b: 700, c: sink ? 'g' : 'amber' }); }).join('')
    + T(0, 90, '4 sink slots (tokens 0–3)', { a: 'start', z: 17, b: 800, c: 'g' }) + T(248, 90, 'recent window, 8 slots (tokens 16–23)', { a: 'start', z: 17, b: 800, c: 'amber' });
  const ns = NS([['e', 'Controlled comparison (PG19 400K tokens, Llama-2-7B, total cache 4096): with 0 / 1 / 2 / 4 / 8 first tokens PPL is 3359.95 / 11.88 / 10.51 / <b class="g">9.59</b> / 9.54. Replacing the first 4 with newline tokens still gives 5.60 (originally 5.40, 13B, 65K), so the sink works by position, not meaning'],
    ['l', 'It neither extends the context window nor adds long-term memory, so information outside the cache is unused, and a larger cache does not steadily lower PPL (Llama-2-7B: 9.08 at 4+2044, 9.59 at 4+4092). MoBA calls sink and window task-specific predefined structures']], [900, 780]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 90) / 370);
  slides.push({ part: 'p3', sub: 'StreamingLLM', short: 'StreamingLLM',
    title: 'The first 4 tokens bring PPL back to 9.59,\nbut **tokens outside the cache stay unused**',
    cues: [],
    foot: foot(paper('Efficient Streaming Language Models with Attention Sinks', 2023, '2309.17453') + ' Table 1 · 2 · 6. The cache figure is an example at ' + tex(String.raw`t = 23`) + '.'),
    body: cardS({ x: 120, y: 352, w: 860, h: ch, d: .2, cls: 'gl', head: 'How many first tokens must stay? (Llama-2-7B)' }, svs(40, 84, 800, 370, k, bars))
      + cardS({ x: 1010, y: 352, w: 790, h: ch, d: .4, head: 'cache = sink + recent window' }, sv(30, 110, 740, 120, slots)) + ns.html });
}
{
  const lay = (pat, n) => [...Array(n).keys()].map((i) => { const g = pat[i % pat.length] === 'G', y = (n - 1 - i) * 30; return B(0, y, 120, 26, g ? 'var(--ink)' : SUB, g ? 'var(--soft2)' : 'var(--soft)', 5) + T(60, y + 19, g ? 'global' : 'local', { z: 15, b: g ? 800 : 600, c: g ? 'ink' : 'amber' }); }).join('');
  const fig = sv(1180, 100, 440, 440,
    Gs(1, T(60, 0, 'Gemma 2', { z: 18, b: 800 }) + '<g transform="translate(0,16)">' + lay('LG', 12) + '</g>')
    + Gs(2, T(260, 0, 'Gemma 3', { z: 18, b: 800, c: 'g' }) + '<g transform="translate(200,16)">' + lay('LLLLLG', 12) + '</g>')
    + Gs(2, T(0, 420, 'bottom is layer 1; only 12 layers shown', { a: 'start', z: 16, b: 500, c: 'mute' })));
  drv({ part: 'p3', sub: 'Gemma 2 → 3: derivation', short: 'Gemma derivation', steps: 3,
    title: 'Long-context KV exploded, so some layers got windows\nand **only global layers keep the full KV**',
    head: 'What if only some layers use a window?',
    rows: [[tex(String.raw`\mathcal{S}^{(\ell)}_t = \{\, s : t - W < s \le t \,\}\qquad (\text{window in every } \ell)`), 0, 100],
      [tex(String.raw`\mathcal{S}^{(\ell)}_t = \begin{cases} \{\, s : t - W < s \le t \,\} & \ell:\ \text{local} \\ \{\, s : s \le t \,\} & \ell:\ \class{g}{\text{global}} \end{cases}\quad \text{Gemma 2: 1:1},\ W = 4096`), 1, 150],
      [tex(String.raw`\text{Gemma 3: local : global} = \class{g}{5 : 1},\ \ W = \class{g}{1024}`), 2, 96],
      [tex(String.raw`\text{KV} \;\propto\; \class{g}{G} \cdot N \;+\; L_{\text{local}} \cdot W`), 3, 100]],
    z: 26, top: 84, lw: 1040, fig, cues: [],
    nar: [['p', 'The Gemma 2 paper presents local-global alternation only as an existing technique from Longformer (Beltagy 2020) and states no blocker (unverified). Gemma 3: KV cache memory explodes at long context; at 2B · 32K the global-only KV is <b class="g">60%</b> of model memory'],
      ['i', '(Gemma 3) Only global layers need to see the long context, so raising the local ratio and shrinking the window leaves perplexity nearly unchanged while KV drops sharply']],
    foot: foot(paper('Gemma 2', 2024, '2408.00118') + ' · ' + paper('Gemma 3', 2025, '2503.19786') + '. ' + tex(String.raw`G`) + ': number of global layers, ' + tex(String.raw`L_{\text{local}}`) + ': number of local layers.') });
}
{
  const bar = (y, lab, v, txt, c) => T(0, y + 30, lab, { a: 'start', z: 20, b: 700 }) + '<rect x="300" y="' + y + '" width="' + (v * 7).toFixed(0) + '" height="44" rx="5" style="fill:' + c + '"/>' + T(300 + v * 7 + 14, y + 30, txt, { a: 'start', z: 21, b: 800, c: c === NEW ? 'g' : 'ink' });
  const kv = bar(10, 'global-only', 60, '60%', 'var(--soft2)') + bar(90, '“1:3, sw=1024”', 14, 'under 15%', NEW);
  const R = [['inference window', '4096', '2048', '1024'], ['validation PPL', '1.63', '1.63', '1.64']];
  const ns = NS([['e', 'Controlled comparison (Gemma 3, text model): raising local:global up to 7:1 barely affects PPL, shrinking the window keeps PPL nearly the same, and 2B · 32K KV is 60% for global-only vs <b class="g">under 15%</b> for “1:3, sw=1024”. In Gemma 2 (9B), shrinking only the inference window 4096 → 1024 after training gives PPL 1.63 → 1.64'],
    ['l', 'PPL degrades quickly beyond 128K, and RULER at 128K is lower than at 32K (Gemma 3 IT 27B 91.1 → 66.0). The Gemma 2 paper’s conclusion does not address the KV limit']], [960, 720]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 90) / 150);
  slides.push({ part: 'p3', sub: 'Gemma 2 → 3', short: 'Gemma',
    title: 'Mostly local layers with W = 1024 cut KV\n**from 60% to under 15%, PPL unchanged**',
    cues: [],
    foot: foot(paper('Gemma 3', 2025, '2503.19786') + ' Fig. 3–5 (2B ablation, bars use numbers from the text) · ' + paper('Gemma 2', 2024, '2408.00118') + ' Table 10(9B).'),
    body: cardS({ x: 120, y: 352, w: 1000, h: ch, d: .2, cls: 'gl', head: 'At 2B · 32K, what % of model memory is the KV cache?' }, svs(40, 90, 920, 150, k, kv))
      + cardS({ x: 1150, y: 352, w: 650, h: ch, d: .35, head: 'Gemma 2: smaller inference window' }, svs(30, 90, 590, 150, k,
        R.map((r, i) => r.map((c, j) => T(j ? 230 + (j - 1) * 130 : 0, 40 + i * 90, c, { a: j ? 'middle' : 'start', z: j ? 24 : 19, b: i === 0 ? 600 : 800, c: i === 1 && j === 3 ? 'g' : (i === 0 ? 'mute' : 'ink') })).join('')).join('') + L(0, 70, 590, 70, 'stroke:var(--line);stroke-width:1.5')))
      + ns.html });
}

/* ---------- PART 4 학습 가능한 선택 ---------- */
mapSlide(MAPCFG, 'p4', 4, 'The learned branch replaces position patterns with\n**scoring and top-k inside the model**', 'Learned map');
/* NSA: 통념을 뒤집은 논문이라 첫 장 제목에 통념과 반례를 쓴다(원문 §2 절 제목이 통념을 직접 지목) */
{
  const RW = [['Full attention', .437, 'var(--mute)', 'Full model as is'], ['H2O', .303, SUB, 'Full model + sparse at inference'], ['Quest', .392, SUB, 'Full model + sparse at inference'], ['NSA', .469, NEW, 'trained sparse from scratch']];
  const s = RW.map((r, i) => hbar(220, 20 + i * 92, 520, 52, r[1], .5, r[2], r[0], r[1].toFixed(3)) + T(220, 20 + i * 92 + 76, r[3], { a: 'start', z: 15, b: 600, c: 'mute' })).join('')
;
  slides.push({ part: 'p4', sub: 'NSA: belief and counterexample', short: 'NSA belief',
    title: 'Belief: sparse is an approximation added at inference\n→ Paper: **trained sparse from scratch, it beats Full**', cues: [],
    foot: foot(paper('Native Sparse Attention', 2025, '2502.11089') + ' Table 2. 27B MoE (3B active), 8K pretraining then 32K continued training. H2O and Quest applied at the same sparsity.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'LongBench average, same 27B model and same data' }, sv(60, 100, 1060, 420, s))
      + NC(1325, 352, 475, 588, [['p', 'Belief: sparse is an approximation added only at inference on top of trained Full attention (paper §2 "The Illusion of Efficient Inference", "The Myth of Trainable Sparsity"). Then H2O cuts only decode, MInference only prefill, and post-hoc top-20% attention covers only 70% of scores, losing quality'],
        ['i', 'Attention scores <b class="g">cluster in blocks</b> of adjacent keys, so selecting contiguous blocks keeps the key patterns while gaining contiguous memory access and trainability']]) });
}
/* key 한 줄(t = 15, key 0~15) 위에 세 갈래를 같은 x축으로 쌓는 그림 */
{
  const cs = 20, X0 = 120, lane = (y, lab, c, body) => T(X0 - 14, y + 24, lab, { a: 'end', z: 17, b: 800, c }) + body;
  const PHI = [tex(String.raw`\varphi(K_1)`), tex(String.raw`\varphi(K_2)`), tex(String.raw`\varphi(K_3)`), tex(String.raw`\varphi(K_4)`)];
  const keys = lane(4, 'key', 'mute', strip(X0, 10, N16, cs, 34, () => 'ink', .18) + [0, 4, 8, 12].map((s) => L(X0 + s * cs - 1, 0, X0 + s * cs - 1, 52, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:4 3')).join(''));
  const cmp = lane(84, 'cmp', 'amber', [0, 1, 2, 3].map((b) => B(X0 + b * 4 * cs, 90, 4 * cs - 4, 34, SUB, 'var(--soft)', 6) + ML(X0 + b * 4 * cs + 2 * cs - 2, 113, PHI[b], { z: 15, c: 'amber' })).join('') + ML(X0 + 16 * cs + 12, 113, tex(String.raw`p^{\text{cmp}}_t`), { a: 'start', z: 15, c: 'amber' }));
  const slc = lane(164, 'select', 'g', strip(X0, 170, N16, cs, 34, (s) => (s >= 4 && s < 8) || (s >= 12) ? 'g' : '', .85) + T(X0 + 16 * cs + 12, 193, 'top-2 block', { a: 'start', z: 15, b: 700, c: 'g' })
    + AR(X0 + 6 * cs, 126, X0 + 6 * cs, 168, 'var(--amber)', 2) + AR(X0 + 14 * cs, 126, X0 + 14 * cs, 168, 'var(--amber)', 2));
  const win = lane(244, 'window', 'ink', strip(X0, 250, N16, cs, 34, (s) => s >= 13 ? 'ink' : '', .6) + T(X0 + 16 * cs + 12, 273, 'last 3 cells', { a: 'start', z: 15, b: 600 }));
  const fig = sv(1080, 96, 560, 460, Gs(0, keys) + Gs(1, win) + Gs(2, cmp) + Gs(3, slc)
    + Gs(3, T(0, 340, 'example: query t = 15, blocks of 4 cells', { a: 'start', z: 16, b: 500, c: 'mute' })));
  drv({ part: 'p4', sub: 'NSA: derivation', short: 'NSA derivation', steps: 3,
    title: 'For trainable sparsity, the single dense branch became\n**three branches (compress, select, window) and a gate**',
    head: 'What if the KV a query sees is split into three branches?',
    rows: [[tex(String.raw`o_t = \mathrm{Attn}\big(q_t,\ K_{\le t},\ V_{\le t}\big)\qquad (\text{dense})`), 0, 92],
      [tex(String.raw`o^*_t = \sum_{c \,\in\, \{\text{cmp},\, \text{slc},\, \text{win}\}} \class{g}{g^c_t}\, \mathrm{Attn}\big(q_t,\ \tilde K^c_t,\ \tilde V^c_t\big),\quad g^c_t = \sigma\big(\mathrm{MLP}(x_t)\big)`), 1, 112],
      [tex(String.raw`\class{am}{\tilde K^{\text{cmp}}_t} = \big\{\varphi(k_{id+1\,:\,id+l})\big\},\quad p^{\text{cmp}}_t = \mathrm{softmax}\big(q_t^\top \tilde K^{\text{cmp}}_t\big)\quad (l = 32,\ d = 16)`), 2, 100],
      [tex(String.raw`\mathcal{I}_t = \mathrm{TopK}_{n}\Big(\class{g}{\textstyle\sum_{h \in \text{group}}} p^{\text{slc},(h)}_t\Big),\ \ \tilde K^{\text{slc}}_t = \mathrm{Cat}\{k_{il'+1\,:\,(i+1)l'}\}\quad (l' = 64,\ n = 16)`), 3, 120]],
    z: 25, top: 84, lw: 960, fig, cues: [cue('Score reuse', 'The selection branch reuses the compression branch’s scores ' + tex(String.raw`p^{\text{cmp}}_t`) + ' as block scores')],
    foot: foot(paper('Native Sparse Attention', 2025, '2502.11089') + '. The 16 selected blocks always include the first block and the 2 most recent blocks; window ' + tex(String.raw`w = 512`) + '.') });
}
{
  // dims: 상자 아래 손글씨 크기
  const bx = (x, y, w, lab, c, dims) => B(x, y, w, 50, c === 'g' ? NEW : c === 'am' ? SUB : 'var(--soft2)', c === 'g' ? 'var(--gs)' : 'var(--soft)', 8) + ML(x + w / 2, y + 32, lab, { z: 18, c: c === 'am' ? 'amber' : (c || 'ink') }) + (dims ? dimsvg(x + w / 2, y + 80, dims, 24) : '');
  const ys = [20, 150, 280], lab = [['compress', 'am', ['(s\u2212l)/d', 'd-k'], '4,094'], ['select', 'g', ["n.l'", 'd-k'], '1,024'], ['window', 'ink', ['w', 'd-k'], '512']];
  const GT = [tex(String.raw`g^{\text{cmp}}_t`), tex(String.raw`g^{\text{slc}}_t`), tex(String.raw`g^{\text{win}}_t`)];
  let f = bx(0, 150, 150, [tex(String.raw`K, V`), ' cache'], '', ['s', 'd-k']);
  lab.forEach((r, i) => { f += AR(150, 175, 238, ys[i] + 25, 'var(--mute)', 2) + bx(240, ys[i], 230, r[0], r[1], r[2]) + AR(470, ys[i] + 25, 538, ys[i] + 25, 'var(--mute)', 2) + bx(540, ys[i], 150, 'Attn', '') + AR(690, ys[i] + 25, 758, 160 + i * 15, 'var(--mute)', 2)
    + T(590, ys[i] - 8, '× ' , { a: 'start', z: 17, b: 700, c: 'g' }) + ML(607, ys[i] - 8, GT[i], { a: 'start', z: 15, c: 'g' }); });
  f += bx(760, 143, 110, [tex(String.raw`\Sigma \to o_t`)], 'g');
  const rd = [['dense', 65536, 'var(--soft2)', 'ink'], ['compress 4,094', 4094, 'var(--amber)', 'amber'], ['select 1,024', 1024, 'var(--g)', 'g'], ['window 512', 512, 'var(--ink)', 'ink']];
  let x = 0; const bar = T(0, 20, 'Tokens read per decode step (64K)', { a: 'start', z: 18, b: 700 })
    + '<rect x="0" y="40" width="560" height="36" rx="5" style="fill:var(--soft2)"/>' + T(560, 100, 'dense 65,536', { a: 'end', z: 17, b: 600 });
  const nsa = rd.slice(1).map((r) => { const w = r[1] / 65536 * 560, s = '<rect x="' + x.toFixed(1) + '" y="130" width="' + w.toFixed(1) + '" height="36" style="fill:' + r[2] + '"/>'; x += w; return s; }).join('')
    + T(x + 12, 156, 'NSA 5,632 → 11.6× fewer', { a: 'start', z: 18, b: 800, c: 'g' }) + T(0, 196, 'compress 4,094 · select 1,024 · window 512', { a: 'start', z: 16, b: 600, c: 'mute' });
  const ns = NS([['e', 'Controlled comparison (27B MoE, 3B active; Full and NSA pretrained at 8K on the same data, then continued at 32K): LongBench average <b class="g">0.469</b> vs Full 0.437, 9 general benchmarks 0.456 vs 0.443, 64K needle correct at all positions, AIME24 (SFT, 16K) 0.146 vs 0.092'],
    ['l', 'The paper has no Limitations section. It says short sequences may not get the full efficiency benefit and the cause of block clustering needs more study. No per-branch ablation']], [960, 720]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 90) / 420);
  slides.push({ part: 'p4', sub: 'NSA', short: 'NSA',
    title: 'NSA reads only 5,632 cells in 64K decode,\n**an 11.6× cut in memory access**',
    cues: [cue('kernel', 'At 64K the attention kernel was 9.0× faster forward and 6.0× faster backward than Triton FlashAttention-2')],
    foot: foot(paper('Native Sparse Attention', 2025, '2502.11089') + ' Table 4 (expected speedup computed from memory access, not measured latency). Compressed cells ' + tex(String.raw`\lfloor (65536 - 32)/16 \rfloor = 4{,}094`) + ', total ' + tex(String.raw`4094 + 1024 + 512 = 5{,}630 \approx 5{,}632`) + ' (paper’s value), ' + tex(String.raw`65536 / 5632 = 11.6`) + '.'),
    body: cardS({ x: 120, y: 352, w: 980, h: ch, d: .2, cls: 'gl', head: 'How are the three branches combined? (tensor shapes)' }, svs(50, 84, 900, 420, k, f))
      + cardS({ x: 1125, y: 352, w: 675, h: ch, d: .4, head: 'What is read less?' }, svs(40, 96, 600, 220, Math.min(1, (ch - 96) / 220), bar + nsa)) + ns.html });
}
{
  const cs = 22, B4 = 4, pick = (t) => { const b = Math.floor(t / B4); return b ? (t * 3 + 1) % b : -1; };
  const fig = sv(1150, 96, 480, 470,
    Gs(0, mgrid(40, 40, N16, cs, () => 'ink', { op: .1, ax: 1 }) + [4, 8, 12].map((s) => L(40 + s * cs - 1, 30, 40 + s * cs - 1, 40 + N16 * cs, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:4 3')).join(''))
    + Gs(2, mgrid(40, 40, N16, cs, (t, s) => Math.floor(s / B4) === Math.floor(t / B4) ? 'am' : '', { op: .85, ov: 1 }))
    + Gs(1, mgrid(40, 40, N16, cs, (t, s) => Math.floor(s / B4) === pick(t) ? 'g' : '', { op: .85, ov: 1 }))
    + Gs(3, T(40, 420, 'green: selected past block, amber: current block', { a: 'start', z: 16, b: 600 })));
  drv({ part: 'p4', sub: 'MoBA: derivation', short: 'MoBA derivation', steps: 3,
    title: 'Instead of predefined structures like sink or window,\n**the query picks blocks like MoE experts**',
    head: 'How are blocks chosen?',
    rows: [[tex(String.raw`I_i = \big[\,(i-1)B + 1,\ iB\,\big],\qquad i = 1, \dots, N/B`), 0, 92],
      [tex(String.raw`s_i = \big\langle\, q,\ \class{g}{\mathrm{mean\_pool}\big(K[I_i]\big)} \,\big\rangle\qquad (\text{no extra parameters})`), 1, 100],
      [tex(String.raw`g_i = \mathbf{1}\big[\, s_i \in \mathrm{Topk}(\{s_j\},\ k) \,\big],\qquad \mathcal{S}_t = \bigcup_{g_i = 1} I_i`), 2, 104],
      [tex(String.raw`\text{future block: } s_i = -\infty,\qquad \class{am}{\text{current block always included}} + \text{causal mask}`), 3, 100]],
    z: 26, top: 92, lw: 1040, fig, cues: [cue('MoE analogy', 'The current block corresponds to the shared expert in MoE')],
    nar: [['p', 'Predefined structures such as sink (StreamingLLM) and sliding window (Longformer) are task-specific and may hurt generalization; inference-only dynamic sparsity (Quest, MInference) does not cut training cost; linear attention is costly to convert existing models to'],
      ['i', 'Moving MoE routing into attention so that <b class="g">the query picks blocks itself</b> ("less structure") makes sink and window special cases, and allows free switching with full attention without extra parameters']],
    foot: foot(paper('MoBA: Mixture of Block Attention for Long-Context LLMs', 2025, '2502.13189') + '. Figure is an example with ' + tex(String.raw`N = 16,\ B = 4,\ k = 2`) + ' (current block included). Selected blocks are example values.') });
}
{
  /* 원리 장: query t = 15가 읽는 key. block 4칸, k = 2(현재 block 포함), 점수는 MoBA 장의 예시 값 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), cw = 44, bx = (b) => 24 + b * 4 * cw;
  const am = (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" style="fill:' + SUB + ';fill-opacity:.3;stroke:' + SUB + ';stroke-width:1.5"/>';
  const lab = (b, t, c) => T(bx(b) + 2 * cw - 2, 76, t, { z: 16, b: 700, c: c || 'mute' });
  const B3 = lt(30, 'query t = 15 · 16 keys = 4 blocks (B = 4), example') + [0, 1, 2, 3].map((b) => lab(b, 'block ' + (b + 1)) + am(bx(b), 90, 4 * cw - 6, 50)).join('')
    + lt(190, 'the query reads every earlier key', 'ink', 20) + lt(226, 'RULER 128K: all 131,072 keys') + lt(340, 'compute and reads grow with context', 'amber', 21);
  const A3 = lt(30, 'query t = 15 · 16 keys = 4 blocks (B = 4), example') + lab(0, 'picked s = 0.61', 'g') + lab(1, 's = 0.12') + lab(2, 's = 0.30') + lab(3, 'current block', 'g')
    + kc(bx(0), 90, 4 * cw - 6, 50, 'a') + kc(bx(1), 90, 4 * cw - 6, 50, 'x') + kc(bx(2), 90, 4 * cw - 6, 50, 'x') + kc(bx(3), 90, 4 * cw - 6, 50, 'a')
    + lt(190, 'pick blocks by q · mean-pooled block key', 'ink', 20) + lt(226, 'RULER 128K: only 4,096 × 12 = 49,152 (62.5% skipped)') + lt(340, 'current block always, the rest by top score', 'g', 21);
  principle({ part: 'p4', sub: 'MoBA: blocks read', short: 'MoBA figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Picking blocks instead of reading every key,\n**RULER 128K goes 0.7849 → 0.7818**', metric: 'RULER 128K (higher is better)',
    B: { h: 'Full: all earlier keys', fig: B3, v: .7849, t: '0.7849' }, A: { h: 'MoBA: current + top-k blocks', fig: A3, v: .7818, t: '0.7818' },
    keep: 'Same Llama-3.1-8B continued to 1M with the same recipe; MoBA also keeps the last 3 layers and generation on Full',
    foot: foot(paper('MoBA', 2025, '2502.13189') + ' Table 2. Figure is an example with ' + tex(String.raw`N = 16,\ B = 4,\ k = 2`) + ' (current block included); scores ' + tex(String.raw`s_i`) + ' are example values. ' + tex(String.raw`4{,}096 \times 12 = 49{,}152`) + ', ' + tex(String.raw`1 - 49{,}152 / 131{,}072 = 62.5\%`) + '. Bars: RULER@128K (block 4,096 · top-12) in the same table. Bars start at 0.') });
}
{
  const Q = [[7, [0.42]], [11, [0.18, 0.55]], [15, [0.61, 0.12, 0.30]]];
  const col = (q, i) => { const x = i * 340, b = Math.floor(q[0] / 4), best = q[1].indexOf(Math.max.apply(null, q[1]));
    let s = T(x + 130, 0, 'query t = ' + q[0], { z: 20, b: 800 });
    for (let k = 0; k < 4; k++) { const y = 30 + (3 - k) * 70, fut = k > b, cur = k === b;
      s += T(x, y + 30, 'block ' + (k + 1), { a: 'start', z: 16, b: 600, c: 'mute' });
      if (fut) s += B(x + 80, y, 200, 44, 'var(--soft2)', 'none', 6, 1) + T(x + 180, y + 29, 'future: −∞', { z: 18, b: 500, c: 'mute' });
      else if (cur) s += B(x + 80, y, 200, 44, SUB, 'var(--soft)', 6) + T(x + 180, y + 29, 'current: always', { z: 18, b: 700, c: 'amber' });
      else { const v = q[1][k], on = k === best; s += '<rect x="' + (x + 80) + '" y="' + y + '" width="' + (v * 200).toFixed(0) + '" height="44" rx="6" style="fill:' + (on ? 'var(--g)' : 'var(--soft2)') + '"/>' + T(x + 90 + v * 200, y + 29, (on ? '✓ ' : '') + 's = ' + v.toFixed(2), { a: 'start', z: 18, b: on ? 800 : 500, c: on ? 'g' : 'ink' }); } }
    return s; };
  const R = [['Setting', 'block × top-k', 'Skipped'], ['8K training', '512 × 3', '81.25%'], ['1M continued', '4,096 × 12', '95.31%'], ['RULER 128K', '4,096 × 12', '62.5%']];
  const ns = NS([['e', 'Controlled comparison (Llama-3.1-8B continued to 1M, same recipe): RULER@128K MoBA <b class="g">0.7818</b> vs Full 0.7849, LongBench@32K 0.4828 vs 0.4821. Conditions: block 4096 · top-12, last 3 layers Full, generation switched to Full. In scaling laws (568M–2.1B, 8K) validation loss within 1e-3'],
    ['l', 'MoBA alone has higher trailing-token loss than Full, so the last layers or the final 10% of training must mix in Full, and SFT results are sometimes poor. MSA notes it scores large blocks by mean key and trains only with LM loss']], [960, 720]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 90) / 330);
  slides.push({ part: 'p4', sub: 'MoBA', short: 'MoBA', steps: 2,
    title: 'MoBA reads only current and top-k blocks:\n**within 0.003 of Full on RULER 128K**',
    cues: [],
    foot: foot(paper('MoBA', 2025, '2502.13189') + ' Table 1 · 2. Scores ' + tex(String.raw`s_i`) + ' on the left are example values, ' + tex(String.raw`B = 4,\ k = 2`) + '. Skipped ratio ' + tex(String.raw`= 1 - Bk/N`) + ', e.g. ' + tex(String.raw`1 - 4096 \cdot 12 / 2^{20} = 95.31\%`) + '. ' + tex(String.raw`0.7849 - 0.7818 = 0.0031`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: ch, d: .2, cls: 'gl', head: 'Which blocks do later queries pick?' }, svs(40, 84, 1030, 330, k, Gs(0, col(Q[0], 0), 0) + Gs(1, col(Q[1], 1), 0) + Gs(2, col(Q[2], 2), 0)))
      + table(1245, 352, [180, 190, 145], R, Math.min(100, (ch - 24) / 4), 19, (i, j) => j === 2 && i > 0, .45) + ns.html });
}
{
  const cs = 22, sel = (t) => [0, t, (t * 7 + 3) % (t + 1), (t * 5 + 1) % (t + 1)];
  const fig = sv(1150, 96, 480, 470,
    Gs(0, mgrid(40, 40, N16, cs, (t, s) => Math.floor(s / 4) === Math.floor(t / 4) || Math.floor(s / 4) === (t > 3 ? (t * 3 + 1) % Math.floor(t / 4) : -1) ? 'ink' : '', { op: .25, ax: 1 }) + T(40, 420, 'gray: block selection (MoBA-style, for comparison)', { a: 'start', z: 16, b: 600, c: 'mute' }))
    + Gs(2, mgrid(40, 40, N16, cs, (t, s) => sel(t).indexOf(s) >= 0 ? 'g' : '', { op: .9, ov: 1 }) + T(40, 448, 'green: DSA token selection (4 cells per row)', { a: 'start', z: 16, b: 700, c: 'g' })));
  drv({ part: 'p4', sub: 'DSA: derivation', short: 'DSA derivation', steps: 3,
    title: 'Dense is inefficient on long sequences, so a light indexer\n**distilled into an existing checkpoint picks token top-k**',
    head: 'What if a light path outside attention scores every token?',
    rows: [[tex(String.raw`s_i = \big\langle q_t,\ \mathrm{mean\_pool}(K[I_i]) \big\rangle\qquad (\text{comparison: block level, attention’s } q, K)`), 0, 84],
      [tex(String.raw`I_{t,s} = \sum_{j=1}^{H^I} \class{g}{w^I_{t,j}}\, \mathrm{ReLU}\big(\class{g}{\class{dl_d~I_1}{q^{I}_{t,j}}} \cdot \class{g}{\class{dl_d~I_1}{k^{I}_s}}\big)\qquad (\text{few heads, FP8})`), 1, 160],
      [tex(String.raw`\mathcal{S}_t = \big\{\, s : I_{t,s} \in \mathrm{Top}\text{-}k(I_{t,:}) \,\big\},\ \ \class{g}{k = 2048},\qquad u_t = \mathrm{Attn}\big(h_t,\ \{c_s\}_{s \in \mathcal{S}_t}\big)`), 2, 92],
      [tex(String.raw`\mathcal{L}^I = \sum_t D_{\mathrm{KL}}\big(p_{t,:} \,\|\, \mathrm{softmax}(I_{t,:})\big),\quad p_{t,:} = \text{L1-normalized sum of attention over all heads}`), 3, 90]],
    z: 25, top: 84, lw: 1040, fig, cues: [],
    nar: [['p', 'The inefficiency of vanilla attention on long sequences blocks deployment and scaling post-training. The paper cites NSA only as evidence of kernel efficiency without naming a limit, and does not cite MoBA'],
      ['i', '(No explicit sentence in the paper; synthesized from §2.1) Training a light indexer to mimic the dense attention distribution via KL and selecting top-k lets it be <b class="g">grafted onto an existing dense checkpoint by continued training</b> while core attention drops to O(Lk)']],
    foot: foot(paper('DeepSeek-V3.2', 2025, '2512.02556') + '. ' + tex(String.raw`c_s`) + ': MLA’s KV latent (MQA mode). The first-row block score is for comparison. Figure is an example with ' + tex(String.raw`N = 16,\ k = 4`) + '.') });
}
{
  // shp: 상자 아래 글(TeX) 또는 손글씨 크기 배열. sym을 주면 크기 왼쪽에 기호를 둔다
  const bx = (x, y, w, lab, c, shp, sym) => B(x, y, w, 50, c === 'g' ? NEW : c === 'bl' ? BLUE : 'var(--soft2)', c === 'g' ? 'var(--gs)' : c === 'bl' ? 'var(--bs)' : 'var(--soft)', 8) + ML(x + w / 2, y + 32, lab, { z: 18, c: c === 'am' ? 'amber' : (c || 'ink') })
    + (Array.isArray(shp) ? (sym ? ML(x + w / 2 - 6, y + 78, sym, { a: 'end', z: 16, c: 'mute' }) + dimsvg(x + w / 2 + 6, y + 78, shp, 20, 'start') : dimsvg(x + w / 2, y + 78, shp, 20)) : shp ? ML(x + w / 2, y + 74, shp, { z: 16, c: 'mute' }) : '');
  const f = T(0, 12, 'indexer path', { a: 'start', z: 17, b: 800, c: 'blue' }) + T(0, 142, 'attention path', { a: 'start', z: 17, b: 800 })
    + bx(0, 60, 120, tex(String.raw`h_t`), '') + AR(120, 85, 168, 45, 'var(--mute)', 2) + AR(120, 85, 168, 175, 'var(--mute)', 2)
    + bx(170, 20, 200, [tex(String.raw`q^I_t,\ w^I_t`)], 'bl', ['H~I', 'd~I']) + AR(370, 45, 418, 45, 'var(--mute)', 2)
    + bx(420, 20, 200, ['score ', tex(String.raw`I_{t,:}`)], 'bl', ['N']) + AR(620, 45, 668, 45, 'var(--mute)', 2)
    + bx(670, 20, 190, 'top-2048', 'g', ['2048'], tex(String.raw`\mathcal{S}_t`)) + AR(700, 70, 600, 148, 'var(--g)', 2.5)
    + bx(170, 150, 200, ['KV latent ', tex(String.raw`c`)], '', ['N', 'd-c']) + AR(370, 175, 418, 175, 'var(--mute)', 2)
    + bx(420, 150, 200, 'gather', 'g', ['2048', 'd-c']) + AR(620, 175, 668, 175, 'var(--mute)', 2)
    + bx(670, 150, 190, 'MLA (MQA mode)', '', tex(String.raw`u_t`)) + T(668, 122, 'indices', { a: 'start', z: 15, b: 700, c: 'g' });
  const ns = NS([['e', 'Controlled comparison (from the V3.1-Terminus 128K checkpoint, same data distribution and post-training recipe): the paper only says "no substantial performance degradation" without a numeric table; on the independent AA-LCR, reasoning mode <b class="g">+4 points</b>'],
    ['l', 'The indexer scores every preceding token, so it is still O(L²), and selection requires storing the KV of all preceding tokens. MSA notes token-level selection with one top-k shared by all heads fits GPU matrix ops poorly']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'DSA', short: 'DSA',
    title: 'MLA runs on just the 2,048 picked tokens:\n**attention O(Nk), indexer O(N²)**',
    cues: [cue('Training', 'The existing checkpoint is continued with 2.1B dense warm-up tokens → 943.7B sparse tokens')],
    foot: foot(paper('DeepSeek-V3.2', 2025, '2512.02556') + ' §2.2 · §2.3. Token counts in the notes: warm-up ' + tex(String.raw`1000 \times 16 \times 128\text{K} = 2.1\text{B}`) + ', sparse ' + tex(String.raw`15000 \times 480 \times 128\text{K} = 943.7\text{B}`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: 'Where do the two paths meet? (tensor shapes)' }, svs(390, 90, 900, 250, Math.min(1, (ch - 100) / 250), f)) + ns.html });
}

/* ---------- PART 5 2026 선택 단위 ---------- */
mapSlide(MAPCFG, 'p5', 5, 'The 2026 branch keeps indexer selection and changes\n**the selection unit and cross-layer reuse**', 'Units map');
{
  const cs = 13, X0 = 90, n = 32, lane = (y, lab, c) => T(X0 - 14, y + 22, lab, { a: 'end', z: 16, b: 800, c });
  const tok = lane(10, 'tokens', 'mute') + strip(X0, 0, n, cs, 30, () => 'ink', .18);
  const dsa = lane(70, 'DSA', 'blue') + strip(X0, 60, n, cs, 30, (s) => [2, 9, 10, 17, 25, 30, 31].indexOf(s) >= 0 ? 'g' : '', .85);
  const ent = (y, m, sel, c) => { let s = ''; for (let i = 0; i < n / m; i++) { const on = sel.indexOf(i) >= 0; s += B(X0 + i * m * cs, y, m * cs - 3, 30, on ? (c === 'am' ? SUB : NEW) : 'var(--soft2)', on ? (c === 'am' ? 'var(--soft)' : 'var(--gs)') : 'var(--soft)', 5); } return s; };
  const csa = lane(130, 'CSA', 'g') + ent(120, 4, [2, 4, 7], 'g') + T(X0 + n * cs + 12, 142, 'm = 4', { a: 'start', z: 15, b: 700, c: 'g' });
  const hca = lane(190, 'HCA', 'amber') + ent(180, 16, [0, 1], 'am') + T(X0 + n * cs + 12, 202, 'reads all', { a: 'start', z: 15, b: 700, c: 'amber' });
  const fig = sv(1080, 100, 560, 440, Gs(0, tok + dsa) + Gs(2, csa) + Gs(3, hca)
    + Gs(3, T(0, 270, 'example with 32 keys; HCA drawn with 16 tokens, not 128', { a: 'start', z: 15, b: 500, c: 'mute' })));
  drv({ part: 'p5', sub: 'DeepSeek-V4 CSA/HCA: derivation', short: 'CSA derivation', steps: 3,
    title: 'The quadratic cost of attention blocks 1M context,\nso **top-k runs over entries that compress KV to 1/4**',
    head: 'What if DSA picks compressed entries instead of tokens?',
    rows: [[tex(String.raw`\mathcal{S}_t = \mathrm{TopK}_s\, I_{t,s},\quad s \in \{0, \dots, t\}\qquad (\text{DSA: among } t + 1 \text{ tokens})`), 0, 92],
      [tex(String.raw`C^{\text{Comp}}_i = \sum_{j} S^a_j \odot C^a_j + \sum_{j} S^b_j \odot C^b_j\qquad (\class{g}{m = 4}\text{ tokens} \to \text{1 entry})`), 1, 104],
      [tex(String.raw`\mathcal{S}_t = \mathrm{TopK}_i\, I_{t,i},\ \ i \le \class{g}{t/m},\ \ k = 512 / 1024\ \ \cup\ \text{SWA } 128`), 2, 100],
      [tex(String.raw`\text{HCA}:\ \ \class{am}{m' = 128}\text{ tokens} \to \text{1 entry},\ \ \text{attend to all, no top-k}`), 3, 100]],
    z: 26, top: 90, lw: 980, fig, fh: 300, cues: [cue('Overlap', 'Each entry is built from ' + tex(String.raw`2m`) + ' tokens but overlaps its neighbor by ' + tex(String.raw`m`) + ' tokens, so the effective ratio is ' + tex(String.raw`1/m`))],
    nar: [['p', 'The quadratic cost of vanilla attention blocks ultra-long context (1M) and test-time scaling. The paper calls V3.2 DSA "already an efficient baseline" without naming a limit, and does not cite NSA or MoBA'],
      ['i', 'Running DSA’s top-k <b class="g">over entries compressed to 1/m</b> cuts KV and indexer cost together to 1/m, and alternating with dense layers heavily compressed to 1/m′ without top-k (HCA) brings 1M context into practical range']],
    foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + '. top-k is 512 for Flash, 1024 for Pro. Indexer QK in FP4. Both layer types have a learned per-head sink logit added to the softmax denominator (not a KV entry). Selected entries in the figure are example values.') });
}
{
  const bx = (x, y, w, lab, c) => B(x, y, w, 46, c === 'g' ? NEW : c === 'am' ? SUB : c === 'bl' ? BLUE : 'var(--soft2)', c === 'g' ? 'var(--gs)' : c === 'bl' ? 'var(--bs)' : 'var(--soft)', 8) + ML(x + w / 2, y + 30, lab, { z: 18, c: c === 'bl' ? 'blue' : c === 'am' ? 'amber' : (c || 'ink') });
  const row = (y, name, parts) => T(0, y + 30, name, { a: 'start', z: 19, b: 800 }) + parts;
  const r1 = row(0, 'NSA (compare)', bx(170, 0, 120, 'KV', '') + [-54, 0, 54].map((d) => AR(290, 23, 338, 23 + d, 'var(--mute)', 2) + AR(510, 23 + d, 558, 23 + d / 4, 'var(--mute)', 2)).join('') + bx(340, -54, 170, 'compress', 'am') + bx(340, 0, 170, 'select', 'g') + bx(340, 54, 170, 'window', '') + bx(560, 0, 150, 'gated sum', ''));
  const r2 = row(170, 'DSA', bx(170, 170, 120, 'KV', '') + AR(290, 193, 338, 193, 'var(--mute)', 2) + bx(340, 170, 170, 'indexer', 'bl') + AR(510, 193, 558, 193, 'var(--mute)', 2) + bx(560, 170, 150, 'token top-k', 'g'));
  const r3 = row(300, 'CSA', bx(170, 300, 120, 'KV', '') + AR(290, 323, 338, 323, 'var(--mute)', 2) + bx(340, 300, 170, 'compress (m=4)', 'am') + AR(510, 323, 558, 323, 'var(--mute)', 2) + bx(560, 300, 150, 'indexer', 'bl') + AR(710, 323, 758, 323, 'var(--mute)', 2) + bx(760, 300, 160, 'entry top-k', 'g') + T(940, 315, '+ SWA 128', { a: 'start', z: 16, b: 600 }) + T(940, 340, '+ sink logit', { a: 'start', z: 16, b: 600 }));
  const st = [...Array(8).keys()].map((i) => { const c = i % 2 === 0, y = (7 - i) * 44; return B(0, y, 150, 36, c ? NEW : SUB, c ? 'var(--gs)' : 'var(--soft)', 6) + T(75, y + 25, c ? 'CSA layer' : 'HCA layer', { z: 18, b: 700, c: c ? 'g' : 'amber' }); }).join('');
  const ns = NS([['e', '<b class="g">No controlled comparison</b> (none with vs without CSA/HCA or vs DSA under equal conditions; the Base comparison also changes data, mHC and Muon). Headline: at 1M context, single-token FLOPs and KV vs V3.2 are <b class="g">27% and 10%</b> for Pro, 10% and 7% for Flash'],
    ['l', 'The paper says the architecture is complex because many proven components were kept to reduce risk. CSA2 notes that CSA’s global KV (main KV + indexer K) dominates HBM on long sequences']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'DeepSeek-V4 CSA/HCA', short: 'CSA/HCA',
    title: 'V4 compresses KV first and then runs DSA,\n**cutting 1M FLOPs to 27% of V3.2**',
    cues: [],
    foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + ' Fig. 1, §2.3.4 (Pro numbers). The NSA row is for comparison; the V4 paper does not cite NSA. The layer figure is an example of alternation; in fact the first two layers are pure SWA in Flash and HCA in Pro.'),
    body: cardS({ x: 120, y: 352, w: 1200, h: ch, d: .2, cls: 'gl', head: 'In what order were compression and selection combined?' }, svs(40, 130, 1120, 400, Math.min(1, (ch - 140) / 360), r1 + r2 + r3))
      + cardS({ x: 1350, y: 352, w: 450, h: ch, d: .4, head: 'Layer layout' }, svs(150, 84, 160, 360, Math.min(1, (ch - 96) / 350), st)) + ns.html });
}
{
  const n = 16, bw = 30, G4 = [[3, 9, 14], [0, 6, 15], [2, 11, 15], [5, 8, 15]];
  const grp = (y0) => G4.map((g, r) => [...Array(n).keys()].map((b) => box(90 + b * bw, y0 + r * 38, bw, 34, g.indexOf(b) >= 0 ? 'g' : '', .85)).join('') + T(80, y0 + r * 38 + 24, 'group ' + (r + 1), { a: 'end', z: 15, b: 700 })).join('');
  const one = (y0) => [...Array(2 * n).keys()].map((b) => box(90 + b * bw / 2, y0, bw / 2, 34, [6, 7, 18, 19, 22, 28, 30, 31].indexOf(b) >= 0 ? 'g' : '', .85)).join('') + T(80, y0 + 24, 'all', { a: 'end', z: 15, b: 700 });
  const fig = sv(1080, 96, 600, 470,
    Gs(1, T(0, 14, 'MSA: 3 blocks per group (block 128)', { a: 'start', z: 16, b: 800 }) + grp(30))
    + Gs(2, T(0, 228, 'MSA2: one set for all heads (block 16)', { a: 'start', z: 16, b: 800, c: 'g' }) + one(244))
    + Gs(3, T(0, 330, 'same cell = same key range; block counts are examples', { a: 'start', z: 15, b: 500, c: 'mute' })));
  drv({ part: 'p5', sub: 'MSA → MSA2: derivation', short: 'MSA derivation', steps: 3,
    title: 'Token-level selection fits GPU matrix ops poorly, so\n**MSA picks per-group blocks and MSA2 blocks of 16**',
    head: 'What if DSA’s selection works per block and per group?',
    rows: [[tex(String.raw`\mathcal{S}_t = \mathrm{TopK}_s\, I_{t,s}\qquad (\text{DSA: one token set for all heads})`), 0, 92],
      [tex(String.raw`M^{(r)}_{t,b} = \class{g}{\max_{j \in \mathcal{B}_b,\, j \le t}} S^{(r)}_{t,j},\quad \mathcal{I}^{(r)}_t = \mathrm{TopK}_b\big(M^{(r)}_{t,b},\ 16\big)\quad (\text{MSA, block 128})`), 1, 112],
      [tex(String.raw`s_b = \max_{h \le 16}\, \max_{j \in \mathcal{B}_b} s_{h,j},\quad \mathcal{I}_t = \mathrm{TopK}_b(s_b,\ 128)\quad (\text{MSA2, } \class{g}{\text{block 16}})`), 2, 112],
      [tex(String.raw`\text{indexer input}:\ x_n \;\to\; \class{g}{x'_{n-2}}\qquad (\text{picks early from the state two layers back})`), 3, 96]],
    z: 25, top: 84, lw: 960, fig, cues: [],
    foot: foot(paper('MiniMax Sparse Attention', 2026, '2606.13392') + ' · ' + paper('MiniMax Sparse Attention 2', 2026, '2612.07395') + '. Both methods use ' + tex(String.raw`16 \times 128 = 128 \times 16 = 2{,}048`) + ' tokens per query.') });
}
{
  const n4 = N4([['p', 'Per-head token-level selection is hard to map onto GPU matrix ops. DSA shares one token top-k across all query heads, MoBA scores large blocks by mean key and trains the indexer only with LM gradients, and NSA keeps three parallel branches'],
    ['i', 'Selecting <b class="g">per GQA group and per block</b> together keeps each group’s own long-range pattern while KV reads become contiguous, raising kernel arithmetic intensity'],
    ['e', 'Controlled comparison (109B MoE, 6B active, 3T tokens, matched checkpoint, Full GQA vs MSA): RULER-32K 75.0 vs <b class="g">75.7</b>, RULER-128K 72.00 vs 72.12, HELMET-128K 46.53 vs 45.93. At 1M, attention FLOPs 28.4× lower; on H800 prefill 14.2×, decode 7.6×. No per-group vs shared selection ablation'],
    ['l', 'MSA2 names four bottlenecks: G = 16 underfills MMA tiles, forcing block 128; KV heads with separate K and V are large; the indexer computes and caches the full history per token; and indexing and KV fetch sit on the critical path']]);
  const RW = [['RULER-32K', 75.0, 75.7], ['RULER-128K', 72.00, 72.12], ['HELMET-128K', 46.53, 45.93]];
  const bars = RW.map((r, i) => { const x = i * 400; return T(x + 150, 16, r[0], { z: 18, b: 800 })
    + hbar(x + 90, 36, 220, 34, r[1], 80, 'var(--mute)', 'Full', String(r[1])) + hbar(x + 90, 80, 220, 34, r[2], 80, NEW, 'MSA', String(r[2])); }).join('');
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'MSA', short: 'MSA',
    title: 'Per-group blocks instead of tokens give\n**Full-level quality, 28× fewer 1M FLOPs**', cues: [],
    foot: foot(paper('MiniMax Sparse Attention', 2026, '2606.13392') + ' Table 2 · 3, §5.4 Fig. 4.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: 'Long-context scores of Full GQA and MSA from the same checkpoint' }, svs(140, 84, 1200, 120, Math.min(1.1, (ch - 100) / 120), bars)) + n4.html });
}
{
  const lane = (y, lab) => T(0, y + 26, lab, { a: 'start', z: 16, b: 700, c: 'mute' });
  const blk = (x, y, w, lab, c) => B(x, y, w, 40, c === 'g' ? NEW : c === 'bl' ? BLUE : 'var(--soft2)', c === 'g' ? 'var(--gs)' : c === 'bl' ? 'var(--bs)' : 'var(--soft)', 6) + T(x + w / 2, y + 27, lab, { z: 18, b: 700, c: c === 'bl' ? 'blue' : c === 'g' ? 'g' : 'ink' });
  const msa = T(0, 0, 'MSA: in order within layer n', { a: 'start', z: 18, b: 800 }) + lane(20, 'compute')
    + blk(130, 20, 120, 'indexer n', 'bl') + blk(250, 20, 110, 'KV fetch', '') + blk(360, 20, 150, 'attention n', 'g') + blk(510, 20, 120, 'MoE n', '')
    + AR(250, 66, 250, 90, 'var(--mute)', 1.5) + T(250, 108, 'attention waits for selection', { z: 14, b: 600, c: 'mute' });
  const m2 = T(0, 160, 'MSA2: layer n’s selection done early, at layer n−2', { a: 'start', z: 18, b: 800, c: 'g' }) + lane(180, 'compute') + lane(230, 'side')
    + blk(130, 180, 140, 'attn n−2', '') + blk(270, 180, 120, 'MoE n−2', '') + blk(390, 180, 120, 'layer n−1', '') + blk(510, 180, 120, 'attention n', 'g')
    + blk(270, 230, 120, 'indexer n', 'bl') + blk(390, 230, 120, 'KV fetch', '') + AR(510, 250, 548, 222, 'var(--g)', 2);
  const n4 = N4([['p', 'Cutting theoretical FLOPs does not bring matching end-to-end speed. The MSA indexer takes 16.6% (64K) to 66.0% (1008K) of prefill, and the four bottlenecks from the previous slide remain'],
    ['i', 'Arithmetic intensity scales with group size G, so <b class="g">MQA (G = 128) and shared K = V</b> raise it, and the indexer picks early from the state two layers back, moving KV loads off the critical path'],
    ['e', 'Controlled comparison (same backbone and data, small scale): MQA matches or beats GQA at equal compute and KV; adding lookahead without training drops RULER-32K MK 81.80 → 70.20 (recovered if switched during training). FP8 kernel TFLOP/s vs MSA: prefill 4.48×, decode <b class="g">8.00×</b>'],
    ['l', 'No quality comparison of block 16 vs 128 and no equal-condition MSA vs MSA2 quality table; index-key compression is sensitive to where a single-token retrieval target sits']]);
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'MSA2', short: 'MSA2', steps: 1,
    title: 'Fewer FLOPs did not bring matching speed,\nso it **adopted MQA, block 16, lookahead**',
    cues: [],
    foot: foot(paper('MiniMax Sparse Attention 2', 2026, '2612.07395') + ' Table 1 · 5, Fig. 6 · 13. 8.00× is kernel throughput, not split by MQA, block and lookahead. The timeline is a schematic showing order only.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: 'When is the selection computed?' }, svs(60, 84, 1560, 130, Math.min(1, (ch - 96) / 130), Gs(0, msa, 0) + Gs(1, '<g transform="translate(880,-160)">' + m2 + '</g>', 0))) + n4.html });
}
{
  const cs = 24, X0 = 110, lane = (y, lab, c) => T(X0 - 14, y + 22, lab, { a: 'end', z: 16, b: 800, c });
  const KB = [tex(String.raw`\bar{k}_0`), tex(String.raw`\bar{k}_1`), tex(String.raw`\bar{k}_2`), tex(String.raw`\bar{k}_3`)];
  const fig = sv(1080, 96, 560, 470,
    Gs(0, lane(0, 'index key', 'mute') + strip(X0, 0, N16, cs, 30, () => 'ink', .2))
    + Gs(1, lane(70, 'pool', 'g') + [0, 1, 2, 3].map((b) => B(X0 + b * 4 * cs, 70, 4 * cs - 4, 30, NEW, 'var(--gs)', 5) + ML(X0 + b * 4 * cs + 2 * cs, 91, KB[b], { z: 15, c: 'g' })).join('') + [0, 1, 2, 3].map((b) => AR(X0 + b * 4 * cs + 2 * cs - 2, 32, X0 + b * 4 * cs + 2 * cs - 2, 68, 'var(--mute)', 1.5)).join(''))
    + Gs(2, lane(144, 'score', 'ink') + [.3, .8, .1, .6].map((v, b) => '<rect x="' + (X0 + b * 4 * cs + 10) + '" y="' + (180 - v * 40) + '" width="' + (4 * cs - 24) + '" height="' + (v * 40) + '" rx="3" style="fill:' + (v > .5 ? 'var(--g)' : 'var(--soft2)') + '"/>').join(''))
    + Gs(3, lane(210, 'KV read', 'g') + strip(X0, 210, N16, cs, 30, (s) => (s >= 4 && s < 8) || s >= 12 ? 'g' : '', .85) + T(X0, 280, 'top-2 scores expanded to 4 tokens each', { a: 'start', z: 15, b: 600, c: 'mute' })));
  drv({ part: 'p5', sub: 'QSA: derivation', short: 'QSA derivation', steps: 3,
    title: 'The O(n²) scoring of the DSA indexer grows with context,\nso QSA **pools index keys by 4 tokens before scoring**',
    head: 'What if keys are pooled before scoring?',
    rows: [[tex(String.raw`I_{t,s} = \sum_{h} \mathrm{ReLU}\big(\langle q^h_t,\ k_s \rangle\big),\quad s \le t\qquad (\text{DSA: score every token},\ N)`), 0, 92],
      [tex(String.raw`\hat{k}_b = \mathrm{RMSNorm}\big(\class{g}{\mathrm{AvgPool}}(k_{p_b\, :\, p_b + r - 1})\big),\qquad \class{g}{r = 4}`), 1, 100],
      [tex(String.raw`I_{t,b} = \sum_{h=1}^{4} \mathrm{ReLU}\big(\langle q^h_t,\ \bar{k}_b \rangle\big),\qquad p_b + r - 1 \le t\qquad (\text{scoring } N \to N / r)`), 2, 110],
      [tex(String.raw`\mathcal{S}_t = \mathrm{Expand}\big(\mathrm{TopK}_{K/r}\, I_{t,:}\big) \cup \text{tail},\qquad K = 2048 \to 512\ \text{blocks}`), 3, 110]],
    z: 25, top: 86, lw: 980, fig, fh: 300, cues: [cue('Position', 'RoPE is applied at the single block start position so rotation phases are not mixed')],
    nar: [['p', 'The O(n²) cost of the DSA indexer becomes non-negligible as context grows, and IndexShare (IndexCache) gains little in GDN hybrids because cross-layer similarity is low'],
      ['i', 'Compressing keys by r tokens before scoring makes <b class="g">the length the indexer scans 1/r</b>, while core attention reads the original token KV; compression is within a layer, so it does not rely on cross-layer similarity']],
    foot: foot('On the Design of Qwen3.8-Next Architecture, 2026, arXiv:2608.30320. ' + tex(String.raw`\bar{k}_b`) + ': ' + tex(String.raw`\hat{k}_b`) + ' with RoPE applied. Figure is an example with ' + tex(String.raw`N = 16`) + '.') });
}
{
  const bx = (x, y, w, lab, c) => B(x, y, w, 44, c === 'g' ? NEW : c === 'bl' ? BLUE : 'var(--soft2)', c === 'g' ? 'var(--gs)' : c === 'bl' ? 'var(--bs)' : 'var(--soft)', 7) + T(x + w / 2, y + 29, lab, { z: 18, b: 700, c: c === 'bl' ? 'blue' : c === 'g' ? 'g' : 'ink' });
  const A = (x, y) => AR(x, y + 22, x + 36, y + 22, 'var(--mute)', 2);
  const row = (y, name, a, b, c, cnt) => T(0, y + 29, name, { a: 'start', z: 19, b: 800 }) + bx(90, y, 170, a[0], a[1]) + A(260, y) + bx(300, y, 190, b[0], b[1]) + A(490, y) + bx(530, y, 190, c[0], c[1]) + T(740, y + 29, cnt, { a: 'start', z: 16, b: 700, c: 'mute' });
  const f = row(0, 'DSA', ['token keys', ''], ['score per token', 'bl'], ['token top-k', 'g'], 'scores N')
    + row(90, 'QSA', ['pool 4 keys', 'g'], ['score per block', 'bl'], ['block top-k', 'g'], 'scores N/4');
  const lay = [...Array(8).keys()].map((i) => { const q = i % 4 === 3, y = (7 - i) * 40; return B(0, y, 140, 32, q ? NEW : 'var(--soft2)', q ? 'var(--gs)' : 'var(--soft)', 5) + T(70, y + 23, q ? 'QSA' : 'GDN', { z: 18, b: q ? 800 : 600, c: q ? 'g' : 'ink' }); }).join('');
  const ns = NS([['e', 'Controlled comparison (35B-A3B CPT, RULER up to 1M): QSA reaches full-attention level at relative indexer latency 0.25, while training-aware IndexShare stays below it even at 0.5. vs full attention (Qwen3.8-Flash-Next, CPT 256K): RULER 512K–1M 90.08 → <b class="g">93.00</b>, short-context average 75.9 → 76.8'],
    ['l', 'The paper states no limits of QSA. By the formula the indexer is O(n²/4), still quadratic; a survey notes a general limit of block selection: if importance concentrates in part of a block, irrelevant tokens are read too']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'QSA', short: 'QSA',
    title: 'Pooling before scoring cuts scores to 1/4,\nand **RULER 512K–1M beats full attention**',
    cues: [],
    foot: foot('On the Design of Qwen3.8-Next Architecture, 2026, arXiv:2608.30320, Fig. 5, Tab. 2 · 3. Kernel-level at 1M context vs dense: prefill 7.6×, decode 4.9×. Values per micro-block size in Fig. 5 appear only in the figure. The layer figure shows 8 layers only.'),
    body: cardS({ x: 120, y: 352, w: 1200, h: ch, d: .2, cls: 'gl', head: 'Where does the pool go?' }, svs(40, 100, 1120, 140, Math.min(1.1, (ch - 160) / 140), f)
      + inner(40, ch - 62, 1100, 21, 'Addresses (index keys) are compressed per 4 tokens, while the content read (KV) stays at <b class="g">token resolution</b>', 'b5'))
      + cardS({ x: 1350, y: 352, w: 450, h: ch, d: .4, head: 'Qwen3.8-Flash-Next layers' }, svs(155, 80, 140, 320, Math.min(1, (ch - 150) / 320), lay) + inner(30, ch - 64, 390, 18, 'GDN : QSA = 3 : 1. Only QSA layers grow KV', 'b5')) + ns.html });
}
{
  const n = 64, cs = 14, X0 = 0;
  const rowT = (y, sel) => strip(X0, y, n, cs, 30, (s) => sel.indexOf(s) >= 0 ? 'g' : '', .9);
  const rowB = (y, m, sel, c) => { let s = ''; for (let i = 0; i < n / m; i++) { const on = sel.indexOf(i) >= 0; s += B(X0 + i * m * cs, y, m * cs - 2, 30, on ? NEW : 'var(--soft2)', on ? (c ? 'var(--gs)' : 'var(--g)') : 'var(--soft)', 4); } return s; };
  const RW = [['DSA', 'token', '2,048 tokens', rowT(0, [1, 5, 9, 14, 18, 22, 27, 31, 36, 40, 44, 49, 53, 58, 61, 63])],
    ['QSA', '4-token micro-block', '512 × 4', rowB(0, 4, [1, 5, 9, 15], 0)],
    ['MSA2', '16-token block', '128 × 16', rowB(0, 8, [2, 7], 0)],
    ['MSA', '128-token block (per group)', '16 × 128', rowB(0, 16, [3], 0)],
    ['CSA', '4-token compressed entry', '512 entries', rowB(0, 4, [1, 5, 9, 15], 1)]];
  const body = RW.map((r, i) => { const y = i * 96; return T(0, y + 22, r[0], { a: 'start', z: 21, b: 800 }) + T(0, y + 50, r[1], { a: 'start', z: 16, b: 600, c: 'mute' })
    + '<g transform="translate(250,' + (y + 10) + ')">' + r[3] + '</g>' + T(250 + n * cs + 24, y + 33, r[2], { a: 'start', z: 19, b: 800, c: 'g' }); }).join('');
  slides.push({ part: 'p5', sub: 'Selection units compared', short: 'Selection units',
    title: 'The 2026 methods split the same 2,048-token budget\n**into different selection units**',
    cues: [cue('trade-off', 'Larger units make kernels faster; smaller units miss fewer scattered tokens')],
    foot: foot('Each row is an example picking 16 tokens’ worth out of 64 keys (MSA2 drawn with 8-cell blocks, MSA with 16). The right column is the actual per-query budget. CSA is V4-Flash; each entry compresses 4 tokens, so it is drawn in light green.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: 'What counts as one unit on the same row of keys?' }, sv(60, 96, 1560, 480, body)) });
}
{
  const SEL = [[1, 4, 6, 10], [1, 4, 6, 9], [1, 4, 7, 9], [1, 4, 7, 9]];
  const grid = (y0, rows, lab, own) => rows.map((r, l) => { let s = T(0, y0 + l * 34 + 22, lab(l), { a: 'start', z: 16, b: 700, c: 'mute' });
    for (let t = 0; t < 12; t++) { const on = r.indexOf(t) >= 0, miss = own && on && SEL[l].indexOf(t) < 0;
      s += '<rect x="' + (70 + t * 30) + '" y="' + (y0 + l * 34) + '" width="26" height="28" rx="3" style="fill:' + (on ? (miss ? 'var(--amber)' : NEW) : 'var(--soft)') + ';stroke:var(--soft2);stroke-width:1"/>'; }
    return s; }).join('');
  const fig = sv(1120, 92, 470, 470,
    Gs(1, T(0, 16, 'top-4 picked by each layer (12 tokens)', { a: 'start', z: 17, b: 700 }) + grid(30, SEL, (l) => 'L' + (l + 1)))
    + Gs(2, T(0, 210, 'F-S-S-S: reuse L1’s selection', { a: 'start', z: 17, b: 700, c: 'g' }) + grid(224, [SEL[0], SEL[0], SEL[0], SEL[0]], (l) => (l ? 'S' : 'F') + ' L' + (l + 1), 1)
      + T(0, 400, 'amber: tokens that layer would not pick itself', { a: 'start', z: 15, c: 'amber' })));
  drv({ part: 'p5', sub: 'Selection reuse: derivation', short: 'Reuse derivation', steps: 3,
    title: 'To run fewer per-layer indexers, later layers\n**reuse an earlier pick or re-pick in a candidate pool**',
    head: 'How to avoid re-selecting in every layer?',
    rows: [[tex(String.raw`\mathcal{S}^{(\ell)}_t = \mathrm{TopK}_s\, I^{(\ell)}_{t,s}\qquad (\text{indexer per layer},\ L \cdot O(N^2))`), 0, 92],
      [tex(String.raw`\big|\mathcal{S}^{(\ell)}_t \cap \mathcal{S}^{(\ell+1)}_t\big| \,/\, k \;\approx\; 70\text{–}100\%\qquad (\text{adjacent layers, IndexCache measurement})`), 1, 92],
      [tex(String.raw`\mathcal{S}^{(\ell)}_t = \mathcal{S}^{(\class{g}{f(\ell)})}_t\ \ (\text{Shared}),\quad f(\ell) = \text{nearest preceding Full layer}`), 2, 96],
      [tex(String.raw`\mathcal{S}^{(\ell)}_t = \mathrm{TopK}_{512}\big(I^{(\ell)}_{t,s},\ s \in \class{g}{\mathcal{P}_t}\big),\ \ |\mathcal{P}_t| = 2{,}048 \times 8 = 16{,}384\quad (\text{CSA2 Reindex})`), 3, 110]],
    z: 25, top: 90, lw: 1000, fig, cues: [],
    foot: foot(paper('IndexCache', 2026, '2603.12201') + ' · ' + paper('DeepSeek-V4.1-Flash', 2026, '2609.19969') + '. The 70–100% overlap is IndexCache’s measurement on 30B DSA · 200K. Selected sets in the figure are example values. ' + tex(String.raw`\mathcal{P}_t`) + ': candidate pool built by the first Full layer.') });
}
{
  const n4 = N4([['p', 'The DSA indexer runs O(L²) in every layer, so its share of latency rises sharply with context, and prior cross-layer reuse (TidalDecode, Kascade, HySparse) uses full attention as the oracle and cannot apply to DSA'],
    ['i', 'Indexer top-k of adjacent layers <b class="g">overlap 70–100%</b> (30B · 47 layers · 200K · k = 2048), so most indexer compute is redundant'],
    ['e', 'Controlled comparison (same 30B DSA, training-free, Long average): original 50.2; keeping 1/4 of indexers, uniform 43.0 vs searched <b class="g">49.9</b>; at 1/8, 35.3 vs 46.1. At 200K · 1/4, prefill 19.5 → 10.7 s (1.82×, H100 · SGLang)'],
    ['l', 'At 1/8 even the searched placement falls to 46.1, and the placement search costs many forward passes. CSA2 notes reuse alone does not cut main KV storage; QSA notes sharing helps little in hybrids']]);
  const RW = [['original (all indexers)', 50.2, 'var(--mute)'], ['1/4 uniform', 43.0, SUB], ['1/4 searched', 49.9, NEW], ['1/8 uniform', 35.3, SUB], ['1/8 searched', 46.1, NEW]];
  const bars = RW.map((r, i) => hbar(240, i * 44, 640, 34, r[1], 55, r[2], r[0], r[1].toFixed(1))).join('');
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'IndexCache', short: 'IndexCache',
    title: 'Indexers are redundant; keeping 1/4 in a\n**searched placement nearly keeps scores**', cues: [],
    foot: foot(paper('IndexCache', 2026, '2603.12201') + ' Tab. 1 · 2. On GLM-5 744B too: original 78.4, 1/4 searched 78.0, 1/4 uniform 72.7.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: 'How to choose which layers keep an indexer? (Long average)' }, svs(300, 80, 1000, 216, Math.min(1, (ch - 92) / 216), bars)) + n4.html });
}
{
  const R = [['Mode', 'indexer Q', 'top-k', 'Saves'], ['Full', 'current layer', 'picked anew', 'baseline'], ['Reindex', 'current layer', 'anew within pool', 'shares KV · indexer K'], ['Reuse', 'no Q or scores', 'reuses earlier pick', '+ indexer compute']];
  const fun = [['full context', 'N positions', 1, 'var(--soft2)', 'ink'], ['candidate pool', '2,048 blocks × 8 = 16,384', .7, 'var(--bs)', 'blue'], ['per-layer top-512', '512 positions', .45, 'var(--gs)', 'g']];
  const fn = fun.map((f, i) => { const w = 560 * f[2], x = (560 - w) / 2, y = i * 96; return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="70" rx="8" style="fill:' + f[3] + ';stroke:var(--' + (f[4] === 'ink' ? 'soft2' : f[4] === 'blue' ? 'blue' : 'g') + ');stroke-width:2"/>'
    + T(280, y + 30, f[0], { z: 19, b: 800, c: f[4] }) + T(280, y + 56, f[1], { z: 16, b: 600 }) + (i < 2 ? AR(280, y + 70, 280, y + 94, 'var(--mute)', 2) : ''); }).join('')
    + T(600, 40, 'first Full layer scores all', { a: 'start', z: 16, b: 700 }) + T(600, 136, 'Reindex layers score the pool', { a: 'start', z: 16, b: 700, c: 'blue' }) + T(600, 232, 'Reindex scores independent of N', { a: 'start', z: 16, b: 700, c: 'g' });
  const n4 = N4([['p', 'In V4 CSA the global KV (main KV + indexer K) dominates HBM on long sequences; IndexCache-style index reuse alone does not cut main KV storage, and the remaining indexers still score the full range'],
    ['i', '<b class="g">Separating KV sharing from index reuse</b> lets each layer re-pick over the same KV, and narrowing deep indexers to the shallow indexer’s candidate pool bounds the number of scores by a constant'],
    ['e', '<b class="g">No controlled comparison</b> (vs CSA; no ablation with vs without Reindex). Headline: combined with FP4, global KV is 890 bytes per token, about 1/4 of V4-Flash, and decode FLOPs barely grow with context length'],
    ['l', 'The paper says selection errors may hurt performance in unverified edge cases, and the first Full layer still scores the full range']]);
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'CSA2', short: 'CSA2',
    title: 'Index reuse alone does not shrink KV:\n**share KV and re-pick in a candidate pool**',
    cues: [],
    foot: foot(paper('DeepSeek-V4.1-Flash', 2026, '2609.19969') + '. The 20 decoder layers form 5 groups of 4 (G1: Full + 3 Reuse, G2–G5: Reindex + 3 Reuse). The candidate pool is the top 2,048 blocks by block score (max indexer score inside).'),
    body: cardS({ x: 120, y: 352, w: 860, h: ch, d: .2, cls: 'gl', head: 'How does the scoring range narrow in the decoder?' }, svs(40, 80, 820, 270, Math.min(1, (ch - 90) / 270), fn))
      + table(1005, 352, [140, 190, 205, 220], R, (ch - 24) / 4, 18, (i, j) => j === 3 && i > 1, .4) + n4.html });
}

/* ---------- PART 6 정리 ---------- */
{
  const R = [['Method', 'When decided', 'Selection unit', 'Budget per query', 'Selection cost'],
    ['Sparse Transformer', 'position (fixed)', 'token pattern', tex(String.raw`\approx 2\sqrt{N}`), 'none'],
    ['Longformer · BigBird', 'position (fixed)', 'token pattern', tex(String.raw`w + g + r`), 'none'],
    ['Mistral SWA', 'layer (all layers)', 'window', '4,096', 'none'],
    ['StreamingLLM', 'cache at inference', 'sink + window', '4 + W', 'none'],
    ['Gemma 2 → 3', 'layer placement', 'window / full', '5 : 1, W 1,024', 'none'],
    ['NSA', 'content (learned)', 'compressed + block 64', '16 × 64 + 512 + compressed', 'reuses compression scores'],
    ['MoBA', 'content (learned)', 'block', 'k × B (1M: 12 × 4,096)', 'dot with block mean key'],
    ['DSA', 'content (indexer)', 'token', '2,048', tex(String.raw`O(N^2)`) + ', FP8'],
    ['CSA / HCA', 'content (indexer)', 'compressed entry 4', '512 / 1,024 entries', tex(String.raw`O(N^2/4)`) + ', FP4'],
    ['MSA → MSA2', 'content (indexer)', 'block 128 → 16', '2,048 tokens', 'hidden by lookahead'],
    ['QSA', 'content (indexer)', 'micro-block 4', '512 × 4', tex(String.raw`O(N^2/4)`)],
    ['IndexCache · CSA2', 'reuse earlier layer', 'earlier pick / pool', 'CSA2: 512', 'indexer 1/4 · pool 16,384']];
  slides.push({ part: 'p6', sub: 'Summary', title: 'The twelve groups moved selection timing\n**from position to content, and from tokens to units**', short: 'Summary', cues: [],
    foot: foot(tex(String.raw`N`) + ': context length, ' + tex(String.raw`W`) + ': window. Budgets are each paper’s default setting. Pool ' + tex(String.raw`16{,}384 = 2{,}048 \times 8`) + '.'),
    body: table(120, 350, [300, 250, 280, 400, 410], R, 46, 18, (i, j) => j === 1 && i > 5, .2) });
}
{
  const M = [['Sparse Transformer', 'd', 'd', '=', '0'], ['Longformer · BigBird', 'd', 'd', '=', '0'], ['Mistral SWA', 'd', 'd', 'd', '0'], ['StreamingLLM', '=', 'd', 'd', '0'], ['Gemma 2 → 3', 'd', 'd', 'd', '0'],
    ['NSA', 'd', 'd', '=', 'u'], ['MoBA', 'd', 'd', '=', 'u'], ['DSA', 'd', 'd', '=', 'u'], ['CSA / HCA', 'd', 'd', 'd', 'u'], ['MSA → MSA2', 'd', 'd', '=', 'u'], ['QSA', 'd', 'd', '=', 'u'], ['IndexCache · CSA2', '=', '=', '=', 'd']];
  const H = ['prefill compute', 'decode KV read', 'KV storage', 'selection cost'];
  const ST = { d: [NEW, 'var(--gs)', 'reduced', 'g'], '=': ['var(--soft2)', 'var(--soft)', 'unchanged', 'mute'], u: [SUB, 'var(--soft)', 'added', 'amber'], 0: ['var(--soft2)', 'none', 'none', 'mute'] };
  let s = H.map((h, j) => T(420 + j * 260 + 115, 20, h, { z: 18, b: 800 })).join('');
  M.forEach((r, i) => { const y = 40 + i * 42; s += T(0, y + 26, r[0], { a: 'start', z: 18, b: 700 });
    r.slice(1).forEach((v, j) => { const c = ST[v]; s += B(420 + j * 260, y + 3, 230, 34, c[0], c[1], 6, v === '0') + T(420 + j * 260 + 115, y + 26, c[2], { z: 18, b: v === 'd' || v === 'u' ? 800 : 500, c: c[3] }); }); });
  s += '<rect x="932" y="34" width="244" height="' + (M.length * 42 + 8) + '" rx="10" style="fill:none;stroke:var(--ink);stroke-width:2.5;stroke-dasharray:8 6"/>';
  slides.push({ part: 'p6', sub: 'Cost grid', title: 'Dynamic selection cuts compute and reads,\nbut **mostly leaves KV storage unchanged**', short: 'Cost grid',
    cues: [cue('Next axis', 'Compression and sharing that shrink KV continue in the KV Cache Sharing / Compression deck')],
    foot: foot('vs dense attention. StreamingLLM is an inference method that uses a trained model as is, so prefill is marked unchanged. IndexCache · CSA2 are vs DSA. Storage saved by changing the KV shape, like MSA2’s shared-KV MQA, belongs to the KV axis and is marked unchanged.'),
    body: svg(120, 352, 1680, 590, s) });
}
{
  const R = [['Model', 'Release', 'Sparse setup', 'Selection unit · budget'],
    ['DeepSeek-V3.2', '2025-12', 'MLA (MQA mode) + DSA', 'token 2,048'],
    ['DeepSeek-V4 Pro / Flash', '2026', 'CSA · HCA alternating + SWA 128 + sink', 'compressed entry 1,024 / 512'],
    ['DeepSeek-V4.1-Flash', '2026-09', 'CSA2 Full / Reindex / Reuse', 'pool 16,384 → 512'],
    ['GLM-5 → GLM-5.2', '2026', 'MLA + DSA → + IndexShare', 'token top-k, indexer reuse'],
    ['MiniMax-M3', '2026', 'MSA, 57 of 60 layers', 'per-group block 128 × 16'],
    ['MiniMax-M4', '2026-12', 'MSA2, all attention layers', 'block 16 × 128'],
    ['Qwen3.8-Flash-Next', '2026-08', 'GDN : QSA = 3 : 1', 'micro-block 4 × 512'],
    ['Qwen4-35B-A3B (unverified)', '2026-12', 'GDN 3 + QSA 1', 'unverified']];
  slides.push({ part: 'p6', sub: 'Adoption in 2026', title: 'DeepSeek, GLM, MiniMax and Qwen all select by indexer\nand **differ in unit and reuse**', short: 'Adoption 2026',
    cues: [cue('Other branch', 'Gemma 3 and gpt-oss use SWA:global layer placement without an indexer')],
    foot: foot('The Qwen4-35B-A3B architecture is confirmed only by secondary sources (' + ref('Raschka gallery', 'https://sebastianraschka.com/llm-architecture-gallery/models/qwen4-35b-a3b/') + ', ' + ref('MarkTechPost', 'https://www.marktechpost.com/2026/12/04/alibaba-qwen4-35b-a3b-open-weight-moe-1m-context/') + '), not an official model card. Treating GLM-5.2 IndexShare as IndexCache (arXiv:2603.12201) rests on survey arXiv:2609.39661 §4.4.2 and the QSA paper’s citation (not in the IndexCache paper). MiniMax-M3 57/60 is from the HF MiniMaxAI/MiniMax-M3 config. Pool ' + tex(String.raw`16{,}384 = 2{,}048 \times 8`) + '.'),
    body: table(120, 352, [420, 170, 560, 490], R, 62, 19, (i, j) => j === 3 && i > 0 && i < 8, .2) });
}
{
  const C = [['Storage', 'Selecting requires holding the KV of every candidate', 'MSA2 uses lookahead to keep KV in host memory and fetch only needed blocks'],
    ['Indexer cost', 'The DSA indexer still scores every preceding token', 'Reduced by QSA to ' + tex(String.raw`N^2/4`) + ', IndexCache to 1/4, CSA2 to a constant candidate pool'],
    ['Fixed budget', 'The 2,048-token budget is fixed regardless of context length', 'It may fall short on tasks that gather information scattered across the whole context']];
  slides.push({ part: 'p6', sub: 'Limits and the next lineage', title: 'Dynamic selection cut reads, but\n**storage, indexer cost and fixed budget remain open**', short: 'Limits',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 400, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 25, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:210px;border-top:1.5px solid var(--line)"></div>' + inner(34, 232, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 776, w: 1680, h: 164, d: .6, head: 'Next' }, inner(40, 80, 1600, 23, '<b class="g">Hybrid</b>: replace some layers with a fixed-size state (GDN, etc.) to remove their KV entirely, and mix them with sparse layers', 'b5')) });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 방법 장의 비용 카드: dense 또는 앞 방법 대비 바뀐 칸(2×2: prefill 연산 · decode 읽기 / KV 저장 · 선택 비용). 초록은 줄임, 호박색은 추가 */
{
  const mini = (dn, up) => '<div class="abs" style="left:20px;top:30px"><svg width="62" height="62">' + [0, 1, 2, 3].map((k) => '<rect x="' + (k % 2 * 30) + '" y="' + (Math.floor(k / 2) * 30) + '" width="26" height="26" rx="3" style="fill:' + (dn.indexOf(k) >= 0 ? 'var(--g)' : up.indexOf(k) >= 0 ? 'var(--amber)' : 'var(--soft2)') + '"/>').join('') + '</svg></div>';
  const costCard = (dn, up, head, txt) => cardS({ x: 1440, y: 186, w: 360, h: 146, d: .6 }, mini(dn, up) + inner(100, 14, 240, 18, head, 'b7 g') + inner(100, 68, 240, 18, txt, 'b5'));
  const CC = {
    'ST': [[0, 1], [], 'vs dense: compute · read', tex(String.raw`O(N\sqrt{N})`)],
    'Longformer': [[0, 1], [], 'vs dense: compute · read', tex(String.raw`O\big(N(w + g)\big)`)],
    'BigBird': [[0, 1], [], 'vs dense: compute · read', tex(String.raw`O\big(N(w + g + r)\big)`)],
    'Mistral SWA': [[0, 1, 2], [], 'vs dense: compute·read·storage', 'KV stops at W slots'],
    'StreamingLLM': [[1, 2], [], 'vs dense: read · storage', 'cache fixed at 4 + W'],
    'Gemma': [[2], [], 'vs global-only: KV storage', '2B · 32K: 60% → under 15%'],
    'NSA': [[0, 1], [3], 'vs dense: compute · read', '64K decode access 1/11.6'],
    'MoBA': [[0, 1], [3], 'vs full: compute · read', '1M: 95.31% skipped'],
    'DSA': [[0, 1], [3], 'vs dense: compute · read', 'indexer ' + tex(String.raw`O(N^2)`) + ' added'],
    'CSA/HCA': [[1, 2], [3], 'vs DSA: read · storage', 'entries compressed to 1/4'],
    'MSA': [[0, 1], [3], 'vs Full: compute · read', '1M FLOPs 1/28.4'],
    'MSA2': [[0, 1], [], 'vs MSA: kernel throughput', 'decode 8.00×'],
    'IndexCache': [[3], [], 'vs DSA: selection cost', '3/4 of indexers removed'],
    'QSA': [[3], [], 'vs DSA: selection cost', 'scoring ' + tex(String.raw`O(N^2/4)`)],
    'CSA2': [[3], [], 'vs DSA: selection cost', 'scoring fixed at 16,384']};
  slides.forEach((sl) => { const c = CC[sl.short]; if (c) sl.body += costCard(c[0], c[1], c[2], c[3]); });
}

window.DECK = { parts: PARTS, slides };
