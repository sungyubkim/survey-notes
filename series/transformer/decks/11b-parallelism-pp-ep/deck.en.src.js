/* Parallelism B: Pipeline / Expert deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 통일 표기(KD, blk, hole, hlb, gpu, coll, mbar, cap, tl, legend)와 drv · ML · KT · NC · NS · 파란색 변수는 Parallelism A deck(../11a-parallelism-dp-tp/deck.src.js)에서 그대로 가져왔다.
 * B deck이 더한 것은 타임라인의 W(weight gradient 계산) 색 하나다. W는 gradient를 만드는 계산이라 gradient 상태 색(호박색)을 쓰고, 초록은 "달라진 칸" 표시와 겹쳐 쓰지 않는다.
 * 통신 막대는 stage 사이 P2P와 all-to-all 모두 activation(A)을 옮기므로 A 색이다. 계보도의 갈래 색: PP 검정, EP 파랑, 두 갈래가 만나는 DualPipe 초록. */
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
/* 타임라인 막대 색: 계산 F 검정, B 회색, W 호박색(B deck 추가), 통신은 옮기는 상태의 색(P 파라미터, G gradient, A activation) */
const TC = { F: 'var(--ink)', B: 'var(--mute)', W: SUB, P: BLUE, G: SUB, A: 'var(--dim)' };
const tl = (o) => gantt(Object.assign({}, o, { segs: o.segs.map((q) => [q[0], q[1], q[2], q[3], TC[q[4]] || q[4], q[5]]) }));
/* 범례 한 줄: [상태, 이름] */
const legend = (x, y, items, gap) => items.map((it, i) => blk(x + i * (gap || 230), y, 34, 24, it[0]) + T(x + i * (gap || 230) + 44, y + 19, it[1], { a: 'start', z: 17, b: 700 })).join('');
const LG4 = [['P', 'parameters'], ['G', 'gradient'], ['O', 'optimizer state'], ['A', 'activation']];

/* ---------- pipeline schedule 계산 ---------- */
/* 장치마다 정한 op 순서([종류, micro-batch, chunk])를 의존이 풀리는 대로 놓는다. F는 앞 virtual stage의 F, B는 같은 stage의 F와 뒤 stage의 B, W는 같은 stage의 B를 기다린다.
 * 통신 시간은 0으로 둔다. 결과 막대 [장치, 시작, 길이, micro-batch 번호(둘째 chunk는 ′), 종류] */
const R = (n) => Array.from({ length: n }, (_, i) => i);
const pipe = (p, orders, dur, vsOf, nv) => { const fin = {}, free = R(p).map(() => 0), ptr = R(p).map(() => 0), segs = []; let go = true;
  while (go) { go = false; for (let d = 0; d < p; d++) while (ptr[d] < orders[d].length) { const q = orders[d][ptr[d]], t = q[0], i = q[1], c = q[2] || 0, vs = vsOf ? vsOf(d, c) : d, need = [];
    if (t === 'F' && vs > 0) need.push('F' + (vs - 1) + ':' + i);
    if (t === 'B') { need.push('F' + vs + ':' + i); if (vs < (nv || p) - 1) need.push('B' + (vs + 1) + ':' + i); }
    if (need.some((k) => fin[k] == null)) break;
    const st = Math.max.apply(null, [free[d]].concat(need.map((k) => fin[k])));
    fin[t + vs + ':' + i] = free[d] = st + dur[t]; segs.push([d, st, dur[t], String(i + 1) + (c ? '′' : ''), t]); ptr[d]++; go = true; } }
  return { segs, T: Math.max.apply(null, free) }; };
const oGP = (p, m) => R(p).map(() => R(m).map((i) => ['F', i]).concat(R(m).map((i) => ['B', m - 1 - i])));
const o1F = (p, m) => R(p).map((s) => { const w = Math.min(m, p - 1 - s), a = R(w).map((i) => ['F', i]); let f = w, b = 0; while (b < m) { if (f < m) a.push(['F', f++]); a.push(['B', b++]); } return a; });
/* Megatron interleaved 순서: micro-batch p개씩 chunk를 바꿔 가며 forward, backward는 마지막 chunk부터 */
const oIL = (p, m, v) => R(p).map((s) => { const n = m * v, fw = (k) => { const g = Math.floor(k / p); return ['F', Math.floor(g / v) * p + k % p, g % v]; }, bw = (k) => { const g = Math.floor(k / p); return ['B', Math.floor(g / v) * p + k % p, v - 1 - g % v]; };
  const w = Math.min(n, (p - s - 1) * 2 + (v - 1) * p), a = R(w).map(fw); let f = w, b = 0; while (b < n) { if (f < n) a.push(fw(f++)); a.push(bw(b++)); } return a; });
/* Zero Bubble: 장치가 비면 준비된 일 중 B > F(보관 activation이 lim(s) 미만일 때) > W 순으로 고른다. T_F = T_B = T_W = 1 */
const zbS = (p, m, lim) => { const fF = {}, fB = {}, S = R(p).map(() => ({ t: 0, f: 0, b: 0, w: 0 })), segs = [], pr = { B: 0, F: 1, W: 2 };
  for (;;) { let best = null;
    S.forEach((x, s) => { const c = [];
      if (x.b < m) { const dF = fF[s + ':' + x.b], dB = s === p - 1 ? dF : fB[(s + 1) + ':' + x.b]; if (dF != null && dB != null) c.push(['B', x.b, Math.max(x.t, dF, dB)]); }
      if (x.f < m && x.f - x.b < lim(s)) { const d = s ? fF[(s - 1) + ':' + x.f] : 0; if (d != null) c.push(['F', x.f, Math.max(x.t, d)]); }
      if (x.w < x.b) c.push(['W', x.w, x.t]);
      c.sort((a, b) => a[2] - b[2] || pr[a[0]] - pr[b[0]]);
      if (c.length && (!best || c[0][2] < best[2])) best = c[0].concat([s]); });
    if (!best) break;
    const x = S[best[3]], e = best[2] + 1; segs.push([best[3], best[2], 1, String(best[1] + 1), best[0]]); x.t = e;
    if (best[0] === 'F') { fF[best[3] + ':' + best[1]] = e; x.f++; } else if (best[0] === 'B') { fB[best[3] + ':' + best[1]] = e; x.b++; } else x.w++; }
  return segs; };
const GL = (p) => R(p).map((s) => 'GPU ' + s);
/* 통신 막대: activation을 옮기므로 A 색 점선(KD의 activation 표기와 같음) */
const cm = (lane, st, len, t) => [lane, st, len, t, 'A', 1];

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'PP schedule' },
  { id: 'p3', tag: 'PART 3', name: 'DualPipe' },
  { id: 'p4', tag: 'PART 4', name: 'EP comm.' },
  { id: 'p5', tag: 'PART 5', name: 'EP overlap' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 위: pipeline 한 iteration(stage 분할 → micro-batch → F · B 순서 → backward → flush), 아래: 각 stage 안의 MoE 층(EP). 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  split: [20, 160, 170, 40, 'stage split', [2]], mb: [220, 160, 150, 40, 'micro-batch', [2]], fb: [400, 160, 150, 40, 'F · B order', [2, 3, 5]], bwd: [580, 160, 150, 40, 'backward', [2]], step: [760, 160, 170, 40, 'flush · step'],
  chunk: [400, 232, 150, 40, 'v chunks', [2, 3], 1, 'some schedules only'],
  router: [20, 430, 120, 40, 'router'], node: [170, 430, 130, 40, 'node limit', [4], 1], disp: [330, 430, 190, 40, 'dispatch A2A', [3, 4, 5], 0, 'all-to-all across GPUs'], exps: [550, 430, 160, 40, 'expert GEMM', [4, 5], 0, 'experts split over GPUs'],
  comb: [740, 430, 190, 40, 'combine A2A', [3, 4, 5]] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 PP schedule', 'micro-batches, F · B order, B · W split'], [3, 'PART 3 DualPipe', 'hide all-to-all in two-way chunk pairs'], [4, 'PART 4 EP comm', 'expert all-to-all, at most 4 nodes'], [5, 'PART 5 EP overlap', 'overlap all-to-all with F · B or GEMM']],
  2: [['GPipe', ['split', 'mb'], 'layers to stages, m micro-batches'], ['1F1B', ['fb'], 'alternate F and B, at most p in flight'], ['Interleaved 1F1B', ['fb', 'chunk'], 'v non-contiguous chunks, bubble 1/v'], ['Zero Bubble', ['bwd'], 'split backward into B · W, W fills gaps']],
  3: [['DualPipe', ['fb', 'chunk', 'disp', 'comb'], 'feed both ends, hide comm in F · B pairs']],
  4: [['GShard', ['exps', 'disp', 'comb'], 'experts over devices, all-to-all'], ['DeepSeek-V3 EP comm', ['node', 'disp'], '≤ 4 nodes per token, IB then NVLink']],
  5: [['Megatron-Core overlap', ['fb', 'disp', 'comb'], 'merge neighbor micro-batches’ F and B'], ['Comet', ['disp', 'exps', 'comb'], 'split shared tensors, one-kernel overlap'], ['MegaMoE', ['exps', 'disp', 'comb'], 'experts in waves through one kernel']] };
/* 고정 선: 위 상자는 pipeline 한 iteration, 아래 상자는 stage 하나 안의 MoE 층 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(0, 96, 1250, 220, 'var(--line)', 'var(--soft)', 16) + T(16, 122, 'one pipeline iteration: one GPU per stage', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [[190, 219], [370, 399], [550, 579], [730, 759]].map(([a, b]) => ar(a, 180, b, 180)).join('') + dl(475, 200, 475, 232)
    + B(0, 360, 1250, 200, 'var(--mute)', 'none', 14, true) + T(16, 386, 'inside one MoE layer: experts split over GPUs (EP)', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [[140, 169], [300, 329], [520, 549], [710, 739]].map(([a, b]) => ar(a, 450, b, 450)).join('') + ar(930, 450, 960, 450) + T(972, 457, 'y', { a: 'start', z: 19, b: 800 })
    + dl(1000, 316, 1000, 360) + T(1012, 345, 'MoE layer inside each stage', { a: 'start', z: 15, b: 700, c: 'mute' }); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1290, ny: 330, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s papers, number = PART that changed it. Dashed cells exist only in some methods. A2A = all-to-all.', 'Green border = cell changed by this PART’s papers, number = paper on the right, faded text = cell changed in another PART. Dashed cells only in some methods. A2A = all-to-all.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Parallelism B: Pipeline / Expert', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Parallelism B<br>Pipeline / Expert')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From GPipe<br>to DeepSeek-V4 MegaMoE') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['PP branch', 'GPipe → 1F1B → Interleaved 1F1B → Zero Bubble', 'Splits layers into stages and shrinks idle time (bubble) with micro-batches, then splits backward into B · W and fills the remaining bubble with W', ''],
    ['Where the branches meet', 'DualPipe (DeepSeek-V3)', 'Uses Zero Bubble’s B · W split as a part to fit the PP schedule and the EP all-to-all overlap into one schedule', 'gl'],
    ['EP branch', 'GShard → DeepSeek-V3 EP comm. → Megatron-Core overlap · Comet → MegaMoE', 'Once experts are split across devices, limits the token all-to-all by node count, then hides it behind compute with 1F1B · fused kernels · wave pipelines', ''],
    ['Remaining walls', 'Long context · multi-axis composition · compute efficiency', 'CP and composing several axes go to Parallelism C; small expert GEMMs · host overhead · power remain as walls exposed once communication is hidden', '']];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'PP hides stage idle time, EP hides token all-to-all:\n**both moved it behind compute**', short: 'Conclusion', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + (i % 2) * 850, y: 352 + Math.floor(i / 2) * 304, w: 830, h: 284, d: .2 + i * .1, cls: k[3], head: k[0] }, inner(34, 78, 760, 22, k[1], 'b8 ' + (i === 1 ? 'g' : '')) + inner(34, 150, 760, 19, k[2], 'b5'))).join('') });
}
/* 동기 ①: A deck이 넘긴 한계 */
{
  const node = (x, nm, tp) => B(x, 0, 540, 150, 'var(--soft2)', 'var(--card)', 12) + T(x + 270, 30, nm, { z: 17, b: 800 })
    + R(8).map((j) => B(x + 16 + j * 64, 50, 58, 52, tp ? BLUE : 'var(--soft2)', tp ? 'var(--bs)' : 'var(--soft)', 6) + T(x + 45 + j * 64, 82, String(j), { z: 15, b: 800, c: tp ? 'blue' : 'mute' })).join('')
    + T(x + 270, 134, tp ? 'TP 8: all-reduce inside NVLink' : '', { z: 15, b: 700, c: 'blue' });
  const s = node(0, 'DGX A100 node 0 (A100 80 GB × 8)', true) + node(700, 'DGX A100 node 1', false)
    + L(545, 76, 695, 76, 'stroke:var(--amber);stroke-width:3;stroke-dasharray:8 6') + T(620, 60, 'inter-node link', { z: 15, b: 700, c: 'amber' }) + T(620, 104, 'slower than NVLink', { z: 15, b: 700, c: 'amber' });
  const C = [['PP', 'GTP leaves PP outside its frame (orthogonal) and says to add PP when the global batch is large or the all-gather cannot be hidden', 'GTP §2 · §6.3'], ['EP', 'Splitting MoE experts remains an axis that composes with GTP', 'GTP §1']];
  slides.push({ part: 'p1', sub: 'Why it matters ① limits left by deck A', short: 'Motivation: limits',
    title: 'TP reaches only 20B inside an NVLink node,\nso **PP and EP remain as axes across nodes**', cues: [],
    foot: foot('TP limit: ' + paper('Efficient Large-Scale Language Model Training on GPU Clusters Using Megatron-LM', 2021, '2104.04473') + ' §1 (DGX A100, 8 × A100 80 GB). The PP · EP cards come from the last slide of Parallelism A (Generalized TP, arXiv:2611.32057).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 300, d: .2, head: 'What if TP splits a model over 20B beyond one node?' }, svs(70, 76, 1240, 160, 1, s)
        + inner(1340, 84, 300, 19, 'all-reduce crosses the inter-node link, and a large TP shrinks GEMMs and lowers GPU utilization', 'b5'))
      + C.map((c, i) => cardS({ x: 120 + i * 850, y: 672, w: 830, h: 268, d: .3 + i * .1, cls: 'gl', head: 'Left over from Parallelism A: ' + c[0] }, inner(34, 80, 760, 20, c[1], 'b5') + inner(34, 196, 760, 18, 'Source: ' + c[2], 'b5 m'))).join('') });
}
/* 동기 ②: PP 비용 모델 */
{
  const nv = tl({ lanes: GL(4), T: 12, u: 52, rh: 34, g: 6, lw: 80, segs: R(4).map((s) => [s, s, 1, 'F', 'F']).concat(R(4).map((s) => [s, 4 + (3 - s) * 2, 2, 'B', 'B'])) });
  const cmp = hbar(190, 10, 520, 46, 4.2, 4.4, 'var(--mute)', 'TP 8', '4.2 GB') + hbar(190, 76, 520, 46, 0.1, 4.4, NEW, 'PP boundary', '0.1 GB');
  slides.push({ part: 'p1', sub: 'Why it matters ② PP cost model', short: 'PP cost',
    title: 'PP sends only boundary activations, so comm. is small,\nbut **split naively, only one stage works at a time**', cues: [],
    foot: foot('Example values: GPT-3 175B shape s = 2048, h = 12288, b = 1, fp16, 96 layers in 8 stages (12 layers each). Boundary activation ' + tex(String.raw`bsh\cdot 2 = 50.3`) + ' MB, once each in forward · backward = 0.1 GB. TP 8 does 4 all-reduces per layer (2 forward · 2 backward), each sending per rank ' + tex(String.raw`2\cdot\tfrac{7}{8}\cdot 50.3 = 88`) + ' MB, ' + tex(String.raw`12 \times 4 \times 88 = 4.2`) + ' GB. The timeline is conceptual (F 1 cell, B 2 cells).'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, head: 'What one stage (12 layers) sends per micro-batch' }, svs(40, 110, 760, 140, 1, cmp)
        + inner(40, 300, 750, 19, 'TP all-reduces the full activation every layer; PP sends only <b class="g">one stage-boundary activation</b> to the next stage by P2P', 'b5') + inner(40, 420, 750, 18, 'So PP can sit on slow inter-node links (PTD-P §3.2 placement rule: TP inside the node, PP above it)', 'b5 m'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .3, cls: 'gl', head: 'One batch naively split over 4 stages' }, svs(30, 100, 700, 180, 1.05, nv)
        + inner(40, 330, 750, 19, 'Sequential dependence between layers lets only one GPU work at a time; the other <b class="g">3/4 is idle time (bubble)</b>', 'b5') + inner(40, 430, 750, 18, 'black F = forward, gray B = backward', 'b5 m')) });
}
/* 동기 ③: EP 비용 모델 */
{
  const c = coll({ pre: (r, j) => ['A', 'E' + j], post: (r, j) => ['A', 'g' + j], op: 'all-to-all (dispatch)', cw: 54, ch: 34, gx: 200 });
  slides.push({ part: 'p1', sub: 'Why it matters ③ EP cost model', short: 'EP cost',
    title: 'EP splits experts to group compute per device,\nbut **costs two all-to-alls per layer**', cues: [],
    foot: foot('EP example with 4 ranks. Left cell E<sub>j</sub>: this GPU’s tokens bound for expert j; right cell g<sub>j</sub>: tokens received from GPU j. 116 = 58 MoE layers × 2 (dispatch · combine), Megatron Core MoE report (arXiv:2603.07685) §4.2.1. 1:1 from DeepSeek-V3 (arXiv:2412.19437) §3.2.1.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'The all-to-all that sends tokens when expert j lives on GPU j' }, svs(150, 100, 900, 200, 1.05, c)
        + inner(40, 350, 1100, 19, 'GPU r splits its tokens by destination expert and sends them, and receives <b class="g">tokens bound for expert r from every GPU</b>. After compute, results return the same way (combine)', 'b5') + inner(40, 450, 1100, 18, 'Per-rank send follows deck A’s all-to-all formula (p − 1)/p · M', 'b5 m'))
      + cardS({ x: 1325, y: 352, w: 475, h: 284, d: .3, head: 'One DeepSeek-V3 forward' }, inner(30, 84, 415, 40, '116 times', 'b8 g') + inner(30, 150, 415, 19, 'dispatch · combine in each of 58 MoE layers', 'b5'))
      + cardS({ x: 1325, y: 656, w: 475, h: 284, d: .4, head: 'EP64 across nodes' }, inner(30, 84, 415, 40, 'compute ≈ comm.', 'b8') + inner(30, 150, 415, 19, 'training with PP 16 · EP 64 (8 nodes) · no TP', 'b5')) });
}
/* 계보도: 왼쪽 열 PP, 오른쪽 EP, 가운데 아래 DualPipe. 화살표 라벨 = 앞 방법이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 앞 논문의 남은 한계가 아닌 곳에서 온 문제는 호박색으로 출처를 적고, 부품 관계는 회색 점선으로 그린다 */
{
  const W = 270, H = 58, P = 126, Yr = (r) => 6 + r * P;
  const ST = { pp: ['var(--ink)', 'var(--soft)'], ep: [BLUE, 'var(--bs)'], gt: [NEW, 'var(--gs)'], op: ['var(--soft2)', 'none'] };
  const N = {}, node = (id, x, r, name, sub, k, w) => { const y = Yr(r), ww = w || W; N[id] = { x, y, w: ww }; return B(x, y, ww, H, ST[k][0], ST[k][1], 10, k === 'op') + T(x + ww / 2, y + 25, name, { z: 18, b: 800, c: k === 'op' ? 'mute' : 'ink' }) + T(x + ww / 2, y + 46, sub, { z: 14, b: 500, c: 'mute' }); };
  const s = [['GP', 20, 0, 'GPipe', '2018 · micro-batch pipeline', 'pp'], ['OF', 20, 1, '1F1B', 'PipeDream → PipeDream-Flush', 'pp'], ['IL', 20, 2, 'Interleaved 1F1B', '2021 · Megatron PTD-P', 'pp'], ['ZB', 20, 3, 'Zero Bubble', '2023 · B · W split', 'pp'],
    ['CH', 450, 3, 'Chimera', '2021 · selected · V3 contrasts', 'op'], ['DP', 560, 4, 'DualPipe', '2024 · DeepSeek-V3', 'gt'],
    ['GS', 1160, 0, 'GShard', '2020 · expert split + all-to-all', 'ep'], ['V3', 1010, 1, 'DeepSeek-V3 EP comm.', '2024 · node-limited + DeepEP', 'ep'], ['MC', 1010, 4, 'Megatron-Core overlap', '2026 · 1F1B FWD-BWD merge', 'ep'],
    ['TU', 1450, 1, 'Tutel · FasterMoE', 'selected · Comet’s baseline', 'op', 210], ['CO', 1380, 2, 'Comet', '2025 · fused-kernel tile overlap', 'ep'], ['MM', 1380, 4, 'MegaMoE', '2026 · DeepSeek-V4 wave', 'ep']].map((a) => node.apply(null, a)).join('');
  const bot = (id) => N[id].y + H, mid = (id) => N[id].y + H / 2;
  const EL = (x, y, t, c, a) => T(x, y, t, { a: a || 'start', z: 15, b: 700, c: c || 'mute' });
  const ln = (x1, y1, x2, y2, c, dash) => L(x1, y1, x2, y2, 'stroke:' + c + ';stroke-width:2.4' + (dash ? ';stroke-dasharray:7 5' : ''));
  const dashAR = (x1, y1, x2, y2) => L(x1, y1, x2, y2 - 9, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:7 5') + AR(x2, y2 - 10, x2, y2, 'var(--mute)', 2);
  const xc = 155;
  const e = AR(xc, bot('GP'), xc, N.OF.y - 1, 'var(--ink)', 2.4) + EL(xc + 12, bot('GP') + 24, 'keeps m activations until flush') + EL(xc + 12, bot('GP') + 44, 'recompute required')
    + AR(xc, bot('OF'), xc, N.IL.y - 1, 'var(--ink)', 2.4) + EL(xc + 12, bot('OF') + 24, 'bubble (p − 1)/m same as GPipe') + EL(xc + 12, bot('OF') + 44, 'cutting it needs m ≫ p (big batch)')
    + AR(xc, bot('IL'), xc, N.ZB.y - 1, 'var(--ink)', 2.4) + EL(xc + 12, bot('IL') + 24, 'bubble 1/v, but comm. ×v ·') + EL(xc + 12, bot('IL') + 44, 'higher peak memory, bubble remains')
    /* Zero Bubble → DualPipe: 부품 */
    + L(xc, bot('ZB'), xc, mid('DP'), 'stroke:var(--mute);stroke-width:2;stroke-dasharray:7 5') + L(xc, mid('DP'), N.DP.x - 10, mid('DP'), 'stroke:var(--mute);stroke-width:2;stroke-dasharray:7 5') + AR(N.DP.x - 11, mid('DP'), N.DP.x - 1, mid('DP'), 'var(--mute)', 2)
    + EL(xc + 12, mid('DP') - 12, 'part (B · W split) · contrast (ZB1P bubble)') + EL(xc + 12, mid('DP') + 24, 'DualPipe ①: EP comp. : comm. 1:1 (V3 §3.2.1)', 'amber')
    + dashAR(N.CH.x + 135, bot('CH'), N.CH.x + 135, N.DP.y)
    /* EP */
    + AR(1205, bot('GS'), 1205, N.V3.y - 1, BLUE, 2.4) + EL(1215, bot('GS') + 24, 'all-to-all share grows') + EL(1215, bot('GS') + 44, 'next ①: V3 §3.2.2 (own)', 'amber')
    + AR(1405, bot('GS'), 1405, N.CO.y - 1, BLUE, 2.4) + EL(1415, bot('GS') + 24, 'all-to-all 16% → 36% (GShard §5.2)') + EL(1415, bot('GS') + 44, 'next ①: Comet Fig. 1 · Tutel · FasterMoE', 'amber')
    + dashAR(N.TU.x + 105, bot('TU'), N.TU.x + 105, N.CO.y)
    + AR(1145, bot('V3'), 1145, N.MC.y - 1, BLUE, 2.4) + EL(1157, Yr(2) + 26, 'even at full bandwidth') + EL(1157, Yr(2) + 46, 'all-to-all is 30–40%')
    + L(N.V3.x, mid('V3'), 780, mid('V3'), 'stroke:var(--mute);stroke-width:2;stroke-dasharray:7 5') + dashAR(780, mid('V3'), 780, N.DP.y) + EL(792, Yr(2) + 26, 'part: SM-saving') + EL(792, Yr(2) + 46, 'all-to-all kernel')
    + AR(N.DP.x + W, mid('DP'), N.MC.x - 1, mid('DP'), NEW, 2.4) + EL(N.DP.x + W + 8, mid('DP') - 10, 'complex · 2× params') + EL(N.DP.x + W + 8, mid('DP') + 24, 'source: MCM §4.2.3', 'amber')
    + AR(1515, bot('CO'), 1515, N.MM.y - 1, BLUE, 2.4) + EL(1503, Yr(3) + 18, 'overlaps two phases apart: 1.42× in theory', 'mute', 'end') + EL(1503, Yr(3) + 38, 'source: DeepSeek-V4 Fig. 5', 'amber', 'end');
  const lg = [['pp', 'PP branch'], ['ep', 'EP branch'], ['gt', 'Where the branches meet'], ['op', 'selected (dashed: part · contrast)']].map((g, i) => B(i * 300, 602, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'op') + T(38 + i * 300, 621, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + T(1240, 621, 'amber: problem source outside the previous method', { a: 'start', z: 16, b: 600, c: 'amber' })
    + T(0, 654, 'PP selected papers · Bidirectional · V-shape: Chimera · Controllable Memory · DualPipeV\u2003Activation memory: PipeOffload', { a: 'start', z: 17, b: 500, c: 'mute' })
    + T(0, 682, 'EP selected papers · Comm. path: DeepSpeed-MoE · Parallel Folding · Hybrid-EP\u2003Libraries: UCCL-EP · NCCL GIN\u2003Overlap · load: Tutel · MegaScale-MoE · EPLB\u2003Expert compute: MegaBlocks', { a: 'start', z: 17, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each method fixed the limit left before (arrow labels),\nand **the two branches meet in DualPipe**', short: 'Lineage map',
    cues: [cue('How to read', 'Lower means later. PipeDream (2018-06) came before GPipe (2018-11), so the arrow from GPipe lands on PipeDream-Flush (2020)')],
    body: svg(120, 318, 1680, 690, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const t = tl({ lanes: ['GPU 0', 'GPU 1'], T: 9, u: 60, rh: 36, lw: 80, segs: [[0, 0, 1, '1', 'F'], [1, 1, 1, '1', 'F'], [1, 2, 1, '1', 'B'], [0, 3, 1, '1', 'B'], [1, 3, 1, '1', 'W'], [0, 4, 1, '1', 'W'], cm(0, 5.5, 3, 'all-to-all')] });
  const tlW = t + hlb(80 + 3 * 60 - 4, 44 - 4, 63, 44) + hlb(80 + 4 * 60 - 4, -4, 63, 44);
  const pp = gpu(0, 0, 330, 'GPU 1 (PP: layer shard)', [['P', [2, 3]]], { p: 8, rh: 26 });
  const ep = gpu(360, 0, 330, 'GPU 1 (EP: expert shard)', [['P', 1]], { p: 4, rh: 26 });
  const c = coll({ pre: (r, j) => ['A', 'E' + j], post: (r, j) => ['A', 'g' + j], op: 'all-to-all', cw: 40, ch: 26, gx: 120 });
  const m = mbar(110, 20, 520, 44, [['A', 8, '8']], 8, 'GPipe', '8') + mbar(110, 90, 520, 44, [['A', 4, '4']], 8, '1F1B', '4');
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'Deck A’s four figures stay as they are,\nand **only one color is added: W (weight-gradient compute)**', short: 'Unified notation', cues: [],
    foot: foot('Figure values are illustrative. The memory bar is the number of activations stage 0 holds at once with 4 stages · 8 micro-batches.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 284, d: .2, cls: 'gl', head: 'Timeline: across = schedule progress, row = GPU' }, svs(30, 76, 640, 100, 1, tlW)
        + inner(40, 184, 760, 18, 'black F = forward, gray B = input gradient (whole backward before Zero Bubble), <b class="g">amber W = weight gradient</b>, dashed = comm. (activation)', 'b5'))
      + cardS({ x: 970, y: 352, w: 830, h: 284, d: .3, head: 'GPU grid: the shards this GPU holds' }, svs(40, 84, 700, 100, 1, pp + ep) + inner(40, 196, 760, 18, 'dashed empty cell = not on this GPU', 'b5 m'))
      + cardS({ x: 120, y: 656, w: 830, h: 284, d: .4, head: 'collective figure: before → after, row = rank' }, svs(110, 80, 520, 150, 1, c) + inner(600, 110, 200, 18, 'EP dispatch · combine', 'b5 m'))
      + cardS({ x: 970, y: 656, w: 830, h: 284, d: .5, head: 'Memory bar: activations a stage holds' }, svs(60, 88, 740, 150, 1, m)) });
}

mapSlide(MAPCFG, 'p1', 0, 'This deck’s papers change the pipeline schedule\nand **the all-to-all in MoE layers**', 'Structure map');

/* ---------- PART 2 PP schedule ---------- */
mapSlide(MAPCFG, 'p2', 2, 'The PP schedule branch shrinks bubbles\nby changing **micro-batches and F · B order**', 'PP map');
const PTDP = paper('Efficient Large-Scale Language Model Training on GPU Clusters Using Megatron-LM', 2021, '2104.04473');
drv({ part: 'p2', sub: 'GPipe: derivation', short: 'GPipe derivation', steps: 2,
  title: 'Splitting layers alone leaves one device working,\nso **m micro-batches cut the bubble to (p − 1)/m**',
  head: 'How much idle time with m micro-batches through p stages?',
  rows: [[tex(String.raw`\text{ideal: } t_{\text{id}} = m\,(t_f + t_b)\quad(\text{work of one stage})`), 0, 120],
    [tex(String.raw`\text{bubble: } t_{pb} = \underbrace{(p-1)}_{\text{fill and drain steps}}\,(t_f + t_b)`), 1, 150],
    [tex(String.raw`\dfrac{t_{pb}}{t_{\text{id}}} = \boxed{\class{g}{\dfrac{p-1}{m}}}\ \xrightarrow{\ p\,=\,4,\ m\,=\,4\ }\ \dfrac{3}{4},\qquad m \ge 4p\ \Rightarrow\ < \dfrac{1}{4}`), 2, 150]],
  z: 25, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Efficient model parallelism beyond one accelerator’s memory had to be built per architecture and task. Plain layer splitting keeps one device busy at a time due to sequential dependence, and async PipeDream needs several weight copies against staleness'],
    ['i', 'Splitting a mini-batch into micro-batches lets devices work on different ones at once, and applying gradients once at the mini-batch end gives <b class="g">the same update as synchronous training for any partition count</b>']],
  foot: foot(paper('GPipe: Easy Scaling with Micro-Batch Pipeline Parallelism', 2018, '1811.06965') + '. p: number of stages (K in the paper), m: number of micro-batches (M in the paper), ' + tex(String.raw`t_f,\ t_b`) + ': forward · backward time of one micro-batch per stage. Notation from PTD-P §2.2.1. The GPipe paper writes the bubble’s share of total time as O((K − 1)/(M + K − 1)) (§2.3).') });
{
  /* 원리 장: naive 대 GPipe(m = 4) 타임라인은 같은 축척(48칸), 막대는 원문 Transformer-48 · K = 8의 M = 1 대 M = 32 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), at = (y, s) => '<g transform="translate(24,' + y + ')">' + s + '</g>';
  const nv = tl({ lanes: GL(4), T: 48, u: 14, rh: 26, g: 5, lw: 80, segs: R(4).map((s) => [s, s * 4, 4, 'F', 'F']).concat(R(4).map((s) => [s, 16 + (3 - s) * 8, 8, 'B', 'B'])), end: 48 });
  const gp = pipe(4, oGP(4, 4), { F: 1, B: 2 }), gt = tl({ lanes: GL(4), T: 48, u: 14, rh: 26, g: 5, lw: 80, segs: gp.segs, end: gp.T });
  const B1 = lt(30, 'naive: one batch through 4 stages') + at(50, nv) + lt(230, '48 slots, 75% idle', 'ink', 20) + lt(262, 'while one stage works, the rest wait');
  const A1 = lt(30, 'GPipe: 4 micro-batches (numbers), all F then all B') + at(50, gt) + lt(230, '21 slots, 43% idle', 'g', 20) + lt(262, 'but keeps m activations until the flush');
  principle({ part: 'p2', sub: 'GPipe: figure', short: 'GPipe figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Splitting into m = 4 cuts idle time from 75% to 43%,\nbut **keeps m activations until the flush**', metric: 'normalized throughput (K = 8)',
    B: { h: 'naive: M = 1', fig: B1, v: 1.3, t: '1.3' }, A: { h: 'GPipe: M micro-batches', fig: A1, v: 6.3, t: '6.3' },
    keep: 'Same Transformer-48 on the same 8 stages (K = 8) and TPU; only the micro-batch count M changes',
    foot: foot('Timelines are conceptual (same batch, F 1 slot · B 2 slots per micro-batch, dashed line = flush); idle share: naive ' + tex(String.raw`36/48 = 75\%`) + ', GPipe ' + tex(String.raw`9/21 = 43\%`) + '. Bars: the paper’s throughput normalized to K = 2 · M = 1, M = 1 vs M = 32 (M = 4 gives 4.8); bars start at 0. The figure uses m = 4.') });
}
{
  const br = hbar(200, 10, 760, 46, 1.3, 6.5, 'var(--mute)', 'M = 1', '1.3') + hbar(200, 72, 760, 46, 4.8, 6.5, 'var(--mute)', 'M = 4', '4.8') + hbar(200, 134, 760, 46, 6.3, 6.5, NEW, 'M = 32', '6.3');
  const ns = NS([['e', 'Controlled comparison (same Transformer-48, only M varied, TPU, throughput normalized to K = 2 · M = 1): at K = 8, 1.3 at M = 1, 4.8 at M = 4, <b class="g">6.3</b> at M = 32. With M ≥ 4K the bubble is nearly negligible. On P100 without NVLink (M = 32), K = 2 → 8 still gives Transformer 3.3×, AmoebaNet 2.7×. Largest model: Transformer 83.9B on 128 TPUv3 (298× one chip)'],
    ['l', 'Ignoring the bubble needs M ≥ 4K; with small M it is large. Re-materialization still leaves the O(N) boundary term and recomputes the forward in every backward. One layer must fit on one device, layers using batch statistics such as BatchNorm complicate micro-batch splits, and uneven layer costs cause load imbalance']], [900, 780]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'GPipe: evidence and limits', short: 'GPipe evidence',
    title: 'With 8 partitions, going from M = 1 to 32\n**raises normalized throughput from 1.3 to 6.3**', cues: [],
    foot: foot('K: number of partitions (stages), M: number of micro-batches.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Normalized throughput of an 8-stage Transformer-48 (paper Table 2)' }, svs(260, 76, 1100, 190, Math.min(1, (ch - 90) / 190), br)) + ns.html });
}
{
  const g8 = pipe(4, oGP(4, 8), { F: 1, B: 2 }), o8 = pipe(4, o1F(4, 8), { F: 1, B: 2 });
  const a = tl({ lanes: GL(4), T: 33, u: 30, rh: 26, g: 5, lw: 80, segs: g8.segs, end: g8.T }), b = tl({ lanes: GL(4), T: 33, u: 30, rh: 26, g: 5, lw: 80, segs: o8.segs, end: o8.T });
  const mb = mbar(110, 10, 760, 36, [['A', 8, '8']], 8, 'GPipe', 'm = 8') + mbar(110, 60, 760, 36, [['A', 4, '4']], 8, '1F1B', 'p = 4') + hlb(106, 56, 386, 44);
  slides.push({ part: 'p2', sub: '1F1B: problem and insight', short: '1F1B figure',
    title: 'GPipe piles up m activations and needs recompute,\nso 1F1B **alternates F and B to cap activations at p**', cues: [],
    foot: foot(paper('Memory-Efficient Pipeline-Parallel DNN Training', 2020, '2006.09503') + ' (PipeDream-Flush) · PipeDream, 2018, arXiv:1806.03377. The timeline is conceptual (p = 4, m = 8, F 1 cell · B 2 cells); both schedules take 33 cells. Bars: max number of micro-batch activations stage 0 holds at once.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'The same m = 8 in two orders' }, inner(40, 72, 1000, 18, 'GPipe: all forwards, then all backwards', 'b5 m') + svs(30, 98, 1100, 130, 1.03, a)
        + inner(40, 236, 1000, 18, '1F1B: after warm-up, <b class="g">one forward · one backward in turn</b>', 'b5') + svs(30, 262, 1100, 130, 1.03, b) + svs(40, 420, 1100, 110, 1, mb))
      + NC(1325, 352, 475, 588, [['p', 'GPipe drains (flushes) the pipeline every batch, idling resources; raising m to amortize the flush means storing activations proportional to m, so recompute is always needed (about 33% lower throughput). PipeDream is fast without flushes but keeps up to d weight copies (pipeline depth), so large models do not fit'],
        ['i', 'Alternating one forward and one backward starts backward early and frees activations sooner, so <b class="g">stored micro-batches are bounded by the pipeline depth</b>, and a flush at the batch end gives synchronous updates with one weight copy']]) });
}
{
  const br = hbar(250, 10, 700, 42, 1, 1, 'var(--mute)', 'PipeDream-Flush', '1') + hbar(250, 60, 700, 42, 1 / 2.1, 1, SUB, 'GPipe · low batch', '0.48 (2.1× slower)')
    + hbar(250, 138, 700, 42, 1, 1, 'var(--mute)', 'PipeDream-Flush', '1') + hbar(250, 188, 700, 42, 1 / 3, 1, SUB, 'GPipe · high batch', '0.33 (3× slower)');
  const ns = NS([['e', 'Controlled comparison (same batch, GPT 2.2B · 3.8B, 8 · 64 V100 16 GB, recompute on): GPipe stores more activations, so it fits fewer micro-batches, has a bigger bubble and runs <b class="g">2.1×</b> slower than PipeDream-Flush at low batch, 3× at high. GPipe OOMs at batch 64 (GPT 2.2B · 8 V100). PipeDream (async): up to 5× time-to-accuracy vs DP'],
    ['l', 'Bubble time is (p − 1)/m, as in GPipe. Cutting it needs m ≫ p, which grows the batch; with many workers (≫ 64) the batch is already large without gradient accumulation, leaving no room. Unsuitable for models that allow only very small batches']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: '1F1B: evidence and limits', short: '1F1B evidence',
    title: 'At the same batch GPipe was 2.1–3× slower,\nbut **the bubble (p − 1)/m stays**', cues: [],
    foot: foot('PipeDream-2BW paper §5.2, text on Fig. 6 ("2.1× worse throughput … at low batch sizes, and 3× at high batch sizes"), §5.3 Fig. 7. Bar values ' + tex(String.raw`1/2.1 = 0.48`) + ', ' + tex(String.raw`1/3 = 0.33`) + '. Figure values could not be extracted as text and are unverified. Equal bubble: PTD-P §2.2.1.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: ch, d: .2, head: 'Throughput at the same batch (PipeDream-Flush = 1)' }, svs(60, 70, 1100, 240, Math.min(1, (ch - 84) / 240), br))
      + cardS({ x: 1325, y: 352, w: 475, h: ch, d: .3, cls: 'gl', head: 'GPT 2.2B · 8 V100' }, inner(30, 76, 415, 44, 'batch 64', 'b8') + inner(30, 140, 415, 19, 'GPipe <b class="g">OOMs</b>, PipeDream-Flush fits', 'b5')) + ns.html });
}
drv({ part: 'p2', sub: 'Interleaved 1F1B: derivation', short: 'Interleaved derivation', steps: 2,
  title: 'Flushes make up to 50% of time a bubble,\nso **v non-contiguous layer chunks cut it to 1/v**',
  head: 'If each device holds v chunks, what is the bubble?',
  rows: [[tex(String.raw`\text{one chunk: } \dfrac{t_f}{\class{g}{v}},\ \ \dfrac{t_b}{\class{g}{v}}\quad(v\text{ separate layer blocks per device})`), 0, 140],
    [tex(String.raw`t_{pb}^{\text{int}} = (p-1)\,\dfrac{t_f + t_b}{\class{g}{v}}`), 1, 130],
    [tex(String.raw`\dfrac{t_{pb}^{\text{int}}}{t_{\text{id}}} = \boxed{\class{g}{\dfrac{1}{v}}\cdot\dfrac{p-1}{m}},\qquad \text{comm. volume } \times\,v`), 2, 150]],
  z: 25, top: 92, lw: 1100, cues: [],
  nar: [['p', 'TP works up to 20B inside one DGX A100 (8 GPUs), but beyond that all-reduce crosses slow inter-node links and GEMMs shrink. Across nodes PP is needed, but synchronous flushes make up to 50% of time a bubble, and cutting PipeDream-Flush’s bubble ratio (p − 1)/m needs a larger batch'],
    ['i', 'If a device holds v separate layer blocks (model chunks) instead of one contiguous block, each chunk’s forward · backward is v× shorter, so in the same 1F1B flow <b class="g">the flush ends early and the bubble becomes 1/v</b>']],
  foot: foot(PTDP + ' §2.2.2. v: model chunks per device. m must be a multiple of p. ' + tex(String.raw`t_{\text{id}} = m(t_f + t_b)`) + ', as in the GPipe derivation.') });
{
  const lay = (k, il) => R(4).map((s) => gpu(k, s * 52, 250, '', [['P', il ? [s, s + 4] : [2 * s, 2 * s + 1], il]], { p: 8, rh: 22 }) + (k ? '' : T(k - 10, s * 52 + 27, 'GPU ' + s, { a: 'end', z: 15, b: 700, c: 'mute' }))).join('');
  const lt = T(0, -14, '1F1B: 4 contiguous layers each', { a: 'start', z: 15, b: 700, c: 'mute' }) + lay(0, false) + T(280, -14, 'Interleaved: 2 blocks of 2 layers', { a: 'start', z: 15, b: 700, c: 'g' }) + lay(280, true);
  const a4 = pipe(4, o1F(4, 4), { F: 1, B: 2 }), il = pipe(4, oIL(4, 4, 2), { F: .5, B: 1 }, (d, c) => c * 4 + d, 8);
  const t1 = tl({ lanes: GL(4), T: 21, u: 44, rh: 22, g: 4, lw: 70, segs: a4.segs, end: a4.T }), t2 = tl({ lanes: GL(4), T: 21, u: 44, rh: 22, g: 4, lw: 70, segs: il.segs, end: il.T });
  const ns = NS([['e', 'Controlled comparison (GPT-3 175B, 96 A100, only batch varied): interleaved + scatter/gather beats non-interleaved per GPU, less so at larger batch (abstract "10+%", figure values unverified). scatter/gather alone adds up to 11% in comm.-heavy settings (large batch + interleaving). Headline: 1T GPT, 502 PFLOP/s on 3,072 A100 (163 TFLOP/s per GPU, <b class="g">52%</b> of peak)'],
    ['l', 'Comm. volume is ×v; non-interleaved catches up at large batch, and without scatter/gather is even slower there. The bubble remains (1/v) · (p − 1)/m, and async flush-free methods are left to future work. The paper calls memory "comparable", but Zero Bubble measures 1F1B-I above 1F1B (40 GB vs 30 GB at 1.5B · 8 GPUs)']], [880, 800]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'Interleaved 1F1B: evidence and limits', short: 'Interleaved evidence',
    title: 'With v = 2 an iteration shrinks from 21 to 16.5 cells,\nbut **v× comm. and more memory** come with it', cues: [],
    foot: foot('The 16-layer example and timeline are conceptual (p = 4, m = 4, F 1 cell · B 2 cells, half that per chunk). ' + tex(String.raw`16.5 = 12 + 3\cdot 3/2`) + '. Throughput from PTD-P abstract · §5.3.2 · §5.7 · §1; memory measurement from Zero Bubble Table 4.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: 'Placing 16 layers on 4 GPUs and the schedule (m = 4)' }, svs(100, 96, 540, 210, 1, lt)
        + inner(660, 70, 400, 16, '1F1B: 21 cells', 'b5 m') + svs(640, 92, 1000, 104, 1, t1) + inner(660, 202, 600, 16, 'Interleaved v = 2: <b class="g">16.5 cells</b> (′ = second chunk)', 'b5') + svs(640, 224, 1000, 104, 1, t2)) + ns.html });
}
drv({ part: 'p2', sub: 'Zero Bubble: derivation', short: 'ZB derivation', steps: 3,
  title: 'The bubble was thought unavoidable due to layer deps,\nbut **splitting backward into B · W lets W fill the gaps**',
  head: 'Splitting backward in two, how far can the per-stage bubble shrink?',
  rows: [[tex(String.raw`F = sbh(24h+4s),\ \ B = sbh(24h+8s),\ \ W = sbh(24h)\ \Rightarrow\ T_B + T_W = 2T_F`), 0, 110],
    [tex(String.raw`\text{1F1B: } (p-1)\big(T_F + \underbrace{T_B + T_W}_{\text{whole backward}}\big)`), 1, 130],
    [tex(String.raw`\text{ZB-H1: } (p-1)(T_F + T_B \class{g}{\,-\,T_W})\quad(\text{peak } pM_B)`), 2, 100],
    [tex(String.raw`\text{ZB-H2: } (p-1)(T_F + T_B \class{g}{\,-\,2T_W})\ \xrightarrow{\ T_F = T_B = T_W\ }\ \boxed{\class{g}{0}}\quad(\text{peak } (2p-1)M_B)`), 3, 110]],
  z: 22, top: 88, lw: 1100, cues: [],
  nar: [['p', 'The bubble was considered unavoidable due to inter-layer dependence. More micro-batches cost memory, recompute adds about 20% overhead, async PP loses exact optimization semantics, and 1F1B-I trades a smaller bubble for more comm. and peak memory. The bubble left in synchronous training is still PP’s biggest problem'],
    ['i', 'Backward is two computations, input gradient (B) and weight gradient (W), and only B depends across stages, so <b class="g">W can go anywhere after B on the same stage</b> to fill bubble slots']],
  foot: foot(paper('Zero Bubble Pipeline Parallelism', 2023, '2401.10241') + ' §2. s: sequence length, b: micro-batch size, h: hidden, ' + tex(String.raw`M_B`) + ': activation of one micro-batch. FLOPs from Table 1 (matmuls only), bubble formulas from Table 2.') });
{
  /* 원리 장: 1F1B 대 ZB-H2(p = 4, m = 8) 타임라인은 같은 축척, 막대는 원문 28.3B · 32장 · m = 96의 bubble rate(1F1B 대 ZB-2p) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), at = (y, s) => '<g transform="translate(24,' + y + ')">' + s + '</g>';
  const o8 = pipe(4, o1F(4, 8), { F: 1, B: 2 }), h2 = zbS(4, 8, (s) => 7 - s), Z = (segs) => tl({ lanes: GL(4), T: 33, u: 21, rh: 26, g: 5, lw: 80, segs });
  const B2 = lt(30, '1F1B: each B takes B + W, 2 slots') + at(50, Z(o8.segs)) + lt(230, '9 empty slots per stage', 'ink', 20) + lt(262, 'peak activation p = 4');
  const A2 = lt(30, 'ZB-H2: defer W (amber) into the gaps') + at(50, Z(h2)) + lt(230, '0 empty slots', 'g', 20) + lt(262, 'but peak activation 2p − 1 = 7');
  principle({ part: 'p2', sub: 'Zero Bubble: figure', short: 'ZB figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Deferring W into the gaps cuts\n**empty slots per stage from 9 to 0**', metric: 'bubble rate (28.3B, 32 GPUs)',
    B: { h: '1F1B: backward as one block', fig: B2, v: .2646, t: '0.2646' }, A: { h: 'Zero Bubble: backward as B · W', fig: A2, v: .0038, t: '0.0038' },
    keep: 'Same Megatron-LM, 28.3B, 32 A100s and m = 96; only the schedule changes. ZB-2p uses 74 GB of activations (1F1B 43 GB)',
    foot: foot('Timelines are conceptual (p = 4, m = 8, ' + tex(String.raw`T_F = T_B = T_W =`) + ' 1 slot). The middle step ZB-H1 has 3 empty slots, peak p = 4. Bars are the paper’s bubble rates for 1F1B vs ZB-2p (a different setting from ZB-H2 in the figure) and start at 0.') });
}
{
  const X0 = 150, Wd = 820, X = (v) => X0 + v / 80 * Wd;
  const R4 = [['1F1B', 43, '0.76', 'var(--mute)'], ['1F1B-I', 58, '0.82', 'var(--mute)'], ['ZB-1p', 44, '0.87', 'var(--mute)'], ['ZB-2p', 74, '0.99', NEW]];
  let s = cap(X(80), 28, 300, 'A100 80 GB') + T(X0 + Wd + 110, 14, 'samples/s', { z: 16, b: 700, c: 'mute' });
  R4.forEach((r, i) => { const y = 40 + i * 64; s += mbar(X0, y, Wd, 44, [['A', r[1], r[1] + ' GB']], 80, r[0], '') + T(X0 + Wd + 110, y + 30, r[2], { z: 22, b: 800, c: i === 3 ? 'g' : 'ink' }); });
  const ns = NS([['e', 'Controlled comparison (up to 32 A100 80G, Megatron-LM, same model · m): at 28.3B · 32 GPUs · m = 96, samples/s per GPU is 1F1B 0.76, 1F1B-I 0.82, ZB-1p 0.87 (44 GB vs 1F1B 43 GB), ZB-2p 0.99 (74 GB). Bubble rate in the same setting: 1F1B 0.2646, 1F1B-I 0.1493, ZB-2p <b class="g">0.0038</b>. Abstract headline: up to 23% over 1F1B at similar memory, 31% with memory relaxed'],
    ['l', 'Near-zero-bubble ZB-2p allows 2pM<sub>B</sub> activations, twice 1F1B; ZB-V at 1F1B memory is zero-bubble only if T<sub>F</sub> = T<sub>B</sub> = T<sub>W</sub>. Skipping optimizer sync via post-hoc validation assumes rare NaN · clipping and sometimes rolls back. Only stage-to-stage P2P is scheduled; PP is treated as orthogonal to DP · TP · ZeRO']], [900, 780]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'Zero Bubble: belief and evidence', short: 'ZB belief',
    title: 'Belief: the bubble is unavoidable\n→ Paper: **2× memory cuts bubble rate 0.26 → 0.004**', cues: [],
    foot: foot('Zero Bubble §5.2 Table 4 (28.3B, 32 GPUs, m = 96), §5.3 Table 5. Bubble rate computed from measured ' + tex(String.raw`T_F,\ T_B,\ T_W,\ T_{\text{comm}}`) + '. ZB-1p · ZB-2p: schedules auto-searched with activation limits ' + tex(String.raw`pM_B`) + ' · ' + tex(String.raw`2pM_B`) + '. 2× refers to the limit; measured memory is 74/43 = 1.7×.'),
    body: cardS({ x: 120, y: 352, w: 520, h: ch, d: .2, head: 'Belief (paper abstract · §1)' }, inner(30, 80, 460, 19, '"pipeline bubbles which were deemed inevitable"', 'b5') + inner(30, 170, 460, 19, '"Due to the dependency between layers, bubbles seem inevitable"', 'b5 m'))
      + cardS({ x: 660, y: 352, w: 1140, h: ch, d: .3, cls: 'gl', head: '28.3B · 32 GPUs: memory and throughput per GPU' }, svs(30, 64, 1080, 300, Math.min(1, (ch - 74) / 300), s)) + ns.html });
}

/* ---------- PART 3 DualPipe ---------- */
mapSlide(MAPCFG, 'p3', 3, 'DualPipe hides **EP all-to-all behind F · B pairs**\ninside the PP schedule', 'DualPipe map');
const V3P = paper('DeepSeek-V3 Technical Report', 2024, '2412.19437');
{
  const sep = tl({ lanes: ['compute', 'comm.'], T: 10, u: 100, rh: 40, lw: 80, segs: [[0, 0, 1, 'ATTN', 'F'], cm(1, 1, 1, 'dispatch'), [0, 2, 1, 'MLP', 'F'], cm(1, 3, 1, 'combine'),
    cm(1, 4, 1, 'combine'), [0, 5, 1, 'MLP', 'B'], [0, 6, 1, 'MLP', 'W'], cm(1, 7, 1, 'dispatch'), [0, 8, 1, 'ATTN', 'B'], [0, 9, 1, 'ATTN', 'W']], end: 10 });
  const pr = tl({ lanes: ['compute', 'comm.'], T: 10, u: 100, rh: 40, lw: 80, segs: [[0, 0, 1, 'ATTN', 'F'], [0, 1, 1, 'MLP', 'B'], [0, 2, 1, 'MLP', 'F'], [0, 3, 1, 'MLP', 'W'], [0, 4, 1, 'ATTN', 'B'], [0, 5, 1, 'ATTN', 'W'],
    cm(1, 0, 1, 'combine'), cm(1, 1, 1, 'dispatch'), cm(1, 2, 1, 'dispatch'), cm(1, 3, 1, 'combine'), cm(1, 4, 1, 'PP')], end: 6 });
  slides.push({ part: 'p3', sub: 'DualPipe: problem and insight', short: 'DualPipe pair',
    title: 'Cross-node EP makes compute : comm. 1:1,\nso **comm. hides inside a forward · backward pair**', cues: [],
    foot: foot(V3P + ' §3.2.1 · github deepseek-ai/DualPipe. The timeline is conceptual (1 cell per component, simplifying the layout of paper Fig. 4). Black = forward chunk (micro-batch a); gray · amber = B for inputs · W for weights of the backward chunk (micro-batch b).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'One forward chunk and one backward chunk' }, inner(40, 76, 1100, 18, 'Run separately: next compute waits for comm. → 10 cells', 'b5 m') + svs(30, 106, 1100, 100, 1, sep)
        + inner(40, 236, 1100, 18, 'Rearranged as a pair: <b class="g">one side’s all-to-all goes behind the other’s compute</b> → 6 cells', 'b5') + svs(30, 266, 1100, 100, 1, pr)
        + inner(40, 400, 1100, 18, 'chunk = attention · dispatch · MLP · combine. Backward ATTN · MLP split into B · W as in Zero Bubble, and W fills comm. time', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'DeepSeek-V3 trains with PP 16, EP 64 over 8 nodes and ZeRO-1 DP, without TP, and cross-node EP comm. makes the compute-to-comm. ratio about 1:1. The source is this EP setup, not the previous PP method (V3 §3.2.1)'],
        ['i', 'Pairing one forward and one backward chunk, rearranging their compute · comm. components and splitting SMs between them fully hides <b class="g">all-to-all and PP comm. behind the other side’s compute</b>']]) });
}
{
  const u = 54, rh = 22, gp = 5, x0 = 70;
  const warm = (bi) => R(8).map((r) => { const w = bi ? Math.min(r, 7 - r) : r, y = r * (rh + gp);
    return T(x0 - 10, y + rh / 2 + 6, 'rank ' + r, { a: 'end', z: 14, b: 700, c: 'mute' }) + (w ? hole(x0, y, w * u - 3, rh) + T(x0 + w * u / 2, y + rh / 2 + 6, String(w), { z: 13, b: 700, c: 'mute' }) : '')
      + blk(x0 + w * u, y, u - 3, rh, 'P', bi && r > 3 ? '←1' : '→1', 13); }).join('');
  const R3 = [['Method', 'bubble', 'Example (PP = 8)', 'parameter', 'activation'],
    ['1F1B', tex(String.raw`(PP-1)(F+B)`), '21', '1×', 'PP'],
    ['ZB1P', tex(String.raw`(PP-1)(F+B-2W)`), '7', '1×', 'PP'],
    ['DualPipe', tex(String.raw`(\tfrac{PP}{2}-1)(F\&B+B-3W)`), '6', '2×', 'PP + 1']];
  const pg = gpu(0, 0, 400, 'GPU 0: stages 0 and 7', [['P', [0, 7], true]], { p: 8, rh: 26 }) + gpu(0, 100, 400, 'GPU 3: stages 3 and 4', [['P', [3, 4], true]], { p: 8, rh: 26 });
  slides.push({ part: 'p3', sub: 'DualPipe: bidirectional schedule', short: 'DualPipe bidirectional', steps: 1,
    title: 'Feeding both ends cuts the bubble factor to PP/2 − 1,\nbut **parameters are kept twice**', cues: [],
    foot: foot('DeepSeek-V3 §3.2.1 Fig. 5 · Table 2. The figure above is conceptual (cells the 8 ranks wait before their first forward, forward = 1 cell). Paper Fig. 5 shows the full schedule for 8 ranks · 20 micro-batches. Example values assume F = 1, B = 2 (whole backward), W = 1, F&B = F + B = 3: ' + tex(String.raw`7\cdot 3 = 21`) + ', ' + tex(String.raw`7\cdot(3-2) = 7`) + ', ' + tex(String.raw`3\cdot(3+2-3) = 6`) + '. F&B: time of one overlapped forward · backward chunk pair.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 330, d: .2, cls: 'gl', head: 'Until the 8 ranks get their first forward' }, inner(40, 70, 520, 17, 'One direction (1F1B): rank 7 waits 7 cells', 'b5 m') + svs(30, 98, 520, 220, 1, warm(false))
        + Hs(1, inner(600, 70, 560, 17, 'Bidirectional: fed from both ends, <b class="g">at most 3 cells = PP/2 − 1</b>', 'b5') + svs(600, 98, 520, 220, 1, warm(true))))
      + table(120, 700, [200, 420, 200, 160, 140], R3, 54, 19, (i, j) => i === 3 && (j === 1 || j === 3), .3)
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, head: 'Two parameter copies' }, svs(36, 84, 400, 200, 1, pg) + inner(36, 316, 400, 19, 'Being bidirectional, rank r holds both stage r and stage 7 − r', 'b5') + inner(36, 420, 400, 19, 'More micro-batches add no bubble or activation, and stages and micro-batches only need to be divisible by 2 (Chimera needs micro-batches divisible by the stage count)', 'b5 m')) });
}
{
  const PR = [['Profile condition', 'Value'], ['Parallel setup', 'EP64 · TP1 · 4K seq'], ['routing', 'simulates perfectly balanced routing'], ['PP comm.', 'excluded from the profile']];
  const CV = [['Same device count d', 'DualPipe', 'DualPipeV'], ['parameter', '2×', '1×'], ['activation', 'd + 1', 'd + 1/2'], ['PP comm.', '1×', '2×']];
  const ns = NS([['e', '<b class="g">No controlled comparison</b>: evidence is Table 2’s formulas and Fig. 4’s layout. The public profile (EP64, TP1, 4K seq) shows overlap in a chunk pair but simulates perfectly balanced routing and omits PP comm. The paper claims near-zero all-to-all overhead even for cross-node fine-grained experts if the compute-to-comm. ratio holds'],
    ['l', 'Two parameter copies (small cost given large EP, says the paper). The comm. SM ratio is hand-tuned and needs dedicated low-SM kernels (V3 §3.2.2). Sea AI Lab’s Cut-in-half folds it into a V, since Dual only duplicates parameters; the DualPipe repo adopted it as DualPipeV. Megatron-Core finds the schedule complex and gets the same effect on 1F1B']], [820, 860]);
  slides.push({ part: 'p3', sub: 'DualPipe: evidence and limits', short: 'DualPipe evidence',
    title: 'Shown with formulas and a profile, uncontrolled;\n**DualPipeV removes the second parameter copy**', cues: [],
    foot: foot('profile: github deepseek-ai/profile-data README. Cut-in-half: ' + ref('Sea AI Lab, "DualPipe could be better without the Dual"', 'https://huggingface.co/blog/ufotalent/cut-in-half') + ' (2025-02-27) Table 1, at the same device count d. The DualPipe README table uses the same stage count, so it lists DualPipeV as PP/2 devices · 2× parameters per device. Megatron-Core statement from arXiv:2603.07685 §4.2.3.'),
    body: table(120, 352, [300, 480], PR, 58, 19, (i, j) => j === 1 && i > 1, .2) + table(970, 352, [300, 250, 240], CV, 58, 19, (i, j) => j === 2 && i === 1, .3) + ns.html });
}
{
  const G2 = [['Bidirectional · V-shape schedules', [['Chimera (2021)', 'Bubbles in state-of-the-art synchronous pipelines / overlaps two opposite-direction pipelines on one device group, cutting the bubble up to 50% (2 model replicas). Cited by DualPipe as a contrast'],
      ['PP with Controllable Memory (2024)', 'Most schedules are memory-inefficient (building-block lifespan sets the peak) / V-shaped building blocks cut activations to 1/2 · 1/3 of 1F1B, or reach nearly zero bubble at the same memory'],
      ['DualPipeV · Cut-in-half (2025)', 'Dual only doubles parameters / cut in half and folded into a V: parameters 1×, PP comm. 2× at the same device count']]],
    ['Activation memory', [['PipeOffload (2025)', 'In-flight micro-batches grow with PP degree, so activation memory is the limit / in most settings offloading over half the activations to host has negligible overhead; otherwise offload selectively']]]];
  slides.push({ part: 'p3', sub: 'Selected papers of the PP branch', short: 'PP selected',
    title: 'Follow-up PP work cuts memory with bidirectional ·\nV-shape schedules and **activation offload**', cues: [],
    foot: foot('Each row: paper (year), where it was stuck / key insight. Chimera · Controllable Memory · PipeOffload are arXiv:2107.06925, arXiv:2405.15362, arXiv:2503.01328. DualPipeV: ' + ref('Sea AI Lab blog', 'https://huggingface.co/blog/ufotalent/cut-in-half') + ' (2025-02-27) and the deepseek-ai/DualPipe README.'),
    body: G2.map((g, i) => cardS({ x: 120 + i * 850, y: 352, w: 830, h: 588, d: .2 + i * .1, cls: i ? '' : 'gl', head: g[0] },
      g[1].map((q, k) => { const y = 80 + k * 165; return (k ? '<div class="abs" style="left:30px;right:30px;top:' + (y - 14) + 'px;border-top:1.5px solid var(--line)"></div>' : '') + inner(30, y, 770, 19, q[0], 'b8') + inner(30, y + 34, 770, 19, q[1], 'b5'); }).join(''))).join('') });
}

/* ---------- PART 4 EP 통신 ---------- */
mapSlide(MAPCFG, 'p4', 4, 'The EP comm branch spreads experts over devices\nand trims **the dispatch path and node count**', 'EP map');
{
  const c = coll({ pre: (r, j) => ['A', 'E' + j], post: (r, j) => ['A', 'g' + j], op: 'dispatch', cw: 46, ch: 30, gx: 140 });
  const g = R(4).map((r) => gpu((r % 2) * 200, Math.floor(r / 2) * 96, 186, 'GPU ' + r, [['P', r]], { p: 4, rh: 26 })).join('');
  slides.push({ part: 'p4', sub: 'GShard: problem and insight', short: 'GShard',
    title: 'Scaling dense models costs superlinearly,\nso GShard **shards experts, moving tokens by all-to-all**', cues: [],
    foot: foot(paper('GShard: Scaling Giant Models with Conditional Computation and Automatic Sharding', 2020, '2006.16668') + ' §2.2 · §3.1. Gate · aux loss are covered in the FFN · MoE deck. Figure: E = D = 4 example. N: tokens per group, G: number of groups, E: number of experts, D: number of devices.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'Four experts, one on each of 4 GPUs' }, svs(90, 96, 640, 170, 1, c) + svs(780, 80, 390, 190, 1, g)
        + at(40, 330, tx(tex(String.raw`E \propto D:\quad \dfrac{\text{FLOPS}}{D} = \class{g}{O(1)},\qquad \text{all-to-all} = O(\sqrt{D})`), 26))
        + inner(40, 440, 1100, 19, 'expert capacity: each token goes to at most 2 experts, so O(N/E); each expert takes up to 2N/(G · E) per group, and overflow tokens pass through the residual. Non-MoE layers are replicated', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'Simply growing depth · width makes step time grow at least linearly, and model parallelism that splits layer weights across devices cannot escape the superlinear cost of comm. and idle devices. A dense 2.3B Transformer took 6 weeks on 2,048 TPU v3 with GPipe (235.5 core-years)'],
        ['i', 'In MoE, where each token computes only a few experts, scaling the expert count with the device count fixes <b class="g">per-device compute at O(1)</b>; the only remaining cost is the all-to-all that sends tokens out and back, growing gently as O(√D)']]) });
}
{
  const a = hbar(170, 10, 520, 46, 6, 24, 'var(--mute)', '37.5B', '6 core-year') + hbar(170, 76, 520, 46, 22, 24, BLUE, '600B', '22 core-year');
  const b = hbar(170, 10, 520, 46, 16, 40, 'var(--mute)', 'expert 128', '16%') + hbar(170, 76, 520, 46, 36, 40, SUB, 'expert 2,048', '36%');
  const ns = NS([['e', '<b class="g">No controlled comparison</b>. Headline: MoE 37.5B → 600B (16×) raises cost 6 → 22 TPU v3 core-years (3.6×); 600B trains in 4 days on 2,048 chips. 128 → 2,048 experts (16×): device time 1.7×, roofline efficiency over 70% → 48%. Per-device memory nearly constant in expert count'],
    ['l', 'all-to-all dominates gating: from 128 to 2,048 experts its time grows about 3.75×, its share of layer time 16% → 36%. Per-group capacity C = O(1/D) must stay ≥ 1, bounding scale; tokens over capacity skip experts. Run with XLA SPMD on TPU']], [880, 800]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 84) / 140);
  slides.push({ part: 'p4', sub: 'GShard: evidence and limits', short: 'GShard evidence',
    title: 'Growing 16× to 600B cost only 3.6× more,\nbut **all-to-all’s share rose from 16% to 36%**', cues: [],
    foot: foot('GShard Fig. 1 caption · §5 · §5.2 (Fig. 8). ' + tex(String.raw`22/6 = 3.6`) + '. core-year: one TPU v3 core used for one year. Right bars: share of dispatch · combine (all-to-all) in MoE · Transformer layer run time.'),
    body: cardS({ x: 120, y: 352, w: 830, h: ch, d: .2, head: 'Training cost (TPU v3 core-years)' }, svs(30, 76, 760, 140, k, a))
      + cardS({ x: 970, y: 352, w: 830, h: ch, d: .3, cls: 'gl', head: 'all-to-all’s share of layer time' }, svs(30, 76, 760, 140, k, b)) + ns.html });
}
drv({ part: 'p4', sub: 'DeepSeek-V3 EP comm.: derivation', short: 'V3 routing', steps: 3,
  title: 'IB is 3.2× slower than NVLink and SMs are shared,\nso V3 **caps the nodes a token reaches at 4**',
  head: 'With 256 experts over 8 nodes, how many nodes does one token reach?',
  rows: [[tex(String.raw`\text{top-}K_r\ (K_r = 8)\ \text{alone}\ \Rightarrow\ \text{IB sends to up to } 8\text{ nodes}`), 0, 110],
    [tex(String.raw`\text{node score} = \sum \text{top-}\tfrac{K_r}{M}\big\{\, s_{i,t} : i \in \text{that node}\,\big\}\quad(\tfrac{K_r}{M} = 2)`), 1, 120],
    [tex(String.raw`\text{within the top-scoring } \class{g}{M = 4}\ \text{nodes only, top-}K_r\ \Rightarrow\ \text{IB sends} \le 4\ \text{nodes}`), 2, 110],
    [tex(String.raw`3.2\ \text{experts per node on avg.}\ \Rightarrow\ \boxed{\class{g}{K_r \le 4 \times 3.2 \approx 13}}\ \text{at the same comm. cost}`), 3, 120]],
  z: 22, top: 88, lw: 1100, cues: [],
  nar: [['p', 'In cross-node EP, intra-node NVLink is 160 GB/s and inter-node IB 50 GB/s, about 3.2× apart, and comm. kernels must share SMs with compute. EP comm. makes compute : comm. about 1:1. The source is this cluster setup, not a GShard limit (V3 §3.2.2); the paper cites GShard only as EP’s origin'],
    ['i', 'Capping a token’s nodes at 4, sending once over IB to the same-index GPU on each target node, then forwarding by NVLink inside the node cuts IB traffic and overlaps both transfers, <b class="g">saturating both links with 20 SMs</b>']],
  foot: foot(V3P + ' §2.1.2 Node-Limited Routing, §3.2.2, §4.2. ' + tex(String.raw`s_{i,t}`) + ': affinity of token t and expert i, ' + tex(String.raw`K_r`) + ': number of routed experts chosen, M: max nodes. 256 routed experts spread evenly over 64 GPUs in 8 nodes.') });
{
  const panel = (v3) => { let s = '';
    [['Node A', 0], ['Node B', 200]].forEach((n) => { s += B(0, n[1], 440, n[1] ? 120 : 84, 'var(--soft2)', 'var(--card)', 10) + T(-12, n[1] + 46, n[0], { a: 'end', z: 15, b: 800, c: 'mute' });
      R(4).map((k) => { const tg = n[1] && k > 0, src = !n[1] && k === 1; s += B(20 + k * 104, n[1] + 18, 88, 46, tg ? BLUE : src ? 'var(--ink)' : 'var(--soft2)', tg ? 'var(--bs)' : 'var(--soft)', 6) + T(64 + k * 104, n[1] + 48, 'GPU ' + k, { z: 14, b: 800, c: tg ? 'blue' : 'ink' }); }); });
    const IB = (x2) => AR(168, 66, x2, 216, SUB, 3);
    if (!v3) s += IB(168) + IB(272) + IB(376) + T(470, 150, 'IB × 3', { a: 'start', z: 16, b: 800, c: 'amber' });
    else s += IB(168) + poly([[168, 266], [168, 300], [272, 300]], BLUE, 3) + AR(272, 300, 272, 268, BLUE, 3) + poly([[272, 300], [376, 300]], BLUE, 3) + AR(376, 300, 376, 268, BLUE, 3)
      + T(470, 150, 'IB × 1', { a: 'start', z: 16, b: 800, c: 'amber' }) + T(470, 300, 'NVLink × 2', { a: 'start', z: 16, b: 800, c: 'blue' });
    return s; };
  let sm = '';
  R(132).forEach((i) => { const c = i % 12, r = Math.floor(i / 12); sm += '<rect x="' + c * 26 + '" y="' + r * 22 + '" width="22" height="18" rx="3" style="fill:' + (i < 20 ? SUB : 'var(--soft2)') + ';fill-opacity:' + (i < 20 ? .8 : 1) + '"/>'; });
  slides.push({ part: 'p4', sub: 'DeepSeek-V3 EP comm.: 2-stage dispatch', short: 'V3 dispatch',
    title: 'One IB send to the same-index GPU, NVLink fan-out,\nand **20 SMs saturate both links**', cues: [],
    foot: foot('DeepSeek-V3 §3.2.2 · §3.5.1. The figure is conceptual (reduced to 4 GPUs per node; real nodes have 8 H800). A token on node A GPU 1 goes to experts on node B GPUs 1 · 2 · 3. Warp counts adapt dynamically to the actual load.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'Sending one token to three experts on node B' }, inner(80, 76, 500, 18, 'Each sent over IB separately', 'b5 m') + svs(120, 120, 560, 330, .82, panel(false))
        + inner(640, 76, 500, 18, 'V3: IB once to same-index GPU → <b class="g">NVLink inside</b>', 'b5') + svs(680, 120, 560, 330, .82, panel(true))
        + inner(40, 430, 1100, 19, 'IB traffic scales only with the number of nodes, and data arriving over IB is forwarded by NVLink at once, so both links run concurrently', 'b5'))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .3, head: 'Comm. SMs of 132 (H800)' }, svs(46, 80, 312, 264, 1.2, sm) + inner(36, 412, 400, 19, '<b class="g">20</b> split into 10 comm. channels with warp specialization', 'b5') + inner(36, 476, 400, 18, 'dispatch: IB send · IB→NVLink forward · NVLink receive / combine: the reverse + accumulation', 'b5 m')) });
}
{
  const X0 = 280, Wd = 860, X = (v) => X0 + v / 170 * Wd;
  const R4 = [['EP8 dispatch · NVLink', 153], ['EP8 combine · NVLink', 158], ['EP16 dispatch · RDMA', 43], ['EP64 dispatch · RDMA', 51]];
  let s = '';
  R4.forEach((r, i) => { s += hbar(X0, 44 + i * 62, Wd, 42, r[1], 170, i < 2 ? BLUE : 'var(--mute)', r[0], r[1] + ' GB/s (max about ' + (i < 2 ? 160 : 50) + ')'); });
  const ns = NS([['e', '<b class="g">No controlled comparison</b>. Headline (DeepEP V1, H800 · CX7 400 Gb/s, 4,096 tokens, hidden 7,168, top-8, FP8 dispatch · BF16 combine): intra-node EP8 dispatch 153 GB/s · combine 158 GB/s, inter-node EP16–64 43–58 GB/s. Low-latency (128 tokens): EP8 dispatch 77 µs, EP256 194 µs. V2 claims up to 1.3× peak and up to 4× fewer SMs than V1 (V3-style training SMs 24 → 4–6). Hybrid-EP, same principle, dispatches H100 EP64 in 4,626 vs 9,164 µs for all-to-all (Megatron Core Table 7)'],
    ['l', 'Comm. takes 20 of the H800’s 132 SMs, cutting compute throughput while tensor cores idle, so the paper asks for hardware that moves comm. off SMs. Even at full bandwidth all-to-all stays on the critical path. Megatron-Core measures it at 30–40% of an iteration for DeepSeek-V3 EP64 even with DeepEP, and DeepEP’s 20 SMs cut GEMM efficiency by about 20%']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'DeepSeek-V3 EP comm.: evidence and limits', short: 'V3 evidence',
    title: 'DeepEP reaches the NVLink · RDMA bandwidth limits,\nbut **gives 20 SMs to comm.**', cues: [],
    foot: foot(ref('github deepseek-ai/DeepEP README', 'https://github.com/deepseek-ai/DeepEP') + ': V1 numbers from commit 567632dd59, V2 numbers from commit b306af06af ("Introducing EPv2"). The README notes the implementation may differ slightly from the paper. Max bandwidth (about 160 · 50 GB/s) is from the README’s measurement conditions. V2.5 removed V1; the current version is V2.6.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Bottleneck bandwidth of DeepEP V1 normal kernels' }, svs(80, 60, 1400, 310, Math.min(1, (ch - 70) / 310), s)) + ns.html });
}

/* ---------- PART 5 EP overlap ---------- */
mapSlide(MAPCFG, 'p5', 5, 'The EP overlap branch hides **all-to-all behind compute**\nat ever finer grain', 'Overlap map');
{
  const base = [], mg = [];
  R(4).forEach((i) => { const t = i * 5; base.push([0, t, 1, 'F' + (i + 1), 'F'], cm(1, t + 1, 1, 'a2a'), cm(1, t + 2, 1, 'a2a'), [0, t + 3, 2, 'B' + (i + 1), 'B']); });
  mg.push([0, 0, 1, 'F1', 'F'], cm(1, 1, 1, 'a2a'));
  R(3).forEach((k) => { const t = 2 + k * 3; mg.push([0, t, 1, 'F' + (k + 2), 'F'], [0, t + 1, 2, 'B' + (k + 1), 'B'], cm(1, t, 1, 'a2a'), cm(1, t + 1.5, 1, 'a2a')); });
  mg.push(cm(1, 11, 1, 'a2a'), [0, 12, 2, 'B4', 'B']);
  const a = tl({ lanes: ['compute', 'comm.'], T: 20, u: 52, rh: 38, lw: 80, segs: base, end: 20 }), b = tl({ lanes: ['compute', 'comm.'], T: 20, u: 52, rh: 38, lw: 80, segs: mg, end: 14 });
  slides.push({ part: 'p5', sub: 'Megatron-Core overlap: problem and insight', short: 'MCM overlap',
    title: 'All-to-all is 30–40% of an iteration even with DeepEP,\nso **adjacent micro-batches’ FWD and BWD are merged**', cues: [],
    foot: foot(paper('Scalable Training of Mixture-of-Experts Models with Megatron Core', 2026, '2603.07685') + ' §4.2.3. The timeline is conceptual (last stage, m = 4, F 1 cell · B 2 cells · all-to-all 1 cell). Backward MLP is split into weight gradient (W/mlp) and data gradient (D/mlp), and W/mlp hides the backward dispatch together with F/mlp.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'FWD and BWD on the last 1F1B stage' }, inner(40, 76, 1100, 18, 'baseline: compute waits for all-to-all (a2a) → 20 cells', 'b5 m') + svs(30, 106, 1100, 96, 1, a)
        + inner(40, 236, 1100, 18, 'FWD-BWD merge: <b class="g">adjacent micro-batches like F2 and B1 form one unit</b>, comm. goes behind the other’s compute → 14 cells', 'b5') + svs(30, 266, 1100, 96, 1, b)
        + inner(40, 400, 1100, 18, 'Separate compute and comm. streams. The a2a of the first FWD (F1) and last BWD (B4) have no partner and stay exposed. FWD-FWD merging doubles peak activation, so FWD-BWD was chosen', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'Even at full bandwidth with DeepEP · HybridEP, all-to-all stays on the critical path: 30–40% of an iteration for DeepSeek-V3 EP64. Cross-node EP comm. is about half of layer time and neighboring GEMMs are too short to hide it. DualPipe solves this but with a complex schedule (MCM §4.2.3)'],
        ['i', 'All-to-all hides if enough independent work fills the overlap window, so merging <b class="g">forward and backward of two adjacent micro-batches into one unit</b> in standard 1F1B hides one side’s comm. behind the other’s compute, with no extra memory']]) });
}
{
  const br = hbar(260, 10, 700, 46, 35, 40, SUB, 'DeepEP only', '30–40%') + hbar(260, 76, 700, 46, 5, 40, NEW, '+ FWD-BWD · W/D split', 'under 5%');
  const ns = NS([['e', 'Controlled comparison (DeepSeek-V3, H100, same training, baseline vs 1F1B FWD-BWD + W/D split): EP comm. after DeepEP falls from 30–40% of an iteration to <b class="g">under 5%</b>, overlapping 93% of expert comm. latency. With dispatcher · overlap · interleaved PP · flexible VPP, all-to-all is under 10%. Vs DualPipeV only qualitative (1F1B faster at large VPP, gap shrinks at large PP · micro-batch; numbers unverified)'],
    ['l', 'All-to-all of the first FWD and last BWD stays exposed. SMs reserved for all-to-all lower GEMM efficiency (about 20% for DeepEP’s 20 SMs); gains depend on micro-batch count and all-to-all share. With comm. hidden, the wall of small expert GEMMs and host overhead appears']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'Megatron-Core overlap: evidence and limits', short: 'MCM evidence',
    title: 'EP comm. share drops from 30–40% to under 5%,\nbut **the first FWD and last BWD stay exposed**', cues: [],
    foot: foot('Megatron Core MoE report §4.2.3 · §4.2.4. In the bars above, 35 draws the middle of the 30–40% range and 5 the upper bound of "under 5%".'),
    body: cardS({ x: 120, y: 352, w: 1180, h: ch, d: .2, head: 'DeepSeek-V3 · H100: EP comm. share of an iteration' }, svs(40, 80, 1100, 140, Math.min(1, (ch - 90) / 140), br))
      + cardS({ x: 1325, y: 352, w: 475, h: ch, d: .3, cls: 'gl', head: 'Comm. latency overlapped' }, inner(30, 76, 415, 48, '93%', 'b8 g') + inner(30, 146, 415, 19, 'with dispatcher optimizations', 'b5 m')) + ns.html });
}
{
  const no = tl({ lanes: ['compute', 'comm.'], T: 9, u: 110, rh: 34, lw: 80, segs: [cm(1, 0, 2, 'dispatch'), [0, 2, 4, 'expert GEMM', 'F'], cm(1, 6, 2, 'combine')], end: 8 });
  const ck = tl({ lanes: ['compute', 'comm.'], T: 9, u: 110, rh: 34, lw: 80, segs: [cm(1, 0, 1, 'd1'), [0, 1, 2.4, 'GEMM 1', 'F'], cm(1, 1, 1, 'd2'), [0, 3.4, 2.4, 'GEMM 2', 'F'], cm(1, 3.4, 1, 'c1'), cm(1, 5.8, 1, 'c2')], end: 6.8 });
  const cm2 = tl({ lanes: ['compute', 'comm.'], T: 9, u: 110, rh: 34, lw: 80, segs: [cm(1, 0, .3, ''), [0, .3, 4, 'expert GEMM (fused kernel)', 'F'], cm(1, .3, 4, 'per-tile dispatch · combine'), cm(1, 4.3, .3, '')], end: 4.6 });
  slides.push({ part: 'p5', sub: 'Comet: problem and insight', short: 'Comet',
    title: 'Overlapping by chunks lowers GEMM efficiency,\nso **splitting shared tensors overlaps inside one kernel**', cues: [],
    foot: foot(paper('Comet: Fine-grained Computation-communication Overlapping for Mixture-of-Experts', 2025, '2502.19811') + ' v3. The timeline is conceptual (one MoE layer, lengths not to scale). Comet splits the fused kernel’s thread blocks into comm. producers and compute consumers and tunes their ratio to the input shape.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'One MoE layer: receive → expert compute → send' }, inner(40, 72, 1100, 17, 'no overlap', 'b5 m') + svs(30, 98, 1100, 90, 1, no)
        + inner(40, 200, 1100, 17, '2 chunks (Tutel · FasterMoE style): piece GEMMs slow down, 2.4 + 2.4 > 4, and the first receive and last send stay exposed', 'b5 m') + svs(30, 226, 1100, 90, 1, ck)
        + inner(40, 328, 1100, 17, 'Comet: <b class="g">keeps one GEMM</b> and exchanges data per tile inside the same kernel', 'b5') + svs(30, 354, 1100, 90, 1, cm2))
      + NC(1325, 352, 475, 588, [['p', 'On 8 H800 with Megatron-LM, Mixtral-8x7B · Qwen2-MoE · Phi3.5-MoE spend on average 47% of the forward on inter-device comm. Chunked pipelining (Tutel · FasterMoE) loses GEMM efficiency as chunks shrink and leaves the first receive · last send exposed. Source: Comet’s own measurement (Fig. 1), not GShard'],
        ['i', 'An MoE layer is two producer-consumer pipelines (comm. → compute, compute → comm.) linked by shared tensors, so <b class="g">splitting those tensors and reordering compute</b> overlaps comm. finely in one fused kernel without losing GEMM efficiency']]) });
}
{
  const br = hbar(230, 10, 700, 44, 86.5, 100, NEW, 'Comet', '86.5%') + hbar(230, 66, 700, 44, 68.6, 100, 'var(--mute)', 'Tutel', '68.6%') + hbar(230, 122, 700, 44, 29.2, 100, 'var(--mute)', 'FasterMoE', '29.2%') + hbar(230, 178, 700, 44, 0, 100, 'var(--mute)', 'Megatron-TE', 'no overlap');
  const ns = NS([['e', 'Controlled comparison (only the MoE layer swapped in Megatron-LM, 8 H800 NVLink): end-to-end latency −34.1% vs Megatron-Cutlass, −42.6% vs Megatron-TE, −44.4% vs FasterMoE, −31.8% vs Tutel; <b class="g">86.5%</b> of comm. hidden (FasterMoE 29.2%, Tutel 68.6%). Headline: 1.96× per MoE layer, 1.71× end-to-end, 1.19–1.46× on 8 PCIe L20'],
    ['l', 'No limitations section; single-node 8 GPUs only, inter-node EP unmeasured. Latency grows with load imbalance; split points need per-shape tuning. DeepSeek-V4: Comet overlaps Dispatch–Linear-1 and Linear-2–Combine apart, only 1.42× in theory']], [940, 740]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'Comet: evidence and limits', short: 'Comet evidence',
    title: 'It hides 86.5% of comm. in the same Megatron-LM,\nbut **was measured only on a single 8-GPU node**', cues: [],
    foot: foot('Comet §5.2 Fig. 9 · §5.3 · §5.4 Fig. 14, abstract. The paper reports production deployment at 10,000-GPU scale (external adoption unverified).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Share of comm. latency hidden behind compute (8 H800, average)' }, svs(300, 70, 1100, 230, Math.min(1, (ch - 80) / 230), br)) + ns.html });
}
{
  const U = { T: 9, u: 110, rh: 32, lw: 80 };
  const nv = tl(Object.assign({ lanes: ['compute', 'comm.'], segs: [cm(1, 0, 2, 'Dispatch'), [0, 2, 2, 'L1', 'F'], [0, 4, .6, 'Act', 'F'], [0, 4.6, 2, 'L2', 'F'], cm(1, 6.6, 2, 'Combine')], end: 8.6 }, U));
  const co = tl(Object.assign({ lanes: ['compute', 'comm.'], segs: [cm(1, 0, 2, 'Dispatch'), [0, .8, 2, 'L1', 'F'], [0, 2.8, .6, 'Act', 'F'], [0, 3.4, 2, 'L2', 'F'], cm(1, 4, 2, 'Combine')], end: 6.05 }, U));
  const wv = [cm(1, 0, .15, '')]; R(3).forEach((k) => { const t = .15 + k * 1.36; wv.push([0, t, .58, 'L1', 'F'], [0, t + .58, .2, '', 'F'], [0, t + .78, .58, 'L2', 'F']); });
  wv.push(cm(1, .2, .7, 'D2'), cm(1, .95, .6, 'D3'), cm(1, 1.75, .6, 'C1'), cm(1, 3.1, .6, 'C2'), cm(1, 4.23, .25, ''));
  const wa = tl(Object.assign({ lanes: ['compute', 'comm.'], segs: wv, end: 4.48 }, U));
  slides.push({ part: 'p5', sub: 'MegaMoE: problem and insight', short: 'MegaMoE',
    title: 'Comet overlaps two phases apart, 1.42× in theory,\nso MegaMoE **streams experts in waves in one kernel**', cues: [],
    foot: foot(paper('DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence', 2026, '2606.19348') + ' §3.1 Fig. 5. Bar lengths are conceptual (matched to theoretical speedup); speedup values from the paper (V4-Flash setting, vs naive). L1 · L2: Linear-1 · Linear-2 GEMM, Act: SwiGLU + FP8 cast, D · C: per-wave dispatch · combine. Dispatch pulls activations from remote GPUs.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'One MoE layer: Dispatch → L1 → Act → L2 → Combine' }, inner(40, 72, 1100, 17, 'naive: comm. and compute in sequence', 'b5 m') + svs(30, 98, 1100, 86, 1, nv)
        + inner(40, 196, 1100, 17, 'Comet: overlaps Dispatch–L1 and L2–Combine separately → 1.42× in theory', 'b5 m') + svs(30, 222, 1100, 86, 1, co)
        + inner(40, 320, 1100, 17, '3 waves: <b class="g">computing the current wave · receiving the next · sending finished experts at once</b> → 1.92× in theory', 'b5') + svs(30, 346, 1100, 86, 1, wa))
      + NC(1325, 352, 475, 588, [['p', 'EP’s complex inter-node comm. puts heavy demands on interconnect bandwidth and latency. The previous method, Comet, overlaps Dispatch with Linear-1 and Linear-2 with Combine separately: 1.42× theoretical speedup in the DeepSeek-V4-Flash setting (source: V4 Fig. 5, not Comet’s limitations section)'],
        ['i', 'Within one MoE layer total comm. time is shorter than compute, so fusing comm. and compute into one pipelined kernel leaves compute as the bottleneck and keeps performance at lower bandwidth. <b class="g">Splitting experts into waves</b> starts compute as soon as a wave’s tokens arrive']]) });
}
{
  const br = hbar(180, 10, 380, 44, 1.73, 2, BLUE, 'general inference', '1.50–1.73×') + hbar(180, 70, 380, 44, 1.96, 2, NEW, 'latency-sensitive', 'up to 1.96×');
  const ns = NS([['e', 'Controlled comparison (vs non-fused baseline, setup unverified): 1.50–1.73× for general inference on NVIDIA GPUs and Ascend NPUs, up to <b class="g">1.96×</b> for latency-sensitive RL rollout · fast agent serving. Theoretical (V4-Flash) vs naive: Comet 1.42×, this 1.92×. No training measurement in §3.1'],
    ['l', 'Full overlap needs C/B ≤ 2d; maxing compute · memory · network at once causes power throttling. High inter-GPU signal latency forced pull over push, and SwiGLU’s exp · division stalls the GEMM pipeline, so a cheaper activation is proposed. Evidence: inference only']], [900, 780]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'MegaMoE: evidence and limits', short: 'MegaMoE evidence',
    title: 'Compute : comm. ratio, not bandwidth, decides overlap,\nand **inference gained 1.50–1.73×**', cues: [],
    foot: foot('DeepSeek-V4 §3.1 "Observations and Proposals" · "Performance and Open-Sourced Mega-Kernel". C: peak compute throughput, B: interconnect bandwidth, h: hidden, d: expert intermediate dim. V4-Pro: 6hd FLOPs (SwiGLU gate · up · down) vs 3h bytes (FP8 dispatch + BF16 combine) per token-expert pair. 6.1 TFLOP/s per 1 GB/s. Implemented as the MegaMoE kernel in DeepGEMM. The bar draws 1.73.'),
    body: cardS({ x: 120, y: 352, w: 940, h: ch, d: .2, cls: 'gl', head: 'Condition to hide all comm. (V4-Pro)' }, at(40, 90, tx(tex(String.raw`\dfrac{C}{B} \le \dfrac{V_{\text{comp}}}{V_{\text{comm}}} = \dfrac{6hd}{3h} = \boxed{\class{g}{2d = 6144}}\ \text{FLOPs/Byte}`), 30))
        + inner(40, 220, 860, 19, 'Bandwidth beyond this ratio is not the bottleneck, so the paper suggests matching the balance point rather than growing bandwidth unconditionally', 'b5'))
      + cardS({ x: 1080, y: 352, w: 720, h: ch, d: .3, head: 'Speedup vs non-fused baseline' }, svs(10, 80, 700, 120, Math.min(.95, (ch - 90) / 120), br)) + ns.html });
}
{
  const G4 = [['Comm. path · scope', [['DeepSpeed-MoE (2022)', 'EP all-to-all latency grows linearly with devices (inference, small batch) / 2-stage intra- → inter-node all-to-all cuts hops O(p) → O(G + p/G) (2× volume)'],
      ['Parallel Folding (2025)', 'EP is a subgroup of DP, forcing the same mapping as attention / decouples attention and MoE to share only PP, folding comm. groups inside NVLink'],
      ['Hybrid-EP (NVIDIA)', 'permutation copies tokens top-k times, duplicating traffic / token-based dispatch, RDMA to the same index then intra-node forward, reduction fused into combine']]],
    ['Comm. libraries', [['UCCL-EP (2025)', 'GPU-initiated RDMA requires vertical GPU · NIC integration, hurting portability / a CPU proxy issues GPUDirect RDMA for the GPU'],
      ['NCCL GIN (2025)', 'host-initiated comm. adds CPU coordination overhead when tightly interleaved with compute / in the NCCL 2.28 Device API the GPU issues RDMA directly (DeepEP V2’s backend)']]],
    ['Overlap · load', [['Tutel (2022)', 'expert load varies up to 4.38× during training / switches parallelism and pipelining degree every iteration at no cost'],
      ['MegaScale-MoE (2025)', 'efficiency drops at scale / comm.-efficient per-layer parallelism, overlap within · between operators, comm. compression (352B, 1,440 Hopper, 1.88× vs Megatron-LM)'],
      ['EPLB (2025)', 'uneven expert load unbalances GPUs / replicates heavy experts and places the same group on the same node']]],
    ['Expert compute', [['MegaBlocks (2022)', 'capacity drops tokens or wastes compute on padding / recasts expert compute as block-sparse ops so no token is dropped (dropless)']]]];
  slides.push({ part: 'p5', sub: 'Selected papers of the EP branch', short: 'EP selected',
    title: 'Follow-up EP work changes comm. paths and libraries\nor **refines load balance and expert compute**', cues: [],
    foot: foot('Each row: paper (year), where it was stuck / key insight. DeepSpeed-MoE arXiv:2201.05596, Parallel Folding arXiv:2504.14960, UCCL-EP arXiv:2512.19849, NCCL GIN arXiv:2511.15076, Tutel arXiv:2206.03382, MegaScale-MoE arXiv:2505.11432, MegaBlocks arXiv:2211.15841. Hybrid-EP: Megatron Core MoE report (arXiv:2603.07685) §4.2.2; EPLB: ' + ref('github deepseek-ai/EPLB', 'https://github.com/deepseek-ai/eplb') + '.'),
    body: G4.map((g, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 588, d: .2 + i * .1, cls: i === 0 ? 'gl' : '', head: g[0] },
      g[1].map((q, k) => { const y = 74 + k * 168; return (k ? '<div class="abs" style="left:24px;right:24px;top:' + (y - 12) + 'px;border-top:1.5px solid var(--line)"></div>' : '') + inner(24, y, 360, 18, q[0], 'b8') + inner(24, y + 30, 360, 18, q[1], 'b5'); }).join(''))).join('') });
}

/* ---------- PART 6 정리 ---------- */
{
  const R5 = [['Method', 'What changed', 'bubble', 'activation per stage', 'Same branch (selected)'],
    ['GPipe (2018)', 'm micro-batches + flush', '(p − 1)/m', 'm', '—'],
    ['1F1B (2018 · 2020)', 'alternate forward · backward', '(p − 1)/m', '≤ p', 'PipeOffload'],
    ['Interleaved 1F1B (2021)', 'v non-contiguous chunks', '(1/v) · (p − 1)/m', 'above 1F1B (measured)', '—'],
    ['Zero Bubble (2023)', 'backward into B · W', 'ZB-H2: 0 (T_F = T_B = T_W)', 'H1 p, H2 2p − 1', 'Controllable Memory'],
    ['DualPipe (2024)', 'bidirectional + chunk-pair overlap', 'factor PP/2 − 1', 'PP + 1, parameter 2×', 'Chimera · DualPipeV']];
  slides.push({ part: 'p6', sub: 'Summary ① PP', title: 'The PP branch cut the bubble from (p − 1)/m to near 0\nand **paid for it in memory**', short: 'Summary PP', cues: [],
    foot: foot('p: stages, m: micro-batches, v: chunks. Bubbles for GPipe · 1F1B · Interleaved are ratios to ideal time; for Zero Bubble · DualPipe, per-stage idle-time formulas (Cost grid slide). Interleaved memory measured in Zero Bubble Table 4.'),
    body: table(120, 352, [330, 340, 360, 300, 310], R5, 84, 19, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R5 = [['Method', 'Comm. cut or hidden', 'Evidence (conditions)', 'Remaining limits', 'Same branch (selected)'],
    ['GShard (2020)', 'expert split + token all-to-all', '600B, 2,048 chips, 4 days (uncontrolled)', 'all-to-all share 16% → 36%', 'MegaBlocks'],
    ['DeepSeek-V3 EP comm. (2024)', '4-node cap + 2-stage IB → NVLink', 'NVLink 153, RDMA 43–58 GB/s (uncontr.)', '20 SMs, critical path', 'DeepSpeed-MoE · Hybrid-EP · UCCL-EP · NCCL GIN · EPLB'],
    ['Megatron-Core overlap (2026)', 'merges adjacent 1F1B FWD-BWD', '30–40% → under 5% (H100)', 'first FWD · last BWD', 'Parallel Folding · MegaScale-MoE'],
    ['Comet (2025)', 'split shared tensors, fused kernel', '86.5% of comm. hidden (8 H800)', 'single node only', 'Tutel'],
    ['MegaMoE (2026)', 'expert wave pipeline in one kernel', 'inference 1.50–1.73× (base unverified)', 'C/B ≤ 2d, power, inf. only', '—']];
  slides.push({ part: 'p6', sub: 'Summary ② EP', title: 'The EP branch first cut all-to-all volume, then\n**hid it behind compute in ever finer pieces**', short: 'Summary EP', cues: [],
    body: table(120, 352, [330, 340, 380, 270, 320], R5, 84, 18, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R6 = [['Method', 'bubble (per stage)', 'activation', 'parameter', 'PP comm.'],
    ['1F1B', tex(String.raw`(p-1)(F+B)`), 'p', '1×', '1×'],
    ['Interleaved 1F1B', tex(String.raw`(p-1)(F+B)/v`), 'above 1F1B', '1×', 'v×'],
    ['ZB-H1 (= ZB1P)', tex(String.raw`(p-1)(F+B-2W)`), 'p', '1×', '1×'],
    ['ZB-H2', tex(String.raw`(p-1)(F+B-3W)`), '2p − 1', '1×', '1×'],
    ['DualPipe', tex(String.raw`(\tfrac{p}{2}-1)(F\&B+B-3W)`), 'p + 1', '2×', '1×'],
    ['DualPipeV (same device count)', tex(String.raw`\tfrac{p-1}{2}(F\&B+B-3W)`), 'p + 1/2', '1×', '2×']];
  slides.push({ part: 'p6', sub: 'Cost grid', title: 'Each term removed from the bubble formula\n**cost more activation or parameters**', short: 'Cost', cues: [],
    foot: foot('B is the whole backward (input + weight), as in DeepSeek-V3 Table 2. ZB paper formulas ' + tex(String.raw`(p-1)(T_F+T_B-T_W)`) + ' · ' + tex(String.raw`(p-1)(T_F+T_B-2T_W)`) + ' with ' + tex(String.raw`B = T_B + T_W`) + ' substituted. Activation in units of one micro-batch’s activation. DualPipeV from Sea AI Lab Table 1 (same device count).'),
    body: table(120, 352, [360, 480, 280, 240, 240], R6, 72, 19, (i, j) => (j === 2 || j === 3) && i > 0, .2) });
}
{
  const R4 = [['Where', 'Methods used', 'Evidence'],
    ['Megatron-Core', 'interleaved VPP · Flexible Asymmetric VPP, 1F1B all-to-all overlap (FWD-BWD merge), DeepEP · HybridEP dispatcher, Parallel Folding', 'Megatron Core MoE report §4.2'],
    ['DeepSeek', 'V4 still uses DualPipe 1F1B overlapping, adapted for mHC; DualPipeV in the DualPipe repo; MegaMoE kernel released in DeepGEMM', 'DeepSeek-V4 §3.4.2 · §3.1, DualPipe README'],
    ['DeepEP', 'V2 (NCCL Gin backend); V1 fully removed in V2.5; currently V2.6', ref('DeepEP README', 'https://github.com/deepseek-ai/DeepEP')],
    ['Comet', 'The paper reports production deployment at 10,000-GPU scale (external adoption unverified)', 'Comet abstract']];
  slides.push({ part: 'p6', sub: 'Adoption in 2026', title: 'In 2026 Megatron-Core and DeepSeek\n**overlap all-to-all inside the schedule**', short: 'Adoption 2026', cues: [],
    body: table(120, 352, [260, 1000, 380], R4, 110, 19, (i, j) => j === 1 && i < 3 && i > 0, .2) });
}
{
  const C = [['Long context', 'Splitting attention activations as sequences grow remains outside PP · EP', 'Parallelism C (CP)'],
    ['Compose · automate', 'Choosing sizes and placement of PP · EP · TP · DP · CP together (Parallel Folding separates attention and MoE mappings)', 'Parallelism C'],
    ['Efficiency wall', 'Once comm. is hidden, small expert GEMMs and host overhead appear (Megatron Core §4.2.4)', 'Open problems'],
    ['Hardware balance', 'C/B balance point, power throttling, push signaling latency, SwiGLU cost (DeepSeek-V4 §3.1)', 'Open problems']];
  slides.push({ part: 'p6', sub: 'Limits and the next lineage', title: 'Long context and composing axes go to Parallelism C,\nand **hiding comm. exposes a compute-efficiency wall**', short: 'Limits', cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 380, d: .2 + i * .1, cls: i < 2 ? 'gl' : '', head: c[0] },
      inner(30, 84, 345, 20, c[1], 'b5') + '<div class="abs" style="left:30px;right:30px;top:260px;border-top:1.5px solid var(--line)"></div>' + inner(30, 284, 345, 20, '→ ' + c[2], 'b7 ' + (i < 2 ? 'g' : 'm')))).join('') });
}
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [], body: el({ cls: 'end-t' }, 'End') });
window.DECK = { parts: PARTS, slides };
