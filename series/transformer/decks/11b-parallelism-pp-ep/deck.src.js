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
/* 타임라인 막대 색: 계산 F 검정, B 회색, W 호박색(B deck 추가), 통신은 옮기는 상태의 색(P 파라미터, G gradient, A activation) */
const TC = { F: 'var(--ink)', B: 'var(--mute)', W: SUB, P: BLUE, G: SUB, A: 'var(--dim)' };
const tl = (o) => gantt(Object.assign({}, o, { segs: o.segs.map((q) => [q[0], q[1], q[2], q[3], TC[q[4]] || q[4], q[5]]) }));
/* 범례 한 줄: [상태, 이름] */
const legend = (x, y, items, gap) => items.map((it, i) => blk(x + i * (gap || 230), y, 34, 24, it[0]) + T(x + i * (gap || 230) + 44, y + 19, it[1], { a: 'start', z: 17, b: 700 })).join('');
const LG4 = [['P', '파라미터'], ['G', 'gradient'], ['O', 'optimizer 상태'], ['A', 'activation']];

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
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: 'PP schedule' },
  { id: 'p3', tag: 'PART 3', name: 'DualPipe' },
  { id: 'p4', tag: 'PART 4', name: 'EP 통신' },
  { id: 'p5', tag: 'PART 5', name: 'EP overlap' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 위: pipeline 한 iteration(stage 분할 → micro-batch → F · B 순서 → backward → flush), 아래: 각 stage 안의 MoE 층(EP). 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  split: [20, 160, 170, 40, 'stage 분할', [2]], mb: [220, 160, 150, 40, 'micro-batch', [2]], fb: [400, 160, 150, 40, 'F · B 순서', [2, 3, 5]], bwd: [580, 160, 150, 40, 'backward', [2]], step: [760, 160, 170, 40, 'flush · step'],
  chunk: [400, 232, 150, 40, 'chunk v개', [2, 3], 1, '일부 schedule만'],
  router: [20, 430, 120, 40, 'router'], node: [170, 430, 130, 40, 'node 제한', [4], 1], disp: [330, 430, 190, 40, 'dispatch A2A', [3, 4, 5], 0, 'all-to-all, GPU 사이'], exps: [550, 430, 160, 40, 'expert GEMM', [4, 5], 0, 'GPU마다 expert 일부'],
  comb: [740, 430, 190, 40, 'combine A2A', [3, 4, 5]] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 PP schedule', 'micro-batch, F · B 순서, B · W 분리'], [3, 'PART 3 DualPipe', '양방향 chunk 쌍 안에서 all-to-all을 숨김'], [4, 'PART 4 EP 통신', 'expert 분산 all-to-all, node 4개 제한'], [5, 'PART 5 EP overlap', 'all-to-all을 F · B나 GEMM과 겹침']],
  2: [['GPipe', ['split', 'mb'], 'layer를 stage로, batch를 micro-batch m개로'], ['1F1B', ['fb'], 'forward · backward를 번갈아 p개로 묶음'], ['Interleaved 1F1B', ['fb', 'chunk'], '비연속 chunk v개로 나눠 bubble 1/v'], ['Zero Bubble', ['bwd'], 'backward를 B · W로 나눠 W로 빈칸을 메움']],
  3: [['DualPipe', ['fb', 'chunk', 'disp', 'comb'], '양 끝에서 넣고 F · B chunk 쌍에서 통신 숨김']],
  4: [['GShard', ['exps', 'disp', 'comb'], 'expert를 장치에 나누고 all-to-all로 보냄'], ['DeepSeek-V3 EP 통신', ['node', 'disp'], 'token당 node 4개, IB → NVLink 2단']],
  5: [['Megatron-Core overlap', ['fb', 'disp', 'comb'], '이웃 micro-batch의 FWD와 BWD를 합쳐 숨김'], ['Comet', ['disp', 'exps', 'comb'], '공유 tensor를 나눠 한 kernel 안에서 겹침'], ['MegaMoE', ['exps', 'disp', 'comb'], 'expert를 wave로 나눠 한 kernel에서 흘림']] };
/* 고정 선: 위 상자는 pipeline 한 iteration, 아래 상자는 stage 하나 안의 MoE 층 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(0, 96, 1250, 220, 'var(--line)', 'var(--soft)', 16) + T(16, 122, 'pipeline 한 iteration: stage마다 GPU 하나', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [[190, 219], [370, 399], [550, 579], [730, 759]].map(([a, b]) => ar(a, 180, b, 180)).join('') + dl(475, 200, 475, 232)
    + B(0, 360, 1250, 200, 'var(--mute)', 'none', 14, true) + T(16, 386, 'MoE 층 하나 안: expert가 GPU마다 나뉨 (EP)', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [[140, 169], [300, 329], [520, 549], [710, 739]].map(([a, b]) => ar(a, 450, b, 450)).join('') + ar(930, 450, 960, 450) + T(972, 457, 'y', { a: 'start', z: 19, b: 800 })
    + dl(1000, 316, 1000, 360) + T(1012, 345, '각 stage 안의 MoE 층', { a: 'start', z: 15, b: 700, c: 'mute' }); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1290, ny: 330, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음. A2A = all-to-all.', '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음. A2A = all-to-all.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Parallelism B: Pipeline / Expert', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Parallelism B<br>Pipeline / Expert')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'GPipe에서<br>DeepSeek-V4 MegaMoE까지') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['PP 갈래', 'GPipe → 1F1B → Interleaved 1F1B → Zero Bubble', 'layer를 stage로 나누고 micro-batch로 빈 시간(bubble)을 줄이다가, backward를 B · W로 나눠 남은 bubble을 W로 메움', ''],
    ['두 갈래가 만나는 자리', 'DualPipe (DeepSeek-V3)', 'Zero Bubble의 B · W 분리를 부품으로 써서 PP schedule과 EP all-to-all 겹치기를 한 schedule에 담음', 'gl'],
    ['EP 갈래', 'GShard → DeepSeek-V3 EP 통신 → Megatron-Core overlap · Comet → MegaMoE', 'expert를 장치에 나눈 뒤 생긴 token all-to-all을 노드 수로 줄이고, 1F1B · 융합 kernel · wave pipeline으로 계산 뒤에 숨김', ''],
    ['남은 벽', '긴 문맥 · 다차원 조립 · 계산 효율', 'CP와 여러 축 조립은 Parallelism C로, 작은 expert GEMM · host overhead · 전력은 통신을 숨긴 뒤 드러난 벽으로 남음', '']];
  slides.push({ part: 'p1', sub: '결론', title: 'PP는 stage 사이 빈 시간을, EP는 token all-to-all을\n**계산 뒤로 숨기는 쪽으로** 갔습니다', short: '결론', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + (i % 2) * 850, y: 352 + Math.floor(i / 2) * 304, w: 830, h: 284, d: .2 + i * .1, cls: k[3], head: k[0] }, inner(34, 78, 760, 22, k[1], 'b8 ' + (i === 1 ? 'g' : '')) + inner(34, 150, 760, 19, k[2], 'b5'))).join('') });
}
/* 동기 ①: A deck이 넘긴 한계 */
{
  const node = (x, nm, tp) => B(x, 0, 540, 150, 'var(--soft2)', 'var(--card)', 12) + T(x + 270, 30, nm, { z: 17, b: 800 })
    + R(8).map((j) => B(x + 16 + j * 64, 50, 58, 52, tp ? BLUE : 'var(--soft2)', tp ? 'var(--bs)' : 'var(--soft)', 6) + T(x + 45 + j * 64, 82, String(j), { z: 15, b: 800, c: tp ? 'blue' : 'mute' })).join('')
    + T(x + 270, 134, tp ? 'TP 8: NVLink 안에서 all-reduce' : '', { z: 15, b: 700, c: 'blue' });
  const s = node(0, 'DGX A100 노드 0 (A100 80 GB × 8)', true) + node(700, 'DGX A100 노드 1', false)
    + L(545, 76, 695, 76, 'stroke:var(--amber);stroke-width:3;stroke-dasharray:8 6') + T(620, 60, '노드 사이 링크', { z: 15, b: 700, c: 'amber' }) + T(620, 104, 'NVLink보다 느림', { z: 15, b: 700, c: 'amber' });
  const C = [['PP', 'GTP는 PP를 틀 밖(직교)에 두고, global batch가 크거나 all-gather를 숨기지 못하면 PP를 더하라고 씀', 'GTP §2 · §6.3'], ['EP', 'MoE expert 분할은 GTP와 조합되는 축으로 남음', 'GTP §1']];
  slides.push({ part: 'p1', sub: '왜 필요한가 ① A deck이 넘긴 한계', short: '동기 한계',
    title: 'TP는 NVLink 노드 안 20B까지라\n**노드를 넘는 축으로 PP와 EP가** 남았습니다', cues: [],
    foot: foot('TP 한계: ' + paper('Efficient Large-Scale Language Model Training on GPU Clusters Using Megatron-LM', 2021, '2104.04473') + ' §1(DGX A100, A100 80 GB 8장). PP · EP 카드는 Parallelism A의 마지막 장(Generalized TP, arXiv:2611.32057).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 300, d: .2, head: '20B를 넘는 모델을 TP로 노드 밖까지 나누면?' }, svs(70, 76, 1240, 160, 1, s)
        + inner(1340, 84, 300, 19, 'all-reduce가 노드 사이 링크를 지나고, TP가 크면 GEMM이 작아져 GPU 활용이 떨어짐', 'b5'))
      + C.map((c, i) => cardS({ x: 120 + i * 850, y: 672, w: 830, h: 268, d: .3 + i * .1, cls: 'gl', head: 'Parallelism A가 넘긴 숙제: ' + c[0] }, inner(34, 80, 760, 20, c[1], 'b5') + inner(34, 196, 760, 18, '출처: ' + c[2], 'b5 m'))).join('') });
}
/* 동기 ②: PP 비용 모델 */
{
  const nv = tl({ lanes: GL(4), T: 12, u: 52, rh: 34, g: 6, lw: 80, segs: R(4).map((s) => [s, s, 1, 'F', 'F']).concat(R(4).map((s) => [s, 4 + (3 - s) * 2, 2, 'B', 'B'])) });
  const cmp = hbar(190, 10, 520, 46, 4.2, 4.4, 'var(--mute)', 'TP 8', '4.2 GB') + hbar(190, 76, 520, 46, 0.1, 4.4, NEW, 'PP 경계', '0.1 GB');
  slides.push({ part: 'p1', sub: '왜 필요한가 ② PP의 비용 모델', short: 'PP 비용',
    title: 'PP는 stage 경계 activation만 보내 통신이 작지만\n**한 batch를 그냥 나누면 한 stage만** 일합니다', cues: [],
    foot: foot('예시 값: GPT-3 175B 모양 s = 2048, h = 12288, b = 1, fp16, 96층을 8 stage(12층)로. 경계 activation ' + tex(String.raw`bsh\cdot 2 = 50.3`) + ' MB를 forward · backward 한 번씩 = 0.1 GB. TP 8은 층마다 all-reduce 4회(forward 2 · backward 2), 회당 rank 송신 ' + tex(String.raw`2\cdot\tfrac{7}{8}\cdot 50.3 = 88`) + ' MB, ' + tex(String.raw`12 \times 4 \times 88 = 4.2`) + ' GB. 타임라인은 개념도(F 1칸, B 2칸).'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, head: 'stage(12층) 하나가 micro-batch 하나에 보내는 양' }, svs(40, 110, 760, 140, 1, cmp)
        + inner(40, 300, 750, 19, 'TP는 층마다 activation 전체를 all-reduce하고, PP는 <b class="g">stage 경계 activation 하나</b>만 옆 stage로 P2P 전송', 'b5') + inner(40, 420, 750, 18, '그래서 PP는 느린 노드 사이 링크에도 둘 수 있음(PTD-P §3.2 배치 규칙: TP는 노드 안, 그 위는 PP)', 'b5 m'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .3, cls: 'gl', head: '4 stage에 batch 하나를 그냥 나누면' }, svs(30, 100, 700, 180, 1.05, nv)
        + inner(40, 330, 750, 19, '층 사이 순차 의존 때문에 한 시점에 GPU 하나만 일하고, 나머지 <b class="g">3/4이 빈 시간(bubble)</b>', 'b5') + inner(40, 430, 750, 18, '검정 F = forward, 회색 B = backward', 'b5 m')) });
}
/* 동기 ③: EP 비용 모델 */
{
  const c = coll({ pre: (r, j) => ['A', 'E' + j], post: (r, j) => ['A', 'g' + j], op: 'all-to-all (dispatch)', cw: 54, ch: 34, gx: 200 });
  slides.push({ part: 'p1', sub: '왜 필요한가 ③ EP의 비용 모델', short: 'EP 비용',
    title: 'EP는 expert를 나눠 장치당 계산을 묶지만\n**층마다 all-to-all이 두 번** 듭니다', cues: [],
    foot: foot('EP 4 rank 예시. 왼쪽 칸 E<sub>j</sub>: 이 GPU의 token 중 expert j로 가는 몫, 오른쪽 칸 g<sub>j</sub>: GPU j에서 받은 token. 116 = 58 MoE 층 × 2(dispatch · combine), Megatron Core MoE 보고서(arXiv:2603.07685) §4.2.1. 1:1은 DeepSeek-V3(arXiv:2412.19437) §3.2.1.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'expert j가 GPU j에 있을 때 token을 보내는 all-to-all' }, svs(150, 100, 900, 200, 1.05, c)
        + inner(40, 350, 1100, 19, 'GPU r은 자기 token을 갈 expert별로 나눠 보내고, <b class="g">expert r로 오는 token을 모든 GPU에서</b> 받음. 계산 뒤 결과를 같은 길로 돌려보냄(combine)', 'b5') + inner(40, 450, 1100, 18, 'rank당 송신은 A deck의 all-to-all 식 (p − 1)/p · M', 'b5 m'))
      + cardS({ x: 1325, y: 352, w: 475, h: 284, d: .3, head: 'DeepSeek-V3 forward 한 번' }, inner(30, 84, 415, 40, '116번', 'b8 g') + inner(30, 150, 415, 19, '58개 MoE 층마다 dispatch · combine', 'b5'))
      + cardS({ x: 1325, y: 656, w: 475, h: 284, d: .4, head: '노드를 건너는 EP64' }, inner(30, 84, 415, 40, '계산 : 통신 ≈ 1 : 1', 'b8') + inner(30, 150, 415, 19, 'PP 16 · EP 64(8노드) · TP 없이 학습할 때', 'b5')) });
}
/* 계보도: 왼쪽 열 PP, 오른쪽 EP, 가운데 아래 DualPipe. 화살표 라벨 = 앞 방법이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 앞 논문의 남은 한계가 아닌 곳에서 온 문제는 호박색으로 출처를 적고, 부품 관계는 회색 점선으로 그린다 */
{
  const W = 270, H = 58, P = 126, Yr = (r) => 6 + r * P;
  const ST = { pp: ['var(--ink)', 'var(--soft)'], ep: [BLUE, 'var(--bs)'], gt: [NEW, 'var(--gs)'], op: ['var(--soft2)', 'none'] };
  const N = {}, node = (id, x, r, name, sub, k, w) => { const y = Yr(r), ww = w || W; N[id] = { x, y, w: ww }; return B(x, y, ww, H, ST[k][0], ST[k][1], 10, k === 'op') + T(x + ww / 2, y + 25, name, { z: 18, b: 800, c: k === 'op' ? 'mute' : 'ink' }) + T(x + ww / 2, y + 46, sub, { z: 14, b: 500, c: 'mute' }); };
  const s = [['GP', 20, 0, 'GPipe', '2018 · micro-batch pipeline', 'pp'], ['OF', 20, 1, '1F1B', 'PipeDream → PipeDream-Flush', 'pp'], ['IL', 20, 2, 'Interleaved 1F1B', '2021 · Megatron PTD-P', 'pp'], ['ZB', 20, 3, 'Zero Bubble', '2023 · B · W 분리', 'pp'],
    ['CH', 450, 3, 'Chimera', '2021 · 선택 · V3가 대조', 'op'], ['DP', 560, 4, 'DualPipe', '2024 · DeepSeek-V3', 'gt'],
    ['GS', 1160, 0, 'GShard', '2020 · expert 분할 + all-to-all', 'ep'], ['V3', 1010, 1, 'DeepSeek-V3 EP 통신', '2024 · node-limited + DeepEP', 'ep'], ['MC', 1010, 4, 'Megatron-Core overlap', '2026 · 1F1B FWD-BWD 병합', 'ep'],
    ['TU', 1450, 1, 'Tutel · FasterMoE', '선택 · Comet의 baseline', 'op', 210], ['CO', 1380, 2, 'Comet', '2025 · 융합 kernel tile 겹침', 'ep'], ['MM', 1380, 4, 'MegaMoE', '2026 · DeepSeek-V4 wave', 'ep']].map((a) => node.apply(null, a)).join('');
  const bot = (id) => N[id].y + H, mid = (id) => N[id].y + H / 2;
  const EL = (x, y, t, c, a) => T(x, y, t, { a: a || 'start', z: 15, b: 700, c: c || 'mute' });
  const ln = (x1, y1, x2, y2, c, dash) => L(x1, y1, x2, y2, 'stroke:' + c + ';stroke-width:2.4' + (dash ? ';stroke-dasharray:7 5' : ''));
  const dashAR = (x1, y1, x2, y2) => L(x1, y1, x2, y2 - 9, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:7 5') + AR(x2, y2 - 10, x2, y2, 'var(--mute)', 2);
  const xc = 155;
  const e = AR(xc, bot('GP'), xc, N.OF.y - 1, 'var(--ink)', 2.4) + EL(xc + 12, bot('GP') + 24, 'm개 activation을 flush까지 보관') + EL(xc + 12, bot('GP') + 44, 'recompute 필수')
    + AR(xc, bot('OF'), xc, N.IL.y - 1, 'var(--ink)', 2.4) + EL(xc + 12, bot('OF') + 24, 'bubble (p − 1)/m이 GPipe와 같음') + EL(xc + 12, bot('OF') + 44, '줄이려면 m ≫ p(큰 batch)')
    + AR(xc, bot('IL'), xc, N.ZB.y - 1, 'var(--ink)', 2.4) + EL(xc + 12, bot('IL') + 24, 'bubble 1/v, 대신 통신 v배 ·') + EL(xc + 12, bot('IL') + 44, 'peak 메모리 증가, bubble 남음')
    /* Zero Bubble → DualPipe: 부품 */
    + L(xc, bot('ZB'), xc, mid('DP'), 'stroke:var(--mute);stroke-width:2;stroke-dasharray:7 5') + L(xc, mid('DP'), N.DP.x - 10, mid('DP'), 'stroke:var(--mute);stroke-width:2;stroke-dasharray:7 5') + AR(N.DP.x - 11, mid('DP'), N.DP.x - 1, mid('DP'), 'var(--mute)', 2)
    + EL(xc + 12, mid('DP') - 12, '부품(B · W 분리) · 대조(ZB1P bubble)') + EL(xc + 12, mid('DP') + 24, 'DualPipe ①: EP 설정의 계산 : 통신 1:1(V3 §3.2.1)', 'amber')
    + dashAR(N.CH.x + 135, bot('CH'), N.CH.x + 135, N.DP.y)
    /* EP */
    + AR(1205, bot('GS'), 1205, N.V3.y - 1, BLUE, 2.4) + EL(1215, bot('GS') + 24, 'all-to-all 비중이 커짐') + EL(1215, bot('GS') + 44, '뒤 ①: V3 §3.2.2 자기 측정', 'amber')
    + AR(1405, bot('GS'), 1405, N.CO.y - 1, BLUE, 2.4) + EL(1415, bot('GS') + 24, 'all-to-all 비중 16% → 36%(GShard §5.2)') + EL(1415, bot('GS') + 44, '뒤 ①: Comet Fig. 1 · Tutel · FasterMoE', 'amber')
    + dashAR(N.TU.x + 105, bot('TU'), N.TU.x + 105, N.CO.y)
    + AR(1145, bot('V3'), 1145, N.MC.y - 1, BLUE, 2.4) + EL(1157, Yr(2) + 26, '대역폭을 다 써도') + EL(1157, Yr(2) + 46, 'all-to-all이 30~40%')
    + L(N.V3.x, mid('V3'), 780, mid('V3'), 'stroke:var(--mute);stroke-width:2;stroke-dasharray:7 5') + dashAR(780, mid('V3'), 780, N.DP.y) + EL(792, Yr(2) + 26, '부품: SM을 아끼는') + EL(792, Yr(2) + 46, 'all-to-all kernel')
    + AR(N.DP.x + W, mid('DP'), N.MC.x - 1, mid('DP'), NEW, 2.4) + EL(N.DP.x + W + 8, mid('DP') - 10, '복잡 · parameter 2벌') + EL(N.DP.x + W + 8, mid('DP') + 24, '출처: MCM §4.2.3', 'amber')
    + AR(1515, bot('CO'), 1515, N.MM.y - 1, BLUE, 2.4) + EL(1503, Yr(3) + 18, '두 구간을 따로 겹쳐 이론 1.42배', 'mute', 'end') + EL(1503, Yr(3) + 38, '출처: DeepSeek-V4 Fig. 5', 'amber', 'end');
  const lg = [['pp', 'PP 갈래'], ['ep', 'EP 갈래'], ['gt', '두 갈래가 만나는 자리'], ['op', '선택 논문(점선: 부품 · 대조)']].map((g, i) => B(i * 300, 602, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'op') + T(38 + i * 300, 621, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + T(1240, 621, '호박색: 앞 방법의 한계가 아닌 곳에서 온 문제의 출처', { a: 'start', z: 16, b: 600, c: 'amber' })
    + T(0, 654, 'PP 선택 · 양방향 · V자: Chimera · Controllable Memory · DualPipeV\u2003activation 메모리: PipeOffload', { a: 'start', z: 17, b: 500, c: 'mute' })
    + T(0, 682, 'EP 선택 · 통신 경로: DeepSpeed-MoE · Parallel Folding · Hybrid-EP\u2003라이브러리: UCCL-EP · NCCL GIN\u2003overlap · 부하: Tutel · MegaScale-MoE · EPLB\u2003expert 계산: MegaBlocks', { a: 'start', z: 17, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 방법이 남긴 한계(화살표 라벨)를 다음 방법이 풀며\n**두 갈래가 DualPipe에서** 만납니다', short: '계보도',
    cues: [cue('읽는 법', '아래로 갈수록 나중 방법입니다. PipeDream(2018-06)은 GPipe(2018-11)보다 먼저 나와 GPipe에서 오는 화살표는 PipeDream-Flush(2020)에 닿습니다')],
    body: svg(120, 318, 1680, 690, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const t = tl({ lanes: ['GPU 0', 'GPU 1'], T: 9, u: 60, rh: 36, lw: 80, segs: [[0, 0, 1, '1', 'F'], [1, 1, 1, '1', 'F'], [1, 2, 1, '1', 'B'], [0, 3, 1, '1', 'B'], [1, 3, 1, '1', 'W'], [0, 4, 1, '1', 'W'], cm(0, 5.5, 3, 'all-to-all')] });
  const tlW = t + hlb(80 + 3 * 60 - 4, 44 - 4, 63, 44) + hlb(80 + 4 * 60 - 4, -4, 63, 44);
  const pp = gpu(0, 0, 330, 'GPU 1 (PP: layer 조각)', [['P', [2, 3]]], { p: 8, rh: 26 });
  const ep = gpu(360, 0, 330, 'GPU 1 (EP: expert 조각)', [['P', 1]], { p: 4, rh: 26 });
  const c = coll({ pre: (r, j) => ['A', 'E' + j], post: (r, j) => ['A', 'g' + j], op: 'all-to-all', cw: 40, ch: 26, gx: 120 });
  const m = mbar(110, 20, 520, 44, [['A', 8, '8']], 8, 'GPipe', '8개') + mbar(110, 90, 520, 44, [['A', 4, '4']], 8, '1F1B', '4개');
  slides.push({ part: 'p1', sub: '통일 표기', title: 'A deck의 네 그림을 그대로 쓰고\n**W(weight gradient 계산) 색 하나만** 더합니다', short: '통일 표기', cues: [],
    foot: foot('그림 값은 예시. 메모리 막대는 4 stage · micro-batch 8개에서 stage 0이 동시에 들고 있는 activation 수.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 284, d: .2, cls: 'gl', head: '타임라인: 가로 = schedule 진행, 줄 = GPU' }, svs(30, 76, 640, 100, 1, tlW)
        + inner(40, 184, 760, 18, '검정 F = forward, 회색 B = 입력 gradient(Zero Bubble 전에는 backward 전체), <b class="g">호박색 W = weight gradient</b>, 점선 = 통신(activation)', 'b5'))
      + cardS({ x: 970, y: 352, w: 830, h: 284, d: .3, head: 'GPU 격자: 이 GPU가 가진 조각' }, svs(40, 84, 700, 100, 1, pp + ep) + inner(40, 196, 760, 18, '점선 빈 칸 = 이 GPU에 없음', 'b5 m'))
      + cardS({ x: 120, y: 656, w: 830, h: 284, d: .4, head: 'collective 그림: 전 → 후, 줄 = rank' }, svs(110, 80, 520, 150, 1, c) + inner(600, 110, 200, 18, 'EP의 dispatch · combine', 'b5 m'))
      + cardS({ x: 970, y: 656, w: 830, h: 284, d: .5, head: '메모리 막대: stage가 들고 있는 activation' }, svs(60, 88, 740, 150, 1, m)) });
}

mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 pipeline schedule과\n**MoE 층의 all-to-all**을 바꿨습니다', '구조 지도');

/* ---------- PART 2 PP schedule ---------- */
mapSlide(MAPCFG, 'p2', 2, 'PP schedule 갈래는 **micro-batch와 F · B 순서**를 바꿔\nbubble을 줄입니다', 'PP 지도');
const PTDP = paper('Efficient Large-Scale Language Model Training on GPU Clusters Using Megatron-LM', 2021, '2104.04473');
drv({ part: 'p2', sub: 'GPipe: 유도', short: 'GPipe 유도', steps: 2,
  title: 'layer를 나누기만 하면 한 장치만 일해\n**micro-batch m개로 쪼개 bubble을 (p − 1)/m로** 줄입니다',
  head: 'stage p개에 micro-batch m개를 흘리면 빈 시간은 얼마인가?',
  rows: [[tex(String.raw`\text{이상: } t_{\text{id}} = m\,(t_f + t_b)\quad(\text{stage 하나가 하는 일})`), 0, 120],
    [tex(String.raw`\text{bubble: } t_{pb} = \underbrace{(p-1)}_{\text{채우고 비우는 단계}}\,(t_f + t_b)`), 1, 150],
    [tex(String.raw`\dfrac{t_{pb}}{t_{\text{id}}} = \boxed{\class{g}{\dfrac{p-1}{m}}}\ \xrightarrow{\ p\,=\,4,\ m\,=\,4\ }\ \dfrac{3}{4},\qquad m \ge 4p\ \Rightarrow\ < \dfrac{1}{4}`), 2, 150]],
  z: 25, top: 92, lw: 1100, cues: [],
  nar: [['p', '한 가속기 메모리를 넘는 모델을 나누는 효율적인 model parallelism은 architecture · task마다 따로 만들어야 했음. layer를 장치에 나누기만 하면 층 사이 순차 의존 때문에 한 번에 장치 하나만 일하고, 비동기 PipeDream은 weight staleness를 막으려 weight 사본을 여러 벌 둬야 함'],
    ['i', 'mini-batch를 micro-batch로 쪼개면 장치마다 다른 micro-batch를 동시에 처리하고, gradient를 mini-batch 끝에 모아 한 번 적용하면 <b class="g">partition 수와 관계없이 동기 학습과 같은 update</b>가 됨']],
  foot: foot(paper('GPipe: Easy Scaling with Micro-Batch Pipeline Parallelism', 2018, '1811.06965') + '. p: stage 수(원문 K), m: micro-batch 수(원문 M), ' + tex(String.raw`t_f,\ t_b`) + ': micro-batch 하나의 stage당 forward · backward 시간. 식 기호는 PTD-P §2.2.1. GPipe 원문은 bubble이 전체 시간에서 차지하는 몫을 O((K − 1)/(M + K − 1))로 씀(§2.3).') });
{
  /* 원리 장: naive 대 GPipe(m = 4) 타임라인은 같은 축척(48칸), 막대는 원문 Transformer-48 · K = 8의 M = 1 대 M = 32 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), at = (y, s) => '<g transform="translate(24,' + y + ')">' + s + '</g>';
  const nv = tl({ lanes: GL(4), T: 48, u: 14, rh: 26, g: 5, lw: 80, segs: R(4).map((s) => [s, s * 4, 4, 'F', 'F']).concat(R(4).map((s) => [s, 16 + (3 - s) * 8, 8, 'B', 'B'])), end: 48 });
  const gp = pipe(4, oGP(4, 4), { F: 1, B: 2 }), gt = tl({ lanes: GL(4), T: 48, u: 14, rh: 26, g: 5, lw: 80, segs: gp.segs, end: gp.T });
  const B1 = lt(30, 'naive: batch 하나를 4 stage에 그대로') + at(50, nv) + lt(230, '48칸 중 유휴 75%', 'ink', 20) + lt(262, '한 stage가 일하는 동안 나머지는 쉼');
  const A1 = lt(30, 'GPipe: micro-batch 4개(숫자), forward 뒤 backward') + at(50, gt) + lt(230, '21칸, 유휴 43%', 'g', 20) + lt(262, '대신 activation m개를 flush까지 보관');
  principle({ part: 'p2', sub: 'GPipe: 그림', short: 'GPipe 그림',
    title: 'm = 4로 쪼개면 유휴가 75%에서 43%로 줄지만\n**activation m개를 flush까지** 보관합니다', metric: '정규화 처리량 (K = 8)',
    B: { h: 'naive: M = 1', fig: B1, v: 1.3, t: '1.3' }, A: { h: 'GPipe: micro-batch M개', fig: A1, v: 6.3, t: '6.3' },
    keep: '같은 Transformer-48을 같은 stage 8개(K = 8) · TPU에서 돌리고, micro-batch 수 M만 바꿨습니다',
    foot: foot('타임라인은 개념도(같은 batch, micro-batch 하나의 F 1칸 · B 2칸, 세로 점선 = flush), 유휴 몫: naive ' + tex(String.raw`36/48 = 75\%`) + ', GPipe ' + tex(String.raw`9/21 = 43\%`) + '. 막대는 원문의 K = 2 · M = 1 기준 정규화 처리량에서 M = 1 대 M = 32(M = 4는 4.8)이고 0에서 시작. 그림은 m = 4.') });
}
{
  const br = hbar(200, 10, 760, 46, 1.3, 6.5, 'var(--mute)', 'M = 1', '1.3') + hbar(200, 72, 760, 46, 4.8, 6.5, 'var(--mute)', 'M = 4', '4.8') + hbar(200, 134, 760, 46, 6.3, 6.5, NEW, 'M = 32', '6.3');
  const ns = NS([['e', '통제 비교(같은 Transformer-48에서 M만 바꿈, TPU, K = 2 · M = 1 기준 정규화 처리량): K = 8일 때 M = 1에서 1.3, M = 4에서 4.8, M = 32에서 <b class="g">6.3</b>. M ≥ 4K이면 bubble이 거의 무시됨. NVLink 없는 P100(M = 32)에서도 K = 2 → 8에 Transformer 3.3배, AmoebaNet 2.7배. 최대 모델은 TPUv3 128장에서 Transformer 83.9B(한 장의 298배)'],
    ['l', 'bubble을 무시하려면 M ≥ 4K가 필요하고 M이 작으면 bubble이 큼. re-materialization을 해도 경계 activation O(N) 항이 남고 backward마다 forward를 다시 계산. layer 하나는 한 장치에 들어가야 하고, BatchNorm처럼 batch 통계를 쓰는 층은 micro-batch 분할이 복잡하며, layer 비용이 고르지 않으면 load imbalance']], [900, 780]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'GPipe: 근거와 한계', short: 'GPipe 근거',
    title: '8분할 Transformer는 M = 1 → 32에서\n**정규화 처리량이 1.3 → 6.3으로** 오릅니다', cues: [],
    foot: foot('K: partition(stage) 수, M: micro-batch 수.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: '8 stage Transformer-48의 정규화 처리량 (원문 Table 2)' }, svs(260, 76, 1100, 190, Math.min(1, (ch - 90) / 190), br)) + ns.html });
}
{
  const g8 = pipe(4, oGP(4, 8), { F: 1, B: 2 }), o8 = pipe(4, o1F(4, 8), { F: 1, B: 2 });
  const a = tl({ lanes: GL(4), T: 33, u: 30, rh: 26, g: 5, lw: 80, segs: g8.segs, end: g8.T }), b = tl({ lanes: GL(4), T: 33, u: 30, rh: 26, g: 5, lw: 80, segs: o8.segs, end: o8.T });
  const mb = mbar(110, 10, 760, 36, [['A', 8, '8']], 8, 'GPipe', 'm = 8개') + mbar(110, 60, 760, 36, [['A', 4, '4']], 8, '1F1B', 'p = 4개') + hlb(106, 56, 386, 44);
  slides.push({ part: 'p2', sub: '1F1B: 문제와 통찰', short: '1F1B 그림',
    title: 'GPipe는 activation m개를 쌓아 recompute가 필수라\n**forward와 backward를 번갈아 p개로** 묶습니다', cues: [],
    foot: foot(paper('Memory-Efficient Pipeline-Parallel DNN Training', 2020, '2006.09503') + '(PipeDream-Flush) · PipeDream, 2018, arXiv:1806.03377. 타임라인은 개념도(p = 4, m = 8, F 1칸 · B 2칸), 두 schedule 모두 33칸. 막대: stage 0이 동시에 들고 있는 micro-batch activation의 최대 수.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: '같은 m = 8을 두 순서로' }, inner(40, 72, 1000, 18, 'GPipe: 모든 forward 뒤 모든 backward', 'b5 m') + svs(30, 98, 1100, 130, 1.03, a)
        + inner(40, 236, 1000, 18, '1F1B: warm-up 뒤 <b class="g">forward 하나 · backward 하나씩</b>', 'b5') + svs(30, 262, 1100, 130, 1.03, b) + svs(40, 420, 1100, 110, 1, mb))
      + NC(1325, 352, 475, 588, [['p', 'GPipe는 batch마다 pipeline을 비워(flush) 자원이 놀고, flush 비용을 줄이려 m을 키우면 m에 비례하는 activation을 보관해야 해 recompute가 늘 필요(처리량 약 33% 감소). PipeDream은 flush 없이 빠르지만 weight를 최악 d벌(pipeline 깊이) 보관해 큰 모델이 들어가지 않음'],
        ['i', 'forward 하나와 backward 하나를 번갈아 하면 backward가 일찍 시작되어 activation이 빨리 풀리므로 <b class="g">보관하는 micro-batch가 pipeline 깊이 이하</b>로 묶이고, batch 끝 flush를 두면 weight 한 벌로 동기 학습 update가 됨']]) });
}
{
  const br = hbar(250, 10, 700, 42, 1, 1, 'var(--mute)', 'PipeDream-Flush', '1') + hbar(250, 60, 700, 42, 1 / 2.1, 1, SUB, 'GPipe · 낮은 batch', '0.48 (2.1배 느림)')
    + hbar(250, 138, 700, 42, 1, 1, 'var(--mute)', 'PipeDream-Flush', '1') + hbar(250, 188, 700, 42, 1 / 3, 1, SUB, 'GPipe · 높은 batch', '0.33 (3배 느림)');
  const ns = NS([['e', '통제 비교(같은 batch, GPT 2.2B · 3.8B, V100 16 GB 8장 · 64장, recompute 켬): GPipe는 activation 보관이 많아 받을 수 있는 micro-batch가 적고 bubble이 커져 PipeDream-Flush보다 낮은 batch에서 <b class="g">2.1배</b>, 높은 batch에서 3배 느림. GPT 2.2B · V100 8장에서 GPipe는 batch 64에서 OOM. PipeDream(비동기)의 headline은 DP 대비 time-to-accuracy 최대 5배'],
    ['l', 'bubble 시간은 GPipe와 같은 (p − 1)/m. 줄이려면 m ≫ p가 필요해 batch가 커지고, worker가 많으면(≫ 64) gradient accumulation 없이도 batch가 커서 더 늘릴 여유가 없음. 아주 작은 batch만 허용하는 모델에는 맞지 않음']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: '1F1B: 근거와 한계', short: '1F1B 근거',
    title: '같은 batch에서 GPipe가 2.1~3배 느렸지만\n**bubble (p − 1)/m은 그대로** 남습니다', cues: [],
    foot: foot('PipeDream-2BW 논문 §5.2 Fig. 6 본문 문장("2.1× worse throughput … at low batch sizes, and 3× at high batch sizes"), §5.3 Fig. 7. 막대 값 ' + tex(String.raw`1/2.1 = 0.48`) + ', ' + tex(String.raw`1/3 = 0.33`) + '. 그림 값은 텍스트로 추출되지 않아 미확인. bubble 동일은 PTD-P §2.2.1.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: ch, d: .2, head: '같은 batch의 처리량 (PipeDream-Flush = 1)' }, svs(60, 70, 1100, 240, Math.min(1, (ch - 84) / 240), br))
      + cardS({ x: 1325, y: 352, w: 475, h: ch, d: .3, cls: 'gl', head: 'GPT 2.2B · V100 8장' }, inner(30, 76, 415, 44, 'batch 64', 'b8') + inner(30, 140, 415, 19, 'GPipe는 <b class="g">OOM</b>, PipeDream-Flush는 들어감', 'b5')) + ns.html });
}
drv({ part: 'p2', sub: 'Interleaved 1F1B: 유도', short: 'Interleaved 유도', steps: 2,
  title: 'flush 때문에 시간의 최대 50%가 bubble이라\n**layer를 비연속 chunk v개로 나눠 1/v로** 줄입니다',
  head: '장치 하나가 chunk v개를 맡으면 bubble은 얼마가 되나?',
  rows: [[tex(String.raw`\text{chunk 하나: } \dfrac{t_f}{\class{g}{v}},\ \ \dfrac{t_b}{\class{g}{v}}\quad(\text{장치마다 떨어진 layer 덩어리 } v\text{개})`), 0, 140],
    [tex(String.raw`t_{pb}^{\text{int}} = (p-1)\,\dfrac{t_f + t_b}{\class{g}{v}}`), 1, 130],
    [tex(String.raw`\dfrac{t_{pb}^{\text{int}}}{t_{\text{id}}} = \boxed{\class{g}{\dfrac{1}{v}}\cdot\dfrac{p-1}{m}},\qquad \text{통신량 } \times\,v`), 2, 150]],
  z: 25, top: 92, lw: 1100, cues: [],
  nar: [['p', 'TP는 DGX A100 한 대(8장) 안 20B까지는 잘 되지만 그보다 크면 all-reduce가 느린 노드 사이 링크를 지나고 GEMM이 작아짐. 노드 사이는 PP로 나눠야 하는데 동기 학습의 flush 때문에 시간의 최대 50%가 bubble이고, PipeDream-Flush의 bubble 비율 (p − 1)/m을 줄이려면 batch를 키워야 함'],
    ['i', '장치 하나가 연속 layer 한 덩어리 대신 떨어진 layer 덩어리(model chunk) v개를 맡으면 chunk의 forward · backward가 v배 짧아지므로, 같은 1F1B 흐름에서 <b class="g">flush가 일찍 끝나 bubble이 1/v</b>가 됨']],
  foot: foot(PTDP + ' §2.2.2. v: 장치당 model chunk 수. m은 p의 배수여야 함. ' + tex(String.raw`t_{\text{id}} = m(t_f + t_b)`) + '는 앞 GPipe 유도와 같음.') });
{
  const lay = (k, il) => R(4).map((s) => gpu(k, s * 52, 250, '', [['P', il ? [s, s + 4] : [2 * s, 2 * s + 1], il]], { p: 8, rh: 22 }) + (k ? '' : T(k - 10, s * 52 + 27, 'GPU ' + s, { a: 'end', z: 15, b: 700, c: 'mute' }))).join('');
  const lt = T(0, -14, '1F1B: 연속 4층씩', { a: 'start', z: 15, b: 700, c: 'mute' }) + lay(0, false) + T(280, -14, 'Interleaved: 2층씩 2덩어리', { a: 'start', z: 15, b: 700, c: 'g' }) + lay(280, true);
  const a4 = pipe(4, o1F(4, 4), { F: 1, B: 2 }), il = pipe(4, oIL(4, 4, 2), { F: .5, B: 1 }, (d, c) => c * 4 + d, 8);
  const t1 = tl({ lanes: GL(4), T: 21, u: 44, rh: 22, g: 4, lw: 70, segs: a4.segs, end: a4.T }), t2 = tl({ lanes: GL(4), T: 21, u: 44, rh: 22, g: 4, lw: 70, segs: il.segs, end: il.T });
  const ns = NS([['e', '통제 비교(GPT-3 175B, A100 96장, batch만 바꿈): interleaved + scatter/gather가 비-interleaved보다 GPU당 처리량이 높고 batch가 커지면 차이가 줄어듦(초록 "10+%", 그림 값은 미확인). scatter/gather만 켜고 끈 비교에서 통신이 많은 설정(큰 batch + interleaving) 처리량 최대 11% 상승. headline: 1T GPT, A100 3,072장에서 502 PFLOP/s(GPU당 163 TFLOP/s, peak의 <b class="g">52%</b>)'],
    ['l', '통신량이 v배이고, batch가 커지면 비-interleaved가 따라잡으며 scatter/gather 없이는 큰 batch에서 오히려 느림. bubble은 (1/v) · (p − 1)/m로 남고, flush를 없애는 비동기 방식은 future work로 미룸. 원문은 메모리를 "comparable"이라 쓰지만 Zero Bubble 측정에서 1F1B-I가 1F1B보다 큼(1.5B · 8 GPU에서 40 GB 대 30 GB)']], [880, 800]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'Interleaved 1F1B: 근거와 한계', short: 'Interleaved 근거',
    title: 'v = 2면 iteration이 21칸에서 16.5칸으로 줄지만\n**통신 v배와 메모리 증가가** 따라옵니다', cues: [],
    foot: foot('16층 예시와 타임라인은 개념도(p = 4, m = 4, F 1칸 · B 2칸, chunk는 그 절반). ' + tex(String.raw`16.5 = 12 + 3\cdot 3/2`) + '. 처리량 출처 PTD-P 초록 · §5.3.2 · §5.7 · §1, 메모리 측정은 Zero Bubble Table 4.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: 'layer 16개를 GPU 4장에 두는 법과 그 schedule (m = 4)' }, svs(100, 96, 540, 210, 1, lt)
        + inner(660, 70, 400, 16, '1F1B: 21칸', 'b5 m') + svs(640, 92, 1000, 104, 1, t1) + inner(660, 202, 600, 16, 'Interleaved v = 2: <b class="g">16.5칸</b> (′ = 둘째 chunk)', 'b5') + svs(640, 224, 1000, 104, 1, t2)) + ns.html });
}
drv({ part: 'p2', sub: 'Zero Bubble: 유도', short: 'ZB 유도', steps: 3,
  title: 'bubble은 층 의존 때문에 피할 수 없다고 여겨졌지만\n**backward를 B · W로 나눠 W로 빈칸을** 메웁니다',
  head: 'backward를 둘로 나누면 stage당 bubble은 얼마까지 줄어드나?',
  rows: [[tex(String.raw`F = sbh(24h+4s),\ \ B = sbh(24h+8s),\ \ W = sbh(24h)\ \Rightarrow\ T_B + T_W = 2T_F`), 0, 110],
    [tex(String.raw`\text{1F1B: } (p-1)\big(T_F + \underbrace{T_B + T_W}_{\text{backward 전체}}\big)`), 1, 130],
    [tex(String.raw`\text{ZB-H1: } (p-1)(T_F + T_B \class{g}{\,-\,T_W})\quad(\text{peak } pM_B)`), 2, 100],
    [tex(String.raw`\text{ZB-H2: } (p-1)(T_F + T_B \class{g}{\,-\,2T_W})\ \xrightarrow{\ T_F = T_B = T_W\ }\ \boxed{\class{g}{0}}\quad(\text{peak } (2p-1)M_B)`), 3, 110]],
  z: 22, top: 88, lw: 1100, cues: [],
  nar: [['p', '층 사이 의존 때문에 bubble은 피할 수 없다고 여겨졌음. micro-batch를 늘리면 메모리가 늘고 recompute는 약 20% overhead, 비동기 PP는 정확한 최적화 semantics를 잃고, 1F1B-I는 bubble을 줄이는 대신 통신과 peak memory가 늚. 동기 학습에서 남은 bubble이 여전히 PP의 가장 큰 문제'],
    ['i', 'backward는 입력 gradient(B)와 weight gradient(W) 두 계산인데 stage를 건너 의존하는 것은 B뿐이므로, <b class="g">W를 같은 stage에서 B 뒤 아무 때나</b> 두어 bubble 자리를 채울 수 있음']],
  foot: foot(paper('Zero Bubble Pipeline Parallelism', 2023, '2401.10241') + ' §2. s: sequence 길이, b: micro-batch 크기, h: hidden, ' + tex(String.raw`M_B`) + ': micro-batch 하나의 activation. FLOPs는 Table 1(matmul만 셈), bubble 식은 Table 2.') });
{
  /* 원리 장: 1F1B 대 ZB-H2(p = 4, m = 8) 타임라인은 같은 축척, 막대는 원문 28.3B · 32장 · m = 96의 bubble rate(1F1B 대 ZB-2p) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), at = (y, s) => '<g transform="translate(24,' + y + ')">' + s + '</g>';
  const o8 = pipe(4, o1F(4, 8), { F: 1, B: 2 }), h2 = zbS(4, 8, (s) => 7 - s), Z = (segs) => tl({ lanes: GL(4), T: 33, u: 21, rh: 26, g: 5, lw: 80, segs });
  const B2 = lt(30, '1F1B: B 하나가 B + W 2칸') + at(50, Z(o8.segs)) + lt(230, 'stage당 빈칸 9칸', 'ink', 20) + lt(262, 'peak activation p = 4');
  const A2 = lt(30, 'ZB-H2: W(호박색)를 뒤로 미뤄 빈칸에') + at(50, Z(h2)) + lt(230, '빈칸 0칸', 'g', 20) + lt(262, '대신 peak activation 2p − 1 = 7');
  principle({ part: 'p2', sub: 'Zero Bubble: 그림', short: 'ZB 그림',
    title: 'W를 뒤로 미뤄 빈칸에 넣으면\n**stage당 빈칸이 9 → 0칸으로** 줄어듭니다', metric: 'bubble rate (28.3B, 32장)',
    B: { h: '1F1B: backward를 한 덩어리로', fig: B2, v: .2646, t: '0.2646' }, A: { h: 'Zero Bubble: backward를 B · W로', fig: A2, v: .0038, t: '0.0038' },
    keep: 'Megatron-LM · 28.3B · A100 32장 · m = 96이 같고 schedule만 바꿨습니다. ZB-2p는 activation 메모리 74 GB(1F1B 43 GB)',
    foot: foot('타임라인은 개념도(p = 4, m = 8, ' + tex(String.raw`T_F = T_B = T_W =`) + ' 1칸). 중간 단계 ZB-H1은 빈칸 3칸 · peak p = 4. 막대는 원문 Table의 1F1B 대 ZB-2p bubble rate(그림의 ZB-H2와 다른 설정)이고 0에서 시작.') });
}
{
  const X0 = 150, Wd = 820, X = (v) => X0 + v / 80 * Wd;
  const R4 = [['1F1B', 43, '0.76', 'var(--mute)'], ['1F1B-I', 58, '0.82', 'var(--mute)'], ['ZB-1p', 44, '0.87', 'var(--mute)'], ['ZB-2p', 74, '0.99', NEW]];
  let s = cap(X(80), 28, 300, 'A100 80 GB') + T(X0 + Wd + 110, 14, 'samples/s', { z: 16, b: 700, c: 'mute' });
  R4.forEach((r, i) => { const y = 40 + i * 64; s += mbar(X0, y, Wd, 44, [['A', r[1], r[1] + ' GB']], 80, r[0], '') + T(X0 + Wd + 110, y + 30, r[2], { z: 22, b: 800, c: i === 3 ? 'g' : 'ink' }); });
  const ns = NS([['e', '통제 비교(A100 80G 최대 32장, Megatron-LM, 같은 모델 · m): 28.3B · 32장 · m = 96에서 GPU당 samples/s가 1F1B 0.76, 1F1B-I 0.82, ZB-1p 0.87(메모리 44 GB 대 1F1B 43 GB), ZB-2p 0.99(74 GB). 같은 설정의 bubble rate는 1F1B 0.2646, 1F1B-I 0.1493, ZB-2p <b class="g">0.0038</b>. 초록 headline은 비슷한 메모리에서 1F1B 대비 최대 23%, 메모리를 풀면 31%'],
    ['l', '거의 zero bubble인 ZB-2p는 activation 한도가 2pM<sub>B</sub>로 1F1B의 2배이고, 1F1B 메모리의 ZB-V는 T<sub>F</sub> = T<sub>B</sub> = T<sub>W</sub>일 때만 zero bubble. optimizer 동기화를 건너뛰는 사후 검증은 NaN · clipping이 드물다는 가정에 기대고 드물게 rollback. schedule이 다루는 통신은 stage 사이 P2P뿐이고, 원문은 PP를 DP · TP · ZeRO와 직교하는 부분으로만 다룸']], [900, 780]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'Zero Bubble: 통념과 근거', short: 'ZB 통념',
    title: '통념은 bubble을 피할 수 없다는 것이지만\nZB는 **메모리 2배 조건에서 bubble rate를 0.26 → 0.004로** 줄입니다', cues: [],
    foot: foot('Zero Bubble §5.2 Table 4(28.3B, 32장, m = 96), §5.3 Table 5. bubble rate는 측정한 ' + tex(String.raw`T_F,\ T_B,\ T_W,\ T_{\text{comm}}`) + '으로 계산한 값. ZB-1p · ZB-2p: activation 한도를 ' + tex(String.raw`pM_B`) + ' · ' + tex(String.raw`2pM_B`) + '로 두고 자동 탐색한 schedule. 2배 = 한도 기준, 측정 메모리는 74/43 = 1.7배.'),
    body: cardS({ x: 120, y: 352, w: 520, h: ch, d: .2, head: '통념 (원문 초록 · §1)' }, inner(30, 80, 460, 19, '"pipeline bubbles which were deemed inevitable"', 'b5') + inner(30, 170, 460, 19, '"Due to the dependency between layers, bubbles seem inevitable"', 'b5 m'))
      + cardS({ x: 660, y: 352, w: 1140, h: ch, d: .3, cls: 'gl', head: '28.3B · 32장: GPU당 메모리와 처리량' }, svs(30, 64, 1080, 300, Math.min(1, (ch - 74) / 300), s)) + ns.html });
}

/* ---------- PART 3 DualPipe ---------- */
mapSlide(MAPCFG, 'p3', 3, 'DualPipe는 PP schedule 안에서\n**EP all-to-all을 F · B 쌍 뒤로** 숨깁니다', 'DualPipe 지도');
const V3P = paper('DeepSeek-V3 Technical Report', 2024, '2412.19437');
{
  const sep = tl({ lanes: ['계산', '통신'], T: 10, u: 100, rh: 40, lw: 80, segs: [[0, 0, 1, 'ATTN', 'F'], cm(1, 1, 1, 'dispatch'), [0, 2, 1, 'MLP', 'F'], cm(1, 3, 1, 'combine'),
    cm(1, 4, 1, 'combine'), [0, 5, 1, 'MLP', 'B'], [0, 6, 1, 'MLP', 'W'], cm(1, 7, 1, 'dispatch'), [0, 8, 1, 'ATTN', 'B'], [0, 9, 1, 'ATTN', 'W']], end: 10 });
  const pr = tl({ lanes: ['계산', '통신'], T: 10, u: 100, rh: 40, lw: 80, segs: [[0, 0, 1, 'ATTN', 'F'], [0, 1, 1, 'MLP', 'B'], [0, 2, 1, 'MLP', 'F'], [0, 3, 1, 'MLP', 'W'], [0, 4, 1, 'ATTN', 'B'], [0, 5, 1, 'ATTN', 'W'],
    cm(1, 0, 1, 'combine'), cm(1, 1, 1, 'dispatch'), cm(1, 2, 1, 'dispatch'), cm(1, 3, 1, 'combine'), cm(1, 4, 1, 'PP')], end: 6 });
  slides.push({ part: 'p3', sub: 'DualPipe: 문제와 통찰', short: 'DualPipe 쌍',
    title: '노드를 건너는 EP로 계산 대 통신이 1:1이라\n**forward · backward chunk 한 쌍 안에서** 통신을 숨깁니다', cues: [],
    foot: foot(V3P + ' §3.2.1 · github deepseek-ai/DualPipe. 타임라인은 개념도(부품마다 1칸, 원문 Fig. 4의 배치를 단순화). 검정 = forward chunk(micro-batch a), 회색 · 호박색 = backward chunk(micro-batch b)의 입력용 B · weight용 W.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'forward chunk 하나와 backward chunk 하나' }, inner(40, 76, 1100, 18, '따로 실행: 통신이 끝나야 다음 계산 → 10칸', 'b5 m') + svs(30, 106, 1100, 100, 1, sep)
        + inner(40, 236, 1100, 18, '한 쌍으로 재배열: <b class="g">한 쪽의 all-to-all을 다른 쪽 계산 뒤에</b> 둠 → 6칸', 'b5') + svs(30, 266, 1100, 100, 1, pr)
        + inner(40, 400, 1100, 18, 'chunk = attention · dispatch · MLP · combine. backward의 ATTN · MLP는 Zero Bubble처럼 B · W로 나눠 W로 통신 시간을 채움', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'DeepSeek-V3는 PP 16, 8노드에 걸친 EP 64, ZeRO-1 DP로 TP 없이 학습하는데, 노드를 건너는 EP 통신 때문에 계산 대 통신 비율이 약 1:1. 출처는 앞 PP 방법이 아니라 이 EP 설정(V3 §3.2.1)'],
        ['i', 'forward chunk 하나와 backward chunk 하나를 한 쌍으로 묶어 그 안의 계산 · 통신 부품을 재배열하고 SM을 나눠 주면, <b class="g">all-to-all과 PP 통신이 다른 쪽 계산 뒤에</b> 완전히 숨음']]) });
}
{
  const u = 54, rh = 22, gp = 5, x0 = 70;
  const warm = (bi) => R(8).map((r) => { const w = bi ? Math.min(r, 7 - r) : r, y = r * (rh + gp);
    return T(x0 - 10, y + rh / 2 + 6, 'rank ' + r, { a: 'end', z: 14, b: 700, c: 'mute' }) + (w ? hole(x0, y, w * u - 3, rh) + T(x0 + w * u / 2, y + rh / 2 + 6, w + '칸', { z: 13, b: 700, c: 'mute' }) : '')
      + blk(x0 + w * u, y, u - 3, rh, 'P', bi && r > 3 ? '←1' : '→1', 13); }).join('');
  const R3 = [['방법', 'bubble', '예시 (PP = 8)', 'parameter', 'activation'],
    ['1F1B', tex(String.raw`(PP-1)(F+B)`), '21', '1×', 'PP'],
    ['ZB1P', tex(String.raw`(PP-1)(F+B-2W)`), '7', '1×', 'PP'],
    ['DualPipe', tex(String.raw`(\tfrac{PP}{2}-1)(F\&B+B-3W)`), '6', '2×', 'PP + 1']];
  const pg = gpu(0, 0, 400, 'GPU 0: stage 0과 7', [['P', [0, 7], true]], { p: 8, rh: 26 }) + gpu(0, 100, 400, 'GPU 3: stage 3과 4', [['P', [3, 4], true]], { p: 8, rh: 26 });
  slides.push({ part: 'p3', sub: 'DualPipe: 양방향 schedule', short: 'DualPipe 양방향', steps: 1,
    title: '양 끝에서 넣으면 bubble 계수가 PP/2 − 1로 줄고\n**parameter는 2벌이** 됩니다', cues: [],
    foot: foot('DeepSeek-V3 §3.2.1 Fig. 5 · Table 2. 위 그림은 개념도(8 rank가 첫 forward를 받기까지 기다리는 칸, forward 1칸). 원문 Fig. 5는 8 rank · micro-batch 20개 전체 schedule. 예시 값은 F = 1, B = 2(backward 전체), W = 1, F&B = F + B = 3으로 둔 가정: ' + tex(String.raw`7\cdot 3 = 21`) + ', ' + tex(String.raw`7\cdot(3-2) = 7`) + ', ' + tex(String.raw`3\cdot(3+2-3) = 6`) + '. F&B: 서로 겹친 forward · backward chunk 한 쌍의 시간.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 330, d: .2, cls: 'gl', head: 'rank 8개가 첫 forward를 받기까지' }, inner(40, 70, 520, 17, '한 방향(1F1B): rank 7은 7칸 대기', 'b5 m') + svs(30, 98, 520, 220, 1, warm(false))
        + Hs(1, inner(600, 70, 560, 17, '양방향: 양 끝에서 넣어 <b class="g">최대 3칸 = PP/2 − 1</b>', 'b5') + svs(600, 98, 520, 220, 1, warm(true))))
      + table(120, 700, [200, 420, 200, 160, 140], R3, 54, 19, (i, j) => i === 3 && (j === 1 || j === 3), .3)
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, head: 'parameter 2벌' }, svs(36, 84, 400, 200, 1, pg) + inner(36, 316, 400, 19, '양방향이라 rank r은 stage r과 stage 7 − r을 함께 가짐', 'b5') + inner(36, 420, 400, 19, 'micro-batch 수가 늘어도 bubble과 activation이 늘지 않고, stage와 micro-batch 수가 2로 나뉘기만 하면 됨(Chimera는 micro-batch가 stage 수로 나뉘어야 함)', 'b5 m')) });
}
{
  const PR = [['profile 조건', '값'], ['병렬 설정', 'EP64 · TP1 · 4K seq'], ['routing', '완전히 균형 잡힌 routing을 모사'], ['PP 통신', 'profile에서 뺌']];
  const CV = [['같은 장치 수 d', 'DualPipe', 'DualPipeV'], ['parameter', '2×', '1×'], ['activation', 'd + 1', 'd + 1/2'], ['PP 통신', '1×', '2×']];
  const ns = NS([['e', '<b class="g">통제 비교 없음</b>. 근거는 Table 2의 분석식과 Fig. 4의 배치. 공개 profile(EP64, TP1, 4K seq)은 chunk 한 쌍의 overlap을 보이지만 완전히 균형 잡힌 routing을 모사하고 PP 통신을 뺐음. 원문은 계산 대 통신 비율을 유지하면 노드를 건너는 fine-grained expert에서도 all-to-all overhead가 거의 0이라고 주장'],
    ['l', 'parameter를 2벌 보관(원문은 EP가 커서 부담이 작다고 씀). 통신 SM 비율을 손으로 맞추고, 통신 kernel이 SM을 덜 쓰도록 전용 kernel을 따로 만들어야 함(V3 §3.2.2). Sea AI Lab은 Dual이 parameter 중복만 낳는다며 반으로 잘라 V자로 접은 Cut-in-half를 냈고 DualPipe 저장소가 DualPipeV로 받음. Megatron-Core는 DualPipe의 schedule이 복잡하다며 1F1B 위에서 같은 효과를 냄']], [820, 860]);
  slides.push({ part: 'p3', sub: 'DualPipe: 근거와 한계', short: 'DualPipe 근거',
    title: '통제 비교 없이 분석식과 profile로 보였고\n**parameter 2벌은 DualPipeV가** 걷어냅니다', cues: [],
    foot: foot('profile: github deepseek-ai/profile-data README. Cut-in-half: ' + ref('Sea AI Lab, "DualPipe could be better without the Dual"', 'https://huggingface.co/blog/ufotalent/cut-in-half') + '(2025-02-27) Table 1, 같은 장치 수 d 기준. DualPipe README 표는 같은 stage 수 기준이라 DualPipeV를 장치 PP/2개 · 장치당 parameter 2×로 적음. Megatron-Core 서술은 arXiv:2603.07685 §4.2.3.'),
    body: table(120, 352, [300, 480], PR, 58, 19, (i, j) => j === 1 && i > 1, .2) + table(970, 352, [300, 250, 240], CV, 58, 19, (i, j) => j === 2 && i === 1, .3) + ns.html });
}
{
  const G2 = [['양방향 · V자 schedule', [['Chimera (2021)', '최신 동기 pipeline의 bubble / 방향이 반대인 두 pipeline을 한 장치 묶음에 겹쳐 bubble 최대 50% 감소(model replica 2벌). DualPipe가 대조 대상으로 인용'],
      ['PP with Controllable Memory (2024)', '기존 schedule 대부분이 메모리 비효율(building block 수명이 peak를 정함) / V자 building block으로 activation을 1F1B의 1/2 · 1/3로, 같은 메모리로 거의 zero bubble'],
      ['DualPipeV · Cut-in-half (2025)', 'Dual이 parameter 2벌만 낳음 / 반으로 잘라 V자로 접어 같은 장치 수에서 parameter 1×, PP 통신 2×']]],
    ['activation 메모리', [['PipeOffload (2025)', 'in-flight micro-batch가 PP degree와 함께 늘어 activation 메모리가 한계 / 대부분 설정에서 activation 절반 이상을 host로 내려도 overhead가 무시할 만하고, 안 되면 선택적 offload']]]];
  slides.push({ part: 'p3', sub: 'PP 갈래의 선택 논문', short: 'PP 선택',
    title: 'PP 후속은 양방향 · V자 schedule과\n**activation offload로** 메모리를 줄입니다', cues: [],
    foot: foot('각 줄: 논문(연도) 막힌 지점 / 핵심 통찰. Chimera · Controllable Memory · PipeOffload 순으로 arXiv:2107.06925, arXiv:2405.15362, arXiv:2503.01328. DualPipeV는 ' + ref('Sea AI Lab blog', 'https://huggingface.co/blog/ufotalent/cut-in-half') + '(2025-02-27)와 deepseek-ai/DualPipe README.'),
    body: G2.map((g, i) => cardS({ x: 120 + i * 850, y: 352, w: 830, h: 588, d: .2 + i * .1, cls: i ? '' : 'gl', head: g[0] },
      g[1].map((q, k) => { const y = 80 + k * 165; return (k ? '<div class="abs" style="left:30px;right:30px;top:' + (y - 14) + 'px;border-top:1.5px solid var(--line)"></div>' : '') + inner(30, y, 770, 19, q[0], 'b8') + inner(30, y + 34, 770, 19, q[1], 'b5'); }).join(''))).join('') });
}

/* ---------- PART 4 EP 통신 ---------- */
mapSlide(MAPCFG, 'p4', 4, 'EP 통신 갈래는 expert를 장치에 나누고\n**dispatch 경로와 node 수**를 줄입니다', 'EP 지도');
{
  const c = coll({ pre: (r, j) => ['A', 'E' + j], post: (r, j) => ['A', 'g' + j], op: 'dispatch', cw: 46, ch: 30, gx: 140 });
  const g = R(4).map((r) => gpu((r % 2) * 200, Math.floor(r / 2) * 96, 186, 'GPU ' + r, [['P', r]], { p: 4, rh: 26 })).join('');
  slides.push({ part: 'p4', sub: 'GShard: 문제와 통찰', short: 'GShard',
    title: 'dense 모델을 키우면 비용이 초선형으로 늘어\n**expert를 장치에 나누고 token을 all-to-all로** 보냅니다', cues: [],
    foot: foot(paper('GShard: Scaling Giant Models with Conditional Computation and Automatic Sharding', 2020, '2006.16668') + ' §2.2 · §3.1. gate · aux loss는 FFN · MoE deck이 다룸. 그림은 E = D = 4 예시. N: group 안 token 수, G: group 수, E: expert 수, D: 장치 수.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'expert 4개를 GPU 4장에 하나씩 두면' }, svs(90, 96, 640, 170, 1, c) + svs(780, 80, 390, 190, 1, g)
        + at(40, 330, tx(tex(String.raw`E \propto D:\quad \dfrac{\text{FLOPS}}{D} = \class{g}{O(1)},\qquad \text{all-to-all} = O(\sqrt{D})`), 26))
        + inner(40, 440, 1100, 19, 'expert capacity: token이 최대 2개 expert로 가므로 O(N/E), group마다 expert당 2N/(G · E)까지 받고 넘친 token은 residual로 통과. MoE가 아닌 층은 복제', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', '모델을 깊이 · 폭으로 그냥 키우면 step 시간이 적어도 선형으로 늘고, layer weight를 장치에 나누는 model parallelism은 통신과 장치 유휴로 초선형 비용을 풀지 못함. dense 2.3B Transformer는 GPipe로 TPU v3 2,048장에서 6주(235.5 core-year)'],
        ['i', 'token마다 일부 expert만 계산하는 MoE에서 expert 수를 장치 수에 비례시켜 나눠 두면 <b class="g">장치당 계산은 O(1)</b>로 고정되고, 남는 비용은 token을 보내고 돌려받는 all-to-all뿐이며 O(√D)로 완만히 늚']]) });
}
{
  const a = hbar(170, 10, 520, 46, 6, 24, 'var(--mute)', '37.5B', '6 core-year') + hbar(170, 76, 520, 46, 22, 24, BLUE, '600B', '22 core-year');
  const b = hbar(170, 10, 520, 46, 16, 40, 'var(--mute)', 'expert 128', '16%') + hbar(170, 76, 520, 46, 36, 40, SUB, 'expert 2,048', '36%');
  const ns = NS([['e', '<b class="g">통제 비교 없음</b>. headline: MoE를 37.5B → 600B(16배)로 키울 때 학습 비용은 6 → 22 TPU v3 core-year(3.6배)이고, 600B는 2,048장에서 4일. 128 → 2,048 expert(16배)에서 장치 시간은 1.7배 늘고 roofline 대비 70% 이상 → 48%. 장치당 메모리는 expert 수와 관계없이 거의 일정'],
    ['l', 'all-to-all이 gating에서 가장 큰 몫이고, expert 128 → 2,048에서 실행 시간이 약 3.75배, MoE · Transformer 층 시간 중 비중이 16% → 36%로 커짐. group당 capacity C = O(1/D)가 1 이상이어야 해 무한히 키울 수 없고, capacity를 넘은 token은 expert 계산을 건너뜀. 실험은 TPU 위 XLA SPMD']], [880, 800]);
  const ch = ns.top - 20 - 352, k = Math.min(1, (ch - 84) / 140);
  slides.push({ part: 'p4', sub: 'GShard: 근거와 한계', short: 'GShard 근거',
    title: '600B까지 16배 키워도 비용은 3.6배였지만\n**all-to-all 비중이 16%에서 36%로** 커집니다', cues: [],
    foot: foot('GShard Fig. 1 캡션 · §5 · §5.2(Fig. 8). ' + tex(String.raw`22/6 = 3.6`) + '. core-year: TPU v3 core 1개를 1년 쓴 양. 오른쪽 막대: MoE · Transformer 층 실행 시간 중 dispatch · combine(all-to-all)의 비중.'),
    body: cardS({ x: 120, y: 352, w: 830, h: ch, d: .2, head: '학습 비용 (TPU v3 core-year)' }, svs(30, 76, 760, 140, k, a))
      + cardS({ x: 970, y: 352, w: 830, h: ch, d: .3, cls: 'gl', head: 'all-to-all이 층 시간에서 차지하는 몫' }, svs(30, 76, 760, 140, k, b)) + ns.html });
}
drv({ part: 'p4', sub: 'DeepSeek-V3 EP 통신: 유도', short: 'V3 routing', steps: 3,
  title: 'IB가 NVLink보다 3.2배 느리고 SM도 나눠 써\n**token이 가는 노드를 4개로** 묶습니다',
  head: 'expert 256개가 8노드에 퍼져 있을 때 token 하나는 몇 노드로 가나?',
  rows: [[tex(String.raw`\text{top-}K_r\ (K_r = 8)\ \text{만 고르면}\ \Rightarrow\ \text{최대 } 8\text{노드에 IB 송신}`), 0, 110],
    [tex(String.raw`\text{노드 점수} = \sum \text{top-}\tfrac{K_r}{M}\big\{\, s_{i,t} : i \in \text{그 노드}\,\big\}\quad(\tfrac{K_r}{M} = 2)`), 1, 120],
    [tex(String.raw`\text{점수 상위 } \class{g}{M = 4}\ \text{노드 안에서만 top-}K_r\ \Rightarrow\ \text{IB 송신} \le 4\ \text{노드}`), 2, 110],
    [tex(String.raw`\text{노드당 평균 } 3.2\ \text{expert}\ \Rightarrow\ \boxed{\class{g}{K_r \le 4 \times 3.2 \approx 13}}\ \text{까지 같은 통신 비용}`), 3, 120]],
  z: 22, top: 88, lw: 1100, cues: [],
  nar: [['p', '노드를 건너는 EP에서 노드 안 NVLink는 160 GB/s, 노드 간 IB는 50 GB/s로 약 3.2배 차이 나고, 통신 kernel이 계산과 SM을 나눠 써야 함. EP 통신 때문에 계산 대 통신이 약 1:1. 출처는 GShard의 한계가 아니라 이 클러스터 설정(V3 §3.2.2)이며 원문은 GShard를 EP의 원류로만 인용'],
    ['i', 'token이 가는 노드 수를 최대 4로 묶고, IB로는 대상 노드의 같은 index GPU에 한 번만 보낸 뒤 노드 안에서 NVLink로 넘기면 IB 트래픽이 줄고 두 전송이 겹쳐, <b class="g">SM 20개로 두 대역폭을 다</b> 씀']],
  foot: foot(V3P + ' §2.1.2 Node-Limited Routing, §3.2.2, §4.2. ' + tex(String.raw`s_{i,t}`) + ': token t와 expert i의 affinity, ' + tex(String.raw`K_r`) + ': 고르는 routed expert 수, M: 최대 노드 수. routed expert 256개를 8노드의 GPU 64장에 고르게 둠.') });
{
  const panel = (v3) => { let s = '';
    [['노드 A', 0], ['노드 B', 200]].forEach((n) => { s += B(0, n[1], 440, n[1] ? 120 : 84, 'var(--soft2)', 'var(--card)', 10) + T(-12, n[1] + 46, n[0], { a: 'end', z: 15, b: 800, c: 'mute' });
      R(4).map((k) => { const tg = n[1] && k > 0, src = !n[1] && k === 1; s += B(20 + k * 104, n[1] + 18, 88, 46, tg ? BLUE : src ? 'var(--ink)' : 'var(--soft2)', tg ? 'var(--bs)' : 'var(--soft)', 6) + T(64 + k * 104, n[1] + 48, 'GPU ' + k, { z: 14, b: 800, c: tg ? 'blue' : 'ink' }); }); });
    const IB = (x2) => AR(168, 66, x2, 216, SUB, 3);
    if (!v3) s += IB(168) + IB(272) + IB(376) + T(470, 150, 'IB 3번', { a: 'start', z: 16, b: 800, c: 'amber' });
    else s += IB(168) + poly([[168, 266], [168, 300], [272, 300]], BLUE, 3) + AR(272, 300, 272, 268, BLUE, 3) + poly([[272, 300], [376, 300]], BLUE, 3) + AR(376, 300, 376, 268, BLUE, 3)
      + T(470, 150, 'IB 1번', { a: 'start', z: 16, b: 800, c: 'amber' }) + T(470, 300, 'NVLink 2번', { a: 'start', z: 16, b: 800, c: 'blue' });
    return s; };
  let sm = '';
  R(132).forEach((i) => { const c = i % 12, r = Math.floor(i / 12); sm += '<rect x="' + c * 26 + '" y="' + r * 22 + '" width="22" height="18" rx="3" style="fill:' + (i < 20 ? SUB : 'var(--soft2)') + ';fill-opacity:' + (i < 20 ? .8 : 1) + '"/>'; });
  slides.push({ part: 'p4', sub: 'DeepSeek-V3 EP 통신: 2단 dispatch', short: 'V3 dispatch',
    title: 'IB로 같은 index GPU에 한 번 보내고 NVLink로 나눠\n**SM 20개로 두 대역폭을** 다 씁니다', cues: [],
    foot: foot('DeepSeek-V3 §3.2.2 · §3.5.1. 그림은 개념도(노드당 GPU 4장으로 줄임, 실제 노드는 H800 8장). 노드 A GPU 1의 token이 노드 B의 GPU 1 · 2 · 3에 있는 expert로 가는 경우. warp 수는 실제 부하에 따라 동적으로 조정.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: '노드 B의 expert 셋으로 token 하나를 보낼 때' }, inner(80, 76, 500, 18, '노드마다 따로 IB로 보내면', 'b5 m') + svs(120, 120, 560, 330, .82, panel(false))
        + inner(640, 76, 500, 18, 'V3: 같은 index GPU로 IB 한 번 → <b class="g">노드 안 NVLink</b>', 'b5') + svs(680, 120, 560, 330, .82, panel(true))
        + inner(40, 430, 1100, 19, 'IB 트래픽은 노드 수에만 비례하고, IB로 받는 즉시 NVLink로 넘겨 두 링크가 동시에 돎', 'b5'))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .3, head: 'H800 SM 132개 중 통신 몫' }, svs(46, 80, 312, 264, 1.2, sm) + inner(36, 412, 400, 19, '<b class="g">20개</b>를 통신 채널 10개로 나누고 warp specialization', 'b5') + inner(36, 476, 400, 18, 'dispatch: IB 송신 · IB→NVLink 전달 · NVLink 수신 / combine: 그 반대 + 누적', 'b5 m')) });
}
{
  const X0 = 280, Wd = 860, X = (v) => X0 + v / 170 * Wd;
  const R4 = [['EP8 dispatch · NVLink', 153], ['EP8 combine · NVLink', 158], ['EP16 dispatch · RDMA', 43], ['EP64 dispatch · RDMA', 51]];
  let s = '';
  R4.forEach((r, i) => { s += hbar(X0, 44 + i * 62, Wd, 42, r[1], 170, i < 2 ? BLUE : 'var(--mute)', r[0], r[1] + ' GB/s (최대 약 ' + (i < 2 ? 160 : 50) + ')'); });
  const ns = NS([['e', '<b class="g">통제 비교 없음</b>. headline(DeepEP V1, H800 · CX7 400 Gb/s, 4,096 token, hidden 7,168, top-8, FP8 dispatch · BF16 combine): 노드 안 EP8 dispatch 153 GB/s · combine 158 GB/s, 노드 간 EP16~64 43~58 GB/s. low-latency(128 token)는 EP8 dispatch 77 µs, EP256 194 µs. V2는 V1 대비 peak 최대 1.3배, SM 최대 4배 절감(V3식 학습 SM 24 → 4~6)이라고 씀. 같은 원리의 Hybrid-EP는 같은 조건 all-to-all 대비 H100 EP64 dispatch 4,626 대 9,164 µs(Megatron Core Table 7)'],
    ['l', '통신에 H800 SM 132개 중 20개를 써 계산 처리량을 깎고, 그동안 tensor core는 놀아 원문은 통신을 SM에서 떼는 하드웨어를 요청함. 대역폭을 다 써도 all-to-all은 critical path에 남음. Megatron-Core 측정에서 DeepEP를 써도 DeepSeek-V3 EP64에서 all-to-all이 iteration의 30~40%이고, DeepEP의 SM 20개가 GEMM 효율을 약 20% 깎음']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'DeepSeek-V3 EP 통신: 근거와 한계', short: 'V3 근거',
    title: 'DeepEP는 NVLink · RDMA 대역폭 최대치에 닿지만\n**통신에 SM 20개를 떼어** 줍니다', cues: [],
    foot: foot(ref('github deepseek-ai/DeepEP README', 'https://github.com/deepseek-ai/DeepEP') + ': V1 수치는 커밋 567632dd59 판, V2 수치는 커밋 b306af06af("Introducing EPv2") 판. README는 구현이 논문과 조금 다를 수 있다고 씀. 최대 대역폭(약 160 · 50 GB/s)은 README의 측정 조건 문구. V2.5에서 V1을 지웠고 현재는 V2.6.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'DeepEP V1 normal kernel의 병목 대역폭' }, svs(80, 60, 1400, 310, Math.min(1, (ch - 70) / 310), s)) + ns.html });
}

/* ---------- PART 5 EP overlap ---------- */
mapSlide(MAPCFG, 'p5', 5, 'EP overlap 갈래는 **all-to-all을 계산과 겹쳐**\n점점 더 잘게 숨깁니다', 'overlap 지도');
{
  const base = [], mg = [];
  R(4).forEach((i) => { const t = i * 5; base.push([0, t, 1, 'F' + (i + 1), 'F'], cm(1, t + 1, 1, 'a2a'), cm(1, t + 2, 1, 'a2a'), [0, t + 3, 2, 'B' + (i + 1), 'B']); });
  mg.push([0, 0, 1, 'F1', 'F'], cm(1, 1, 1, 'a2a'));
  R(3).forEach((k) => { const t = 2 + k * 3; mg.push([0, t, 1, 'F' + (k + 2), 'F'], [0, t + 1, 2, 'B' + (k + 1), 'B'], cm(1, t, 1, 'a2a'), cm(1, t + 1.5, 1, 'a2a')); });
  mg.push(cm(1, 11, 1, 'a2a'), [0, 12, 2, 'B4', 'B']);
  const a = tl({ lanes: ['계산', '통신'], T: 20, u: 52, rh: 38, lw: 80, segs: base, end: 20 }), b = tl({ lanes: ['계산', '통신'], T: 20, u: 52, rh: 38, lw: 80, segs: mg, end: 14 });
  slides.push({ part: 'p5', sub: 'Megatron-Core overlap: 문제와 통찰', short: 'MCM overlap',
    title: 'DeepEP 뒤에도 all-to-all이 iteration의 30~40%라\n**이웃 micro-batch의 FWD와 BWD를 합쳐** 숨깁니다', cues: [],
    foot: foot(paper('Scalable Training of Mixture-of-Experts Models with Megatron Core', 2026, '2603.07685') + ' §4.2.3. 타임라인은 개념도(마지막 stage, m = 4, F 1칸 · B 2칸 · all-to-all 1칸). backward MLP를 weight gradient(W/mlp)와 data gradient(D/mlp)로 나눠 W/mlp가 F/mlp와 함께 backward dispatch를 숨김.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: '1F1B의 마지막 stage에서 FWD와 BWD' }, inner(40, 76, 1100, 18, 'baseline: all-to-all(a2a)이 끝나야 계산 → 20칸', 'b5 m') + svs(30, 106, 1100, 96, 1, a)
        + inner(40, 236, 1100, 18, 'FWD-BWD 병합: <b class="g">F2와 B1처럼 이웃 micro-batch를 한 단위로</b> 두고 통신을 다른 쪽 계산 뒤로 → 14칸', 'b5') + svs(30, 266, 1100, 96, 1, b)
        + inner(40, 400, 1100, 18, '계산 stream과 통신 stream을 나눔. 첫 FWD(F1)와 마지막 BWD(B4)의 a2a는 짝이 없어 드러남. FWD-FWD 병합은 peak activation이 2배라 FWD-BWD를 택함', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'DeepEP · HybridEP로 대역폭을 다 써도 all-to-all은 critical path에 남아 DeepSeek-V3 EP64에서 iteration의 30~40%. cross-node EP 통신이 layer 시간의 약 절반인데 옆 GEMM은 짧아 숨길 곳이 없음. DualPipe는 같은 문제를 풀지만 schedule이 복잡함(MCM §4.2.3)'],
        ['i', '독립된 일이 overlap 창에 충분하면 all-to-all을 숨길 수 있으므로, 표준 1F1B에서 <b class="g">이웃한 두 micro-batch의 forward와 backward를 한 단위로</b> 합치면 한 쪽 통신이 다른 쪽 계산 뒤에 숨고 메모리도 늘지 않음']]) });
}
{
  const br = hbar(260, 10, 700, 46, 35, 40, SUB, 'DeepEP만', '30~40%') + hbar(260, 76, 700, 46, 5, 40, NEW, '+ FWD-BWD · W/D split', '5% 미만');
  const ns = NS([['e', '통제 비교(DeepSeek-V3, H100, 같은 학습에서 baseline 대 1F1B FWD-BWD + W/D split): EP 통신이 DeepEP 적용 후 iteration의 30~40%에서 <b class="g">5% 미만</b>으로 줄고, expert 통신 지연의 93%를 겹침. dispatcher · overlap · interleaved PP · flexible VPP를 합쳐 all-to-all 몫이 10% 미만. DualPipeV와의 비교는 정성적(VPP가 크면 1F1B가 빠르고, PP · micro-batch가 크면 차이가 줄어듦, 수치 미확인)'],
    ['l', '첫 FWD와 마지막 BWD의 all-to-all은 숨지 못함. all-to-all용으로 SM을 떼면 GEMM 효율이 떨어지고(DeepEP SM 20개에 약 20%), 이득은 micro-batch 수와 all-to-all 비중에 달림. 통신을 숨기고 나면 작은 expert GEMM과 host overhead라는 계산 효율의 벽이 드러남']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'Megatron-Core overlap: 근거와 한계', short: 'MCM 근거',
    title: 'EP 통신 몫이 30~40%에서 5% 미만으로 줄지만\n**첫 FWD와 마지막 BWD는** 드러납니다', cues: [],
    foot: foot('Megatron Core MoE 보고서 §4.2.3 · §4.2.4. 위 막대의 35는 30~40% 범위의 가운데를, 5는 "under 5%"의 상한을 그린 값.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: ch, d: .2, head: 'DeepSeek-V3 · H100: iteration 중 EP 통신 몫' }, svs(40, 80, 1100, 140, Math.min(1, (ch - 90) / 140), br))
      + cardS({ x: 1325, y: 352, w: 475, h: ch, d: .3, cls: 'gl', head: '통신 지연 중 겹친 몫' }, inner(30, 76, 415, 48, '93%', 'b8 g') + inner(30, 146, 415, 19, 'dispatcher 최적화와 함께', 'b5 m')) + ns.html });
}
{
  const no = tl({ lanes: ['계산', '통신'], T: 9, u: 110, rh: 34, lw: 80, segs: [cm(1, 0, 2, 'dispatch'), [0, 2, 4, 'expert GEMM', 'F'], cm(1, 6, 2, 'combine')], end: 8 });
  const ck = tl({ lanes: ['계산', '통신'], T: 9, u: 110, rh: 34, lw: 80, segs: [cm(1, 0, 1, 'd1'), [0, 1, 2.4, 'GEMM 1', 'F'], cm(1, 1, 1, 'd2'), [0, 3.4, 2.4, 'GEMM 2', 'F'], cm(1, 3.4, 1, 'c1'), cm(1, 5.8, 1, 'c2')], end: 6.8 });
  const cm2 = tl({ lanes: ['계산', '통신'], T: 9, u: 110, rh: 34, lw: 80, segs: [cm(1, 0, .3, ''), [0, .3, 4, 'expert GEMM (융합 kernel)', 'F'], cm(1, .3, 4, 'tile 단위 dispatch · combine'), cm(1, 4.3, .3, '')], end: 4.6 });
  slides.push({ part: 'p5', sub: 'Comet: 문제와 통찰', short: 'Comet',
    title: 'chunk로 쪼개 겹치면 GEMM 효율이 떨어져\n**공유 tensor를 나눠 한 kernel 안에서** 겹칩니다', cues: [],
    foot: foot(paper('Comet: Fine-grained Computation-communication Overlapping for Mixture-of-Experts', 2025, '2502.19811') + ' v3. 타임라인은 개념도(MoE 층 하나, 길이는 실제 비율이 아님). Comet은 융합 kernel의 thread block을 통신 producer와 계산 consumer로 나누고 그 비율을 입력 shape에 맞춰 조정.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'MoE 층 하나: 받고 → expert 계산 → 보냄' }, inner(40, 72, 1100, 17, '겹치지 않음', 'b5 m') + svs(30, 98, 1100, 90, 1, no)
        + inner(40, 200, 1100, 17, 'chunk 2개(Tutel · FasterMoE 방식): 조각 GEMM이 느려져 2.4 + 2.4 > 4, 첫 수신과 마지막 송신은 드러남', 'b5 m') + svs(30, 226, 1100, 90, 1, ck)
        + inner(40, 328, 1100, 17, 'Comet: <b class="g">GEMM 하나를 유지</b>한 채 같은 kernel 안에서 tile마다 주고받음', 'b5') + svs(30, 354, 1100, 90, 1, cm2))
      + NC(1325, 352, 475, 588, [['p', 'Mixtral-8x7B · Qwen2-MoE · Phi3.5-MoE를 H800 8장, Megatron-LM으로 돌리면 forward에서 장치 간 통신이 평균 47%. Tutel · FasterMoE처럼 입력을 chunk로 나눠 pipeline하면 chunk가 작을수록 GEMM 효율이 떨어지고 첫 수신 · 마지막 송신은 겹치지 못함. 출처는 GShard의 한계가 아니라 Comet의 자기 측정(Fig. 1)'],
        ['i', 'MoE 층은 통신 → 계산, 계산 → 통신 두 producer-consumer pipeline이 공유 tensor로 이어진 구조이므로, <b class="g">공유 tensor를 쪼개고 계산 순서를 바꾸면</b> GEMM 효율을 잃지 않고 한 융합 kernel 안에서 통신을 잘게 겹칠 수 있음']]) });
}
{
  const br = hbar(230, 10, 700, 44, 86.5, 100, NEW, 'Comet', '86.5%') + hbar(230, 66, 700, 44, 68.6, 100, 'var(--mute)', 'Tutel', '68.6%') + hbar(230, 122, 700, 44, 29.2, 100, 'var(--mute)', 'FasterMoE', '29.2%') + hbar(230, 178, 700, 44, 0, 100, 'var(--mute)', 'Megatron-TE', '겹치지 않음');
  const ns = NS([['e', '통제 비교(같은 Megatron-LM에서 MoE 층만 교체, H800 8장 NVLink): end-to-end 지연이 Megatron-Cutlass 대비 34.1%, Megatron-TE 42.6%, FasterMoE 44.4%, Tutel 31.8% 줄고, 통신 지연을 평균 <b class="g">86.5%</b> 숨김(FasterMoE 29.2%, Tutel 68.6%). headline은 MoE 층 하나 1.96배, end-to-end 평균 1.71배이고, PCIe L20 8장에서도 1.19~1.46배'],
    ['l', '원문에 한계 절은 없음. 실험은 모두 단일 노드 8 GPU이고 노드 간 EP는 측정하지 않았음. 부하 불균형이 커지면 지연이 늘고, block 분할점을 shape마다 맞춰야 함. DeepSeek-V4는 Comet이 Dispatch와 Linear-1, Linear-2와 Combine을 따로 겹쳐 이론 가속이 1.42배에 그친다고 지적함']], [940, 740]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'Comet: 근거와 한계', short: 'Comet 근거',
    title: '같은 Megatron-LM에서 통신의 86.5%를 숨기지만\n**단일 노드 8 GPU에서만** 쟀습니다', cues: [],
    foot: foot('Comet §5.2 Fig. 9 · §5.3 · §5.4 Fig. 14, 초록. 원문은 1만 GPU 규모 production 배포를 적음(외부 채택은 미확인).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: '통신 지연 중 계산 뒤에 숨긴 몫 (H800 8장, 평균)' }, svs(300, 70, 1100, 230, Math.min(1, (ch - 80) / 230), br)) + ns.html });
}
{
  const U = { T: 9, u: 110, rh: 32, lw: 80 };
  const nv = tl(Object.assign({ lanes: ['계산', '통신'], segs: [cm(1, 0, 2, 'Dispatch'), [0, 2, 2, 'L1', 'F'], [0, 4, .6, 'Act', 'F'], [0, 4.6, 2, 'L2', 'F'], cm(1, 6.6, 2, 'Combine')], end: 8.6 }, U));
  const co = tl(Object.assign({ lanes: ['계산', '통신'], segs: [cm(1, 0, 2, 'Dispatch'), [0, .8, 2, 'L1', 'F'], [0, 2.8, .6, 'Act', 'F'], [0, 3.4, 2, 'L2', 'F'], cm(1, 4, 2, 'Combine')], end: 6.05 }, U));
  const wv = [cm(1, 0, .15, '')]; R(3).forEach((k) => { const t = .15 + k * 1.36; wv.push([0, t, .58, 'L1', 'F'], [0, t + .58, .2, '', 'F'], [0, t + .78, .58, 'L2', 'F']); });
  wv.push(cm(1, .2, .7, 'D2'), cm(1, .95, .6, 'D3'), cm(1, 1.75, .6, 'C1'), cm(1, 3.1, .6, 'C2'), cm(1, 4.23, .25, ''));
  const wa = tl(Object.assign({ lanes: ['계산', '통신'], segs: wv, end: 4.48 }, U));
  slides.push({ part: 'p5', sub: 'MegaMoE: 문제와 통찰', short: 'MegaMoE',
    title: 'Comet은 두 구간을 따로 겹쳐 이론 1.42배라\n**expert를 wave로 나눠 한 kernel에서** 흘립니다', cues: [],
    foot: foot(paper('DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence', 2026, '2606.19348') + ' §3.1 Fig. 5. 막대 길이는 개념도(이론 가속에 맞춘 길이), 이론 가속 값은 원문(V4-Flash 설정, naive 대비). L1 · L2: Linear-1 · Linear-2 GEMM, Act: SwiGLU + FP8 cast, D · C: wave별 dispatch · combine. dispatch는 원격 GPU activation을 읽어 오는 pull 방식.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'MoE 층 하나: Dispatch → L1 → Act → L2 → Combine' }, inner(40, 72, 1100, 17, 'naive: 통신과 계산을 차례로', 'b5 m') + svs(30, 98, 1100, 86, 1, nv)
        + inner(40, 196, 1100, 17, 'Comet: Dispatch–L1, L2–Combine을 따로 겹침 → 이론 1.42배', 'b5 m') + svs(30, 222, 1100, 86, 1, co)
        + inner(40, 320, 1100, 17, 'wave 3개: <b class="g">현재 wave 계산 · 다음 wave 수신 · 끝난 expert 송신이 동시에</b> → 이론 1.92배', 'b5') + svs(30, 346, 1100, 86, 1, wa))
      + NC(1325, 352, 475, 588, [['p', 'EP는 복잡한 노드 간 통신으로 interconnect 대역폭과 지연에 큰 요구를 둠. 직전 방법 Comet은 Dispatch와 Linear-1, Linear-2와 Combine을 따로 겹쳐 DeepSeek-V4-Flash 설정에서 이론 가속이 1.42배(출처: V4 Fig. 5의 지적, Comet 원문의 한계 절이 아님)'],
        ['i', '한 MoE 층 안에서 통신 시간의 합이 계산보다 짧으므로, 통신과 계산을 한 pipeline kernel로 합치면 계산이 병목으로 남아 더 낮은 대역폭에서도 성능이 유지됨. <b class="g">expert를 wave로 나누면</b> 한 wave의 token이 도착하는 즉시 계산을 시작함']]) });
}
{
  const br = hbar(180, 10, 380, 44, 1.73, 2, BLUE, '일반 추론', '1.50~1.73배') + hbar(180, 70, 380, 44, 1.96, 2, NEW, '지연 민감', '최대 1.96배');
  const ns = NS([['e', '통제 비교(non-fused baseline 대비, baseline 구성은 미확인): NVIDIA GPU와 Ascend NPU에서 일반 추론 1.50~1.73배, RL rollout · 고속 agent serving 같은 지연 민감 경우 최대 <b class="g">1.96배</b>. 이론 가속(V4-Flash)은 naive 대비 Comet 1.42배, 이 방법 1.92배. 학습에서의 측정은 §3.1에 없음'],
    ['l', '완전 overlap은 C/B ≤ 2d일 때만 성립하고, 계산 · 메모리 · 네트워크를 동시에 최대로 쓰면 전력 throttling이 성능을 깎음. GPU 간 신호 지연이 커 push 대신 pull을 썼고, SwiGLU의 지수 · 나눗셈이 GEMM pipeline을 멈추게 해 저비용 activation을 제안함. 근거가 추론 작업에 한정됨']], [900, 780]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'MegaMoE: 근거와 한계', short: 'MegaMoE 근거',
    title: '대역폭이 아니라 계산 · 통신 비율이 overlap을 정하고\n**추론에서 1.50~1.73배가** 났습니다', cues: [],
    foot: foot('DeepSeek-V4 §3.1 "Observations and Proposals" · "Performance and Open-Sourced Mega-Kernel". C: peak 계산 처리량, B: interconnect 대역폭, h: hidden, d: expert 중간 차원. V4-Pro는 token-expert 쌍당 6hd FLOPs(SwiGLU gate · up · down) 대 3h bytes(FP8 dispatch + BF16 combine). 1 GB/s당 6.1 TFLOP/s. 구현은 DeepGEMM의 MegaMoE kernel. 막대 길이는 1.73을 그림.'),
    body: cardS({ x: 120, y: 352, w: 940, h: ch, d: .2, cls: 'gl', head: '통신을 다 숨기는 조건 (V4-Pro)' }, at(40, 90, tx(tex(String.raw`\dfrac{C}{B} \le \dfrac{V_{\text{comp}}}{V_{\text{comm}}} = \dfrac{6hd}{3h} = \boxed{\class{g}{2d = 6144}}\ \text{FLOPs/Byte}`), 30))
        + inner(40, 220, 860, 19, '이 비율을 넘는 대역폭은 병목이 아니어서 원문은 대역폭을 조건 없이 키우지 말고 균형점을 맞추라고 제안', 'b5'))
      + cardS({ x: 1080, y: 352, w: 720, h: ch, d: .3, head: 'non-fused baseline 대비 가속' }, svs(10, 80, 700, 120, Math.min(.95, (ch - 90) / 120), br)) + ns.html });
}
{
  const G4 = [['통신 경로 · 범위', [['DeepSpeed-MoE (2022)', 'EP all-to-all 지연이 장치 수에 선형으로 늚(추론, 작은 batch) / 노드 안 → 노드 간 2단 all-to-all로 hop O(p) → O(G + p/G)(통신량 2배)'],
      ['Parallel Folding (2025)', 'EP가 DP의 부분 그룹이라 attention과 같은 mapping이 강제됨 / attention과 MoE가 PP만 공유하게 분리해 통신 그룹을 NVLink 안으로 접음'],
      ['Hybrid-EP (NVIDIA)', 'permutation이 token을 top-k번 복제해 중복 트래픽 / token 기반 dispatch, 같은 index로 RDMA 후 노드 안 전달, combine에 reduction 융합']]],
    ['통신 라이브러리', [['UCCL-EP (2025)', 'GPU 주도 RDMA가 GPU · NIC 수직 통합을 요구해 이식성이 낮음 / CPU proxy가 GPU 대신 GPUDirect RDMA를 냄'],
      ['NCCL GIN (2025)', 'host 주도 통신은 계산과 촘촘히 엮을 때 CPU 조정 overhead / NCCL 2.28 Device API에서 GPU가 직접 RDMA를 냄(DeepEP V2의 backend)']]],
    ['overlap · 부하', [['Tutel (2022)', 'expert 부하가 학습 중 최대 4.38배 변함 / 병렬 방식과 pipelining degree를 iteration마다 비용 없이 전환'],
      ['MegaScale-MoE (2025)', '규모가 커질수록 MoE 학습 효율 저하 / 층별 통신 효율 병렬화, operator 사이 · 안 overlap, 통신 압축(352B, Hopper 1,440장, Megatron-LM 대비 1.88배)'],
      ['EPLB (2025)', 'expert 부하가 달라 GPU 부하가 어긋남 / 부하 큰 expert를 복제하고 같은 group을 같은 노드에 배치']]],
    ['expert 계산', [['MegaBlocks (2022)', 'capacity 때문에 token을 버리거나 padding으로 계산 낭비 / expert 계산을 block-sparse 연산으로 바꿔 token을 버리지 않음(dropless)']]]];
  slides.push({ part: 'p5', sub: 'EP 갈래의 선택 논문', short: 'EP 선택',
    title: 'EP 후속은 통신 경로와 라이브러리를 바꾸거나\n**부하와 expert 계산을** 다듬습니다', cues: [],
    foot: foot('각 줄: 논문(연도) 막힌 지점 / 핵심 통찰. DeepSpeed-MoE arXiv:2201.05596, Parallel Folding arXiv:2504.14960, UCCL-EP arXiv:2512.19849, NCCL GIN arXiv:2511.15076, Tutel arXiv:2206.03382, MegaScale-MoE arXiv:2505.11432, MegaBlocks arXiv:2211.15841. Hybrid-EP는 Megatron Core MoE 보고서(arXiv:2603.07685) §4.2.2, EPLB는 ' + ref('github deepseek-ai/EPLB', 'https://github.com/deepseek-ai/eplb') + '.'),
    body: G4.map((g, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 588, d: .2 + i * .1, cls: i === 0 ? 'gl' : '', head: g[0] },
      g[1].map((q, k) => { const y = 74 + k * 168; return (k ? '<div class="abs" style="left:24px;right:24px;top:' + (y - 12) + 'px;border-top:1.5px solid var(--line)"></div>' : '') + inner(24, y, 360, 18, q[0], 'b8') + inner(24, y + 30, 360, 18, q[1], 'b5'); }).join(''))).join('') });
}

/* ---------- PART 6 정리 ---------- */
{
  const R5 = [['방법', '바꾼 것', 'bubble', 'stage당 activation', '같은 갈래 (선택)'],
    ['GPipe (2018)', 'micro-batch m개 + flush', '(p − 1)/m', 'm', '—'],
    ['1F1B (2018 · 2020)', 'forward · backward 번갈아', '(p − 1)/m', 'p 이하', 'PipeOffload'],
    ['Interleaved 1F1B (2021)', '비연속 chunk v개', '(1/v) · (p − 1)/m', '1F1B보다 큼(측정)', '—'],
    ['Zero Bubble (2023)', 'backward를 B · W로', 'ZB-H2는 0 (T_F = T_B = T_W)', 'H1 p, H2 2p − 1', 'Controllable Memory'],
    ['DualPipe (2024)', '양방향 + chunk 쌍 겹치기', '계수 PP/2 − 1', 'PP + 1, parameter 2×', 'Chimera · DualPipeV']];
  slides.push({ part: 'p6', sub: '요약표 ① PP', title: 'PP 갈래는 bubble을 (p − 1)/m에서 0 가까이 줄이며\n**그 값을 메모리로** 치렀습니다', short: '요약표 PP', cues: [],
    foot: foot('p: stage 수, m: micro-batch 수, v: chunk 수. GPipe · 1F1B · Interleaved의 bubble은 이상 시간 대비 비율, Zero Bubble · DualPipe는 stage당 빈 시간 식(비용 격자 장). Interleaved 메모리는 Zero Bubble Table 4 측정.'),
    body: table(120, 352, [330, 340, 360, 300, 310], R5, 84, 19, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R5 = [['방법', '줄이거나 숨긴 통신', '근거 (조건)', '남은 한계', '같은 갈래 (선택)'],
    ['GShard (2020)', 'expert 분할 + token all-to-all', '600B 2,048장 4일 (통제 비교 없음)', 'all-to-all 비중 16% → 36%', 'MegaBlocks'],
    ['DeepSeek-V3 EP 통신 (2024)', '노드 4개 제한 + IB → NVLink 2단', 'NVLink 153 · RDMA 43~58 GB/s (통제 비교 없음)', 'SM 20개, critical path', 'DeepSpeed-MoE · Hybrid-EP · UCCL-EP · NCCL GIN · EPLB'],
    ['Megatron-Core overlap (2026)', '1F1B 이웃 FWD-BWD 병합', '30~40% → 5% 미만 (H100)', '첫 FWD · 마지막 BWD', 'Parallel Folding · MegaScale-MoE'],
    ['Comet (2025)', '공유 tensor 분해 융합 kernel', '통신 86.5% 은닉 (H800 8장)', '단일 노드만 측정', 'Tutel'],
    ['MegaMoE (2026)', 'expert wave pipeline 한 kernel', '추론 1.50~1.73배 (baseline 미확인)', 'C/B ≤ 2d, 전력, 추론만', '—']];
  slides.push({ part: 'p6', sub: '요약표 ② EP', title: 'EP 갈래는 all-to-all 양을 줄인 뒤\n**계산 뒤로 점점 잘게** 숨겨 왔습니다', short: '요약표 EP', cues: [],
    body: table(120, 352, [330, 340, 380, 270, 320], R5, 84, 18, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R6 = [['방법', 'bubble (stage당)', 'activation', 'parameter', 'PP 통신'],
    ['1F1B', tex(String.raw`(p-1)(F+B)`), 'p', '1×', '1×'],
    ['Interleaved 1F1B', tex(String.raw`(p-1)(F+B)/v`), '1F1B보다 큼', '1×', 'v×'],
    ['ZB-H1 (= ZB1P)', tex(String.raw`(p-1)(F+B-2W)`), 'p', '1×', '1×'],
    ['ZB-H2', tex(String.raw`(p-1)(F+B-3W)`), '2p − 1', '1×', '1×'],
    ['DualPipe', tex(String.raw`(\tfrac{p}{2}-1)(F\&B+B-3W)`), 'p + 1', '2×', '1×'],
    ['DualPipeV (같은 장치 수)', tex(String.raw`\tfrac{p-1}{2}(F\&B+B-3W)`), 'p + 1/2', '1×', '2×']];
  slides.push({ part: 'p6', sub: '비용 격자', title: 'bubble 식의 항을 하나씩 빼는 대가로\n**activation이나 parameter가** 늘었습니다', short: '비용', cues: [],
    foot: foot('B는 backward 전체(입력 + weight), DeepSeek-V3 Table 2 표기. ZB 원문 식 ' + tex(String.raw`(p-1)(T_F+T_B-T_W)`) + ' · ' + tex(String.raw`(p-1)(T_F+T_B-2T_W)`) + '에 ' + tex(String.raw`B = T_B + T_W`) + '를 넣은 값. activation은 micro-batch 하나의 activation 단위. DualPipeV는 Sea AI Lab Table 1(같은 장치 수 기준).'),
    body: table(120, 352, [360, 480, 280, 240, 240], R6, 72, 19, (i, j) => (j === 2 || j === 3) && i > 0, .2) });
}
{
  const R4 = [['자리', '쓰는 방법', '근거'],
    ['Megatron-Core', 'interleaved VPP · Flexible Asymmetric VPP, 1F1B all-to-all overlap(FWD-BWD 병합), DeepEP · HybridEP dispatcher, Parallel Folding', 'Megatron Core MoE 보고서 §4.2'],
    ['DeepSeek', 'V4에서도 DualPipe 1F1B overlapping을 mHC에 맞게 고쳐 씀, DualPipe 저장소에 DualPipeV, DeepGEMM에 MegaMoE kernel 공개', 'DeepSeek-V4 §3.4.2 · §3.1, DualPipe README'],
    ['DeepEP', 'V2(NCCL Gin backend), V2.5에서 V1 완전 제거, 현재 V2.6', ref('DeepEP README', 'https://github.com/deepseek-ai/DeepEP')],
    ['Comet', '원문은 1만 GPU 규모 production 배포를 적음(외부 채택은 미확인)', 'Comet 초록']];
  slides.push({ part: 'p6', sub: '2026 채택 현황', title: '2026년 Megatron-Core와 DeepSeek은\n**schedule 안에서 all-to-all을 겹치는 방식을** 씁니다', short: '2026 채택', cues: [],
    body: table(120, 352, [260, 1000, 380], R4, 110, 19, (i, j) => j === 1 && i < 3 && i > 0, .2) });
}
{
  const C = [['긴 문맥', 'sequence가 길어질 때 attention activation을 나누는 일은 PP · EP 밖에 남음', 'Parallelism C (CP)'],
    ['다차원 조립 · 자동화', 'PP · EP · TP · DP · CP의 크기와 배치를 한 번에 정하는 일(Parallel Folding은 attention과 MoE mapping을 분리)', 'Parallelism C'],
    ['계산 효율의 벽', '통신을 숨기고 나면 작은 expert GEMM과 host overhead가 드러남(Megatron Core §4.2.4)', '남은 문제'],
    ['하드웨어 균형', 'C/B 균형점, 전력 throttling, push 신호 지연, SwiGLU 비용(DeepSeek-V4 §3.1)', '남은 문제']];
  slides.push({ part: 'p6', sub: '한계와 다음 계보', title: '긴 문맥과 다차원 조립은 Parallelism C로 넘기고\n**통신을 숨긴 뒤 계산 효율의 벽이** 남습니다', short: '한계', cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 380, d: .2 + i * .1, cls: i < 2 ? 'gl' : '', head: c[0] },
      inner(30, 84, 345, 20, c[1], 'b5') + '<div class="abs" style="left:30px;right:30px;top:260px;border-top:1.5px solid var(--line)"></div>' + inner(30, 284, 345, 20, '→ ' + c[2], 'b7 ' + (i < 2 ? 'g' : 'm')))).join('') });
}
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [], body: el({ cls: 'end-t' }, '끝') });
window.DECK = { parts: PARTS, slides };
