/* KV Cache Sharing / Compression deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 모든 방법을 토큰당 KV 크기 2 · h_kv · d_h · L · b(곱하면 시퀀스 길이 N)의 곱셈 항 위에 놓는다.
 * 방법별 장에서 초록(g)은 바로 앞 방법 식에서 바뀐 항이고, 호박색(am)은 같은 장 안에서 초록과 구별할 두 번째 대상이다.
 * 개요의 갈래 색은 head 축 호박색, 채널 축 초록, layer 축 파랑, 시퀀스 축 검정이다. */
const NEW = 'var(--g)', SUB = 'var(--amber)';
/* 사용자 승인 예외(2026-12-19): 엔진 팔레트에 파란색이 없어 layer 축 갈래 표시에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

const DIMC = { '1': '#8a8a8e', 'd': '#0a84ff', 'd-h': '#ff9f0a', 'd-c': '#30d158', 'd-h~R': '#bf5af2', 'k': '#ff9f0a', 'b': '#ff375f', 'h': '#40c8e0', 'm': '#ac8e68' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Head' },
  { id: 'p3', tag: 'PART 3', name: 'Channel' },
  { id: 'p4', tag: 'PART 4', name: 'Layer' },
  { id: 'p5', tag: 'PART 5', name: 'Seq.' },
  { id: 'p6', tag: 'PART 6', name: '3 axes' },
  { id: 'p7', tag: 'PART 7', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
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
/* 앞 방법과 이번 방법의 식을 위아래로 둔 카드. w를 주면 오른쪽 서사 카드 자리를 남기고 식 글자를 줄인다 */
const eqCard = (y, rows, d, w) => { w = w || 1680; const z = w < 1680 ? 27 : 31;
  return cardS({ x: 120, y, w, h: 34 + rows.length * 66, d: d || .2 },
    rows.map((r, i) => inner(34, 30 + i * 66, 290, 22, r[0], i === rows.length - 1 ? 'b8' : 'b7 m') + inner(330, 22 + i * 66 + (31 - z) / 2, w - 360, z, KT(r[1]), i === rows.length - 1 ? 'b5 nw' : 'b5 m nw')).join('')); };
const paper = (name, year, id, extra) => name + ', ' + year + ', arXiv:' + id + (extra ? '. ' + extra : '');

/* 유도 장: 큰 식 한 줄이 단계마다 바뀌고, 설명은 식 안의 \underbrace·\boxed 라벨이 맡는다.
 * 엔진의 data-b는 나타나기만 지원하므로 앞 단계 식은 다음 단계에서 배경색 반투명 판을 덮어 흐리게 남기고, 새 식은 그 아래 같은 x에 둔다.
 * rows: [식, 단계, 줄 높이]. fig: 오른쪽 미니 그림(카드 안 좌표의 html), extra: 카드 밖에 붙일 html(표 등). MathJax는 \text 안 한글을 serif로 그리므로 본문 글꼴로 바꾸고, 글자 칸(1000)을 채우도록 크기를 맞춘다.
 * \mathclap 라벨은 식 폭 밖으로 나가므로 가장 바깥 svg만 잘라 내지 않게 한다(안쪽 svg는 늘어나는 괄호 조각이라 잘라야 한다) */
const KT = (s) => s.replace(/font-size="884px" font-family="serif"/g, 'font-size="1000px" font-family="inherit"').replace('<svg ', '<svg overflow="visible" ');
const veil = (l, t, w, h) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + h + 'px;background:var(--bg);opacity:.62;border-radius:10px"></div>';
/* nar: 논문 첫 장의 막힌 지점(p) · 핵심 통찰(i). 무대 아래 띠(NS)로 두고 식 카드는 그 위까지 줄인다.
 * fk: 미니 그림 배율(그림 오른쪽 위 모서리 기준) */
const drv = (o) => { let y = o.top || 88; const lw = o.lw || 1060;
  const body = o.rows.map((r, i) => { const h = r[2] || 120, nx = o.rows.map((q) => q[1]).filter((b) => b > r[1]), s = Hs(r[1], inner(44, y, lw, o.z || 30, KT(r[0]), 'b5 nw'))
    + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, lw + 40, h - 4)) : ''); y += h; return s; }).join('');
  const n = o.nar ? NS(o.nar, o.ws || [840, 840]) : null;
  const fig = !o.fig ? '' : o.fk ? '<div class="abs" style="left:0;top:0;width:1680px;height:600px;transform:scale(' + o.fk + ');transform-origin:1650px 70px">' + o.fig + '</div>' : o.fig;
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps, cues: o.cues, foot: o.foot,
    body: cardS({ x: 120, y: 352, w: o.w || 1680, h: n ? n.top - 372 : 588, d: .2, cls: 'gl', head: o.head }, body + fig) + (n ? n.html : '') + (o.extra || '') }); };

/* 논문 서사 부품: 첫 장에 막힌 지점(p) · 핵심 통찰(i), 마지막 장에 근거(e) · 남은 한계(l)를 화면 본문으로 둔다.
 * 글 높이는 글자 폭 근사(textW)로 줄 수를 어림해 위에서부터 쌓는다. NC는 오른쪽 세로 카드, NS는 무대 아래(y = 940)에 붙는 띠이고 top을 돌려준다 */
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
/* 마지막 장의 근거 · 남은 한계: 오른쪽 세로 카드 */
const NE = (e, l) => NC(1325, 352, 475, 588, [['e', e], ['l', l]]);
/* 카드 안 SVG를 k배로 줄여 두는 부품(좌표는 원래 크기 기준) */
const svs = (l, t, w, h, k, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + (w * k).toFixed(0) + '" height="' + (h * k).toFixed(0) + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 가로 막대 한 줄: 라벨, 값, 최대값 기준 길이 */
const hbar = (x, y, w, h, v, max, c, lab, val) => T(x - 14, y + h / 2 + 7, lab, { a: 'end', z: 19, b: 700 }) + '<rect x="' + x + '" y="' + y + '" width="' + Math.max(3, v / max * w).toFixed(1) + '" height="' + h + '" rx="5" style="fill:' + c + '"/>'
  + T(x + v / max * w + 12, y + h / 2 + 7, val, { a: 'start', z: 19, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : 'ink' });


/* 단계(steps) 부품: b번째 → 에서 나타난다. 앞 단계 그림은 그대로 남으므로 시간축은 열을 하나씩 더하는 방식으로 그린다 */
const Gs = (b, s, d) => '<g data-b="' + b + '" class="fade" style="--d:' + (d || 0).toFixed(2) + 's">' + s + '</g>';
const Hs = (b, html) => '<div data-b="' + b + '" class="fade">' + html + '</div>';
/* 카드 안에 SVG를 두는 부품 */
const sv = (l, t, w, h, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 값 하나를 적은 칸: v는 0~1 농도, txt는 칸 안 숫자 */
const cell = (x, y, w, h, v, txt, c, edge) => '<rect x="' + x + '" y="' + y + '" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="3" style="fill:' + (c || NEW) + ';fill-opacity:' + Math.max(.05, v).toFixed(2) + (edge ? ';stroke:' + edge + ';stroke-width:2.5' : '') + '"/>' + (txt == null ? '' : T(x + w / 2 - 1, y + h / 2 + 5, txt, { z: 15, b: 700, c: v > .55 ? 'bg' : 'ink' }));
const f2 = (v) => v.toFixed(2);
/* 표: cols는 열 너비, rows[0]은 머리글. hl(i,j)가 참이면 초록 */
/* 표의 칸들(카드 없이). y0은 첫 줄 위치 */
const tbody = (cols, rows, rh, size, hl, y0) => rows.map((r, i) => {
  let cx = 20; const top = (y0 || 12) + i * rh;
  return (i ? '<div class="abs" style="left:20px;right:20px;top:' + top + 'px;border-top:1.5px solid var(--line)"></div>' : (y0 ? '' : '<div class="abs" style="left:0;right:0;top:0;height:' + (rh + 12) + 'px;background:var(--soft)"></div>'))
    + r.map((c, j) => { const h = inner(cx + 8, top + (rh - size * 1.45) / 2, cols[j] - 16, i ? size : size - 1, c, i === 0 ? 'b8 m' : (hl && hl(i, j) ? 'b7 g' : (j === 0 ? 'b8' : 'b5'))); cx += cols[j]; return h; }).join('');
}).join('');
const table = (x, y, cols, rows, rh, size, hl, d) => cardS({ x, y, w: cols.reduce((a, b) => a + b, 0) + 40, h: rows.length * rh + 24, d }, tbody(cols, rows, rh, size, hl));


/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * attention 한 층: 위 줄은 query, 아래 줄은 K · V가 cache로 가는 길, 틀 아래는 다른 layer에서 오는 KV. 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선)] */
const MAP = {
  qproj: [115, 170, 130, 40, 'Q proj.', [3]], kvproj: [115, 310, 130, 40, 'K · V proj.', [2, 3, 6]], rope: [275, 170, 80, 180, 'RoPE', [3]],
  comp: [385, 310, 130, 40, 'token merge', [5, 6], 1], cache: [545, 300, 140, 60, 'KV cache', [3, 6]], idx: [715, 310, 170, 40, 'indexer · top-k', [5, 6], 1],
  attn: [915, 170, 120, 180, 'attention'], oproj: [1065, 240, 110, 40, 'out proj.', [3]],
  other: [320, 440, 180, 40, 'other layer’s KV'], share: [545, 440, 140, 40, 'cross-layer', [4, 6], 1] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~6: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Head axis', 'number of KV heads from K · V proj.'], [3, 'PART 3 Channel axis', 'latent, absorption, split RoPE, K = V'], [4, 'PART 4 Layer axis', 'share another layer’s KV'],
    [5, 'PART 5 Sequence axis', 'token merge, reuse indexer · top-k'], [6, 'PART 6 Three axes', 'encoder projection, CSA2 sharing, FP4']],
  2: [['MHA', ['kvproj'], 'separate K/V stored per head'], ['MQA', ['kvproj'], 'all heads share one K/V set'], ['GQA', ['kvproj'], 'G KV heads, mean-pooled from MHA']],
  3: [['MLA', ['qproj', 'kvproj', 'rope', 'oproj'], 'latent 512 + RoPE key 64, absorb up-proj.'], ['Gemma 4 K = V', ['kvproj', 'cache'], 'V = K in global layers, one row stored']],
  4: [['CLA', ['share'], 'c adjacent layers share one K/V set'], ['YOCO', ['share'], 'upper half reads one global KV set']],
  5: [['DeepSeek-V4 CSA/HCA', ['comp'], 'm tokens into one entry: N → N/m'], ['IndexCache', ['idx'], 'S layers reuse the top-k of an F layer']],
  6: [['V4.1-Flash CED', ['kvproj', 'share'], 'decoder KV from the encoder output'], ['V4.1-Flash CSA2', ['comp', 'idx', 'share'], 'three modes share KV, indexer K, top-k'],
    ['V4.1-Flash FP4', ['cache'], 'main KV entries stored in FP4']] };
/* 고정 선: 왼쪽 hidden에서 두 줄로 갈라져 attention에서 만나고, 다른 layer의 KV는 틀 아래에서 cache로 들어온다 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'),
    dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(80, 108, 1110, 292, 'var(--line)', 'var(--soft)', 20) + T(100, 136, 'one attention layer (layer l) · token t', { a: 'start', z: 17, b: 700, c: 'mute' })
    + T(34, 266, 'hidden', { z: 16, b: 700, c: 'mute' }) + ln(68, 260, 100, 260) + ln(100, 190, 100, 330) + ar(100, 190, 114, 190) + ar(100, 330, 114, 330)
    + ar(245, 190, 274, 190) + ar(245, 330, 274, 330) + ar(355, 190, 914, 190) + ar(355, 330, 384, 330) + ar(515, 330, 544, 330) + ar(685, 330, 714, 330) + ar(885, 330, 914, 330)
    + dl(800, 190, 800, 296) + ar(800, 294, 800, 309) + T(812, 250, 'q', { a: 'start', z: 16, b: 700, c: 'mute' })
    + ar(1035, 260, 1064, 260) + ar(1175, 260, 1205, 260) + T(1228, 266, 'out', { z: 16, b: 700, c: 'mute' })
    + ar(500, 460, 544, 460) + ar(615, 440, 615, 361); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 290, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s papers, number = PART that changed it. Dashed cells exist only in some methods. Conceptual: heads and layers omitted.',
    'Green border = cell changed by this PART’s papers, number = paper on the right, faded text = changed in another PART. Dashed cells exist only in some methods. Conceptual: heads and layers omitted.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'KV Cache Sharing / Compression', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:112px;line-height:1.2' }, 'KV Cache Sharing /<br>Compression')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From MHA to DeepSeek-V4.1-Flash · 10 essential papers') });

/* ---------- PART 1 개요 ---------- */
{
  const AX = [['Head axis', 'am', tex(String.raw`2 \cdot \class{am}{h_{kv}} \cdot d_h \cdot L \cdot b`), 'fewer KV heads', ['MHA → MQA → GQA']],
    ['Channel axis', 'g', tex(String.raw`\class{g}{2 \cdot h_{kv} d_h} \cdot L \cdot b`), 'fewer K·V elements', ['MLA: low-rank latent', 'Gemma 4: K = V']],
    ['Layer axis', 'bl', tex(String.raw`2 \cdot h_{kv} d_h \cdot \class{bl}{L} \cdot b`), 'fewer layers holding KV', ['CLA · YOCO', 'IndexCache: shared index']],
    ['Sequence axis', 'w', tex(String.raw`\cdots \times \boldsymbol{N}`), 'fewer entries per token', ['DeepSeek-V4: CSA/HCA']]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'KV sharing and compression is a lineage that\n**cut the per-token KV product one factor at a time**', short: 'Conclusion',
    cues: [cue('Precision', 'FP8 · FP4 KV, which shrinks the element bytes ' + tex(String.raw`b`) + ', appears inside model reports, so PART 6 covers it there')],
    body: AX.map((a, i) => cardS({ x: 120 + i * 427, y: 356, w: 400, h: 380, d: .2 + i * .12, cls: i === 1 ? 'gl' : '' },
      inner(30, 28, 340, 30, a[0], 'b8 ' + a[1]) + '<div class="abs nw" style="left:30px;top:88px;font-size:30px">' + a[2] + '</div>'
      + inner(30, 160, 340, 21, a[3], 'b5 m') + '<div class="abs" style="left:30px;right:30px;top:210px;border-top:1.5px solid var(--line)"></div>'
      + a[4].map((m, k) => inner(30, 232 + k * 46, 340, 24, m, 'b7')).join(''))).join('')
      + cardS({ x: 120, y: 760, w: 1680, h: 180, d: .7, cls: 'gl', head: '2026' },
        inner(40, 86, 1600, 26, 'Layer-axis sharing spread beyond the KV itself to the <b class="g">indexer and top-k index</b>, and DeepSeek-V4.1-Flash cut three axes, <b class="g">entry size · sequence · layer</b>, in one model', 'b5')) });
}
/* 동기 두 장의 예시 구성: Llama-3-8B(L 32, KV head 8, d_h 128, BF16)를 H100 SXM(80 GB, 3.35 TB/s) 한 장에 올린다.
 * 스텝 시간은 읽는 바이트 / 대역폭으로만 근사하고 계산 시간·activation 메모리는 뺀다 */
const MW = 16e9, MK = 131072, MBW = 3.35e12, MHBM = 80e9;
const MCFG = 'Example: Llama-3-8B (' + tex(String.raw`L = 32,\ h_{kv} = 8,\ d_h = 128`) + ', BF16) on one H100 SXM (80 GB, 3.35 TB/s). KV per token ' + tex(String.raw`= 2 \cdot 8 \cdot 128 \cdot 32 \cdot 2 = 131{,}072`) + ' B, weights ' + tex(String.raw`\approx 8 \times 10^9 \times 2 = 16`) + ' GB.';
{
  const ms = (b) => b / MBW * 1e3, PX = 30;
  const NS = [[1024, '1K'], [8192, '8K'], [32768, '32K'], [131072, '128K']];
  let g = B(130, 0, 24, 20, 'var(--soft2)', 'var(--soft2)', 4) + T(162, 16, 'weight reads', { a: 'start', z: 17 }) + B(300, 0, 24, 20, NEW, 'var(--g)', 4) + T(332, 16, 'KV reads', { a: 'start', z: 17, c: 'g' });
  NS.forEach((n, i) => { const y = 50 + i * 80, w = ms(MW) * PX, k = ms(n[0] * MK) * PX, sh = n[0] * MK / (MW + n[0] * MK) * 100;
    g += T(0, y + 34, n[1] + ' tokens', { a: 'start', z: 20, b: 800 }) + '<rect x="130" y="' + y + '" width="' + w.toFixed(1) + '" height="50" rx="4" style="fill:var(--soft2)"/>'
      + '<rect x="' + (130 + w).toFixed(1) + '" y="' + y + '" width="' + Math.max(k, 3).toFixed(1) + '" height="50" rx="4" style="fill:var(--g)"/>'
      + T(142 + w + Math.max(k, 3), y + 34, (ms(MW) + ms(n[0] * MK)).toFixed(1) + ' ms · KV ' + sh.toFixed(sh < 1 ? 1 : 0) + '%', { a: 'start', z: 19, b: 700, c: sh > 40 ? 'g' : 'ink' }); });
  g += T(130, 380, 'Bar length = one step time (same scale as the right card)', { a: 'start', z: 16, c: 'mute' });
  const BP = 30, bat = (y, lab, kv) => T(0, y + 30, lab, { a: 'start', z: 19, b: 800 }) + '<rect x="96" y="' + y + '" width="' + (ms(MW) * BP).toFixed(1) + '" height="46" rx="4" style="fill:var(--soft2)"/>'
    + '<rect x="' + (96 + ms(MW) * BP).toFixed(1) + '" y="' + y + '" width="' + Math.max(ms(kv) * BP, 3).toFixed(1) + '" height="46" rx="4" style="fill:var(--g)"/>'
    + T(96, y + 76, (ms(MW) + ms(kv)).toFixed(1) + ' ms', { a: 'start', z: 18, b: 700 });
  const h = bat(10, 'batch 1', 8192 * MK) + bat(130, 'batch 32', 32 * 8192 * MK) + T(0, 260, 'Weights are read once for all 32 requests', { a: 'start', z: 18, c: 'mute' }) + T(0, 290, 'KV is read 32 times, once per request', { a: 'start', z: 18, b: 700, c: 'g' });
  slides.push({ part: 'p1', sub: 'Why reduce ① bandwidth', short: 'Motivation: bandwidth',
    title: 'One decode step reads both the weights and the KV,\n**and KV reads grow with context and batch**',
    cues: [cue('Same principle', 'KV transfer and offload in PD disaggregation work the same way')],
    foot: foot(KT(MCFG + ' Step time ' + tex(String.raw`\approx (16\ \text{GB} + N \cdot 131{,}072\ \text{B}) / 3.35\ \text{TB/s}`) + ', and at batch ' + tex(String.raw`B`) + ' the KV term is multiplied by ' + tex(String.raw`B`) + ' (batch 32: ' + tex(String.raw`(16\ \text{GB} + 32 \cdot 8192 \cdot 131{,}072\ \text{B}) / 3.35\ \text{TB/s} = 15.0\ \text{ms}`) + '). KV share ' + tex(String.raw`= N \cdot 131{,}072 / (16 \times 10^9 + N \cdot 131{,}072)`) + '. Compute time excluded.')),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, cls: 'gl', head: 'At batch 1, where does step time go as the context grows?' }, sv(40, 76, 980, 450, g))
      + cardS({ x: 1210, y: 352, w: 590, h: 588, d: .35, head: 'Same 8K context, larger batch?' }, sv(30, 80, 556, 320, h)) });
}
{
  const PXG = 9;
  const bar = (y, k, lab) => { const n = Math.floor((MHBM - MW) / (8192 * k)), cw = 8192 * k / 1e9 * PXG; let s = T(0, y + 34, lab, { a: 'start', z: 19, b: 800 }) + B(150, y, MHBM / 1e9 * PXG, 52, 'var(--line)', 'none', 4)
      + '<rect x="150" y="' + y + '" width="' + (MW / 1e9 * PXG) + '" height="52" rx="4" style="fill:var(--soft2)"/>' + T(150 + MW / 1e9 * PXG / 2, y + 33, 'weights 16 GB', { z: 16, b: 700 });
    for (let i = 0; i < n; i++) s += '<rect x="' + (150 + MW / 1e9 * PXG + i * cw + .5).toFixed(1) + '" y="' + (y + 4) + '" width="' + Math.max(cw - 1.5, 1).toFixed(1) + '" height="44" style="fill:var(--g)"/>';
    return s + T(150 + MHBM / 1e9 * PXG + 14, y + 34, n + ' requests', { a: 'start', z: 20, b: 800, c: 'g' }); };
  const g = T(150, 16, 'HBM 80 GB', { a: 'start', z: 17, c: 'mute' }) + bar(30, MK, '128 KiB/token') + bar(130, MK / 2, '64 KiB/token');
  /* 처리량 = B / ((가중치 + B · 요청당 KV) / 대역폭), 용량이 허락하는 B까지만 */
  const X = (b) => 60 + b / 120 * 440, Y = (v) => 300 - v / 5000 * 270;
  let c = L(60, 300, 520, 300, 'stroke:var(--mute);stroke-width:2') + L(60, 300, 60, 20, 'stroke:var(--mute);stroke-width:2')
    + [0, 60, 120].map((b) => T(X(b), 326, String(b), { z: 16, c: 'mute' })).join('') + [0, 2500, 5000].map((v) => T(52, Y(v) + 6, v.toLocaleString('en-US'), { a: 'end', z: 16, c: 'mute' })).join('')
    + T(290, 356, 'concurrent requests B', { z: 17, c: 'mute' }) + T(60, 8, 'tokens/s', { a: 'start', z: 17, c: 'mute' });
  [[MK, 'var(--soft2)', 'ink', '128 KiB'], [MK / 2, 'var(--g)', 'g', '64 KiB']].forEach((p) => { const R = 8192 * p[0], cap = Math.floor((MHBM - MW) / R), tp = (b) => b / ((MW + b * R) / MBW);
    let pts = ''; for (let b = 1; b <= cap; b++) pts += X(b).toFixed(1) + ',' + Y(tp(b)).toFixed(1) + ' ';
    c += '<polyline points="' + pts + '" style="fill:none;stroke:' + (p[2] === 'g' ? 'var(--g)' : 'var(--ink)') + ';stroke-width:3.5"/><circle cx="' + X(cap).toFixed(1) + '" cy="' + Y(tp(cap)).toFixed(1) + '" r="7" style="fill:' + (p[2] === 'g' ? 'var(--g)' : 'var(--ink)') + '"/>'
      + T(X(cap) + 4, Y(tp(cap)) + (p[2] === 'g' ? -16 : 44), p[3] + ': ' + Math.round(tp(cap)).toLocaleString('en-US'), { a: 'end', z: 18, b: 800, c: p[2] }); });
  slides.push({ part: 'p1', sub: 'Why reduce ② capacity', short: 'Motivation: capacity',
    title: 'Halving KV per request fits twice the requests in HBM,\n**and throughput nearly doubles**',
    cues: [cue('Same principle', 'KV per request also governs long context (one 128K request is 17 GB), prefix cache hit rate and RL rollout batch')],
    foot: foot(KT(MCFG + ' One 8K-context request ' + tex(String.raw`= 8192 \cdot 131{,}072\ \text{B} = 1\ \text{GiB}`) + ', requests ' + tex(String.raw`= \lfloor (80 - 16)\ \text{GB} / \text{KV per request} \rfloor`) + ', throughput ' + tex(String.raw`= B / \big((16\ \text{GB} + B \cdot \text{KV per request}) / 3.35\ \text{TB/s}\big)`) + '. A 128K request ' + tex(String.raw`= 131{,}072 \cdot 131{,}072\ \text{B} = 17.2`) + ' GB. Curves end at the B that fills HBM. Activations and compute time excluded.')),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, cls: 'gl', head: 'How many 8K-context requests fit in HBM?' }, sv(40, 90, 980, 220, g)
        + inner(40, 340, 980, 20, '64 KiB/token assumes only the KV is halved', 'b5 m'))
      + cardS({ x: 1210, y: 352, w: 590, h: 588, d: .35, head: 'Throughput vs concurrent requests?' }, sv(10, 80, 560, 370, c)) });
}
/* 계보도: 열 = 줄인 축, 줄 = 연도. 화살표 라벨 = 앞 방법이 남긴 한계(뒤 방법 첫 장의 막힌 지점).
 * 점선 회색 노드는 이 계보 밖의 출처(외부 논문, 다른 deck의 갈래)다 */
{
  const X = [80, 350, 620, 890, 1160, 1430], Y = { 2017: 6, 2019: 96, 2023: 186, 2024: 290, ext: 392, 2026: 476, '2026b': 572 }, W = 240, H = 58;
  const ST = { head: [SUB, 'var(--soft)'], ch: [NEW, 'var(--gs)'], lay: [BLUE, 'var(--bs)'], seq: ['var(--ink)', 'var(--soft)'], idx: [BLUE, 'none'], mrg: ['var(--ink)', 'var(--soft2)'], ext: ['var(--mute)', 'none'] };
  const N = {}, node = (id, c, yr, name, sub, k) => { const x = X[c], y = Y[yr]; N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10, k === 'idx' || k === 'ext') + T(x + W / 2, y + 25, name, { z: name.length > 16 ? 18 : 20, b: 800, c: k === 'ext' ? 'mute' : 'ink' }) + T(x + W / 2, y + 48, sub, { z: 15, b: 500, c: 'mute' }); };
  let s = [2017, 2019, 2023, 2024, 2026].map((y) => T(0, Y[y] + 36, String(y), { a: 'start', z: 18, b: 700, c: 'mute' })).join('');
  s += [['MHA', 0, 2017, 'MHA', 'K/V per head', 'head'], ['MQA', 0, 2019, 'MQA', 'one KV head', 'head'], ['GQA', 0, 2023, 'GQA', 'G KV heads', 'head'],
    ['MLA', 1, 2024, 'MLA (DeepSeek-V2)', 'low-rank latent + absorb', 'ch'], ['KY', 1, 'ext', 'Kayyam et al. 2026', 'external · K=V source', 'ext'], ['KV', 1, 2026, 'Gemma 4 K = V', 'global layer V = K', 'ch'],
    ['CLA', 2, 2024, 'CLA', 'adjacent layers share KV', 'lay'], ['YOCO', 3, 2024, 'YOCO', 'one global KV copy', 'lay'],
    ['DSA', 4, 'ext', 'V3.2 DSA (2025)', 'Sparse Attention deck', 'ext'], ['IC', 4, 2026, 'IndexCache', 'shares DSA top-k index', 'idx'], ['V4', 5, 2026, 'DeepSeek-V4', 'CSA/HCA token compression', 'seq'],
    ['V41', 3, '2026b', 'DeepSeek-V4.1-Flash', 'CED + CSA2 + FP4', 'mrg']].map((a) => node.apply(null, a)).join('');
  const cx = (id) => N[id].x + W / 2, cy = (id) => N[id].y + H / 2, bot = (id) => N[id].y + H;
  const EL = (x, y, t, a) => T(x, y, t, { a: a || 'start', z: 15, b: 700, c: 'mute' });
  const ln = (x1, y1, x2, y2, c, dash) => L(x1, y1, x2, y2, 'stroke:' + c + ';stroke-width:2.2' + (dash ? ';stroke-dasharray:6 5' : ''));
  /* 아래로 곧게 */
  const V = (a, b, c, lab) => AR(cx(a), bot(a), cx(b), N[b].y - 1, c, 2.2) + EL(cx(a) + 10, (bot(a) + N[b].y) / 2 + 5, lab);
  /* 오른쪽으로 나가 아래로 꺾음 */
  const RD = (a, yy, b, c, lab, ly) => ln(N[a].x + W, yy, cx(b), yy, c) + AR(cx(b), yy, cx(b), N[b].y - 1, c, 2.2) + EL(cx(b) + 10, ly, lab);
  const e = V('MHA', 'MQA', SUB, 'reloads all heads’ K/V each step') + V('MQA', 'GQA', SUB, 'quality loss · unstable training')
    + RD('GQA', cy('GQA'), 'MLA', NEW, 'grouping heads costs quality', 258)
    + RD('MQA', cy('MQA'), 'CLA', BLUE, 'head axis bottoms out at 1', 200)
    + RD('MHA', cy('MHA'), 'YOCO', BLUE, 'N KV per layer · long prefill', 150)
    + AR(cx('KY'), bot('KY'), cx('KV'), N.KV.y - 1, 'var(--mute)', 2.2) + EL(cx('KY') + 10, (bot('KY') + N.KV.y) / 2 + 5, 'report cites it for K=V')
    + AR(cx('DSA'), bot('DSA'), cx('IC'), N.IC.y - 1, 'var(--mute)', 2.2) + ML(cx('DSA') + 10, (bot('DSA') + N.IC.y) / 2 + 5, ['indexer per layer: ', tex(String.raw`O(L^2)`)], { a: 'start', z: 15, b: 700, c: 'mute' })
    + ln(N.DSA.x + W, cy('DSA'), cx('V4'), cy('DSA'), 'var(--mute)') + AR(cx('V4'), cy('DSA'), cx('V4'), N.V4.y - 1, 'var(--mute)', 2.2) + EL(cx('V4') + 10, 451, 'an entry per token · 1M', 'start')
    + V('YOCO', 'V41', BLUE, 'upper half reads one copy')
    + ln(cx('IC'), bot('IC'), cx('IC'), 588, BLUE) + AR(cx('IC'), 588, N.V41.x + W + 1, 588, BLUE, 2.2) + EL(cx('IC') + 10, 560, 'KV storage unchanged')
    + ln(cx('V4'), bot('V4'), cx('V4'), 614, 'var(--ink)') + AR(cx('V4'), 614, N.V41.x + W + 1, 614, 'var(--ink)', 2.2) + EL(N.IC.x + W + 30, 640, 'compressed entries stored per layer');
  const LG = [['head', 'Head axis'], ['ch', 'Channel axis'], ['lay', 'Layer axis'], ['seq', 'Sequence axis'], ['idx', 'index sharing'], ['mrg', 'three axes combined'], ['ext', 'outside source']];
  const lg = LG.map((g, i) => B(i * 236, 664, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'idx' || g[0] === 'ext') + T(38 + i * 236, 683, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + T(0, 718, 'Selected papers by branch · head: MSA2\u2003channel: MFA · TPA · TransMLA · MHA2MLA · MLRA · GVA\u2003layer: MixAttention · DepthGraft · YOIO\u2003index: HySparse · LatentIndex · Prism', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each method solves the limit the previous one left,\nand **three axes meet again in DeepSeek-V4.1-Flash**', short: 'Lineage map',
    cues: [cue('How to read', 'Arrow labels are where the next method was stuck; labels under dashed nodes give their relation to the source')],
    body: svg(120, 312, 1680, 730, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
{
  /* KV cache 텐서 그림: layer 3개(L 중 일부), 각 layer에 K와 V 블록, 블록마다 head 2개(h_kv) × 토큰 8개(N), 칸 하나가 d_h 원소 */
  let g = '';
  for (let l = 0; l < 3; l++) {
    const y = l * 92;
    g += T(0, y + 36, 'layer ' + (l + 1), { a: 'start', z: 19, b: 700, c: 'blue' });
    ['K', 'V'].forEach((kv, a) => { const x0 = 130 + a * 340;
      g += T(x0 - 14, y + 36, kv, { a: 'end', z: 20, b: 800 });
      for (let h = 0; h < 2; h++) for (let n = 0; n < 8; n++) g += '<rect x="' + (x0 + n * 34) + '" y="' + (y + h * 30) + '" width="30" height="26" rx="3" style="fill:' + (h ? 'var(--soft2)' : 'var(--soft)') + ';stroke:' + (n === 7 ? NEW : 'var(--soft2)') + ';stroke-width:' + (n === 7 ? 2.5 : 1.5) + '"/>'; });
  }
  g += AR(130, 276, 400, 276, 'var(--ink)', 2.5) + ML(416, 283, [tex(String.raw`N`), ' tokens'], { a: 'start', z: 20, b: 700 })
    + L(760, 0, 760, 56, 'stroke:var(--amber);stroke-width:3') + ML(776, 36, [tex(String.raw`h_{kv}`), ' head'], { a: 'start', z: 20, b: 700, c: 'amber' })
    + L(760, 92, 760, 240, 'stroke:var(--blue);stroke-width:3') + ML(776, 172, [tex(String.raw`L`), ' layer'], { a: 'start', z: 20, b: 700, c: 'blue' })
    + ML(560, 283, ['one cell = ', tex(String.raw`d_h`), ' elements × ', tex(String.raw`b`), ' bytes'], { a: 'start', z: 19, c: 'g' })
    + ML(910, 120, 'green border:', { a: 'start', z: 17, c: 'mute' }) + ML(910, 146, 'this token’s cell', { a: 'start', z: 17, c: 'mute' });
  const R = [['KV head ' + tex(String.raw`h_{kv}`), '8'], ['head dim ' + tex(String.raw`d_h`), '128'], ['layer ' + tex(String.raw`L`), '80'], ['element bytes ' + tex(String.raw`b`), '2 (BF16)']];
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'This deck reads every method by\n**which factor of the per-token KV it cut**', short: 'Unified notation',
    cues: [cue('Where MLA sits', 'MLA replaces the whole ' + tex(String.raw`2 h_{kv} d_h`) + ' block with a single latent width, so it sits on the channel axis')],
    foot: foot('Llama-3-70B configuration (GQA-8). Per token ' + tex(String.raw`= 2 \cdot 8 \cdot 128 \cdot 80 \cdot 2 = 327{,}680`) + ' B ' + tex(String.raw`= 320`) + ' KiB, 128K tokens ' + tex(String.raw`= 320\ \text{KiB} \times 131{,}072 = 40`) + ' GiB.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 170, d: .2, cls: 'gl' },
        '<div class="abs nw" style="left:50px;top:26px;font-size:32px">' + KT(tex(String.raw`\text{KV per token} = \underbrace{2}_{\text{K, V}} \cdot \underbrace{\class{am}{h_{kv}}}_{\text{KV heads}} \cdot \underbrace{\class{g}{d_h}}_{\text{head dim}} \cdot \underbrace{\class{bl}{L}}_{\text{layers}} \cdot \underbrace{b}_{\text{element bytes}},\qquad \text{total} = \text{KV per token} \times \underbrace{\boldsymbol{N}}_{\text{sequence length}}`)) + '</div>')
      + cardS({ x: 120, y: 546, w: 1100, h: 394, d: .35, head: 'Along which axes does the KV cache tensor grow?' }, sv(40, 84, 1040, 300, g))
      + cardS({ x: 1250, y: 546, w: 550, h: 394, d: .5, head: 'Example: Llama-3-70B' },
        R.map((r, i) => inner(34, 90 + i * 48, 300, 21, r[0], 'b5 m') + inner(360, 96 + i * 48, 160, 21, r[1], 'b7')).join('')
        + '<div class="abs" style="left:34px;right:34px;top:290px;border-top:1.5px solid var(--line)"></div>'
        + inner(34, 310, 220, 21, '320 KiB per token', 'b7') + '<div class="abs big g" style="left:300px;top:304px;font-size:40px">40 GiB</div>' + inner(34, 342, 230, 18, 'for 128K tokens', 'b5 m')) });
}

mapSlide(MAPCFG, 'p1', 0, 'This deck’s papers change, inside one attention layer,\n**the K · V projection, the cache and cells around it**', 'Structure map');

/* ---------- PART 2 head 축 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'The head-axis branch keeps the query heads\nand cuts **the KV heads of the K · V projection**', 'Head map');
{
  const KVH = [tex(String.raw`k_{j,1}, v_{j,1}`), tex(String.raw`k_{j,2}, v_{j,2}`), tex(String.raw`k_{j,3}, v_{j,3}`), tex(String.raw`k_{j,4}, v_{j,4}`)];
  const fig = sv(1170, 90, 470, 500,
    Gs(0, B(0, 30, 70, 56, SUB, 'none', 8) + ML(35, 66, tex(String.raw`q_t`), { z: 22, c: 'amber' })
      + B(250, 24, 160, 70, 'var(--soft2)', 'var(--soft)', 8) + ML(330, 66, tex(String.raw`k_j, v_j`), { z: 22 }) + AR(74, 58, 246, 58, SUB, 2.5)
      + T(330, 124, 'one copy per token', { z: 17, c: 'mute' }))
    + Gs(1, '<rect x="-10" y="0" width="490" height="140" style="fill:var(--bg);opacity:.62"/>'
      + [0, 1, 2, 3].map((i) => B(250, 160 + i * 74, 160, 58, NEW, 'var(--gs)', 8) + ML(330, 196 + i * 74, KVH[i], { z: 19 }) + AR(74, 300, 246, 189 + i * 74, SUB, 2)).join('')
      + B(0, 272, 70, 56, SUB, 'none', 8) + ML(35, 308, tex(String.raw`q_{t,i}`), { z: 20, c: 'amber' })
      + ML(235, 480, ['per head ', tex(String.raw`i`), ' (', tex(String.raw`n_h = 4`), ')'], { z: 17, c: 'g' })));
  drv({ part: 'p2', sub: 'MHA: derivation', short: 'MHA derivation', steps: 2,
    title: 'One attention averages all relations together,\n**so splitting it into heads stacked K/V per head**',
    head: 'Split one attention into many heads: what is stored per token?',
    nar: [['p', 'RNNs compute step by step, blocking parallel training, and one attention averages all relations into one distribution, blurring positions'],
      ['i', 'Splitting Q · K · V into ' + tex(String.raw`h`) + ' small subspaces lets each head see a different relation at about the cost of one head (' + tex(String.raw`h = 8,\ d_k = 64`) + ')']],
    rows: [[tex(String.raw`o_t = \sum_{j \le t} \mathrm{softmax}_j\Big(\frac{\class{dl_1_d}{q_t^\top} \class{dl_d_1}{k_j}}{\sqrt{d}}\Big) \class{dl_d_1}{v_j},\qquad k_j = \class{dl_d_d}{W^K} \class{dl_d_1}{h_j},\;\; v_j = \class{dl_d_d}{W^V} \class{dl_d_1}{h_j}\quad (\text{stored per token})`), 0, 112],
      [tex(String.raw`o_{t,\class{g}{i}} = \sum_{j \le t} \mathrm{softmax}_j\Big(\frac{\class{dl_1_d-h}{q_{t,i}^\top} \class{dl_d-h_1}{k_{j,i}}}{\sqrt{d_h}}\Big) \class{dl_d-h_1}{v_{j,i}},\qquad k_{j,\class{g}{i}} = \underbrace{\class{dl_d-h_d}{W^K_{\class{g}{i}}}}_{\mathclap{\text{a different projection per head}}} \class{dl_d_1}{h_j}`), 1, 150],
      [tex(String.raw`\text{KV} / (\text{token} \cdot \text{layer}) = \sum_{i=1}^{n_h} \big(\underbrace{d_h}_{k_{j,i}} + \underbrace{d_h}_{v_{j,i}}\big) = \boxed{2\, n_h\, d_h}`), 2, 110]],
    z: 24, top: 84, fig, fk: .72, cues: [],
    foot: foot(paper('Attention Is All You Need', 2017, '1706.03762') + '.') });
}
{
  /* 장난감 예시: n_h = 4, d_h = 2. 스텝 t마다 각 head의 K/V 줄에 칸이 하나씩 붙고 q_t가 모든 칸을 읽는다 */
  const TT = [tex(String.raw`t=1`), tex(String.raw`t=2`), tex(String.raw`t=3`), tex(String.raw`t=4`)];
  const QT = [tex(String.raw`q_1`), tex(String.raw`q_2`), tex(String.raw`q_3`), tex(String.raw`q_4`)];
  let lanes = [0, 1, 2, 3].map((h) => T(0, 132 + h * 78, 'head ' + (h + 1), { a: 'start', z: 18, b: 700, c: 'mute' })).join('');
  let cols = '';
  for (let t = 0; t < 4; t++) {
    const x = 110 + t * 300;
    let c = ML(x + 120, 22, TT[t], { z: 20, b: 800 }) + B(x, 44, 240, 40, SUB, 'none', 6) + ML(x + 120, 71, QT[t], { z: 19, c: 'amber' });
    for (let h = 0; h < 4; h++) { const y = 104 + h * 78;
      c += AR(x + 6, y + 13, x + 20, y + 13, SUB, 2);
      for (let n = 0; n <= t; n++) { const nw = n === t;
        c += B(x + 24 + n * 30, y, 26, 26, nw ? NEW : 'var(--soft2)', nw ? 'var(--gs)' : 'var(--soft)', 3) + B(x + 150 + n * 30, y, 26, 26, nw ? NEW : 'var(--soft2)', nw ? 'var(--gs)' : 'var(--soft)', 3); } }
    c += L(x + 6, 84, x + 6, 104 + 3 * 78 + 13, 'stroke:var(--amber);stroke-width:2');
    c += T(x + 120, 440, 16 * (t + 1) + ' elements read', { z: 19, b: 800, c: t ? 'ink' : 'mute' });
    cols += Gs(t, c, .1);
  }
  const kvl = [0, 1, 2, 3].map((t) => T(110 + t * 300 + 70, 400, 'K', { z: 16, c: 'mute' }) + T(110 + t * 300 + 196, 400, 'V', { z: 16, c: 'mute' })).join('');
  const n = NS([['e', 'Controlled comparison (base 65M, EN-DE newstest2013 dev): varying only the head count, a single head is 0.9 BLEU below the best setting, and splitting too finely with ' + tex(String.raw`h = 32\ (d_k = 16)`) + ' also drops'],
    ['l', 'During generation every step rereads the accumulated K/V of all layers and all heads, and this cache grows as context length × layer count']], [840, 840]);
  slides.push({ part: 'p2', sub: 'MHA: decode', title: 'As a result, at every decode step the new query\n**rereads the accumulated K/V of every head**', short: 'MHA decode', steps: 3,
    cues: [],
    foot: foot(paper('Attention Is All You Need', 2017, '1706.03762') + ', Table 3 (A). The figure is a toy example: ' + tex(String.raw`n_h = 4,\ d_h = 2`) + ', elements read ' + tex(String.raw`= 2 \cdot n_h \cdot d_h \cdot t = 16t`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: n.top - 372, d: .2, cls: 'gl', head: 'As tokens are generated one by one, what does each head read?' }, svs(350, 76, 1320, 460, .74, lanes + kvl + cols)) + n.html });
}
{
  const fig = sv(1170, 100, 470, 460,
    Gs(0, T(0, 20, 'MHA: K tensor', { a: 'start', z: 19, b: 800 })
      + [0, 1, 2, 3].map((i) => B(i * 14, 40 + i * 10, 150, 70, SUB, 'var(--soft)', 6)).join('') + dimsvg(117, 180, ['b', 'h', 'm', 'k'], 22))
    + Gs(1, AR(198, 105, 260, 105, NEW) + T(264, 20, 'MQA: K tensor', { a: 'start', z: 19, b: 800, c: 'g' })
      + B(264, 70, 150, 70, NEW, 'var(--gs)', 6) + dimsvg(339, 180, ['b', 'm', 'k'], 22) + ML(339, 220, ['head axis ', tex(String.raw`h \to 1`)], { z: 18, c: 'g' })));
  drv({ part: 'p2', sub: 'MQA: derivation', short: 'MQA derivation', steps: 3,
    title: 'A larger batch still leaves the K/V reload term,\nso MQA **drops the head index of K/V and shares one copy**',
    head: 'What single thing was removed from the MHA formula?',
    nar: [['p', 'Incremental decoding’s memory-to-compute ratio is ' + tex(String.raw`\Theta(n/d + 1/b)`) + '. A larger batch shrinks the weight term ' + tex(String.raw`1/b`) + ', but the ' + tex(String.raw`n/d`) + ' term from K/V reloads stays'],
      ['i', 'Keeping the query heads and sharing a single K/V keeps each head asking its own question, while only the reread bytes shrink by ' + tex(String.raw`h`) + '×']],
    rows: [[tex(String.raw`\text{logit}_{t,i,j} = \class{dl_1_d-h}{q_{t,i}^\top} \class{dl_d-h_1}{k_{j,\class{am}{i}}},\qquad \texttt{einsum("bhk,bhmk->bhm")}`), 0, 100],
      [tex(String.raw`\text{logit}_{t,i,j} = \class{dl_1_d-h}{q_{t,i}^\top} \class{dl_d-h_1}{\class{g}{k_j}},\;\; k_j = \class{dl_d-h_d}{W^K} \class{dl_d_1}{h_j},\qquad \texttt{einsum("bhk,bmk->bhm")}`), 1, 100],
      [tex(String.raw`\text{KV} / (\text{token} \cdot \text{layer}) = 2\, \class{am}{n_h}\, d_h \;\longrightarrow\; \boxed{2\, d_h}`), 2, 70],
      [tex(String.raw`\frac{\text{memory access}}{\text{compute}} = \Theta\Big(\frac{n}{d} + \frac{1}{b}\Big) \;\longrightarrow\; \Theta\Big(\frac{1}{d} + \frac{n}{d\,\class{g}{h}} + \frac{1}{b}\Big)`), 3, 110]],
    z: 25, top: 84, fig,
    cues: [cue('Implementation note', 'Replicating the shared K ' + tex(String.raw`h`) + ' times for an MHA kernel brings the bytes read back to the MHA level')],
    foot: foot(paper('Fast Transformer Decoding: One Write-Head is All You Need', 2019, '1911.02150') + '. ' + tex(String.raw`n`) + ': sequence length, ' + tex(String.raw`d`) + ': model width, ' + tex(String.raw`b`) + ': batch, ' + tex(String.raw`h`) + ': number of heads.') });
}
{
  const panel = (mq) => { let s = [0, 1, 2, 3].map((i) => B(i * 96, 0, 80, 44, SUB, 'none', 6) + ML(i * 96 + 40, 30, [tex(String.raw`q_{t,1}`), tex(String.raw`q_{t,2}`), tex(String.raw`q_{t,3}`), tex(String.raw`q_{t,4}`)][i], { z: 18, c: 'amber' })).join('');
    if (mq) s += B(104, 170, 160, 70, NEW, 'var(--gs)', 8) + ML(184, 212, tex(String.raw`k_j, v_j`), { z: 20 }) + [0, 1, 2, 3].map((i) => AR(i * 96 + 40, 48, 184 + (i - 1.5) * 30, 166, NEW, 2)).join('') + T(184, 276, 'one KV copy', { z: 18, b: 800, c: 'g' });
    else s += [0, 1, 2, 3].map((i) => B(i * 96, 170, 80, 70, 'var(--soft2)', 'var(--soft)', 8) + ML(i * 96 + 40, 212, tex(String.raw`k, v`), { z: 18 }) + AR(i * 96 + 40, 48, i * 96 + 40, 166, SUB, 2)).join('') + T(184, 276, '4 KV copies', { z: 18, b: 800 });
    return s; };
  const R = [['TPUv2', 'MHA', 'MQA'], ['training', '13.2 μs', '13.0 μs'], ['greedy', '46 μs', '3.8 μs'], ['beam-4', '203 μs', '32 μs']];
  slides.push({ part: 'p2', sub: 'MQA', title: 'MQA keeps more quality than head cuts,\nand **greedy decode drops from 46 to 3.8 μs**', short: 'MQA',
    cues: [],
    foot: foot(paper('Fast Transformer Decoding', 2019, '1911.02150') + ', Table 1 · 2 · 3. Speed on TPUv2 with 8 cores, batch 1024, source and target length 128 (padded to 128), incremental steps only. ' + tex(String.raw`46 / 3.8 = 12.1`) + '×.'),
    body: eqCard(352, [['MHA', tex(String.raw`\text{KV per token} = 2 \cdot n_h \cdot d_h \cdot L \cdot b`)], ['MQA', tex(String.raw`\text{KV per token} = 2 \cdot \class{g}{1} \cdot d_h \cdot L \cdot b`)]], .2, 1180)
      + cardS({ x: 120, y: 540, w: 380, h: 400, d: .35, head: 'MHA: K/V per head' }, svs(30, 96, 400, 300, .8, panel(0)))
      + cardS({ x: 515, y: 540, w: 380, h: 400, d: .45, cls: 'gl', head: 'MQA: one shared K/V' }, svs(30, 96, 400, 300, .8, panel(1)))
      + table(910, 540, [150, 115, 105], R, 94, 20, (i, j) => j === 2 && i > 1, .55)
      + NE('Controlled comparison (WMT14 EN-DE, params matched at 211M): dev BLEU is 26.7 for MHA and 26.5 for MQA; the same cache saving via fewer heads or smaller ' + tex(String.raw`d_k`) + ' gives 25.8–26.2. Billion Word (192M) dev PPL: 29.9 · 30.2 · 30.9–31.2',
        'All heads see the same K/V, so quality drops slightly; tested only at 200M and length 128. The head axis cannot go below 1') });
}
{
  const fig = sv(1170, 96, 470, 460,
    Gs(1, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => B(i * 56, 0, 44, 40, SUB, 'none', 6) + T(i * 56 + 22, 27, String(i + 1), { z: 16, c: 'amber' })).join('')
      + [0, 1].map((g) => B(g * 224 + 30, 150, 160, 60, NEW, 'var(--gs)', 8) + ML(g * 224 + 110, 188, (g ? tex(String.raw`k_{j,2}, v_{j,2}`) : tex(String.raw`k_{j,1}, v_{j,1}`)), { z: 19 })
        + [0, 1, 2, 3].map((k) => AR(g * 224 + k * 56 + 22, 44, g * 224 + 110 + (k - 1.5) * 24, 146, NEW, 1.5)).join('')).join('')
      + ML(224, 250, [tex(String.raw`n_h = 8,\ G = 2`)], { z: 19, c: 'g' }))
    + Gs(3, ML(0, 330, ['mean-pool: ', tex(String.raw`W^K_1 = \tfrac{1}{4}(W^K_1 + \dots + W^K_4)`)], { a: 'start', z: 18, c: 'mute' })
      + ML(0, 370, [tex(String.raw`\alpha = 0.05`), ': 5% of the original pre-training steps'], { a: 'start', z: 18, c: 'mute' })));
  drv({ part: 'p2', sub: 'GQA: derivation', short: 'GQA derivation', steps: 3,
    title: 'MQA loses quality and needs separate training,\nso GQA **keeps ' + tex(String.raw`G`) + ' KV heads and converts MHA**',
    head: 'How to bridge MHA and MQA?',
    nar: [['p', 'MQA hurts quality and stability, and training separate models for quality and inference is hard. For large many-head models, one copy is too few'],
      ['i', 'Mean-pooling an MHA checkpoint’s K/V heads into ' + tex(String.raw`G`) + ' groups keeps the most information, and 5% of the original pre-training adapts it']],
    rows: [[tex(String.raw`k_{j,i} = \class{dl_d-h_d}{W^K_i} \class{dl_d_1}{h_j}\ \ (\text{MHA}),\qquad k_j = \class{dl_d-h_d}{W^K} \class{dl_d_1}{h_j}\ \ (\text{MQA})`), 0, 96],
      [tex(String.raw`k_{j,\class{g}{g(i)}} = \class{dl_d-h_d}{W^K_{g(i)}} \class{dl_d_1}{h_j},\quad g(i) = \Big\lceil \frac{i\, G}{n_h} \Big\rceil,\quad G = n_h\ (\text{MHA}),\;\; G = 1\ (\text{MQA})`), 1, 108],
      [tex(String.raw`\text{KV} / (\text{token} \cdot \text{layer}) = 2\, \class{g}{G}\, d_h`), 2, 64],
      [tex(String.raw`W^K_g \leftarrow \underbrace{\frac{1}{|S_g|} \sum_{i \in S_g} W^K_i}_{\text{mean-pool of the MHA checkpoint}},\quad \text{then uptraining for } \alpha = 0.05`), 3, 110]],
    z: 23, top: 84, fig, fk: .85, cues: [],
    foot: foot(paper('GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints', 2023, '2305.13245') + '. ' + tex(String.raw`S_g`) + ': set of query heads in group ' + tex(String.raw`g`) + '.') });
}
{
  /* T5-XXL, 같은 5% uptraining 뒤 샘플당 추론 시간과 평균 점수(GQA 원문 Table 1) */
  const ROWS = [['MHA-XXL', 1.51, 47.2, 'var(--soft2)'], ['GQA-8-XXL', 0.28, 47.1, NEW], ['MQA-XXL', 0.24, 46.6, SUB]];
  const g = T(170, 16, 'Inference time per sample (bars) · average score', { a: 'start', z: 17, c: 'mute' })
    + ROWS.map((r, i) => hbar(170, 40 + i * 80, 560, 50, r[1], 1.51, r[3], r[0], r[1].toFixed(2) + ' s · avg ' + r[2])).join('');
  slides.push({ part: 'p2', sub: 'GQA', title: 'GQA-8 is within 0.1 points of MHA,\nwhile running **at close to MQA speed**', short: 'GQA',
    cues: [cue('TP placement', 'MQA’s single KV is replicated on every TP rank, while GQA splits by group')],
    foot: foot(KT(paper('GQA', 2023, '2305.13245') + ', Table 1 · Figure 4. TPUv4; the average is over summarization, translation and QA tasks. For Llama-3-70B (' + tex(String.raw`n_h = 64,\ d_h = 128,\ L = 80`) + ', BF16), KV per token ' + tex(String.raw`= 2 \cdot 8 \cdot 128 \cdot 80 \cdot 2 = 320`) + ' KiB, 1/8 of MHA.')),
    body: eqCard(352, [['MHA · MQA', tex(String.raw`\text{KV per token} = 2 \cdot n_h \cdot d_h \cdot L \cdot b\ \ \text{or}\ \ 2 \cdot 1 \cdot d_h \cdot L \cdot b`)], ['GQA', tex(String.raw`\text{KV per token} = 2 \cdot \class{g}{G} \cdot d_h \cdot L \cdot b`)]], .2, 1180)
      + cardS({ x: 120, y: 540, w: 1180, h: 400, d: .35, cls: 'gl', head: 'Speed and quality in T5-XXL when only the KV head count changes?' }, sv(40, 100, 1100, 280, g))
      + NE('Controlled comparison (T5-XXL, same 5% uptraining, TPUv4): average score / time per sample is MHA 47.2 / 1.51 s, MQA 46.6 / 0.24 s, GQA-8 47.1 / 0.28 s. Conversion init: mean-pool > first head > random (T5-Large)',
        'Tested only on encoder-decoder T5, with no comparison to training from scratch. As long as heads are grouped, a quality cost remains (DeepSeek-V2 7B dense: MMLU MHA 45.2, GQA-8 41.2, MQA 37.9)') });
}

/* ---------- PART 3 채널 축 ---------- */
mapSlide(MAPCFG, 'p3', 3, 'The channel-axis branch keeps the heads and narrows\n**the K · V projection and the cache row**', 'Channel map');
/* MLA는 통념을 뒤집은 논문이라 첫 장에 통념(Table 8)과 반례(Table 9)를 나란히 둔다. "통념"은 원문의 말이 아니라 Table 8이 세운 전제다 */
{
  const t8 = T(170, 16, 'MMLU', { a: 'start', z: 17, c: 'mute' })
    + [['MHA', 45.2, 'var(--soft2)'], ['GQA-8', 41.2, SUB], ['MQA', 37.9, SUB]].map((r, i) => hbar(170, 36 + i * 70, 260, 46, r[1], 50, r[2], r[0], r[1].toFixed(1))).join('');
  const R9 = [['attention only', 'KV elements', 'MMLU', 'BBH'], ['Large MHA', '860.2K', '57.5', '46.6'], ['Large MLA', '34.6K (4%)', '59.0', '50.7'], ['Small MHA', '110.6K', '48.7', '37.9'], ['Small MLA', '15.6K (14%)', '50.0', '39.0']];
  slides.push({ part: 'p3', sub: 'MLA: belief and counterexample', short: 'MLA belief',
    title: 'Belief: cutting KV costs quality\n→ Paper: **MLA beats MHA at 4% KV in the same MoE**', cues: [],
    foot: foot(paper('DeepSeek-V2', 2024, '2405.04434') + ', Table 8 (App. D.1) · Table 9 (App. D.2). Large MoE 250B · 420B tokens, Small MoE 16B · 1.33T tokens. Ratios ' + tex(String.raw`34.6/860.2 = 4.0\%,\ 15.6/110.6 = 14.1\%`) + '.'),
    body: cardS({ x: 120, y: 352, w: 520, h: 470, d: .2, head: 'Belief: grouping heads hurts' }, inner(30, 84, 460, 19, 'Table 8: 7B dense, 1.33T tokens, rest of the architecture identical', 'b5 m') + sv(30, 150, 460, 250, t8))
      + cardS({ x: 660, y: 352, w: 640, h: 470, d: .3, cls: 'gl', head: 'Counterexample: MHA → MLA (Table 9)' }, tbody([190, 150, 110, 110], R9, 70, 20, (i, j) => i % 2 === 0 && i > 0 && j > 0, 84))
      + cardS({ x: 120, y: 842, w: 1180, h: 98, d: .5 }, inner(30, 16, 1120, 19, '"Belief" is not the paper’s word (it is the premise Table 8 sets up). Small MoE’s C-Eval fell from 51.6 to 50.9', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'GQA · MQA cut KV, but at the same 7B dense · 1.33T tokens MMLU falls MHA 45.2 → GQA 41.2 → MQA 37.9. With MHA, the cache hits the memory limit first at long context and large batch'],
        ['i', 'Per-head K/V can be rebuilt from a low-dimensional subspace, so MLA <b class="g">stores only one latent</b> and absorbs the up-projections into the query and output sides, reading it at decode with no extra rebuild']]) });
}
{
  const box = (x, y, w, h, l, s, c, f, lc) => B(x, y, w, h, c || 'var(--soft2)', f || 'var(--soft)', 8) + ML(x + w / 2, y + h / 2 + 7, l, { z: 21, c: lc }) + (s ? ML(x + w + 12, y + h / 2 + 7, s, { a: 'start', z: 17, c: 'mute' }) : '');
  const fig = sv(1170, 86, 470, 480,
    Gs(0, box(150, 0, 130, 50, tex(String.raw`h_j`)) + dimsvg(292, 33, ['d', '1'], 22, 'start')
      + AR(215, 54, 215, 116, 'var(--mute)', 2) + ML(232, 84, tex(String.raw`W^K_i, W^V_i`), { a: 'start', z: 17, c: 'mute' }))
    + Gs(1, '<rect x="-10" y="60" width="490" height="60" style="fill:var(--bg);opacity:.62"/>' + box(150, 120, 130, 56, tex(String.raw`c_j`), null, NEW, 'var(--gs)') + dimsvg(292, 156, ['d-c', '1'], 22, 'start')
      + ML(215, 210, 'only this is stored', { z: 17, c: 'g', b: 800 }) + AR(215, 54, 215, 116, NEW, 2.5) + ML(205, 92, tex(String.raw`W^{DKV}`), { a: 'end', z: 17, c: 'g' })
      + AR(190, 222, 110, 300, 'var(--mute)', 2) + AR(240, 222, 320, 300, 'var(--mute)', 2) + ML(118, 258, tex(String.raw`W^{UK}_i`), { a: 'end', z: 17, c: 'mute' }) + ML(312, 258, tex(String.raw`W^{UV}_i`), { a: 'start', z: 17, c: 'mute' })
      + [2, 1, 0].map((k) => B(20 + k * 10, 304 - k * 10, 150, 50, 'var(--mute)', 'var(--bg)', 6) + B(260 + k * 10, 304 - k * 10, 150, 50, 'var(--mute)', 'var(--bg)', 6)).join('')
      + ML(95, 336, tex(String.raw`k^C_{j,i}`), { z: 19 }) + ML(335, 336, tex(String.raw`v^C_{j,i}`), { z: 19 })
      + ML(215, 420, [tex(String.raw`n_h = 128`), ' head × ', tex(String.raw`d_h = 128`)], { z: 17, c: 'mute' }) + ML(215, 450, 'rebuilt when needed', { z: 17, c: 'mute' })));
  drv({ part: 'p3', sub: 'MLA: derivation ①', short: 'MLA derivation 1', steps: 2,
    title: 'To shrink KV without grouping heads, MLA\n**jointly compresses K and V into one low-rank latent ' + tex(String.raw`c_j`) + '**',
    head: 'How to store less without reducing heads?',
    rows: [[tex(String.raw`k_{j,i} = \class{dl_d-h_d}{W^K_i} \class{dl_d_1}{h_j},\quad v_{j,i} = \class{dl_d-h_d}{W^V_i} \class{dl_d_1}{h_j} \;\;\Longrightarrow\;\; \text{store } 2\, n_h d_h`), 0, 155],
      [tex(String.raw`\class{g}{c_j = \class{dl_d-c_d}{W^{DKV}} \class{dl_d_1}{h_j}},\quad k^C_{j,i} = \class{dl_d-h_d-c}{\class{g}{W^{UK}_i}} \class{dl_d-c_1}{c_j},\quad v^C_{j,i} = \class{dl_d-h_d-c}{\class{g}{W^{UV}_i}} \class{dl_d-c_1}{c_j}`), 1, 165],
      [tex(String.raw`\text{stored} = \underbrace{c_j}_{d_c\, =\, 512} \quad \text{vs} \quad \underbrace{2\, n_h d_h}_{2 \cdot 128 \cdot 128\, =\, 32{,}768}`), 2, 130]],
    z: 29, top: 96, fig,
    cues: [cue('Question', 'Storage shrinks, but rebuilding K, V from ' + tex(String.raw`c_j`) + ' at every decode step adds compute')],
    foot: foot(paper('DeepSeek-V2', 2024, '2405.04434') + '. DeepSeek-V2 settings: ' + tex(String.raw`n_h = 128,\ d_h = 128,\ d_c = 512`) + ', hidden 5120.') });
}
{
  const fig = sv(1170, 90, 470, 470,
    Gs(0, T(0, 18, 'Read by rebuilding', { a: 'start', z: 19, b: 800, c: 'amber' })
      + [0, 1, 2, 3].map((j) => B(j * 60, 36, 48, 40, NEW, 'var(--gs)', 6) + AR(j * 60 + 24, 80, j * 60 + 24, 114, 'var(--mute)', 1.5) + B(j * 60, 118, 48, 40, SUB, 'none', 6)).join('')
      + ML(250, 64, tex(String.raw`c_j`), { a: 'start', z: 19, c: 'g' }) + ML(250, 146, [tex(String.raw`k^C_{j,i}`), ' (computed per token)'], { a: 'start', z: 17, c: 'amber' }))
    + Gs(1, '<rect x="-10" y="0" width="490" height="180" style="fill:var(--bg);opacity:.62"/>' + T(0, 228, 'Read by absorbing', { a: 'start', z: 19, b: 800, c: 'g' })
      + B(0, 250, 70, 44, SUB, 'none', 6) + ML(35, 280, tex(String.raw`q_{t,i}`), { z: 18, c: 'amber' }) + AR(74, 272, 120, 272, 'var(--mute)', 2)
      + B(126, 250, 90, 44, NEW, 'var(--gs)', 6) + ML(171, 280, tex(String.raw`\tilde q_{t,i}`), { z: 18 }) + ML(171, 320, 'computed once', { z: 16, c: 'g' }))
    + Gs(2, [0, 1, 2, 3].map((j) => B(250 + j * 56, 250, 46, 44, NEW, 'var(--gs)', 6) + ML(273 + j * 56, 280, tex(String.raw`c`), { z: 17 })).join('') + AR(220, 272, 246, 272, NEW, 2)
      + ML(360, 320, ['reads ', tex(String.raw`c_j`), ' as is'], { z: 16, c: 'g' }))
    + Gs(3, ML(235, 400, ['128 heads share one ', tex(String.raw`c_j`)], { z: 19, b: 800, c: 'g' }) + ML(235, 432, ['= MQA, one KV head of width ', tex(String.raw`d_c`)], { z: 17, c: 'mute' })));
  drv({ part: 'p3', sub: 'MLA: derivation ② absorption', short: 'MLA derivation 2', steps: 3,
    title: 'Absorbing the up-projections into query and output\nturns **decode into an MQA that reads ' + tex(String.raw`c_j`) + ' directly**',
    head: 'Reorder the matrix products: where does the rebuild go?',
    rows: [[tex(String.raw`q_{t,i}^\top k^C_{j,i} = \class{dl_1_d-h}{q_{t,i}^\top} \class{dl_d-h_d-c}{\class{am}{W^{UK}_i}}\, \class{dl_d-c_1}{c_j}`), 0, 104],
      [tex(String.raw`\class{dl_1_d-h}{q_{t,i}^\top} \class{dl_d-h_1}{k^C_{j,i}} = \big(\underbrace{\class{g}{\class{dl_d-c_d-h}{W^{UK\top}_i} \class{dl_d-h_1}{q_{t,i}}}}_{\tilde q_{t,i}\, \in\, \mathbb{R}^{d_c}:\ \text{absorbed into query}}\big)^{\!\top} \class{dl_d-c_1}{c_j}`), 1, 180],
      [tex(String.raw`W^O_i\, \class{dl_d-h_1}{o_{t,i}} = W^O_i \sum_j a_{t,i,j}\, \class{dl_d-h_d-c}{W^{UV}_i} \class{dl_d-c_1}{c_j} = \underbrace{\class{g}{(W^O_i W^{UV}_i)}}_{\text{absorbed into output}} \sum_j a_{t,i,j}\, \class{dl_d-c_1}{c_j}`), 2, 150],
      [tex(String.raw`\Longrightarrow\ \text{all heads read the same } c_j`), 3, 70]],
    z: 26, top: 90, fig, cues: [],
    foot: foot(paper('DeepSeek-V2', 2024, '2405.04434') + '. ' + tex(String.raw`a_{t,i,j}`) + ': attention weight of head ' + tex(String.raw`i`) + ', ' + tex(String.raw`W^O_i`) + ': slice of the output projection for head ' + tex(String.raw`i`) + '.') });
}
{
  const seg = (x, y, w, c, f, l, lc) => B(x, y, w, 46, c, f, 4) + ML(x + w / 2, y + 30, l, { z: 17, c: lc });
  const fig = sv(1170, 92, 470, 470,
    Gs(1, T(0, 18, 'query · key, one head', { a: 'start', z: 18, b: 800 })
      + seg(0, 34, 300, 'var(--soft2)', 'var(--soft)', tex(String.raw`q^C_{t,i}`)) + seg(306, 34, 150, NEW, 'var(--gs)', tex(String.raw`q^R_{t,i}`), 'g')
      + seg(0, 96, 300, 'var(--soft2)', 'var(--soft)', tex(String.raw`k^C_{j,i}`)) + seg(306, 96, 150, NEW, 'var(--gs)', tex(String.raw`k^R_j`), 'g')
      + T(380, 168, 'RoPE · shared by heads', { z: 16, c: 'g', b: 700 }))
    + Gs(3, T(0, 250, 'stored per token (one layer)', { a: 'start', z: 18, b: 800 })
      + seg(0, 266, 360, 'var(--soft2)', 'var(--soft)', [tex(String.raw`c_j`), ' 512']) + seg(366, 266, 90, NEW, 'var(--gs)', '64')
      + ML(410, 344, tex(String.raw`k^R_j`), { z: 17, c: 'g' }) + ML(228, 390, '= 576 elements', { z: 22, b: 800, c: 'g' })));
  drv({ part: 'p3', sub: 'MLA: derivation ③ RoPE', short: 'MLA derivation 3', steps: 3,
    title: 'RoPE rotation blocks the absorption,\nso MLA **splits off a positional part** and stores it too',
    head: 'Why does RoPE on keys break absorption?',
    rows: [[tex(String.raw`(R_t q_{t,i})^\top R_j W^{UK}_i c_j = \class{dl_1_d-h}{q_{t,i}^\top} \underbrace{\class{dl_d-h_d-h}{\class{am}{R_{j-t}}}}_{\mathclap{\text{a different rotation per token pair}}} \class{dl_d-h_d-c}{W^{UK}_i}\, \class{dl_d-c_1}{c_j} \;\Rightarrow\; \text{no fixed matrix can absorb it}`), 0, 172],
      [tex(String.raw`q_{t,i} = [\,q^C_{t,i};\ \class{g}{q^R_{t,i}}\,],\quad k_{j,i} = [\,k^C_{j,i};\ \class{g}{k^R_j}\,],\quad \class{g}{k^R_j = \mathrm{RoPE}(\class{dl_d-h~R_d}{W^{KR}} \class{dl_d_1}{h_j})}`), 1, 110],
      [tex(String.raw`q_{t,i}^\top k_{j,i} = \underbrace{\class{dl_1_d-c}{\tilde q_{t,i}^\top} \class{dl_d-c_1}{c_j}}_{\text{absorption intact}} + \underbrace{\class{dl_1_d-h~R}{q^{R\top}_{t,i}}\, \class{dl_d-h~R_1}{k^R_j}}_{\text{RoPE only here}}`), 2, 150],
      [tex(String.raw`\text{stored} = d_c + d_h^R = 512 + 64 = \boxed{576}`), 3, 70]],
    z: 26, top: 90, fig, cues: [],
    foot: foot(paper('DeepSeek-V2', 2024, '2405.04434') + '. ' + tex(String.raw`R_t`) + ': RoPE rotation matrix at position ' + tex(String.raw`t`) + ', ' + tex(String.raw`R_t^\top R_j = R_{j-t}`) + '. ' + tex(String.raw`d_h^R = 64`) + '.') });
}
{
  /* 칸 너비는 원소 수에 비례: 토큰당 · layer당 32,768 원소 = 760px */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const am = (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" style="fill:' + SUB + ';fill-opacity:.3;stroke:' + SUB + ';stroke-width:1.5"/>';
  const heads = (x0) => Array.from({ length: 16 }, (_, i) => am(x0 + i * 23.75, 60, 21.75, 56)).join('');
  const B1 = lt(30, 'cache left by one token in one layer') + heads(24) + heads(404)
    + T(214, 146, 'K: 128 heads × 128', { z: 18, b: 700, c: 'amber' }) + T(594, 146, 'V: 128 heads × 128', { z: 18, b: 700, c: 'amber' })
    + lt(210, '2 · 128 · 128 = 32,768 elements', 'amber', 21) + lt(246, 'every decode step rereads K and V of all heads') + lt(330, 'Table 9 Large MoE: KV 860.2K elements', 'ink', 21);
  const A1 = lt(30, 'cache left by one token in one layer') + kc(24, 60, 760, 56, 'x') + kc(24, 60, 12, 56, 'a') + kc(38, 60, 3, 56, 'a')
    + ML(56, 96, ['only ', tex(String.raw`c_j`), ' 512 + ', tex(String.raw`k^R_j`), ' 64 stored, dashed area empty'], { a: 'start', z: 19, c: 'g' })
    + lt(146, 'still 128 heads')
    + lt(210, '512 + 64 = 576 elements', 'g', 21) + ML(24, 246, [tex(String.raw`W^{UK}`), ' absorbed into the query, ', tex(String.raw`W^{UV}`), ' into the output'], { a: 'start', z: 18, c: 'mute' })
    + lt(330, 'Table 9 Large MoE: KV 34.6K elements (4%)', 'ink', 21);
  principle({ part: 'p3', sub: 'MLA: storage and absorption', short: 'MLA figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Keep all 128 heads and store only a latent:\n**per-token cache drops from 32,768 to 576**', metric: 'MMLU (higher is better)',
    B: { h: 'MHA: K and V stored per head', fig: B1, v: 57.5, t: '57.5' }, A: { h: 'MLA: only latent and RoPE key', fig: A1, v: 59.0, t: '59.0' },
    keep: 'The rest of the MoE, its size (250B) and training tokens (420B) stay the same; only attention changes from MHA to MLA',
    foot: foot(paper('DeepSeek-V2', 2024, '2405.04434') + ', Table 9 (App. D.2). Figure: one layer at DeepSeek-V2 settings (' + tex(String.raw`n_h = d_h = 128`) + '), cell width proportional to element count (one K cell = 8 heads). Bars: Large MoE from the same table. Bars start at 0.') });
}
{
  const ROWS = [['MHA', 32768, 'var(--soft2)', 'ink'], ['GQA-8', 2048, 'var(--soft2)', 'ink'], ['MLA', 576, NEW, 'g'], ['MQA', 256, SUB, 'ink']];
  const g = ROWS.map((r, i) => { const w = Math.max(r[1] / 32768 * 1000, 4), y = 20 + i * 76;
    return T(0, y + 34, r[0], { a: 'start', z: 21, b: 800, c: r[3] }) + '<rect x="130" y="' + y + '" width="' + w.toFixed(1) + '" height="50" rx="6" style="fill:' + r[2] + '"/>'
      + T(w > 600 ? 110 + w : 146 + w, y + 34, r[1].toLocaleString('en-US') + ' elements', { a: w > 600 ? 'end' : 'start', z: 20, b: 700, c: r[3] }); }).join('');
  slides.push({ part: 'p3', sub: 'MLA', title: 'MLA’s per-token cache is 1/57 of MHA’s,\n**the same size as GQA with 2.25 groups**', short: 'MLA',
    cues: [],
    foot: foot(paper('DeepSeek-V2', 2024, '2405.04434') + ', Table 9. Computed at the same ' + tex(String.raw`n_h = d_h = 128`) + ': MHA ' + tex(String.raw`2 \cdot 128 \cdot 128`) + ', GQA-8 ' + tex(String.raw`2 \cdot 8 \cdot 128`) + ', MQA ' + tex(String.raw`2 \cdot 128`) + '. ' + tex(String.raw`32{,}768 / 576 = 56.9`) + ', ' + tex(String.raw`576 = 2 \cdot 2.25 \cdot 128`) + '.'),
    body: eqCard(352, [['GQA', tex(String.raw`\text{KV per token} = 2 \cdot G \cdot d_h \cdot L \cdot b`)], ['MLA', tex(String.raw`\text{KV per token} = \class{g}{(d_c + d_h^R)} \cdot L \cdot b`)]], .2, 1180)
      + cardS({ x: 120, y: 540, w: 1180, h: 400, d: .35, cls: 'gl', head: 'Elements stored per token per layer in the DeepSeek-V2 setting?' }, svs(40, 90, 1300, 320, .82, g))
      + NE('Controlled comparison (only attention MHA ↔ MLA, two MoE scales): Small 16B · 1.33T tokens goes from KV 110.6K → 15.6K elements with MMLU 48.7 → 50.0; Large 250B · 420B tokens goes 860.2K → 34.6K with MMLU 57.5 → 59.0',
        'No diagnosis of which head, layer or task loses from the low-rank latent. Only the entry-size axis shrinks, so every layer still stores 576 elements for every token') });
}
{
  const strip = (y, lab, rot, c) => T(0, y + 30, lab, { a: 'start', z: 19, b: 800 }) + B(60, y, 300, 44, 'var(--soft2)', 'var(--soft)', 4) + T(210, y + 29, '384', { z: 17, c: 'mute' })
    + B(366, y, 100, 44, c, rot ? 'var(--gs)' : 'var(--soft)', 4) + T(416, y + 29, '128', { z: 17, c: rot ? 'g' : 'amber' });
  const fig = sv(1170, 96, 470, 470,
    Gs(1, strip(0, 'K', 1, NEW) + strip(60, 'V', 0, SUB) + T(416, 130, 'rotated', { z: 16, c: 'g', b: 700 }) + T(210, 130, 'unrotated part: K and V are equal', { z: 16, c: 'mute' }))
    + Gs(3, T(0, 220, 'stored row (one KV head)', { a: 'start', z: 18, b: 800 })
      + B(0, 240, 290, 44, 'var(--soft2)', 'var(--soft)', 4) + T(145, 269, '384 shared', { z: 17 }) + B(296, 240, 80, 44, NEW, 'var(--gs)', 4) + T(336, 269, '128', { z: 17, c: 'g' })
      + B(382, 240, 80, 44, SUB, 'var(--soft)', 4) + T(422, 269, '128', { z: 17, c: 'amber' }) + T(231, 330, '640 / 1,024 elements', { z: 22, b: 800, c: 'g' })));
  drv({ part: 'p3', sub: 'Gemma 4 K = V: derivation', short: 'K=V derivation', steps: 3,
    title: 'To cut long-context KV memory, global layers\n**use the key as the value**',
    head: 'If K and V are equal, what is stored only once?',
    nar: [['p', 'Report §1: KV cache memory explodes as context grows. The report gives no numbers for this bottleneck'],
      ['i', 'The report gives no reason and cites Kayyam et al. 2026, whose abstract says keys and values occupy similar spaces and attention is low-rank, so with a separate Q, K = V keeps quality (KV 50%↓, PPL +3.1%)']],
    rows: [[tex(String.raw`k_j = W^K h_j,\qquad v_j = \class{am}{W^V} h_j \qquad (\text{global layer})`), 0, 72],
      [tex(String.raw`\class{g}{v_j = k_j}\qquad (\text{report: “values = keys”, except E2B · E4B})`), 1, 72],
      [tex(String.raw`p = 0.25:\quad d_h = 512 = \underbrace{128}_{\text{rotated}} + \underbrace{384}_{\text{unrotated}}`), 2, 100],
      [tex(String.raw`\text{stored row} = \underbrace{384}_{\text{shared K·V}} + \underbrace{128}_{k\ \text{rotated}} + \underbrace{128}_{v} = \boxed{640}\ \ \text{vs}\ \ \underbrace{1024}_{2 d_h}`), 3, 110]],
    z: 25, top: 88, fig, fk: .85, cues: [],
    foot: foot(paper('Gemma 4 Technical Report', 2026, '2607.02770') + ', §1 · §2. The 1,024- and 640-value row sizes and ' + tex(String.raw`d_h = 512`) + ' come from Storing the Gemma 4 K=V Cache Once, 2026, arXiv:2611.23035 (original not checked). The ' + tex(String.raw`384 + 128 + 128`) + ' split is back-computed from that row size. Kayyam et al. 2026, Do Transformers Need Three Projections?, arXiv:2606.04032, abstract (300M, 10B tokens).') });
}
{
  /* 5:1 local:global 배치에서 global layer만 cache 모양이 바뀐다 */
  const PAT = [0, 0, 0, 0, 0, 1];
  let st = PAT.map((gl, i) => { const y = i * 48; return B(0, y, 150, 38, gl ? NEW : 'var(--soft2)', gl ? 'var(--gs)' : 'var(--soft)', 5) + T(75, y + 26, gl ? 'global' : 'local', { z: 18, b: gl ? 800 : 500, c: gl ? 'g' : 'mute' })
    + (gl ? B(170, y + 4, 120, 30, NEW, 'var(--gs)', 4) + T(300, y + 26, 'all N tokens · only this changes', { a: 'start', z: 17, b: 700, c: 'g' }) : B(170, y + 4, 60, 30, 'var(--soft2)', 'var(--soft)', 4) + T(240, y + 26, 'window size', { a: 'start', z: 17, c: 'mute' })); }).join('') + T(0, 6 * 48 + 30, '× this 6-layer block repeats', { a: 'start', z: 18, b: 700, c: 'mute' });
  const before = B(0, 0, 200, 70, 'var(--soft2)', 'var(--soft)', 6) + T(100, 44, 'K', { z: 22, b: 800 }) + B(210, 0, 200, 70, 'var(--soft2)', 'var(--soft)', 6) + T(310, 44, 'V', { z: 22, b: 800 }) + T(205, 110, '1,024 / KV head · token', { z: 18, c: 'mute' });
  const after = B(0, 0, 256, 70, NEW, 'var(--gs)', 6) + T(128, 44, 'one K = V row', { z: 22, b: 800, c: 'g' }) + T(128, 110, '640 / KV head · token', { z: 18, b: 700, c: 'g' });
  slides.push({ part: 'p3', sub: 'Gemma 4 K = V', title: 'K = V applies only to global layers;\n**the report’s 37.5% is a combined figure**', short: 'Gemma 4 K=V',
    cues: [cue('Scope', 'E2B · E4B use KV sharing across layers instead of K = V')],
    foot: foot(paper('Gemma 4 Technical Report', 2026, '2607.02770') + ', Table 9 · Table 3. local:global = 5:1. Row sizes from arXiv:2611.23035 (original not checked), ' + tex(String.raw`1.25 = 640/512`) + '. §1 attributes "up to 37.5%" to a combination of techniques including KV sharing and K=V.'),
    body: eqCard(352, [['MLA', tex(String.raw`\text{KV per token} = (d_c + d_h^R) \cdot L \cdot b`)], ['Gemma 4 global', tex(String.raw`\text{KV per token} = \class{g}{1.25} \cdot h_{kv} \cdot d_h \cdot L_{\text{global}} \cdot b\quad (2 \to 1.25)`)]], .2, 1180)
      + cardS({ x: 120, y: 540, w: 480, h: 400, d: .35, head: 'Which layers’ cache changes?' }, svs(20, 92, 560, 330, .8, st))
      + cardS({ x: 620, y: 540, w: 680, h: 400, d: .5, cls: 'gl', head: 'The cache row of one global layer?' },
        svs(40, 120, 880, 140, .68, before + '<g transform="translate(434,10)">' + AR(0, 26, 84, 26, NEW) + '</g><g transform="translate(530,0)">' + after + '</g>')
        + inner(40, 270, 600, 20, 'Models: 12B · 26B-A4B · 31B', 'b5 m'))
      + NE('No controlled comparison (no experiment isolates K=V for quality or memory). Headline: 31B scores RULER 128K 96.4 (Gemma 3 27B: 66.0) and LOFT 128K 79.5 (8.6) without thinking. The added 32K int8 KV is +1.10 GB on 31B',
        'The report states no limits. A follow-up (arXiv:2611.23035, original not checked) reports that public serving engines still store K and V separately in these layers, so the saving is not realized') });
}

/* ---------- PART 4 layer 축 ---------- */
mapSlide(MAPCFG, 'p4', 4, 'The layer-axis branch stops stacking K · V per layer\nand **shares another layer’s KV**', 'Layer map');
{
  const lay = (y, l, prod) => B(0, y, 140, 50, prod ? BLUE : 'var(--soft2)', prod ? 'var(--bs)' : 'var(--soft)', 6) + T(70, y + 32, 'layer ' + l, { z: 18, b: 700 })
    + (prod ? B(200, y + 4, 130, 42, BLUE, 'var(--bs)', 6) + ML(265, y + 32, tex(String.raw`K, V`), { z: 18, c: 'blue' }) + AR(142, y + 25, 196, y + 25, BLUE, 2) : '');
  const fig = sv(1170, 96, 470, 460,
    Gs(0, [4, 3, 2, 1].map((l, i) => lay(i * 80, l, 1)).join(''))
    + Gs(1, '<rect x="190" y="-6" width="160" height="62" style="fill:var(--bg);opacity:.78"/><rect x="190" y="154" width="160" height="62" style="fill:var(--bg);opacity:.78"/>'
      + AR(142, 25, 260, 82, NEW, 2.5) + AR(142, 185, 260, 242, NEW, 2.5)
      + T(0, 350, 'upper layer reads the lower layer’s K, V', { a: 'start', z: 16, c: 'g', b: 700 })
      + T(0, 380, 'stored copies 4 → 2 (c = 2)', { a: 'start', z: 18, b: 800, c: 'g' })));
  drv({ part: 'p4', sub: 'CLA: derivation', short: 'CLA derivation', steps: 3,
    title: 'MQA cannot shrink the head axis further,\nso in CLA **' + tex(String.raw`c`) + ' adjacent layers share one K/V**',
    head: 'Apart from heads, what is shared along the layer axis?',
    nar: [['p', 'MQA already cut the head axis to 1, and lowering the head dimension to cut further raises perplexity (1B: H128-MQA 13.54 → H64 13.81 → H32 14.37)'],
      ['i', 'Adjacent layers change gradually along the residual stream, so one layer’s K/V still serves the next layer’s queries; per-layer query and FFN keep the computation distinct (location in the paper unverified)']],
    rows: [[tex(String.raw`\text{KV per token} = \sum_{l=1}^{L} \underbrace{2\, h_{kv} d_h}_{\mathclap{\text{per-layer } K^{(l)}, V^{(l)}}} \cdot b`), 0, 104],
      [tex(String.raw`\text{layer } l:\ \mathrm{Attn}\big(q^{(l)}_t,\, K^{(\class{g}{p(l)})},\, V^{(\class{g}{p(l)})}\big),\quad p(l) = c \Big\lfloor \frac{l-1}{c} \Big\rfloor + 1`), 1, 80],
      [tex(String.raw`\text{KV per token} = \class{g}{\Big\lceil \frac{L}{c} \Big\rceil} \cdot 2\, h_{kv} d_h \cdot b`), 2, 80],
      [tex(String.raw`\text{MQA-CLA2}:\ 2 \cdot 1 \cdot d_h \cdot \frac{L}{2} \cdot b = \frac{1}{2}\, \text{MQA}`), 3, 80]],
    z: 25, top: 88, fig, fk: .76, cues: [],
    foot: foot(paper('Reducing Transformer Key-Value Cache Size with Cross-Layer Attention', 2024, '2405.12981') + '. ' + tex(String.raw`p(l)`) + ': the producer layer that layer ' + tex(String.raw`l`) + ' reads; each layer has its own query.') });
}
{
  /* layer 4개로 줄인 개념도. 칸 너비는 head 차원에 비례(64 = 120px) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const am = (x, y, w, h, s) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" style="fill:' + SUB + ';fill-opacity:.3;stroke:' + SUB + ';stroke-width:2"/>' + T(x + w / 2, y + h / 2 + 6, s, { z: 17, b: 700 });
  const lay = (i) => { const y = 30 + (3 - i) * 66; return B(24, y, 120, 50, 'var(--soft2)', 'var(--soft)', 6) + T(84, y + 32, 'layer ' + (i + 1), { z: 17, b: 700 }); };
  const B2 = [0, 1, 2, 3].map((i) => lay(i) + am(180, 30 + (3 - i) * 66, 120, 50, 'K, V · 64')).join('')
    + T(480, 148, 'stored: 4 layers × 64', { a: 'start', z: 20, b: 800 }) + T(480, 180, '1B model: 5,120 B / token', { a: 'start', z: 17, b: 600, c: 'mute' })
    + lt(340, 'head dim cut 128 → 64 to halve the cache', 'amber', 20);
  const A2 = [0, 1, 2, 3].map((i) => { const y = 30 + (3 - i) * 66;
    return lay(i) + (i % 2 ? kc(180, y, 240, 50, 'x') + T(300, y + 31, 'reads the layer below', { z: 16, b: 600, c: 'mute' }) + L(420, y + 91, 444, y + 91, 'stroke:var(--g);stroke-width:2.5') + L(444, y + 91, 444, y + 25, 'stroke:var(--g);stroke-width:2.5') + AR(444, y + 25, 424, y + 25, NEW, 2.5)
      : kc(180, y, 240, 50, 'a', 'K, V · 128')); }).join('')
    + T(480, 148, 'stored: 2 layers × 128', { a: 'start', z: 20, b: 800 }) + T(480, 180, '1B model: 5,120 B / token', { a: 'start', z: 17, b: 600, c: 'mute' })
    + lt(340, 'keep head dim 128, halve the layers holding KV', 'g', 20);
  principle({ part: 'p4', sub: 'CLA: equal cache budget', short: 'CLA figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'At 5,120 B/token, two layers sharing one K/V set\n**beats halving the head dimension**', metric: '1B perplexity (lower is better)',
    B: { h: 'H64-MQA: one set per layer, head dim 64', fig: B2, v: 13.81, t: '13.81' }, A: { h: 'CLA2: one set per 2 layers, head dim 128', fig: A2, v: 13.60, t: '13.60' },
    keep: 'Per-token cache of 5,120 B, the 1B model and SlimPajama 30B-token training stay the same; layers holding KV are halved instead of the head dim',
    foot: foot(paper('Cross-Layer Attention', 2024, '2405.12981') + ', Table 1. Conceptual: reduced to 4 layers, cell width proportional to head dim. Bars: 1B model from the same table. Bars start at 0. After learning-rate tuning (Table 3): H64-MQA 12.74, CLA2 12.43.') });
}
{
  const R = [['1B model', 'B / token', 'PPL'], ['H128-MQA', '10,240', '13.54'], ['H64-MQA', '5,120', '13.81'], ['H128-MQA-CLA2', '5,120', '13.60']];
  const stack = (cla) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const y = (7 - i) * 40, prod = !cla || i % 2 === 0;
    return B(0, y, 120, 32, 'var(--soft2)', 'var(--soft)', 6) + T(60, y + 22, 'layer ' + (i + 1), { z: 16, b: 600 })
      + (prod ? B(150, y + 2, 70, 28, cla ? BLUE : 'var(--soft2)', cla ? 'var(--bs)' : 'var(--soft)', 5) + T(185, y + 22, 'KV', { z: 15, b: 700, c: cla ? 'blue' : 'ink' }) + L(122, y + 16, 148, y + 16, 'stroke:var(--mute);stroke-width:2')
        : '<path d="M122 ' + (y + 16) + ' C 136 ' + (y + 16) + ' 136 ' + (y + 56) + ' 148 ' + (y + 56) + '" style="fill:none;stroke:var(--g);stroke-width:2.5"/>'); }).join('');
  slides.push({ part: 'p4', sub: 'CLA', title: 'At equal cache, MQA with a smaller head\ndim has **higher perplexity than CLA2**', short: 'CLA',
    cues: [],
    foot: foot(paper('Cross-Layer Attention', 2024, '2405.12981') + ', Table 1 · Table 3. 1B model, SlimPajama 30B tokens. H128: head dimension 128.'),
    body: eqCard(352, [['MQA', tex(String.raw`\text{KV per token} = 2 \cdot 1 \cdot d_h \cdot L \cdot b`)], ['MQA-CLA2', tex(String.raw`\text{KV per token} = 2 \cdot 1 \cdot d_h \cdot \class{g}{L/2} \cdot b`)]], .2, 1180)
      + cardS({ x: 120, y: 540, w: 330, h: 400, d: .3, head: 'KV per layer' }, svs(50, 80, 260, 320, .95, stack(0)))
      + cardS({ x: 465, y: 540, w: 330, h: 400, d: .4, cls: 'gl', head: 'CLA2: 2 layers, 1 KV' }, svs(50, 80, 260, 320, .95, stack(1)))
      + table(810, 540, [210, 135, 105], R, 94, 20, (i, j) => i === 3 && j === 2, .5)
      + NE('Controlled comparison (1B, SlimPajama 30B tokens, same 5,120 B/token): H128-MQA-CLA2 13.60 vs H64-MQA 13.81. With learning rates tuned per model it is still 12.43 vs 12.74, 0.04 from H128-MQA (12.39) with twice the cache',
        'Only storage shrinks; each layer rereads the same KV, so decode reads stay the same. No serving measurements, tested only up to 3B and length 2048, and CLA3 · CLA4 are worse than CLA2') });
}
{
  const fig = sv(1170, 96, 470, 460,
    Gs(1, [0, 1].map((i) => B(0, 340 - i * 56, 180, 44, 'var(--soft2)', 'var(--soft)', 6) + T(90, 368 - i * 56, 'self ' + (i + 1), { z: 16, b: 700 }) + B(200, 346 - i * 56, 70, 32, SUB, 'none', 5) + ML(235, 368 - i * 56, tex(String.raw`W`), { z: 16, c: 'amber' })).join('')
      + T(285, 368, 'window W', { a: 'start', z: 16, c: 'amber' }))
    + Gs(2, B(0, 210, 180, 50, NEW, 'var(--gs)', 6) + ML(90, 242, tex(String.raw`\hat K, \hat V`), { z: 19 }) + T(206, 256, 'N tokens · one copy', { a: 'start', z: 16, c: 'g', b: 700 })
      + [0, 1].map((i) => B(0, 140 - i * 56, 180, 44, BLUE, 'var(--bs)', 6) + T(90, 168 - i * 56, 'cross ' + (i + 1), { z: 16, b: 700 }) + AR(196, 162 - i * 56, 184, 162 - i * 56, BLUE, 2)).join('') + L(182, 235, 196, 235, 'stroke:var(--blue);stroke-width:2') + L(196, 235, 196, 106, 'stroke:var(--blue);stroke-width:2')
      + T(210, 140, 'all read the same copy', { a: 'start', z: 16, c: 'blue', b: 700 })));
  drv({ part: 'p4', sub: 'YOCO: derivation', short: 'YOCO derivation', steps: 3,
    title: 'To cut the per-layer KV that piles up at long context,\n**the upper half of the layers reads one shared KV**',
    head: 'How do N KV entries per layer become one copy?',
    nar: [['p', 'As served tokens grow, the KV cache fills GPU memory. At 65B · GQA · 8-bit KV, 512K tokens take about 86 GB, more than one H100, and even 7B on four H100s needs 380 s to prefill 1M'],
      ['i', 'If the lower half builds one global KV with fixed-size caches (SWA · gated retention), the whole upper half reuses it, and prefill can stop before the upper half']],
    rows: [[tex(String.raw`M_{\text{Transformer}} = 2\, h_{kv} d_h b \cdot \class{am}{N \cdot L}`), 0, 72],
      [tex(String.raw`\text{self } (L_s = L/2 \text{ layers}):\ \text{SWA·gated retention} \;\Rightarrow\; 2\, h_{kv} d_h b \cdot L_s \min(N, W)`), 1, 80],
      [tex(String.raw`\text{cross}:\ \hat K = \mathrm{LN}(X^{L/2})\, W_K\ \text{one shared copy} \;\Rightarrow\; 2\, h_{kv} d_h b \cdot N`), 2, 80],
      [tex(String.raw`M_{\text{YOCO}} = 2\, h_{kv} d_h b\, \big(\class{g}{N + L_s \min(N, W)}\big) \;\approx\; \frac{M_{\text{Transformer}}}{L}\ \ (N \gg L_s W)`), 3, 100]],
    z: 24, top: 88, fig, fk: .78, cues: [],
    foot: foot(paper('You Only Cache Once: Decoder-Decoder Architectures for Language Models', 2024, '2405.05254') + '. The paper’s ' + tex(String.raw`O(LND) \to O((N + L)D)`) + ' expanded into this deck’s factors. ' + tex(String.raw`W`) + ': SWA window size.') });
}
{
  /* 두 단 구조. 단계 0: 구조, 1: prefill은 self-decoder만 통과, 2: 생성 토큰은 두 단을 모두 통과 */
  const self = [0, 1, 2].map((i) => B(80, 330 - i * 54, 300, 42, 'var(--soft2)', 'var(--soft)', 6) + T(230, 357 - i * 54, 'self-decoder ' + (i + 1), { z: 17, b: 700 })).join('');
  const cross = [0, 1, 2].map((i) => B(80, 130 - i * 54, 300, 42, BLUE, 'var(--bs)', 6) + T(230, 157 - i * 54, 'cross-decoder ' + (i + 1), { z: 17, b: 700, c: 'blue' })).join('');
  const kv = B(460, 150, 220, 60, NEW, 'var(--gs)', 8) + ML(570, 188, [tex(String.raw`\hat K, \hat V`), ' (one copy)'], { z: 19 }) + AR(382, 200, 456, 186, NEW, 2.5)
    + [0, 1, 2].map((i) => AR(458, 166, 384, 151 - i * 54, BLUE, 1.5)).join('');
  const g = Gs(0, self + cross + kv + T(80, 406, 'lower-half cache: window W (fixed size)', { a: 'start', z: 17, c: 'mute' }))
    + Gs(1, AR(30, 380, 30, 202, SUB, 4) + T(80, 440, 'orange: in prefill the whole prompt passes only the lower half', { a: 'start', z: 18, b: 800, c: 'amber' }) + T(400, 60, 'skipped', { a: 'start', z: 18, b: 800, c: 'amber' })
      + '<rect x="72" y="14" width="316" height="174" rx="8" style="fill:none;stroke:var(--amber);stroke-width:2.5;stroke-dasharray:8 6"/>')
    + Gs(2, AR(56, 380, 56, 16, NEW, 4) + T(80, 472, 'green: generated tokens pass both halves', { a: 'start', z: 18, b: 800, c: 'g' }));
  slides.push({ part: 'p4', sub: 'YOCO', title: 'Prefill ends in the lower half,\n**making it 71.8× faster at 1M context**', short: 'YOCO', steps: 2,
    cues: [cue('Example size', 'With ' + tex(String.raw`N = 128\text{K},\ L = 32`) + ', ' + tex(String.raw`L_s = 16,\ W = 4096`) + ', KV memory shrinks about 21×')],
    foot: foot(paper('You Only Cache Once', 2024, '2405.05254') + ' v2, §1, §4.2 Figure 4, §4.3 Table 4, App. G.1 Table 8, §4.4 Figure 7 · 8 · 9. prefill ' + tex(String.raw`O(LN^2D) \to O(LND)`) + '. The 21× in the notes ' + tex(String.raw`= 131{,}072 \cdot 32 / (131{,}072 + 16 \cdot 4096) = 21.3`) + ' (example configuration).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'Which half do prefill and generated tokens each pass?' }, sv(130, 80, 920, 490, g))
      + NE('Controlled comparison (same data and settings, 160M–13B, 10B tokens): YOCO_gRet has lower validation loss than the Transformer (160M PPL 3.564 vs 3.530). At 3B on H100-80GB, vs a GQA · Flash-Decoding Transformer, 1M-context memory is 9.4× smaller and prefill 71.8× faster',
        'No limitations section. All upper-half layers read the same single KV, and it is weak with many needles (0.56 on 128K 8-needle)') });
}

/* ---------- PART 5 시퀀스 축과 index 공유 ---------- */
mapSlide(MAPCFG, 'p5', 5, 'The sequence branch **merges tokens** before the cache;\nIndexCache **reuses the indexer · top-k**', 'Sequence map');
{
  const band = (y, n, w, c, f) => { let s = ''; const cw = w / n; for (let i = 0; i < n; i++) s += '<rect x="' + (i * cw).toFixed(1) + '" y="' + y + '" width="' + Math.max(cw - 1.5, .8).toFixed(1) + '" height="34" style="fill:' + f + ';stroke:' + c + ';stroke-width:' + (cw > 8 ? 1.5 : 0) + '"/>'; return s; };
  const fig = sv(1170, 100, 470, 460,
    Gs(0, T(0, 18, '64 tokens → 64 entries', { a: 'start', z: 17, b: 700 }) + band(30, 64, 460, 'var(--soft2)', 'var(--soft2)'))
    + Gs(1, T(0, 120, 'HCA (figure: ' + 'm′ = 16)', { a: 'start', z: 17, b: 700, c: 'g' }) + band(132, 4, 460, NEW, 'var(--gs)'))
    + Gs(2, T(0, 222, 'CSA (m = 4)', { a: 'start', z: 17, b: 700, c: 'g' }) + band(234, 16, 460, NEW, 'var(--gs)'))
    + Gs(3, T(0, 324, 'SWA branch (recent window)', { a: 'start', z: 17, b: 700, c: 'amber' }) + '<rect x="400" y="336" width="60" height="34" style="fill:none;stroke:var(--amber);stroke-width:2.5"/>'));
  drv({ part: 'p5', sub: 'CSA/HCA: derivation', short: 'CSA/HCA derivation', steps: 3,
    title: 'At 1M context an entry per token is unaffordable,\nso V4 **packs ' + tex(String.raw`m`) + ' tokens into one entry**',
    head: 'How to cut the number of entries on the sequence axis?',
    nar: [['p', 'In reasoning and long-horizon agents, attention’s ' + tex(String.raw`O(n^2)`) + ' cost blocks practical 1M context and test-time scaling. V3.2 (DSA) still stores one KV entry per token (48,068 B of global KV per token)'],
      ['i', tex(String.raw`m`) + ' tokens’ KV, packed into one entry by a learned weighted sum, shortens the KV to ' + tex(String.raw`1/m`) + ', and layers alternate so that CSA + SWA handle local information and heavily compressed HCA handles the global summary']],
    rows: [[tex(String.raw`\text{KV entries in one layer} = \class{am}{N}\quad (\text{one per token})`), 0, 72],
      [tex(String.raw`\text{HCA}:\ C^{\text{Comp}}_i = \sum_{j=m'i}^{m'(i+1)-1} S_j \odot C_j,\ \ S = \mathrm{Softmax}_{\text{row}}(Z + B) \;\Rightarrow\; \class{g}{N/m'}`), 1, 96],
      [tex(String.raw`\text{CSA}:\ 2m \text{ tokens packed with overlap, stride } m \;\Rightarrow\; \class{g}{N/m},\ \text{then top-}k`), 2, 72],
      [tex(String.raw`\text{KV}_{\text{CSA}} = \underbrace{c\, N/m}_{\text{main}} + \underbrace{c^I N/m}_{\text{indexer}} + \underbrace{d\, n_{\text{win}}}_{\text{SWA}}`), 3, 100]],
    z: 24, top: 88, fig, fk: .76, cues: [],
    foot: foot(paper('DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence', 2026, '2606.19348') + '. ' + tex(String.raw`m = 4,\ m' = 128,\ n_{\text{win}} = 128`) + '. ' + tex(String.raw`Z, B`) + ': compression weights and positional bias. The figure uses toy sizes. V3.2’s 48,068 B is from the DeepSeek-V4.1-Flash report, Figure 1(b).') });
}
{
  const R = [['1M-context KV cache', 'ratio'], ['V4-Pro / V3.2', '10%'], ['V4-Flash / V3.2', '7% (unverified)'], ['V4 / BF16 GQA-8', 'about 2%']];
  const P = ['SWA', 'SWA', 'CSA', 'HCA', 'CSA', 'HCA', 'CSA', 'HCA'];
  const lay = P.map((p, i) => { const y = (7 - i) * 40, c = p === 'CSA' ? NEW : p === 'HCA' ? 'var(--ink)' : 'var(--soft2)';
    return B(0, y, 150, 34, c, p === 'CSA' ? 'var(--gs)' : 'var(--soft)', 6) + T(75, y + 24, p, { z: 18, b: 700 })
      + T(170, y + 24, p === 'CSA' ? 'N/4 entries + top-k' : p === 'HCA' ? 'N/128 entries, all read' : 'window 128', { a: 'start', z: 18, c: 'mute' }); }).join('');
  slides.push({ part: 'p5', sub: 'CSA/HCA', title: 'Alternating CSA and HCA layers\n**cut 1M-context KV to 10% of V3.2**', short: 'CSA/HCA',
    cues: [],
    foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + '. KV ratio from the report’s Figure 1 caption (Pro). Flash 7% is from the survey file. MRCR: Figure 9. The first two layers use only SWA (Flash) or HCA (Pro); above them CSA and HCA alternate up to layer 43 (Flash) · 61 (Pro). The figure shows Flash.'),
    body: eqCard(352, [['GQA', tex(String.raw`\text{total KV} = 2 \cdot G \cdot d_h \cdot L \cdot b \times N`)], ['CSA / HCA', tex(String.raw`\text{total KV} \approx c \cdot b \cdot L \times \class{g}{N/m}\ \ (m = 4\ \text{or}\ 128)`)]], .2, 1180)
      + cardS({ x: 120, y: 540, w: 690, h: 400, d: .3, cls: 'gl', head: 'What does each layer store?' }, svs(40, 84, 800, 330, .78, lay))
      + table(830, 540, [300, 130], R, 94, 20, (i, j) => j === 1 && i === 1, .45)
      + NE('No controlled comparison (no CSA + HCA vs either alone, none vs MLA). Headline (1M context): vs V3.2, single-token FLOPs 27% and KV cache 10% (Pro); about 2% of BF16 GQA-8',
        'MRCR 8-needle falls to 0.66 at 512K and 0.59 at 1M (Pro-Max). Compressed entries are stored separately per layer, so at long context the global branch dominates runtime KV (as the V4.1-Flash report reads it)') });
}
{
  const SEL = [[1, 4, 6, 10], [1, 4, 6, 9], [1, 4, 7, 9], [1, 4, 7, 9]];
  const grid = (y0, rows, lab, own) => rows.map((r, l) => { let s = T(0, y0 + l * 34 + 22, lab(l), { a: 'start', z: 16, b: 700, c: 'mute' });
    for (let t = 0; t < 12; t++) { const on = r.indexOf(t) >= 0, miss = own && on && SEL[l].indexOf(t) < 0;
      s += '<rect x="' + (70 + t * 30) + '" y="' + (y0 + l * 34) + '" width="26" height="28" rx="3" style="fill:' + (on ? (miss ? 'var(--amber)' : NEW) : 'var(--soft)') + ';stroke:var(--soft2);stroke-width:1"/>'; }
    return s; }).join('');
  const fig = sv(1170, 92, 470, 470,
    Gs(0, T(0, 16, 'top-4 picked by each layer (12 tokens)', { a: 'start', z: 17, b: 700 }) + grid(30, SEL, (l) => 'L' + (l + 1)))
    + Gs(2, T(0, 210, 'S layers reuse the pick of the preceding F layer (L1)', { a: 'start', z: 17, b: 700, c: 'g' }) + grid(224, [SEL[0], SEL[0], SEL[0], SEL[0]], (l) => (l ? 'S' : 'F') + ' L' + (l + 1), 1)
      + T(0, 400, 'amber: tokens that layer would not pick itself', { a: 'start', z: 15, c: 'amber' })));
  drv({ part: 'p5', sub: 'IndexCache: derivation', short: 'IndexCache derivation', steps: 3,
    title: 'The per-layer indexer ate up prefill time,\nso IndexCache **lets adjacent layers reuse top-k**',
    head: 'Which computation repeats in every layer of DSA?',
    nar: [['p', 'DSA’s indexer is ' + tex(String.raw`O(L^2)`) + ' and runs separately in every layer, so ' + tex(String.raw`N`) + ' layers cost ' + tex(String.raw`O(NL^2)`) + '. In a 30B DSA profile, the indexer’s share of prefill rises sharply with context (the paper gives no share numbers)'],
      ['i', 'Top-k tokens chosen by adjacent layers overlap 70–100%, so some layers can reuse another layer’s index (47-layer 30B DSA, averaged over 200K-token samples)']],
    rows: [[tex(String.raw`I^{(l)}_{t,s} = \sum_h w^{(l)}_{t,h}\, \mathrm{ReLU}\big(q^{(l)\top}_{t,h} k^{(l)}_s\big),\quad \mathcal{S}^{(l)}_t = \mathrm{TopK}_s\, I^{(l)}_{t,s}\ \ \big(\text{per layer: } O(N^2)\big)`), 0, 76],
      [tex(String.raw`|\mathcal{S}^{(l)}_t \cap \mathcal{S}^{(l+1)}_t| \,/\, k \;\approx\; 70\text{–}100\%\quad (\text{adjacent layers})`), 1, 70],
      [tex(String.raw`\mathcal{S}^{(l)}_t = \mathcal{S}^{(\class{g}{f(l)})}_t\ \ (\text{S layer}),\quad f(l) = \text{nearest preceding F layer},\ \ \text{F positions searched}`), 2, 70],
      [tex(String.raw`\text{indexer cost}:\ L \cdot O(N^2) \;\to\; \class{g}{L/4} \cdot O(N^2),\qquad \text{KV storage unchanged}`), 3, 76]],
    z: 24, top: 88, fig, fk: .72, cues: [],
    foot: foot(paper('IndexCache: Accelerating Sparse Attention via Cross-Layer Index Reuse', 2026, '2603.12201') + ', §1 · §3 · App. A. The selection sets in the figure are example values (adjacent-layer overlap 75–100%). F positions are found by greedy search on a calibration loss (training-free) or learned by distillation (training-aware).') });
}
{
  const R = [['200K tokens, 1/4', 'DSA', 'IndexCache'], ['prefill time', '19.5 s', '10.7 s'], ['decode speed', '58 tok/s', '86 tok/s']];
  /* layer 8개, indexer 2개(1/4). 균일 배치는 비교 기준이고 탐색 배치는 불규칙하다(그림의 탐색 배치는 예시) */
  const stack = (pat, x0, lab, sub, c) => T(x0 + 95, 0, lab, { z: 18, b: 800, c }) + T(x0 + 95, 26, sub, { z: 16, b: 600, c: 'mute' }) + pat.map((p, i) => { const y = 48 + (7 - i) * 42, f = p === 'F';
    return T(x0 - 10, y + 24, 'L' + (i + 1), { a: 'end', z: 15, b: 600, c: 'mute' }) + B(x0, y, 190, 34, f ? NEW : 'var(--soft2)', f ? 'var(--gs)' : 'var(--soft)', 5) + T(x0 + 95, y + 23, f ? 'indexer' : 'reuse', { z: 15, b: f ? 800 : 500, c: f ? 'g' : 'mute' }); }).join('');
  const st = stack(['F', 'S', 'S', 'S', 'F', 'S', 'S', 'S'], 40, 'uniform (baseline)', 'Long avg 43.0', 'ink') + stack(['F', 'S', 'F', 'S', 'S', 'S', 'S', 'S'], 290, 'searched (example)', 'Long avg 49.9', 'g');
  const bars = T(0, 16, 'relative values for 8 layers', { a: 'start', z: 17, c: 'mute' })
    + T(0, 66, 'KV storage', { a: 'start', z: 19, b: 700 }) + '<rect x="130" y="42" width="320" height="36" rx="5" style="fill:var(--soft2)"/>' + T(460, 66, 'unchanged', { a: 'start', z: 18, b: 700 })
    + T(0, 130, 'indexer', { a: 'start', z: 19, b: 700, c: 'g' }) + '<rect x="130" y="106" width="80" height="36" rx="5" style="fill:var(--g)"/>' + '<rect x="130" y="106" width="320" height="36" rx="5" style="fill:none;stroke:var(--g);stroke-dasharray:6 5;stroke-width:2"/>' + T(460, 130, '1/4', { a: 'start', z: 18, b: 800, c: 'g' });
  slides.push({ part: 'p5', sub: 'IndexCache', title: 'Cut 3/4 of indexers, search the placement,\nand **long-context scores nearly match DSA**', short: 'IndexCache',
    cues: [cue('Production', 'GLM-5.2 IndexShare: one indexer per 4 layers, about 2.9× less indexer compute at 1M (' + ref('NVIDIA model card', 'https://build.nvidia.com/z-ai/glm-5.2/modelcard') + ')')],
    foot: foot(paper('IndexCache', 2026, '2603.12201') + ', Table 2 · Table 1. GLM-4.7-Flash (30B-A3B) converted to DSA, H100 node · SGLang (dp_attention 8), decode with a single request. 1.82× ' + tex(String.raw`= 19.5 / 10.7`) + ', decode ' + tex(String.raw`86 / 58 = 1.48`) + '×.'),
    body: cardS({ x: 120, y: 352, w: 520, h: 588, d: .2, cls: 'gl', head: 'Which layers keep an indexer?' }, sv(30, 96, 480, 440, st))
      + cardS({ x: 660, y: 352, w: 640, h: 260, d: .35, head: 'What shrinks and what stays?' }, sv(40, 84, 560, 150, bars))
      + table(660, 632, [240, 150, 210], R, 96, 20, (i, j) => j === 2 && i > 0, .5)
      + NE('Controlled comparison (GLM-4.7-Flash 30B-A3B as DSA, training-free, 1/4 indexers): Long average 43.0 with uniform placement, <b class="g">49.9</b> with searched placement (original DSA 50.2); reasoning average 73.8 · 74.9 (74.6)',
        'KV storage does not shrink; only indexer compute does. At 1/8 the long-context drop is not negligible, and the GLM-5 results are preliminary') });
}

/* ---------- PART 6 세 축 결합: DeepSeek-V4.1-Flash ---------- */
mapSlide(MAPCFG, 'p6', 6, 'V4.1-Flash changes projection, merging, sharing\nand entry bytes **together in one model**', 'Three-axes map');
{
  const fac = (x, l, s, c) => B(x, 0, 130, 70, c, 'var(--gs)', 8) + T(x + 65, 44, l, { z: 20, b: 800, c: 'g' }) + T(x + 65, 100, s, { z: 16, c: 'mute' });
  const fig = sv(1170, 110, 470, 440,
    Gs(1, fac(0, 'FP4', 'entry bytes', NEW)) + Gs(2, T(150, 44, '×', { z: 26 }) + fac(170, 'N/m', 'entries', NEW))
    + Gs(3, T(320, 44, '×', { z: 26 }) + fac(340, '1 per group', 'layers with KV', NEW))
    + Gs(4, ML(235, 220, [tex(String.raw`\tfrac{1}{2} \cdot \tfrac{1}{2} \cdot \tfrac{1}{2} = \tfrac{1}{8}`)], { z: 26 }) + T(235, 270, 'halving each of the three factors', { z: 17, c: 'mute' })));
  drv({ part: 'p6', sub: 'V4.1-Flash: derivation', short: 'V4.1 derivation', steps: 4,
    title: 'Prior work cut one axis of the cache formula at a time,\nso V4.1-Flash **cuts three factors together in one model**',
    head: 'Into which product does the per-request cache factor?',
    nar: [['p', 'Long-horizon agents reread input each turn: runtime KV (HBM, concurrency) and persistent KV (prefix storage · transfer) bottleneck. Prior work cut one axis: IndexCache keeps KV, YOCO’s upper half reads one copy, V4’s global-branch KV dominates at long context'],
      ['i', 'Per-request cache is entry bytes × entries × layers with KV, so halving all three gives 1/8, better than pushing one axis to the extreme']],
    rows: [[tex(String.raw`\text{KV}_{\text{request}} = \underbrace{b_{\text{entry}}}_{\text{entry bytes}} \times \underbrace{N_{\text{entry}}}_{\text{entries}} \times \underbrace{L_{\text{KV}}}_{\text{layers with KV}}`), 0, 86],
      [tex(String.raw`b_{\text{entry}}:\ \text{BF16·FP8} \to \class{g}{\text{FP4}}\ \ (\text{main KV, E2M1} + \text{E4M3 scale per }16\text{ channels})`), 1, 52],
      [tex(String.raw`N_{\text{entry}}:\ N \to \class{g}{N/m}\ \ (\text{CSA compression})`), 2, 52],
      [tex(String.raw`L_{\text{KV}}:\ \text{per layer} \to \class{g}{\text{one per group}}\ \ (\text{CSA2 sharing})`), 3, 52],
      [tex(String.raw`\text{global KV} / \text{token} = 3{,}514\ \text{B} \to \boxed{890\ \text{B}}`), 4, 70]],
    z: 23, top: 84, fig, fk: .85, ws: [1040, 640], cues: [cue('SWA', 'SWA KV is sensitive to quantization, so it stays FP8; it is left out of the persistent cache, and only the recent window is recomputed')],
    foot: foot(paper('DeepSeek-V4.1-Flash', 2026, '2609.19969') + '. 3,514 B: V4-Flash. ' + tex(String.raw`\tfrac{1}{8}`) + ' is an example calculation showing the multiplicative structure.') });
}
{
  /* 40층 = 인코더 20 + 디코더 20. 단계 1: prefill은 인코더만, 단계 2: decode는 전부 */
  const enc = B(60, 110, 400, 140, 'var(--soft2)', 'var(--soft)', 10) + T(260, 150, 'Causal Encoder · layer 1–20', { z: 20, b: 800 })
    + T(260, 186, 'L1–2 SWA, L3–20 CSA2', { z: 17, c: 'mute' }) + T(260, 214, '3 groups of (Full, Reuse×5)', { z: 17, c: 'mute' });
  const dec = B(980, 110, 400, 140, BLUE, 'var(--bs)', 10) + T(1180, 150, 'Decoder · layer 21–40', { z: 20, b: 800, c: 'blue' })
    + T(1180, 186, 'G1 (Full, Reuse×3)', { z: 17, c: 'mute' }) + T(1180, 214, 'G2–G5 (Reindex, Reuse×3)', { z: 17, c: 'mute' });
  const h = B(540, 150, 180, 60, NEW, 'var(--gs)', 8) + ML(630, 188, tex(String.raw`H_{L/2}`), { z: 22 }) + AR(464, 180, 536, 180, NEW, 2.5)
    + AR(724, 180, 976, 180, NEW, 2.5) + ML(850, 160, [tex(String.raw`C_l = H_{L/2} W^{KV}_l`)], { z: 18, c: 'g' });
  const g = Gs(0, enc + dec + h)
    + Gs(1, AR(60, 290, 460, 290, SUB, 4) + T(60, 324, 'prefill: encoder only · 8B active', { a: 'start', z: 19, b: 800, c: 'amber' })
      + '<rect x="970" y="100" width="420" height="160" rx="12" style="fill:none;stroke:var(--amber);stroke-width:2.5;stroke-dasharray:8 6"/>'
      + T(1180, 290, 'layers not run; only global KV projected', { z: 18, b: 700, c: 'amber' }))
    + Gs(2, AR(60, 50, 1380, 50, NEW, 4) + T(60, 30, 'decode: all 40 layers · 16B active', { a: 'start', z: 19, b: 800, c: 'g' }));
  slides.push({ part: 'p6', sub: 'V4.1-Flash: CED', short: 'CED', steps: 2,
    title: 'CED projects decoder KV from the encoder output,\nso **prefill ends at the 20 encoder layers**',
    cues: [],
    foot: foot(paper('DeepSeek-V4.1-Flash', 2026, '2609.19969') + '. Prefill complexity ' + tex(String.raw`O(NL) \to O(NL/2 + n_{\text{win}} L/2)`) + '.'),
    body: eqCard(352, [['YOCO', tex(String.raw`\hat K = \mathrm{LN}(X^{L/2})\, W_K\quad (\text{the whole upper half shares one copy})`)], ['CED', tex(String.raw`C_l = H_{L/2}\, W^{KV}_{\class{g}{l}},\quad l > L/2\quad (\text{per-layer KV, same source})`)]])
      + cardS({ x: 120, y: 520, w: 1680, h: 420, d: .3, cls: 'gl', head: 'Which layers do prefill and decode each pass?' }, sv(140, 74, 1400, 340, g)) });
}
{
  /* CSA2 세 모드: 자원 네 개를 새로 계산(초록)·재사용(회색)·계산 안 함(빈칸)으로 나눈다 */
  const MODE = { F: [2, 2, 2, 2], X: [1, 1, 2, 2], R: [1, 1, 0, 1] }, NAME = { F: 'Full', X: 'Reindex', R: 'Reuse' };
  const DEC = []; for (let g = 0; g < 5; g++) { DEC.push(g ? 'X' : 'F', 'R', 'R', 'R'); }
  const COLS = ['main KV', 'indexer K', 'indexer Q', 'top-k'];
  let gr = COLS.map((c, j) => T(150 + j * 120 + 55, 14, c, { z: 16, b: 700 })).join('');
  DEC.forEach((m, i) => { const y = 28 + i * 21; gr += T(0, y + 15, 'L' + (21 + i), { a: 'start', z: 14, c: 'mute' }) + T(60, y + 15, NAME[m], { a: 'start', z: 14, b: m === 'R' ? 500 : 800, c: m === 'R' ? 'mute' : 'g' });
    MODE[m].forEach((v, j) => { gr += '<rect x="' + (150 + j * 120) + '" y="' + y + '" width="110" height="17" rx="3" style="fill:' + (v === 2 ? 'var(--g)' : v === 1 ? 'var(--soft2)' : 'none') + ';stroke:' + (v ? 'none' : 'var(--line)') + ';stroke-width:1.5' + (v ? '' : ';stroke-dasharray:4 3') + '"/>'; }); });
  const lg = [['var(--g)', 'computed fresh'], ['var(--soft2)', 'reused from Full·Reindex'], ['none', 'not computed']].map((l, i) => '<rect x="' + (i * 260) + '" y="0" width="26" height="20" rx="3" style="fill:' + l[0] + ';stroke:var(--line);stroke-width:1.5"/>' + T(i * 260 + 36, 16, l[1], { a: 'start', z: 17 })).join('');
  const R = [['Mode', 'What it saves'], ['Full', 'nothing (baseline)'], ['Reindex', 'cache storage'], ['Reuse', 'cache storage + indexer compute']];
  slides.push({ part: 'p6', sub: 'V4.1-Flash: CSA2', short: 'CSA2',
    title: 'CSA2 separates KV sharing from index reuse,\nso **Reindex layers reselect from the shared KV**',
    cues: [cue('Hierarchical indexer', 'The decoder’s first Full layer picks 2,048 blocks · 16,384 candidates, and Reindex layers pick top-512 only within them')],
    foot: foot(paper('DeepSeek-V4.1-Flash', 2026, '2609.19969') + '. The figure shows the 20 decoder layers. Every layer computes its own query and SWA KV.'),
    body: cardS({ x: 120, y: 352, w: 860, h: 588, d: .2, cls: 'gl', head: 'What does each decoder layer compute fresh?' }, sv(40, 76, 780, 460, gr) + sv(40, 540, 780, 24, lg))
      + table(1010, 352, [250, 500], R, 100, 22, (i, j) => j === 0 && i > 1, .4) });
}
{
  const D = [['V1 (2023.11)', 389120], ['V3.2 (2025.12)', 48068], ['V4-Flash (2026.04)', 3514], ['V4.1-Flash (2026.09)', 890]];
  const X = (v) => (Math.log10(v) - 2) / (Math.log10(389120) - 2) * 600;
  const g = D.map((d, i) => { const y = 20 + i * 84, w = X(d[1]), last = i === 3;
    return T(0, y + 36, d[0], { a: 'start', z: 20, b: 800, c: last ? 'g' : 'ink' }) + '<rect x="300" y="' + y + '" width="' + w.toFixed(1) + '" height="54" rx="6" style="fill:' + (last ? 'var(--g)' : 'var(--soft2)') + '"/>'
      + T(316 + w, y + 36, d[1].toLocaleString('en-US') + ' B', { a: 'start', z: 20, b: 800, c: last ? 'g' : 'ink' })
      + (i ? T(1100, y + 36, '÷ ' + ['', '8.1', '13.7', '3.9'][i], { a: 'end', z: 18, b: 700, c: 'mute' }) : ''); }).join('');
  slides.push({ part: 'p6', sub: 'V4.1-Flash: cache size', short: 'V4.1 cache',
    title: 'Global KV per token went from V4-Flash’s\n3,514 B **to 890 B, a 3.9× cut**',
    cues: [],
    foot: foot(paper('DeepSeek-V4.1-Flash', 2026, '2609.19969') + ', Figure 1(b) · Table 1. Ratios ' + tex(String.raw`389{,}120/48{,}068 = 8.1,\ 48{,}068/3{,}514 = 13.7,\ 3{,}514/890 = 3.9`) + '. Bars on a log axis.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'Global KV per token in each DeepSeek generation?' }, sv(40, 110, 1100, 360, g))
      + NE('No controlled comparison (none of the five design elements is measured alone). Headline vs V4-Flash: global KV per token 3,514 → 890 B, runtime KV 1/4, persistent KV 1/8. The base comparison differs in active and backbone size, so it is not controlled',
        'Reuse and SWA bounded replay are approximations that do not restore the same state; the authors note degradation may remain in untested conditions. The only long-context eval is LongBench-V2, and mode assignment is fixed at training') });
}

/* ---------- PART 7 정리 ---------- */
{
  const R = [['Method', 'Year', 'Axis cut', 'Factor changed'],
    ['MHA', '2017', 'baseline', tex(String.raw`2 \cdot n_h \cdot d_h \cdot L \cdot b`)],
    ['MQA', '2019', 'head', tex(String.raw`h_{kv}: n_h \to 1`)],
    ['GQA', '2023', 'head', tex(String.raw`h_{kv}: n_h \to G`)],
    ['MLA', '2024', 'channel', tex(String.raw`2 h_{kv} d_h \to d_c + d_h^R`)],
    ['Gemma 4 K = V', '2026', 'channel', tex(String.raw`2 \to 1.25`) + ' (global layer)'],
    ['CLA', '2024', 'layer', tex(String.raw`L \to L/c`)],
    ['YOCO', '2024', 'layer', tex(String.raw`N L \to N + L_s \min(N, W)`)],
    ['DeepSeek-V4 CSA/HCA', '2026', 'sequence', tex(String.raw`N \to N/m`)],
    ['IndexCache', '2026', 'index sharing', 'indexer ' + tex(String.raw`L \to L/4`) + ', KV unchanged'],
    ['DeepSeek-V4.1-Flash', '2026', 'three axes', tex(String.raw`b \to \text{FP4},\ N \to N/m,\ L \to \text{group}`)],
    ['Selected: channel axis', '', '', 'MFA · TPA · TransMLA · MHA2MLA · MLRA · GVA'],
    ['Selected: head · layer · index', '', '', 'MSA2 · MixAttention · DepthGraft · YOIO · HySparse · LatentIndex · Prism']];
  slides.push({ part: 'p7', sub: 'Summary', title: 'The ten methods cut the per-token KV formula’s\n**head, channel, layer and sequence factors**', short: 'Summary',
    cues: [],
    body: table(120, 348, [380, 120, 220, 960], R, 44, 20, (i, j) => j === 3 && i > 1 && i < 11, .2) });
}
{
  const R = [['Method', 'KV capacity', 'decode reads', 'prefill compute', 'indexer compute'],
    ['MQA', '↓ ' + tex(String.raw`n_h`) + '×', '↓ ' + tex(String.raw`n_h`) + '×', '—', '—'],
    ['GQA', '↓ ' + tex(String.raw`n_h/G`) + '×', '↓ ' + tex(String.raw`n_h/G`) + '×', '—', '—'],
    ['MLA', '↓ 32,768 → 576', '↓ reads only ' + tex(String.raw`c_j`), '—', '—'],
    ['Gemma 4 K = V', '↓ row 1,024 → 640 values', 'depends on the engine', '—', '—'],
    ['CLA', '↓ ' + tex(String.raw`1/c`), 'read per layer', '—', '—'],
    ['YOCO', '↓ about ' + tex(String.raw`1/L`), '—', '↓ ' + tex(String.raw`O(LN^2D) \to O(LND)`), '—'],
    ['DeepSeek-V4 CSA/HCA', '↓ 10% of V3.2 (Pro)', '↓ only top-k · N/128', '—', '—'],
    ['IndexCache', 'unchanged', '—', '↓ 1.82× (200K)', '↓ 75%'],
    ['DeepSeek-V4.1-Flash', '↓ runtime 1/4', '—', '↓ about 1/2 (CED)', '↓ skipped in Reuse layers']];
  slides.push({ part: 'p7', sub: 'Cost by method', title: 'Most methods cut KV capacity;\n**only three cut prefill or the indexer**', short: 'Cost by method',
    cues: [],
    foot: foot('—: unchanged in the formula or report, or not covered. Green: cells reduced vs the preceding method. Numbers come from each method’s slides. Gemma 4 row sizes from arXiv:2611.23035 (original not checked).'),
    body: table(120, 348, [360, 330, 320, 360, 310], R, 56, 20, (i, j) => i > 0 && j > 0 && String(R[i][j]).indexOf('↓') === 0, .2) });
}
{
  const C = [['Head axis', 'GQA', 'Llama-3/4 · Mistral-7B · Qwen2.5/3 · Gemma-2/3'],
    ['Channel axis', 'MLA', 'DeepSeek-V2 · V3 · V3.2 (decode in MQA mode)'],
    ['Channel + layer', 'Gemma 4', '12B · 26B · 31B use K = V; E2B · E4B share KV across layers (20/35, 18/42)'],
    ['Sequence axis', 'DeepSeek-V4', 'Pro · Flash: alternating CSA/HCA'],
    ['Index · three axes', 'GLM-5.2 · V4.1-Flash', 'IndexShare (one indexer per 4 layers), CED + CSA2 + FP4']];
  slides.push({ part: 'p7', sub: 'Adoption in 2026', title: 'Frontier models in 2026\n**stack several axes** to cut KV', short: 'Adoption in 2026',
    cues: [cue('GQA', 'Even as new axes appear, GQA remains the default')],
    foot: foot('Gemma 4 E2B · E4B sharing ratio: sharing layers / total layers. Qwen · Llama configurations from HF configs. GLM-5.2 IndexShare from the ' + ref('NVIDIA model card', 'https://build.nvidia.com/z-ai/glm-5.2/modelcard') + '.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 340, y: 356, w: 320, h: 430, d: .2 + i * .12, cls: i === 4 ? 'gl' : '', head: c[0] },
      '<div class="abs big g" style="left:28px;top:110px;font-size:' + (c[1].length > 10 ? 30 : 40) + 'px;line-height:1.2;width:270px">' + c[1] + '</div>'
      + '<div class="abs" style="left:28px;right:28px;top:250px;border-top:1.5px solid var(--line)"></div>' + inner(28, 272, 264, 21, c[2], 'b5'))).join('') });
}
{
  const C = [['Sharing is an approximation', 'CLA3 · CLA4 are worse than CLA2, and IndexCache with uniform 1/4 placement scores 43.0 on long context, below searched placement (49.9). V4.1-Flash’s Reuse and SWA recomputation are also approximations that do not restore the same state'],
    ['Capacity and reads differ', 'CLA · YOCO cut storage but every layer still reads the same KV, and Gemma 4 K = V saves memory only if the serving engine stores it once'],
    ['Next lineage', 'Choosing which stored entries to read is taken up by the Sparse Attention deck']];
  slides.push({ part: 'p7', sub: 'Limits and the next lineage', title: 'Sharing is an approximation to check for quality;\n**choosing entries to read continues in Sparse Attention**', short: 'Limits',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 356, w: 540, h: 380, d: .2 + i * .15, cls: i === 2 ? 'gl' : '', head: c[0] }, inner(34, 100, 472, 23, c[1], 'b5'))).join('') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 방법 장의 비용 카드: 앞 방법 대비 바뀐 칸(1×4: KV 용량 · decode 읽기 · prefill 계산 · indexer 계산) */
{
  const mini = (on) => '<div class="abs" style="left:20px;top:30px"><svg width="62" height="62">' + [0, 1, 2, 3].map((k) => '<rect x="' + (k % 2 * 30) + '" y="' + (Math.floor(k / 2) * 30) + '" width="26" height="26" rx="3" style="fill:' + (on.indexOf(k) >= 0 ? 'var(--g)' : 'var(--soft2)') + '"/>').join('') + '</svg></div>';
  const costCard = (on, head, txt) => cardS({ x: 1440, y: 186, w: 360, h: 146, d: .6 }, mini(on) + inner(100, 14, 240, 18, head, 'b7 g') + inner(100, 68, 240, 18, txt, 'b5'));
  const CC = {
    'MQA': [[0, 1], 'vs MHA: capacity · reads', tex(String.raw`n_h`) + '× less'],
    'GQA': [[0, 1], 'vs MHA: capacity · reads', tex(String.raw`n_h/G`) + '× less'],
    'MLA': [[0, 1], 'vs MHA: capacity · reads', '32,768 → 576 elements per layer'],
    'Gemma 4 K=V': [[0], 'global layer: capacity', 'row 1,024 → 640 values'],
    'CLA': [[0], 'vs MQA: capacity', '1/2; reads still per layer'],
    'YOCO': [[0, 2], 'vs Transformer: capacity · prefill', 'KV about ' + tex(String.raw`1/L`) + ', prefill ' + tex(String.raw`O(LND)`)],
    'CSA/HCA': [[0, 1], 'vs V3.2: capacity · reads', 'KV 10% at 1M (Pro)'],
    'IndexCache': [[2, 3], 'vs DSA: prefill · indexer', 'indexer 75% less'],
    'V4.1 cache': [[0, 2], 'vs V4-Flash: capacity · prefill', 'runtime KV 1/4, persistent KV 1/8']};
  slides.forEach((sl) => { const c = CC[sl.short]; if (c) sl.body += costCard(c[0], c[1], c[2]); });
}

window.DECK = { parts: PARTS, slides };
