/* Parallelism A: Data / Tensor deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * Parallelism A · B · C 세 deck이 함께 쓰는 통일 표기는 아래 "통일 표기" 절의 부품(KD, blk, hole, hlb, gpu, coll, mbar, cap, tl, legend)이 정한다.
 * 상태 색: 파라미터 파랑, gradient 호박색, optimizer 상태 회색, activation 검정 점선. 통신 막대는 옮기는 상태의 색을 따른다.
 * 방법 그림에서 앞 방법과 달라진 칸은 초록 테두리로 표시한다. 계보도의 갈래 색: DP 검정, TP 파랑, 두 갈래가 만나는 GTP 초록. */
const NEW = 'var(--g)', SUB = 'var(--amber)';
/* 사용자 승인 예외(2026-12-19): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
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
 * rows: [식, 단계, 줄 높이]. fig: 오른쪽 미니 그림(카드 안 좌표의 html), extra: 카드 밖에 붙일 html(표 등), nar: 논문 첫 장의 서사 항목(오른쪽 NC 카드로 둠). MathJax는 \text 안 한글을 serif로 그리므로 본문 글꼴로 바꾸고, 글자 칸(1000)을 채우도록 크기를 맞춘다.
 * \mathclap 라벨은 식 폭 밖으로 나가므로 가장 바깥 svg만 잘라 내지 않게 한다(안쪽 svg는 늘어나는 괄호 조각이라 잘라야 한다) */
const KT = (s) => s.replace(/font-size="884px" font-family="serif"/g, 'font-size="1000px" font-family="inherit"').replace('<svg ', '<svg overflow="visible" ');
const veil = (l, t, w, h) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + h + 'px;background:var(--bg);opacity:.62;border-radius:10px"></div>';
const drv = (o) => { let y = o.top || 88; const lw = o.lw || 1060, zr = o.nar ? 1.12 : 1;
  const body = o.rows.map((r, i) => { const h = (r[2] || 120) * zr, nx = o.rows.map((q) => q[1]).filter((b) => b > r[1]), s = Hs(r[1], inner(44, y, lw, (o.z || 30) * zr, KT(r[0]), 'b5 nw'))
    + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, lw + 40, h - 4)) : ''); y += h; return s; }).join('');
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps, cues: o.cues, foot: o.foot,
    body: cardS({ x: 120, y: 352, w: o.nar ? 1180 : (o.w || 1680), h: 588, d: .2, cls: 'gl', head: o.head }, body + (o.fig || '')) + (o.nar ? NC(1325, 352, 475, 588, o.nar) : '') + (o.extra || '') }); };


/* 단계(steps) 부품: b번째 → 에서 나타난다. 앞 단계 그림은 그대로 남으므로 시간축은 열을 하나씩 더하는 방식으로 그린다 */
const Gs = (b, s, d) => '<g data-b="' + b + '" class="fade" style="--d:' + (d || 0).toFixed(2) + 's">' + s + '</g>';
const Hs = (b, html) => '<div data-b="' + b + '" class="fade">' + html + '</div>';
/* 카드 안에 SVG를 두는 부품 */
const sv = (l, t, w, h, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 표: cols는 열 너비, rows[0]은 머리글. hl(i,j)가 참이면 초록 */
const table = (x, y, cols, rows, rh, size, hl, d) => {
  const W = cols.reduce((a, b) => a + b, 0);
  return cardS({ x, y, w: W + 40, h: rows.length * rh + 24, d }, rows.map((r, i) => {
    let cx = 20; const top = 12 + i * rh;
    return (i ? '<div class="abs" style="left:20px;right:20px;top:' + top + 'px;border-top:1.5px solid var(--line)"></div>' : '<div class="abs" style="left:0;right:0;top:0;height:' + (rh + 12) + 'px;background:var(--soft)"></div>')
      + r.map((c, j) => { const h = inner(cx + 8, top + (rh - size * 1.45) / 2, cols[j] - 16, i ? size : size - 1, c, i === 0 ? 'b8 m' : (hl && hl(i, j) ? 'b7 g' : (j === 0 ? 'b8' : 'b5'))); cx += cols[j]; return h; }).join('');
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

/* tile 격자: 행 i, 열 j. f(i, j)가 {c 색, o 농도, t 글, e 테두리}를 돌려준다 */
const grid = (o) => { const cw = o.cw || 70, ch = o.ch || 56, g = o.g == null ? 4 : o.g; let s = '';
  (o.cl || []).forEach((t, j) => { s += ML(j * (cw + g) + cw / 2, -12, [t], { z: 16, b: 700, c: 'mute' }); });
  (o.rl || []).forEach((t, i) => { s += ML(-12, i * (ch + g) + ch / 2 + 6, [t], { a: 'end', z: 16, b: 700, c: 'mute' }); });
  for (let i = 0; i < o.nr; i++) for (let j = 0; j < o.nc; j++) { const v = o.f(i, j) || {}, x = j * (cw + g), y = i * (ch + g);
    s += '<rect x="' + x + '" y="' + y + '" width="' + cw + '" height="' + ch + '" rx="4" style="fill:' + (v.c || 'var(--soft)') + ';fill-opacity:' + (v.o == null ? 1 : v.o) + ';stroke:' + (v.e || 'var(--soft2)') + ';stroke-width:' + (v.e ? 3 : 1) + '"/>'
      + (v.t ? ML(x + cw / 2, y + ch / 2 + 6, [v.t], { z: v.z || 15, b: 700, c: v.tc || 'ink' }) : ''); }
  return s; };
/* 타임라인: 줄 = 유닛·warp, 가로 = 시간. segs [줄, 시작, 길이, 글, 색, 점선] */
const gantt = (o) => { const lw = o.lw || 200, u = o.u || 40, rh = o.rh || 44, g = o.g || 8; let s = '';
  o.lanes.forEach((n, i) => { s += T(lw - 14, i * (rh + g) + rh / 2 + 6, n, { a: 'end', z: 16, b: 700, c: 'mute' }) + L(lw, i * (rh + g) + rh + g / 2, lw + o.T * u, i * (rh + g) + rh + g / 2, 'stroke:var(--line);stroke-width:1'); });
  o.segs.forEach((q) => { const x = lw + q[1] * u, y = q[0] * (rh + g), w = q[2] * u - 3, c = q[4] || 'var(--mute)';
    s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + rh + '" rx="5" style="fill:' + c + ';fill-opacity:' + (q[5] ? .18 : .78) + ';stroke:' + c + ';stroke-width:2' + (q[5] ? ';stroke-dasharray:6 4' : '') + '"/>'
      + (q[3] ? ML(x + w / 2, y + rh / 2 + 6, [q[3]], { z: 15, b: 800, c: q[5] ? 'ink' : 'bg' }) : ''); });
  if (o.end != null) s += L(lw + o.end * u, -6, lw + o.end * u, o.lanes.length * (rh + g), 'stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4');
  return s; };
/* 가로 막대 한 줄: 라벨, 값, 최대값 기준 길이 */
const hbar = (x, y, w, h, v, max, c, lab, val) => T(x - 14, y + h / 2 + 7, lab, { a: 'end', z: 18, b: 700 }) + '<rect x="' + x + '" y="' + y + '" width="' + Math.max(3, v / max * w).toFixed(1) + '" height="' + h + '" rx="5" style="fill:' + c + ';fill-opacity:.82"/>'
  + T(x + v / max * w + 12, y + h / 2 + 7, val, { a: 'start', z: 18, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : c === BLUE ? 'blue' : 'ink' });
const tx = (s, z) => '<div class="abs nw" style="font-size:' + (z || 26) + 'px">' + KT(s) + '</div>';
const at = (l, t, html) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px">' + html + '</div>';

/* 유도 장 오른쪽의 작은 카드 두 개 */
const fig2 = (x, w, a, b) => at(x, 110, cardS({ x: 0, y: 0, w, h: 200, d: .3, head: a[0] }, inner(24, 80, w - 48, 20, a[1], 'b5'))
  + cardS({ x: 0, y: 226, w, h: 200, d: .4, cls: 'gl', head: b[0] }, inner(24, 80, w - 48, 20, b[1], 'b5')));
const hr = (t) => '<div class="abs" style="left:30px;right:30px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
/* 논문 서사 부품: 첫 장에 막힌 지점(p) · 핵심 통찰(i), 마지막 장에 근거(e) · 남은 한계(l)를 화면 본문으로 둔다.
 * 글 높이는 글자 폭 근사(textW)로 줄 수를 어림해 위에서부터 쌓는다. NC는 세로 카드, NS는 아래 띠(ws = 칸 너비),
 * N4는 한 장만 받는 논문의 2×2 띠. NS · N4는 무대 아래(y = 940)에 붙고 top을 돌려주어 위 그림 카드의 높이를 정한다 */
const NAR = { p: 'Where it was stuck', i: 'Key insight', e: 'Evidence', l: 'Remaining limits' };
const nH = (h, w, z) => { z = z || 19; return 30 + Math.max(1, Math.ceil(textW(h.replace(/<[^>]+>/g, ''), z) * 1.06 / w)) * z * 1.45; };
const nItem = (x, y, w, it, z) => inner(x, y, w, 17, NAR[it[0]], 'b8 g') + inner(x, y + 30, w, z || 19, it[1], 'b5');
/* NC는 카드 높이에 맞는 가장 큰 글자(22 → 19px)를 고른다 */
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

/* ---------- 통일 표기 (Parallelism A · B · C 공통) ---------- */
/* 상태 종류: c 색, t 글자 색 이름(ML · T의 c), n 이름. activation은 점선 테두리로 다른 상태와 구별한다 */
const KD = { P: { c: BLUE, t: 'blue', n: 'parameters' }, G: { c: SUB, t: 'amber', n: 'gradient' }, O: { c: 'var(--mute)', t: 'mute', n: 'optimizer state' }, A: { c: 'var(--ink)', t: 'ink', n: 'activation', dash: 1 } };
/* 상태 조각 하나(blk)와 이 rank에 없는 조각(hole), 앞 방법과 달라진 칸 표시(hlb) */
const blk = (x, y, w, h, k, t, z) => { const d = KD[k]; z = z || 15;
  return '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + Math.max(2, w).toFixed(1) + '" height="' + h + '" rx="4" style="fill:' + d.c + ';fill-opacity:' + (d.dash ? .07 : .3) + ';stroke:' + d.c + ';stroke-width:2' + (d.dash ? ';stroke-dasharray:6 4' : '') + '"/>'
    + (t ? ML(x + w / 2, y + h / 2 + z * .36, [].concat(t), { z, b: 800, c: d.t }) : ''); };
const hole = (x, y, w, h) => '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="4" style="fill:none;stroke:var(--soft2);stroke-width:1.5;stroke-dasharray:4 4"/>';
const hlb = (x, y, w, h) => '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="7" style="fill:none;stroke:var(--g);stroke-width:3.5"/>';
/* GPU 격자의 칸 하나: rows [상태, 가진 조각('all' | 번호 | 번호 배열 | null), 바뀜]. 한 줄의 칸 p개 = 그 상태 텐서를 p등분한 조각 */
const own = (h, p) => h === 'all' ? Array.from({ length: p }, (_, j) => j) : h == null ? [] : [].concat(h);
const gpuH = (n, rh, top) => (top == null ? 40 : top) + n * ((rh || 24) + 6) + 4;
const gpu = (x, y, w, name, rows, o) => { o = o || {}; const p = o.p || 4, rh = o.rh || 24, lx = 34, sw = (w - lx - 12 - (p - 1) * 3) / p, top = name ? 40 : 10;
  let s = B(x, y, w, gpuH(rows.length, rh, top), 'var(--soft2)', 'var(--card)', 10) + (name ? T(x + w / 2, y + 26, name, { z: 17, b: 800 }) : '');
  rows.forEach((r, i) => { const yy = y + top + i * (rh + 6), on = own(r[1], p);
    s += T(x + 18, yy + rh / 2 + 6, r[0], { z: 16, b: 800, c: KD[r[0]].t });
    for (let j = 0; j < p; j++) { const xx = x + lx + j * (sw + 3); s += on.indexOf(j) >= 0 ? blk(xx, yy, sw, rh, r[0]) : hole(xx, yy, sw, rh); }
    if (r[2]) s += hlb(x + lx - 5, yy - 3, w - lx - 2, rh + 6); });
  return s; };
/* collective 그림: 왼쪽 = 전, 오른쪽 = 후, 줄 = rank, 칸 = 텐서 조각. pre(r, j) · post(r, j)가 [상태, 글] 또는 null */
const coll = (o) => { const p = o.p || 4, cw = o.cw || 46, ch = o.ch || 30, g = 4, gx = o.gx || 130, W = p * (cw + g) - g; let s = '';
  for (let r = 0; r < p; r++) { const y = r * (ch + 8);
    s += T(-12, y + ch / 2 + 6, 'GPU ' + r, { a: 'end', z: 15, b: 700, c: 'mute' });
    for (let j = 0; j < p; j++) [[0, o.pre], [W + gx, o.post]].forEach((q) => { const v = q[1](r, j), x = q[0] + j * (cw + g); s += v ? blk(x, y, cw, ch, v[0], v[1], 14) : hole(x, y, cw, ch); }); }
  const my = p * (ch + 8) / 2 - 4;
  return s + AR(W + 14, my, W + gx - 14, my, 'var(--mute)', 3) + T(W + gx / 2, my - 14, o.op, { z: 16, b: 800, c: 'g' }); };
/* 메모리 막대: segs [상태, 값, 글]. 값은 max 기준 길이 */
const mbar = (x, y, w, h, segs, max, lab, val) => { let cx = x, s = T(x - 14, y + h / 2 + 7, lab, { a: 'end', z: 18, b: 700 });
  segs.forEach((g) => { const ww = g[1] / max * w; s += blk(cx, y, ww, h, g[0], ww > 46 ? g[2] : '', 15); cx += ww; });
  return s + T(cx + 12, y + h / 2 + 7, val, { a: 'start', z: 19, b: 800 }); };
/* 용량 선: 막대 그림 위 세로 점선과 라벨 */
const cap = (x, y1, y2, lab) => L(x, y1, x, y2, 'stroke:var(--ink);stroke-width:2;stroke-dasharray:7 5') + T(x, y1 - 10, lab, { z: 16, b: 800 });
/* 타임라인 막대 색: 계산 F 검정, B 회색, 통신은 옮기는 상태의 색(P 파라미터, G gradient, A activation) */
const TC = { F: 'var(--ink)', B: 'var(--mute)', P: BLUE, G: SUB, A: 'var(--dim)' };
const tl = (o) => gantt(Object.assign({}, o, { segs: o.segs.map((q) => [q[0], q[1], q[2], q[3], TC[q[4]] || q[4], q[5]]) }));
/* 범례 한 줄: [상태, 이름] */
const legend = (x, y, items, gap) => items.map((it, i) => blk(x + i * (gap || 230), y, 34, 24, it[0]) + T(x + i * (gap || 230) + 44, y + 19, it[1], { a: 'start', z: 17, b: 700 })).join('');
const LG4 = [['P', 'parameters'], ['G', 'gradient'], ['O', 'optimizer state'], ['A', 'activation']];

const DIMC = { 's': '#0a84ff', 'h': '#ff9f0a', '2h': '#30d158', '4h': '#bf5af2', 'h/2': '#ff375f', 's/t': '#40c8e0', 'h/t': '#ac8e68' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'DP' },
  { id: 'p3', tag: 'PART 3', name: 'TP · SP' },
  { id: 'p4', tag: 'PART 4', name: 'TP overlap' },
  { id: 'p5', tag: 'PART 5', name: 'GTP' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];
const EXH = 'H100 SXM HBM 80 GB (NVIDIA product page)';

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 왼쪽 위 rank 하나의 상태, 아래 학습 step 한 번(DP 쪽 통신), 오른쪽 위 층 하나 안(TP 쪽 통신). 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  param: [20, 136, 260, 40, 'parameter', [2]], grad: [20, 190, 260, 40, 'gradient', [2]], opst: [20, 244, 260, 40, 'optimizer state', [2]], act: [20, 298, 260, 40, 'activation', [3]],
  ln: [350, 200, 150, 40, 'LN · dropout', [3]], ag: [525, 200, 120, 40, 'all-gather', [3, 4], 1, 'from SP on'], colg: [670, 200, 150, 40, 'column GEMM', [3, 5]], gelu: [845, 200, 80, 40, 'GeLU'],
  rowg: [950, 200, 120, 40, 'row GEMM', [3]], rs: [1095, 200, 140, 40, 'reduce-scatter', [3, 4], 0, 'pre-SP: all-reduce'],
  pag: [20, 470, 180, 40, 'param all-gather', [2, 5], 1, 'sharded methods only'], fwd: [230, 470, 120, 40, 'forward'], bwd: [390, 470, 120, 40, 'backward'], gsync: [550, 470, 200, 40, 'gradient sync', [2]], opt: [790, 470, 170, 40, 'optimizer step'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 DP', 'state sharding, param AG, grad sync'], [3, 'PART 3 TP · SP', 'column · row GEMMs, LN region at 1/t'], [4, 'PART 4 TP overlap', 'overlap AG · RS with the GEMM'], [5, 'PART 5 GTP', 'param all-gather as GEMM input prep']],
  2: [['PyTorch DDP', ['gsync'], 'all-reduce grad buckets during backward'], ['ZeRO', ['param', 'grad', 'opst', 'gsync'], 'shard optimizer → grad → param to 1/N'], ['PyTorch FSDP', ['pag', 'param'], 'all-gather a flat unit, free after use'], ['FSDP2', ['param'], 'per-parameter dim-0 shards (DTensor)']],
  3: [['Megatron-LM', ['colg', 'rowg'], 'column then row GEMM, one all-reduce'], ['Sequence Parallel', ['ln', 'ag', 'rs', 'act'], 'split all-reduce into AG · RS, LN at 1/t']],
  4: [['Decomposed overlap', ['ag', 'rs'], 'chunk AG · RS with the GEMM, overlap'], ['Flux', ['ag', 'rs'], 'fuse comm into GEMM kernel tiles']],
  5: [['Generalized TP', ['pag', 'colg'], 'first GEMM waits only for its weight']] };
/* 고정 선: 아래 줄이 학습 step 한 번, forward에서 층 하나 안으로 점선 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'),
    dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(0, 96, 300, 262, 'var(--line)', 'var(--soft)', 16) + T(16, 122, 'one rank’s state', { a: 'start', z: 16, b: 700, c: 'mute' })
    + B(330, 96, 920, 190, 'var(--mute)', 'none', 14, true) + T(346, 122, 'inside one layer: each rank holds a slice (TP)', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [[500, 524], [645, 669], [820, 844], [925, 949], [1070, 1094]].map(([a, b]) => ar(a, 220, b, 220)).join('')
    + T(16, 446, 'one training step', { a: 'start', z: 16, b: 700, c: 'mute' }) + [[200, 229], [350, 389], [510, 549], [750, 789]].map(([a, b]) => ar(a, 490, b, 490)).join('')
    + dl(290, 470, 290, 400) + dl(290, 400, 700, 400) + ar(700, 400, 700, 288); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1290, ny: 330, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s papers, number = PART that changed it. Dashed cells exist only in some methods. Conceptual: one layer and one rank.', 'Green border = cell changed by this PART’s papers, number = paper on the right, faded text = cell changed in another PART. Dashed cells exist only in some methods.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Parallelism A: Data / Tensor', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Parallelism A<br>Data / Tensor')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From PyTorch DDP<br>to Generalized Tensor Parallelism') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['DP branch', 'DDP → ZeRO → FSDP → FSDP2', 'Splits the batch, then shards the optimizer state · gradient · parameters each rank used to replicate, trading memory for extra parameter all-gathers', ''],
    ['TP branch', 'Megatron → SP', 'Splits weights as column · row pairs, leaving 2 forward all-reduces per layer, and splits the replicated LayerNorm · dropout activations along the sequence to 1/t at the same communication volume', ''],
    ['Hiding communication', 'bucket · prefetch → decomposition → Flux', 'Hides collectives behind backward · GEMM. Chunk splitting stalled on GPUs, so communication was fused into GEMM tiles', ''],
    ['2026 generalization', 'GTP', 'For linear layers, folds both branches into one choice: "which of X · W to split and which to restore by all-gather". PP stays outside that frame', 'gl']];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'DP split the training state, TP the weight matrices,\nand **both moved to hiding communication behind compute**', short: 'Conclusion', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + (i % 2) * 850, y: 352 + Math.floor(i / 2) * 304, w: 830, h: 284, d: .2 + i * .1, cls: k[3], head: k[0] }, inner(34, 78, 760, 22, k[1], 'b8 ' + (i === 3 ? 'g' : '')) + inner(34, 128, 760, 19, k[2], 'b5'))).join('') });
}
/* 동기 ①: 학습 상태 메모리 */
{
  const X0 = 110, W = 1250, X = (v) => X0 + v / 1120 * W;
  const s = cap(X(80), 30, 136, 'H100 80 GB')
    + mbar(X0, 60, W, 64, [['P', 14, ''], ['G', 14, ''], ['O', 84, '']], 1120, '7B', '112 GB')
    + mbar(X0, 180, W, 64, [['P', 140, 'parameters 2Ψ'], ['G', 140, 'gradient 2Ψ'], ['O', 840, 'optimizer state 12Ψ (fp32 master · m · v)']], 1120, '70B', '1,120 GB');
slides.push({ part: 'p1', sub: 'Why it matters ① memory', short: 'Motivation: memory',
    title: 'Adam training state takes 16 B per parameter,\nso **even 7B exceeds one 80 GB H100**', cues: [],
    foot: foot('Ψ: number of parameters. 16Ψ = 2Ψ (16-bit parameters) + 2Ψ (16-bit gradient) + 12Ψ (fp32 master · Adam m · v), K = 12 in ZeRO §3.1. 7B: ' + tex(String.raw`7\text{B}\times 16 = 112`) + ' GB, 70B: ' + tex(String.raw`70\text{B}\times 16 = 1{,}120`) + ' GB, activations excluded. ' + EXH + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 330, d: .2, head: 'What if the training state (no activations) goes on one GPU?' }, svs(40, 70, 1500, 290, .95, s))
      + cardS({ x: 120, y: 702, w: 1680, h: 238, d: .4, cls: 'gl', head: 'Example from ZeRO §3: GPT-2 1.5B' }, inner(40, 80, 500, 40, '3 GB → over 24 GB', 'b8 g') + inner(40, 150, 500, 19, '16-bit weights only → all model states', 'b5')
        + inner(600, 92, 1040, 20, 'Cannot be trained with TensorFlow · PyTorch on one 32 GB V100. The same paper says plain DP runs OOM beyond <b class="g">1.4B</b>', 'b5')) });
}
/* 동기 ②: 네 collective */
{
  const AB = 'abcd';
  const C = [['all-gather: every shard to everyone', (r, j) => j === r ? ['P', String(j)] : null, (r, j) => ['P', String(j)], 'all-gather', tex(String.raw`\tfrac{p-1}{p}M`)],
    ['reduce-scatter: one summed shard each', (r, j) => ['G', AB[r] + j], (r, j) => j === r ? ['G', 'Σ' + j] : null, 'reduce-scatter', tex(String.raw`\tfrac{p-1}{p}M`)],
    ['all-reduce: the sum to everyone', (r, j) => ['G', AB[r] + j], (r, j) => ['G', 'Σ' + j], 'all-reduce', tex(String.raw`2\,\tfrac{p-1}{p}M`)],
    ['all-to-all: transpose the shards', (r, j) => ['A', r + '→' + j], (r, j) => ['A', j + '→' + r], 'all-to-all', tex(String.raw`\tfrac{p-1}{p}M`)]];
  slides.push({ part: 'p1', sub: 'Why it matters ② collectives', short: 'collective',
    title: 'Communication between ranks reduces to four collectives,\nand **only all-reduce sends twice as much per rank**', cues: [],
    foot: foot('M: tensor size one rank holds before the collective (for all-gather, the size after gathering), p: number of ranks. a0: GPU 0’s partial sum of shard 0, Σ0: sum of shard 0. The value at bottom right is what one rank sends with the ring algorithm.'),
    body: C.map((c, i) => cardS({ x: 120 + (i % 2) * 850, y: 352 + Math.floor(i / 2) * 304, w: 830, h: 284, d: .2 + i * .1, cls: i === 2 ? 'gl' : '', head: c[0] },
      svs(110, 76, 680, 160, 1, coll({ pre: c[1], post: c[2], op: c[3], gx: 170 })) + at(600, 236, tx('per rank ' + c[4], 20)))).join('') });
}
/* 동기 ③: ring all-reduce 통신량 */
{
  const R = 120, cx = 200, cy = 200, P4 = [0, 1, 2, 3].map((i) => [cx + R * Math.cos(-Math.PI / 2 + i * Math.PI / 2), cy + R * Math.sin(-Math.PI / 2 + i * Math.PI / 2)]);
  let ring = '';
  P4.forEach((q, i) => { const n = P4[(i + 1) % 4], a = Math.atan2(n[1] - q[1], n[0] - q[0]);
    ring += AR(q[0] + 40 * Math.cos(a), q[1] + 40 * Math.sin(a), n[0] - 40 * Math.cos(a), n[1] - 40 * Math.sin(a), NEW, 3); });
  P4.forEach((q, i) => { ring += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="34" style="fill:var(--card);stroke:var(--soft2);stroke-width:2"/>' + T(q[0], q[1] + 7, 'GPU ' + i, { z: 16, b: 800 }); });
  ring += T(cx, cy + 6, 'M/p per step', { z: 15, b: 700, c: 'g' });
  drv({ part: 'p1', sub: 'Why it matters ③ comm. volume', short: 'ring volume', steps: 2,
    title: 'all-reduce is reduce-scatter plus all-gather,\nso **each rank sends 2(p − 1)/p · M**',
    head: 'For p ranks to sum gradient M and all hold it, how much does one rank send?',
    rows: [[tex(String.raw`\text{all-reduce}(M) = \underbrace{\text{reduce-scatter}(M)}_{\text{sum per shard}} + \underbrace{\text{all-gather}(M)}_{\text{summed shards to everyone}}`), 0, 150],
      [tex(String.raw`\text{ring: } (p-1)\ \text{steps} \times \dfrac{M}{p} = \dfrac{p-1}{p}\,M \quad(\text{each})`), 1, 130],
      [tex(String.raw`\text{sent per rank} = \boxed{\class{g}{2\,\dfrac{p-1}{p}\,M}}\ \xrightarrow{\ p\,=\,4,\ M\,=\,14\text{ GB}\ }\ 21\text{ GB}`), 2, 140]],
    z: 27, top: 92, lw: 1100, fig: svs(1210, 110, 400, 400, 1, ring), cues: [],
    foot: foot('M = 14 GB: 16-bit gradient of a 7B model (example). ' + tex(String.raw`2\cdot\tfrac{3}{4}\cdot 14 = 21`) + ' GB. ZeRO §7.1 writes the large-p value, reduce-scatter Ψ + all-gather Ψ = 2Ψ. The all-reduce bus bandwidth factor 2(n − 1)/n in NCCL nccl-tests PERFORMANCE.md is the same formula.') });
}
/* 계보도: 왼쪽 열 DP, 오른쪽 열 TP, 아래 GTP. 화살표 라벨 = 앞 방법이 남긴 한계(뒤 논문 첫 장의 막힌 지점). 앞 논문의 남은 한계가 아닌 곳에서 온 문제는 라벨에 출처를 적는다 */
{
  const W = 300, H = 58, P = 116, Yr = (r) => 6 + r * P;
  const ST = { dp: ['var(--ink)', 'var(--soft)'], tp: [BLUE, 'var(--bs)'], gt: [NEW, 'var(--gs)'] };
  const N = {}, node = (id, x, r, name, sub, k, dash) => { const y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10, dash) + T(x + W / 2, y + 25, name, { z: 18, b: 800 }) + T(x + W / 2, y + 46, sub, { z: 14, b: 500, c: 'mute' }); };
  const xd = 60, xt = 860;
  const s = [['DD', xd, 0, 'PyTorch DDP', 'v1.1 · released 2019 · paper 2020', 'dp'], ['ZE', xd, 1, 'ZeRO', '2019 · state sharding', 'dp'], ['FS', xd, 2, 'PyTorch FSDP', '2023 · flat buffer per unit', 'dp'], ['F2', xd, 3, 'FSDP2', '2024 · per-parameter DTensor', 'dp'],
    ['ME', xt, 0, 'Megatron-LM', '2019 · column · row TP', 'tp'], ['MT', xt + 480, 0, 'Mesh-TensorFlow', '2018 · same insight', 'tp', true], ['SP', xt, 1, 'Sequence Parallel', '2022 · LN · dropout split', 'tp'], ['DE', xt, 2, 'Decomposed overlap', 'Wang 2023 · TE userbuffers', 'tp'], ['FL', xt, 3, 'Flux', '2024 · tile fusion', 'tp'],
    ['GT', 460, 4, 'Generalized TP', '2026 · unified as an X · W choice', 'gt']].map((a) => node.apply(null, a)).join('');
  const cx = (id) => N[id].x + W / 2, bot = (id) => N[id].y + H;
  const EL = (x, y, t, c) => T(x, y, t, { a: 'start', z: 15, b: 700, c: c || 'mute' });
  const V = (a, b, c, l1, l2) => AR(cx(a), bot(a), cx(b), N[b].y - 1, c, 2.4) + EL(cx(a) + 12, bot(a) + 24, l1) + (l2 ? EL(cx(a) + 12, bot(a) + 44, l2, 'amber') : '');
  const e = V('DD', 'ZE', 'var(--ink)', '16Ψ replicated per rank, OOM at 1.4B') + V('ZE', 'FS', 'var(--ink)', 'per-parameter broadcast: uneven load', 'source: FSDP §6') + V('FS', 'F2', 'var(--ink)', 'FlatParameter ignores parameter boundaries')
    + V('ME', 'SP', BLUE, 'LayerNorm · dropout activations replicated (10sbh)', 'source: SP §4.2.2') + V('SP', 'DE', BLUE, 'SP’s AG · RS exposed around the GEMM', 'Wang 2023 starts from the TP comm. share') + V('DE', 'FL', BLUE, 'small chunks underfill SMs; TE mean efficiency < 0')
    + L(N.MT.x, Yr(0) + H / 2, N.ME.x + W + 4, Yr(0) + H / 2, 'stroke:' + BLUE + ';stroke-width:2;stroke-dasharray:7 5') + T(N.MT.x + W / 2, bot('MT') + 44, 'dashed: same insight, different implementation', { z: 15, b: 700, c: 'mute' })
    /* GTP로 들어오는 두 화살표: FSDP · FSDP2 쪽은 대조, TP · SP 쪽은 계승 */
    + L(xd + W / 2, bot('F2'), xd + W / 2, Yr(4) + H / 2, 'stroke:var(--ink);stroke-width:2.4') + AR(xd + W / 2, Yr(4) + H / 2, N.GT.x - 1, Yr(4) + H / 2, 'var(--ink)', 2.4)
    + EL(xd + W / 2 + 12, bot('F2') + 22, 'contrast: all-gather as a pre-block step makes the first GEMM wait') + EL(xd + W / 2 + 12, bot('F2') + 42, 'source: GTP abstract', 'amber')
    + L(xt - 40, Yr(1) + H / 2, N.SP.x, Yr(1) + H / 2, 'stroke:' + BLUE + ';stroke-width:2.4') + L(xt - 40, Yr(0) + H / 2, N.ME.x, Yr(0) + H / 2, 'stroke:' + BLUE + ';stroke-width:2.4')
    + L(xt - 40, Yr(0) + H / 2, xt - 40, Yr(4) + H / 2, 'stroke:' + BLUE + ';stroke-width:2.4') + AR(xt - 40, Yr(4) + H / 2, N.GT.x + W + 1, Yr(4) + H / 2, BLUE, 2.4)
    + EL(xt - 24, Yr(4) + H / 2 - 2, 'from TP · SP: TP is bound to the NVLink domain, capping its degree') + EL(xt - 24, Yr(4) + H / 2 + 18, 'source: GTP §1', 'amber');
  const lg = [['dp', 'DP branch'], ['tp', 'TP branch'], ['gt', '2026 method folding both']].map((g, i) => B(i * 300, 560, 28, 24, ST[g[0]][0], ST[g[0]][1], 6) + T(38 + i * 300, 579, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + T(960, 579, 'amber: source of a problem not left by the previous method', { a: 'start', z: 17, b: 600, c: 'amber' })
    + T(0, 618, 'DP selected papers · Less memory: ZeRO-Offload · ZeRO-Infinity\u2003Narrower comm.: MiCS · ZeRO++\u2003Compiler · scale · structure: SimpleFSDP · FT-HSDP · veScale-FSDP', { a: 'start', z: 18, b: 500, c: 'mute' })
    + T(0, 648, 'TP overlap selected papers · Decomposition: PyTorch Async TP · Domino\u2003Fusion · signaling: T3 · TileLink · FlashOverlap', { a: 'start', z: 18, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each method fixed the limit left before (arrow labels),\nand **the two branches meet in GTP in 2026**', short: 'Lineage map',
    cues: [cue('How to read', 'Lower means later. The DDP paper (2020) came after ZeRO (2019), but ZeRO’s baseline was the PyTorch DDP implementation released in 2019')],
    body: svg(120, 330, 1680, 660, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const g = gpu(0, 0, 300, 'GPU 0', [['P', 'all'], ['G', 'all'], ['O', 0, true]], { rh: 26 });
  const c = coll({ pre: (r, j) => j === r ? ['P', String(j)] : null, post: (r, j) => ['P', String(j)], op: 'all-gather', cw: 38, ch: 26, gx: 110 });
  const m = mbar(90, 20, 520, 44, [['P', 15, '15'], ['G', 15, '15'], ['O', 90, 'optimizer 90']], 120, 'DDP', '120 GB') + mbar(90, 90, 520, 44, [['P', 15, '15'], ['G', 15, '15'], ['O', 1.4, '']], 120, 'ZeRO-1', '31.4 GB') + hlb(90 + 30 / 120 * 520 - 3, 87, 14, 50);
  const t = tl({ lanes: ['compute', 'comm.'], T: 12, u: 46, rh: 40, lw: 80, segs: [[0, 0, 4, 'backward', 'B'], [1, 2, 2, 'AR', 'G'], [0, 4, 4, 'backward', 'B'], [1, 6, 2, 'AR', 'G'], [1, 8, 2, 'AR', 'G']] });
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'Every method goes into the same four figures;\n**only cells changed from before get a green border**', short: 'Unified notation', cues: [],
    foot: foot('Figure values are illustrative. The memory bars use the paper’s 7.5B · N<sub>d</sub> = 64 example from ZeRO.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 284, d: .2, head: 'GPU grid: the shards this rank holds' }, sv(40, 80, 320, 160, g) + inner(390, 84, 400, 18, 'one row = one state, cell = one of p shards of that tensor', 'b5') + inner(390, 154, 400, 18, 'dashed empty cell = not on this rank', 'b5 m') + svs(390, 200, 420, 40, 1, legend(0, 6, LG4.slice(0, 2), 200)) + svs(390, 236, 420, 40, 1, legend(0, 6, LG4.slice(2), 200)))
      + cardS({ x: 970, y: 352, w: 830, h: 284, d: .3, head: 'collective figure: before → after, row = rank' }, svs(100, 80, 520, 150, 1, c) + at(600, 110, tx('per rank ' + tex(String.raw`\tfrac{p-1}{p}M`), 20)) + inner(600, 170, 200, 18, 'comm. volume', 'b5 m'))
      + cardS({ x: 120, y: 656, w: 830, h: 284, d: .4, head: 'Memory bar: state per rank, stacked' }, svs(60, 88, 740, 150, 1, m))
      + cardS({ x: 970, y: 656, w: 830, h: 284, d: .5, head: 'Timeline: compute and comm. bars overlapping' }, svs(30, 88, 640, 100, 1, t) + inner(40, 200, 760, 18, 'Compute: black forward, gray backward. Comm. (AR = all-reduce, AG = all-gather, RS = reduce-scatter): color of the state moved', 'b5 m')) });
}

mapSlide(MAPCFG, 'p1', 0, 'This deck’s papers change rank state, step traffic,\nand **the traffic around GEMMs in a layer**', 'Structure map');

/* ---------- PART 2 DP ---------- */
mapSlide(MAPCFG, 'p2', 2, 'The DP branch **shards the copied state**\nand all-gathers it back when needed', 'DP map');
drv({ part: 'p2', sub: 'PyTorch DDP: derivation', short: 'DDP derivation', steps: 2,
  title: 'Per-parameter all-reduce sends small and late, so\n**gradients are bucketed and overlapped with backward**',
  head: 'When, and in how many pieces, should gradient M be all-reduced?',
  rows: [[tex(String.raw`\text{naive: } T = T_{\text{bwd}} + \sum_{i=1}^{K}\Big(\alpha + \dfrac{m_i}{\beta}\Big)\quad(K\ \text{parameters})`), 0, 130],
    [tex(String.raw`\text{bucket } b\text{: } T = T_{\text{bwd}} + \class{g}{\dfrac{M}{b}}\,\alpha + \dfrac{M}{\beta}`), 1, 120],
    [tex(String.raw`\text{overlap: } T \approx \class{g}{\max}\Big(T_{\text{bwd}},\ \dfrac{M}{b}\alpha + \dfrac{M}{\beta}\Big) + \underbrace{\alpha + \dfrac{b}{\beta}}_{\text{last bucket}}`), 2, 150]],
  z: 23, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Naive DDP all-reduces each parameter after backward ends: small-tensor collectives are slow (sending 60M fp32, larger tensors cut total time and NCCL is not saturated even at 20M), and communication starts only after compute, so nothing overlaps. ResNet152 backward (~250 ms) is the same order as NCCL communication (2 Quadro GP100, NVLink)'],
    ['i', 'Collectives are efficient on large tensors and backward takes the same order of time as communication, so grouping gradients into <b class="g">moderately sized buckets</b> gains both communication efficiency and overlap with backward']],
  foot: foot(paper('PyTorch Distributed: Experiences on Accelerating Data Parallel Training', 2020, '2006.15704') + '. α: fixed latency per collective, β: bandwidth, ' + tex(String.raw`m_i`) + ': gradient size of parameter i, M: total gradient. The α · β formula is an illustrative approximation.') });
{
  const L4 = ['L4', 'L3', 'L2', 'L1'];
  const nv = tl({ lanes: ['compute', 'comm.'], T: 16, u: 52, rh: 44, lw: 90, segs: L4.map((n, i) => [0, i * 2, 2, n + ' bwd', 'B']).concat([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [1, 8 + i * .9, .9, '', 'G'])) });
  const bk = tl({ lanes: ['compute', 'comm.'], T: 16, u: 52, rh: 44, lw: 90, segs: L4.map((n, i) => [0, i * 2, 2, n + ' bwd', 'B']).concat([[1, 4, 2, 'bucket 1 AR', 'G'], [1, 8, 2, 'bucket 2 AR', 'G']]) });
  const gg = [0, 1, 2, 3].map((r) => gpu((r % 2) * 250, Math.floor(r / 2) * 150, 230, 'GPU ' + r, [['P', 'all'], ['G', 'all'], ['O', 'all']], { rh: 22 })).join('');
  slides.push({ part: 'p2', sub: 'PyTorch DDP: figure', short: 'DDP figure', steps: 1,
    title: 'Filling buckets in reverse order and sending when ready\nleaves **only the last bucket after backward**', cues: [],
    foot: foot('Timeline is a sketch (4 layers, 2 buckets); lengths are not to scale. Default bucket size 25 MB.'),
    body: cardS({ x: 120, y: 352, w: 560, h: 588, d: .2, head: 'GPU grid: all ranks replicate all' }, sv(30, 90, 500, 290, gg) + inner(30, 400, 500, 19, 'only the batch is split', 'b5'))
      + cardS({ x: 700, y: 352, w: 1100, h: 588, d: .3, cls: 'gl', head: 'Backward and all-reduce timeline' }, inner(40, 80, 1000, 19, 'naive: a small all-reduce per parameter after backward ends', 'b5 m') + sv(20, 120, 1000, 100, nv)
        + Hs(1, inner(40, 250, 1000, 19, 'bucket: when a bucket (<b class="g">reverse model.parameters() order</b>) fills, a hook all-reduces it async', 'b5') + sv(20, 290, 1000, 100, bk)
          + inner(40, 420, 1000, 19, 'All ranks keep the same bucket order. During gradient accumulation, no_sync skips synchronization', 'b5 m'))) });
}
{
  const sp = hbar(150, 20, 440, 44, 38.0, 40, NEW, 'ResNet50', '38.0% faster') + hbar(150, 84, 440, 44, 35.2, 40, NEW, 'BERT', '35.2% faster');
  const mb = mbar(90, 20, 520, 44, [['P', 15, '15'], ['G', 15, '15'], ['O', 90, 'optimizer 90']], 120, '7.5B', '120 GB') + cap(90 + 32 / 120 * 520, 8, 76, 'V100 32 GB');
  const ns = NS([['e', 'Controlled comparison (overlap off vs on, NCCL): ResNet50 <b class="g">38.0%</b>, BERT 35.2% faster (32 V100 = 4 servers × 8, synthetic input, batch unverified). Bucket size sweep (16 V100, ResNet50 0–50 MB · BERT 0–200 MB): the best is ResNet50 + NCCL 10–25 MB, BERT + NCCL 50 MB, Gloo 5 MB, so it differs per model · backend'],
    ['l', 'Reverse-order assignment is an approximation ("not a perfect solution") and no setting fits every case. At 256 GPUs iteration latency doubles, so effective scaling is 128. The model must fit on one device; the paper leaves that case to model parallelism · ZeRO (§4.1, §7)']], [900, 780]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'PyTorch DDP: evidence and limits', short: 'DDP evidence',
    title: 'Overlap made ResNet50 · BERT 38% · 35% faster,\nbut **every rank holds the whole model**', cues: [],
    foot: foot('Right bar: ZeRO’s 7.5B example (16Ψ = 120 GB) placed on one DDP rank.'),
    body: cardS({ x: 120, y: 352, w: 830, h: ch, d: .2, head: 'Effect of turning overlap on (NCCL, 32 GPUs)' }, svs(10, 90, 760, 150, Math.min(1.05, (ch - 100) / 150), sp))
      + cardS({ x: 970, y: 352, w: 830, h: ch, d: .3, head: 'Memory per rank does not depend on rank count' }, svs(10, 90, 760, 150, Math.min(1.05, (ch - 100) / 150), mb))
      + ns.html });
}
drv({ part: 'p2', sub: 'ZeRO: derivation', short: 'ZeRO derivation', steps: 3,
  title: 'DP replicates 16Ψ per rank and stops at 1.4B;\n**sharding the state brings 7.5B to 1.9 GB per rank**',
  head: 'A 7.5B model on 64 ranks (N<sub>d</sub> = 64): model states per rank?',
  rows: [[tex(String.raw`\text{DP: } 2\Psi + 2\Psi + 12\Psi = 16\Psi = 120\text{ GB}`), 0, 100],
    [tex(String.raw`P_{os}\text{: } 4\Psi + \class{g}{\dfrac{12\Psi}{N_d}} = 31.4\text{ GB}`), 1, 110],
    [tex(String.raw`P_{os+g}\text{: } 2\Psi + \class{g}{\dfrac{14\Psi}{N_d}} = 16.6\text{ GB}`), 2, 110],
    [tex(String.raw`P_{os+g+p}\text{: } \boxed{\class{g}{\dfrac{16\Psi}{N_d}}} = 1.9\text{ GB}`), 3, 110]],
  z: 25, top: 88, lw: 1100, cues: [],
  nar: [['p', 'Plain DP (PyTorch DDP) replicates model states on every rank, so it runs OOM beyond 1.4B on a 32 GB V100. GPT-2 1.5B has 3 GB of fp16 weights but over 24 GB of model states. The alternative, MP, gets about 5 TFlops per V100 (under 5% of peak) when 40B spans two DGX-2 nodes'],
    ['i', 'DP stores model states redundantly on every rank, yet each state is not always needed, so <b class="g">sharding them and communicating only when needed</b> cuts memory while keeping DP’s compute granularity and communication volume']],
  foot: foot(paper('ZeRO: Memory Optimizations Toward Training Trillion Parameter Models', 2019, '1910.02054') + ' v3. Ψ = 7.5B, N<sub>d</sub> = 64, K = 12. ' + tex(String.raw`30 + 90/64 = 31.4`) + ', ' + tex(String.raw`15 + 105/64 = 16.6`) + ', ' + tex(String.raw`120/64 = 1.9`) + ' GB (paper Fig. 1).') });
{
  /* 원리 장: DP 대 ZeRO stage 3, 원문 Fig. 1의 7.5B · N_d = 64 예시. GPU 4개만 그림 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const g4 = (f) => [0, 1, 2, 3].map((r) => gpu(24 + (r % 2) * 396, 20 + Math.floor(r / 2) * 150, 376, 'GPU ' + r, f(r), { rh: 22 })).join('');
  const B1 = g4(() => [['P', 'all'], ['G', 'all'], ['O', 'all']]) + lt(330, '16Ψ = 120 GB per rank', 'ink', 20) + lt(362, 'traffic 2Ψ (gradient all-reduce)');
  const A1 = g4((r) => [['P', r, 1], ['G', r, 1], ['O', r, 1]]) + lt(330, '16Ψ / N<tspan baseline-shift="sub" font-size="70%">d</tspan> = 1.9 GB per rank', 'g', 20) + lt(362, 'traffic 3Ψ = 1.5× (adds parameter all-gather)');
  principle({ part: 'p2', sub: 'ZeRO: stage by stage', short: 'ZeRO figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Sharding optimizer → gradient → parameter makes\n**memory per rank 1/64 and traffic 1.5×**', metric: 'model states per rank',
    B: { h: 'DP (DDP): every rank copies all three', fig: B1, v: 120, t: '120 GB' }, A: { h: 'ZeRO stage 3: all three split by rank', fig: A1, v: 1.9, t: '1.9 GB' },
    keep: '7.5B model and 64 ranks; each rank still computes the same model on its own batch (the DP unit)',
    foot: foot('Ψ: parameter count; 4 ranks drawn. The paper’s Fig. 1 example, 7.5B · N<sub>d</sub> = 64: ' + tex(String.raw`P_{os}`) + ' 31.4 GB, ' + tex(String.raw`P_{os+g}`) + ' 16.6 GB. Stage 3 is analyzed, not implemented, in the paper. Traffic from §7.1 · 7.2. Bars start at 0.') });
}
{
  const mx = hbar(240, 10, 640, 46, 40, 150, 'var(--mute)', 'C1 Pos', '40B') + hbar(240, 72, 640, 46, 60, 150, 'var(--mute)', 'C2 +Pa', '60B') + hbar(240, 134, 640, 46, 140, 150, NEW, 'C4 Pos+g', '140B') + hbar(240, 196, 640, 46, 150, 150, NEW, 'C5 +cpu', '150B');
  const ns = NS([['e', 'Controlled comparison: at batch 16 · MP 16, changing only the enabled optimizations raises the largest trainable model C1 (Pos) 40B → C2 (+Pa) 60B → C4 (Pos+g) 140B → C5 (+cpu) <b class="g">150B</b> (GPU count unverified). Against DDP on 128 GPUs, ZeRO averages over 40 TFlops per GPU up to 13B, DDP under 20 TFlops at 1.4B (model sizes differ, so not fully controlled)'],
    ['l', 'Pos+g+p (stage 3) was only analyzed, not implemented, and costs 1.5× communication. The paper says training a 1T model needs exa-flop-scale compute']], [1060, 620]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'ZeRO: evidence and limits', short: 'ZeRO evidence',
    title: 'Raising only the sharding stage at the same batch · MP\n**grows the largest model from 40B to 150B**', cues: [],
    foot: foot('Pa: activation partitioning, cpu: activation CPU offload (ZeRO-R in the paper). The implemented scope is Pos+g + ZeRO-R (named ZeRO-100B in the paper).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Largest trainable model size (paper Fig. 6)' }, svs(240, 80, 1100, 250, Math.min(1.15, (ch - 96) / 250), mx)) + ns.html });
}
drv({ part: 'p2', sub: 'PyTorch FSDP: derivation', short: 'FSDP derivation', steps: 2,
  title: 'Per-parameter broadcast loads ranks unevenly, so\n**FSDP all-gathers a flat unit buffer and frees it after use**',
  head: '7B split over 8 GPUs: peak per rank during forward · backward?',
  rows: [[tex(String.raw`M_{\text{peak}} \approx \underbrace{\dfrac{16\Psi}{N}}_{\text{sharded model states}} + \underbrace{\class{g}{2\Psi_u + 2\Psi_u}}_{\text{params · grads of the largest unit}}`), 0, 160],
    [tex(String.raw`\text{one unit per layer } (\Psi_u = 7\text{B}/32)\text{: } 14 + 0.9 = \boxed{\class{g}{14.9\text{ GB}}}`), 1, 120],
    [tex(String.raw`\text{whole model as one unit: } 14 + 28 = 42\text{ GB}`), 2, 110]],
  z: 24, top: 92, lw: 1100, cues: [],
  nar: [['p', 'DDP needs parameters · gradients · optimizer state to fit on one GPU, so a 40 GB GPU likely runs OOM beyond 1B. Earlier work such as ZeRO shards per parameter with broadcast · gather, loading ranks unevenly, and patches framework internals that can break as PyTorch changes (FSDP §6)'],
    ['i', 'Restoring one unit by all-gather just before use and freeing it afterwards makes the peak <b class="g">the sharded model + the largest unit</b>; at equal volume, large even collectives are faster, so a unit’s parameters go into one flat buffer']],
  foot: foot(paper('PyTorch FSDP: Experiences on Scaling Fully Sharded Data Parallel', 2023, '2304.11277') + '. Example values: Ψ = 7B, N = 8, 32 layers. ' + tex(String.raw`16\cdot 7/8 = 14`) + ' GB, ' + tex(String.raw`4\cdot 0.22 = 0.9`) + ' GB, activations excluded. The formula approximates the prose of paper §3.') });
{
  const t = tl({ lanes: ['compute', 'all-gather', 'reduce-scatter'], T: 18, u: 58, rh: 44, lw: 150,
    segs: [[1, 0, 1, 'u1', 'P'], [0, 1, 2, 'F u1', 'F'], [1, 1, 1, 'u2', 'P'], [0, 3, 2, 'F u2', 'F'], [1, 3, 1, 'u3', 'P'], [0, 5, 2, 'F u3', 'F'],
      [0, 7, 3, 'B u3', 'B'], [1, 7, 1, 'u2', 'P'], [1, 10, 1, 'u1', 'P'], [2, 11, 1, 'u3', 'G'], [0, 10, 3, 'B u2', 'B'], [2, 13, 1, 'u2', 'G'], [0, 13, 3, 'B u1', 'B'], [2, 16, 1, 'u1', 'G']] });
  const hy = [0, 1].map((g) => B(g * 215, 0, 200, 160, 'var(--soft2)', 'var(--card)', 10) + T(g * 215 + 100, 28, 'group ' + g + ' (node)', { z: 17, b: 800 })
    + [0, 1].map((k) => B(g * 215 + 14 + k * 90, 46, 82, 50, BLUE, 'var(--bs)', 8) + T(g * 215 + 55 + k * 90, 78, 'GPU ' + (g * 2 + k), { z: 16, b: 800, c: 'blue' })).join('')
    + T(g * 215 + 100, 132, 'inside: reduce-scatter', { z: 16, b: 700, c: 'amber' })).join('') + L(200, 80, 215, 80, 'stroke:' + SUB + ';stroke-width:3') + T(207, 196, 'across groups: all-reduce', { z: 16, b: 700, c: 'amber' });
  slides.push({ part: 'p2', sub: 'PyTorch FSDP: figure', short: 'FSDP figure',
    title: 'FSDP picks when (prefetch) and where (Hybrid Sharding)\nunits talk, **so compute does not wait on parameters**', cues: [],
    foot: foot('Timeline is a sketch (3 units); lengths are not to scale. The paper’s term is Hybrid Sharding (the names HYBRID_SHARD · HSDP do not appear in it).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'Per-unit all-gather → compute → free, with backward prefetch' }, svs(20, 100, 1200, 170, .93, t)
        + inner(40, 300, 1100, 19, 'all-gathers run on a separate stream, with at most 2 in flight (rate limiter)', 'b5') + inner(40, 360, 1100, 19, 'backward: issuing <b class="g">the u2 all-gather before the u3 reduce-scatter</b> lets B u2 start right away', 'b5') + inner(40, 420, 1100, 19, 'forward prefetch: issues the next unit’s all-gather before computing the current one (when every iteration has the same graph)', 'b5 m'))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, head: 'Hybrid Sharding' }, svs(30, 90, 415, 210, 1, hy) + inner(30, 320, 415, 19, 'Shards only within a group and replicates across groups, keeping all-gathers on the fast links', 'b5')) });
}
{
  const PC = ['a', 'a', 'a', 'a', 'a', 'b', 'b', 'b', 'b', 'c', 'c', 'c'], cw = 64;
  let f = T(0, 18, 'FlatParameter of 12 cells concatenating W_a(5) · W_b(4) · W_c(3)', { a: 'start', z: 16, b: 700, c: 'mute' });
  PC.forEach((c, i) => { const r = Math.floor(i / 3); f += blk(i * (cw + 4) + r * 18, 34, cw, 48, 'P', c, 16); });
  [0, 1, 2, 3].forEach((r) => { const x = r * 3 * (cw + 4) + r * 18; f += T(x + 1.5 * (cw + 4) - 2, 112, 'GPU ' + r, { z: 15, b: 700, c: r === 1 ? 'amber' : 'mute' }); });
  f += B(3 * (cw + 4) + 18 - 4, 28, 3 * (cw + 4) + 4, 60, SUB, 'none', 8) + T(3 * (cw + 4) + 18 + 100, 140, 'GPU 1 holds the end of W_a and the start of W_b', { z: 15, b: 700, c: 'amber' });
  const ns = NS([['e', 'Controlled comparison: backward prefetch makes GPT-175B about 18% faster (holds at 128–512 GPUs). The rate limiter gives up to 5× on T5-11B but is 5% slower on DeepViT-8B. Against DDP, TFLOPS is similar for T5-611M · 2.28B, and DDP runs OOM beyond 2.28B (A100 80 GB, GPU count · batch unverified). Headline: minGPT-175B on 128–512 A100s, batch 1 · 2, over 173 · 186 TFLOPS per GPU'],
    ['l', 'FlatParameter sharding ignores parameter boundaries, so per-parameter norms or second-order optimizers differ from local training ("open research question"). Shared parameters should go in the nearest common parent unit. Full sharding costs 1.5× DDP’s communication with a ring']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'PyTorch FSDP: evidence and limits', short: 'FSDP evidence',
    title: 'Prefetch made 175B 18% faster,\nbut **the flat buffer ignores parameter boundaries**', cues: [],
    foot: foot('The figure above uses illustrative sizes (12 elements, 4 ranks). The paper says combining with TP is possible as a prototype (parallelize_module) (§7.1.2).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Splitting a FlatParameter evenly over 4 ranks' }, svs(200, 70, 900, 150, Math.min(1.4, (ch - 80) / 150), f)) + ns.html });
}
{
  const cw = 64, X = (i) => i * (cw + 4) + Math.floor(i / 3) * 18;
  let a = T(0, -14, 'FSDP1: concatenate, then split 12 cells into 4', { a: 'start', z: 16, b: 700, c: 'mute' });
  ['a', 'a', 'a', 'a', 'a', 'b', 'b', 'b', 'b', 'c', 'c', 'c'].forEach((c, i) => { a += blk(X(i), 0, cw, 46, 'P', c, 16); });
  [0, 1, 2, 3].forEach((r) => { a += T(X(r * 3) + 1.5 * (cw + 4) - 2, 72, 'GPU ' + r, { z: 15, b: 700, c: 'mute' }); });
  let b = T(0, -14, 'FSDP2: split dim-0 of each parameter into 4 (DTensor Shard(0))', { a: 'start', z: 16, b: 700, c: 'mute' });
  [['W_a', 8], ['W_b', 4], ['W_c', 4]].forEach((w, k) => { const x0 = k * 300; b += T(x0 + 110, 24, w[0], { z: 16, b: 800, c: 'blue' });
    for (let r = 0; r < 4; r++) b += blk(x0, 40 + r * 40, 220, 34, 'P', 'GPU ' + r + ' · ' + (w[1] / 4) + (w[1] > 4 ? ' rows' : ' row'), 14) + (r === 0 ? '' : ''); b += hlb(x0 - 4, 36, 228, 164); });
  slides.push({ part: 'p2', sub: 'FSDP2: problem and insight', short: 'FSDP2 figure',
    title: 'FlatParameter blocked per-parameter handling,\nso **FSDP2 shards each parameter along dim-0**', cues: [],
    foot: foot('FSDP2: PyTorch fully_shard, TorchTitan, 2024, arXiv:2410.06511 · PyTorch RFC #114299 · torchtitan PR #165. Figure sizes are illustrative.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'Two ways to split the same three parameters over 4 ranks' }, svs(60, 110, 1080, 100, .96, a) + hr(250) + svs(60, 310, 1080, 220, .96, b))
      + NC(1325, 352, 475, 588, [['p', 'FSDP1’s FlatParameter bundles parameters, making per-parameter handling (freeze · cast) hard; state dict code grew to thousands of lines and needs extra communication, and resharding for other parallelisms is complex. Case: with FSDP1 + SP, clip_grad_norm_ skipped the all-reduce along the TP mesh and gave wrong results'],
        ['i', 'Returning the shard unit to the parameter and expressing it as a DTensor makes the training and saved layouts identical, so <b class="g">state dicts need no communication</b> and it composes with other DTensor parallelisms. The extra copies around collectives are offset by dedicated kernels']]) });
}
{
  const br = hbar(250, 10, 560, 42, 67.23, 70, 'var(--mute)', 'FSDP1 · selective AC', '67.23%') + hbar(250, 62, 560, 42, 62.51, 70, NEW, 'FSDP2 · selective AC', '62.51%')
    + hbar(250, 140, 560, 42, 33.82, 70, 'var(--mute)', 'FSDP1 · full AC', '33.82%') + hbar(250, 192, 560, 42, 32.64, 70, NEW, 'FSDP2 · full AC', '32.64%');
  const ns = NS([['e', 'Controlled comparison (vs FSDP1, same hardware): Llama-7B, 8 H100, local batch 8, seq 2048, bf16: selective AC peak reserved 67.23% → 62.51% (<b class="g">about 7% lower</b>), full AC 33.82% → 32.64% (about 3.5%), matching loss curves. The +1.5% throughput comes from one reduce-scatter division kernel and the default of not resharding the last block, not from per-parameter sharding'],
    ['l', 'Copies appear around collectives, and non-dim-0 axes add more. There is no automatic bucketing, so users choose the communication groups. For FSDP in general, beyond about 512 GPUs collective latency grows with world size']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'FSDP2: evidence and limits', short: 'FSDP2 evidence',
    title: 'On the same Llama-7B · 8 H100,\n**peak memory drops about 7% with the same loss**', cues: [],
    foot: foot('peak reserved = % of H100 memory (PR #165; model name from ' + ref('torchtitan docs/fsdp.md', 'https://github.com/pytorch/torchtitan/blob/f6b9152e/docs/fsdp.md') + ' · TorchTitan appendix B.1). ' + tex(String.raw`(67.23-62.51)/67.23 = 7.0\%`) + ', ' + tex(String.raw`(33.82-32.64)/33.82 = 3.5\%`) + '. Memory management without recordStream made the rate limiter unnecessary.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Peak reserved memory (FSDP1 vs FSDP2)' }, svs(300, 76, 1000, 240, Math.min(1, (ch - 90) / 240), br)) + ns.html });
}
{
  const G3 = [['Less memory', [['ZeRO-Offload (2021)', 'Training 10B efficiently needs 16 V100 / gradients · optimizer state · update on CPU, parameters and forward · backward on GPU'], ['ZeRO-Infinity (2021)', 'Just fitting 1T takes 800 V100 / all model states to CPU · NVMe, memory-centric tiling']]],
    ['Narrower communication', [['MiCS (2022)', 'On V100 + 100 Gbps cloud, intra-node bandwidth is about 24× inter-node / shard only within a partition group, replicate across groups'], ['ZeRO++ (2023)', '28 TFLOPs per GPU at low bandwidth (1 IB) / quantized all-gather · intra-node copy · all-to-all quantized gradients cut communication 4×']]],
    ['Compiler · scale · structure', [['SimpleFSDP (2024)', 'torch.compile struggles to trace hook-based prefetch / put collectives into the graph via parametrization'], ['FT-HSDP (2026)', 'A failure every 18 min at 100K GPUs (estimate), 44% effective training / isolate failures per replica'], ['veScale-FSDP (2026)', 'Element · row sharding clashes with block quantization · Muon / RaggedShard with a chosen block size']]]];
  slides.push({ part: 'p2', sub: 'Selected papers of the DP branch', short: 'DP selected',
    title: 'DP follow-ups split into cutting memory further\nor **narrowing the communication scope**', cues: [],
    foot: foot('Each row: paper (year) where it was stuck / key insight. ZeRO-Offload · ZeRO-Infinity · MiCS · ZeRO++ · SimpleFSDP · FT-HSDP · veScale-FSDP are, in order, arXiv:2101.06840, arXiv:2104.07857, arXiv:2205.00119, arXiv:2306.10209, arXiv:2411.00284, arXiv:2602.00277, arXiv:2602.22437.'),
    body: G3.map((g, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 588, d: .2 + i * .1, cls: i === 1 ? 'gl' : '', head: g[0] },
      g[1].map((q, k) => { const y = 80 + k * (g[1].length === 3 ? 165 : 240); return (k ? '<div class="abs" style="left:30px;right:30px;top:' + (y - 14) + 'px;border-top:1.5px solid var(--line)"></div>' : '') + inner(30, y, 480, 19, q[0], 'b8') + inner(30, y + 34, 480, 18, q[1], 'b5'); }).join(''))).join('') });
}

/* ---------- PART 3 TP · SP ---------- */
mapSlide(MAPCFG, 'p3', 3, 'The TP branch **splits GEMMs inside a layer**\nand SP splits the LN region too', 'TP map');
/* 연산자 표기: 이 deck은 원문 기호(Megatron f · g, SP g · ḡ) 대신 "forward 동작 / backward 동작"으로 쓴다 */
const OPN = (x, y, w, f, b, hl) => B(x, y, w, 64, hl ? NEW : SUB, hl ? 'var(--gs)' : 'var(--soft)', 10) + T(x + w / 2, y + 27, f, { z: 15, b: 800, c: hl ? 'g' : 'amber' }) + T(x + w / 2, y + 50, b, { z: 14, b: 700, c: 'mute' });
const BX = (x, y, w, t1, t2, k) => B(x, y, w, 64, k === 'r' ? 'var(--soft2)' : k === 'g' ? NEW : BLUE, k === 'r' ? 'var(--soft)' : k === 'g' ? 'var(--gs)' : 'var(--bs)', 10) + T(x + w / 2, y + (t2 ? 27 : 39), t1, { z: 16, b: 800, c: k === 'r' ? 'ink' : k === 'g' ? 'g' : 'blue' }) + (t2 ? T(x + w / 2, y + 50, t2, { z: 14, b: 600, c: 'mute' }) : '');
drv({ part: 'p3', sub: 'Megatron-LM: derivation', short: 'Megatron derivation', steps: 2,
  title: 'To get past DP, which needs the model on one GPU,\n**Megatron splits weights as column · row pairs**',
  head: 'MLP Z = GeLU(XA)B on 2 GPUs: where is the communication?',
  rows: [[tex(String.raw`\text{A by rows: } Y = \mathrm{GeLU}(\class{dl_s_h/2}{X_1}\class{dl_h/2_4h}{A_1} + \class{dl_s_h/2}{X_2}\class{dl_h/2_4h}{A_2}) \ne \mathrm{GeLU}(X_1A_1) + \mathrm{GeLU}(X_2A_2)`), 0, 120],
    [tex(String.raw`\text{A by columns: } [\,\class{dl_s_2h}{Y_1},\ \class{dl_s_2h}{Y_2}\,] = [\,\class{g}{\mathrm{GeLU}(\class{dl_s_h}{X}\class{dl_h_2h}{A_1})},\ \class{g}{\mathrm{GeLU}(\class{dl_s_h}{X}\class{dl_h_2h}{A_2})}\,]\quad(\text{no communication})`), 1, 120],
    [tex(String.raw`\text{B by rows: } \class{dl_s_h}{Z} = \class{dl_s_4h}{[\,Y_1\ Y_2\,]}\class{dl_4h_h}{\begin{bmatrix}B_1\\B_2\end{bmatrix}} = \class{dl_s_2h}{Y_1}\class{dl_2h_h}{B_1} + \class{dl_s_2h}{Y_2}\class{dl_2h_h}{B_2}\ \Rightarrow\ \boxed{\text{one all-reduce}}`), 2, 150]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'DP and activation checkpointing need the whole model on one GPU. GPipe · Mesh-TensorFlow require rewriting the model and rely on dedicated compilers · frameworks still in development, and GPipe has a pipeline bubble. Baseline: a 1.2B model on one V100 32 GB at 39 TFLOPs (30% of peak)'],
    ['i', 'GeLU is nonlinear, so splitting the first GEMM by rows needs a sync before GeLU, but splitting by columns lets each shard apply it separately; cutting <b class="g">the first GEMM by columns and the second by rows</b> removes communication between the two GEMMs']],
  foot: foot(paper('Megatron-LM: Training Multi-Billion Parameter Language Models Using Model Parallelism', 2019, '1909.08053') + ' v4. s: number of tokens. Splitting A by rows also splits X by columns. Same insight as Mesh-TensorFlow, but it patches a few places in PyTorch instead of using a compiler (§2.3).') });
{
  const row = (y, name, blk2, sub2) => BX(0, y, 150, 'LayerNorm', 'all GPUs repeat', 'r') + AR(152, y + 32, 186, y + 32) + OPN(190, y, 170, 'fwd identity', 'bwd all-reduce')
    + AR(362, y + 32, 396, y + 32) + BX(400, y, 330, blk2, sub2) + AR(732, y + 32, 766, y + 32) + OPN(770, y, 170, 'fwd all-reduce', 'bwd identity') + AR(942, y + 32, 976, y + 32)
    + BX(980, y, 220, 'dropout · residual', 'all GPUs repeat', 'r') + T(400 - 10, y - 14, name, { a: 'start', z: 17, b: 800 });
  const s = row(40, 'Self-Attention', 'Q · K · V: columns by head', 'output projection: rows') + row(170, 'MLP', '1st GEMM A: columns, GeLU', '2nd GEMM B: rows');
  let w = T(0, 18, 'weight shards held by 4 GPUs', { a: 'start', z: 16, b: 700, c: 'mute' });
  for (let j = 0; j < 4; j++) { w += blk(j * 70, 40, 64, 120, 'P', 'A' + j, 15) + blk(320, 40 + j * 30, 220, 26, 'P', 'B' + j + ' (GPU ' + j + ')', 13); }
  w += T(0, 188, 'A', { a: 'start', z: 17, b: 800, c: 'mute' }) + dimsvg(22, 188, ['h', '4h'], 22, 'start') + T(92, 188, '4 column shards', { a: 'start', z: 15, b: 700, c: 'mute' })
    + T(320, 188, 'B', { a: 'start', z: 17, b: 800, c: 'mute' }) + dimsvg(342, 188, ['4h', 'h'], 22, 'start') + T(412, 188, '4 row shards', { a: 'start', z: 15, b: 700, c: 'mute' });
  slides.push({ part: 'p3', sub: 'Megatron-LM: figure', short: 'Megatron figure',
    title: 'Each layer keeps only 2 all-reduces in forward and backward,\nbut **every GPU repeats LayerNorm · dropout**', cues: [],
    foot: foot('Paper notation: f = forward identity · backward all-reduce, g = forward all-reduce · backward identity (Fig. 3). The paper counts "4 total communication operations" per layer (Fig. 4).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 330, d: .2, head: 'The two blocks of one transformer layer and their comm. operators' }, svs(60, 74, 1260, 250, .97, s)
        + inner(1320, 100, 330, 20, 'forward all-reduce <b class="g">×2</b>', 'b5') + inner(1320, 150, 330, 20, 'backward all-reduce ×2', 'b5') + inner(1320, 210, 330, 18, 'no communication between the two GEMMs', 'b5 m'))
      + cardS({ x: 120, y: 702, w: 1680, h: 238, d: .4, cls: 'gl', head: 'Splitting the MLP weights with t = 4' }, svs(80, 70, 560, 200, .8, w) + inner(620, 90, 1020, 19, 'GPU j holds only column shard j of A and row shard j of B, computes through GeLU alone, and sums the partial results after B with an all-reduce', 'b5')) });
}
{
  const ws = hbar(280, 10, 560, 42, 77, 100, BLUE, '8-way TP only', '77%') + hbar(280, 62, 560, 42, 74, 100, BLUE, '8 TP × 64 DP = 512 GPUs', '74%')
    + hbar(280, 140, 560, 42, 82, 100, 'var(--mute)', '8.3B · head 16', '82%') + hbar(280, 192, 560, 42, 77, 100, 'var(--mute)', '8.3B · head 32', '77%');
  const ns = NS([['e', 'Weak scaling (about 1B parameters per GPU): <b class="g">77%</b> of linear with 8-way TP alone, 74% at 8 TP × 64 DP = 512 GPUs (the abstract says 76% · 15.1 PFLOPs; numbers differ within the paper). Controlled comparison: at 8.3B · 8-way, changing only the head count 16 → 24 → 32 gives 82 → 80 → 77% efficiency. The paper has no ablation comparing the column → row layout with other splits'],
    ['l', 'Beyond 16B the model exceeds one DGX-2H (16 GPUs), and the paper says mixing inter-layer parallelism and inter-node MP "would be more suitable". Strong scaling (1.2B) gives 1.64× on 2 GPUs, with diminishing returns beyond: 2.98× on 8']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p3', sub: 'Megatron-LM: evidence and limits', short: 'Megatron evidence',
    title: '8-way TP kept 77% of linear scaling,\nbut **beyond 16B the model no longer fits one node**', cues: [],
    foot: foot('V100 SXM3 32GB, NVSwitch 300 GB/s inside a DGX-2H server, 100 GB/s between servers (paper §5). Bar sources: §5.1 Fig. 5, appendix D.1 Table 7.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Scaling efficiency (vs linear)' }, svs(300, 76, 1000, 240, Math.min(1, (ch - 90) / 240), ws)) + ns.html });
}
drv({ part: 'p3', sub: 'Sequence Parallel: derivation', short: 'SP derivation', steps: 3,
  title: 'TP replicates LayerNorm · dropout activations;\n**splitting them along the sequence cuts them to 1/t**',
  head: 'Activation bytes of one layer under each parallel scheme?',
  rows: [[tex(String.raw`\text{no parallelism: } sbh\Big(34 + \dfrac{5as}{h}\Big) = 2.87\text{ GB}`), 0, 110],
    [tex(String.raw`\text{TP: } sbh\Big(\underbrace{10}_{\text{replicated}} + \dfrac{24}{t} + \dfrac{5as}{ht}\Big) = 0.58\text{ GB}`), 1, 130],
    [tex(String.raw`\text{TP + SP: } \class{g}{\dfrac{sbh}{t}}\Big(34 + \dfrac{5as}{h}\Big) = 0.36\text{ GB}`), 2, 110],
    [tex(String.raw`+\ \text{selective recompute: } \boxed{\class{g}{34\,\dfrac{sbh}{t}}} = 0.11\text{ GB}`), 3, 110]],
  z: 23, top: 84, lw: 1100, cues: [],
  nar: [['p', 'Megatron TP replicates the LayerNorm · dropout activations on every rank instead of splitting them (the 10sbh term in eq. (2), noted by SP §4.2.2; distinct from Megatron’s own 16B limit). All four models, 22B–1T, exceed A100 80 GB, and the standard remedy, full recompute, adds 30–40% run time'],
    ['i', 'LayerNorm · dropout are independent along the sequence and a ring all-reduce is already reduce-scatter + all-gather, so placing the two collectives there <b class="g">adds no communication</b>. Selective recompute redoes only the 5as/h term (large memory, few FLOPs per element)']],
  foot: foot(paper('Reducing Activation Recomputation in Large Transformer Models', 2022, '2205.05198') + '. Eqs. (1)(2)(4), Table 2. Example values: GPT-3 175B shape s = 2048, h = 12288, a = 96, b = 1, t = 8 (5as/h = 80). ' + tex(String.raw`sbh = 25.2\text{M}`) + ', ' + tex(String.raw`\times 114,\ \times 23,\ \times 114/8,\ \times 34/8`) + '.') });
{
  /* 원리 장: Megatron TP 대 TP + SP, MLP 블록 앞 절반(LN · dropout → 통신 → linear → 통신). activation은 SP 유도 장의 예시 값 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), xs = [24, 228, 422, 616], ws = [180, 170, 180, 170];
  const row = (y, sp) => (sp ? BX(xs[0], y, 180, 'LN · dropout', '', 'g') : B(xs[0], y, 180, 64, SUB, 'var(--soft)', 10) + T(xs[0] + 90, y + 27, 'LN · dropout', { z: 17, b: 800, c: 'amber' }) + T(xs[0] + 90, y + 50, 'all GPUs', { z: 15, b: 600, c: 'mute' })) + dimsvg(xs[0] + 90, y + 92, sp ? ['s/t', 'h'] : ['s', 'h'], 22)
    + (sp ? OPN(xs[1], y, 170, 'fwd all-gather', 'bwd reduce-scatter', true) : OPN(xs[1], y, 170, 'fwd identity', 'bwd all-reduce'))
    + BX(xs[2], y, 180, 'two linears', 'column · row', 0) + dimsvg(xs[2] + 90, y + 92, ['s', 'h/t'], 22)
    + (sp ? OPN(xs[3], y, 170, 'fwd reduce-scatter', 'bwd all-gather', true) : OPN(xs[3], y, 170, 'fwd all-reduce', 'bwd identity'))
    + [0, 1, 2].map((i) => AR(xs[i] + ws[i] + 2, y + 32, xs[i + 1] - 2, y + 32)).join('');
  const B2 = row(30, false) + lt(220, 'LN · dropout activations copied on every rank', 'ink', 20) + lt(252, 'the 10sbh term in eq. (2) does not shrink with t');
  const A2 = row(30, true) + lt(220, 'LN · dropout split along the sequence, 1/t each', 'g', 20) + lt(252, 'all-gather + reduce-scatter = same traffic as all-reduce');
  principle({ part: 'p3', sub: 'Sequence Parallel: figure', short: 'SP figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Splitting Megatron’s all-reduce in two leaves\n**the LayerNorm region at ' + tex(String.raw`s/t \times h`) + '**', metric: 'activation per layer',
    B: { h: 'Megatron TP: LN region copied', fig: B2, v: .58, t: '0.58 GB' }, A: { h: 'TP + SP: LN region split too', fig: A2, v: .36, t: '0.36 GB' },
    keep: 'Same column · row GEMM split and same traffic per block; only the LN · dropout activations change',
    foot: foot('Example: GPT-3 175B shape s = 2048, h = 12288, a = 96, b = 1, t = 8, no recompute (eqs. (2) · (4) on the SP derivation slide). Backward stores only the s/t slice of the first linear input and all-gathers it again. The paper’s f · f̄ · g · ḡ are written as actions. Bars start at 0.') });
}
/* SP 근거 장: 통념을 뒤집은 논문이라 제목에 통념과 반례를 쓴다(원문 §1이 통념을 명시) */
{
  const bars = [['no recompute', 19.6, 'var(--mute)', '19.6 ms'], ['full recompute', 27.2, SUB, '27.2 ms (+39%)'], ['selective', 20.9, 'var(--mute)', '20.9 ms (+7%)'], ['selective + SP', 20.3, NEW, '20.3 ms (+4%)']]
    .map((b, i) => hbar(200, 6 + i * 52, 420, 40, b[1], 28, b[2], b[0], b[3])).join('');
  slides.push({ part: 'p3', sub: 'Sequence Parallel: belief and evidence', short: 'SP belief',
    title: 'Belief: recompute when activations overflow\n→ Paper: **at 530B · 1T, overhead falls from 36% to 2%**', cues: [],
    foot: foot('Selene, A100 80 GB, NVLink · NVSwitch, mixed precision. Table 4 is forward + backward time of one 22B layer. Throughput +29.7% = 49.05/37.83 − 1 (Table 5, no DP).'),
    body: cardS({ x: 120, y: 352, w: 560, h: 260, d: .2, head: 'Belief (paper §1)' }, inner(30, 80, 500, 19, '"The standard approach to alleviate this memory pressure is to simply not store most of the activations and recompute them"', 'b5') + inner(30, 196, 500, 18, 'full recompute adds 30–40% run time', 'b5 m'))
      + cardS({ x: 700, y: 352, w: 600, h: 260, d: .3, head: 'Memory (Fig. 7)' }, inner(30, 80, 540, 19, 'vs the TP baseline, SP and selective recompute each cut it nearly in half; together <b class="g">about 5×</b> less (below 20%)', 'b5'))
      + cardS({ x: 120, y: 632, w: 1180, h: 308, d: .4, cls: 'gl', head: 'Forward + backward time of one 22B layer (Table 4)' }, svs(200, 80, 900, 240, .92, bars))
      + NC(1325, 352, 475, 588, [['e', 'Controlled comparison (22B layer, Table 4): full recompute +39%, selective + SP +4%. At 530B · 1T, overhead 2% vs 36%. End-to-end 530B (280 GPUs, t = 8, p = 35): iteration 49.05 → 37.83 s, throughput <b class="g">+29.7%</b>, MFU 56.0%'],
        ['l', 'Even at equal volume, running reduce-scatter then all-gather is slower than one all-reduce. Backward must all-gather the first linear input again. Future work: memory fragmentation, uneven memory under PP, memory pressure on the first stage']]) });
}

/* ---------- PART 4 TP overlap ---------- */
mapSlide(MAPCFG, 'p4', 4, 'The overlap branch hides the AG · RS\naround each GEMM **behind the GEMM itself**', 'Overlap map');
{
  const ser = tl({ lanes: ['compute', 'comm.'], T: 10, u: 64, rh: 42, lw: 90, segs: [[1, 0, 4, 'all-gather', 'A'], [0, 4, 4, 'GEMM', 'F']] });
  const ag = tl({ lanes: ['compute', 'comm.'], T: 10, u: 64, rh: 42, lw: 90, segs: [[0, 0, 1.1, 'G0', 'F'], [1, 0, 1, '→1', 'A'], [0, 1.1, 1.1, 'G1', 'F'], [1, 1.1, 1, '→2', 'A'], [0, 2.2, 1.1, 'G2', 'F'], [1, 2.2, 1, '→3', 'A'], [0, 3.3, 1.1, 'G3', 'F']] });
  const rs = tl({ lanes: ['compute', 'comm.'], T: 10, u: 64, rh: 42, lw: 90, segs: [[0, 0, 1.1, 'G0', 'F'], [0, 1.1, 1.1, 'G1', 'F'], [1, 1.1, 1, 'RS0', 'A'], [0, 2.2, 1.1, 'G2', 'F'], [1, 2.2, 1, 'RS1', 'A'], [0, 3.3, 1.1, 'G3', 'F'], [1, 3.3, 1, 'RS2', 'A'], [1, 4.4, 1, 'RS3', 'A']] });
  slides.push({ part: 'p4', sub: 'Decomposed overlap: problem and insight', short: 'Decomposition figure', steps: 2,
    title: 'SP exposed communication around each GEMM,\nso **it is split with the GEMM and staggered to overlap**', cues: [],
    foot: foot('Wang et al., Overlap Communication with Dependent Computation via Decomposition in Large Deep Learning Models, ASPLOS 2023, DOI 10.1145/3567955.3567959 · TransformerEngine userbuffers · Megatron-LM --tp-comm-overlap. Timeline is a sketch (TP 4); lengths are not to scale.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'One GEMM and its communication in TP 4 pieces' }, inner(40, 80, 1100, 18, 'before: the GEMM starts only after the all-gather ends', 'b5 m') + svs(30, 112, 760, 100, 1, ser)
        + Hs(1, inner(40, 222, 1100, 18, 'all-gather + GEMM: GEMM each received piece while the next arrives over the ring', 'b5') + svs(30, 254, 760, 100, 1, ag))
        + Hs(2, inner(40, 364, 1100, 18, 'GEMM + reduce-scatter: a reduce-scatter per GEMM piece; <b class="g">the last piece stays exposed</b>', 'b5') + svs(30, 396, 760, 100, 1, rs)))
      + NC(1325, 352, 475, 588, [['p', 'Communication inside TP takes a large share of run time (Wang abstract; body numbers unverified). Wang 2023 starts from this TP communication share, not from SP. In Megatron, enabling SP puts activation all-gather · reduce-scatter around each GEMM, and TP overlap works only with SP on'],
        ['i', '<b class="g">Splitting a collective and its dependent GEMM into a sequence of smaller ops</b> lets one piece’s communication hide behind another piece’s compute. Communication with no dependency overlaps with another GEMM as a whole (bulk)']]) });
}
{
  const R = [['GEMM', 'collective', 'TE default method'], ['qkv · fc1 forward', 'all-gather', 'ring exchange (steps = TP size)'], ['proj · fc2 forward', 'reduce-scatter', 'pipeline: 4 pieces, 16 comm. SMs'], ['qkv · fc1 dgrad · wgrad', 'AG · RS', 'bulk (whole, with an independent GEMM)'], ['proj · fc2 dgrad', 'all-gather', 'ring exchange'], ['proj · fc2 wgrad', '—', 'external']];
  const ns = NS([['e', '<b class="g">No controlled comparison</b>. Wang 2023 headline: TPU v4 Pod, 10B–1T models, 1.14–1.38× throughput (baseline conditions unverified; only the abstract was read). Official TE · Megatron docs give no TP overlap numbers; the tuning guide only says "num_splits = 4 is usually best"'],
    ['l', 'Pipelined reduce-scatter leaves one piece exposed to the end; smaller pieces expose more communication, larger ones slow down from GEMM wave quantization. Giving communication more SMs slows the GEMM. Static userbuffers cannot handle activations whose shape changes per step · layer']], [840, 840]);
  slides.push({ part: 'p4', sub: 'Decomposed overlap: evidence and limits', short: 'Decomposition evidence',
    title: 'TE splits and hides SP comm. on single-node NVLink,\nbut **no public controlled comparison exists**', cues: [],
    foot: foot('TransformerEngine transformer_engine/pytorch/module/base.py(initialize_ub defaults), Megatron Bridge performance-guide. TP GPUs must be connected by NVLink/NVSwitch within one node.'),
    body: table(120, 352, [420, 300, 560], R, 52, 19, (i, j) => j === 2 && i > 0 && i < 3, .2) + ns.html });
}
{
  const X0 = 260, W = 900, X = (v) => X0 + (v + 130) / 220 * W;
  let s = L(X(0), 0, X(0), 250, 'stroke:var(--ink);stroke-width:2;stroke-dasharray:6 5') + T(X(0), 274, '0% (same as no overlap)', { z: 15, b: 700, c: 'mute' });
  [-100, -50, 50].forEach((v) => { s += L(X(v), 0, X(v), 250, 'stroke:var(--line);stroke-width:1') + T(X(v), 274, v + '%', { z: 15, b: 600, c: 'mute' }); });
  [['A100 PCIe', -125, 36, -67], ['A100 NVLink', -99, 74, -61], ['H800 NVLink', -40, 80, 20]].forEach((c, i) => { const y = 20 + i * 76;
    s += T(X0 - 20, y + 30, c[0], { a: 'end', z: 18, b: 800 }) + '<rect x="' + X(c[1]).toFixed(1) + '" y="' + y + '" width="' + (X(c[2]) - X(c[1])).toFixed(1) + '" height="44" rx="6" style="fill:var(--mute);fill-opacity:.35"/>'
      + dot(X(c[3]), y + 22, c[3] < 0 ? SUB : NEW, 10) + T(X(c[3]), y - 6, 'mean ' + c[3] + '%', { z: 16, b: 800, c: c[3] < 0 ? 'amber' : 'g' }) + T(X(c[2]) + 10, y + 29, c[1] + '% ~ ' + c[2] + '%', { a: 'start', z: 15, b: 700, c: 'mute' }); });
  slides.push({ part: 'p4', sub: 'Flux: problem and insight', short: 'Flux problem',
    title: 'Decomposition that worked on TPUs has negative efficiency\non GPUs, so **Flux fuses communication into GEMM tiles**', cues: [],
    foot: foot(paper('FLUX: Fast Software-based Communication Overlap On GPUs Through Kernel Fusion', 2024, '2406.06858') + ' v5. Efficiency ' + tex(String.raw`E = 1 - \mathrm{ECT}_{\text{overlap}}/\mathrm{ECT}_{\text{non-overlap}}`) + ' (ECT: total time − unsplit GEMM time). Ranges from §5.1 (TP 8, m = 1024–8192), means from §6.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'TransformerEngine overlap efficiency (measured by Flux)' }, svs(20, 110, 1300, 300, .86, s) + inner(40, 420, 1100, 19, 'Negative = trying to overlap is slower than not overlapping. The paper says "These methods might work greatly on TPUs, but not on GPUs"', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'Origin: the chunk decomposition of CoCoNet · Wang 2023 · TE. On GPUs, streams cannot control when work runs, and splitting a large GEMM into many small ones idles SMs, worse at larger TP. TE mean efficiency −67% (A100 PCIe), −61% (A100 NVLink), 20% (H800)'],
        ['i', 'Splitting communication <b class="g">down to GEMM-tile granularity</b> and fusing it into one GEMM kernel lets warp switching hide communication waits without losing GEMM efficiency']]) });
}
{
  const tile = (sig) => grid({ nr: 4, nc: 4, cw: 74, ch: 52, rl: ['rank 0 rows', 'rank 1 rows', 'rank 2 rows', 'rank 3 rows'], f: (i, j) => sig ? (i < 2 ? { c: NEW, o: .55, t: 'comp.' } : { c: 'var(--soft)', t: 'wait' }) : { c: BLUE, o: .35, t: '→ ' + i } });
  const agS = '<g transform="translate(120,40)">' + tile(true) + '</g>' + T(268, 300, 'each tile waits only for its rows’ arrival signal', { z: 15, b: 700, c: 'g' })
    + B(470, 40, 200, 110, SUB, 'var(--soft)', 10) + T(570, 86, 'copy engine transfer', { z: 15, b: 800, c: 'amber' }) + T(570, 110, 'off-kernel, own stream', { z: 14, b: 600, c: 'mute' }) + AR(468, 95, 432, 95, SUB, 2.5);
  const rsS = '<g transform="translate(120,40)">' + tile(false) + '</g>' + [0, 1, 2, 3].map((r) => B(500, 40 + r * 56, 160, 46, BLUE, 'var(--bs)', 8) + T(580, 69 + r * 56, 'rank ' + r + ' output', { z: 15, b: 800, c: 'blue' }) + AR(430, 66 + r * 56, 496, 63 + r * 56, BLUE, 2)).join('')
    + T(380, 300, 'the epilogue writes tile results straight to that rank’s buffer', { z: 15, b: 700, c: 'blue' });
  slides.push({ part: 'p4', sub: 'Flux: tile fusion figure', short: 'Flux figure',
    title: 'all-gather waits only for per-tile arrival signals,\nand **reduce-scatter writes directly from the epilogue**', cues: [],
    foot: foot('Figure is a sketch (4 × 4 output tiles, 4 ranks). The reduce-scatter epilogue write is the Ampere method; Hopper pulls remote data and sums it with warp specialization (paper §4.2).'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, cls: 'gl', head: 'all-gather + GEMM: wait fused into prologue' }, svs(20, 100, 700, 330, 1.1, agS) + inner(40, 480, 760, 18, 'communication tile size is autotuned separately from the GEMM tile', 'b5 m'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .3, head: 'GEMM + reduce-scatter (Ampere): epilogue write' }, svs(20, 100, 700, 330, 1.1, rsS) + inner(40, 480, 760, 18, 'one large GEMM kernel runs as is, not many piece GEMMs', 'b5 m')) });
}
{
  const R = [['A100 PCIe', 1.20, 3.25, 1.24], ['A100 NVLink', 1.01, 1.33, 1.05], ['H800 NVLink', 1.10, 1.51, 1.10]];
  const X0 = 200, W = 760, X = (v) => X0 + (v - 1) / 2.5 * W;
  let s = '';
  [1, 1.5, 2, 2.5, 3, 3.5].forEach((v) => { s += L(X(v), 20, X(v), 250, 'stroke:var(--line);stroke-width:1') + T(X(v), 274, v + '×', { z: 15, b: 600, c: 'mute' }); });
  R.forEach((r, i) => { const y = 40 + i * 70; s += T(X0 - 20, y + 28, r[0], { a: 'end', z: 18, b: 800 }) + '<rect x="' + X(r[1]).toFixed(1) + '" y="' + y + '" width="' + (X(r[2]) - X(r[1])).toFixed(1) + '" height="40" rx="6" style="fill:' + BLUE + ';fill-opacity:.35"/>'
    + T(X(r[2]) + 10, y + 26, r[1].toFixed(2) + '~' + r[2].toFixed(2), { a: 'start', z: 15, b: 700, c: 'blue' }) + dot(X(r[3]), y + 20, NEW, 10) + T(X(r[3]), y - 6, r[3].toFixed(2), { z: 15, b: 800, c: 'g' }); });
  const ns = NS([['e', 'Controlled comparison: vs the best TE 1.4.0 settings with the same GEMM and efficiency definition. GPT-3 175B GEMM shapes, TP = 8, m = 1024–8192: vs TE, A100 PCIe 1.20–3.25×, A100 NVLink 1.01–1.33×, H800 NVLink 1.10–1.51×. End-to-end training on 128 GPUs (DP 2 · PP 8 · TP 8) vs Megatron-LM: A100 PCIe up to <b class="g">1.24×</b>, A100 NVLink 1.05×, H800 NVLink 1.10×'],
    ['l', 'With very small m there are few warps, latency hiding is less effective, and it can be slower than no overlap. In training with a low communication share (A100 NVLink 8–11%), even 63% mean efficiency yields only 1.04–1.05×. Putting communication in the Hopper persistent GEMM epilogue creates a pipeline bubble']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'Flux: evidence and limits', short: 'Flux evidence',
    title: 'Per op it is up to 3.25× faster than TE,\nbut **only 1.05× in training with little communication**', cues: [],
    foot: foot('Flux §5.1 · 5.2 · 6, ' + ref('bytedance/flux docs/design.md', 'https://github.com/bytedance/flux/blob/main/docs/design.md') + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Bars: per-op range (vs TE), dots: end-to-end training (vs Megatron-LM)' }, svs(300, 70, 1100, 290, Math.min(1, (ch - 84) / 290), s)) + ns.html });
}
{
  const G2 = [['Decomposition', [['PyTorch Async TP (2024)', 'Contrary to the belief that "compute and communication are independent resources", NCCL send/recv uses SMs and contends with the overlapped matmul / the copy engine (SymmetricMemory) prefetches the next piece without SMs'], ['Domino (2024)', 'TP communication is 17–43% of an iteration for GPT-3-13B · DGX-H100 / split batch and weights so all-reduce hides behind other pieces’ compute (TP without SP)']]],
    ['Fusion · signaling', [['T3 (2024)', 'TP communication is about 45% of run time (cited prior work) / a hardware tracker watches producer stores and starts communication'], ['TileLink (2025)', 'Decomposition performs poorly and fused kernels are hard to write and error-prone / a compiler generates them from tile-centric primitives'], ['FlashOverlap (2025)', 'Decomposition splits along only one dimension because of address contiguity / call NCCL on GEMM wave-group completion signals']]]];
  slides.push({ part: 'p4', sub: 'Selected papers on TP overlap', short: 'TP overlap selected',
    title: 'Follow-ups use copy engines, signals and compilers\nto **cut SM contention and kernel-writing cost**', cues: [],
    foot: foot('Each row: paper (year) where it was stuck / key insight. Async TP is a ' + ref('PyTorch forum post', 'https://discuss.pytorch.org/t/distributed-w-torchtitan-introducing-async-tensor-parallelism-in-pytorch/209487') + ' (2024); Domino · T3 · TileLink · FlashOverlap are, in order, arXiv:2409.15241, arXiv:2401.16677, arXiv:2503.20313, arXiv:2504.19519.'),
    body: G2.map((g, i) => cardS({ x: 120 + i * 850, y: 352, w: 830, h: 588, d: .2 + i * .1, cls: i ? 'gl' : '', head: g[0] },
      g[1].map((q, k) => { const y = 80 + k * (g[1].length === 3 ? 165 : 240); return (k ? '<div class="abs" style="left:30px;right:30px;top:' + (y - 14) + 'px;border-top:1.5px solid var(--line)"></div>' : '') + inner(30, y, 770, 19, q[0], 'b8') + inner(30, y + 34, 770, 19, q[1], 'b5'); }).join(''))).join('') });
}

/* ---------- PART 5 GTP ---------- */
mapSlide(MAPCFG, 'p5', 5, 'GTP merges DP and TP by treating\n**the parameter all-gather as GEMM input prep**', 'GTP map');
drv({ part: 'p5', sub: 'Generalized TP: derivation', short: 'GTP derivation', steps: 3,
  title: 'TP was bound to NVLink, FSDP to per-block all-gathers,\nso **GTP folds both into which of X · W to restore**',
  head: 'Splitting linear Y = XW over n = t · c GPUs: how many ways?',
  rows: [[tex(String.raw`Y = XW,\quad X\text{: } c\text{ shards on the token axis},\ \ W\text{: } t\text{ shards on the hidden axis},\quad n = t\cdot c`), 0, 110],
    [tex(String.raw`\text{restore } X\text{ by all-gather in the } t\text{-group} \Rightarrow \class{g}{\text{SP}}`), 1, 100],
    [tex(String.raw`\text{restore } W\text{ from } r\text{ ranks } (t=1)\text{: } r = c \Rightarrow \text{FSDP},\ \ r = 1 \Rightarrow \text{DP},\ \ 1<r<c \Rightarrow \text{HSDP}`), 2, 110],
    [tex(String.raw`\text{GTP: both together, issuing the W all-gather } \boxed{\class{g}{\text{per GEMM}}}`), 3, 110]],
  z: 21, top: 88, lw: 1100, cues: [],
  nar: [['p', 'DP does not cut parameter memory as GPUs grow; TP is fast only inside an NVLink domain, capping its degree (GTP §1). FSDP treats the parameter all-gather as a pre-block step, so with block units the first GEMM waits for the whole block and all its parameters load at once. On a 256-GPU DSV4-Pro proxy, Megatron-FSDP exposes 80% of backward all-gather time (GTP 20%)'],
    ['i', 'DP · TP · SP · CP · FSDP choose which axis splits X and W and which side all-gather restores, so the parameter all-gather, like SP’s activation all-gather, is <b class="g">preprocessing of one GEMM input</b>, issuable per GEMM']],
  foot: foot(paper('Generalized Tensor Parallelism: Powering Trillion-Parameter LLM Training at 10+ EFLOP/s', 2026, '2611.32057') + ' v2 (NVIDIA). The claim that the five schemes are special cases is limited to linear layers (§2.1, Table 1).') });
{
  const fs = tl({ lanes: ['all-gather', 'GEMM'], T: 11, u: 64, rh: 42, lw: 130, segs: [[0, 0, 1, 'W_qkv', 'P'], [0, 1, 1, 'W_o', 'P'], [0, 2, 1, 'W_fc1', 'P'], [0, 3, 1, 'W_fc2', 'P'], [1, 4, 1.5, 'qkv', 'F'], [1, 5.5, 1, 'o', 'F'], [1, 6.5, 2, 'fc1', 'F'], [1, 8.5, 2, 'fc2', 'F']], end: 10.5 });
  const gt = tl({ lanes: ['all-gather', 'GEMM'], T: 11, u: 64, rh: 42, lw: 130, segs: [[0, 0, 1, 'W_qkv', 'P'], [1, 1, 1.5, 'qkv', 'F'], [0, 1, 1, 'W_o', 'P'], [1, 2.5, 1, 'o', 'F'], [0, 2, 1, 'W_fc1', 'P'], [1, 3.5, 2, 'fc1', 'F'], [0, 3, 1, 'W_fc2', 'P'], [1, 5.5, 2, 'fc2', 'F']], end: 7.5 });
  slides.push({ part: 'p5', sub: 'Generalized TP: figure', short: 'GTP figure', steps: 1,
    title: 'The first GEMM, which waited for the whole block,\n**now waits only for its own weight and starts**', cues: [],
    foot: foot('Timeline is a sketch (4 GEMMs in one block); lengths are not to scale. C1: all-gather the next weight early (for MoE, the next block’s experts on separate GFC1 · GFC2 chains), C2: each GEMM waits only for its own all-gather event, C3: bundle the expert weights of one grouped GEMM into one collective.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: 'Weight all-gathers and GEMMs of one block' }, inner(40, 80, 1020, 18, 'FSDP (per block): first GEMM after gathering all four weights', 'b5 m') + svs(40, 110, 860, 100, 1.5, fs)
        + Hs(1, inner(40, 296, 1500, 18, 'GTP (per GEMM): <b class="g">prefetch the next weight (C1); each GEMM waits only for its own event (C2)</b>', 'b5') + svs(40, 330, 860, 100, 1.5, gt) + inner(40, 496, 1500, 18, 'Weights resident at once also shrink from a whole block to one or two GEMMs’ worth', 'b5 m'))) });
}
{
  const ab = hbar(230, 10, 560, 42, 100, 100, NEW, 'full GTP', '100') + hbar(230, 62, 560, 42, 91.7, 100, 'var(--mute)', 'without C3', '91.7 (−8.3%)') + hbar(230, 114, 560, 42, 87.8, 100, 'var(--mute)', 'without C1', '87.8 (−12.2%)')
    + hbar(230, 166, 560, 42, 84.3, 100, 'var(--mute)', 'without C2', '84.3 (−15.7%)') + hbar(230, 218, 560, 42, 80.2, 100, SUB, 'without all three', '80.2 (−19.8%)');
  const ns = NS([['e', 'Controlled comparison (ablation, DSV4-Pro proxy, 256 GPUs): removing C1 · C2 · C3 one at a time costs −12.2%, −15.7%, −8.3% throughput; all three <b class="g">−19.8%</b>. vs Megatron-FSDP 1.05–1.25× at 256 GPUs, 1.05–1.55× at 1,024 (only GTP also splits experts outside EP, so conditions differ), vs FSDP2 1.04× (DSV3 proxy, 256). Headline: 2T MoE (130B active), 12,288 GB300, 8K seq, 13.03 model EFLOP/s (1,060 TFLOP/s per GPU)'],
    ['l', 'The paper has no limitations section; these come from its measurements. Uses 29–48% more memory than 3D (PP4 · VPP4) (GTP MBS 2 vs 3D MBS 1). As global batch grows its lead over 3D shrinks from 26% to 16%, and the paper says adding PP is better when batch is large or all-gathers cannot be hidden. PP is outside the frame (orthogonal); EP composes with it']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'Generalized TP: evidence and limits', short: 'GTP evidence',
    title: 'Removing each of the three schedules costs 8–16%,\nand **PP stays outside this frame**', cues: [],
    foot: foot('Bars: relative throughput (full GTP = 100, paper Fig. 20(a)). Setup GTP64 · EGTP4 · EP64 · MBS 2 · GBS 512. Implementation is open source in Megatron-Core.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Ablation: throughput with schedule components removed' }, svs(320, 70, 1000, 270, Math.min(1, (ch - 84) / 270), ab)) + ns.html });
}

/* ---------- PART 6 정리 ---------- */
{
  const R = [['Method', 'What it splits', 'Extra communication', 'State per rank (7.5B · 64 ranks)', 'Same branch (selected)'],
    ['PyTorch DDP (2019 · 20)', 'batch', '— (gradient all-reduce 2Ψ)', '120 GB', '—'],
    ['ZeRO stage 1 · 2 (2019)', '+ optimizer state · gradient', 'same, 2Ψ', '31.4 · 16.6 GB', 'ZeRO-Offload · ZeRO-Infinity'],
    ['ZeRO stage 3 (analysis)', '+ parameters', 'parameter all-gather, 3Ψ', '1.9 GB', 'MiCS · ZeRO++'],
    ['PyTorch FSDP (2023)', 'flat buffer per unit', 'all-gather · reduce-scatter per unit', 'sharded + largest unit', '—'],
    ['FSDP2 (2024)', 'dim-0 per parameter', 'same + copies around', 'about 7% less (Llama-7B)', 'SimpleFSDP · FT-HSDP · veScale-FSDP']];
  slides.push({ part: 'p6', sub: 'Summary ① DP', title: 'The DP branch sharded each replicated state in turn,\n**trading memory for parameter all-gathers**', short: 'Summary DP', cues: [],
    foot: foot('Ψ: number of parameters. Memory values are the ZeRO paper’s example; the FSDP2 value uses the PR #165 setup (8 H100, selective AC).'),
    body: table(120, 352, [310, 290, 370, 280, 430], R, 84, 19, (i, j) => j === 3 && i > 0, .2) });
}
{
  const R = [['Method', 'What it splits', 'Comm. per layer', 'What changed', 'Same branch (selected)'],
    ['Megatron-LM (2019)', 'weights: column · row pairs', 'all-reduce fwd 2 · bwd 2', 'LayerNorm · dropout replicated', '—'],
    ['Sequence Parallel (2022)', '+ LN · dropout activations by seq.', 'AR → RS + AG (same volume)', 'activations 1/t', '—'],
    ['Decomposed overlap (2023)', 'comm. + GEMM into pieces', 'same', 'piece comm. behind GEMM', 'PyTorch Async TP · Domino'],
    ['Flux (2024)', 'comm. into GEMM tiles', 'same', 'keeps one GEMM kernel', 'T3 · TileLink · FlashOverlap'],
    ['Generalized TP (2026)', 'both X (token) · W (hidden)', 'W all-gather per GEMM', 'DP · TP · SP · CP · FSDP in one frame', '—']];
  slides.push({ part: 'p6', sub: 'Summary ② TP', title: 'The TP branch split the matrices, then\n**hid the exposed communication inside the GEMM**', short: 'Summary TP', cues: [],
    body: table(120, 352, [330, 400, 330, 330, 290], R, 84, 19, (i, j) => j === 3 && i > 0, .2) });
}
{
  const R = [['Method', 'State memory per rank', 'activation', 'Sent per rank per step', 'Where comm. runs'],
    ['DDP', '16Ψ', 'full (only batch 1/N)', 'gradient 2Ψ', 'whole DP group'],
    ['ZeRO-3 · FSDP', '16Ψ/N + unit', 'full', '3Ψ (1.5×)', 'whole DP group'],
    ['HSDP · MiCS', '16Ψ/group size', 'full', 'within + across groups', 'fast links in group'],
    ['Megatron TP', '16Ψ/t', '10sbh replicated', '4 all-reduces per layer', 'NVLink, in node'],
    ['TP + SP', '16Ψ/t', 'all 1/t', 'same volume, RS + AG', 'NVLink, in node'],
    ['GTP', 'W split over r', 'X split over c', 'W all-gather per GEMM', 't inside NVLink, c beyond']];
  slides.push({ part: 'p6', sub: 'Cost grid', title: 'The more memory is split, the more all-gathers,\nand **which link they run on sets the scale**', short: 'Cost', cues: [],
    foot: foot('Ψ: number of parameters, N: number of DP ranks, t: TP size. Values are approximate; activation formulas from SP paper Table 2. GTP link placement follows the paper’s §5.4.1 setup (dense weights split across a 64-GPU NVLink domain).'),
    body: table(120, 352, [300, 330, 300, 380, 370], R, 72, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Where', 'Methods used', 'Evidence'],
    ['PyTorch', 'FSDP2 fully_shard (FSDP1 users are advised to migrate)', ref('PyTorch fully_shard docs', 'https://docs.pytorch.org/docs/main/distributed.fsdp.fully_shard.html')],
    ['torchtitan', 'FSDP2 fully_shard; Async TP via AsyncTensorParallelTransform (requires SP)', 'torchtitan code'],
    ['Megatron-Core', 'sequence_parallel, tp_comm_overlap (requires SP), distributed optimizer (shards optimizer state as in the ZeRO paper), Megatron-FSDP, GTP', 'Megatron-LM code · docs, GTP paper'],
    ['DeepSpeed', 'ZeRO stage 1 · 2 · 3, ZeRO++', 'DeepSpeed docs'],
    ['Flux', 'bytedance/flux open source (no mention of production use in paper · README)', 'GitHub repository']];
  slides.push({ part: 'p6', sub: 'Adoption in 2026', title: 'Frameworks in 2026 offer FSDP2 · SP · TP overlap\n**as standard options** and have added GTP', short: 'Adoption in 2026', cues: [],
    body: table(120, 352, [240, 1060, 340], R, 98, 19, (i, j) => j === 1 && i === 3, .2) });
}
{
  const C = [['PP', 'GTP keeps PP outside its frame (orthogonal) and says to add PP when global batch is large or all-gathers cannot be hidden', 'Parallelism B'],
    ['EP', 'MoE expert splitting remains an axis that composes with GTP', 'Parallelism B'],
    ['CP · unify · auto.', 'Splitting attention for long sequences, and choosing many axes at once', 'Parallelism C'],
    ['Overlap: open issues', 'Contention as communication shares SMs; latency hiding fails at small m', 'selected-paper branches of this deck']];
  slides.push({ part: 'p6', sub: 'Limits and the next lineage', title: 'PP · EP · CP, outside the linear layer,\n**are left to the next two decks**', short: 'Limits',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 380, d: .2 + i * .1, cls: i < 2 ? 'gl' : '', head: c[0] },
      inner(30, 84, 345, 20, c[1], 'b5') + '<div class="abs" style="left:30px;right:30px;top:260px;border-top:1.5px solid var(--line)"></div>' + inner(30, 284, 345, 20, '→ ' + c[2], 'b7 ' + (i < 3 ? 'g' : 'm')))).join('') });
}
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [], body: el({ cls: 'end-t' }, 'End') });
window.DECK = { parts: PARTS, slides };
