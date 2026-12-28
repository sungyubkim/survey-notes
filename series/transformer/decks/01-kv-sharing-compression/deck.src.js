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
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: 'head' },
  { id: 'p3', tag: 'PART 3', name: '채널' },
  { id: 'p4', tag: 'PART 4', name: 'layer' },
  { id: 'p5', tag: 'PART 5', name: '시퀀스' },
  { id: 'p6', tag: 'PART 6', name: '세 축' },
  { id: 'p7', tag: 'PART 7', name: '정리' },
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
const NAR = { p: '막힌 지점', i: '핵심 통찰', e: '근거', l: '남은 한계' };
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
  qproj: [115, 170, 130, 40, 'Q 투영', [3]], kvproj: [115, 310, 130, 40, 'K · V 투영', [2, 3, 6]], rope: [275, 170, 80, 180, 'RoPE', [3]],
  comp: [385, 310, 130, 40, '토큰 압축', [5, 6], 1], cache: [545, 300, 140, 60, 'KV cache', [3, 6]], idx: [715, 310, 170, 40, 'indexer · top-k', [5, 6], 1],
  attn: [915, 170, 120, 180, 'attention'], oproj: [1065, 240, 110, 40, '출력 투영', [3]],
  other: [320, 440, 180, 40, '다른 layer의 KV'], share: [545, 440, 140, 40, 'layer 간 공유', [4, 6], 1] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~6: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 head 축', 'K · V 투영이 만드는 KV head 수'], [3, 'PART 3 채널 축', 'latent 압축 · 흡수 · RoPE 분리, K = V'], [4, 'PART 4 layer 축', '다른 layer의 KV를 공유'],
    [5, 'PART 5 시퀀스 축', '토큰 압축, indexer · top-k 재사용'], [6, 'PART 6 세 축', 'encoder 출력 투영, CSA2 공유, FP4']],
  2: [['MHA', ['kvproj'], 'head마다 K/V를 따로 저장'], ['MQA', ['kvproj'], '모든 head가 K/V 한 벌을 공유'], ['GQA', ['kvproj'], 'KV head G벌, MHA를 mean-pool로 변환']],
  3: [['MLA', ['qproj', 'kvproj', 'rope', 'oproj'], 'latent 512 + RoPE key 64, 복원은 흡수'], ['Gemma 4 K = V', ['kvproj', 'cache'], 'global layer에서 V = K, 한 행으로 저장']],
  4: [['CLA', ['share'], '인접 layer c개가 K/V 한 벌을 공유'], ['YOCO', ['share'], '위 절반 layer가 global KV 한 벌을 읽음']],
  5: [['DeepSeek-V4 CSA/HCA', ['comp'], '토큰 m개를 한 엔트리로: N → N/m'], ['IndexCache', ['idx'], 'S layer가 앞 F layer의 top-k를 재사용']],
  6: [['V4.1-Flash CED', ['kvproj', 'share'], 'decoder KV를 인코더 출력에서 투영'], ['V4.1-Flash CSA2', ['comp', 'idx', 'share'], 'KV · indexer K · top-k 공유를 세 모드로'],
    ['V4.1-Flash FP4', ['cache'], 'main KV 엔트리를 FP4로 저장']] };
/* 고정 선: 왼쪽 hidden에서 두 줄로 갈라져 attention에서 만나고, 다른 layer의 KV는 틀 아래에서 cache로 들어온다 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'),
    dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(80, 108, 1110, 292, 'var(--line)', 'var(--soft)', 20) + T(100, 136, 'attention 한 층 (layer l) · token t', { a: 'start', z: 17, b: 700, c: 'mute' })
    + T(34, 266, 'hidden', { z: 16, b: 700, c: 'mute' }) + ln(68, 260, 100, 260) + ln(100, 190, 100, 330) + ar(100, 190, 114, 190) + ar(100, 330, 114, 330)
    + ar(245, 190, 274, 190) + ar(245, 330, 274, 330) + ar(355, 190, 914, 190) + ar(355, 330, 384, 330) + ar(515, 330, 544, 330) + ar(685, 330, 714, 330) + ar(885, 330, 914, 330)
    + dl(800, 190, 800, 296) + ar(800, 294, 800, 309) + T(812, 250, 'q', { a: 'start', z: 16, b: 700, c: 'mute' })
    + ar(1035, 260, 1064, 260) + ar(1175, 260, 1205, 260) + T(1228, 266, 'out', { z: 16, b: 700, c: 'mute' })
    + ar(500, 460, 544, 460) + ar(615, 440, 615, 361); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 290, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음. head 수와 layer 수는 생략한 개념도.',
    '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음. head 수와 layer 수는 생략한 개념도.'] };


/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'KV Cache Sharing / Compression', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:112px;line-height:1.2' }, 'KV Cache Sharing /<br>Compression')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'MHA에서 DeepSeek-V4.1-Flash까지 · 필수 10편') });

/* ---------- PART 1 개요 ---------- */
{
  const AX = [['head 축', 'am', tex(String.raw`2 \cdot \class{am}{h_{kv}} \cdot d_h \cdot L \cdot b`), 'KV head 수를 줄임', ['MHA → MQA → GQA']],
    ['채널 축', 'g', tex(String.raw`\class{g}{2 \cdot h_{kv} d_h} \cdot L \cdot b`), 'K·V 원소 수를 줄임', ['MLA: 저랭크 latent', 'Gemma 4: K = V']],
    ['layer 축', 'bl', tex(String.raw`2 \cdot h_{kv} d_h \cdot \class{bl}{L} \cdot b`), 'KV를 가진 layer 수를 줄임', ['CLA · YOCO', 'IndexCache: index 공유']],
    ['시퀀스 축', 'w', tex(String.raw`\cdots \times \boldsymbol{N}`), '토큰당 엔트리 수를 줄임', ['DeepSeek-V4: CSA/HCA']]];
  slides.push({ part: 'p1', sub: '결론', title: 'KV 공유·압축은 토큰당 KV 식의\n**곱셈 항을 하나씩 줄여 온** 계보입니다', short: '결론',
    cues: [cue('정밀도', '원소 바이트 ' + tex(String.raw`b`) + '를 줄이는 FP8·FP4 KV는 모델 보고서 안에 있어 PART 6에서 함께 다룹니다')],
    body: AX.map((a, i) => cardS({ x: 120 + i * 427, y: 356, w: 400, h: 380, d: .2 + i * .12, cls: i === 1 ? 'gl' : '' },
      inner(30, 28, 340, 30, a[0], 'b8 ' + a[1]) + '<div class="abs nw" style="left:30px;top:88px;font-size:30px">' + a[2] + '</div>'
      + inner(30, 160, 340, 21, a[3], 'b5 m') + '<div class="abs" style="left:30px;right:30px;top:210px;border-top:1.5px solid var(--line)"></div>'
      + a[4].map((m, k) => inner(30, 232 + k * 46, 340, 24, m, 'b7')).join(''))).join('')
      + cardS({ x: 120, y: 760, w: 1680, h: 180, d: .7, cls: 'gl', head: '2026년' },
        inner(40, 86, 1600, 26, 'layer 축 공유가 KV 본체를 넘어 <b class="g">indexer와 top-k index</b>까지 넓어졌고, DeepSeek-V4.1-Flash는 <b class="g">엔트리 크기·시퀀스·layer</b> 세 축을 한 모델에서 줄였습니다', 'b5')) });
}
/* 동기 두 장의 예시 구성: Llama-3-8B(L 32, KV head 8, d_h 128, BF16)를 H100 SXM(80 GB, 3.35 TB/s) 한 장에 올린다.
 * 스텝 시간은 읽는 바이트 / 대역폭으로만 근사하고 계산 시간·activation 메모리는 뺀다 */
const MW = 16e9, MK = 131072, MBW = 3.35e12, MHBM = 80e9;
const MCFG = 'Llama-3-8B(' + tex(String.raw`L = 32,\ h_{kv} = 8,\ d_h = 128`) + ', BF16)를 H100 SXM(80 GB, 3.35 TB/s)에 올린 예시. 토큰당 KV ' + tex(String.raw`= 2 \cdot 8 \cdot 128 \cdot 32 \cdot 2 = 131{,}072`) + ' B, 가중치 ' + tex(String.raw`\approx 8 \times 10^9 \times 2 = 16`) + ' GB.';
{
  const ms = (b) => b / MBW * 1e3, PX = 30;
  const NS = [[1024, '1K'], [8192, '8K'], [32768, '32K'], [131072, '128K']];
  let g = B(130, 0, 24, 20, 'var(--soft2)', 'var(--soft2)', 4) + T(162, 16, '가중치 읽기', { a: 'start', z: 17 }) + B(300, 0, 24, 20, NEW, 'var(--g)', 4) + T(332, 16, 'KV 읽기', { a: 'start', z: 17, c: 'g' });
  NS.forEach((n, i) => { const y = 50 + i * 80, w = ms(MW) * PX, k = ms(n[0] * MK) * PX, sh = n[0] * MK / (MW + n[0] * MK) * 100;
    g += T(0, y + 34, n[1] + ' 토큰', { a: 'start', z: 20, b: 800 }) + '<rect x="130" y="' + y + '" width="' + w.toFixed(1) + '" height="50" rx="4" style="fill:var(--soft2)"/>'
      + '<rect x="' + (130 + w).toFixed(1) + '" y="' + y + '" width="' + Math.max(k, 3).toFixed(1) + '" height="50" rx="4" style="fill:var(--g)"/>'
      + T(142 + w + Math.max(k, 3), y + 34, (ms(MW) + ms(n[0] * MK)).toFixed(1) + ' ms · KV ' + sh.toFixed(sh < 1 ? 1 : 0) + '%', { a: 'start', z: 19, b: 700, c: sh > 40 ? 'g' : 'ink' }); });
  g += T(130, 380, '막대 길이 = 한 스텝 시간(오른쪽 카드와 같은 축척)', { a: 'start', z: 16, c: 'mute' });
  const BP = 30, bat = (y, lab, kv) => T(0, y + 30, lab, { a: 'start', z: 19, b: 800 }) + '<rect x="96" y="' + y + '" width="' + (ms(MW) * BP).toFixed(1) + '" height="46" rx="4" style="fill:var(--soft2)"/>'
    + '<rect x="' + (96 + ms(MW) * BP).toFixed(1) + '" y="' + y + '" width="' + Math.max(ms(kv) * BP, 3).toFixed(1) + '" height="46" rx="4" style="fill:var(--g)"/>'
    + T(96, y + 76, (ms(MW) + ms(kv)).toFixed(1) + ' ms', { a: 'start', z: 18, b: 700 });
  const h = bat(10, 'batch 1', 8192 * MK) + bat(130, 'batch 32', 32 * 8192 * MK) + T(0, 260, '가중치는 32개 요청이 한 번 읽고', { a: 'start', z: 18, c: 'mute' }) + T(0, 290, 'KV는 요청마다 따로 32벌 읽음', { a: 'start', z: 18, b: 700, c: 'g' });
  slides.push({ part: 'p1', sub: '왜 줄이나 ① 대역폭', short: '동기: 대역폭',
    title: 'decode 한 스텝은 가중치와 KV를 함께 읽고\n**KV 읽기는 문맥과 batch에 비례해 커집니다**',
    cues: [cue('같은 원리', 'PD의 KV 전송·offload도 같은 원리입니다')],
    foot: foot(KT(MCFG + ' 스텝 시간 ' + tex(String.raw`\approx (16\ \text{GB} + N \cdot 131{,}072\ \text{B}) / 3.35\ \text{TB/s}`) + ', batch ' + tex(String.raw`B`) + '면 KV 항에 ' + tex(String.raw`B`) + '를 곱함(batch 32: ' + tex(String.raw`(16\ \text{GB} + 32 \cdot 8192 \cdot 131{,}072\ \text{B}) / 3.35\ \text{TB/s} = 15.0\ \text{ms}`) + '). KV 비중 ' + tex(String.raw`= N \cdot 131{,}072 / (16 \times 10^9 + N \cdot 131{,}072)`) + '. 계산 시간 제외.')),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, cls: 'gl', head: 'batch 1에서 문맥이 길어지면 한 스텝 시간은 어디에 쓰이나?' }, sv(40, 76, 980, 450, g))
      + cardS({ x: 1210, y: 352, w: 590, h: 588, d: .35, head: '같은 8K 문맥에서 batch를 키우면?' }, sv(30, 80, 556, 320, h)) });
}
{
  const PXG = 9;
  const bar = (y, k, lab) => { const n = Math.floor((MHBM - MW) / (8192 * k)), cw = 8192 * k / 1e9 * PXG; let s = T(0, y + 34, lab, { a: 'start', z: 19, b: 800 }) + B(150, y, MHBM / 1e9 * PXG, 52, 'var(--line)', 'none', 4)
      + '<rect x="150" y="' + y + '" width="' + (MW / 1e9 * PXG) + '" height="52" rx="4" style="fill:var(--soft2)"/>' + T(150 + MW / 1e9 * PXG / 2, y + 33, '가중치 16 GB', { z: 16, b: 700 });
    for (let i = 0; i < n; i++) s += '<rect x="' + (150 + MW / 1e9 * PXG + i * cw + .5).toFixed(1) + '" y="' + (y + 4) + '" width="' + Math.max(cw - 1.5, 1).toFixed(1) + '" height="44" style="fill:var(--g)"/>';
    return s + T(150 + MHBM / 1e9 * PXG + 14, y + 34, '요청 ' + n + '개', { a: 'start', z: 20, b: 800, c: 'g' }); };
  const g = T(150, 16, 'HBM 80 GB', { a: 'start', z: 17, c: 'mute' }) + bar(30, MK, '토큰당 128 KiB') + bar(130, MK / 2, '토큰당 64 KiB');
  /* 처리량 = B / ((가중치 + B · 요청당 KV) / 대역폭), 용량이 허락하는 B까지만 */
  const X = (b) => 60 + b / 120 * 440, Y = (v) => 300 - v / 5000 * 270;
  let c = L(60, 300, 520, 300, 'stroke:var(--mute);stroke-width:2') + L(60, 300, 60, 20, 'stroke:var(--mute);stroke-width:2')
    + [0, 60, 120].map((b) => T(X(b), 326, String(b), { z: 16, c: 'mute' })).join('') + [0, 2500, 5000].map((v) => T(52, Y(v) + 6, v.toLocaleString('en-US'), { a: 'end', z: 16, c: 'mute' })).join('')
    + T(290, 356, '동시 요청 수 B', { z: 17, c: 'mute' }) + T(60, 8, '토큰/초', { a: 'start', z: 17, c: 'mute' });
  [[MK, 'var(--soft2)', 'ink', '128 KiB'], [MK / 2, 'var(--g)', 'g', '64 KiB']].forEach((p) => { const R = 8192 * p[0], cap = Math.floor((MHBM - MW) / R), tp = (b) => b / ((MW + b * R) / MBW);
    let pts = ''; for (let b = 1; b <= cap; b++) pts += X(b).toFixed(1) + ',' + Y(tp(b)).toFixed(1) + ' ';
    c += '<polyline points="' + pts + '" style="fill:none;stroke:' + (p[2] === 'g' ? 'var(--g)' : 'var(--ink)') + ';stroke-width:3.5"/><circle cx="' + X(cap).toFixed(1) + '" cy="' + Y(tp(cap)).toFixed(1) + '" r="7" style="fill:' + (p[2] === 'g' ? 'var(--g)' : 'var(--ink)') + '"/>'
      + T(X(cap) + 4, Y(tp(cap)) + (p[2] === 'g' ? -16 : 44), p[3] + ': ' + Math.round(tp(cap)).toLocaleString('en-US'), { a: 'end', z: 18, b: 800, c: p[2] }); });
  slides.push({ part: 'p1', sub: '왜 줄이나 ② 용량', short: '동기: 용량',
    title: '요청당 KV가 절반이면 HBM에 요청이 두 배 들어가\n**처리량도 거의 두 배**가 됩니다',
    cues: [cue('같은 원리', '긴 문맥(요청 하나가 128K면 17 GB), prefix cache 적중률, RL rollout batch도 요청당 KV가 정합니다')],
    foot: foot(KT(MCFG + ' 문맥 8K 요청 하나 ' + tex(String.raw`= 8192 \cdot 131{,}072\ \text{B} = 1\ \text{GiB}`) + ', 요청 수 ' + tex(String.raw`= \lfloor (80 - 16)\ \text{GB} / \text{요청당 KV} \rfloor`) + ', 처리량 ' + tex(String.raw`= B / \big((16\ \text{GB} + B \cdot \text{요청당 KV}) / 3.35\ \text{TB/s}\big)`) + '. 128K 요청 ' + tex(String.raw`= 131{,}072 \cdot 131{,}072\ \text{B} = 17.2`) + ' GB. 곡선은 HBM이 차는 B에서 끝남. activation·계산 시간 제외.')),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, cls: 'gl', head: '문맥 8K 요청이 HBM에 몇 개 들어가나?' }, sv(40, 90, 980, 220, g)
        + inner(40, 340, 980, 20, '토큰당 64 KiB는 KV만 절반으로 줄인 가정입니다', 'b5 m'))
      + cardS({ x: 1210, y: 352, w: 590, h: 588, d: .35, head: '동시 요청 수에 따른 처리량은?' }, sv(10, 80, 560, 370, c)) });
}
/* 계보도: 열 = 줄인 축, 줄 = 연도. 화살표 라벨 = 앞 방법이 남긴 한계(뒤 방법 첫 장의 막힌 지점).
 * 점선 회색 노드는 이 계보 밖의 출처(외부 논문, 다른 deck의 갈래)다 */
{
  const X = [80, 350, 620, 890, 1160, 1430], Y = { 2017: 6, 2019: 96, 2023: 186, 2024: 290, ext: 392, 2026: 476, '2026b': 572 }, W = 240, H = 58;
  const ST = { head: [SUB, 'var(--soft)'], ch: [NEW, 'var(--gs)'], lay: [BLUE, 'var(--bs)'], seq: ['var(--ink)', 'var(--soft)'], idx: [BLUE, 'none'], mrg: ['var(--ink)', 'var(--soft2)'], ext: ['var(--mute)', 'none'] };
  const N = {}, node = (id, c, yr, name, sub, k) => { const x = X[c], y = Y[yr]; N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10, k === 'idx' || k === 'ext') + T(x + W / 2, y + 25, name, { z: name.length > 16 ? 18 : 20, b: 800, c: k === 'ext' ? 'mute' : 'ink' }) + T(x + W / 2, y + 48, sub, { z: 15, b: 500, c: 'mute' }); };
  let s = [2017, 2019, 2023, 2024, 2026].map((y) => T(0, Y[y] + 36, String(y), { a: 'start', z: 18, b: 700, c: 'mute' })).join('');
  s += [['MHA', 0, 2017, 'MHA', 'head마다 K/V', 'head'], ['MQA', 0, 2019, 'MQA', 'KV head 1벌', 'head'], ['GQA', 0, 2023, 'GQA', 'KV head G벌', 'head'],
    ['MLA', 1, 2024, 'MLA (DeepSeek-V2)', '저랭크 latent + 흡수', 'ch'], ['KY', 1, 'ext', 'Kayyam et al. 2026', '외부 논문 · K=V 출처', 'ext'], ['KV', 1, 2026, 'Gemma 4 K = V', 'global layer V = K', 'ch'],
    ['CLA', 2, 2024, 'CLA', '인접 layer KV 공유', 'lay'], ['YOCO', 3, 2024, 'YOCO', 'global KV 한 벌', 'lay'],
    ['DSA', 4, 'ext', 'V3.2 DSA (2025)', 'Sparse Attention deck', 'ext'], ['IC', 4, 2026, 'IndexCache', 'DSA top-k index 공유', 'idx'], ['V4', 5, 2026, 'DeepSeek-V4', 'CSA/HCA 토큰 압축', 'seq'],
    ['V41', 3, '2026b', 'DeepSeek-V4.1-Flash', 'CED + CSA2 + FP4', 'mrg']].map((a) => node.apply(null, a)).join('');
  const cx = (id) => N[id].x + W / 2, cy = (id) => N[id].y + H / 2, bot = (id) => N[id].y + H;
  const EL = (x, y, t, a) => T(x, y, t, { a: a || 'start', z: 15, b: 700, c: 'mute' });
  const ln = (x1, y1, x2, y2, c, dash) => L(x1, y1, x2, y2, 'stroke:' + c + ';stroke-width:2.2' + (dash ? ';stroke-dasharray:6 5' : ''));
  /* 아래로 곧게 */
  const V = (a, b, c, lab) => AR(cx(a), bot(a), cx(b), N[b].y - 1, c, 2.2) + EL(cx(a) + 10, (bot(a) + N[b].y) / 2 + 5, lab);
  /* 오른쪽으로 나가 아래로 꺾음 */
  const RD = (a, yy, b, c, lab, ly) => ln(N[a].x + W, yy, cx(b), yy, c) + AR(cx(b), yy, cx(b), N[b].y - 1, c, 2.2) + EL(cx(b) + 10, ly, lab);
  const e = V('MHA', 'MQA', SUB, '매 스텝 모든 head의 K/V 재로드') + V('MQA', 'GQA', SUB, '품질 저하 · 학습 불안정')
    + RD('GQA', cy('GQA'), 'MLA', NEW, 'head를 묶으면 품질 하락', 258)
    + RD('MQA', cy('MQA'), 'CLA', BLUE, 'head 축은 1이 바닥', 200)
    + RD('MHA', cy('MHA'), 'YOCO', BLUE, 'layer마다 N개 KV · 긴 prefill', 150)
    + AR(cx('KY'), bot('KY'), cx('KV'), N.KV.y - 1, 'var(--mute)', 2.2) + EL(cx('KY') + 10, (bot('KY') + N.KV.y) / 2 + 5, '보고서가 K=V 출처로 인용')
    + AR(cx('DSA'), bot('DSA'), cx('IC'), N.IC.y - 1, 'var(--mute)', 2.2) + ML(cx('DSA') + 10, (bot('DSA') + N.IC.y) / 2 + 5, ['indexer가 layer마다 ', tex(String.raw`O(L^2)`)], { a: 'start', z: 15, b: 700, c: 'mute' })
    + ln(N.DSA.x + W, cy('DSA'), cx('V4'), cy('DSA'), 'var(--mute)') + AR(cx('V4'), cy('DSA'), cx('V4'), N.V4.y - 1, 'var(--mute)', 2.2) + EL(cx('V4') + 10, 451, '토큰마다 엔트리 · 1M', 'start')
    + V('YOCO', 'V41', BLUE, '위 단 전체가 같은 한 벌')
    + ln(cx('IC'), bot('IC'), cx('IC'), 588, BLUE) + AR(cx('IC'), 588, N.V41.x + W + 1, 588, BLUE, 2.2) + EL(cx('IC') + 10, 560, 'KV 저장은 그대로')
    + ln(cx('V4'), bot('V4'), cx('V4'), 614, 'var(--ink)') + AR(cx('V4'), 614, N.V41.x + W + 1, 614, 'var(--ink)', 2.2) + EL(N.IC.x + W + 30, 640, '압축 엔트리를 layer마다 저장');
  const LG = [['head', 'head 축'], ['ch', '채널 축'], ['lay', 'layer 축'], ['seq', '시퀀스 축'], ['idx', 'index 공유'], ['mrg', '세 축 결합'], ['ext', '계보 밖 출처']];
  const lg = LG.map((g, i) => B(i * 236, 664, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'idx' || g[0] === 'ext') + T(38 + i * 236, 683, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + T(0, 718, '같은 갈래의 선택 논문 · head 축: MSA2\u2003채널 축: MFA · TPA · TransMLA · MHA2MLA · MLRA · GVA\u2003layer 축: MixAttention · DepthGraft · YOIO\u2003index: HySparse · LatentIndex · Prism', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 방법이 남긴 한계를 다음 방법이 풀며\n**DeepSeek-V4.1-Flash에서 세 축이** 다시 만납니다', short: '계보도',
    cues: [cue('읽는 법', '화살표 라벨은 뒤 방법의 막힌 지점이고, 점선 노드의 라벨은 출처와의 관계입니다')],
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
  g += AR(130, 276, 400, 276, 'var(--ink)', 2.5) + ML(416, 283, [tex(String.raw`N`), ' 토큰'], { a: 'start', z: 20, b: 700 })
    + L(760, 0, 760, 56, 'stroke:var(--amber);stroke-width:3') + ML(776, 36, [tex(String.raw`h_{kv}`), ' head'], { a: 'start', z: 20, b: 700, c: 'amber' })
    + L(760, 92, 760, 240, 'stroke:var(--blue);stroke-width:3') + ML(776, 172, [tex(String.raw`L`), ' layer'], { a: 'start', z: 20, b: 700, c: 'blue' })
    + ML(560, 283, ['칸 하나 = ', tex(String.raw`d_h`), '개 원소 × ', tex(String.raw`b`), ' 바이트'], { a: 'start', z: 19, c: 'g' })
    + ML(910, 120, '초록 테두리:', { a: 'start', z: 17, c: 'mute' }) + ML(910, 146, '이번 토큰 칸', { a: 'start', z: 17, c: 'mute' });
  const R = [['KV head ' + tex(String.raw`h_{kv}`), '8'], ['head 차원 ' + tex(String.raw`d_h`), '128'], ['layer ' + tex(String.raw`L`), '80'], ['원소 바이트 ' + tex(String.raw`b`), '2 (BF16)']];
  slides.push({ part: 'p1', sub: '통일 표기', title: '이 deck은 모든 방법을\n**토큰당 KV 식의 어느 항을 줄였나**로 읽습니다', short: '통일 표기',
    cues: [cue('MLA의 자리', 'MLA는 ' + tex(String.raw`2 h_{kv} d_h`) + ' 묶음 전체를 latent 폭 하나로 바꾸므로 채널 축에 둡니다')],
    foot: foot('Llama-3-70B 구성(GQA-8). 토큰당 ' + tex(String.raw`= 2 \cdot 8 \cdot 128 \cdot 80 \cdot 2 = 327{,}680`) + ' B ' + tex(String.raw`= 320`) + ' KiB, 128K 토큰 ' + tex(String.raw`= 320\ \text{KiB} \times 131{,}072 = 40`) + ' GiB.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 170, d: .2, cls: 'gl' },
        '<div class="abs nw" style="left:50px;top:26px;font-size:32px">' + KT(tex(String.raw`\text{토큰당 KV} = \underbrace{2}_{\text{K, V}} \cdot \underbrace{\class{am}{h_{kv}}}_{\text{KV head 수}} \cdot \underbrace{\class{g}{d_h}}_{\text{head 차원}} \cdot \underbrace{\class{bl}{L}}_{\text{layer 수}} \cdot \underbrace{b}_{\text{원소 바이트}},\qquad \text{전체} = \text{토큰당 KV} \times \underbrace{\boldsymbol{N}}_{\text{시퀀스 길이}}`)) + '</div>')
      + cardS({ x: 120, y: 546, w: 1100, h: 394, d: .35, head: 'KV cache 텐서는 어떤 축으로 쌓이나?' }, sv(40, 84, 1040, 300, g))
      + cardS({ x: 1250, y: 546, w: 550, h: 394, d: .5, head: '예시: Llama-3-70B' },
        R.map((r, i) => inner(34, 90 + i * 48, 300, 21, r[0], 'b5 m') + inner(360, 96 + i * 48, 160, 21, r[1], 'b7')).join('')
        + '<div class="abs" style="left:34px;right:34px;top:290px;border-top:1.5px solid var(--line)"></div>'
        + inner(34, 310, 220, 21, '토큰당 320 KiB', 'b7') + '<div class="abs big g" style="left:300px;top:304px;font-size:40px">40 GiB</div>' + inner(34, 342, 230, 18, '128K 토큰이면', 'b5 m')) });
}

mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 attention 한 층에서\n**K · V 투영 · cache와 그 앞뒤 칸**을 바꿨습니다', '구조 지도');

/* ---------- PART 2 head 축 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'head 축 갈래는 query head는 그대로 두고\n**K · V 투영의 KV head 수**를 줄였습니다', 'head 지도');
{
  const KVH = [tex(String.raw`k_{j,1}, v_{j,1}`), tex(String.raw`k_{j,2}, v_{j,2}`), tex(String.raw`k_{j,3}, v_{j,3}`), tex(String.raw`k_{j,4}, v_{j,4}`)];
  const fig = sv(1170, 90, 470, 500,
    Gs(0, B(0, 30, 70, 56, SUB, 'none', 8) + ML(35, 66, tex(String.raw`q_t`), { z: 22, c: 'amber' })
      + B(250, 24, 160, 70, 'var(--soft2)', 'var(--soft)', 8) + ML(330, 66, tex(String.raw`k_j, v_j`), { z: 22 }) + AR(74, 58, 246, 58, SUB, 2.5)
      + T(330, 124, '토큰마다 한 벌', { z: 17, c: 'mute' }))
    + Gs(1, '<rect x="-10" y="0" width="490" height="140" style="fill:var(--bg);opacity:.62"/>'
      + [0, 1, 2, 3].map((i) => B(250, 160 + i * 74, 160, 58, NEW, 'var(--gs)', 8) + ML(330, 196 + i * 74, KVH[i], { z: 19 }) + AR(74, 300, 246, 189 + i * 74, SUB, 2)).join('')
      + B(0, 272, 70, 56, SUB, 'none', 8) + ML(35, 308, tex(String.raw`q_{t,i}`), { z: 20, c: 'amber' })
      + ML(235, 480, ['head ', tex(String.raw`i`), '마다 따로 저장 (', tex(String.raw`n_h = 4`), ')'], { z: 17, c: 'g' })));
  drv({ part: 'p2', sub: 'MHA: 유도', short: 'MHA 유도', steps: 2,
    title: 'attention 하나는 관계를 한 분포로 평균해서\n**head로 나누자 K/V도 head마다** 쌓였습니다',
    head: 'attention 하나를 head 여러 개로 나누면 토큰마다 무엇이 남나?',
    nar: [['p', 'RNN은 위치마다 순차 계산이라 학습 병렬화가 막히고, attention 하나는 모든 관계를 한 분포로 평균해 위치별 정보가 뭉개집니다'],
      ['i', 'Q · K · V를 head ' + tex(String.raw`h`) + '개의 작은 부분공간으로 나누면 head마다 다른 관계를 보면서도 계산량은 head 하나와 비슷합니다(' + tex(String.raw`h = 8,\ d_k = 64`) + ')']],
    rows: [[tex(String.raw`o_t = \sum_{j \le t} \mathrm{softmax}_j\Big(\frac{\class{dl_1_d}{q_t^\top} \class{dl_d_1}{k_j}}{\sqrt{d}}\Big) \class{dl_d_1}{v_j},\qquad k_j = \class{dl_d_d}{W^K} \class{dl_d_1}{h_j},\;\; v_j = \class{dl_d_d}{W^V} \class{dl_d_1}{h_j}\quad (\text{토큰마다 저장})`), 0, 112],
      [tex(String.raw`o_{t,\class{g}{i}} = \sum_{j \le t} \mathrm{softmax}_j\Big(\frac{\class{dl_1_d-h}{q_{t,i}^\top} \class{dl_d-h_1}{k_{j,i}}}{\sqrt{d_h}}\Big) \class{dl_d-h_1}{v_{j,i}},\qquad k_{j,\class{g}{i}} = \underbrace{\class{dl_d-h_d}{W^K_{\class{g}{i}}}}_{\mathclap{\text{head마다 다른 투영}}} \class{dl_d_1}{h_j}`), 1, 150],
      [tex(String.raw`\text{KV} / (\text{토큰} \cdot \text{layer}) = \sum_{i=1}^{n_h} \big(\underbrace{d_h}_{k_{j,i}} + \underbrace{d_h}_{v_{j,i}}\big) = \boxed{2\, n_h\, d_h}`), 2, 110]],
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
    c += T(x + 120, 440, '읽는 원소 ' + 16 * (t + 1) + '개', { z: 19, b: 800, c: t ? 'ink' : 'mute' });
    cols += Gs(t, c, .1);
  }
  const kvl = [0, 1, 2, 3].map((t) => T(110 + t * 300 + 70, 400, 'K', { z: 16, c: 'mute' }) + T(110 + t * 300 + 196, 400, 'V', { z: 16, c: 'mute' })).join('');
  const n = NS([['e', '통제 비교(base 65M, EN-DE newstest2013 dev): head 수만 바꾸면 single head가 최고 설정보다 BLEU 0.9 낮고, ' + tex(String.raw`h = 32\ (d_k = 16)`) + '로 너무 쪼개도 떨어집니다'],
    ['l', '생성 때는 매 스텝 모든 layer · 모든 head의 누적 K/V를 다시 읽고, 이 cache는 문맥 길이 × layer 수만큼 쌓입니다']], [840, 840]);
  slides.push({ part: 'p2', sub: 'MHA: decode', title: '그 결과 decode 한 스텝마다 새 query가\n**모든 head의 누적 K/V를 다시 읽습니다**', short: 'MHA decode', steps: 3,
    cues: [],
    foot: foot(paper('Attention Is All You Need', 2017, '1706.03762') + ', Table 3 (A). 그림은 장난감 예시: ' + tex(String.raw`n_h = 4,\ d_h = 2`) + ', 읽는 원소 ' + tex(String.raw`= 2 \cdot n_h \cdot d_h \cdot t = 16t`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: n.top - 372, d: .2, cls: 'gl', head: '토큰이 하나씩 생성될 때 head마다 무엇을 읽나?' }, svs(350, 76, 1320, 460, .74, lanes + kvl + cols)) + n.html });
}
{
  const fig = sv(1170, 100, 470, 460,
    Gs(0, T(0, 20, 'MHA: K 텐서', { a: 'start', z: 19, b: 800 })
      + [0, 1, 2, 3].map((i) => B(i * 14, 40 + i * 10, 150, 70, SUB, 'var(--soft)', 6)).join('') + dimsvg(117, 180, ['b', 'h', 'm', 'k'], 22))
    + Gs(1, AR(198, 105, 260, 105, NEW) + T(264, 20, 'MQA: K 텐서', { a: 'start', z: 19, b: 800, c: 'g' })
      + B(264, 70, 150, 70, NEW, 'var(--gs)', 6) + dimsvg(339, 180, ['b', 'm', 'k'], 22) + ML(339, 220, ['head 축 ', tex(String.raw`h \to 1`)], { z: 18, c: 'g' })));
  drv({ part: 'p2', sub: 'MQA: 유도', short: 'MQA 유도', steps: 3,
    title: 'batch를 키워도 K/V 재로드 항은 남아서\n**K/V의 head 첨자를 지워 한 벌을 공유**했습니다',
    head: 'MHA 식에서 무엇 하나를 지웠나?',
    nar: [['p', 'incremental decoding의 메모리 접근/연산 비는 ' + tex(String.raw`\Theta(n/d + 1/b)`) + '입니다. batch를 키우면 가중치 항 ' + tex(String.raw`1/b`) + '는 줄지만 K/V 재로드에서 오는 ' + tex(String.raw`n/d`) + ' 항은 남습니다'],
      ['i', 'query head는 그대로 두고 K/V만 한 벌로 공유하면 head마다 다른 질문을 던지는 구조는 남고, 다시 읽는 바이트만 ' + tex(String.raw`h`) + '배 줄어듭니다']],
    rows: [[tex(String.raw`\text{logit}_{t,i,j} = \class{dl_1_d-h}{q_{t,i}^\top} \class{dl_d-h_1}{k_{j,\class{am}{i}}},\qquad \texttt{einsum("bhk,bhmk->bhm")}`), 0, 100],
      [tex(String.raw`\text{logit}_{t,i,j} = \class{dl_1_d-h}{q_{t,i}^\top} \class{dl_d-h_1}{\class{g}{k_j}},\;\; k_j = \class{dl_d-h_d}{W^K} \class{dl_d_1}{h_j},\qquad \texttt{einsum("bhk,bmk->bhm")}`), 1, 100],
      [tex(String.raw`\text{KV} / (\text{토큰} \cdot \text{layer}) = 2\, \class{am}{n_h}\, d_h \;\longrightarrow\; \boxed{2\, d_h}`), 2, 70],
      [tex(String.raw`\frac{\text{메모리 접근}}{\text{연산}} = \Theta\Big(\frac{n}{d} + \frac{1}{b}\Big) \;\longrightarrow\; \Theta\Big(\frac{1}{d} + \frac{n}{d\,\class{g}{h}} + \frac{1}{b}\Big)`), 3, 110]],
    z: 25, top: 84, fig,
    cues: [cue('구현 주의', '공유 K를 ' + tex(String.raw`h`) + '번 복제해 MHA 커널에 넘기면 읽는 바이트가 MHA 수준으로 돌아갑니다')],
    foot: foot(paper('Fast Transformer Decoding: One Write-Head is All You Need', 2019, '1911.02150') + '. ' + tex(String.raw`n`) + ': 시퀀스 길이, ' + tex(String.raw`d`) + ': 모델 폭, ' + tex(String.raw`b`) + ': batch, ' + tex(String.raw`h`) + ': head 수.') });
}
{
  const panel = (mq) => { let s = [0, 1, 2, 3].map((i) => B(i * 96, 0, 80, 44, SUB, 'none', 6) + ML(i * 96 + 40, 30, [tex(String.raw`q_{t,1}`), tex(String.raw`q_{t,2}`), tex(String.raw`q_{t,3}`), tex(String.raw`q_{t,4}`)][i], { z: 18, c: 'amber' })).join('');
    if (mq) s += B(104, 170, 160, 70, NEW, 'var(--gs)', 8) + ML(184, 212, tex(String.raw`k_j, v_j`), { z: 20 }) + [0, 1, 2, 3].map((i) => AR(i * 96 + 40, 48, 184 + (i - 1.5) * 30, 166, NEW, 2)).join('') + T(184, 276, 'KV 1벌', { z: 18, b: 800, c: 'g' });
    else s += [0, 1, 2, 3].map((i) => B(i * 96, 170, 80, 70, 'var(--soft2)', 'var(--soft)', 8) + ML(i * 96 + 40, 212, tex(String.raw`k, v`), { z: 18 }) + AR(i * 96 + 40, 48, i * 96 + 40, 166, SUB, 2)).join('') + T(184, 276, 'KV 4벌', { z: 18, b: 800 });
    return s; };
  const R = [['TPUv2', 'MHA', 'MQA'], ['학습', '13.2 μs', '13.0 μs'], ['greedy', '46 μs', '3.8 μs'], ['beam-4', '203 μs', '32 μs']];
  slides.push({ part: 'p2', sub: 'MQA', title: 'head 축소 대안보다 품질을 지키며\n**greedy decode는 46 → 3.8 μs**입니다', short: 'MQA',
    cues: [],
    foot: foot(paper('Fast Transformer Decoding', 2019, '1911.02150') + ', Table 1 · 2 · 3. 속도는 TPUv2 8코어, batch 1024, 원 · 목표 길이 128(128로 padding), incremental 단계만. ' + tex(String.raw`46 / 3.8 = 12.1`) + '배.'),
    body: eqCard(352, [['MHA', tex(String.raw`\text{토큰당 KV} = 2 \cdot n_h \cdot d_h \cdot L \cdot b`)], ['MQA', tex(String.raw`\text{토큰당 KV} = 2 \cdot \class{g}{1} \cdot d_h \cdot L \cdot b`)]], .2, 1180)
      + cardS({ x: 120, y: 540, w: 380, h: 400, d: .35, head: 'MHA: head마다 K/V' }, svs(30, 96, 400, 300, .8, panel(0)))
      + cardS({ x: 515, y: 540, w: 380, h: 400, d: .45, cls: 'gl', head: 'MQA: 모든 head가 한 벌' }, svs(30, 96, 400, 300, .8, panel(1)))
      + table(910, 540, [150, 115, 105], R, 94, 20, (i, j) => j === 2 && i > 1, .55)
      + NE('통제 비교(WMT14 EN-DE, 총 파라미터 211M로 맞춤): dev BLEU가 MHA 26.7, MQA 26.5이고, 같은 cache 절감을 head 수 · ' + tex(String.raw`d_k`) + ' 축소로 얻으면 25.8~26.2입니다. Billion Word(192M) dev PPL도 29.9 · 30.2 · 30.9~31.2',
        '모든 head가 같은 K/V를 봐 품질이 조금 떨어지고, 200M · 길이 128에서만 검증했습니다. head 축은 1에서 더 줄일 수 없습니다') });
}
{
  const fig = sv(1170, 96, 470, 460,
    Gs(1, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => B(i * 56, 0, 44, 40, SUB, 'none', 6) + T(i * 56 + 22, 27, String(i + 1), { z: 16, c: 'amber' })).join('')
      + [0, 1].map((g) => B(g * 224 + 30, 150, 160, 60, NEW, 'var(--gs)', 8) + ML(g * 224 + 110, 188, (g ? tex(String.raw`k_{j,2}, v_{j,2}`) : tex(String.raw`k_{j,1}, v_{j,1}`)), { z: 19 })
        + [0, 1, 2, 3].map((k) => AR(g * 224 + k * 56 + 22, 44, g * 224 + 110 + (k - 1.5) * 24, 146, NEW, 1.5)).join('')).join('')
      + ML(224, 250, [tex(String.raw`n_h = 8,\ G = 2`)], { z: 19, c: 'g' }))
    + Gs(3, ML(0, 330, ['mean-pool: ', tex(String.raw`W^K_1 = \tfrac{1}{4}(W^K_1 + \dots + W^K_4)`)], { a: 'start', z: 18, c: 'mute' })
      + ML(0, 370, [tex(String.raw`\alpha = 0.05`), ': 원래 사전학습 step의 5%'], { a: 'start', z: 18, c: 'mute' })));
  drv({ part: 'p2', sub: 'GQA: 유도', short: 'GQA 유도', steps: 3,
    title: 'MQA는 품질을 잃고 따로 학습해야 해서\n**KV head를 ' + tex(String.raw`G`) + '개로 두고 MHA를 변환**했습니다',
    head: 'MHA와 MQA 사이를 어떻게 잇나?',
    nar: [['p', 'MQA는 품질 저하와 학습 불안정을 낳고, 품질용 · 추론용 모델을 따로 학습하기도 어렵습니다. head가 많은 큰 모델일수록 한 벌로 줄이는 것은 지나칩니다'],
      ['i', 'MHA checkpoint의 K/V head를 평균 풀링하면 원래 정보를 가장 많이 남긴 채 ' + tex(String.raw`G`) + '개 그룹으로 바꿀 수 있고, 원래 사전학습의 5%만 더 학습하면 적응합니다']],
    rows: [[tex(String.raw`k_{j,i} = \class{dl_d-h_d}{W^K_i} \class{dl_d_1}{h_j}\ \ (\text{MHA}),\qquad k_j = \class{dl_d-h_d}{W^K} \class{dl_d_1}{h_j}\ \ (\text{MQA})`), 0, 96],
      [tex(String.raw`k_{j,\class{g}{g(i)}} = \class{dl_d-h_d}{W^K_{g(i)}} \class{dl_d_1}{h_j},\quad g(i) = \Big\lceil \frac{i\, G}{n_h} \Big\rceil,\quad G = n_h\ (\text{MHA}),\;\; G = 1\ (\text{MQA})`), 1, 108],
      [tex(String.raw`\text{KV} / (\text{토큰} \cdot \text{layer}) = 2\, \class{g}{G}\, d_h`), 2, 64],
      [tex(String.raw`W^K_g \leftarrow \underbrace{\frac{1}{|S_g|} \sum_{i \in S_g} W^K_i}_{\text{MHA checkpoint의 mean-pool}},\quad \text{이어서 } \alpha = 0.05 \text{ 만큼 uptraining}`), 3, 110]],
    z: 23, top: 84, fig, fk: .85, cues: [],
    foot: foot(paper('GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints', 2023, '2305.13245') + '. ' + tex(String.raw`S_g`) + ': 그룹 ' + tex(String.raw`g`) + '에 속한 query head 집합.') });
}
{
  /* T5-XXL, 같은 5% uptraining 뒤 샘플당 추론 시간과 평균 점수(GQA 원문 Table 1) */
  const ROWS = [['MHA-XXL', 1.51, 47.2, 'var(--soft2)'], ['GQA-8-XXL', 0.28, 47.1, NEW], ['MQA-XXL', 0.24, 46.6, SUB]];
  const g = T(170, 16, '샘플당 추론 시간 (막대) · 평균 점수', { a: 'start', z: 17, c: 'mute' })
    + ROWS.map((r, i) => hbar(170, 40 + i * 80, 560, 50, r[1], 1.51, r[3], r[0], r[1].toFixed(2) + ' s · 평균 ' + r[2])).join('');
  slides.push({ part: 'p2', sub: 'GQA', title: 'GQA-8은 MHA 품질에 0.1점 차이로 다가가며\n**MQA에 가까운 속도**를 냅니다', short: 'GQA',
    cues: [cue('TP 배치', 'MQA의 KV 1벌은 TP rank마다 복제되지만 GQA는 그룹 단위로 나뉩니다')],
    foot: foot(KT(paper('GQA', 2023, '2305.13245') + ', Table 1 · Figure 4. TPUv4, 평균은 요약 · 번역 · QA 과제 평균. Llama-3-70B(' + tex(String.raw`n_h = 64,\ d_h = 128,\ L = 80`) + ', BF16)에 적용하면 토큰당 KV ' + tex(String.raw`= 2 \cdot 8 \cdot 128 \cdot 80 \cdot 2 = 320`) + ' KiB로 MHA의 1/8.')),
    body: eqCard(352, [['MHA · MQA', tex(String.raw`\text{토큰당 KV} = 2 \cdot n_h \cdot d_h \cdot L \cdot b\ \ \text{또는}\ \ 2 \cdot 1 \cdot d_h \cdot L \cdot b`)], ['GQA', tex(String.raw`\text{토큰당 KV} = 2 \cdot \class{g}{G} \cdot d_h \cdot L \cdot b`)]], .2, 1180)
      + cardS({ x: 120, y: 540, w: 1180, h: 400, d: .35, cls: 'gl', head: 'T5-XXL에서 KV head 수만 바꾸면 속도와 품질은?' }, sv(40, 100, 1100, 280, g))
      + NE('통제 비교(T5-XXL, 같은 5% uptraining, TPUv4): 평균 점수 / 샘플당 시간이 MHA 47.2 / 1.51 s, MQA 46.6 / 0.24 s, GQA-8 47.1 / 0.28 s입니다. 변환 초기화는 mean-pool > 첫 head > random(T5-Large)',
        'encoder-decoder T5에서만 검증했고 scratch 학습과 비교하지 않았습니다. head를 묶는 한 품질 대가가 남습니다(DeepSeek-V2 7B dense: MMLU MHA 45.2, GQA-8 41.2, MQA 37.9)') });
}

/* ---------- PART 3 채널 축 ---------- */
mapSlide(MAPCFG, 'p3', 3, '채널 축 갈래는 head 수를 두고\n**K · V 투영과 cache 행의 폭**을 줄였습니다', '채널 지도');
/* MLA는 통념을 뒤집은 논문이라 첫 장에 통념(Table 8)과 반례(Table 9)를 나란히 둔다. "통념"은 원문의 말이 아니라 Table 8이 세운 전제다 */
{
  const t8 = T(170, 16, 'MMLU', { a: 'start', z: 17, c: 'mute' })
    + [['MHA', 45.2, 'var(--soft2)'], ['GQA-8', 41.2, SUB], ['MQA', 37.9, SUB]].map((r, i) => hbar(170, 36 + i * 70, 260, 46, r[1], 50, r[2], r[0], r[1].toFixed(1))).join('');
  const R9 = [['attention만 바꿈', 'KV 원소', 'MMLU', 'BBH'], ['Large MHA', '860.2K', '57.5', '46.6'], ['Large MLA', '34.6K (4%)', '59.0', '50.7'], ['Small MHA', '110.6K', '48.7', '37.9'], ['Small MLA', '15.6K (14%)', '50.0', '39.0']];
  slides.push({ part: 'p3', sub: 'MLA: 통념과 반례', short: 'MLA 통념',
    title: '통념: KV를 줄이면 품질을 내준다\n→ MLA: **같은 MoE에서 KV 4%로도** MHA보다 높습니다', cues: [],
    foot: foot(paper('DeepSeek-V2', 2024, '2405.04434') + ', Table 8(App. D.1) · Table 9(App. D.2). Large MoE 250B · 420B 토큰, Small MoE 16B · 1.33T 토큰. 비율 ' + tex(String.raw`34.6/860.2 = 4.0\%,\ 15.6/110.6 = 14.1\%`) + '.'),
    body: cardS({ x: 120, y: 352, w: 520, h: 470, d: .2, head: '통념: head를 묶으면 품질이 떨어진다' }, inner(30, 84, 460, 19, 'Table 8: 7B dense, 1.33T 토큰, 나머지 구조 동일', 'b5 m') + sv(30, 150, 460, 250, t8))
      + cardS({ x: 660, y: 352, w: 640, h: 470, d: .3, cls: 'gl', head: '반례: attention만 MHA → MLA (Table 9)' }, tbody([190, 150, 110, 110], R9, 70, 20, (i, j) => i % 2 === 0 && i > 0 && j > 0, 84))
      + cardS({ x: 120, y: 842, w: 1180, h: 98, d: .5 }, inner(30, 16, 1120, 19, '"통념"은 원문의 말이 아닙니다(Table 8이 세운 전제). Small MoE의 C-Eval은 51.6 → 50.9로 낮아졌습니다', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'GQA · MQA는 KV를 줄이지만 같은 7B dense · 1.33T 토큰에서 MMLU가 MHA 45.2 → GQA 41.2 → MQA 37.9로 떨어집니다. MHA는 긴 문맥 · 큰 batch에서 cache가 먼저 메모리 한계에 닿습니다'],
        ['i', 'head별 K/V는 낮은 차원 부분공간에서 재구성할 수 있으므로 <b class="g">latent 하나만 저장</b>하고, 복원 행렬은 query · 출력 쪽으로 흡수해 decode 때 추가 복원 없이 읽습니다']]) });
}
{
  const box = (x, y, w, h, l, s, c, f, lc) => B(x, y, w, h, c || 'var(--soft2)', f || 'var(--soft)', 8) + ML(x + w / 2, y + h / 2 + 7, l, { z: 21, c: lc }) + (s ? ML(x + w + 12, y + h / 2 + 7, s, { a: 'start', z: 17, c: 'mute' }) : '');
  const fig = sv(1170, 86, 470, 480,
    Gs(0, box(150, 0, 130, 50, tex(String.raw`h_j`)) + dimsvg(292, 33, ['d', '1'], 22, 'start')
      + AR(215, 54, 215, 116, 'var(--mute)', 2) + ML(232, 84, tex(String.raw`W^K_i, W^V_i`), { a: 'start', z: 17, c: 'mute' }))
    + Gs(1, '<rect x="-10" y="60" width="490" height="60" style="fill:var(--bg);opacity:.62"/>' + box(150, 120, 130, 56, tex(String.raw`c_j`), null, NEW, 'var(--gs)') + dimsvg(292, 156, ['d-c', '1'], 22, 'start')
      + ML(215, 210, '이것만 저장', { z: 17, c: 'g', b: 800 }) + AR(215, 54, 215, 116, NEW, 2.5) + ML(205, 92, tex(String.raw`W^{DKV}`), { a: 'end', z: 17, c: 'g' })
      + AR(190, 222, 110, 300, 'var(--mute)', 2) + AR(240, 222, 320, 300, 'var(--mute)', 2) + ML(118, 258, tex(String.raw`W^{UK}_i`), { a: 'end', z: 17, c: 'mute' }) + ML(312, 258, tex(String.raw`W^{UV}_i`), { a: 'start', z: 17, c: 'mute' })
      + [2, 1, 0].map((k) => B(20 + k * 10, 304 - k * 10, 150, 50, 'var(--mute)', 'var(--bg)', 6) + B(260 + k * 10, 304 - k * 10, 150, 50, 'var(--mute)', 'var(--bg)', 6)).join('')
      + ML(95, 336, tex(String.raw`k^C_{j,i}`), { z: 19 }) + ML(335, 336, tex(String.raw`v^C_{j,i}`), { z: 19 })
      + ML(215, 420, [tex(String.raw`n_h = 128`), ' head × ', tex(String.raw`d_h = 128`)], { z: 17, c: 'mute' }) + ML(215, 450, '필요할 때 복원', { z: 17, c: 'mute' })));
  drv({ part: 'p3', sub: 'MLA: 유도 ①', short: 'MLA 유도 1', steps: 2,
    title: 'head를 묶지 않고 줄이려고 K와 V를\n**저랭크 latent ' + tex(String.raw`c_j`) + ' 하나로 함께 압축**합니다',
    head: 'head를 줄이지 않고 저장량을 줄이려면?',
    rows: [[tex(String.raw`k_{j,i} = \class{dl_d-h_d}{W^K_i} \class{dl_d_1}{h_j},\quad v_{j,i} = \class{dl_d-h_d}{W^V_i} \class{dl_d_1}{h_j} \;\;\Longrightarrow\;\; \text{저장 } 2\, n_h d_h`), 0, 155],
      [tex(String.raw`\class{g}{c_j = \class{dl_d-c_d}{W^{DKV}} \class{dl_d_1}{h_j}},\quad k^C_{j,i} = \class{dl_d-h_d-c}{\class{g}{W^{UK}_i}} \class{dl_d-c_1}{c_j},\quad v^C_{j,i} = \class{dl_d-h_d-c}{\class{g}{W^{UV}_i}} \class{dl_d-c_1}{c_j}`), 1, 165],
      [tex(String.raw`\text{저장} = \underbrace{c_j}_{d_c\, =\, 512} \quad \text{vs} \quad \underbrace{2\, n_h d_h}_{2 \cdot 128 \cdot 128\, =\, 32{,}768}`), 2, 130]],
    z: 29, top: 96, fig,
    cues: [cue('질문', '저장은 줄었지만 decode 때마다 ' + tex(String.raw`c_j`) + '에서 K, V를 복원하면 계산이 늘어납니다')],
    foot: foot(paper('DeepSeek-V2', 2024, '2405.04434') + '. DeepSeek-V2 설정: ' + tex(String.raw`n_h = 128,\ d_h = 128,\ d_c = 512`) + ', hidden 5120.') });
}
{
  const fig = sv(1170, 90, 470, 470,
    Gs(0, T(0, 18, '복원해서 읽기', { a: 'start', z: 19, b: 800, c: 'amber' })
      + [0, 1, 2, 3].map((j) => B(j * 60, 36, 48, 40, NEW, 'var(--gs)', 6) + AR(j * 60 + 24, 80, j * 60 + 24, 114, 'var(--mute)', 1.5) + B(j * 60, 118, 48, 40, SUB, 'none', 6)).join('')
      + ML(250, 64, tex(String.raw`c_j`), { a: 'start', z: 19, c: 'g' }) + ML(250, 146, [tex(String.raw`k^C_{j,i}`), ' (토큰마다 계산)'], { a: 'start', z: 17, c: 'amber' }))
    + Gs(1, '<rect x="-10" y="0" width="490" height="180" style="fill:var(--bg);opacity:.62"/>' + T(0, 228, '흡수해서 읽기', { a: 'start', z: 19, b: 800, c: 'g' })
      + B(0, 250, 70, 44, SUB, 'none', 6) + ML(35, 280, tex(String.raw`q_{t,i}`), { z: 18, c: 'amber' }) + AR(74, 272, 120, 272, 'var(--mute)', 2)
      + B(126, 250, 90, 44, NEW, 'var(--gs)', 6) + ML(171, 280, tex(String.raw`\tilde q_{t,i}`), { z: 18 }) + ML(171, 320, '한 번만 계산', { z: 16, c: 'g' }))
    + Gs(2, [0, 1, 2, 3].map((j) => B(250 + j * 56, 250, 46, 44, NEW, 'var(--gs)', 6) + ML(273 + j * 56, 280, tex(String.raw`c`), { z: 17 })).join('') + AR(220, 272, 246, 272, NEW, 2)
      + ML(360, 320, [tex(String.raw`c_j`), '를 그대로 읽음'], { z: 16, c: 'g' }))
    + Gs(3, ML(235, 400, ['head 128개가 ', tex(String.raw`c_j`), ' 한 벌을 공유'], { z: 19, b: 800, c: 'g' }) + ML(235, 432, ['= KV head 1벌, 폭 ', tex(String.raw`d_c`), '인 MQA'], { z: 17, c: 'mute' })));
  drv({ part: 'p3', sub: 'MLA: 유도 ② 흡수', short: 'MLA 유도 2', steps: 3,
    title: '복원 행렬을 query와 출력 쪽에 흡수하면\n**decode는 ' + tex(String.raw`c_j`) + '를 바로 읽는 MQA 꼴**입니다',
    head: '행렬곱 순서를 바꾸면 복원이 어디로 가나?',
    rows: [[tex(String.raw`q_{t,i}^\top k^C_{j,i} = \class{dl_1_d-h}{q_{t,i}^\top} \class{dl_d-h_d-c}{\class{am}{W^{UK}_i}}\, \class{dl_d-c_1}{c_j}`), 0, 104],
      [tex(String.raw`\class{dl_1_d-h}{q_{t,i}^\top} \class{dl_d-h_1}{k^C_{j,i}} = \big(\underbrace{\class{g}{\class{dl_d-c_d-h}{W^{UK\top}_i} \class{dl_d-h_1}{q_{t,i}}}}_{\tilde q_{t,i}\, \in\, \mathbb{R}^{d_c}:\ \text{query 쪽에 흡수}}\big)^{\!\top} \class{dl_d-c_1}{c_j}`), 1, 180],
      [tex(String.raw`W^O_i\, \class{dl_d-h_1}{o_{t,i}} = W^O_i \sum_j a_{t,i,j}\, \class{dl_d-h_d-c}{W^{UV}_i} \class{dl_d-c_1}{c_j} = \underbrace{\class{g}{(W^O_i W^{UV}_i)}}_{\text{출력 쪽에 흡수}} \sum_j a_{t,i,j}\, \class{dl_d-c_1}{c_j}`), 2, 150],
      [tex(String.raw`\Longrightarrow\ \text{모든 head가 같은 } c_j \text{ 를 읽음}`), 3, 70]],
    z: 26, top: 90, fig, cues: [],
    foot: foot(paper('DeepSeek-V2', 2024, '2405.04434') + '. ' + tex(String.raw`a_{t,i,j}`) + ': head ' + tex(String.raw`i`) + '의 attention 가중치, ' + tex(String.raw`W^O_i`) + ': 출력 투영에서 head ' + tex(String.raw`i`) + ' 몫.') });
}
{
  const seg = (x, y, w, c, f, l, lc) => B(x, y, w, 46, c, f, 4) + ML(x + w / 2, y + 30, l, { z: 17, c: lc });
  const fig = sv(1170, 92, 470, 470,
    Gs(1, T(0, 18, 'query·key 한 head', { a: 'start', z: 18, b: 800 })
      + seg(0, 34, 300, 'var(--soft2)', 'var(--soft)', tex(String.raw`q^C_{t,i}`)) + seg(306, 34, 150, NEW, 'var(--gs)', tex(String.raw`q^R_{t,i}`), 'g')
      + seg(0, 96, 300, 'var(--soft2)', 'var(--soft)', tex(String.raw`k^C_{j,i}`)) + seg(306, 96, 150, NEW, 'var(--gs)', tex(String.raw`k^R_j`), 'g')
      + T(380, 168, 'RoPE · head 공유', { z: 16, c: 'g', b: 700 }))
    + Gs(3, T(0, 250, '토큰당 저장 (layer 하나)', { a: 'start', z: 18, b: 800 })
      + seg(0, 266, 360, 'var(--soft2)', 'var(--soft)', [tex(String.raw`c_j`), ' 512']) + seg(366, 266, 90, NEW, 'var(--gs)', '64')
      + ML(410, 344, tex(String.raw`k^R_j`), { z: 17, c: 'g' }) + ML(228, 390, '= 576 원소', { z: 22, b: 800, c: 'g' })));
  drv({ part: 'p3', sub: 'MLA: 유도 ③ RoPE', short: 'MLA 유도 3', steps: 3,
    title: 'RoPE 회전은 흡수 자리를 막으므로\n**위치 성분을 따로 떼어** 함께 저장합니다',
    head: 'key에 RoPE를 걸면 흡수가 왜 깨지나?',
    rows: [[tex(String.raw`(R_t q_{t,i})^\top R_j W^{UK}_i c_j = \class{dl_1_d-h}{q_{t,i}^\top} \underbrace{\class{dl_d-h_d-h}{\class{am}{R_{j-t}}}}_{\mathclap{\text{토큰 쌍마다 다른 회전}}} \class{dl_d-h_d-c}{W^{UK}_i}\, \class{dl_d-c_1}{c_j} \;\Rightarrow\; \text{고정 행렬로 흡수 불가}`), 0, 172],
      [tex(String.raw`q_{t,i} = [\,q^C_{t,i};\ \class{g}{q^R_{t,i}}\,],\quad k_{j,i} = [\,k^C_{j,i};\ \class{g}{k^R_j}\,],\quad \class{g}{k^R_j = \mathrm{RoPE}(\class{dl_d-h~R_d}{W^{KR}} \class{dl_d_1}{h_j})}`), 1, 110],
      [tex(String.raw`q_{t,i}^\top k_{j,i} = \underbrace{\class{dl_1_d-c}{\tilde q_{t,i}^\top} \class{dl_d-c_1}{c_j}}_{\text{흡수 그대로}} + \underbrace{\class{dl_1_d-h~R}{q^{R\top}_{t,i}}\, \class{dl_d-h~R_1}{k^R_j}}_{\text{RoPE는 여기만}}`), 2, 150],
      [tex(String.raw`\text{저장} = d_c + d_h^R = 512 + 64 = \boxed{576}`), 3, 70]],
    z: 26, top: 90, fig, cues: [],
    foot: foot(paper('DeepSeek-V2', 2024, '2405.04434') + '. ' + tex(String.raw`R_t`) + ': 위치 ' + tex(String.raw`t`) + '의 RoPE 회전 행렬, ' + tex(String.raw`R_t^\top R_j = R_{j-t}`) + '. ' + tex(String.raw`d_h^R = 64`) + '.') });
}
{
  /* 칸 너비는 원소 수에 비례: 토큰당 · layer당 32,768 원소 = 760px */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const am = (x, y, w, h) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" style="fill:' + SUB + ';fill-opacity:.3;stroke:' + SUB + ';stroke-width:1.5"/>';
  const heads = (x0) => Array.from({ length: 16 }, (_, i) => am(x0 + i * 23.75, 60, 21.75, 56)).join('');
  const B1 = lt(30, 'layer 하나 · 토큰 하나가 남기는 cache') + heads(24) + heads(404)
    + T(214, 146, 'K: 128 head × 128', { z: 18, b: 700, c: 'amber' }) + T(594, 146, 'V: 128 head × 128', { z: 18, b: 700, c: 'amber' })
    + lt(210, '2 · 128 · 128 = 32,768 원소', 'amber', 21) + lt(246, 'decode마다 모든 head의 K와 V를 다시 읽음') + lt(330, 'Table 9 Large MoE: KV 860.2K 원소', 'ink', 21);
  const A1 = lt(30, 'layer 하나 · 토큰 하나가 남기는 cache') + kc(24, 60, 760, 56, 'x') + kc(24, 60, 12, 56, 'a') + kc(38, 60, 3, 56, 'a')
    + ML(56, 96, [tex(String.raw`c_j`), ' 512 + ', tex(String.raw`k^R_j`), ' 64만 저장, 점선 자리는 비움'], { a: 'start', z: 19, c: 'g' })
    + lt(146, 'head 128개는 그대로')
    + lt(210, '512 + 64 = 576 원소', 'g', 21) + ML(24, 246, [tex(String.raw`W^{UK}`), '는 query 쪽, ', tex(String.raw`W^{UV}`), '는 출력 쪽으로 흡수'], { a: 'start', z: 18, c: 'mute' })
    + lt(330, 'Table 9 Large MoE: KV 34.6K 원소 (4%)', 'ink', 21);
  principle({ part: 'p3', sub: 'MLA: 저장과 흡수', short: 'MLA 그림',
    title: 'head는 128개 그대로 두고 저장만 latent로 바꾸면\n**토큰당 cache가 32,768 → 576 원소**입니다', metric: 'MMLU, Large MoE (클수록 좋음)',
    B: { h: 'MHA: head마다 K와 V를 저장', fig: B1, v: 57.5, t: '57.5' }, A: { h: 'MLA: latent와 RoPE key만 저장', fig: A1, v: 59.0, t: '59.0' },
    keep: 'MoE의 나머지 구조, 규모(250B)와 학습 토큰(420B)은 그대로이고 attention만 MHA → MLA로 바꿨습니다',
    foot: foot(paper('DeepSeek-V2', 2024, '2405.04434') + ', Table 9(App. D.2). 그림은 DeepSeek-V2 설정(' + tex(String.raw`n_h = d_h = 128`) + ')의 layer 하나이고 칸 너비는 원소 수에 비례(K 칸 하나 = head 8개). 막대는 같은 표의 Large MoE이고 0에서 시작.') });
}
{
  const ROWS = [['MHA', 32768, 'var(--soft2)', 'ink'], ['GQA-8', 2048, 'var(--soft2)', 'ink'], ['MLA', 576, NEW, 'g'], ['MQA', 256, SUB, 'ink']];
  const g = ROWS.map((r, i) => { const w = Math.max(r[1] / 32768 * 1000, 4), y = 20 + i * 76;
    return T(0, y + 34, r[0], { a: 'start', z: 21, b: 800, c: r[3] }) + '<rect x="130" y="' + y + '" width="' + w.toFixed(1) + '" height="50" rx="6" style="fill:' + r[2] + '"/>'
      + T(w > 600 ? 110 + w : 146 + w, y + 34, r[1].toLocaleString('en-US') + ' 원소', { a: w > 600 ? 'end' : 'start', z: 20, b: 700, c: r[3] }); }).join('');
  slides.push({ part: 'p3', sub: 'MLA', title: 'MLA의 토큰당 cache는 MHA의 1/57이고\n**GQA 2.25그룹과 같은 크기**입니다', short: 'MLA',
    cues: [],
    foot: foot(paper('DeepSeek-V2', 2024, '2405.04434') + ', Table 9. 같은 ' + tex(String.raw`n_h = d_h = 128`) + '에서 계산: MHA ' + tex(String.raw`2 \cdot 128 \cdot 128`) + ', GQA-8 ' + tex(String.raw`2 \cdot 8 \cdot 128`) + ', MQA ' + tex(String.raw`2 \cdot 128`) + '. ' + tex(String.raw`32{,}768 / 576 = 56.9`) + ', ' + tex(String.raw`576 = 2 \cdot 2.25 \cdot 128`) + '.'),
    body: eqCard(352, [['GQA', tex(String.raw`\text{토큰당 KV} = 2 \cdot G \cdot d_h \cdot L \cdot b`)], ['MLA', tex(String.raw`\text{토큰당 KV} = \class{g}{(d_c + d_h^R)} \cdot L \cdot b`)]], .2, 1180)
      + cardS({ x: 120, y: 540, w: 1180, h: 400, d: .35, cls: 'gl', head: 'DeepSeek-V2 설정에서 토큰당 · layer당 저장하는 원소 수는?' }, svs(40, 90, 1300, 320, .82, g))
      + NE('통제 비교(attention만 MHA ↔ MLA, MoE 두 규모): Small 16B · 1.33T 토큰은 KV 110.6K → 15.6K 원소에서 MMLU 48.7 → 50.0, Large 250B · 420B 토큰은 860.2K → 34.6K에서 MMLU 57.5 → 59.0',
        '저랭크 latent가 어느 head · layer · task에서 손실을 내는지 진단하지 않았습니다. 엔트리 크기 한 축만 줄여 모든 layer가 모든 토큰의 576원소를 그대로 저장합니다') });
}
{
  const strip = (y, lab, rot, c) => T(0, y + 30, lab, { a: 'start', z: 19, b: 800 }) + B(60, y, 300, 44, 'var(--soft2)', 'var(--soft)', 4) + T(210, y + 29, '384', { z: 17, c: 'mute' })
    + B(366, y, 100, 44, c, rot ? 'var(--gs)' : 'var(--soft)', 4) + T(416, y + 29, '128', { z: 17, c: rot ? 'g' : 'amber' });
  const fig = sv(1170, 96, 470, 470,
    Gs(1, strip(0, 'K', 1, NEW) + strip(60, 'V', 0, SUB) + T(416, 130, '회전', { z: 16, c: 'g', b: 700 }) + T(210, 130, '회전 없는 부분: K와 V가 같음', { z: 16, c: 'mute' }))
    + Gs(3, T(0, 220, '저장 행 (KV head 하나)', { a: 'start', z: 18, b: 800 })
      + B(0, 240, 290, 44, 'var(--soft2)', 'var(--soft)', 4) + T(145, 269, '384 공통', { z: 17 }) + B(296, 240, 80, 44, NEW, 'var(--gs)', 4) + T(336, 269, '128', { z: 17, c: 'g' })
      + B(382, 240, 80, 44, SUB, 'var(--soft)', 4) + T(422, 269, '128', { z: 17, c: 'amber' }) + T(231, 330, '640 / 1,024 원소', { z: 22, b: 800, c: 'g' })));
  drv({ part: 'p3', sub: 'Gemma 4 K = V: 유도', short: 'K=V 유도', steps: 3,
    title: '긴 문맥 KV 메모리를 줄이려 global layer에서\n**value를 key로 대신합니다**',
    head: 'K와 V가 같으면 무엇을 한 번만 저장하나?',
    nar: [['p', '보고서 §1: 문맥이 길어지면 KV cache 메모리가 폭발합니다. 막힌 지점을 수치로 보이지는 않습니다'],
      ['i', '보고서는 이유를 설명하지 않고 Kayyam et al. 2026을 인용합니다. 그 논문 초록: key와 value는 비슷한 표현 공간을 차지하고 attention은 저랭크로 동작해, Q만 따로 두면 K = V로도 품질이 유지됩니다(KV 50%↓, PPL +3.1%)']],
    rows: [[tex(String.raw`k_j = W^K h_j,\qquad v_j = \class{am}{W^V} h_j \qquad (\text{global layer})`), 0, 72],
      [tex(String.raw`\class{g}{v_j = k_j}\qquad (\text{보고서 표기 “values = keys”, E2B · E4B 제외})`), 1, 72],
      [tex(String.raw`p = 0.25:\quad d_h = 512 = \underbrace{128}_{\text{회전}} + \underbrace{384}_{\text{회전 없음}}`), 2, 100],
      [tex(String.raw`\text{저장 행} = \underbrace{384}_{\text{K·V 공통}} + \underbrace{128}_{k\ \text{회전분}} + \underbrace{128}_{v} = \boxed{640}\ \ \text{vs}\ \ \underbrace{1024}_{2 d_h}`), 3, 110]],
    z: 25, top: 88, fig, fk: .85, cues: [],
    foot: foot(paper('Gemma 4 Technical Report', 2026, '2607.02770') + ', §1 · §2. 1,024값 · 640값 행 크기와 ' + tex(String.raw`d_h = 512`) + '는 Storing the Gemma 4 K=V Cache Once, 2026, arXiv:2611.23035(원문 미확인). ' + tex(String.raw`384 + 128 + 128`) + ' 분해는 그 행 크기에서 거꾸로 맞춘 계산. Kayyam et al. 2026, Do Transformers Need Three Projections?, arXiv:2606.04032, 초록(300M, 10B 토큰).') });
}
{
  /* 5:1 local:global 배치에서 global layer만 cache 모양이 바뀐다 */
  const PAT = [0, 0, 0, 0, 0, 1];
  let st = PAT.map((gl, i) => { const y = i * 48; return B(0, y, 150, 38, gl ? NEW : 'var(--soft2)', gl ? 'var(--gs)' : 'var(--soft)', 5) + T(75, y + 26, gl ? 'global' : 'local', { z: 18, b: gl ? 800 : 500, c: gl ? 'g' : 'mute' })
    + (gl ? B(170, y + 4, 120, 30, NEW, 'var(--gs)', 4) + T(300, y + 26, 'N 토큰 전체 · 여기만 바뀜', { a: 'start', z: 17, b: 700, c: 'g' }) : B(170, y + 4, 60, 30, 'var(--soft2)', 'var(--soft)', 4) + T(240, y + 26, '창 크기만큼', { a: 'start', z: 17, c: 'mute' })); }).join('') + T(0, 6 * 48 + 30, '× 이 6층 묶음 반복', { a: 'start', z: 18, b: 700, c: 'mute' });
  const before = B(0, 0, 200, 70, 'var(--soft2)', 'var(--soft)', 6) + T(100, 44, 'K', { z: 22, b: 800 }) + B(210, 0, 200, 70, 'var(--soft2)', 'var(--soft)', 6) + T(310, 44, 'V', { z: 22, b: 800 }) + T(205, 110, '1,024 / KV head · 토큰', { z: 18, c: 'mute' });
  const after = B(0, 0, 256, 70, NEW, 'var(--gs)', 6) + T(128, 44, 'K = V 한 행', { z: 22, b: 800, c: 'g' }) + T(128, 110, '640 / KV head · 토큰', { z: 18, b: 700, c: 'g' });
  slides.push({ part: 'p3', sub: 'Gemma 4 K = V', title: 'K = V는 global layer에만 적용되고\n**보고서의 37.5%는 여러 기법을 합친 값**입니다', short: 'Gemma 4 K=V',
    cues: [cue('적용 범위', 'E2B · E4B는 K = V 대신 layer 사이 KV 공유를 씁니다')],
    foot: foot(paper('Gemma 4 Technical Report', 2026, '2607.02770') + ', Table 9 · Table 3. local:global = 5:1. 행 크기는 arXiv:2611.23035 기준(원문 미확인), ' + tex(String.raw`1.25 = 640/512`) + '. "최대 37.5%"는 §1이 KV 공유 · K=V를 포함한 기법 조합에 돌린 값.'),
    body: eqCard(352, [['MLA', tex(String.raw`\text{토큰당 KV} = (d_c + d_h^R) \cdot L \cdot b`)], ['Gemma 4 global', tex(String.raw`\text{토큰당 KV} = \class{g}{1.25} \cdot h_{kv} \cdot d_h \cdot L_{\text{global}} \cdot b\quad (2 \to 1.25)`)]], .2, 1180)
      + cardS({ x: 120, y: 540, w: 480, h: 400, d: .35, head: '어느 layer의 cache가 바뀌나?' }, svs(20, 92, 560, 330, .8, st))
      + cardS({ x: 620, y: 540, w: 680, h: 400, d: .5, cls: 'gl', head: 'global layer 하나의 cache 행은?' },
        svs(40, 120, 880, 140, .68, before + '<g transform="translate(434,10)">' + AR(0, 26, 84, 26, NEW) + '</g><g transform="translate(530,0)">' + after + '</g>')
        + inner(40, 270, 600, 20, '모델: 12B · 26B-A4B · 31B', 'b5 m'))
      + NE('통제 비교 없음(K=V만 떼어 품질 · 메모리를 잰 실험 없음). headline: 31B가 RULER 128K 96.4(Gemma 3 27B 66.0), LOFT 128K 79.5(8.6), thinking 없음. 32K int8 KV 추가분은 31B에서 +1.10 GB',
        '보고서에 한계 서술이 없습니다. 후속 연구(arXiv:2611.23035, 원문 미확인)는 공개 서빙 엔진이 이 layer에서도 K와 V를 따로 저장해 절감이 실현되지 않는다고 보고합니다') });
}

/* ---------- PART 4 layer 축 ---------- */
mapSlide(MAPCFG, 'p4', 4, 'layer 축 갈래는 layer마다 K · V를 쌓지 않고\n**다른 layer의 KV를 공유**합니다', 'layer 지도');
{
  const lay = (y, l, prod) => B(0, y, 140, 50, prod ? BLUE : 'var(--soft2)', prod ? 'var(--bs)' : 'var(--soft)', 6) + T(70, y + 32, 'layer ' + l, { z: 18, b: 700 })
    + (prod ? B(200, y + 4, 130, 42, BLUE, 'var(--bs)', 6) + ML(265, y + 32, tex(String.raw`K, V`), { z: 18, c: 'blue' }) + AR(142, y + 25, 196, y + 25, BLUE, 2) : '');
  const fig = sv(1170, 96, 470, 460,
    Gs(0, [4, 3, 2, 1].map((l, i) => lay(i * 80, l, 1)).join(''))
    + Gs(1, '<rect x="190" y="-6" width="160" height="62" style="fill:var(--bg);opacity:.78"/><rect x="190" y="154" width="160" height="62" style="fill:var(--bg);opacity:.78"/>'
      + AR(142, 25, 260, 82, NEW, 2.5) + AR(142, 185, 260, 242, NEW, 2.5)
      + T(0, 350, '위 layer는 아래 layer의 K, V를 읽음', { a: 'start', z: 16, c: 'g', b: 700 })
      + T(0, 380, '저장 4벌 → 2벌 (c = 2)', { a: 'start', z: 18, b: 800, c: 'g' })));
  drv({ part: 'p4', sub: 'CLA: 유도', short: 'CLA 유도', steps: 3,
    title: 'MQA로는 head 축을 더 줄일 수 없어서\n**인접 layer ' + tex(String.raw`c`) + '개가 K/V 한 벌을 공유**합니다',
    head: 'head 축과 별개로 layer 축에서 무엇을 공유하나?',
    nar: [['p', 'MQA는 head 축을 이미 1까지 줄였고, 같은 예산에서 더 줄이려 head 차원을 낮추면 perplexity가 오릅니다(1B: H128-MQA 13.54 → H64 13.81 → H32 14.37)'],
      ['i', '인접 layer 표현은 residual stream을 따라 조금씩 변해 앞 layer의 K/V가 다음 layer query에도 쓸 만하고, query · FFN은 layer마다 달라 계산이 같아지지 않습니다(이 이유의 원문 위치는 미확인)']],
    rows: [[tex(String.raw`\text{토큰당 KV} = \sum_{l=1}^{L} \underbrace{2\, h_{kv} d_h}_{\mathclap{\text{layer마다 자기 } K^{(l)}, V^{(l)}}} \cdot b`), 0, 104],
      [tex(String.raw`\text{layer } l:\ \mathrm{Attn}\big(q^{(l)}_t,\, K^{(\class{g}{p(l)})},\, V^{(\class{g}{p(l)})}\big),\quad p(l) = c \Big\lfloor \frac{l-1}{c} \Big\rfloor + 1`), 1, 80],
      [tex(String.raw`\text{토큰당 KV} = \class{g}{\Big\lceil \frac{L}{c} \Big\rceil} \cdot 2\, h_{kv} d_h \cdot b`), 2, 80],
      [tex(String.raw`\text{MQA-CLA2}:\ 2 \cdot 1 \cdot d_h \cdot \frac{L}{2} \cdot b = \frac{1}{2}\, \text{MQA}`), 3, 80]],
    z: 25, top: 88, fig, fk: .76, cues: [],
    foot: foot(paper('Reducing Transformer Key-Value Cache Size with Cross-Layer Attention', 2024, '2405.12981') + '. ' + tex(String.raw`p(l)`) + ': layer ' + tex(String.raw`l`) + '이 읽는 producer layer, query는 layer마다 자기 것.') });
}
{
  /* layer 4개로 줄인 개념도. 칸 너비는 head 차원에 비례(64 = 120px) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const am = (x, y, w, h, s) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" style="fill:' + SUB + ';fill-opacity:.3;stroke:' + SUB + ';stroke-width:2"/>' + T(x + w / 2, y + h / 2 + 6, s, { z: 17, b: 700 });
  const lay = (i) => { const y = 30 + (3 - i) * 66; return B(24, y, 120, 50, 'var(--soft2)', 'var(--soft)', 6) + T(84, y + 32, 'layer ' + (i + 1), { z: 17, b: 700 }); };
  const B2 = [0, 1, 2, 3].map((i) => lay(i) + am(180, 30 + (3 - i) * 66, 120, 50, 'K, V · 64')).join('')
    + T(480, 148, '저장: 4층 × 64', { a: 'start', z: 20, b: 800 }) + T(480, 180, '1B 모델 5,120 B / 토큰', { a: 'start', z: 17, b: 600, c: 'mute' })
    + lt(340, 'head 차원을 128 → 64로 줄여 cache를 절반으로', 'amber', 20);
  const A2 = [0, 1, 2, 3].map((i) => { const y = 30 + (3 - i) * 66;
    return lay(i) + (i % 2 ? kc(180, y, 240, 50, 'x') + T(300, y + 31, '아래 layer 것을 읽음', { z: 16, b: 600, c: 'mute' }) + L(420, y + 91, 444, y + 91, 'stroke:var(--g);stroke-width:2.5') + L(444, y + 91, 444, y + 25, 'stroke:var(--g);stroke-width:2.5') + AR(444, y + 25, 424, y + 25, NEW, 2.5)
      : kc(180, y, 240, 50, 'a', 'K, V · 128')); }).join('')
    + T(480, 148, '저장: 2층 × 128', { a: 'start', z: 20, b: 800 }) + T(480, 180, '1B 모델 5,120 B / 토큰', { a: 'start', z: 17, b: 600, c: 'mute' })
    + lt(340, 'head 차원 128을 지키고 KV를 가진 layer를 절반으로', 'g', 20);
  principle({ part: 'p4', sub: 'CLA: 같은 cache 예산', short: 'CLA 그림',
    title: '같은 5,120 B/토큰이면 head 차원을 반으로 줄이기보다\n**layer 둘이 K/V 한 벌을 나눠 쓰는 편**이 낫습니다', metric: '1B perplexity (작을수록 좋음)',
    B: { h: 'H64-MQA: layer마다 한 벌, head 차원 64', fig: B2, v: 13.81, t: '13.81' }, A: { h: 'CLA2: 2층이 한 벌, head 차원 128', fig: A2, v: 13.60, t: '13.60' },
    keep: '토큰당 cache 5,120 B, 1B 모델과 SlimPajama 30B 토큰 학습은 그대로이고 head 차원 대신 KV를 가진 layer 수를 절반으로 줄였습니다',
    foot: foot(paper('Cross-Layer Attention', 2024, '2405.12981') + ', Table 1. 그림은 layer 4개로 줄인 개념도이고 칸 너비는 head 차원에 비례. 막대는 같은 표의 1B 모델이고 0에서 시작. learning rate 튜닝 뒤(Table 3)는 H64-MQA 12.74, CLA2 12.43.') });
}
{
  const R = [['1B 모델', 'B / 토큰', 'PPL'], ['H128-MQA', '10,240', '13.54'], ['H64-MQA', '5,120', '13.81'], ['H128-MQA-CLA2', '5,120', '13.60']];
  const stack = (cla) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const y = (7 - i) * 40, prod = !cla || i % 2 === 0;
    return B(0, y, 120, 32, 'var(--soft2)', 'var(--soft)', 6) + T(60, y + 22, 'layer ' + (i + 1), { z: 16, b: 600 })
      + (prod ? B(150, y + 2, 70, 28, cla ? BLUE : 'var(--soft2)', cla ? 'var(--bs)' : 'var(--soft)', 5) + T(185, y + 22, 'KV', { z: 15, b: 700, c: cla ? 'blue' : 'ink' }) + L(122, y + 16, 148, y + 16, 'stroke:var(--mute);stroke-width:2')
        : '<path d="M122 ' + (y + 16) + ' C 136 ' + (y + 16) + ' 136 ' + (y + 56) + ' 148 ' + (y + 56) + '" style="fill:none;stroke:var(--g);stroke-width:2.5"/>'); }).join('');
  slides.push({ part: 'p4', sub: 'CLA', title: '같은 cache 예산이면 head 차원을 줄인 MQA보다\n**CLA2의 perplexity가 낮습니다**', short: 'CLA',
    cues: [],
    foot: foot(paper('Cross-Layer Attention', 2024, '2405.12981') + ', Table 1 · Table 3. 1B 모델, SlimPajama 30B 토큰. H128: head 차원 128.'),
    body: eqCard(352, [['MQA', tex(String.raw`\text{토큰당 KV} = 2 \cdot 1 \cdot d_h \cdot L \cdot b`)], ['MQA-CLA2', tex(String.raw`\text{토큰당 KV} = 2 \cdot 1 \cdot d_h \cdot \class{g}{L/2} \cdot b`)]], .2, 1180)
      + cardS({ x: 120, y: 540, w: 330, h: 400, d: .3, head: 'layer마다 KV' }, svs(50, 80, 260, 320, .95, stack(0)))
      + cardS({ x: 465, y: 540, w: 330, h: 400, d: .4, cls: 'gl', head: 'CLA2: 2층이 한 벌' }, svs(50, 80, 260, 320, .95, stack(1)))
      + table(810, 540, [210, 135, 105], R, 94, 20, (i, j) => i === 3 && j === 2, .5)
      + NE('통제 비교(1B, SlimPajama 30B 토큰, 같은 5,120 B/토큰): H128-MQA-CLA2 13.60 대 H64-MQA 13.81입니다. learning rate를 모델별로 튜닝한 뒤에도 12.43 대 12.74이고, cache가 두 배인 H128-MQA(12.39)와 0.04 차이입니다',
        '저장만 줄고 layer마다 같은 KV를 다시 읽어 decode 읽기는 그대로입니다. serving 측정이 없고 3B · 길이 2048까지만 검증했으며, CLA3 · CLA4는 CLA2보다 나쁩니다') });
}
{
  const fig = sv(1170, 96, 470, 460,
    Gs(1, [0, 1].map((i) => B(0, 340 - i * 56, 180, 44, 'var(--soft2)', 'var(--soft)', 6) + T(90, 368 - i * 56, 'self ' + (i + 1), { z: 16, b: 700 }) + B(200, 346 - i * 56, 70, 32, SUB, 'none', 5) + ML(235, 368 - i * 56, tex(String.raw`W`), { z: 16, c: 'amber' })).join('')
      + T(285, 368, '창 W만큼', { a: 'start', z: 16, c: 'amber' }))
    + Gs(2, B(0, 210, 180, 50, NEW, 'var(--gs)', 6) + ML(90, 242, tex(String.raw`\hat K, \hat V`), { z: 19 }) + T(206, 256, 'N 토큰 · 한 벌', { a: 'start', z: 16, c: 'g', b: 700 })
      + [0, 1].map((i) => B(0, 140 - i * 56, 180, 44, BLUE, 'var(--bs)', 6) + T(90, 168 - i * 56, 'cross ' + (i + 1), { z: 16, b: 700 }) + AR(196, 162 - i * 56, 184, 162 - i * 56, BLUE, 2)).join('') + L(182, 235, 196, 235, 'stroke:var(--blue);stroke-width:2') + L(196, 235, 196, 106, 'stroke:var(--blue);stroke-width:2')
      + T(210, 140, '모두 같은 한 벌을 읽음', { a: 'start', z: 16, c: 'blue', b: 700 })));
  drv({ part: 'p4', sub: 'YOCO: 유도', short: 'YOCO 유도', steps: 3,
    title: '긴 문맥에서 layer마다 쌓이는 KV를 줄이려\n**위 절반 layer가 KV 한 벌을 함께 읽습니다**',
    head: 'layer마다 쌓이던 N개 KV를 어떻게 한 벌로 줄이나?',
    nar: [['p', '서빙 토큰이 늘면 KV cache가 GPU 메모리를 채웁니다. 65B · GQA · 8-bit KV에서 512K 토큰은 약 86 GB로 H100 한 장을 넘고, 7B를 H100 네 장에 올려도 1M prefill이 380 s 걸립니다'],
      ['i', '아래 절반이 고정 크기 cache(SWA · gated retention)로 global KV 한 벌을 만들면 위 절반이 그것을 모두 재사용하고, prefill은 위 절반 앞에서 멈출 수 있습니다']],
    rows: [[tex(String.raw`M_{\text{Transformer}} = 2\, h_{kv} d_h b \cdot \class{am}{N \cdot L}`), 0, 72],
      [tex(String.raw`\text{self } (L_s = L/2 \text{ 층}):\ \text{SWA·gated retention} \;\Rightarrow\; 2\, h_{kv} d_h b \cdot L_s \min(N, W)`), 1, 80],
      [tex(String.raw`\text{cross}:\ \hat K = \mathrm{LN}(X^{L/2})\, W_K\ \text{한 벌을 공유} \;\Rightarrow\; 2\, h_{kv} d_h b \cdot N`), 2, 80],
      [tex(String.raw`M_{\text{YOCO}} = 2\, h_{kv} d_h b\, \big(\class{g}{N + L_s \min(N, W)}\big) \;\approx\; \frac{M_{\text{Transformer}}}{L}\ \ (N \gg L_s W)`), 3, 100]],
    z: 24, top: 88, fig, fk: .78, cues: [],
    foot: foot(paper('You Only Cache Once: Decoder-Decoder Architectures for Language Models', 2024, '2405.05254') + '. 논문 표기 ' + tex(String.raw`O(LND) \to O((N + L)D)`) + '를 이 deck의 항으로 펼친 식. ' + tex(String.raw`W`) + ': SWA 창 크기.') });
}
{
  /* 두 단 구조. 단계 0: 구조, 1: prefill은 self-decoder만 통과, 2: 생성 토큰은 두 단을 모두 통과 */
  const self = [0, 1, 2].map((i) => B(80, 330 - i * 54, 300, 42, 'var(--soft2)', 'var(--soft)', 6) + T(230, 357 - i * 54, 'self-decoder ' + (i + 1), { z: 17, b: 700 })).join('');
  const cross = [0, 1, 2].map((i) => B(80, 130 - i * 54, 300, 42, BLUE, 'var(--bs)', 6) + T(230, 157 - i * 54, 'cross-decoder ' + (i + 1), { z: 17, b: 700, c: 'blue' })).join('');
  const kv = B(460, 150, 220, 60, NEW, 'var(--gs)', 8) + ML(570, 188, [tex(String.raw`\hat K, \hat V`), ' (한 벌)'], { z: 19 }) + AR(382, 200, 456, 186, NEW, 2.5)
    + [0, 1, 2].map((i) => AR(458, 166, 384, 151 - i * 54, BLUE, 1.5)).join('');
  const g = Gs(0, self + cross + kv + T(80, 406, '아래 단 cache: 창 W만큼(고정 크기)', { a: 'start', z: 17, c: 'mute' }))
    + Gs(1, AR(30, 380, 30, 202, SUB, 4) + T(80, 440, '주황: prefill은 prompt 전체가 아래 단만 지남', { a: 'start', z: 18, b: 800, c: 'amber' }) + T(400, 60, '건너뜀', { a: 'start', z: 18, b: 800, c: 'amber' })
      + '<rect x="72" y="14" width="316" height="174" rx="8" style="fill:none;stroke:var(--amber);stroke-width:2.5;stroke-dasharray:8 6"/>')
    + Gs(2, AR(56, 380, 56, 16, NEW, 4) + T(80, 472, '초록: 생성 토큰은 두 단을 모두 지남', { a: 'start', z: 18, b: 800, c: 'g' }));
  slides.push({ part: 'p4', sub: 'YOCO', title: 'prefill이 아래 단에서 끝나\n**1M 문맥에서 71.8배 빨라졌습니다**', short: 'YOCO', steps: 2,
    cues: [cue('예시 크기', tex(String.raw`N = 128\text{K},\ L = 32`) + ', ' + tex(String.raw`L_s = 16,\ W = 4096`) + '이면 KV 메모리가 약 21배 줄어듭니다')],
    foot: foot(paper('You Only Cache Once', 2024, '2405.05254') + ' v2, §1, §4.2 Figure 4, §4.3 Table 4, App. G.1 Table 8, §4.4 Figure 7 · 8 · 9. prefill ' + tex(String.raw`O(LN^2D) \to O(LND)`) + '. 해설의 21배 ' + tex(String.raw`= 131{,}072 \cdot 32 / (131{,}072 + 16 \cdot 4096) = 21.3`) + '(예시 구성).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'prefill과 생성 토큰은 각각 어느 단을 지나나?' }, sv(130, 80, 920, 490, g))
      + NE('통제 비교(같은 데이터 · 설정, 160M~13B, 10B 토큰): YOCO_gRet의 validation loss가 Transformer보다 낮습니다(160M PPL 3.564 대 3.530). 3B, H100-80GB에서 GQA · Flash-Decoding Transformer 대비 1M 문맥 메모리 9.4배 적고 prefill 71.8배 빠릅니다',
        '한계 절이 없습니다. 위 단 모든 layer가 같은 KV 한 벌을 읽고, 128K 8-needle에서 0.56으로 needle이 많을 때 약합니다') });
}

/* ---------- PART 5 시퀀스 축과 index 공유 ---------- */
mapSlide(MAPCFG, 'p5', 5, '시퀀스 축 갈래는 cache 앞에서 **토큰을 묶고**\nIndexCache는 **indexer · top-k를 재사용**합니다', '시퀀스 지도');
{
  const band = (y, n, w, c, f) => { let s = ''; const cw = w / n; for (let i = 0; i < n; i++) s += '<rect x="' + (i * cw).toFixed(1) + '" y="' + y + '" width="' + Math.max(cw - 1.5, .8).toFixed(1) + '" height="34" style="fill:' + f + ';stroke:' + c + ';stroke-width:' + (cw > 8 ? 1.5 : 0) + '"/>'; return s; };
  const fig = sv(1170, 100, 470, 460,
    Gs(0, T(0, 18, '토큰 64개 → 엔트리 64개', { a: 'start', z: 17, b: 700 }) + band(30, 64, 460, 'var(--soft2)', 'var(--soft2)'))
    + Gs(1, T(0, 120, 'HCA (그림은 ' + 'm′ = 16)', { a: 'start', z: 17, b: 700, c: 'g' }) + band(132, 4, 460, NEW, 'var(--gs)'))
    + Gs(2, T(0, 222, 'CSA (m = 4)', { a: 'start', z: 17, b: 700, c: 'g' }) + band(234, 16, 460, NEW, 'var(--gs)'))
    + Gs(3, T(0, 324, 'SWA 분기 (최근 창)', { a: 'start', z: 17, b: 700, c: 'amber' }) + '<rect x="400" y="336" width="60" height="34" style="fill:none;stroke:var(--amber);stroke-width:2.5"/>'));
  drv({ part: 'p5', sub: 'CSA/HCA: 유도', short: 'CSA/HCA 유도', steps: 3,
    title: '1M 문맥에서는 토큰마다 엔트리를 둘 수 없어\n**토큰 ' + tex(String.raw`m`) + '개를 한 엔트리로 묶었습니다**',
    head: '시퀀스 축에서 엔트리 수를 어떻게 줄이나?',
    nar: [['p', 'reasoning · 장기 agent에서 attention의 ' + tex(String.raw`O(n^2)`) + ' 비용이 1M 문맥의 실사용과 test-time scaling을 막습니다. V3.2(DSA)도 토큰마다 KV 엔트리 하나를 저장합니다(토큰당 global KV 48,068 B)'],
      ['i', tex(String.raw`m`) + '개 토큰의 KV를 학습된 가중합으로 한 엔트리로 묶으면 KV 길이가 ' + tex(String.raw`1/m`) + '이 되고, 지역 정보는 CSA + SWA가, 전역 요약은 강하게 압축한 HCA가 맡도록 layer를 교대합니다']],
    rows: [[tex(String.raw`\text{layer 하나의 KV 엔트리} = \class{am}{N}\quad (\text{토큰마다 하나})`), 0, 72],
      [tex(String.raw`\text{HCA}:\ C^{\text{Comp}}_i = \sum_{j=m'i}^{m'(i+1)-1} S_j \odot C_j,\ \ S = \mathrm{Softmax}_{\text{row}}(Z + B) \;\Rightarrow\; \class{g}{N/m'}`), 1, 96],
      [tex(String.raw`\text{CSA}:\ 2m \text{ 토큰을 } m \text{ 씩 겹쳐 묶음} \;\Rightarrow\; \class{g}{N/m},\ \text{그 위에서 top-}k`), 2, 72],
      [tex(String.raw`\text{KV}_{\text{CSA}} = \underbrace{c\, N/m}_{\text{main}} + \underbrace{c^I N/m}_{\text{indexer}} + \underbrace{d\, n_{\text{win}}}_{\text{SWA}}`), 3, 100]],
    z: 24, top: 88, fig, fk: .76, cues: [],
    foot: foot(paper('DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence', 2026, '2606.19348') + '. ' + tex(String.raw`m = 4,\ m' = 128,\ n_{\text{win}} = 128`) + '. ' + tex(String.raw`Z, B`) + ': 압축 가중치와 위치 bias. 그림은 장난감 크기. V3.2의 48,068 B는 DeepSeek-V4.1-Flash 보고서 Figure 1(b).') });
}
{
  const R = [['1M 문맥 KV cache', '비율'], ['V4-Pro / V3.2', '10%'], ['V4-Flash / V3.2', '7% (미확인)'], ['V4 / BF16 GQA-8', '약 2%']];
  const P = ['SWA', 'SWA', 'CSA', 'HCA', 'CSA', 'HCA', 'CSA', 'HCA'];
  const lay = P.map((p, i) => { const y = (7 - i) * 40, c = p === 'CSA' ? NEW : p === 'HCA' ? 'var(--ink)' : 'var(--soft2)';
    return B(0, y, 150, 34, c, p === 'CSA' ? 'var(--gs)' : 'var(--soft)', 6) + T(75, y + 24, p, { z: 18, b: 700 })
      + T(170, y + 24, p === 'CSA' ? 'N/4 엔트리 + top-k' : p === 'HCA' ? 'N/128 엔트리, 전부 읽음' : '창 128', { a: 'start', z: 18, c: 'mute' }); }).join('');
  slides.push({ part: 'p5', sub: 'CSA/HCA', title: 'CSA와 HCA를 번갈아 쌓아\n**1M 문맥 KV를 V3.2의 10%로** 줄였습니다', short: 'CSA/HCA',
    cues: [],
    foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + '. KV 비율은 보고서 Figure 1 설명의 값(Pro). Flash 7%는 조사 파일 기준. MRCR: Figure 9. 앞 두 층은 Flash가 SWA만, Pro가 HCA를 쓰고, 그 위로 Flash 43층 · Pro 61층까지 CSA와 HCA가 교대합니다. 그림은 Flash 구성.'),
    body: eqCard(352, [['GQA', tex(String.raw`\text{전체 KV} = 2 \cdot G \cdot d_h \cdot L \cdot b \times N`)], ['CSA / HCA', tex(String.raw`\text{전체 KV} \approx c \cdot b \cdot L \times \class{g}{N/m}\ \ (m = 4\ \text{또는}\ 128)`)]], .2, 1180)
      + cardS({ x: 120, y: 540, w: 690, h: 400, d: .3, cls: 'gl', head: 'layer마다 무엇을 저장하나?' }, svs(40, 84, 800, 330, .78, lay))
      + table(830, 540, [300, 130], R, 94, 20, (i, j) => j === 1 && i === 1, .45)
      + NE('통제 비교 없음(CSA + HCA 대 단독, MLA 대비 비교 없음). headline(1M 문맥): V3.2 대비 단일 토큰 FLOPs 27%, KV cache 10%(Pro), BF16 GQA-8 대비 약 2%',
        'MRCR 8-needle이 512K에서 0.66, 1M에서 0.59로 떨어집니다(Pro-Max). 압축 엔트리를 layer마다 따로 저장해, 긴 문맥에서는 전역 분기가 runtime KV를 지배합니다(V4.1-Flash 보고서의 해석)') });
}
{
  const SEL = [[1, 4, 6, 10], [1, 4, 6, 9], [1, 4, 7, 9], [1, 4, 7, 9]];
  const grid = (y0, rows, lab, own) => rows.map((r, l) => { let s = T(0, y0 + l * 34 + 22, lab(l), { a: 'start', z: 16, b: 700, c: 'mute' });
    for (let t = 0; t < 12; t++) { const on = r.indexOf(t) >= 0, miss = own && on && SEL[l].indexOf(t) < 0;
      s += '<rect x="' + (70 + t * 30) + '" y="' + (y0 + l * 34) + '" width="26" height="28" rx="3" style="fill:' + (on ? (miss ? 'var(--amber)' : NEW) : 'var(--soft)') + ';stroke:var(--soft2);stroke-width:1"/>'; }
    return s; }).join('');
  const fig = sv(1170, 92, 470, 470,
    Gs(0, T(0, 16, '각 layer가 고른 top-4 (토큰 12개)', { a: 'start', z: 17, b: 700 }) + grid(30, SEL, (l) => 'L' + (l + 1)))
    + Gs(2, T(0, 210, 'S layer가 앞 F layer(L1)의 선택을 재사용', { a: 'start', z: 17, b: 700, c: 'g' }) + grid(224, [SEL[0], SEL[0], SEL[0], SEL[0]], (l) => (l ? 'S' : 'F') + ' L' + (l + 1), 1)
      + T(0, 400, '호박색: 그 layer가 스스로는 고르지 않았을 토큰', { a: 'start', z: 15, c: 'amber' })));
  drv({ part: 'p5', sub: 'IndexCache: 유도', short: 'IndexCache 유도', steps: 3,
    title: 'layer마다 도는 indexer가 prefill을 잡아먹어\n**인접 layer가 top-k를 재사용**하게 했습니다',
    head: 'DSA에서 layer마다 반복되는 계산은 무엇인가?',
    nar: [['p', 'DSA의 indexer는 ' + tex(String.raw`O(L^2)`) + '이고 모든 layer에서 따로 돌아 ' + tex(String.raw`N`) + '층이면 ' + tex(String.raw`O(NL^2)`) + '입니다. 30B DSA 프로파일에서 문맥이 길수록 prefill의 indexer 비중이 급히 커집니다(비중 수치는 원문에 없음)'],
      ['i', '인접 layer가 고르는 top-k 토큰이 70~100% 겹치므로 일부 layer의 index를 다른 layer가 재사용해도 됩니다(47층 30B DSA, 200K 토큰 샘플 평균)']],
    rows: [[tex(String.raw`I^{(l)}_{t,s} = \sum_h w^{(l)}_{t,h}\, \mathrm{ReLU}\big(q^{(l)\top}_{t,h} k^{(l)}_s\big),\quad \mathcal{S}^{(l)}_t = \mathrm{TopK}_s\, I^{(l)}_{t,s}\ \ \big(\text{layer마다 } O(N^2)\big)`), 0, 76],
      [tex(String.raw`|\mathcal{S}^{(l)}_t \cap \mathcal{S}^{(l+1)}_t| \,/\, k \;\approx\; 70\text{–}100\%\quad (\text{인접 layer})`), 1, 70],
      [tex(String.raw`\mathcal{S}^{(l)}_t = \mathcal{S}^{(\class{g}{f(l)})}_t\ \ (\text{S layer}),\quad f(l) = \text{가장 가까운 앞쪽 F layer},\ \ \text{F 위치는 탐색}`), 2, 70],
      [tex(String.raw`\text{indexer 비용}:\ L \cdot O(N^2) \;\to\; \class{g}{L/4} \cdot O(N^2),\qquad \text{KV 저장량은 그대로}`), 3, 76]],
    z: 24, top: 88, fig, fk: .72, cues: [],
    foot: foot(paper('IndexCache: Accelerating Sparse Attention via Cross-Layer Index Reuse', 2026, '2603.12201') + ', §1 · §3 · App. A. 그림의 선택 집합은 예시 값(인접 layer 겹침 75~100%). F 위치는 calibration loss로 greedy 탐색(training-free)하거나 증류로 학습(training-aware).') });
}
{
  const R = [['200K 토큰, 1/4', 'DSA', 'IndexCache'], ['prefill 시간', '19.5 s', '10.7 s'], ['decode 속도', '58 tok/s', '86 tok/s']];
  /* layer 8개, indexer 2개(1/4). 균일 배치는 비교 기준이고 탐색 배치는 불규칙하다(그림의 탐색 배치는 예시) */
  const stack = (pat, x0, lab, sub, c) => T(x0 + 95, 0, lab, { z: 18, b: 800, c }) + T(x0 + 95, 26, sub, { z: 16, b: 600, c: 'mute' }) + pat.map((p, i) => { const y = 48 + (7 - i) * 42, f = p === 'F';
    return T(x0 - 10, y + 24, 'L' + (i + 1), { a: 'end', z: 15, b: 600, c: 'mute' }) + B(x0, y, 190, 34, f ? NEW : 'var(--soft2)', f ? 'var(--gs)' : 'var(--soft)', 5) + T(x0 + 95, y + 23, f ? 'indexer' : '재사용', { z: 15, b: f ? 800 : 500, c: f ? 'g' : 'mute' }); }).join('');
  const st = stack(['F', 'S', 'S', 'S', 'F', 'S', 'S', 'S'], 40, '균일 (비교 기준)', 'Long 평균 43.0', 'ink') + stack(['F', 'S', 'F', 'S', 'S', 'S', 'S', 'S'], 290, '탐색 배치 (예시)', 'Long 평균 49.9', 'g');
  const bars = T(0, 16, 'layer 8개 기준 상대값', { a: 'start', z: 17, c: 'mute' })
    + T(0, 66, 'KV 저장', { a: 'start', z: 19, b: 700 }) + '<rect x="130" y="42" width="320" height="36" rx="5" style="fill:var(--soft2)"/>' + T(460, 66, '그대로', { a: 'start', z: 18, b: 700 })
    + T(0, 130, 'indexer', { a: 'start', z: 19, b: 700, c: 'g' }) + '<rect x="130" y="106" width="80" height="36" rx="5" style="fill:var(--g)"/>' + '<rect x="130" y="106" width="320" height="36" rx="5" style="fill:none;stroke:var(--g);stroke-dasharray:6 5;stroke-width:2"/>' + T(460, 130, '1/4', { a: 'start', z: 18, b: 800, c: 'g' });
  slides.push({ part: 'p5', sub: 'IndexCache', title: 'indexer 3/4을 없애도 배치를 탐색하면\n**긴 문맥 점수가 원 DSA와 거의 같습니다**', short: 'IndexCache',
    cues: [cue('프로덕션', 'GLM-5.2 IndexShare: 4층당 indexer 1개, 1M에서 indexer 연산 약 2.9배 감소(' + ref('NVIDIA model card', 'https://build.nvidia.com/z-ai/glm-5.2/modelcard') + ')')],
    foot: foot(paper('IndexCache', 2026, '2603.12201') + ', Table 2 · Table 1. GLM-4.7-Flash(30B-A3B)를 DSA로 만든 모델, H100 노드 · SGLang(dp_attention 8), decode는 단일 요청. 1.82배 ' + tex(String.raw`= 19.5 / 10.7`) + ', decode ' + tex(String.raw`86 / 58 = 1.48`) + '배.'),
    body: cardS({ x: 120, y: 352, w: 520, h: 588, d: .2, cls: 'gl', head: 'indexer를 어느 layer에 남기나?' }, sv(30, 96, 480, 440, st))
      + cardS({ x: 660, y: 352, w: 640, h: 260, d: .35, head: '무엇이 줄고 무엇이 그대로인가?' }, sv(40, 84, 560, 150, bars))
      + table(660, 632, [240, 150, 210], R, 96, 20, (i, j) => j === 2 && i > 0, .5)
      + NE('통제 비교(GLM-4.7-Flash 30B-A3B를 DSA로, training-free, indexer 1/4): Long 평균이 균일 배치 43.0, 탐색 배치 <b class="g">49.9</b>(원 DSA 50.2), 추론 평균 73.8 · 74.9(74.6)입니다',
        'KV 저장량은 줄지 않고 indexer 계산만 줄입니다. 1/8로 줄이면 긴 문맥 하락이 무시할 수 없고, GLM-5 결과는 예비 결과입니다') });
}

/* ---------- PART 6 세 축 결합: DeepSeek-V4.1-Flash ---------- */
mapSlide(MAPCFG, 'p6', 6, 'V4.1-Flash는 투영 · 압축 · 공유 · 저장 바이트를\n**한 모델에서 함께** 바꿨습니다', '세 축 지도');
{
  const fac = (x, l, s, c) => B(x, 0, 130, 70, c, 'var(--gs)', 8) + T(x + 65, 44, l, { z: 20, b: 800, c: 'g' }) + T(x + 65, 100, s, { z: 16, c: 'mute' });
  const fig = sv(1170, 110, 470, 440,
    Gs(1, fac(0, 'FP4', '엔트리 바이트', NEW)) + Gs(2, T(150, 44, '×', { z: 26 }) + fac(170, 'N/m', '엔트리 수', NEW))
    + Gs(3, T(320, 44, '×', { z: 26 }) + fac(340, '그룹당 1벌', 'KV 가진 layer', NEW))
    + Gs(4, ML(235, 220, [tex(String.raw`\tfrac{1}{2} \cdot \tfrac{1}{2} \cdot \tfrac{1}{2} = \tfrac{1}{8}`)], { z: 26 }) + T(235, 270, '세 인수를 절반씩 줄이면', { z: 17, c: 'mute' })));
  drv({ part: 'p6', sub: 'V4.1-Flash: 유도', short: 'V4.1 유도', steps: 4,
    title: '선행 연구가 cache 식의 한 축씩만 줄여서\n**세 인수를 한 모델에서 함께** 줄였습니다',
    head: '요청당 cache는 어떤 곱으로 나뉘나?',
    nar: [['p', '장기 agent는 매 턴 누적 입력을 다시 읽어 runtime KV(HBM, 동시 요청 수)와 persistent KV(prefix 저장 · 전송)가 남은 병목입니다. 선행 연구는 한 축만 줄였습니다: IndexCache는 KV를 그대로 두고, YOCO식 공유는 위 단 전체가 같은 한 벌을 읽으며, V4는 긴 문맥에서 전역 분기 KV가 runtime KV를 지배합니다'],
      ['i', '요청당 cache는 엔트리 바이트 × 엔트리 수 × KV 가진 layer 수의 곱이라, 셋을 절반씩 줄이면 1/8이 되어 한 축을 극단까지 미는 것보다 유리합니다']],
    rows: [[tex(String.raw`\text{KV}_{\text{요청}} = \underbrace{b_{\text{entry}}}_{\text{엔트리 바이트}} \times \underbrace{N_{\text{entry}}}_{\text{엔트리 수}} \times \underbrace{L_{\text{KV}}}_{\text{KV 가진 layer 수}}`), 0, 86],
      [tex(String.raw`b_{\text{entry}}:\ \text{BF16·FP8} \to \class{g}{\text{FP4}}\ \ (\text{main KV, E2M1} + 16\text{채널당 E4M3 scale})`), 1, 52],
      [tex(String.raw`N_{\text{entry}}:\ N \to \class{g}{N/m}\ \ (\text{CSA 압축})`), 2, 52],
      [tex(String.raw`L_{\text{KV}}:\ \text{layer마다} \to \class{g}{\text{그룹마다 한 벌}}\ \ (\text{CSA2 공유})`), 3, 52],
      [tex(String.raw`\text{global KV} / \text{토큰} = 3{,}514\ \text{B} \to \boxed{890\ \text{B}}`), 4, 70]],
    z: 23, top: 84, fig, fk: .85, ws: [1040, 640], cues: [cue('SWA', 'SWA KV는 양자화에 민감해 FP8로 두고, persistent cache에서는 빼고 최근 창만 다시 계산합니다')],
    foot: foot(paper('DeepSeek-V4.1-Flash', 2026, '2609.19969') + '. 3,514 B: V4-Flash. ' + tex(String.raw`\tfrac{1}{8}`) + '은 곱셈 구조를 보이는 예시 계산.') });
}
{
  /* 40층 = 인코더 20 + 디코더 20. 단계 1: prefill은 인코더만, 단계 2: decode는 전부 */
  const enc = B(60, 110, 400, 140, 'var(--soft2)', 'var(--soft)', 10) + T(260, 150, 'Causal Encoder · layer 1–20', { z: 20, b: 800 })
    + T(260, 186, 'L1–2 SWA, L3–20 CSA2', { z: 17, c: 'mute' }) + T(260, 214, '(Full, Reuse×5) 그룹 3개', { z: 17, c: 'mute' });
  const dec = B(980, 110, 400, 140, BLUE, 'var(--bs)', 10) + T(1180, 150, 'Decoder · layer 21–40', { z: 20, b: 800, c: 'blue' })
    + T(1180, 186, 'G1 (Full, Reuse×3)', { z: 17, c: 'mute' }) + T(1180, 214, 'G2–G5 (Reindex, Reuse×3)', { z: 17, c: 'mute' });
  const h = B(540, 150, 180, 60, NEW, 'var(--gs)', 8) + ML(630, 188, tex(String.raw`H_{L/2}`), { z: 22 }) + AR(464, 180, 536, 180, NEW, 2.5)
    + AR(724, 180, 976, 180, NEW, 2.5) + ML(850, 160, [tex(String.raw`C_l = H_{L/2} W^{KV}_l`)], { z: 18, c: 'g' });
  const g = Gs(0, enc + dec + h)
    + Gs(1, AR(60, 290, 460, 290, SUB, 4) + T(60, 324, 'prefill: 인코더만 · 활성 8B', { a: 'start', z: 19, b: 800, c: 'amber' })
      + '<rect x="970" y="100" width="420" height="160" rx="12" style="fill:none;stroke:var(--amber);stroke-width:2.5;stroke-dasharray:8 6"/>'
      + T(1180, 290, '층은 돌지 않고 global KV만 투영', { z: 18, b: 700, c: 'amber' }))
    + Gs(2, AR(60, 50, 1380, 50, NEW, 4) + T(60, 30, 'decode: 40층 전부 · 활성 16B', { a: 'start', z: 19, b: 800, c: 'g' }));
  slides.push({ part: 'p6', sub: 'V4.1-Flash: CED', short: 'CED', steps: 2,
    title: 'CED는 decoder KV를 인코더 출력에서 투영해\n**prefill이 인코더 20층에서 끝납니다**',
    cues: [],
    foot: foot(paper('DeepSeek-V4.1-Flash', 2026, '2609.19969') + '. prefill 복잡도 ' + tex(String.raw`O(NL) \to O(NL/2 + n_{\text{win}} L/2)`) + '.'),
    body: eqCard(352, [['YOCO', tex(String.raw`\hat K = \mathrm{LN}(X^{L/2})\, W_K\quad (\text{위 단 전체가 같은 한 벌})`)], ['CED', tex(String.raw`C_l = H_{L/2}\, W^{KV}_{\class{g}{l}},\quad l > L/2\quad (\text{layer마다 다른 KV, 출처는 같음})`)]])
      + cardS({ x: 120, y: 520, w: 1680, h: 420, d: .3, cls: 'gl', head: 'prefill과 decode는 각각 어느 layer를 지나나?' }, sv(140, 74, 1400, 340, g)) });
}
{
  /* CSA2 세 모드: 자원 네 개를 새로 계산(초록)·재사용(회색)·계산 안 함(빈칸)으로 나눈다 */
  const MODE = { F: [2, 2, 2, 2], X: [1, 1, 2, 2], R: [1, 1, 0, 1] }, NAME = { F: 'Full', X: 'Reindex', R: 'Reuse' };
  const DEC = []; for (let g = 0; g < 5; g++) { DEC.push(g ? 'X' : 'F', 'R', 'R', 'R'); }
  const COLS = ['main KV', 'indexer K', 'indexer Q', 'top-k'];
  let gr = COLS.map((c, j) => T(150 + j * 120 + 55, 14, c, { z: 16, b: 700 })).join('');
  DEC.forEach((m, i) => { const y = 28 + i * 21; gr += T(0, y + 15, 'L' + (21 + i), { a: 'start', z: 14, c: 'mute' }) + T(60, y + 15, NAME[m], { a: 'start', z: 14, b: m === 'R' ? 500 : 800, c: m === 'R' ? 'mute' : 'g' });
    MODE[m].forEach((v, j) => { gr += '<rect x="' + (150 + j * 120) + '" y="' + y + '" width="110" height="17" rx="3" style="fill:' + (v === 2 ? 'var(--g)' : v === 1 ? 'var(--soft2)' : 'none') + ';stroke:' + (v ? 'none' : 'var(--line)') + ';stroke-width:1.5' + (v ? '' : ';stroke-dasharray:4 3') + '"/>'; }); });
  const lg = [['var(--g)', '새로 계산'], ['var(--soft2)', '앞 Full·Reindex 것 재사용'], ['none', '계산 안 함']].map((l, i) => '<rect x="' + (i * 260) + '" y="0" width="26" height="20" rx="3" style="fill:' + l[0] + ';stroke:var(--line);stroke-width:1.5"/>' + T(i * 260 + 36, 16, l[1], { a: 'start', z: 17 })).join('');
  const R = [['모드', '줄이는 것'], ['Full', '없음(기준)'], ['Reindex', 'cache 저장'], ['Reuse', 'cache 저장 + indexer 계산']];
  slides.push({ part: 'p6', sub: 'V4.1-Flash: CSA2', short: 'CSA2',
    title: 'CSA2는 KV 공유와 index 재사용을 떼어\n**Reindex 층은 공유 KV에서 다시 고릅니다**',
    cues: [cue('계층적 인덱서', 'decoder의 첫 Full 층이 블록 2,048개 · 후보 16,384개를 골라 두면 Reindex 층은 그 안에서만 top-512를 고릅니다')],
    foot: foot(paper('DeepSeek-V4.1-Flash', 2026, '2609.19969') + '. 그림은 decoder 20층. query와 SWA KV는 모든 층이 자기 것을 계산.'),
    body: cardS({ x: 120, y: 352, w: 860, h: 588, d: .2, cls: 'gl', head: 'decoder 층마다 무엇을 새로 계산하나?' }, sv(40, 76, 780, 460, gr) + sv(40, 540, 780, 24, lg))
      + table(1010, 352, [250, 500], R, 100, 22, (i, j) => j === 0 && i > 1, .4) });
}
{
  const D = [['V1 (2023.11)', 389120], ['V3.2 (2025.12)', 48068], ['V4-Flash (2026.04)', 3514], ['V4.1-Flash (2026.09)', 890]];
  const X = (v) => (Math.log10(v) - 2) / (Math.log10(389120) - 2) * 600;
  const g = D.map((d, i) => { const y = 20 + i * 84, w = X(d[1]), last = i === 3;
    return T(0, y + 36, d[0], { a: 'start', z: 20, b: 800, c: last ? 'g' : 'ink' }) + '<rect x="300" y="' + y + '" width="' + w.toFixed(1) + '" height="54" rx="6" style="fill:' + (last ? 'var(--g)' : 'var(--soft2)') + '"/>'
      + T(316 + w, y + 36, d[1].toLocaleString('en-US') + ' B', { a: 'start', z: 20, b: 800, c: last ? 'g' : 'ink' })
      + (i ? T(1100, y + 36, '÷ ' + ['', '8.1', '13.7', '3.9'][i], { a: 'end', z: 18, b: 700, c: 'mute' }) : ''); }).join('');
  slides.push({ part: 'p6', sub: 'V4.1-Flash: cache 크기', short: 'V4.1 cache',
    title: '토큰당 global KV는 V4-Flash의 3,514 B에서\n**890 B로 3.9배** 줄었습니다',
    cues: [],
    foot: foot(paper('DeepSeek-V4.1-Flash', 2026, '2609.19969') + ', Figure 1(b) · Table 1. 배율 ' + tex(String.raw`389{,}120/48{,}068 = 8.1,\ 48{,}068/3{,}514 = 13.7,\ 3{,}514/890 = 3.9`) + '. 막대는 로그 축.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'DeepSeek 세대마다 토큰당 global KV는 얼마인가?' }, sv(40, 110, 1100, 360, g))
      + NE('통제 비교 없음(다섯 설계 요소 어느 것도 따로 재지 않음). headline: V4-Flash 대비 토큰당 global KV 3,514 → 890 B, runtime KV 1/4, persistent KV 1/8. base 비교는 활성 · 백본 크기가 달라 통제 비교가 아닙니다',
        'Reuse와 SWA bounded replay는 같은 상태를 복원하지 않는 근사라, 저자는 시험하지 않은 조건에서 성능 저하가 남을 수 있다고 적었습니다. 장문 평가는 LongBench-V2 하나이고 모드 배정은 학습 때 고정됩니다') });
}

/* ---------- PART 7 정리 ---------- */
{
  const R = [['방법', '연도', '줄인 축', '식에서 바뀐 항'],
    ['MHA', '2017', '출발점', tex(String.raw`2 \cdot n_h \cdot d_h \cdot L \cdot b`)],
    ['MQA', '2019', 'head', tex(String.raw`h_{kv}: n_h \to 1`)],
    ['GQA', '2023', 'head', tex(String.raw`h_{kv}: n_h \to G`)],
    ['MLA', '2024', '채널', tex(String.raw`2 h_{kv} d_h \to d_c + d_h^R`)],
    ['Gemma 4 K = V', '2026', '채널', tex(String.raw`2 \to 1.25`) + ' (global layer)'],
    ['CLA', '2024', 'layer', tex(String.raw`L \to L/c`)],
    ['YOCO', '2024', 'layer', tex(String.raw`N L \to N + L_s \min(N, W)`)],
    ['DeepSeek-V4 CSA/HCA', '2026', '시퀀스', tex(String.raw`N \to N/m`)],
    ['IndexCache', '2026', 'index 공유', 'indexer ' + tex(String.raw`L \to L/4`) + ', KV 그대로'],
    ['DeepSeek-V4.1-Flash', '2026', '세 축', tex(String.raw`b \to \text{FP4},\ N \to N/m,\ L \to \text{그룹}`)],
    ['선택: 채널 축', '', '', 'MFA · TPA · TransMLA · MHA2MLA · MLRA · GVA'],
    ['선택: head·layer·index', '', '', 'MSA2 · MixAttention · DepthGraft · YOIO · HySparse · LatentIndex · Prism']];
  slides.push({ part: 'p7', sub: '요약표', title: '열 개 방법은 토큰당 KV 식의\n**head·채널·layer·시퀀스 항**을 줄였습니다', short: '요약표',
    cues: [],
    body: table(120, 348, [380, 120, 220, 960], R, 44, 20, (i, j) => j === 3 && i > 1 && i < 11, .2) });
}
{
  const R = [['방법', 'KV 용량', 'decode 읽기', 'prefill 계산', 'indexer 계산'],
    ['MQA', '↓ ' + tex(String.raw`n_h`) + '배', '↓ ' + tex(String.raw`n_h`) + '배', '—', '—'],
    ['GQA', '↓ ' + tex(String.raw`n_h/G`) + '배', '↓ ' + tex(String.raw`n_h/G`) + '배', '—', '—'],
    ['MLA', '↓ 32,768 → 576', '↓ ' + tex(String.raw`c_j`) + '만 읽음', '—', '—'],
    ['Gemma 4 K = V', '↓ 행 1,024 → 640값', '엔진 구현에 달림', '—', '—'],
    ['CLA', '↓ ' + tex(String.raw`1/c`), 'layer마다 읽음', '—', '—'],
    ['YOCO', '↓ 약 ' + tex(String.raw`1/L`), '—', '↓ ' + tex(String.raw`O(LN^2D) \to O(LND)`), '—'],
    ['DeepSeek-V4 CSA/HCA', '↓ V3.2의 10% (Pro)', '↓ top-k · N/128만', '—', '—'],
    ['IndexCache', '그대로', '—', '↓ 1.82배 (200K)', '↓ 75%'],
    ['DeepSeek-V4.1-Flash', '↓ runtime 1/4', '—', '↓ 약 1/2 (CED)', '↓ Reuse 층 생략']];
  slides.push({ part: 'p7', sub: '방법별 비용', title: '대부분은 KV 용량을 줄였고\n**prefill과 indexer를 줄인 것은 세 방법**입니다', short: '방법별 비용',
    cues: [],
    foot: foot('—: 식이나 보고에서 바뀌지 않거나 다루지 않음. 초록: 앞 방법 대비 줄어든 칸. 수치 출처는 각 방법 장. Gemma 4 행 크기는 arXiv:2611.23035 기준(원문 미확인).'),
    body: table(120, 348, [360, 330, 320, 360, 310], R, 56, 20, (i, j) => i > 0 && j > 0 && String(R[i][j]).indexOf('↓') === 0, .2) });
}
{
  const C = [['head 축', 'GQA', 'Llama-3/4 · Mistral-7B · Qwen2.5/3 · Gemma-2/3'],
    ['채널 축', 'MLA', 'DeepSeek-V2 · V3 · V3.2 (decode는 MQA 모드)'],
    ['채널 + layer 축', 'Gemma 4', '12B · 26B · 31B는 K = V, E2B · E4B는 layer 간 KV 공유(20/35, 18/42)'],
    ['시퀀스 축', 'DeepSeek-V4', 'Pro · Flash: CSA/HCA 교대'],
    ['index · 세 축', 'GLM-5.2 · V4.1-Flash', 'IndexShare(4층당 indexer 1개), CED + CSA2 + FP4']];
  slides.push({ part: 'p7', sub: '2026 채택', title: '2026년 프런티어 모델은\n**여러 축을 겹쳐** KV를 줄입니다', short: '2026 채택',
    cues: [cue('GQA', '새 축이 늘어도 GQA는 여전히 기본값입니다')],
    foot: foot('Gemma 4 E2B · E4B 공유 비율: 공유하는 layer 수 / 전체 layer 수. Qwen · Llama 구성은 HF config 기준. GLM-5.2 IndexShare는 ' + ref('NVIDIA model card', 'https://build.nvidia.com/z-ai/glm-5.2/modelcard') + ' 기준.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 340, y: 356, w: 320, h: 430, d: .2 + i * .12, cls: i === 4 ? 'gl' : '', head: c[0] },
      '<div class="abs big g" style="left:28px;top:110px;font-size:' + (c[1].length > 10 ? 30 : 40) + 'px;line-height:1.2;width:270px">' + c[1] + '</div>'
      + '<div class="abs" style="left:28px;right:28px;top:250px;border-top:1.5px solid var(--line)"></div>' + inner(28, 272, 264, 21, c[2], 'b5'))).join('') });
}
{
  const C = [['공유는 근사입니다', 'CLA3 · CLA4는 CLA2보다 나쁘고, IndexCache는 균일 1/4 배치에서 긴 문맥 점수가 43.0으로 탐색 배치(49.9)보다 낮습니다. V4.1-Flash의 Reuse와 SWA 재계산도 같은 상태를 복원하지 않는 근사입니다'],
    ['용량과 읽기는 다릅니다', 'CLA · YOCO는 저장을 줄여도 layer마다 같은 KV를 읽고, Gemma 4 K = V는 서빙 엔진이 한 번만 저장해야 절감이 생깁니다'],
    ['다음 계보', '저장한 엔트리 중 무엇을 읽을지 고르는 문제는 Sparse Attention deck이 이어받습니다']];
  slides.push({ part: 'p7', sub: '한계와 다음 계보', title: '공유·압축은 품질을 따로 재야 하는 근사이고\n**읽을 엔트리 고르기는 Sparse Attention**이 잇습니다', short: '한계',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 356, w: 540, h: 380, d: .2 + i * .15, cls: i === 2 ? 'gl' : '', head: c[0] }, inner(34, 100, 472, 23, c[1], 'b5'))).join('') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 방법 장의 비용 카드: 앞 방법 대비 바뀐 칸(1×4: KV 용량 · decode 읽기 · prefill 계산 · indexer 계산) */
{
  const mini = (on) => '<div class="abs" style="left:20px;top:30px"><svg width="62" height="62">' + [0, 1, 2, 3].map((k) => '<rect x="' + (k % 2 * 30) + '" y="' + (Math.floor(k / 2) * 30) + '" width="26" height="26" rx="3" style="fill:' + (on.indexOf(k) >= 0 ? 'var(--g)' : 'var(--soft2)') + '"/>').join('') + '</svg></div>';
  const costCard = (on, head, txt) => cardS({ x: 1440, y: 186, w: 360, h: 146, d: .6 }, mini(on) + inner(100, 14, 240, 18, head, 'b7 g') + inner(100, 68, 240, 18, txt, 'b5'));
  const CC = {
    'MQA': [[0, 1], 'MHA 대비: 용량·읽기', tex(String.raw`n_h`) + '배 감소'],
    'GQA': [[0, 1], 'MHA 대비: 용량·읽기', tex(String.raw`n_h/G`) + '배 감소'],
    'MLA': [[0, 1], 'MHA 대비: 용량·읽기', 'layer당 32,768 → 576 원소'],
    'Gemma 4 K=V': [[0], 'global layer: 용량', '행 1,024 → 640값'],
    'CLA': [[0], 'MQA 대비: 용량', '1/2, 읽기는 layer마다'],
    'YOCO': [[0, 2], 'Transformer 대비: 용량·prefill', 'KV 약 ' + tex(String.raw`1/L`) + ', prefill ' + tex(String.raw`O(LND)`)],
    'CSA/HCA': [[0, 1], 'V3.2 대비: 용량·읽기', '1M에서 KV 10% (Pro)'],
    'IndexCache': [[2, 3], 'DSA 대비: prefill·indexer', 'indexer 75% 감소'],
    'V4.1 cache': [[0, 2], 'V4-Flash 대비: 용량·prefill', 'runtime KV 1/4, persistent KV 1/8']};
  slides.forEach((sl) => { const c = CC[sl.short]; if (c) sl.body += costCard(c[0], c[1], c[2]); });
}

window.DECK = { parts: PARTS, slides };
