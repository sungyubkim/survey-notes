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
const NAR = { p: '막힌 지점', i: '핵심 통찰', e: '근거', l: '남은 한계' };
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
const KD = { P: { c: BLUE, t: 'blue', n: '파라미터' }, G: { c: SUB, t: 'amber', n: 'gradient' }, O: { c: 'var(--mute)', t: 'mute', n: 'optimizer 상태' }, A: { c: 'var(--ink)', t: 'ink', n: 'activation', dash: 1 } };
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
const LG4 = [['P', '파라미터'], ['G', 'gradient'], ['O', 'optimizer 상태'], ['A', 'activation']];

const DIMC = { 's': '#0a84ff', 'h': '#ff9f0a', '2h': '#30d158', '4h': '#bf5af2', 'h/2': '#ff375f', 's/t': '#40c8e0', 'h/t': '#ac8e68' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: 'DP' },
  { id: 'p3', tag: 'PART 3', name: 'TP · SP' },
  { id: 'p4', tag: 'PART 4', name: 'TP overlap' },
  { id: 'p5', tag: 'PART 5', name: 'GTP' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];
const EXH = 'H100 SXM HBM 80 GB(NVIDIA 제품 페이지)';

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 왼쪽 위 rank 하나의 상태, 아래 학습 step 한 번(DP 쪽 통신), 오른쪽 위 층 하나 안(TP 쪽 통신). 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  param: [20, 136, 260, 40, '파라미터', [2]], grad: [20, 190, 260, 40, 'gradient', [2]], opst: [20, 244, 260, 40, 'optimizer 상태', [2]], act: [20, 298, 260, 40, 'activation', [3]],
  ln: [350, 200, 150, 40, 'LN · dropout', [3]], ag: [525, 200, 120, 40, 'all-gather', [3, 4], 1, 'SP부터'], colg: [670, 200, 150, 40, 'column GEMM', [3, 5]], gelu: [845, 200, 80, 40, 'GeLU'],
  rowg: [950, 200, 120, 40, 'row GEMM', [3]], rs: [1095, 200, 140, 40, 'reduce-scatter', [3, 4], 0, 'SP 전: all-reduce'],
  pag: [20, 470, 180, 40, 'param all-gather', [2, 5], 1, '샤딩하는 방법만'], fwd: [230, 470, 120, 40, 'forward'], bwd: [390, 470, 120, 40, 'backward'], gsync: [550, 470, 200, 40, 'gradient 동기화', [2]], opt: [790, 470, 170, 40, 'optimizer step'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 DP', '상태 분할, param all-gather, grad 동기화'], [3, 'PART 3 TP · SP', 'GEMM을 column · row로, LN 구간을 1/t로'], [4, 'PART 4 TP overlap', 'all-gather · reduce-scatter를 GEMM과 겹침'], [5, 'PART 5 GTP', 'param all-gather를 GEMM 입력 전처리로']],
  2: [['PyTorch DDP', ['gsync'], 'gradient bucket을 backward와 겹쳐 보냄'], ['ZeRO', ['param', 'grad', 'opst', 'gsync'], 'optimizer → gradient → parameter를 1/N로'], ['PyTorch FSDP', ['pag', 'param'], 'unit 평탄 버퍼를 all-gather, 쓰고 버림'], ['FSDP2', ['param'], 'parameter별 dim-0 분할(DTensor)']],
  3: [['Megatron-LM', ['colg', 'rowg'], '첫 GEMM은 column, 둘째는 row로 나눔'], ['Sequence Parallel', ['ln', 'ag', 'rs', 'act'], 'all-reduce를 AG · RS로, LN 구간을 1/t로']],
  4: [['분해형 overlap', ['ag', 'rs'], 'AG · RS를 GEMM과 함께 조각내 겹침'], ['Flux', ['ag', 'rs'], '통신을 GEMM 커널 tile 안으로 융합']],
  5: [['Generalized TP', ['pag', 'colg'], '첫 GEMM이 자기 weight만 기다림']] };
/* 고정 선: 아래 줄이 학습 step 한 번, forward에서 층 하나 안으로 점선 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'),
    dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(0, 96, 300, 262, 'var(--line)', 'var(--soft)', 16) + T(16, 122, 'rank 하나의 상태', { a: 'start', z: 16, b: 700, c: 'mute' })
    + B(330, 96, 920, 190, 'var(--mute)', 'none', 14, true) + T(346, 122, '층 하나 안: rank마다 행렬 조각 (TP)', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [[500, 524], [645, 669], [820, 844], [925, 949], [1070, 1094]].map(([a, b]) => ar(a, 220, b, 220)).join('')
    + T(16, 446, '학습 step 한 번', { a: 'start', z: 16, b: 700, c: 'mute' }) + [[200, 229], [350, 389], [510, 549], [750, 789]].map(([a, b]) => ar(a, 490, b, 490)).join('')
    + dl(290, 470, 290, 400) + dl(290, 400, 700, 400) + ar(700, 400, 700, 288); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1290, ny: 330, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음. 층 하나와 rank 하나만 그린 개념도.', '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Parallelism A: Data / Tensor', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Parallelism A<br>Data / Tensor')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'PyTorch DDP에서<br>Generalized Tensor Parallelism까지') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['DP 갈래', 'DDP → ZeRO → FSDP → FSDP2', 'batch를 나누고, rank마다 복제하던 optimizer 상태 · gradient · 파라미터를 나눠 메모리를 줄이는 대신 파라미터 all-gather를 더 치름', ''],
    ['TP 갈래', 'Megatron → SP', 'weight를 column · row 짝으로 나눠 layer당 forward all-reduce 2회만 남기고, 복제되던 LayerNorm · dropout activation을 sequence로 나눠 같은 통신량에 1/t로 줄임', ''],
    ['통신 숨기기', 'bucket · prefetch → 분해형 → Flux', 'collective를 backward · GEMM 뒤에 숨김. chunk로 쪼개던 방식이 GPU에서 막혀 GEMM tile 안으로 융합', ''],
    ['2026 일반화', 'GTP', 'linear layer에서 두 갈래를 "X · W 중 무엇을 나누고 무엇을 all-gather로 되살리나"의 선택으로 접음. PP는 그 틀 밖', 'gl']];
  slides.push({ part: 'p1', sub: '결론', title: 'DP는 학습 상태를, TP는 weight 행렬을 나누고\n**둘 다 통신을 연산 뒤로 숨기는 쪽으로** 갔습니다', short: '결론', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + (i % 2) * 850, y: 352 + Math.floor(i / 2) * 304, w: 830, h: 284, d: .2 + i * .1, cls: k[3], head: k[0] }, inner(34, 78, 760, 22, k[1], 'b8 ' + (i === 3 ? 'g' : '')) + inner(34, 128, 760, 19, k[2], 'b5'))).join('') });
}
/* 동기 ①: 학습 상태 메모리 */
{
  const X0 = 110, W = 1250, X = (v) => X0 + v / 1120 * W;
  const s = cap(X(80), 30, 136, 'H100 80 GB')
    + mbar(X0, 60, W, 64, [['P', 14, ''], ['G', 14, ''], ['O', 84, '']], 1120, '7B', '112 GB')
    + mbar(X0, 180, W, 64, [['P', 140, '파라미터 2Ψ'], ['G', 140, 'gradient 2Ψ'], ['O', 840, 'optimizer 상태 12Ψ (fp32 master · m · v)']], 1120, '70B', '1,120 GB');
slides.push({ part: 'p1', sub: '왜 필요한가 ① 메모리', short: '동기 메모리',
    title: 'Adam 학습 상태는 파라미터당 16 B라\n**7B만 돼도 H100 한 장 80 GB를** 넘습니다', cues: [],
    foot: foot('Ψ: 파라미터 수. 16Ψ = 2Ψ(16비트 파라미터) + 2Ψ(16비트 gradient) + 12Ψ(fp32 master · Adam m · v), ZeRO §3.1의 K = 12. 7B: ' + tex(String.raw`7\text{B}\times 16 = 112`) + ' GB, 70B: ' + tex(String.raw`70\text{B}\times 16 = 1{,}120`) + ' GB, activation 제외. ' + EXH + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 330, d: .2, head: '학습 상태(activation 제외)를 GPU 한 장에 올리면?' }, svs(40, 70, 1500, 290, .95, s))
      + cardS({ x: 120, y: 702, w: 1680, h: 238, d: .4, cls: 'gl', head: 'ZeRO §3의 예: GPT-2 1.5B' }, inner(40, 80, 500, 40, '3 GB → 24 GB 이상', 'b8 g') + inner(40, 150, 500, 19, '16비트 weight만 → model states 전체', 'b5')
        + inner(600, 92, 1040, 20, '32 GB V100 한 장에서 TensorFlow · PyTorch로 학습할 수 없음. 같은 논문은 기본 DP가 <b class="g">1.4B</b>를 넘으면 OOM이라고 씀', 'b5')) });
}
/* 동기 ②: 네 collective */
{
  const AB = 'abcd';
  const C = [['all-gather: 조각을 모두에게', (r, j) => j === r ? ['P', String(j)] : null, (r, j) => ['P', String(j)], 'all-gather', tex(String.raw`\tfrac{p-1}{p}M`)],
    ['reduce-scatter: 합한 조각 하나씩', (r, j) => ['G', AB[r] + j], (r, j) => j === r ? ['G', 'Σ' + j] : null, 'reduce-scatter', tex(String.raw`\tfrac{p-1}{p}M`)],
    ['all-reduce: 합을 모두에게', (r, j) => ['G', AB[r] + j], (r, j) => ['G', 'Σ' + j], 'all-reduce', tex(String.raw`2\,\tfrac{p-1}{p}M`)],
    ['all-to-all: 조각을 전치', (r, j) => ['A', r + '→' + j], (r, j) => ['A', j + '→' + r], 'all-to-all', tex(String.raw`\tfrac{p-1}{p}M`)]];
  slides.push({ part: 'p1', sub: '왜 필요한가 ② collective', short: 'collective',
    title: 'rank 사이 통신은 네 collective로 정리되고\n**all-reduce만 rank당 두 배를** 보냅니다', cues: [],
    foot: foot('M: collective 전 한 rank가 가진 텐서 크기(all-gather는 모은 뒤 크기), p: rank 수. a0: GPU 0의 0번 조각 부분합, Σ0: 0번 조각의 합. 오른쪽 아래 값은 ring 알고리즘에서 rank 하나가 보내는 양.'),
    body: C.map((c, i) => cardS({ x: 120 + (i % 2) * 850, y: 352 + Math.floor(i / 2) * 304, w: 830, h: 284, d: .2 + i * .1, cls: i === 2 ? 'gl' : '', head: c[0] },
      svs(110, 76, 680, 160, 1, coll({ pre: c[1], post: c[2], op: c[3], gx: 170 })) + at(600, 236, tx('rank당 ' + c[4], 20)))).join('') });
}
/* 동기 ③: ring all-reduce 통신량 */
{
  const R = 120, cx = 200, cy = 200, P4 = [0, 1, 2, 3].map((i) => [cx + R * Math.cos(-Math.PI / 2 + i * Math.PI / 2), cy + R * Math.sin(-Math.PI / 2 + i * Math.PI / 2)]);
  let ring = '';
  P4.forEach((q, i) => { const n = P4[(i + 1) % 4], a = Math.atan2(n[1] - q[1], n[0] - q[0]);
    ring += AR(q[0] + 40 * Math.cos(a), q[1] + 40 * Math.sin(a), n[0] - 40 * Math.cos(a), n[1] - 40 * Math.sin(a), NEW, 3); });
  P4.forEach((q, i) => { ring += '<circle cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="34" style="fill:var(--card);stroke:var(--soft2);stroke-width:2"/>' + T(q[0], q[1] + 7, 'GPU ' + i, { z: 16, b: 800 }); });
  ring += T(cx, cy + 6, '한 단계에 M/p씩', { z: 15, b: 700, c: 'g' });
  drv({ part: 'p1', sub: '왜 필요한가 ③ 통신량', short: 'ring 통신량', steps: 2,
    title: 'all-reduce는 reduce-scatter와 all-gather의 합이라\n**rank당 2(p − 1)/p · M을** 보냅니다',
    head: 'gradient M을 rank p개가 합해 모두 가지려면 rank 하나가 얼마나 보내나?',
    rows: [[tex(String.raw`\text{all-reduce}(M) = \underbrace{\text{reduce-scatter}(M)}_{\text{조각마다 합}} + \underbrace{\text{all-gather}(M)}_{\text{합한 조각을 모두에게}}`), 0, 150],
      [tex(String.raw`\text{ring: } (p-1)\ \text{단계} \times \dfrac{M}{p} = \dfrac{p-1}{p}\,M \quad(\text{각각})`), 1, 130],
      [tex(String.raw`\text{rank당 송신} = \boxed{\class{g}{2\,\dfrac{p-1}{p}\,M}}\ \xrightarrow{\ p\,=\,4,\ M\,=\,14\text{ GB}\ }\ 21\text{ GB}`), 2, 140]],
    z: 27, top: 92, lw: 1100, fig: svs(1210, 110, 400, 400, 1, ring), cues: [],
    foot: foot('M = 14 GB: 7B 모델의 16비트 gradient(예시). ' + tex(String.raw`2\cdot\tfrac{3}{4}\cdot 14 = 21`) + ' GB. ZeRO §7.1은 p가 클 때의 값으로 reduce-scatter Ψ + all-gather Ψ = 2Ψ로 씀. NCCL nccl-tests PERFORMANCE.md의 all-reduce bus bandwidth 계수 2(n − 1)/n이 같은 식.') });
}
/* 계보도: 왼쪽 열 DP, 오른쪽 열 TP, 아래 GTP. 화살표 라벨 = 앞 방법이 남긴 한계(뒤 논문 첫 장의 막힌 지점). 앞 논문의 남은 한계가 아닌 곳에서 온 문제는 라벨에 출처를 적는다 */
{
  const W = 300, H = 58, P = 116, Yr = (r) => 6 + r * P;
  const ST = { dp: ['var(--ink)', 'var(--soft)'], tp: [BLUE, 'var(--bs)'], gt: [NEW, 'var(--gs)'] };
  const N = {}, node = (id, x, r, name, sub, k, dash) => { const y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10, dash) + T(x + W / 2, y + 25, name, { z: 18, b: 800 }) + T(x + W / 2, y + 46, sub, { z: 14, b: 500, c: 'mute' }); };
  const xd = 60, xt = 860;
  const s = [['DD', xd, 0, 'PyTorch DDP', 'v1.1 · 2019 배포 · 논문 2020', 'dp'], ['ZE', xd, 1, 'ZeRO', '2019 · 상태 분할', 'dp'], ['FS', xd, 2, 'PyTorch FSDP', '2023 · unit 평탄 버퍼', 'dp'], ['F2', xd, 3, 'FSDP2', '2024 · parameter별 DTensor', 'dp'],
    ['ME', xt, 0, 'Megatron-LM', '2019 · column · row TP', 'tp'], ['MT', xt + 480, 0, 'Mesh-TensorFlow', '2018 · 같은 통찰', 'tp', true], ['SP', xt, 1, 'Sequence Parallel', '2022 · LN · dropout 분할', 'tp'], ['DE', xt, 2, '분해형 overlap', 'Wang 2023 · TE userbuffers', 'tp'], ['FL', xt, 3, 'Flux', '2024 · tile 융합', 'tp'],
    ['GT', 460, 4, 'Generalized TP', '2026 · X · W 선택으로 통합', 'gt']].map((a) => node.apply(null, a)).join('');
  const cx = (id) => N[id].x + W / 2, bot = (id) => N[id].y + H;
  const EL = (x, y, t, c) => T(x, y, t, { a: 'start', z: 15, b: 700, c: c || 'mute' });
  const V = (a, b, c, l1, l2) => AR(cx(a), bot(a), cx(b), N[b].y - 1, c, 2.4) + EL(cx(a) + 12, bot(a) + 24, l1) + (l2 ? EL(cx(a) + 12, bot(a) + 44, l2, 'amber') : '');
  const e = V('DD', 'ZE', 'var(--ink)', 'rank마다 16Ψ 복제, 1.4B에서 OOM') + V('ZE', 'FS', 'var(--ink)', 'parameter별 broadcast로 부하 불균등', '출처: FSDP §6') + V('FS', 'F2', 'var(--ink)', 'FlatParameter가 parameter 경계를 무시')
    + V('ME', 'SP', BLUE, 'LayerNorm · dropout activation 복제(10sbh)', '출처: SP §4.2.2') + V('SP', 'DE', BLUE, 'SP의 AG · RS가 GEMM 앞뒤에 드러남', 'Wang 2023은 TP 통신 비중에서 출발') + V('DE', 'FL', BLUE, 'chunk가 작으면 SM 미달, TE 효율 평균 음수')
    + L(N.MT.x, Yr(0) + H / 2, N.ME.x + W + 4, Yr(0) + H / 2, 'stroke:' + BLUE + ';stroke-width:2;stroke-dasharray:7 5') + T(N.MT.x + W / 2, bot('MT') + 44, '점선: 같은 통찰, 구현 방식 다름', { z: 15, b: 700, c: 'mute' })
    /* GTP로 들어오는 두 화살표: FSDP · FSDP2 쪽은 대조, TP · SP 쪽은 계승 */
    + L(xd + W / 2, bot('F2'), xd + W / 2, Yr(4) + H / 2, 'stroke:var(--ink);stroke-width:2.4') + AR(xd + W / 2, Yr(4) + H / 2, N.GT.x - 1, Yr(4) + H / 2, 'var(--ink)', 2.4)
    + EL(xd + W / 2 + 12, bot('F2') + 22, '대조: all-gather를 block 앞 단계로 다뤄 첫 GEMM이 대기') + EL(xd + W / 2 + 12, bot('F2') + 42, '출처: GTP 초록', 'amber')
    + L(xt - 40, Yr(1) + H / 2, N.SP.x, Yr(1) + H / 2, 'stroke:' + BLUE + ';stroke-width:2.4') + L(xt - 40, Yr(0) + H / 2, N.ME.x, Yr(0) + H / 2, 'stroke:' + BLUE + ';stroke-width:2.4')
    + L(xt - 40, Yr(0) + H / 2, xt - 40, Yr(4) + H / 2, 'stroke:' + BLUE + ';stroke-width:2.4') + AR(xt - 40, Yr(4) + H / 2, N.GT.x + W + 1, Yr(4) + H / 2, BLUE, 2.4)
    + EL(xt - 24, Yr(4) + H / 2 - 2, 'TP · SP에서: TP는 NVLink 도메인에 묶여 degree 상한') + EL(xt - 24, Yr(4) + H / 2 + 18, '출처: GTP §1', 'amber');
  const lg = [['dp', 'DP 갈래'], ['tp', 'TP 갈래'], ['gt', '두 갈래를 접은 2026 방법']].map((g, i) => B(i * 300, 560, 28, 24, ST[g[0]][0], ST[g[0]][1], 6) + T(38 + i * 300, 579, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + T(960, 579, '호박색: 앞 방법의 남은 한계가 아닌 곳에서 온 문제의 출처', { a: 'start', z: 17, b: 600, c: 'amber' })
    + T(0, 618, 'DP 선택 논문 · 메모리를 더 내림: ZeRO-Offload · ZeRO-Infinity\u2003통신 범위 줄임: MiCS · ZeRO++\u2003컴파일러 · 규모 · 구조: SimpleFSDP · FT-HSDP · veScale-FSDP', { a: 'start', z: 18, b: 500, c: 'mute' })
    + T(0, 648, 'TP overlap 선택 논문 · 분해형: PyTorch Async TP · Domino\u2003융합형 · 신호형: T3 · TileLink · FlashOverlap', { a: 'start', z: 18, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 방법이 남긴 한계(화살표 라벨)를 다음 방법이 풀며\n**두 갈래가 2026년 GTP에서** 만납니다', short: '계보도',
    cues: [cue('읽는 법', '아래로 갈수록 나중 방법입니다. DDP 논문(2020)은 ZeRO(2019)보다 늦게 나왔지만 ZeRO가 baseline으로 쓴 것은 2019년에 배포된 PyTorch DDP 구현입니다')],
    body: svg(120, 330, 1680, 660, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const g = gpu(0, 0, 300, 'GPU 0', [['P', 'all'], ['G', 'all'], ['O', 0, true]], { rh: 26 });
  const c = coll({ pre: (r, j) => j === r ? ['P', String(j)] : null, post: (r, j) => ['P', String(j)], op: 'all-gather', cw: 38, ch: 26, gx: 110 });
  const m = mbar(90, 20, 520, 44, [['P', 15, '15'], ['G', 15, '15'], ['O', 90, 'optimizer 90']], 120, 'DDP', '120 GB') + mbar(90, 90, 520, 44, [['P', 15, '15'], ['G', 15, '15'], ['O', 1.4, '']], 120, 'ZeRO-1', '31.4 GB') + hlb(90 + 30 / 120 * 520 - 3, 87, 14, 50);
  const t = tl({ lanes: ['계산', '통신'], T: 12, u: 46, rh: 40, lw: 80, segs: [[0, 0, 4, 'backward', 'B'], [1, 2, 2, 'AR', 'G'], [0, 4, 4, 'backward', 'B'], [1, 6, 2, 'AR', 'G'], [1, 8, 2, 'AR', 'G']] });
  slides.push({ part: 'p1', sub: '통일 표기', title: '모든 방법을 같은 네 그림에 놓고\n**앞 방법과 달라진 칸만 초록 테두리로** 표시합니다', short: '통일 표기', cues: [],
    foot: foot('그림 값은 예시. 메모리 막대는 ZeRO 원문의 7.5B · N<sub>d</sub> = 64 예시.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 284, d: .2, head: 'GPU 격자: 이 rank가 가진 조각' }, sv(40, 80, 320, 160, g) + inner(390, 84, 400, 18, '한 줄 = 상태 하나, 칸 = 그 텐서를 p등분한 조각', 'b5') + inner(390, 154, 400, 18, '점선 빈 칸 = 이 rank에 없음', 'b5 m') + svs(390, 200, 420, 40, 1, legend(0, 6, LG4.slice(0, 2), 200)) + svs(390, 236, 420, 40, 1, legend(0, 6, LG4.slice(2), 200)))
      + cardS({ x: 970, y: 352, w: 830, h: 284, d: .3, head: 'collective 그림: 전 → 후, 줄 = rank' }, svs(100, 80, 520, 150, 1, c) + at(600, 110, tx('rank당 ' + tex(String.raw`\tfrac{p-1}{p}M`), 20)) + inner(600, 170, 200, 18, '통신량 식', 'b5 m'))
      + cardS({ x: 120, y: 656, w: 830, h: 284, d: .4, head: '메모리 막대: rank당 상태를 쌓음' }, svs(60, 88, 740, 150, 1, m))
      + cardS({ x: 970, y: 656, w: 830, h: 284, d: .5, head: '타임라인: 계산과 통신 막대가 겹치는 모습' }, svs(30, 88, 640, 100, 1, t) + inner(40, 200, 760, 18, '계산: 검정 forward, 회색 backward. 통신(AR = all-reduce, AG = all-gather, RS = reduce-scatter): 옮기는 상태의 색', 'b5 m')) });
}

mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 rank 하나의 상태와 학습 step의 통신,\n**층 안 GEMM 앞뒤 통신**을 바꿨습니다', '구조 지도');

/* ---------- PART 2 DP ---------- */
mapSlide(MAPCFG, 'p2', 2, 'DP 갈래는 **복제하던 상태를 나누고**\n필요할 때 all-gather로 되살립니다', 'DP 지도');
drv({ part: 'p2', sub: 'PyTorch DDP: 유도', short: 'DDP 유도', steps: 2,
  title: 'parameter마다 all-reduce하면 작고 늦게 보내\n**gradient를 bucket으로 묶어 backward와** 겹칩니다',
  head: 'gradient M을 언제 · 몇 번에 나눠 all-reduce해야 빠른가?',
  rows: [[tex(String.raw`\text{naive: } T = T_{\text{bwd}} + \sum_{i=1}^{K}\Big(\alpha + \dfrac{m_i}{\beta}\Big)\quad(K\text{개 parameter})`), 0, 130],
    [tex(String.raw`\text{bucket } b\text{: } T = T_{\text{bwd}} + \class{g}{\dfrac{M}{b}}\,\alpha + \dfrac{M}{\beta}`), 1, 120],
    [tex(String.raw`\text{겹치기: } T \approx \class{g}{\max}\Big(T_{\text{bwd}},\ \dfrac{M}{b}\alpha + \dfrac{M}{\beta}\Big) + \underbrace{\alpha + \dfrac{b}{\beta}}_{\text{마지막 bucket}}`), 2, 150]],
  z: 23, top: 92, lw: 1100, cues: [],
  nar: [['p', 'backward가 끝난 뒤 parameter마다 all-reduce하는 naive DDP는 작은 tensor collective가 느리고(60M fp32를 보낼 때 tensor가 클수록 총 시간이 줄고 NCCL은 20M에서도 포화하지 않음), 계산 뒤에야 통신을 시작해 겹칠 기회가 없음. ResNet152 backward 약 250 ms가 NCCL 통신과 같은 자릿수(Quadro GP100 2장, NVLink)'],
    ['i', 'collective는 큰 tensor에서 효율적이고 backward 시간이 통신과 같은 자릿수이므로, gradient를 <b class="g">적당한 크기의 bucket</b>으로 묶으면 통신 효율과 backward와의 겹침을 함께 얻음']],
  foot: foot(paper('PyTorch Distributed: Experiences on Accelerating Data Parallel Training', 2020, '2006.15704') + '. α: collective 1회의 고정 지연, β: 대역폭, ' + tex(String.raw`m_i`) + ': parameter i의 gradient 크기, M: 전체 gradient. α · β 식은 설명용 근사.') });
{
  const L4 = ['L4', 'L3', 'L2', 'L1'];
  const nv = tl({ lanes: ['계산', '통신'], T: 16, u: 52, rh: 44, lw: 90, segs: L4.map((n, i) => [0, i * 2, 2, n + ' bwd', 'B']).concat([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [1, 8 + i * .9, .9, '', 'G'])) });
  const bk = tl({ lanes: ['계산', '통신'], T: 16, u: 52, rh: 44, lw: 90, segs: L4.map((n, i) => [0, i * 2, 2, n + ' bwd', 'B']).concat([[1, 4, 2, 'bucket 1 AR', 'G'], [1, 8, 2, 'bucket 2 AR', 'G']]) });
  const gg = [0, 1, 2, 3].map((r) => gpu((r % 2) * 250, Math.floor(r / 2) * 150, 230, 'GPU ' + r, [['P', 'all'], ['G', 'all'], ['O', 'all']], { rh: 22 })).join('');
  slides.push({ part: 'p2', sub: 'PyTorch DDP: 그림', short: 'DDP 그림', steps: 1,
    title: 'bucket을 역순으로 채워 준비되는 대로 보내면\n**마지막 bucket만 backward 뒤에** 남습니다', cues: [],
    foot: foot('타임라인은 개념도(layer 4개, bucket 2개), 길이는 실제 비율이 아님. bucket 기본 크기 25 MB.'),
    body: cardS({ x: 120, y: 352, w: 560, h: 588, d: .2, head: 'GPU 격자: 모든 rank가 전부 복제' }, sv(30, 90, 500, 290, gg) + inner(30, 400, 500, 19, 'batch만 나눔', 'b5'))
      + cardS({ x: 700, y: 352, w: 1100, h: 588, d: .3, cls: 'gl', head: 'backward와 all-reduce 타임라인' }, inner(40, 80, 1000, 19, 'naive: backward가 끝난 뒤 parameter마다 작은 all-reduce', 'b5 m') + sv(20, 120, 1000, 100, nv)
        + Hs(1, inner(40, 250, 1000, 19, 'bucket: <b class="g">model.parameters() 역순</b>으로 미리 정한 bucket이 차면 autograd hook이 비동기 all-reduce', 'b5') + sv(20, 290, 1000, 100, bk)
          + inner(40, 420, 1000, 19, '모든 rank가 같은 bucket 순서를 지킴. gradient accumulation 중에는 no_sync로 동기화를 건너뜀', 'b5 m'))) });
}
{
  const sp = hbar(150, 20, 440, 44, 38.0, 40, NEW, 'ResNet50', '38.0% 빨라짐') + hbar(150, 84, 440, 44, 35.2, 40, NEW, 'BERT', '35.2% 빨라짐');
  const mb = mbar(90, 20, 520, 44, [['P', 15, '15'], ['G', 15, '15'], ['O', 90, 'optimizer 90']], 120, '7.5B', '120 GB') + cap(90 + 32 / 120 * 520, 8, 76, 'V100 32 GB');
  const ns = NS([['e', '통제 비교(overlap 끄고 켜기, NCCL): ResNet50 <b class="g">38.0%</b>, BERT 35.2% 빨라짐(V100 32장 = 4서버 × 8장, 합성 입력, batch 미확인). bucket 크기 비교(V100 16장, ResNet50 0~50 MB · BERT 0~200 MB): 최적이 ResNet50 + NCCL 10~25 MB, BERT + NCCL 50 MB, Gloo 5 MB로 모델 · backend마다 다름'],
    ['l', '역순 배정은 근사이고("not a perfect solution") 모든 경우에 맞는 설정이 없음. 256 GPU에서 iteration 지연이 2배라 실효 scaling은 128. 모델이 한 장치에 들어가야 하며, 원문은 그 경우를 model parallelism · ZeRO로 넘김(§4.1, §7)']], [900, 780]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'PyTorch DDP: 근거와 한계', short: 'DDP 근거',
    title: 'overlap으로 ResNet50 · BERT가 38% · 35% 빨라졌지만\n**rank마다 모델 전체를** 들고 있습니다', cues: [],
    foot: foot('오른쪽 막대: ZeRO 원문의 7.5B 예시(16Ψ = 120 GB)를 DDP rank 하나에 둔 값.'),
    body: cardS({ x: 120, y: 352, w: 830, h: ch, d: .2, head: 'overlap 켜기의 효과 (NCCL, 32장)' }, svs(10, 90, 760, 150, Math.min(1.05, (ch - 100) / 150), sp))
      + cardS({ x: 970, y: 352, w: 830, h: ch, d: .3, head: 'rank 하나의 메모리는 rank 수와 무관' }, svs(10, 90, 760, 150, Math.min(1.05, (ch - 100) / 150), mb))
      + ns.html });
}
drv({ part: 'p2', sub: 'ZeRO: 유도', short: 'ZeRO 유도', steps: 3,
  title: 'DP는 rank마다 16Ψ를 복제해 1.4B에서 멈춰\n**상태를 나누면 7.5B가 rank당 1.9 GB**가 됩니다',
  head: '7.5B 모델을 rank 64개(N<sub>d</sub> = 64)에 두면 rank당 model states는?',
  rows: [[tex(String.raw`\text{DP: } 2\Psi + 2\Psi + 12\Psi = 16\Psi = 120\text{ GB}`), 0, 100],
    [tex(String.raw`P_{os}\text{: } 4\Psi + \class{g}{\dfrac{12\Psi}{N_d}} = 31.4\text{ GB}`), 1, 110],
    [tex(String.raw`P_{os+g}\text{: } 2\Psi + \class{g}{\dfrac{14\Psi}{N_d}} = 16.6\text{ GB}`), 2, 110],
    [tex(String.raw`P_{os+g+p}\text{: } \boxed{\class{g}{\dfrac{16\Psi}{N_d}}} = 1.9\text{ GB}`), 3, 110]],
  z: 25, top: 88, lw: 1100, cues: [],
  nar: [['p', '기본 DP(PyTorch DDP)는 rank마다 model states를 복제해 32 GB V100에서 1.4B를 넘으면 OOM. 1.5B GPT-2는 fp16 weight가 3 GB인데 model states가 24 GB 이상. 대안인 MP는 40B를 DGX-2 두 노드에 걸치면 V100당 약 5 TFlops(peak 5% 미만)'],
    ['i', 'DP는 model states를 모든 rank에 중복 저장하지만 각 상태가 늘 필요하지는 않으므로, <b class="g">나누고 필요할 때만 통신</b>하면 DP의 계산 단위와 통신량을 유지한 채 메모리가 줄어듦']],
  foot: foot(paper('ZeRO: Memory Optimizations Toward Training Trillion Parameter Models', 2019, '1910.02054') + ' v3. Ψ = 7.5B, N<sub>d</sub> = 64, K = 12. ' + tex(String.raw`30 + 90/64 = 31.4`) + ', ' + tex(String.raw`15 + 105/64 = 16.6`) + ', ' + tex(String.raw`120/64 = 1.9`) + ' GB(원문 Fig. 1).') });
{
  /* 원리 장: DP 대 ZeRO stage 3, 원문 Fig. 1의 7.5B · N_d = 64 예시. GPU 4개만 그림 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const g4 = (f) => [0, 1, 2, 3].map((r) => gpu(24 + (r % 2) * 396, 20 + Math.floor(r / 2) * 150, 376, 'GPU ' + r, f(r), { rh: 22 })).join('');
  const B1 = g4(() => [['P', 'all'], ['G', 'all'], ['O', 'all']]) + lt(330, 'rank마다 16Ψ = 120 GB', 'ink', 20) + lt(362, '통신 2Ψ (gradient all-reduce)');
  const A1 = g4((r) => [['P', r, 1], ['G', r, 1], ['O', r, 1]]) + lt(330, 'rank마다 16Ψ / N<tspan baseline-shift="sub" font-size="70%">d</tspan> = 1.9 GB', 'g', 20) + lt(362, '통신 3Ψ = 1.5배 (parameter all-gather 추가)');
  principle({ part: 'p2', sub: 'ZeRO: 단계별 그림', short: 'ZeRO 그림',
    title: 'optimizer → gradient → parameter까지 나누면\n**rank당 메모리는 1/64, 통신은 1.5배**가 됩니다', metric: 'rank당 model states',
    B: { h: 'DP (DDP): 상태 셋을 모두 복제', fig: B1, v: 120, t: '120 GB' }, A: { h: 'ZeRO stage 3: 셋을 rank 수로 나눔', fig: A1, v: 1.9, t: '1.9 GB' },
    keep: '7.5B 모델 · rank 64개, rank마다 다른 batch로 같은 모델을 계산하는 DP 계산 단위는 그대로입니다',
    foot: foot('Ψ: 파라미터 수, 그림은 rank 4개. 원문 Fig. 1의 7.5B · N<sub>d</sub> = 64 예시: ' + tex(String.raw`P_{os}`) + ' 31.4 GB, ' + tex(String.raw`P_{os+g}`) + ' 16.6 GB. stage 3은 원문이 분석만 하고 구현하지 않음. 통신량은 원문 §7.1 · 7.2. 막대는 0에서 시작.') });
}
{
  const mx = hbar(240, 10, 640, 46, 40, 150, 'var(--mute)', 'C1 Pos', '40B') + hbar(240, 72, 640, 46, 60, 150, 'var(--mute)', 'C2 +Pa', '60B') + hbar(240, 134, 640, 46, 140, 150, NEW, 'C4 Pos+g', '140B') + hbar(240, 196, 640, 46, 150, 150, NEW, 'C5 +cpu', '150B');
  const ns = NS([['e', '통제 비교: batch 16 · MP 16에서 켜는 최적화만 바꾸면 학습 가능한 최대 모델이 C1(Pos) 40B → C2(+Pa) 60B → C4(Pos+g) 140B → C5(+cpu) <b class="g">150B</b>(GPU 장수 미확인). DDP 대비는 128 GPU에서 ZeRO가 13B까지 GPU당 평균 40 TFlops 초과, DDP는 1.4B에서 20 TFlops 미만(모델 크기가 달라 완전한 통제 비교 아님)'],
    ['l', 'Pos+g+p(stage 3)는 구현하지 않고 분석만 했으며 통신량이 1.5배. 1T 모델 학습에는 exa-flop급 계산이 필요하다고 씀']], [1060, 620]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'ZeRO: 근거와 한계', short: 'ZeRO 근거',
    title: '같은 batch · MP에서 분할 단계만 올리면\n**최대 모델이 40B에서 150B로** 커집니다', cues: [],
    foot: foot('Pa: activation 분할, cpu: activation CPU offload(원문 ZeRO-R). 구현한 범위는 Pos+g + ZeRO-R(원문 이름 ZeRO-100B).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: '학습 가능한 최대 모델 크기 (원문 Fig. 6)' }, svs(240, 80, 1100, 250, Math.min(1.15, (ch - 96) / 250), mx)) + ns.html });
}
drv({ part: 'p2', sub: 'PyTorch FSDP: 유도', short: 'FSDP 유도', steps: 2,
  title: 'parameter별 broadcast는 부하가 고르지 않아\n**unit 평탄 버퍼를 all-gather하고 쓰면 버립니다**',
  head: '7B를 8장에 나누면 forward · backward 중 rank당 peak는?',
  rows: [[tex(String.raw`M_{\text{peak}} \approx \underbrace{\dfrac{16\Psi}{N}}_{\text{분할된 model states}} + \underbrace{\class{g}{2\Psi_u + 2\Psi_u}}_{\text{가장 큰 unit의 파라미터 · gradient}}`), 0, 160],
    [tex(String.raw`\text{layer마다 unit } (\Psi_u = 7\text{B}/32)\text{: } 14 + 0.9 = \boxed{\class{g}{14.9\text{ GB}}}`), 1, 120],
    [tex(String.raw`\text{모델 전체가 unit 하나: } 14 + 28 = 42\text{ GB}`), 2, 110]],
  z: 24, top: 92, lw: 1100, cues: [],
  nar: [['p', 'DDP는 parameter · gradient · optimizer state가 한 GPU에 들어가야 해 40 GB GPU에서 1B를 넘으면 OOM 가능성이 큼. ZeRO 등 앞선 작업은 parameter별 분할에 broadcast · gather를 써 rank 사이 부하가 고르지 않고, 프레임워크 내부를 고쳐 PyTorch가 바뀌면 깨질 수 있음(FSDP §6)'],
    ['i', '연산 직전에 unit 하나만 all-gather로 되살리고 쓰면 버리면 peak가 <b class="g">분할된 모델 + 가장 큰 unit 하나</b>가 되고, 같은 통신량이면 크고 고른 collective가 빠르므로 unit의 parameter를 평탄 버퍼 하나로 묶음']],
  foot: foot(paper('PyTorch FSDP: Experiences on Scaling Fully Sharded Data Parallel', 2023, '2304.11277') + '. 예시 값: Ψ = 7B, N = 8, layer 32개. ' + tex(String.raw`16\cdot 7/8 = 14`) + ' GB, ' + tex(String.raw`4\cdot 0.22 = 0.9`) + ' GB, activation 제외. 식은 원문 §3 문장을 옮긴 근사.') });
{
  const t = tl({ lanes: ['계산', 'all-gather', 'reduce-scatter'], T: 18, u: 58, rh: 44, lw: 150,
    segs: [[1, 0, 1, 'u1', 'P'], [0, 1, 2, 'F u1', 'F'], [1, 1, 1, 'u2', 'P'], [0, 3, 2, 'F u2', 'F'], [1, 3, 1, 'u3', 'P'], [0, 5, 2, 'F u3', 'F'],
      [0, 7, 3, 'B u3', 'B'], [1, 7, 1, 'u2', 'P'], [1, 10, 1, 'u1', 'P'], [2, 11, 1, 'u3', 'G'], [0, 10, 3, 'B u2', 'B'], [2, 13, 1, 'u2', 'G'], [0, 13, 3, 'B u1', 'B'], [2, 16, 1, 'u1', 'G']] });
  const hy = [0, 1].map((g) => B(g * 215, 0, 200, 160, 'var(--soft2)', 'var(--card)', 10) + T(g * 215 + 100, 28, '그룹 ' + g + ' (노드)', { z: 17, b: 800 })
    + [0, 1].map((k) => B(g * 215 + 14 + k * 90, 46, 82, 50, BLUE, 'var(--bs)', 8) + T(g * 215 + 55 + k * 90, 78, 'GPU ' + (g * 2 + k), { z: 16, b: 800, c: 'blue' })).join('')
    + T(g * 215 + 100, 132, '안: reduce-scatter', { z: 16, b: 700, c: 'amber' })).join('') + L(200, 80, 215, 80, 'stroke:' + SUB + ';stroke-width:3') + T(207, 196, '그룹 사이: all-reduce', { z: 16, b: 700, c: 'amber' });
  slides.push({ part: 'p2', sub: 'PyTorch FSDP: 그림', short: 'FSDP 그림',
    title: 'unit 통신을 언제(prefetch) · 어디서(Hybrid Sharding) 할지 골라\n**계산이 파라미터를 기다리지** 않게 합니다', cues: [],
    foot: foot('타임라인은 개념도(unit 3개), 길이는 실제 비율이 아님. 원문 용어는 Hybrid Sharding(HYBRID_SHARD · HSDP라는 이름은 원문에 없음).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'unit 단위 all-gather → 계산 → 버림, backward prefetch' }, svs(20, 100, 1200, 170, .93, t)
        + inner(40, 300, 1100, 19, 'all-gather는 별도 stream에서 내고, 진행 중인 all-gather는 최대 2개(rate limiter)', 'b5') + inner(40, 360, 1100, 19, 'backward: <b class="g">u2 all-gather를 u3 reduce-scatter보다 먼저</b> 내서 B u2가 바로 시작', 'b5') + inner(40, 420, 1100, 19, 'forward prefetch: 다음 unit all-gather를 현재 unit 계산 전에 냄(iteration마다 같은 그래프일 때)', 'b5 m'))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, head: 'Hybrid Sharding' }, svs(30, 90, 415, 210, 1, hy) + inner(30, 320, 415, 19, '그룹 안에서만 나누고 그룹 사이는 복제해 all-gather를 빠른 링크 안에 둠', 'b5')) });
}
{
  const PC = ['a', 'a', 'a', 'a', 'a', 'b', 'b', 'b', 'b', 'c', 'c', 'c'], cw = 64;
  let f = T(0, 18, 'W_a(5) · W_b(4) · W_c(3)를 이어 붙인 FlatParameter 12칸', { a: 'start', z: 16, b: 700, c: 'mute' });
  PC.forEach((c, i) => { const r = Math.floor(i / 3); f += blk(i * (cw + 4) + r * 18, 34, cw, 48, 'P', c, 16); });
  [0, 1, 2, 3].forEach((r) => { const x = r * 3 * (cw + 4) + r * 18; f += T(x + 1.5 * (cw + 4) - 2, 112, 'GPU ' + r, { z: 15, b: 700, c: r === 1 ? 'amber' : 'mute' }); });
  f += B(3 * (cw + 4) + 18 - 4, 28, 3 * (cw + 4) + 4, 60, SUB, 'none', 8) + T(3 * (cw + 4) + 18 + 100, 140, 'GPU 1은 W_a 끝과 W_b 앞을 함께 가짐', { z: 15, b: 700, c: 'amber' });
  const ns = NS([['e', '통제 비교: backward prefetch를 켜면 GPT-175B에서 약 18% 빨라짐(128~512장에서 유지). rate limiter는 T5-11B에서 최대 5배지만 DeepViT-8B에서는 5% 느림. DDP 대비로는 T5-611M · 2.28B에서 TFLOPS가 비슷하고 2.28B를 넘으면 DDP가 OOM(A100 80 GB, GPU 장수 · batch 미확인). headline: minGPT-175B, A100 128~512장, batch 1 · 2에서 GPU당 173 · 186 TFLOPS 이상'],
    ['l', 'FlatParameter 분할이 parameter 경계를 무시해, parameter 단위 norm이나 2차 optimizer는 local 학습과 같지 않음("open research question"). 공유 parameter는 가장 가까운 공통 상위 unit에 두기를 권함. full sharding은 ring 기준 DDP보다 통신량 1.5배']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'PyTorch FSDP: 근거와 한계', short: 'FSDP 근거',
    title: 'prefetch로 175B가 18% 빨라졌지만\n**평탄 버퍼가 parameter 경계를** 무시합니다', cues: [],
    foot: foot('위 그림은 예시 크기(원소 12개, rank 4개). TP와의 조합은 원문이 prototype(parallelize_module)으로 가능하다고 씀(§7.1.2).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'FlatParameter를 rank 4개에 균등 분할하면' }, svs(200, 70, 900, 150, Math.min(1.4, (ch - 80) / 150), f)) + ns.html });
}
{
  const cw = 64, X = (i) => i * (cw + 4) + Math.floor(i / 3) * 18;
  let a = T(0, -14, 'FSDP1: 이어 붙인 뒤 12칸을 4등분', { a: 'start', z: 16, b: 700, c: 'mute' });
  ['a', 'a', 'a', 'a', 'a', 'b', 'b', 'b', 'b', 'c', 'c', 'c'].forEach((c, i) => { a += blk(X(i), 0, cw, 46, 'P', c, 16); });
  [0, 1, 2, 3].forEach((r) => { a += T(X(r * 3) + 1.5 * (cw + 4) - 2, 72, 'GPU ' + r, { z: 15, b: 700, c: 'mute' }); });
  let b = T(0, -14, 'FSDP2: parameter마다 dim-0을 4등분 (DTensor Shard(0))', { a: 'start', z: 16, b: 700, c: 'mute' });
  [['W_a', 8], ['W_b', 4], ['W_c', 4]].forEach((w, k) => { const x0 = k * 300; b += T(x0 + 110, 24, w[0], { z: 16, b: 800, c: 'blue' });
    for (let r = 0; r < 4; r++) b += blk(x0, 40 + r * 40, 220, 34, 'P', 'GPU ' + r + ' · ' + (w[1] / 4) + '행', 14) + (r === 0 ? '' : ''); b += hlb(x0 - 4, 36, 228, 164); });
  slides.push({ part: 'p2', sub: 'FSDP2: 문제와 통찰', short: 'FSDP2 그림',
    title: 'FlatParameter가 parameter마다 다른 처리를 막아\n**parameter별 dim-0 분할로** 바꿉니다', cues: [],
    foot: foot('FSDP2: PyTorch fully_shard, TorchTitan, 2024, arXiv:2410.06511 · PyTorch RFC #114299 · torchtitan PR #165. 그림은 예시 크기.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: '같은 parameter 셋을 rank 4개에 나누는 두 방식' }, svs(60, 110, 1080, 100, .96, a) + hr(250) + svs(60, 310, 1080, 220, .96, b))
      + NC(1325, 352, 475, 588, [['p', 'FSDP1의 FlatParameter는 여러 parameter를 하나로 묶어 parameter마다 다른 처리(freeze · cast)가 어렵고, state dict 코드가 수천 줄로 불어나 추가 통신이 필요하며, 다른 병렬화로 다시 나누기 복잡함. 사례: FSDP1 + SP에서 clip_grad_norm_이 TP mesh 방향으로 all-reduce하지 않아 결과가 틀림'],
        ['i', '분할 단위를 parameter로 되돌려 DTensor로 표현하면 학습과 저장 표현이 같아 <b class="g">state dict에 통신이 필요 없고</b> 다른 DTensor 병렬화와 같은 틀에서 조합됨. 늘어나는 collective 전후 복사는 전용 커널로 상쇄']]) });
}
{
  const br = hbar(250, 10, 560, 42, 67.23, 70, 'var(--mute)', 'FSDP1 · selective AC', '67.23%') + hbar(250, 62, 560, 42, 62.51, 70, NEW, 'FSDP2 · selective AC', '62.51%')
    + hbar(250, 140, 560, 42, 33.82, 70, 'var(--mute)', 'FSDP1 · full AC', '33.82%') + hbar(250, 192, 560, 42, 32.64, 70, NEW, 'FSDP2 · full AC', '32.64%');
  const ns = NS([['e', '통제 비교(FSDP1 대비, 같은 하드웨어): Llama-7B, H100 8장, local batch 8, seq 2048, bf16에서 selective AC peak reserved 67.23% → 62.51%(<b class="g">약 7% 감소</b>), full AC 33.82% → 32.64%(약 3.5%), loss curve 일치. 처리량 +1.5%의 원인은 reduce-scatter 나눗셈 커널 하나와 마지막 block을 reshard하지 않는 기본값이며 per-parameter 분할의 효과가 아님'],
    ['l', 'collective 전후 복사가 생기고 dim-0이 아닌 축은 복사가 더 붙음. 자동 bucketing이 없어 통신 그룹을 사용자가 정함. FSDP 일반으로는 512장 정도를 넘으면 collective 지연이 world size에 비례해 늚']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'FSDP2: 근거와 한계', short: 'FSDP2 근거',
    title: '같은 Llama-7B · H100 8장에서\n**peak 메모리가 약 7% 줄고** loss는 같습니다', cues: [],
    foot: foot('peak reserved = H100 메모리 대비 %(PR #165, 모델 이름은 ' + ref('torchtitan docs/fsdp.md', 'https://github.com/pytorch/torchtitan/blob/f6b9152e/docs/fsdp.md') + ' · TorchTitan 부록 B.1). ' + tex(String.raw`(67.23-62.51)/67.23 = 7.0\%`) + ', ' + tex(String.raw`(33.82-32.64)/33.82 = 3.5\%`) + '. rate limiter는 recordStream 없는 메모리 관리로 필요 없어짐.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'peak reserved 메모리 (FSDP1 대 FSDP2)' }, svs(300, 76, 1000, 240, Math.min(1, (ch - 90) / 240), br)) + ns.html });
}
{
  const G3 = [['메모리를 더 내림', [['ZeRO-Offload (2021)', '10B를 효율적으로 학습하려면 V100 16장 / gradient · optimizer state · update를 CPU로, 파라미터와 forward · backward는 GPU에'], ['ZeRO-Infinity (2021)', '1T를 올리는 데만 V100 800장 / 모든 model state를 CPU · NVMe로, memory-centric tiling']]],
    ['통신 범위 줄임', [['MiCS (2022)', 'V100 + 100 Gbps 클라우드에서 노드 안 대역폭이 노드 간의 약 24배 / partition group 안에서만 나누고 group 사이는 복제'], ['ZeRO++ (2023)', '저대역폭(1 IB)에서 GPU당 28 TFLOPs / 양자화 all-gather · 노드 안 사본 · all-to-all 양자화 gradient로 통신 4배 감소']]],
    ['컴파일러 · 규모 · 구조', [['SimpleFSDP (2024)', 'hook 기반 prefetch를 torch.compile이 추적하기 어려움 / collective를 parametrization으로 그래프에 넣음'], ['FT-HSDP (2026)', '10만 GPU에서 18분마다 장애(추정), 유효 학습 44% / replica 단위로 장애 격리'], ['veScale-FSDP (2026)', '원소 · 행 단위 분할이 블록 양자화 · Muon과 어긋남 / 블록 크기를 정하는 RaggedShard']]]];
  slides.push({ part: 'p2', sub: 'DP 갈래의 선택 논문', short: 'DP 선택',
    title: 'DP 후속은 메모리를 더 내리거나\n**통신 범위를 좁히는 쪽으로** 갈라졌습니다', cues: [],
    foot: foot('각 줄: 논문(연도) 막힌 지점 / 핵심 통찰. ZeRO-Offload · ZeRO-Infinity · MiCS · ZeRO++ · SimpleFSDP · FT-HSDP · veScale-FSDP 순으로 arXiv:2101.06840, arXiv:2104.07857, arXiv:2205.00119, arXiv:2306.10209, arXiv:2411.00284, arXiv:2602.00277, arXiv:2602.22437.'),
    body: G3.map((g, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 588, d: .2 + i * .1, cls: i === 1 ? 'gl' : '', head: g[0] },
      g[1].map((q, k) => { const y = 80 + k * (g[1].length === 3 ? 165 : 240); return (k ? '<div class="abs" style="left:30px;right:30px;top:' + (y - 14) + 'px;border-top:1.5px solid var(--line)"></div>' : '') + inner(30, y, 480, 19, q[0], 'b8') + inner(30, y + 34, 480, 18, q[1], 'b5'); }).join(''))).join('') });
}

/* ---------- PART 3 TP · SP ---------- */
mapSlide(MAPCFG, 'p3', 3, 'TP 갈래는 **층 안 GEMM을 rank에 나누고**\nSP가 LN 구간까지 나눕니다', 'TP 지도');
/* 연산자 표기: 이 deck은 원문 기호(Megatron f · g, SP g · ḡ) 대신 "forward 동작 / backward 동작"으로 쓴다 */
const OPN = (x, y, w, f, b, hl) => B(x, y, w, 64, hl ? NEW : SUB, hl ? 'var(--gs)' : 'var(--soft)', 10) + T(x + w / 2, y + 27, f, { z: 15, b: 800, c: hl ? 'g' : 'amber' }) + T(x + w / 2, y + 50, b, { z: 14, b: 700, c: 'mute' });
const BX = (x, y, w, t1, t2, k) => B(x, y, w, 64, k === 'r' ? 'var(--soft2)' : k === 'g' ? NEW : BLUE, k === 'r' ? 'var(--soft)' : k === 'g' ? 'var(--gs)' : 'var(--bs)', 10) + T(x + w / 2, y + (t2 ? 27 : 39), t1, { z: 16, b: 800, c: k === 'r' ? 'ink' : k === 'g' ? 'g' : 'blue' }) + (t2 ? T(x + w / 2, y + 50, t2, { z: 14, b: 600, c: 'mute' }) : '');
drv({ part: 'p3', sub: 'Megatron-LM: 유도', short: 'Megatron 유도', steps: 2,
  title: '모델이 한 GPU에 들어가야 하는 DP를 넘으려\n**weight를 column · row 짝으로** 나눕니다',
  head: 'MLP Z = GeLU(XA)B를 GPU 2장에 나누면 통신은 어디서?',
  rows: [[tex(String.raw`\text{A를 row로: } Y = \mathrm{GeLU}(\class{dl_s_h/2}{X_1}\class{dl_h/2_4h}{A_1} + \class{dl_s_h/2}{X_2}\class{dl_h/2_4h}{A_2}) \ne \mathrm{GeLU}(X_1A_1) + \mathrm{GeLU}(X_2A_2)`), 0, 120],
    [tex(String.raw`\text{A를 column으로: } [\,\class{dl_s_2h}{Y_1},\ \class{dl_s_2h}{Y_2}\,] = [\,\class{g}{\mathrm{GeLU}(\class{dl_s_h}{X}\class{dl_h_2h}{A_1})},\ \class{g}{\mathrm{GeLU}(\class{dl_s_h}{X}\class{dl_h_2h}{A_2})}\,]\quad(\text{통신 없음})`), 1, 120],
    [tex(String.raw`\text{B를 row로: } \class{dl_s_h}{Z} = \class{dl_s_4h}{[\,Y_1\ Y_2\,]}\class{dl_4h_h}{\begin{bmatrix}B_1\\B_2\end{bmatrix}} = \class{dl_s_2h}{Y_1}\class{dl_2h_h}{B_1} + \class{dl_s_2h}{Y_2}\class{dl_2h_h}{B_2}\ \Rightarrow\ \boxed{\text{all-reduce 1회}}`), 2, 150]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'DP와 activation checkpointing은 모델 전체가 한 GPU에 들어가야 함. GPipe · Mesh-TensorFlow는 모델을 다시 쓰고 개발 중인 전용 컴파일러 · 프레임워크에 기대며, GPipe는 pipeline bubble이 있음. 기준점: 1.2B 모델을 V100 32 GB 한 장에서 39 TFLOPs(peak 30%)'],
    ['i', 'GeLU가 비선형이라 첫 GEMM을 row로 자르면 GeLU 앞에서 동기화가 필요하지만 column으로 자르면 조각마다 따로 적용되므로, <b class="g">첫 GEMM은 column · 둘째는 row</b>로 자르면 두 GEMM 사이 통신이 사라짐']],
  foot: foot(paper('Megatron-LM: Training Multi-Billion Parameter Language Models Using Model Parallelism', 2019, '1909.08053') + ' v4. s: token 수. A를 row로 자르면 X도 column으로 잘림. Mesh-TensorFlow와 통찰은 같고, 컴파일러 대신 PyTorch 몇 군데만 고침(§2.3).') });
{
  const row = (y, name, blk2, sub2) => BX(0, y, 150, 'LayerNorm', '모든 GPU 반복', 'r') + AR(152, y + 32, 186, y + 32) + OPN(190, y, 170, 'fwd 항등', 'bwd all-reduce')
    + AR(362, y + 32, 396, y + 32) + BX(400, y, 330, blk2, sub2) + AR(732, y + 32, 766, y + 32) + OPN(770, y, 170, 'fwd all-reduce', 'bwd 항등') + AR(942, y + 32, 976, y + 32)
    + BX(980, y, 220, 'dropout · residual', '모든 GPU 반복', 'r') + T(400 - 10, y - 14, name, { a: 'start', z: 17, b: 800 });
  const s = row(40, 'Self-Attention', 'Q · K · V: head 단위 column', '출력 projection: row') + row(170, 'MLP', '첫 GEMM A: column, GeLU', '둘째 GEMM B: row');
  let w = T(0, 18, 'GPU 4장이 가진 weight 조각', { a: 'start', z: 16, b: 700, c: 'mute' });
  for (let j = 0; j < 4; j++) { w += blk(j * 70, 40, 64, 120, 'P', 'A' + j, 15) + blk(320, 40 + j * 30, 220, 26, 'P', 'B' + j + ' (GPU ' + j + ')', 13); }
  w += T(0, 188, 'A', { a: 'start', z: 17, b: 800, c: 'mute' }) + dimsvg(22, 188, ['h', '4h'], 22, 'start') + T(92, 188, 'column 4조각', { a: 'start', z: 15, b: 700, c: 'mute' })
    + T(320, 188, 'B', { a: 'start', z: 17, b: 800, c: 'mute' }) + dimsvg(342, 188, ['4h', 'h'], 22, 'start') + T(412, 188, 'row 4조각', { a: 'start', z: 15, b: 700, c: 'mute' });
  slides.push({ part: 'p3', sub: 'Megatron-LM: 그림', short: 'Megatron 그림',
    title: 'layer마다 all-reduce는 forward · backward 2회씩만 남고\n**LayerNorm · dropout은 모든 GPU가** 반복합니다', cues: [],
    foot: foot('원문 기호: f = forward 항등 · backward all-reduce, g = forward all-reduce · backward 항등(Fig. 3). 원문은 layer 하나에 "4 total communication operations"(Fig. 4).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 330, d: .2, head: 'transformer layer 하나의 블록 두 개와 통신 연산자' }, svs(60, 74, 1260, 250, .97, s)
        + inner(1320, 100, 330, 20, 'forward all-reduce <b class="g">2회</b>', 'b5') + inner(1320, 150, 330, 20, 'backward all-reduce 2회', 'b5') + inner(1320, 210, 330, 18, '두 GEMM 사이에는 통신 없음', 'b5 m'))
      + cardS({ x: 120, y: 702, w: 1680, h: 238, d: .4, cls: 'gl', head: 'MLP weight를 t = 4로 나누면' }, svs(80, 70, 560, 200, .8, w) + inner(620, 90, 1020, 19, 'GPU j는 A의 column 조각 j와 B의 row 조각 j만 들고 GeLU까지 혼자 계산하고, B 뒤의 부분합을 all-reduce로 합침', 'b5')) });
}
{
  const ws = hbar(280, 10, 560, 42, 77, 100, BLUE, '8-way TP만', '77%') + hbar(280, 62, 560, 42, 74, 100, BLUE, '8 TP × 64 DP = 512장', '74%')
    + hbar(280, 140, 560, 42, 82, 100, 'var(--mute)', '8.3B · head 16', '82%') + hbar(280, 192, 560, 42, 77, 100, 'var(--mute)', '8.3B · head 32', '77%');
  const ns = NS([['e', 'weak scaling(GPU당 약 1B 파라미터): TP만 8-way에서 선형 대비 <b class="g">77%</b>, 8 TP × 64 DP = 512장에서 74%(초록은 76% · 15.1 PFLOPs, 원문 안에서 다름). 통제 비교: 8.3B · 8-way에서 head 수만 16 → 24 → 32로 바꾸면 효율 82 → 80 → 77%. column → row 배치를 다른 분할과 비교한 ablation은 원문에 없음'],
    ['l', '16B를 넘으면 DGX-2H 한 대(16장) 메모리를 넘어, layer 간 병렬과 노드 간 MP를 섞는 편이 맞다고 씀("would be more suitable"). strong scaling(1.2B)은 2장에서 1.64배이고 그보다 많으면 수확이 줄어 8장에서 2.98배']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p3', sub: 'Megatron-LM: 근거와 한계', short: 'Megatron 근거',
    title: '8-way TP는 선형 대비 77%를 지켰지만\n**16B를 넘으면 노드 하나에** 담기지 않습니다', cues: [],
    foot: foot('V100 SXM3 32GB, DGX-2H 서버 안 NVSwitch 300 GB/s, 서버 사이 100 GB/s(원문 §5). 막대 출처: §5.1 Fig. 5, 부록 D.1 Table 7.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'scaling 효율 (선형 대비)' }, svs(300, 76, 1000, 240, Math.min(1, (ch - 90) / 240), ws)) + ns.html });
}
drv({ part: 'p3', sub: 'Sequence Parallel: 유도', short: 'SP 유도', steps: 3,
  title: 'TP가 LayerNorm · dropout activation을 복제해\n**sequence 축으로 나누면 1/t로** 줄어듭니다',
  head: 'layer 하나의 activation(byte)은 병렬 방식마다 얼마인가?',
  rows: [[tex(String.raw`\text{병렬 없음: } sbh\Big(34 + \dfrac{5as}{h}\Big) = 2.87\text{ GB}`), 0, 110],
    [tex(String.raw`\text{TP: } sbh\Big(\underbrace{10}_{\text{복제}} + \dfrac{24}{t} + \dfrac{5as}{ht}\Big) = 0.58\text{ GB}`), 1, 130],
    [tex(String.raw`\text{TP + SP: } \class{g}{\dfrac{sbh}{t}}\Big(34 + \dfrac{5as}{h}\Big) = 0.36\text{ GB}`), 2, 110],
    [tex(String.raw`+\ \text{selective recompute: } \boxed{\class{g}{34\,\dfrac{sbh}{t}}} = 0.11\text{ GB}`), 3, 110]],
  z: 23, top: 84, lw: 1100, cues: [],
  nar: [['p', 'Megatron TP는 LayerNorm · dropout 구간 activation을 나누지 않고 rank마다 복제함(식 (2)의 10sbh 항, SP §4.2.2가 지적. Megatron이 적은 한계인 16B 초과와는 다른 지점). 22B~1T 네 모델 모두 A100 80 GB를 넘고, 표준 대응인 full recompute는 실행 시간이 30~40% 늚'],
    ['i', 'LayerNorm · dropout은 sequence 축으로 서로 독립이고 ring all-reduce는 원래 reduce-scatter + all-gather이므로, 그 경계에 두 collective를 두면 <b class="g">통신량이 늘지 않음</b>. selective recompute는 메모리가 크고 원소당 FLOPs가 낮은 5as/h 항만 다시 계산']],
  foot: foot(paper('Reducing Activation Recomputation in Large Transformer Models', 2022, '2205.05198') + '. 식 (1)(2)(4), Table 2. 예시 값: GPT-3 175B 모양 s = 2048, h = 12288, a = 96, b = 1, t = 8(5as/h = 80). ' + tex(String.raw`sbh = 25.2\text{M}`) + ', ' + tex(String.raw`\times 114,\ \times 23,\ \times 114/8,\ \times 34/8`) + '.') });
{
  /* 원리 장: Megatron TP 대 TP + SP, MLP 블록 앞 절반(LN · dropout → 통신 → linear → 통신). activation은 SP 유도 장의 예시 값 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), xs = [24, 228, 422, 616], ws = [180, 170, 180, 170];
  const row = (y, sp) => (sp ? BX(xs[0], y, 180, 'LN · dropout', '', 'g') : B(xs[0], y, 180, 64, SUB, 'var(--soft)', 10) + T(xs[0] + 90, y + 27, 'LN · dropout', { z: 17, b: 800, c: 'amber' }) + T(xs[0] + 90, y + 50, '모든 GPU', { z: 15, b: 600, c: 'mute' })) + dimsvg(xs[0] + 90, y + 92, sp ? ['s/t', 'h'] : ['s', 'h'], 22)
    + (sp ? OPN(xs[1], y, 170, 'fwd all-gather', 'bwd reduce-scatter', true) : OPN(xs[1], y, 170, 'fwd 항등', 'bwd all-reduce'))
    + BX(xs[2], y, 180, 'linear 둘', 'column · row', 0) + dimsvg(xs[2] + 90, y + 92, ['s', 'h/t'], 22)
    + (sp ? OPN(xs[3], y, 170, 'fwd reduce-scatter', 'bwd all-gather', true) : OPN(xs[3], y, 170, 'fwd all-reduce', 'bwd 항등'))
    + [0, 1, 2].map((i) => AR(xs[i] + ws[i] + 2, y + 32, xs[i + 1] - 2, y + 32)).join('');
  const B2 = row(30, false) + lt(220, 'LN · dropout 구간 activation을 rank마다 복제', 'ink', 20) + lt(252, '식 (2)의 10sbh 항이 t로 줄지 않음');
  const A2 = row(30, true) + lt(220, 'LN · dropout을 sequence 축으로 1/t씩', 'g', 20) + lt(252, 'all-gather + reduce-scatter = all-reduce와 같은 통신량');
  principle({ part: 'p3', sub: 'Sequence Parallel: 그림', short: 'SP 그림',
    title: 'Megatron의 all-reduce를 둘로 쪼개면\n**LayerNorm 구간이 ' + tex(String.raw`s/t \times h`) + '로** 남습니다', metric: 'layer당 activation',
    B: { h: 'Megatron TP: LN 구간 복제', fig: B2, v: .58, t: '0.58 GB' }, A: { h: 'TP + SP: LN 구간도 나눔', fig: A2, v: .36, t: '0.36 GB' },
    keep: 'GEMM 분할(column · row)과 블록당 통신량이 같고, LN · dropout 구간의 activation만 바뀝니다',
    foot: foot('예시 값: GPT-3 175B 모양 s = 2048, h = 12288, a = 96, b = 1, t = 8, recompute 없음(SP 유도 장의 식 (2) · (4)). backward는 첫 linear 입력의 s/t 조각만 저장하고 다시 all-gather. 원문 기호 f · f̄ · g · ḡ는 동작 이름으로 씀. 막대는 0에서 시작.') });
}
/* SP 근거 장: 통념을 뒤집은 논문이라 제목에 통념과 반례를 쓴다(원문 §1이 통념을 명시) */
{
  const bars = [['recompute 없음', 19.6, 'var(--mute)', '19.6 ms'], ['full recompute', 27.2, SUB, '27.2 ms (+39%)'], ['selective', 20.9, 'var(--mute)', '20.9 ms (+7%)'], ['selective + SP', 20.3, NEW, '20.3 ms (+4%)']]
    .map((b, i) => hbar(200, 6 + i * 52, 420, 40, b[1], 28, b[2], b[0], b[3])).join('');
  slides.push({ part: 'p3', sub: 'Sequence Parallel: 통념과 근거', short: 'SP 통념',
    title: '통념은 activation이 넘치면 다시 계산하는 것이지만\nSP는 **530B · 1T에서 재계산 overhead를 36% → 2%로** 줄입니다', cues: [],
    foot: foot('Selene, A100 80 GB, NVLink · NVSwitch, mixed precision. Table 4는 22B layer 하나의 forward + backward 시간. 처리량 +29.7% = 49.05/37.83 − 1(Table 5, DP 없음).'),
    body: cardS({ x: 120, y: 352, w: 560, h: 260, d: .2, head: '통념 (원문 §1)' }, inner(30, 80, 500, 19, '"The standard approach to alleviate this memory pressure is to simply not store most of the activations and recompute them"', 'b5') + inner(30, 196, 500, 18, 'full recompute는 실행 시간 30~40% 증가', 'b5 m'))
      + cardS({ x: 700, y: 352, w: 600, h: 260, d: .3, head: '메모리 (Fig. 7)' }, inner(30, 80, 540, 19, 'TP baseline 대비 SP · selective recompute가 각각 절반 가까이, 둘을 합치면 <b class="g">약 5배</b> 감소(20% 아래)', 'b5'))
      + cardS({ x: 120, y: 632, w: 1180, h: 308, d: .4, cls: 'gl', head: '22B layer 하나의 forward + backward 시간 (Table 4)' }, svs(200, 80, 900, 240, .92, bars))
      + NC(1325, 352, 475, 588, [['e', '통제 비교(22B layer, Table 4): full recompute +39%, selective + SP +4%. 530B · 1T에서 overhead 2% 대 36%. end-to-end 530B(280장, t = 8, p = 35)에서 iteration 49.05 → 37.83 s, 처리량 <b class="g">+29.7%</b>, MFU 56.0%'],
        ['l', '통신량이 같아도 reduce-scatter와 all-gather를 이어 실행하면 all-reduce 한 번보다 느림. backward에서 첫 linear 입력을 다시 all-gather해야 함. future work: 메모리 단편화, PP의 불균등 메모리, 첫 stage 메모리 압박']]) });
}

/* ---------- PART 4 TP overlap ---------- */
mapSlide(MAPCFG, 'p4', 4, 'TP overlap 갈래는 GEMM 앞뒤의\n**all-gather · reduce-scatter를 GEMM과** 겹칩니다', 'overlap 지도');
{
  const ser = tl({ lanes: ['계산', '통신'], T: 10, u: 64, rh: 42, lw: 90, segs: [[1, 0, 4, 'all-gather', 'A'], [0, 4, 4, 'GEMM', 'F']] });
  const ag = tl({ lanes: ['계산', '통신'], T: 10, u: 64, rh: 42, lw: 90, segs: [[0, 0, 1.1, 'G0', 'F'], [1, 0, 1, '→1', 'A'], [0, 1.1, 1.1, 'G1', 'F'], [1, 1.1, 1, '→2', 'A'], [0, 2.2, 1.1, 'G2', 'F'], [1, 2.2, 1, '→3', 'A'], [0, 3.3, 1.1, 'G3', 'F']] });
  const rs = tl({ lanes: ['계산', '통신'], T: 10, u: 64, rh: 42, lw: 90, segs: [[0, 0, 1.1, 'G0', 'F'], [0, 1.1, 1.1, 'G1', 'F'], [1, 1.1, 1, 'RS0', 'A'], [0, 2.2, 1.1, 'G2', 'F'], [1, 2.2, 1, 'RS1', 'A'], [0, 3.3, 1.1, 'G3', 'F'], [1, 3.3, 1, 'RS2', 'A'], [1, 4.4, 1, 'RS3', 'A']] });
  slides.push({ part: 'p4', sub: '분해형 overlap: 문제와 통찰', short: '분해형 그림', steps: 2,
    title: 'SP가 GEMM 앞뒤에 만든 통신이 드러나\n**GEMM과 함께 조각내 엇갈려** 겹칩니다', cues: [],
    foot: foot('Wang et al., Overlap Communication with Dependent Computation via Decomposition in Large Deep Learning Models, ASPLOS 2023, DOI 10.1145/3567955.3567959 · TransformerEngine userbuffers · Megatron-LM --tp-comm-overlap. 타임라인은 개념도(TP 4), 길이는 실제 비율이 아님.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'GEMM 하나와 그 통신을 TP 4조각으로' }, inner(40, 80, 1100, 18, '분해 전: all-gather가 끝나야 GEMM 시작', 'b5 m') + svs(30, 112, 760, 100, 1, ser)
        + Hs(1, inner(40, 222, 1100, 18, 'all-gather + GEMM: 받은 조각부터 GEMM, 다음 조각은 그동안 ring으로 받음', 'b5') + svs(30, 254, 760, 100, 1, ag))
        + Hs(2, inner(40, 364, 1100, 18, 'GEMM + reduce-scatter: GEMM 조각마다 reduce-scatter, <b class="g">마지막 조각은 드러남</b>', 'b5') + svs(30, 396, 760, 100, 1, rs)))
      + NC(1325, 352, 475, 588, [['p', 'TP 안 통신이 전체 실행 시간의 큰 몫(Wang 초록, 본문 수치 미확인). Wang 2023은 SP가 아니라 이 TP 통신 비중에서 출발함. Megatron에서는 SP를 켜면 activation all-gather · reduce-scatter가 GEMM 앞뒤에 생기고, TP overlap은 SP를 켜야만 쓸 수 있음'],
        ['i', 'collective를 그것에 의존하는 GEMM과 함께 <b class="g">더 작은 연산 열로 쪼개면</b> 한 조각의 통신을 다른 조각의 계산 뒤에 둘 수 있음. 의존이 없는 통신은 다른 GEMM과 통째로(bulk) 겹침']]) });
}
{
  const R = [['GEMM', 'collective', 'TE 기본 방식'], ['qkv · fc1 forward', 'all-gather', 'ring exchange(단계 = TP 크기)'], ['proj · fc2 forward', 'reduce-scatter', 'pipeline: 4조각, 통신 SM 16개'], ['qkv · fc1 dgrad · wgrad', 'AG · RS', 'bulk(의존 없는 GEMM과 통째로)'], ['proj · fc2 dgrad', 'all-gather', 'ring exchange'], ['proj · fc2 wgrad', '—', 'external']];
  const ns = NS([['e', '<b class="g">통제 비교 없음</b>. Wang 2023 headline: TPU v4 Pod, 10B~1T 모델에서 처리량 1.14~1.38배(baseline 조건은 초록만 읽어 미확인). TE · Megatron 공식 문서에는 TP overlap 성능 수치가 없고, 튜닝 문서는 "num_splits = 4가 대체로 가장 좋다"고만 씀'],
    ['l', 'pipeline reduce-scatter는 조각 하나가 끝까지 드러나고, 조각을 작게 하면 통신이 더 드러나며 크게 하면 GEMM wave 양자화로 느려짐. 통신에 SM을 많이 주면 GEMM이 느려짐. 정적 userbuffer라 step · layer마다 shape가 바뀌는 activation을 지원하지 않음']], [840, 840]);
  slides.push({ part: 'p4', sub: '분해형 overlap: 근거와 한계', short: '분해형 근거',
    title: 'TE는 단일 노드 NVLink에서 SP 통신을 조각내 숨기지만\n**공개된 통제 비교가 없습니다**', cues: [],
    foot: foot('TransformerEngine transformer_engine/pytorch/module/base.py(initialize_ub 기본 설정), Megatron Bridge performance-guide. TP GPU는 한 노드 안 NVLink/NVSwitch로 연결되어야 함.'),
    body: table(120, 352, [420, 300, 560], R, 52, 19, (i, j) => j === 2 && i > 0 && i < 3, .2) + ns.html });
}
{
  const X0 = 260, W = 900, X = (v) => X0 + (v + 130) / 220 * W;
  let s = L(X(0), 0, X(0), 250, 'stroke:var(--ink);stroke-width:2;stroke-dasharray:6 5') + T(X(0), 274, '0% (겹치지 않을 때와 같음)', { z: 15, b: 700, c: 'mute' });
  [-100, -50, 50].forEach((v) => { s += L(X(v), 0, X(v), 250, 'stroke:var(--line);stroke-width:1') + T(X(v), 274, v + '%', { z: 15, b: 600, c: 'mute' }); });
  [['A100 PCIe', -125, 36, -67], ['A100 NVLink', -99, 74, -61], ['H800 NVLink', -40, 80, 20]].forEach((c, i) => { const y = 20 + i * 76;
    s += T(X0 - 20, y + 30, c[0], { a: 'end', z: 18, b: 800 }) + '<rect x="' + X(c[1]).toFixed(1) + '" y="' + y + '" width="' + (X(c[2]) - X(c[1])).toFixed(1) + '" height="44" rx="6" style="fill:var(--mute);fill-opacity:.35"/>'
      + dot(X(c[3]), y + 22, c[3] < 0 ? SUB : NEW, 10) + T(X(c[3]), y - 6, '평균 ' + c[3] + '%', { z: 16, b: 800, c: c[3] < 0 ? 'amber' : 'g' }) + T(X(c[2]) + 10, y + 29, c[1] + '% ~ ' + c[2] + '%', { a: 'start', z: 15, b: 700, c: 'mute' }); });
  slides.push({ part: 'p4', sub: 'Flux: 문제와 통찰', short: 'Flux 문제',
    title: 'TPU에서 된 분해가 GPU에서는 효율 음수라\n**통신을 GEMM 커널 안 tile로** 융합합니다', cues: [],
    foot: foot(paper('FLUX: Fast Software-based Communication Overlap On GPUs Through Kernel Fusion', 2024, '2406.06858') + ' v5. 효율 ' + tex(String.raw`E = 1 - \mathrm{ECT}_{\text{overlap}}/\mathrm{ECT}_{\text{non-overlap}}`) + '(ECT: 전체 시간 − 분할 안 한 GEMM 시간). 범위는 §5.1(TP 8, m = 1024~8192), 평균은 §6.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'TransformerEngine의 overlap 효율 (Flux 측정)' }, svs(20, 110, 1300, 300, .86, s) + inner(40, 420, 1100, 19, '음수 = 겹치려다 겹치지 않을 때보다 느려짐. 원문은 "These methods might work greatly on TPUs, but not on GPUs"라고 씀', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', '출발점은 CoCoNet · Wang 2023 · TE의 chunk 분해. GPU에서는 stream으로 실행 시점을 통제할 수 없고, 큰 GEMM을 작은 GEMM 여러 개로 쪼개면 SM이 놀며 TP가 클수록 심해짐. TE 평균 효율 −67%(A100 PCIe), −61%(A100 NVLink), 20%(H800)'],
        ['i', '통신을 <b class="g">GEMM tile 단위까지 잘게</b> 쪼개 GEMM 커널 하나에 융합하면, warp 전환이 통신 대기를 숨겨 GEMM 효율을 잃지 않음']]) });
}
{
  const tile = (sig) => grid({ nr: 4, nc: 4, cw: 74, ch: 52, rl: ['rank 0 행', 'rank 1 행', 'rank 2 행', 'rank 3 행'], f: (i, j) => sig ? (i < 2 ? { c: NEW, o: .55, t: '계산' } : { c: 'var(--soft)', t: '대기' }) : { c: BLUE, o: .35, t: '→ ' + i } });
  const agS = '<g transform="translate(120,40)">' + tile(true) + '</g>' + T(268, 300, 'tile마다 자기 행 데이터의 도착 신호만 기다림', { z: 15, b: 700, c: 'g' })
    + B(470, 40, 200, 110, SUB, 'var(--soft)', 10) + T(570, 86, 'copy engine 전송', { z: 15, b: 800, c: 'amber' }) + T(570, 110, '커널 밖, 다른 stream', { z: 14, b: 600, c: 'mute' }) + AR(468, 95, 432, 95, SUB, 2.5);
  const rsS = '<g transform="translate(120,40)">' + tile(false) + '</g>' + [0, 1, 2, 3].map((r) => B(500, 40 + r * 56, 160, 46, BLUE, 'var(--bs)', 8) + T(580, 69 + r * 56, 'rank ' + r + ' 출력', { z: 15, b: 800, c: 'blue' }) + AR(430, 66 + r * 56, 496, 63 + r * 56, BLUE, 2)).join('')
    + T(380, 300, 'epilogue가 tile 결과를 해당 rank 버퍼에 바로 씀', { z: 15, b: 700, c: 'blue' });
  slides.push({ part: 'p4', sub: 'Flux: tile 융합 그림', short: 'Flux 그림',
    title: 'all-gather는 tile별 도착 신호만 기다리고\n**reduce-scatter는 epilogue에서 바로** 씁니다', cues: [],
    foot: foot('그림은 개념도(출력 tile 4 × 4, rank 4개). reduce-scatter epilogue 쓰기는 Ampere 방식이고 Hopper는 warp specialization으로 원격 데이터를 끌어와 합침(원문 §4.2).'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, cls: 'gl', head: 'all-gather + GEMM: prologue에 대기만 융합' }, svs(20, 100, 700, 330, 1.1, agS) + inner(40, 480, 760, 18, '통신 tile 크기는 GEMM tile과 따로 autotune', 'b5 m'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .3, head: 'GEMM + reduce-scatter (Ampere): epilogue 쓰기' }, svs(20, 100, 700, 330, 1.1, rsS) + inner(40, 480, 760, 18, '조각 GEMM 여러 개가 아니라 큰 GEMM 커널 하나가 그대로 돎', 'b5 m')) });
}
{
  const R = [['A100 PCIe', 1.20, 3.25, 1.24], ['A100 NVLink', 1.01, 1.33, 1.05], ['H800 NVLink', 1.10, 1.51, 1.10]];
  const X0 = 200, W = 760, X = (v) => X0 + (v - 1) / 2.5 * W;
  let s = '';
  [1, 1.5, 2, 2.5, 3, 3.5].forEach((v) => { s += L(X(v), 20, X(v), 250, 'stroke:var(--line);stroke-width:1') + T(X(v), 274, v + '배', { z: 15, b: 600, c: 'mute' }); });
  R.forEach((r, i) => { const y = 40 + i * 70; s += T(X0 - 20, y + 28, r[0], { a: 'end', z: 18, b: 800 }) + '<rect x="' + X(r[1]).toFixed(1) + '" y="' + y + '" width="' + (X(r[2]) - X(r[1])).toFixed(1) + '" height="40" rx="6" style="fill:' + BLUE + ';fill-opacity:.35"/>'
    + T(X(r[2]) + 10, y + 26, r[1].toFixed(2) + '~' + r[2].toFixed(2), { a: 'start', z: 15, b: 700, c: 'blue' }) + dot(X(r[3]), y + 20, NEW, 10) + T(X(r[3]), y - 6, r[3].toFixed(2), { z: 15, b: 800, c: 'g' }); });
  const ns = NS([['e', '통제 비교: 같은 GEMM과 효율 정의로 TE 1.4.0 최적 설정과 비교. GPT-3 175B GEMM shape, TP = 8, m = 1024~8192에서 TE 대비 A100 PCIe 1.20~3.25배, A100 NVLink 1.01~1.33배, H800 NVLink 1.10~1.51배. 학습 end-to-end는 128장(DP 2 · PP 8 · TP 8)에서 Megatron-LM 대비 A100 PCIe 최대 <b class="g">1.24배</b>, A100 NVLink 1.05배, H800 NVLink 1.10배'],
    ['l', 'm이 아주 작으면 warp가 적어 지연 숨기기가 덜 효율적이라 겹치지 않을 때보다 느린 경우가 있음. 통신 비중이 낮은 학습(A100 NVLink 8~11%)에서는 평균 효율 63%로도 1.04~1.05배. Hopper persistent GEMM epilogue에 통신을 넣으면 pipeline bubble이 생김']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'Flux: 근거와 한계', short: 'Flux 근거',
    title: '연산 단위로는 TE보다 최대 3.25배지만\n**통신 비중이 낮은 학습에서는 1.05배**에 그칩니다', cues: [],
    foot: foot('Flux §5.1 · 5.2 · 6, ' + ref('bytedance/flux docs/design.md', 'https://github.com/bytedance/flux/blob/main/docs/design.md') + '.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: '막대: 연산 단위 범위(TE 대비), 점: 학습 end-to-end(Megatron-LM 대비)' }, svs(300, 70, 1100, 290, Math.min(1, (ch - 84) / 290), s)) + ns.html });
}
{
  const G2 = [['분해형', [['PyTorch Async TP (2024)', '"계산과 통신은 독립 자원"이라는 통념과 달리 NCCL send/recv가 SM을 써 겹친 matmul과 경합 / copy engine(SymmetricMemory)으로 SM 없이 다음 조각을 미리 받음'], ['Domino (2024)', 'GPT-3-13B · DGX-H100에서 TP 통신이 iteration의 17~43% / batch와 weight를 잘라 all-reduce를 다른 조각 연산 뒤로(SP 없는 TP)']]],
    ['융합형 · 신호형', [['T3 (2024)', 'TP 통신이 실행 시간의 약 45%(선행 연구 인용) / 하드웨어 tracker가 producer store를 보고 통신 시작'], ['TileLink (2025)', '분해는 성능이 낮고 융합 커널은 작성이 어렵고 오류가 잦음 / tile 중심 primitive로 컴파일러가 생성'], ['FlashOverlap (2025)', '분해형은 주소 연속성 때문에 한 차원으로만 쪼갬 / GEMM wave group 완료 신호로 NCCL 호출']]]];
  slides.push({ part: 'p4', sub: 'TP overlap의 선택 논문', short: 'TP overlap 선택',
    title: 'TP overlap 후속은 copy engine · 신호 · 컴파일러로\n**SM 경합과 커널 작성 비용을** 줄입니다', cues: [],
    foot: foot('각 줄: 논문(연도) 막힌 지점 / 핵심 통찰. Async TP는 ' + ref('PyTorch 포럼 글', 'https://discuss.pytorch.org/t/distributed-w-torchtitan-introducing-async-tensor-parallelism-in-pytorch/209487') + '(2024), Domino · T3 · TileLink · FlashOverlap 순으로 arXiv:2409.15241, arXiv:2401.16677, arXiv:2503.20313, arXiv:2504.19519.'),
    body: G2.map((g, i) => cardS({ x: 120 + i * 850, y: 352, w: 830, h: 588, d: .2 + i * .1, cls: i ? 'gl' : '', head: g[0] },
      g[1].map((q, k) => { const y = 80 + k * (g[1].length === 3 ? 165 : 240); return (k ? '<div class="abs" style="left:30px;right:30px;top:' + (y - 14) + 'px;border-top:1.5px solid var(--line)"></div>' : '') + inner(30, y, 770, 19, q[0], 'b8') + inner(30, y + 34, 770, 19, q[1], 'b5'); }).join(''))).join('') });
}

/* ---------- PART 5 GTP ---------- */
mapSlide(MAPCFG, 'p5', 5, 'GTP는 DP의 **parameter all-gather를\nGEMM 입력 전처리**로 TP와 합칩니다', 'GTP 지도');
drv({ part: 'p5', sub: 'Generalized TP: 유도', short: 'GTP 유도', steps: 3,
  title: 'TP는 NVLink에, FSDP는 block 단위 all-gather에 묶여\n**X · W 중 무엇을 되살릴지의 선택으로** 접습니다',
  head: 'linear layer Y = XW를 n = t · c개 GPU에 나누는 방식은 몇 가지인가?',
  rows: [[tex(String.raw`Y = XW,\quad X\text{: token 축 } c\text{조각},\ \ W\text{: hidden 축 } t\text{조각},\quad n = t\cdot c`), 0, 110],
    [tex(String.raw`X\text{를 } t\text{-group에서 all-gather로 되살림} \Rightarrow \class{g}{\text{SP}}`), 1, 100],
    [tex(String.raw`W\text{를 } r\text{개 rank에서 되살림 } (t=1)\text{: } r = c \Rightarrow \text{FSDP},\ \ r = 1 \Rightarrow \text{DP},\ \ 1<r<c \Rightarrow \text{HSDP}`), 2, 110],
    [tex(String.raw`\text{GTP: 둘을 함께, W all-gather를 } \boxed{\class{g}{\text{GEMM마다}}}\ \text{발행}`), 3, 110]],
  z: 21, top: 88, lw: 1100, cues: [],
  nar: [['p', 'DP는 GPU를 늘려도 파라미터 메모리가 줄지 않고, TP는 NVLink 도메인 안에서만 빨라 degree에 상한이 있음(GTP §1). FSDP 구현은 파라미터 all-gather를 block 앞 단계로 다뤄, unit이 block이면 첫 GEMM이 block 전체 all-gather를 기다리고 block 파라미터가 한꺼번에 메모리에 올라옴. DSV4-Pro proxy 256 GPU에서 Megatron-FSDP는 backward all-gather 시간의 80%가 드러남(GTP 20%)'],
    ['i', 'DP · TP · SP · CP · FSDP는 X와 W를 어느 축으로 나누고 어느 쪽을 all-gather로 되살리는지의 선택이므로, 파라미터 all-gather는 SP의 activation all-gather와 같은 <b class="g">GEMM 한 입력의 전처리</b>로 GEMM마다 낼 수 있음']],
  foot: foot(paper('Generalized Tensor Parallelism: Powering Trillion-Parameter LLM Training at 10+ EFLOP/s', 2026, '2611.32057') + ' v2(NVIDIA). 다섯 방식이 특수 경우라는 주장은 linear layer에 한정(§2.1, Table 1).') });
{
  const fs = tl({ lanes: ['all-gather', 'GEMM'], T: 11, u: 64, rh: 42, lw: 130, segs: [[0, 0, 1, 'W_qkv', 'P'], [0, 1, 1, 'W_o', 'P'], [0, 2, 1, 'W_fc1', 'P'], [0, 3, 1, 'W_fc2', 'P'], [1, 4, 1.5, 'qkv', 'F'], [1, 5.5, 1, 'o', 'F'], [1, 6.5, 2, 'fc1', 'F'], [1, 8.5, 2, 'fc2', 'F']], end: 10.5 });
  const gt = tl({ lanes: ['all-gather', 'GEMM'], T: 11, u: 64, rh: 42, lw: 130, segs: [[0, 0, 1, 'W_qkv', 'P'], [1, 1, 1.5, 'qkv', 'F'], [0, 1, 1, 'W_o', 'P'], [1, 2.5, 1, 'o', 'F'], [0, 2, 1, 'W_fc1', 'P'], [1, 3.5, 2, 'fc1', 'F'], [0, 3, 1, 'W_fc2', 'P'], [1, 5.5, 2, 'fc2', 'F']], end: 7.5 });
  slides.push({ part: 'p5', sub: 'Generalized TP: 그림', short: 'GTP 그림', steps: 1,
    title: 'block 전체를 기다리던 첫 GEMM이\n**자기 weight만 기다리고 바로** 시작합니다', cues: [],
    foot: foot('타임라인은 개념도(block 하나의 GEMM 4개), 길이는 실제 비율이 아님. C1: 다음 weight(MoE는 GFC1 · GFC2 별도 체인으로 다음 block의 expert)를 미리 all-gather, C2: GEMM마다 자기 all-gather event만 기다림, C3: grouped GEMM 하나의 expert weight를 한 collective로 묶음.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: 'block 하나의 weight all-gather와 GEMM' }, inner(40, 80, 1020, 18, 'FSDP(block 단위): weight 넷을 다 모은 뒤 첫 GEMM', 'b5 m') + svs(40, 110, 860, 100, 1.5, fs)
        + Hs(1, inner(40, 296, 1500, 18, 'GTP(GEMM 단위): <b class="g">다음 weight를 미리 받고(C1), 각 GEMM은 자기 event만 기다림(C2)</b>', 'b5') + svs(40, 330, 860, 100, 1.5, gt) + inner(40, 496, 1500, 18, '한 번에 메모리에 올라오는 weight도 block 전체에서 GEMM 한두 개 분량으로 줄어듦', 'b5 m'))) });
}
{
  const ab = hbar(230, 10, 560, 42, 100, 100, NEW, 'GTP 전체', '100') + hbar(230, 62, 560, 42, 91.7, 100, 'var(--mute)', 'C3 제거', '91.7 (−8.3%)') + hbar(230, 114, 560, 42, 87.8, 100, 'var(--mute)', 'C1 제거', '87.8 (−12.2%)')
    + hbar(230, 166, 560, 42, 84.3, 100, 'var(--mute)', 'C2 제거', '84.3 (−15.7%)') + hbar(230, 218, 560, 42, 80.2, 100, SUB, '셋 모두 제거', '80.2 (−19.8%)');
  const ns = NS([['e', '통제 비교(ablation, DSV4-Pro proxy, 256 GPU): C1 · C2 · C3를 하나씩 빼면 처리량 −12.2%, −15.7%, −8.3%, 셋 모두 빼면 <b class="g">−19.8%</b>. Megatron-FSDP 대비 256장 1.05~1.25배, 1,024장 1.05~1.55배(GTP만 expert를 EP 밖으로도 나눠 완전한 동일 조건 아님), FSDP2 대비 1.04배(DSV3 proxy, 256장). headline: 2T MoE(active 130B), GB300 12,288장, 8K seq에서 13.03 model EFLOP/s(GPU당 1,060 TFLOP/s)'],
    ['l', '원문에 limitation 절은 없고 본문 측정에서 모음. 3D(PP4 · VPP4)보다 메모리를 29~48% 더 씀(GTP MBS 2 대 3D MBS 1). global batch가 커지면 3D 대비 우위가 26%에서 16%로 줄고, batch가 크거나 all-gather를 숨기지 못하면 PP를 더하는 편이 낫다고 씀. PP는 틀 밖(직교), EP는 조합 대상']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'Generalized TP: 근거와 한계', short: 'GTP 근거',
    title: '스케줄 셋을 하나씩 빼면 8~16% 느려지고\n**PP는 이 틀 밖에** 남습니다', cues: [],
    foot: foot('막대: 상대 처리량(GTP 전체 = 100, 원문 Fig. 20(a)). 조건 GTP64 · EGTP4 · EP64 · MBS 2 · GBS 512. 구현은 Megatron-Core에 오픈소스.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'ablation: 스케줄 요소를 뺐을 때의 처리량' }, svs(320, 70, 1000, 270, Math.min(1, (ch - 84) / 270), ab)) + ns.html });
}

/* ---------- PART 6 정리 ---------- */
{
  const R = [['방법', '나누는 것', '더 치르는 통신', 'rank당 상태 (7.5B · 64 rank)', '같은 갈래 (선택)'],
    ['PyTorch DDP (2019 · 20)', 'batch', '— (gradient all-reduce 2Ψ)', '120 GB', '—'],
    ['ZeRO stage 1 · 2 (2019)', '+ optimizer 상태 · gradient', '같음 2Ψ', '31.4 · 16.6 GB', 'ZeRO-Offload · ZeRO-Infinity'],
    ['ZeRO stage 3 (분석)', '+ 파라미터', 'parameter all-gather, 3Ψ', '1.9 GB', 'MiCS · ZeRO++'],
    ['PyTorch FSDP (2023)', 'unit 평탄 버퍼', 'unit마다 all-gather · reduce-scatter', '분할 + 가장 큰 unit', '—'],
    ['FSDP2 (2024)', 'parameter별 dim-0', '같음 + 전후 복사', '약 7% 감소(Llama-7B)', 'SimpleFSDP · FT-HSDP · veScale-FSDP']];
  slides.push({ part: 'p6', sub: '요약표 ① DP', title: 'DP 갈래는 복제하던 상태를 하나씩 나누며\n**메모리를 파라미터 all-gather와** 바꿨습니다', short: '요약표 DP', cues: [],
    foot: foot('Ψ: 파라미터 수. 메모리 값은 ZeRO 원문 예시, FSDP2 값은 PR #165 조건(H100 8장, selective AC).'),
    body: table(120, 352, [310, 290, 370, 280, 430], R, 84, 19, (i, j) => j === 3 && i > 0, .2) });
}
{
  const R = [['방법', '나누는 것', 'layer당 통신', '바뀐 것', '같은 갈래 (선택)'],
    ['Megatron-LM (2019)', 'weight: column · row 짝', 'all-reduce fwd 2 · bwd 2', 'LayerNorm · dropout은 복제', '—'],
    ['Sequence Parallel (2022)', '+ LN · dropout activation을 sequence로', 'all-reduce → RS + AG (양 같음)', 'activation 1/t', '—'],
    ['분해형 overlap (2023)', '통신 + GEMM을 조각으로', '같음', '조각 통신을 GEMM 뒤로', 'PyTorch Async TP · Domino'],
    ['Flux (2024)', '통신을 GEMM tile 안으로', '같음', 'GEMM 커널 하나 유지', 'T3 · TileLink · FlashOverlap'],
    ['Generalized TP (2026)', 'X(token) · W(hidden) 둘 다', 'W all-gather를 GEMM마다', 'DP · TP · SP · CP · FSDP를 한 틀로', '—']];
  slides.push({ part: 'p6', sub: '요약표 ② TP', title: 'TP 갈래는 행렬을 나눈 뒤\n**드러난 통신을 GEMM 안으로** 숨겨 왔습니다', short: '요약표 TP', cues: [],
    body: table(120, 352, [330, 400, 330, 330, 290], R, 84, 19, (i, j) => j === 3 && i > 0, .2) });
}
{
  const R = [['방법', 'rank당 상태 메모리', 'activation', 'step당 rank 송신', '통신이 도는 곳'],
    ['DDP', '16Ψ', '전체(batch만 1/N)', 'gradient 2Ψ', 'DP 전체'],
    ['ZeRO-3 · FSDP', '16Ψ/N + unit', '전체', '3Ψ (1.5배)', 'DP 전체'],
    ['HSDP · MiCS', '16Ψ/그룹 크기', '전체', '그룹 안 + 그룹 사이', '그룹 안 빠른 링크'],
    ['Megatron TP', '16Ψ/t', '10sbh는 복제', 'layer당 all-reduce 4회', 'NVLink 노드 안'],
    ['TP + SP', '16Ψ/t', '전부 1/t', '같은 양, RS + AG', 'NVLink 노드 안'],
    ['GTP', 'W를 r개에 분할', 'X를 c개에 분할', 'W all-gather를 GEMM마다', 't는 NVLink 안, c는 밖까지']];
  slides.push({ part: 'p6', sub: '비용 격자', title: '메모리를 나눌수록 all-gather가 늘고\n**어느 링크에서 도느냐가** 규모를 정합니다', short: '비용', cues: [],
    foot: foot('Ψ: 파라미터 수, N: DP rank 수, t: TP 크기. 근사 값이며 activation 식은 SP 원문 Table 2. GTP의 링크 배치는 원문 §5.4.1 설정(dense weight를 NVLink 도메인 64장에서 분할).'),
    body: table(120, 352, [300, 330, 300, 380, 370], R, 72, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['자리', '쓰는 방법', '근거'],
    ['PyTorch', 'FSDP2 fully_shard(FSDP1 사용자에게 이관 권고)', ref('PyTorch fully_shard 문서', 'https://docs.pytorch.org/docs/main/distributed.fsdp.fully_shard.html')],
    ['torchtitan', 'FSDP2 fully_shard, Async TP는 AsyncTensorParallelTransform(SP 필수)', 'torchtitan 코드'],
    ['Megatron-Core', 'sequence_parallel, tp_comm_overlap(SP 필수), distributed optimizer(ZeRO 논문 방식으로 optimizer 상태 분할), Megatron-FSDP, GTP', 'Megatron-LM 코드 · 문서, GTP 논문'],
    ['DeepSpeed', 'ZeRO stage 1 · 2 · 3, ZeRO++', 'DeepSpeed 문서'],
    ['Flux', 'bytedance/flux 오픈소스(원문 · README에 production 사용 문구 없음)', 'GitHub 저장소']];
  slides.push({ part: 'p6', sub: '2026 채택 현황', title: '2026년 프레임워크는 FSDP2 · SP · TP overlap을\n**기본 선택지로** 두고 GTP를 더했습니다', short: '2026 채택', cues: [],
    body: table(120, 352, [240, 1060, 340], R, 98, 19, (i, j) => j === 1 && i === 3, .2) });
}
{
  const C = [['PP', 'GTP는 PP를 틀 밖(직교)에 두고, global batch가 크거나 all-gather를 숨기지 못하면 PP를 더하라고 씀', 'Parallelism B'],
    ['EP', 'MoE expert 분할은 GTP와 조합되는 축으로 남음', 'Parallelism B'],
    ['CP · 통합 · 자동화', '긴 sequence의 attention 분할과 여러 축을 한 번에 정하는 일', 'Parallelism C'],
    ['overlap의 남은 문제', '통신이 SM을 나눠 쓰는 경합, 작은 m에서 지연 숨기기 실패', '이 deck의 선택 논문 갈래']];
  slides.push({ part: 'p6', sub: '한계와 다음 계보', title: 'linear layer 밖의 PP · EP · CP가\n**다음 두 deck의 숙제로** 남습니다', short: '한계',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 380, d: .2 + i * .1, cls: i < 2 ? 'gl' : '', head: c[0] },
      inner(30, 84, 345, 20, c[1], 'b5') + '<div class="abs" style="left:30px;right:30px;top:260px;border-top:1.5px solid var(--line)"></div>' + inner(30, 284, 345, 20, '→ ' + c[2], 'b7 ' + (i < 3 ? 'g' : 'm')))).join('') });
}
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [], body: el({ cls: 'end-t' }, '끝') });
window.DECK = { parts: PARTS, slides };
