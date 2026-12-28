/* Speculative Decoding deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 모든 방법을 "초안 · 검증 그림"(본 모델 상자, 초안 생성기 상자, 위치 t+1…t+γ 칸, 위치 사이 의존 화살표, 오른쪽 forward 횟수)과
 * "타임라인"(draft · verify 막대)으로 그린다. 방법 그림의 초록(g)은 비교 기준 방식에 없던 칸이다.
 * token 결과 칸은 수락 초록, 거절 호박색, target이 새로 낸 token 파랑으로 칠한다. 수락은 acceptance length τ로 통일한다.
 * 계보도의 갈래 색: 출발점 · 검증 검정, target 위 head · feature 파랑, 병렬 block drafter 호박색, self-drafter 초록. */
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

/* tile 격자: 행 i = Q tile, 열 j = K/V tile. f(i, j)가 {c 색, o 농도, t 글, e 테두리}를 돌려준다 */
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
  + T(x + v / max * w + 12, y + h / 2 + 7, val, { a: 'start', z: 18, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : 'ink' });
const tx = (s, z) => '<div class="abs nw" style="font-size:' + (z || 26) + 'px">' + KT(s) + '</div>';
const at = (l, t, html) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px">' + html + '</div>';

/* ---------- 이 deck의 부품 ---------- */
const nb = (x, y, w, h, t1, t2, c) => B(x, y, w, h, c || 'var(--soft2)', c === NEW ? 'var(--gs)' : c === BLUE ? 'var(--bs)' : c === SUB ? 'var(--soft)' : 'var(--card)', 10)
  + ML(x + w / 2, y + (t2 ? h / 2 - 4 : h / 2 + 7), [].concat(t1), { z: 19, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : c === BLUE ? 'blue' : 'ink' }) + (t2 ? ML(x + w / 2, y + h / 2 + 22, [].concat(t2), { z: 15, b: 600, c: 'mute' }) : '');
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

const DIMC = { '1': '#8a8a8e', 'H': '#0a84ff' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Verify' },
  { id: 'p3', tag: 'PART 3', name: 'MTP' },
  { id: 'p4', tag: 'PART 4', name: 'EAGLE' },
  { id: 'p5', tag: 'PART 5', name: 'Block' },
  { id: 'p6', tag: 'PART 6', name: 'self' },
  { id: 'p7', tag: 'PART 7', name: 'Serve' },
  { id: 'p8', tag: 'PART 8', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];

/* token 칸: a 수락(초록), r 거절(호박색), n target이 새로 낸 token(파랑), d 초안 · 위치(회색), g 기준 방식에 없던 칸(초록) */
const KC = { a: [NEW, 'var(--gs)', 'g'], g: [NEW, 'var(--gs)', 'g'], r: [SUB, 'var(--soft)', 'amber'], n: [BLUE, 'var(--bs)', 'blue'], d: ['var(--soft2)', 'var(--soft)', 'ink'] };
const tk = (x, y, w, h, t, k, z) => { const c = KC[k || 'd']; z = z || 20; return B(x, y, w, h, c[0], c[1], 6) + ML(x + w / 2, y + h / 2 + z * .36, [].concat(t), { z, b: 700, c: c[2] }); };
/* 초안 · 검증 그림의 부품: 모델 상자(k = 'g'면 기준 방식에 없던 상자), 위치 칸 t+1…t+n, 위치 사이 의존 화살표 */
const mbox = (x, y, w, h, name, k, sub) => B(x, y, w, h, k === 'g' ? NEW : 'var(--soft2)', k === 'g' ? 'var(--gs)' : 'var(--soft)', 10)
  + ML(x + w / 2, y + (sub ? h / 2 - 6 : h / 2 + 8), [].concat(name), { z: 21, b: 800, c: k === 'g' ? 'g' : 'ink' }) + (sub ? ML(x + w / 2, y + h / 2 + 22, [].concat(sub), { z: 16, b: 600, c: 'mute' }) : '');
const pos = (cx, y, n, hl, lab) => { let s = ''; for (let i = 1; i <= n; i++) s += tk(cx(i) - 42, y, 84, 48, lab ? lab[i - 1] : 't+' + i, hl && hl(i) ? 'g' : 'd', 19); return s; };
const dep = (cx, y, n, c) => { let s = ''; for (let i = 1; i < n; i++) s += AR(cx(i) + 44, y, cx(i + 1) - 46, y, c || 'var(--mute)', 2.5); return s; };
/* 방법 한 줄: 왼쪽 이름 · 설명, 가운데 그림(1000×170), 오른쪽 forward 횟수 */
const mrow = (y, h, name, desc, g, n, d, cls, k) => cardS({ x: 120, y, w: 1680, h, d, cls }, inner(28, 18, 380, 26, name, 'b8') + inner(28, 62, 380, 19, desc, 'b5 m')
  + svs(420, Math.round((h - 170 * (k || 1)) / 2), 1000, 170, k || 1, g) + inner(1440, Math.round(h / 2 - 30), 220, 20, n, 'b7'));
/* 오른쪽 수치 카드: 머리글, 큰 값, 설명, 조건 */
const numCard = (x, y, w, h, head, big, txt, cond, d) => cardS({ x, y, w, h, d, cls: 'gl', head }, inner(30, 86, w - 60, 44, big, 'b8 g') + inner(30, 160, w - 60, 20, txt, 'b5') + (cond ? inner(30, 270, w - 60, 18, cond, 'b5 m') : ''));
/* 예시 모델(이 deck 공통, Inference Serving deck과 같음): P = 8B 파라미터 BF16 = 16 GB, 층 32, KV head 8, head 차원 128 → token당 KV κ = 128 KiB. H100 SXM: 989 TFLOPS, 3.35 TB/s */
const EX = 'Example model: parameters P = 8B (BF16 16 GB), KV per token ' + tex(String.raw`\kappa = 131{,}072`) + ' B. H100 SXM: BF16 dense 989 TFLOPS, HBM 3.35 TB/s (NVIDIA product page)';


/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * decode step 한 번: prefix → 초안 생성기(방법마다 하나, 점선) → 초안 모양 → target 검증 → 수락 → prefix로. 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  prefix: [20, 302, 150, 40, 'prefix · KV'],
  small: [220, 136, 230, 40, 'small draft model', [2], 1], ngram: [220, 200, 230, 40, 'n-gram copy', [2], 1], head: [220, 264, 230, 40, 'output head · MTP', [2, 3, 5], 1], feat: [220, 328, 230, 40, 'feature drafter', [4], 1],
  par: [220, 392, 230, 40, 'parallel block drafter', [5], 1], self: [220, 456, 230, 40, 'main-model adapter', [6], 1], sparse: [220, 520, 230, 40, 'main model, sparse KV', [7], 1],
  shape: [510, 302, 140, 40, 'draft shape', [2, 4, 5]], verify: [690, 302, 150, 40, 'target verify', [2, 6]], accept: [880, 302, 130, 40, 'accept rule', [2, 3]], out: [1050, 302, 150, 40, 'accepted'],
  hid: [690, 182, 150, 40, 'target hidden', [4, 5]], train: [510, 452, 150, 40, 'drafter train', [3, 4, 6], 1, 'before inference'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~7: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Verify', 'lossless acceptance, token tree, n-gram'], [3, 'PART 3 MTP', 'heads on main-model hidden, trained too'], [4, 'PART 4 EAGLE', 'feature drafter, dynamic tree, multi-layer'],
    [5, 'PART 5 Block', 'block-at-once drafters, path choice'], [6, 'PART 6 self', 'main-model adapter drafts, verify merged'], [7, 'PART 7 Serve', 'sparse-KV self-draft, big batch · long ctx']],
  2: [['Blockwise Parallel', ['head', 'accept'], 'k heads draft ahead, keep greedy matches'], ['Leviathan · Chen', ['small', 'accept'], 'small-model draft accepted by min(1, p/q)'],
    ['SpecInfer', ['shape', 'verify'], 'verify a token tree with one tree mask'], ['Prompt Lookup', ['ngram'], 'copy the span after a prompt n-gram']],
  3: [['Medusa', ['head', 'accept'], 'heads on hidden, typical acceptance'], ['Gloeckle MTP', ['head', 'train'], 'predict n future tokens in pretraining'], ['DeepSeek-V3 MTP', ['head'], 'sequential MTP modules take prior token']],
  4: [['EAGLE', ['feat', 'hid'], 'feature + token one step ahead, sequential'], ['EAGLE-2', ['shape'], 'grow the tree per context by confidence V'], ['EAGLE-3', ['hid', 'train'], 'fuse three layers, drop the feature loss'],
    ['P-EAGLE', ['feat'], 'shared hidden drafts K in one forward']],
  5: [['DFlash', ['par', 'hid'], '5-layer block diffusion, target KV injection'], ['DSpark', ['par', 'shape'], 'light sequential head, per-request length'], ['DFlash 2', ['shape'], 'pick a path from 16 by neighbor-pair score'],
    ['DSpine', ['par'], 'gate prior-position predictions into layers'], ['DNeo', ['hid'], 'merge layer features with one weight each'], ['DMTP', ['head', 'par'], 'native MTP sets token 1, block takes over'], ['JoDD', ['par'], 'diffusion-LM side: neighbor-pair CRF head']],
  6: [['Uno', ['self'], 'diffusion LoRA in each layer drafts'], ['DStreamer', ['self', 'train'], 'adapter trained on verify-survival reward'], ['SoloSpec', ['self', 'verify'], 'verify and next draft in one forward']],
  7: [['MagicDec', ['sparse'], 'fixed-size draft KV, large batch · long ctx']] };
/* 고정 선: 가운데 줄이 decode step 한 번, 아래 선이 다음 step으로 돌아가는 고리 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'),
    dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(200, 96, 270, 480, 'var(--mute)', 'none', 14, true) + T(216, 122, 'drafter (one per method)', { a: 'start', z: 16, b: 700, c: 'mute' })
    + ar(170, 322, 200, 322) + ar(470, 322, 509, 322) + ar(650, 322, 689, 322) + ar(840, 322, 879, 322) + ar(1010, 322, 1049, 322)
    + ar(765, 302, 765, 223) + ar(690, 202, 471, 202) + T(580, 192, 'feature · KV', { z: 14, b: 700, c: 'mute' })
    + dl(510, 472, 486, 472) + ar(486, 472, 471, 472)
    + ln(1125, 342, 1125, 592) + ln(1125, 592, 95, 592) + ar(95, 592, 95, 343) + T(1110, 582, 'append accepted tokens to the prefix, next step', { a: 'end', z: 15, b: 700, c: 'mute' }); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 340, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s papers, number = PART that changed it. Dashed cells exist only in some methods. Each method uses one drafter.',
    'Green border = cell changed by this PART’s papers, number = paper on the right, faded text = cell changed in another PART. Dashed cells exist only in some methods.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Speculative Decoding', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Speculative<br>Decoding')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From Blockwise Parallel Decoding<br>to DSpine · DStreamer · SoloSpec') });

/* ---------- PART 1 개요 ---------- */
{
  const K1 = [['Lossless verification', 'Leviathan · Chen', 'accept with min(1, p/q); on rejection resample from (p − q)+'], ['Verification structure', 'SpecInfer → EAGLE-2 → DSpark', 'chain → token tree → dynamic tree → per-request length'], ['Batch and gain', 'MagicDec', 'shrinks with large batches, returns with long context']];
  const K2 = [['Small model', 'Leviathan'], ['Main-model heads', 'Medusa · MTP'], ['Feature drafter', 'EAGLE 1–3'], ['Parallel block', 'DFlash · DSpark · DSpine'], ['Self-drafter', 'DStreamer · SoloSpec']];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Verification is lossless with one rejection sampling rule;\n**who makes the draft** splits the lineage', short: 'Conclusion', cues: [],
    body: inner(120, 348, 1680, 20, 'Verification and gain', 'b8 m') + K1.map((k, i) => cardS({ x: 120 + i * 570, y: 390, w: 540, h: 230, d: .2 + i * .1, head: k[0] }, inner(30, 82, 480, 22, k[1], 'b8') + inner(30, 140, 480, 20, k[2], 'b5 m'))).join('')
      + inner(120, 660, 1680, 20, 'Draft source · 2022 → 2026, moving into the main model toward the right', 'b8 g')
      + K2.map((k, i) => cardS({ x: 120 + i * 342, y: 708, w: 318, h: 200, d: .5 + i * .08, cls: 'gl', head: k[0] }, inner(26, 92, 266, 21, k[1], 'b7 g'))).join('') });
}
/* 동기 */
drv({ part: 'p1', sub: 'Why it matters: derivation', short: 'Motivation derivation', steps: 2,
  title: 'Weight reads set the decode step time, so\n**up to 295 tokens cost about the same**',
  head: 'At batch 1, how long does one forward with k tokens take?',
  rows: [[tex(String.raw`T(k) \approx \max\Big(\underbrace{\dfrac{2Pk}{F}}_{\text{compute}},\ \underbrace{\dfrac{2P}{BW}}_{\text{weight read}}\Big)`), 0, 150],
    [tex(String.raw`\dfrac{2P}{BW} = \dfrac{16\text{ GB}}{3.35\text{ TB/s}} = 4.78\text{ ms},\qquad \dfrac{2P}{F} = 0.016\text{ ms} \times k`), 1, 120],
    [tex(String.raw`T(k) = 4.78\text{ ms}\quad \text{for}\ \ k \le \boxed{\class{g}{F/BW = 295}}`), 2, 120]],
  z: 26, top: 92, lw: 1100, fig: fig2(1260, 380, ['decode', 'Compute units mostly idle while 16 GB of weights are read'], ['Spare compute', 'Process several tokens in the same single read']), cues: [],
  foot: foot(EX + '. KV reads and attention FLOPs omitted (KV is 0.27 GB at context 2,048). ' + tex(String.raw`2\cdot 8\text{B}/989\text{T} = 0.016`) + ' ms, ' + tex(String.raw`989/3.35 = 295`) + '.') });
{
  const x0 = 90, y0 = 30, w = 620, h = 330, X = (k) => x0 + k / 600 * w, Y = (t) => y0 + h - t / 10 * h;
  let s = axes(x0, y0, w, h, [[1, '1'], [100, '100'], [200, '200'], [300, '300'], [400, '400'], [500, '500'], [600, '600']], [[0, '0'], [2.5, '2.5'], [5, '5'], [7.5, '7.5'], [10, '10']], X, Y, 'Tokens per forward k', 'T(k), ms');
  const pts = []; for (let k = 1; k <= 600; k += 5) pts.push([X(k), Y(Math.max(4.78, .0162 * k))]);
  s += poly(pts, 'var(--ink)', 4) + L(X(295), Y(0), X(295), Y(4.78), 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5') + T(X(295) + 8, Y(0) - 12, 'knee 295', { a: 'start', z: 16, b: 700, c: 'mute' })
    + dot(X(1), Y(4.78), NEW, 9) + dot(X(295), Y(4.78), NEW, 9) + T(X(148), Y(4.78) - 18, 'k = 1 ~ 295: 4.78 ms', { z: 18, b: 800, c: 'g' });
  const tlA = gantt({ lanes: ['plain decode'], T: 21, u: 40, rh: 46, lw: 150, segs: [0, 1, 2].map((i) => [0, i * 5, 4.8, 'token ' + (i + 1), 'var(--ink)']) });
  const tlB = gantt({ lanes: ['draft', 'verify'], T: 21, u: 40, rh: 46, lw: 150, segs: [[0, 0, 1, '', 'var(--mute)'], [1, 1, 5, 'verify 5', 'var(--ink)'], [0, 6, 1, '', 'var(--mute)'], [1, 7, 5, 'verify 5', 'var(--ink)']] });
  slides.push({ part: 'p1', sub: 'Why it matters: figure', short: 'Motivation figure',
    title: 'Verifying 4 drafts in one forward cuts\n**4.78 ms per token to 1.71 ms**',
    cues: [cue('Condition', 'As the batch grows, the spare compute disappears and this gain shrinks (PART 7)')],
    foot: foot(EX + '. Example α = 0.8, γ = 4, draft cost c = 0.05: ' + tex(String.raw`\tau = (1-0.8^5)/(1-0.8) = 3.36`) + ', ' + tex(String.raw`4.78\cdot(1 + 4\cdot 0.05)/3.36 = 1.71`) + ' ms. α · γ · c are defined in PART 2.'),
    body: cardS({ x: 120, y: 352, w: 860, h: 588, d: .2, head: 'As k grows, when does forward time start to rise?' }, sv(30, 90, 800, 420, s))
      + cardS({ x: 1005, y: 352, w: 795, h: 588, d: .4, cls: 'gl', head: 'How many tokens come out in the same time?' }, sv(20, 100, 760, 60, tlA) + inner(170, 170, 600, 19, '1 token every 4.78 ms', 'b5 m')
        + sv(20, 230, 760, 110, tlB) + inner(170, 360, 600, 19, '<b class="g">3.36</b> on average per draft + verify (5.74 ms)', 'b5')) });
}
/* 계보도: 열 = 갈래, 줄 = 순서. 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 장의 "막힌 지점") */
{
  const CW = 210, W = 184, H = 42, P = 60, Yr = (r) => 4 + r * P;
  const ST = { root: ['var(--ink)', 'var(--soft)'], head: [BLUE, 'var(--bs)'], par: [SUB, 'var(--soft)'], self: [NEW, 'var(--gs)'] };
  const N = {}, node = (id, c, r, name, sub, k, dash) => { const x = c * CW, y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10, dash) + T(x + W / 2, y + 19, name, { z: 16, b: 800 }) + T(x + W / 2, y + 36, sub, { z: 12.5, b: 500, c: 'mute' }); };
  const s = [['BP', 0, 0, 'Blockwise Parallel', '2018 · k heads · greedy', 'root'], ['LC', 0, 1, 'Leviathan · Chen', '2022 · 23 · lossless verify', 'root'],
    ['SI', 1, 2, 'SpecInfer', '2023 · token tree', 'root'], ['PL', 2, 2, 'Prompt Lookup', '2023 · n-gram copy', 'root'], ['MD', 1, 3, 'MagicDec', '2024 · long ctx, large batch', 'root'],
    ['ME', 3, 2, 'Medusa', '2024 · independent heads', 'head'], ['GL', 3, 3, 'Gloeckle MTP', '2024 · pretraining heads', 'head', true], ['DV', 3, 4, 'DeepSeek-V3 MTP', '2024 · sequential modules', 'head'],
    ['EA', 4, 3, 'EAGLE', '2024 · sequential feature', 'head'], ['E2', 4, 4, 'EAGLE-2', '2024 · dynamic tree', 'head'], ['E3', 4, 5, 'EAGLE-3', '2025 · multi-layer feature', 'head'], ['PE', 4, 6, 'P-EAGLE', '2026 · parallel drafting', 'head'],
    ['DM', 3, 6, 'DMTP', '2026 · MTP 1st token', 'par'], ['DF', 5, 6, 'DFlash', '2026 · block diffusion', 'par'], ['DK', 5, 7, 'DSpark', '2026 · seq. head · length', 'par'], ['D2', 5, 8, 'DFlash 2', '2026 · candidate path pick', 'par'], ['SP', 5, 9, 'DSpine', '2026 · per-layer inject', 'par'],
    ['DN', 6, 7, 'DNeo', '2026 · keeps coordinates', 'par'], ['JD', 6, 9, 'JoDD', '2026 · diffusion LM side', 'par', true],
    ['UN', 7, 7, 'Uno', '2026 · diffusion LoRA', 'self'], ['ST', 7, 8, 'DStreamer', '2026 · survival reward', 'self'], ['SO', 7, 9, 'SoloSpec', '2026 · LoRA on / off', 'self']].map((a) => node.apply(null, a)).join('');
  const cx = (id) => N[id].x + W / 2, cy = (id) => N[id].y + H / 2, bot = (id) => N[id].y + H;
  const EL = (x, y, t, a) => T(x, y, t, { a: a || 'start', z: 14, b: 700, c: 'mute' });
  const mid = (a, b) => (bot(a) + N[b].y) / 2 + 5;
  const V = (a, b, c, lab, left) => AR(cx(a), bot(a), cx(b), N[b].y - 1, c, 2.2) + EL(cx(a) + (left ? -8 : 8), mid(a, b), lab, left ? 'end' : 'start');
  const el2 = (a, b, c, lab) => L(N[a].x + W, cy(a), cx(b), cy(a), 'stroke:' + c + ';stroke-width:2.2') + AR(cx(b), cy(a), cx(b), N[b].y - 1, c, 2.2) + EL(cx(b) + 8, mid(a, b), lab);
  const bus = L(N.LC.x + W, cy('LC'), cx('ME'), cy('LC'), 'stroke:var(--ink);stroke-width:2.2')
    + [['SI', 'one chain only'], ['PL', 'separate draft model'], ['ME', 'separate draft model']].map((k) => AR(cx(k[0]), cy('LC'), cx(k[0]), N[k[0]].y - 1, k[0] === 'ME' ? BLUE : 'var(--ink)', 2.2) + EL(cx(k[0]) + 8, mid('LC', k[0]), k[1])).join('');
  const XB = N.UN.x - 24;
  const trunk = L(N.DF.x + W, cy('DF'), XB, cy('DF'), 'stroke:' + SUB + ';stroke-width:2.2') + AR(cx('DN'), cy('DF'), cx('DN'), N.DN.y - 1, SUB, 2.2) + EL(N.DF.x + W + 8, cy('DF') - 8, 'dense proj.')
    + L(XB, cy('DF'), XB, cy('SO'), 'stroke:' + NEW + ';stroke-width:2.2') + ['UN', 'ST', 'SO'].map((k) => AR(XB, cy(k), N[k].x - 1, cy(k), NEW, 2.2)).join('') + EL(cx('DN') + 10, cy('DF') - 8, 'separate draft model · KV');
  const e = V('BP', 'LC', 'var(--ink)', 'greedy only') + bus + V('SI', 'MD', 'var(--ink)', 'gain drops at large batch')
    + V('ME', 'GL', BLUE, 'starts from training goal') + V('GL', 'DV', BLUE, 'independent heads') + V('DV', 'DM', SUB, 'sequential: latency linear', true)
    + el2('ME', 'EA', BLUE, 'draft accuracy 0.6') + V('EA', 'E2', BLUE, 'fixed tree shape') + V('E2', 'E3', BLUE, 'SFT data only') + V('E3', 'PE', BLUE, 'sequential per token')
    + el2('E3', 'DF', SUB, 'sequential, stuck at 1 layer') + V('DF', 'DK', SUB, 'later positions collapse') + V('DK', 'D2', SUB, 'sequential head cost') + V('D2', 'SP', SUB, 'fixes after backbone', true) + trunk;
  const LG = [['root', 'origins · verification · serving'], ['head', 'heads · features on target'], ['par', 'parallel block drafter'], ['self', 'self-drafter (main-model adapter)']];
  const lg = LG.map((g, i) => B(i * 340, 604, 28, 24, ST[g[0]][0], ST[g[0]][1], 6) + T(38 + i * 340, 623, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + B(1360, 604, 28, 24, SUB, 'var(--soft)', 6, true) + T(1398, 623, 'dashed: from another problem', { a: 'start', z: 17, b: 600 })
    + T(0, 660, 'Selected papers in the same branch · verification · serving: Sequoia · TurboSpec / SmartSpec · Speculative Speculative Decoding\u2003\u2003draft-free: REST · Lookahead · SuffixDecoding', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(0, 686, 'head · feature: Hydra · FastMTP · SpecForge\u2003\u2003parallel block: PARD', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each paper solves the limit left by the last (arrow labels);\n**the draft source moved into a main-model adapter**', short: 'Lineage map',
    cues: [cue('How to read', 'Columns are draft sources; lower means later. Arrow labels abbreviate Where it was stuck on the later paper’s first slide')],
    body: svg(120, 318, 1680, 694, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const cx = (i) => 380 + (i - 1) * 104;
  const ex = mbox(0, 20, 130, 100, 'main') + mbox(160, 20, 130, 100, 'draft', 'g', 'generator') + AR(294, 70, cx(1) - 46, 70, 'var(--mute)', 2.5) + pos(cx, 46, 4) + dep(cx, 70, 4, NEW)
    + T(cx(2.5), 132, 'arrow = depends on earlier position', { z: 16, b: 700, c: 'g' });
  const tl1 = gantt({ lanes: ['draft', 'main'], T: 14, u: 40, rh: 44, lw: 100, segs: [[0, 0, 1, '', 'var(--mute)'], [0, 1, 1, '', 'var(--mute)'], [0, 2, 1, '', 'var(--mute)'], [1, 3, 5, 'verify', 'var(--ink)'], [0, 8, 1, '', 'var(--mute)'], [0, 9, 1, '', 'var(--mute)'], [0, 10, 1, '', 'var(--mute)'], [1, 11, 3, '', 'var(--ink)']] });
  const res = tk(0, 0, 96, 50, 'sat', 'a') + tk(108, 0, 96, 50, 'on', 'a') + tk(216, 0, 96, 50, 'a', 'r') + tk(324, 0, 96, 50, 'the', 'n')
    + T(48, 82, 'accept', { z: 16, b: 700, c: 'g' }) + T(156, 82, 'accept', { z: 16, b: 700, c: 'g' }) + T(264, 82, 'reject', { z: 16, b: 700, c: 'amber' }) + T(372, 82, 'token from target', { z: 16, b: 700, c: 'blue' });
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'Every method goes on a draft · verify diagram and timeline;\n**only cells new versus the baseline are green**', short: 'Unified notation', cues: [],
    foot: foot('Figure values are examples. γ: draft tokens proposed at once; τ (acceptance length) includes the 1 token from the target, at most γ + 1.'),
    body: cardS({ x: 120, y: 352, w: 940, h: 284, d: .2, head: 'Draft · verify: who fills which slot, in what order' }, sv(40, 90, 880, 150, ex) + inner(40, 236, 860, 18, 'Forward counts (draft · verify) go at the right end', 'b5 m'))
      + cardS({ x: 1085, y: 352, w: 715, h: 284, d: .3, head: 'Timeline: gray draft, black main forward' }, sv(30, 100, 660, 100, tl1) + inner(40, 220, 640, 18, 'bar length = time', 'b5 m'))
      + cardS({ x: 120, y: 656, w: 940, h: 284, d: .4, head: 'Verification result cells' }, sv(60, 100, 440, 100, res) + inner(540, 96, 370, 19, 'Stops at the first rejection, and the target fills that slot', 'b5'))
      + cardS({ x: 1085, y: 656, w: 715, h: 284, d: .5, cls: 'gl', head: 'One acceptance metric: τ' }, at(40, 92, tx(tex(String.raw`\tau = \mathbb{E}\big[\#\,\text{accepted tokens} \mid \text{one verify}\big]`), 26)) + inner(40, 190, 640, 19, 'The example on the left is one sample of τ = 3 (sat · on · the)', 'b5')) });
}

mapSlide(MAPCFG, 'p1', 0, 'This deck’s papers change, within one decode step,\n**the drafter, draft shape and accept rule**', 'Structure map');

/* ---------- PART 2 원조와 무손실 검증 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'The verify branch sets **the accept rule and draft shape**\nand widens draft sources to n-gram copying', 'Verify map');
drv({ part: 'p2', sub: 'Blockwise Parallel Decoding: derivation', short: 'BPD derivation', steps: 2,
  title: 'Each token needs a sequential step, so k heads guess ahead\nand **only the prefix matching greedy is kept**',
  head: 'Emit k future tokens at once; how are wrong ones filtered?',
  rows: [[tex(String.raw`\text{predict: }\ \hat y_{t+j} = \arg\max_y\, p_{\class{g}{j}}(y \mid x_{\le t}),\qquad j = 1,\dots,k`), 0, 110],
    [tex(String.raw`\text{verify: }\ \tilde y_{t+j} = \arg\max_y\, p_1(y \mid x_{\le t},\ \hat y_{t+1:t+j-1})\quad(\text{all } j \text{ in one forward})`), 1, 110],
    [tex(String.raw`\text{accept: }\ \hat k = \max\{\, j : \hat y_{t+i} = \tilde y_{t+i}\ \ \forall i \le j \,\}\ \Rightarrow\ \boxed{x \leftarrow x \,\|\, \hat y_{t+1:t+\hat k}}`), 2, 130]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Greedy decoding needs as many sequential steps as the output length m, and earlier parallelization (non-autoregressive translation · distillation) gave small speedups or lost quality'],
    ['i', 'A Transformer scores every output position in one forward, so once k future tokens are proposed, verification takes a single sequential step']],
  foot: foot(paper('Blockwise Parallel Decoding for Deep Autoregressive Models', 2018, '1811.03115') + '. ' + tex(String.raw`p_1`) + ': original model, ' + tex(String.raw`p_2, \dots, p_k`) + ': added output heads, ' + tex(String.raw`\hat k`) + ': accepted tokens, ' + tex(String.raw`\|`) + ': concatenation.') });
{
  const W = 104, X = (i) => 150 + i * (W + 10), ctx = tk(X(0), 0, W, 50, 'The') + tk(X(1), 0, W, 50, 'cat');
  const prop = ['sat', 'on', 'a', 'mat'], ver = ['sat', 'on', 'the', ''];
  const r0 = T(130, 32, 'predict', { a: 'end', z: 18, b: 800 }) + ctx + prop.map((t, i) => tk(X(2 + i), 0, W, 50, t, 'd') + T(X(2 + i) + W / 2, 76, 'head ' + (i + 1), { z: 15, b: 600, c: 'mute' })).join('');
  const r1 = T(130, 152, 'verify', { a: 'end', z: 18, b: 800 }) + ver.slice(0, 3).map((t, i) => tk(X(2 + i), 120, W, 50, t, i < 2 ? 'a' : 'r')).join('')
    + T(X(5) + W / 2, 152, '…', { z: 22, b: 800, c: 'mute' }) + T(X(2) - 10, 204, 'greedy output of head 1 (original model) at every position at once', { a: 'start', z: 16, b: 600, c: 'mute' });
  const r2 = T(130, 272, 'accept', { a: 'end', z: 18, b: 800 }) + tk(X(0), 240, W, 50, 'The') + tk(X(1), 240, W, 50, 'cat') + tk(X(2), 240, W, 50, 'sat', 'a') + tk(X(3), 240, W, 50, 'on', 'a')
    + tk(X(4), 240, W, 50, 'the', 'n') + T(X(4) + W / 2, 316, 'first token of next block', { z: 15, b: 700, c: 'blue' }) + ML(X(2) + W + 5, 352, [tex(String.raw`\hat k = 2`), ': a · mat dropped'], { z: 17, b: 800, c: 'g' });
  slides.push({ part: 'p2', sub: 'Blockwise Parallel Decoding: figure', short: 'BPD figure', steps: 2,
    title: 'Blocks that keep only the matching prefix\n**get longer only if the base is trained too**', cues: [],
    foot: foot('The left is an example sentence. The paper merges predict and verify into one forward, so verification and the next block’s proposal come from the same call.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'One block going through predict → verify → accept' }, sv(40, 110, 1100, 380, Gs(0, r0) + Gs(1, r1) + Gs(2, r2)))
      + NC(1325, 352, 475, 588, [['e', 'Controlled comparison (WMT14 En-De, Transformer base): heads only with a frozen base give mean accepted block 1.76 (k = 6); fine-tuning the base + distillation gives <b class="g">4.69</b> (k = 8). Wall-clock 3.31× on newstest2014 at k = 8 (BLEU 29.11 → 27.88)'],
        ['l', 'Accepts only greedy matches, so no sampling, and the heads need training. With a frozen base, exact matching is strict and speedup is near zero']]) });
}
drv({ part: 'p2', sub: 'Leviathan · Chen: lossless derivation', short: 'Lossless derivation', steps: 3,
  title: 'To cut K serial target calls, small-model drafts are\n**accepted with min(1, p/q), keeping the distribution p**',
  head: 'How can tokens drawn from draft q be accepted while keeping target p?',
  rows: [[tex(String.raw`x \sim q,\qquad \Pr[\text{accept} \mid x] = \min\!\Big(1,\ \dfrac{p(x)}{q(x)}\Big)`), 0, 120],
    [tex(String.raw`\Pr[x,\ \text{accept}] = q(x)\min\!\Big(1, \dfrac{p(x)}{q(x)}\Big) = \class{g}{\min\big(p(x), q(x)\big)},\quad \beta = \textstyle\sum_x \min(p,q)`), 1, 120],
    [tex(String.raw`\text{if rejected, } x \sim r(x) = \dfrac{\class{g}{(p(x)-q(x))_+}}{1-\beta}\qquad\big(\textstyle\sum_x (p-q)_+ = 1-\beta\big)`), 2, 120],
    [tex(String.raw`\Pr[x] = \min(p,q) + (1-\beta)\,\dfrac{(p-q)_+}{1-\beta} = \boxed{p(x)}`), 3, 120]],
  z: 22, top: 84, lw: 1100, cues: [],
  nar: [['p', 'K tokens need K serial target calls. Prior adaptive computation needs architecture changes · retraining and changes the output; Blockwise Parallel supports greedy only'],
    ['i', 'Even hard generations contain easy parts a small model gets right, and with modified rejection sampling a draft error costs <b class="g">wasted compute</b>, not quality']],
  foot: foot(paper('Fast Inference from Transformers via Speculative Decoding', 2022, '2211.17192') + ' · ' + paper('Accelerating Large Language Model Decoding with Speculative Sampling', 2023, '2302.01318') + '. p: target distribution, q: draft distribution (same prefix), ' + tex(String.raw`(a)_+ = \max(a, 0)`) + '.') });
{
  const V = ['cat', 'dog', 'fox', 'owl'], q = [.3, .5, .1, .1], p = [.5, .3, .15, .05], x0 = 80, bw = 120, gap = 70, base = 380, sc = 560, X = (i) => x0 + i * (bw + gap);
  let s0 = L(x0 - 20, base, X(3) + bw + 20, base, 'stroke:var(--mute);stroke-width:1.5'), s1 = '', s2 = '';
  V.forEach((v, i) => { const mn = Math.min(p[i], q[i]), ex = Math.max(0, p[i] - q[i]);
    s0 += B(X(i), base - q[i] * sc, bw, q[i] * sc, SUB, 'none', 4, true) + B(X(i), base - p[i] * sc, bw, p[i] * sc, 'var(--ink)', 'none', 4) + T(X(i) + bw / 2, base + 30, v, { z: 20, b: 800 })
      + T(X(i) + bw / 2, base + 58, 'p ' + p[i] + ' · q ' + q[i], { z: 15, b: 600, c: 'mute' });
    s1 += '<rect x="' + X(i) + '" y="' + (base - mn * sc) + '" width="' + bw + '" height="' + (mn * sc) + '" rx="4" style="fill:' + NEW + ';fill-opacity:.55"/>' + T(X(i) + bw / 2, base - mn * sc / 2 + 7, String(mn), { z: 17, b: 800, c: 'ink' });
    if (ex > 0) s2 += '<rect x="' + X(i) + '" y="' + (base - p[i] * sc) + '" width="' + bw + '" height="' + (ex * sc) + '" rx="4" style="fill:' + BLUE + ';fill-opacity:.6"/>' + T(X(i) + bw + 8, base - (p[i] - ex / 2) * sc + 6, '+' + ex.toFixed(2), { a: 'start', z: 16, b: 800, c: 'blue' }); });
  const lg = B(0, 0, 26, 18, 'var(--ink)', 'none', 3) + T(34, 16, 'p (target)', { a: 'start', z: 16, b: 700 }) + B(170, 0, 26, 18, SUB, 'none', 3, true) + T(204, 16, 'q (draft)', { a: 'start', z: 16, b: 700, c: 'amber' })
    + Gs(1, '<rect x="320" y="0" width="26" height="18" rx="3" style="fill:' + NEW + ';fill-opacity:.55"/>' + T(354, 16, 'accepted: min(p, q)', { a: 'start', z: 16, b: 700, c: 'g' }))
    + Gs(2, '<rect x="560" y="0" width="26" height="18" rx="3" style="fill:' + BLUE + ';fill-opacity:.6"/>' + T(594, 16, 'resampled: (p − q)+', { a: 'start', z: 16, b: 700, c: 'blue' }));
  const R = [['token', 'accept prob.', 'accept + resample'], ['cat', '1', '0.3 + 0.2 = 0.5'], ['dog', '0.6', '0.3 + 0 = 0.3'], ['fox', '1', '0.1 + 0.05 = 0.15'], ['owl', '0.5', '0.05 + 0 = 0.05']];
  slides.push({ part: 'p2', sub: 'Leviathan · Chen: distribution figure', short: 'Lossless figure', steps: 2,
    title: 'In the example, 75% accepts the draft as is and\n**the other 25% comes from (p − q)+**, restoring p', cues: [],
    foot: foot('Example distribution (vocab of 4). ' + tex(String.raw`\beta = 0.3 + 0.3 + 0.1 + 0.05 = 0.75`) + ', accept probability = ' + tex(String.raw`\min(1, p/q)`) + ', last column = ' + tex(String.raw`\min(p,q) + (p-q)_+`) + '. The rejection probability 0.25 times the resample distribution (0.8, 0, 0.2, 0).'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: 'The share of draft tokens accepted at one position' }, sv(60, 100, 880, 460, Gs(0, s0) + Gs(1, s1) + Gs(2, s2) + '<g transform="translate(0,-10)">' + lg + '</g>'))
      + Hs(2, table(1145, 352, [150, 160, 300], R, 84, 19, (i, j) => j === 2 && i > 0, .1)) });
}
drv({ part: 'p2', sub: 'Leviathan · Chen: expected length derivation', short: 'τ derivation', steps: 2,
  title: 'Accepting each token with prob. α gives, at α = 0.8, γ = 4,\n**τ = 3.36 and a 2.80× speedup**',
  head: 'With γ drafts, how many tokens does one verify yield on average?',
  rows: [[tex(String.raw`\Pr[\text{first } j \text{ all accepted}] = \alpha^{j},\qquad \alpha = \mathbb{E}[\beta] = \mathbb{E}\big[\textstyle\sum_x \min(p, q)\big]`), 0, 120],
    [tex(String.raw`\tau = \sum_{j=0}^{\gamma} \alpha^{j} = \dfrac{1-\alpha^{\gamma+1}}{1-\alpha} = \dfrac{1-0.8^{5}}{0.2} = \class{g}{3.36}`), 1, 130],
    [tex(String.raw`S = \dfrac{\tau}{\gamma c + 1} = \dfrac{3.36}{4\cdot 0.05 + 1} = \boxed{\class{g}{2.80}}\qquad c = \dfrac{\text{draft forward time}}{\text{target forward time}}`), 2, 140]],
  z: 25, top: 92, lw: 1100, fig: fig2(1260, 380, ['j = 0 term', 'Even if all are rejected, the target emits 1 token'], ['Ceiling', 'However large γ is, τ cannot exceed 1/(1 − α) = 5']), cues: [],
  foot: foot('Eq. (1) and Theorem 3.8 of Leviathan 2022. Approximation assuming acceptance is independent per position with the same α. α = 0.8, c = 0.05 are example values.') });
{
  const tauF = (a, g) => (1 - Math.pow(a, g + 1)) / (1 - a), x0 = 70, w = 440, h = 300;
  const XA = (g) => x0 + g / 10 * w, YA = (v) => 30 + h - v / 10 * h, YS = (v) => 30 + h - v / 4 * h;
  let a = axes(x0, 30, w, h, [[0, '0'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10']], [[0, '0'], [2.5, '2.5'], [5, '5'], [7.5, '7.5'], [10, '10']], XA, YA, 'Draft length γ', 'τ');
  [[.6, 'var(--mute)', 'α = 0.6'], [.8, NEW, 'α = 0.8'], [.9, BLUE, 'α = 0.9']].forEach((c) => { const pts = []; for (let g = 0; g <= 10; g++) pts.push([XA(g), YA(tauF(c[0], g))]); a += poly(pts, c[1], 4) + T(XA(10) + 10, YA(tauF(c[0], 10)) + 6, c[2], { a: 'start', z: 17, b: 800, c: c[1] === NEW ? 'g' : c[1] === BLUE ? 'blue' : 'mute' }); });
  a += dot(XA(4), YA(3.36), NEW, 8) + T(XA(4) + 10, YA(3.36) + 26, '3.36', { a: 'start', z: 17, b: 800, c: 'g' });
  let b = axes(x0, 30, w, h, [[1, '1'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10']], [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], XA, YS, 'Draft length γ', 'Speedup S (α = 0.8)');
  [[.05, NEW, 'c = 0.05', 'g'], [.2, SUB, 'c = 0.2', 'amber']].forEach((c) => { const pts = []; let best = [0, 0]; for (let g = 1; g <= 10; g++) { const v = tauF(.8, g) / (g * c[0] + 1); pts.push([XA(g), YS(v)]); if (v > best[1]) best = [g, v]; }
    b += poly(pts, c[1], 4) + dot(XA(best[0]), YS(best[1]), c[1], 8) + T(XA(best[0]), YS(best[1]) - 16, c[2] + ': γ = ' + best[0] + ', ' + best[1].toFixed(2) + '×', { z: 17, b: 800, c: c[3] }); });
  slides.push({ part: 'p2', sub: 'Leviathan · Chen: length and speedup', short: 'τ figure',
    title: 'τ stops at 1/(1 − α), and\n**draft cost, more than acceptance**, sets the speedup', cues: [],
    foot: foot('Curves computed from the previous slide’s formula. ' + tex(String.raw`S(8) = 4.33/1.4 = 3.09`) + ' (c = 0.05), ' + tex(String.raw`S(4) = 3.36/1.8 = 1.87`) + ' (c = 0.2).'),
    body: cardS({ x: 120, y: 352, w: 1040, h: 588, d: .2, head: 'τ and speedup set by acceptance α and draft cost c' }, svs(10, 120, 600, 420, .82, a) + svs(510, 120, 600, 420, .82, b))
      + NC(1185, 352, 615, 588, [['e', 'Controlled comparison (Leviathan: T5-XXL 11B, 1 TPU-v4, batch 1, EnDe, temperature 0): varying only draft size, T5-small at <b class="g">3.4×</b> (α 0.75) beats T5-large at 1.7× (α 0.82). Chen: Chinchilla 70B, 16 TPU v4, batch 1, K = 4: XSum 1.92–2.01×, HumanEval 2.46×, same quality metrics'],
        ['l', 'No gain without spare compute, and a separate draft model must be chosen, trained · served. A single draft chain ends at the first rejection, so τ cannot exceed 1/(1 − α)']]) });
}

/* ---------- PART 2 (이어서) token tree와 draft-free ---------- */
drv({ part: 'p2', sub: 'SpecInfer: derivation', short: 'SpecInfer derivation', steps: 2,
  title: 'A single draft chain is less likely right the longer it is,\nso **a token tree is verified with one mask**',
  head: 'How to verify several candidate paths in one target forward?',
  rows: [[tex(String.raw`\text{chain: } M_{ij} = \mathbf{1}[\,j \le i\,]\qquad(\text{causal mask})`), 0, 100],
    [tex(String.raw`\text{tree: } M_{ij} = \mathbf{1}\big[\,\class{g}{j \in \mathrm{anc}(i) \cup \{i\}}\,\big],\qquad \text{position id} = \mathrm{depth}(i)`), 1, 110],
    [tex(String.raw`\text{test child } c_k \text{ with } \min\!\Big(1, \dfrac{p(c_k)}{q(c_k)}\Big)\text{; if rejected, } \class{g}{p \leftarrow \dfrac{(p-q)_+}{\sum (p-q)_+}}\ \text{, next child}`), 2, 150]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Draft models are 100–1000× smaller than the target, so the chance one sequence is right falls exponentially with length. With LLaMA-7B + LLaMA-68M, stochastic acceptance of 1 candidate is 52–57%'],
    ['i', 'Looking at several candidates raises acceptance sharply (96–97% with top-5), and the whole tree can be verified with one read of the target parameters']],
  foot: foot(paper('SpecInfer: Accelerating Large Language Model Serving with Tree-based Speculative Inference and Verification', 2023, '2305.09781') + '. ' + tex(String.raw`\mathrm{anc}(i)`) + ': ancestors of node i. The paper calls it multi-step speculative sampling.') });
{
  /* 원리 장: chain 하나(폭 1) 대 token tree(폭 5). 칸 글자는 예시 token */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), rj = (x, y, w, h, t) => B(x, y, w, h, SUB, 'var(--soft)', 3) + T(x + w / 2, y + h / 2 + 6, t, { z: 17, b: 700, c: 'amber' });
  const chain = (y, ws, ks) => ws.map((t, i) => (i ? AR(24 + i * 118 - 18, y + 20, 24 + i * 118, y + 20, 'var(--mute)', 2) : '') + (ks[i] === 'r' ? rj(24 + i * 118, y, 100, 40, t) : kc(24 + i * 118, y, 100, 40, ks[i], ks[i] === 'x' ? '' : t))).join('');
  const B1 = lt(30, 'one draft chain (depth 5)') + chain(50, ['The', 'cat', 'sat', 'a', 'mat', ''], ['v', 'a', 'a', 'r', 'x', 'x']) + lt(124, 'the first rejection discards every later position', 'ink', 20)
    + lt(210, 'LLaMA-68M, one candidate: stochastic acceptance 52–57%') + lt(240, 'a whole sequence matches with exponentially lower odds') + lt(330, 'verify: one target forward, causal mask', 'ink', 21);
  const A1 = lt(30, 'token tree (5 paths)') + kc(24, 140, 100, 40, 'v', 'The')
    + [['cat', 'sat', 'on', 'a'], ['cat', 'sat', 'in'], ['cat', 'ran'], ['dog', 'sat'], ['dog', 'ran']].map((r, j) => { const y = 50 + j * 46;
      return AR(124, 160, 160, y + 20, 'var(--mute)', 1.5) + r.map((t, i) => kc(160 + i * 118, y, 100, 40, j === 0 ? 'a' : 'v', t, 16)).join(''); }).join('')
    + lt(300, 'one matching candidate is enough (top-5 acceptance 96–97%)') + lt(340, 'verify: one target forward, tree mask', 'ink', 21);
  principle({ part: 'p2', sub: 'SpecInfer: chain and tree', short: 'SpecInfer principle', labs: ['Before', 'After', 'Unchanged'],
    title: 'A draft chain ends at the first rejection;\na tree **verifies many paths in one forward**', metric: 'verified tokens per step (greedy)',
    B: { h: 'Width 1: one draft chain', fig: B1, v: 2.95, t: '2.95' }, A: { h: 'SpecInfer: width-5 token tree', fig: A1, v: 3.43, t: '3.43' },
    keep: 'Same target LLaMA-7B, draft LLaMA-68M, depth 8 and Alpaca; only the tree width goes from 1 to 5',
    foot: foot('Tokens are examples. 52–57% and 96–97% are the paper’s one-candidate and top-5 acceptance rates (LLaMA-7B + LLaMA-68M). Bars are greedy values from §6.4 Table 2 (stochastic 1.79 → 2.38). Bars start at 0.') });
}
{
  const ND = [['cat', 1, 0, null], ['dog', 1, 1, null], ['sat', 2, 0, 0], ['ran', 2, 1, 0], ['sat', 2, 2, 1]];
  const P = (k) => ({ x: 150 + ND[k][1] * 170, y: [40, 170, 300][ND[k][2]] - (ND[k][1] === 1 ? -40 : 0) });
  let tr = B(0, 160, 110, 54, 'var(--soft2)', 'var(--soft)', 8) + T(55, 194, 'The', { z: 19, b: 800 }) + T(55, 240, 'prefix', { z: 15, b: 600, c: 'mute' });
  ND.forEach((n, k) => { const p = P(k), par = n[3] == null ? { x: 0, y: 160 } : P(n[3]), px = n[3] == null ? 110 : par.x + 110, py = n[3] == null ? 187 : par.y + 27;
    tr += L(px, py, p.x, p.y + 27, 'stroke:var(--mute);stroke-width:2.5') + tk(p.x, p.y, 110, 54, n[0], 'd') + T(p.x + 55, p.y - 10, 'node ' + (k + 1), { z: 15, b: 800, c: 'mute' }); });
  const path = Gs(2, tk(P(0).x, P(0).y, 110, 54, 'cat', 'a') + tk(P(2).x, P(2).y, 110, 54, 'sat', 'a') + tk(P(2).x + 170, P(2).y, 110, 54, 'on', 'n') + L(P(2).x + 110, P(2).y + 27, P(2).x + 170, P(2).y + 27, 'stroke:' + BLUE + ';stroke-width:2.5;stroke-dasharray:6 4'));
  const anc = [[0], [1], [0, 2], [0, 3], [1, 4]];
  const mk = grid({ nr: 5, nc: 5, cw: 62, ch: 56, cl: ['1', '2', '3', '4', '5'], rl: ['1 cat', '2 dog', '3 sat', '4 ran', '5 sat'], f: (i, j) => anc[i].indexOf(j) >= 0 ? { c: NEW, o: .7, t: '1', tc: 'bg' } : {} });
  const ns = NS([['e', 'Controlled comparison (LLaMA-7B + LLaMA-68M, depth 8, Alpaca): changing only tree width 1 → 5 raises verified tokens per step from greedy 2.95 → <b class="g">3.43</b>, stochastic 1.79 → <b class="g">2.38</b>. On the same tree, multi-step sampling is 1.27–1.28× naive sampling'],
    ['l', 'The tree expansion shape is a static setting, and the gain shrinks with batch: at batch 4 or more, wide trees make verification expensive']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'SpecInfer: figure', short: 'SpecInfer figure', steps: 2,
    title: 'Verifying several paths at once with a tree\n**raises tokens per step from width 1 to 5**', cues: [],
    foot: foot('The tree above is an example. The same 5 nodes as a chain give 1 path (depth 5).'),
    body: cardS({ x: 120, y: 352, w: 900, h: ch, d: .2, head: 'Draft token tree and verification result' }, svs(80, 84, 800, 360, ch > 400 ? .9 : .78, tr + path))
      + Hs(1, cardS({ x: 1045, y: 352, w: 755, h: ch, d: .1, cls: 'gl', head: 'Tree mask: row = node, column = visible node' }, svs(250, 110, 340, 320, .78, mk) + inner(40, ch - 60, 680, 19, 'Node 4 (ran) sees only 1 (cat) and itself, not the dog branch', 'b5')))
      + ns.html });
}
drv({ part: 'p2', sub: 'Prompt Lookup: derivation', short: 'PLD derivation', steps: 2,
  title: 'Instead of keeping a separate draft model,\n**copy what follows an n-gram in the prompt**',
  head: 'How to get drafts without a draft model?',
  rows: [[tex(String.raw`s = x_{t-n+1:t}\qquad(\text{last } n\text{-gram, trying } n = 3 \to 1)`), 0, 100],
    [tex(String.raw`\text{find: } i \ \text{ s.t. }\ x_{i:i+n-1} = s,\quad i + n - 1 < t - n + 1`), 1, 100],
    [tex(String.raw`\text{draft} = \class{g}{x_{i+n\,:\,i+n+K-1}},\ \ K = 10\qquad \underbrace{\text{verify as before}}_{\text{draft cost } c \approx 0}`), 2, 150]],
  z: 24, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Getting drafts requires a separate draft model (the burden Leviathan · Chen left)'],
    ['i', 'In input-grounded tasks such as summarization · document QA · code editing, input and output share many n-grams, so string search over the prompt yields drafts']],
  foot: foot('Prompt Lookup Decoding, 2023, ' + ref('GitHub apoorvumang/prompt-lookup-decoding', 'https://github.com/apoorvumang/prompt-lookup-decoding') + '. i: position within the prompt and output so far.') });
{
  const PT = ['def', 'area', '(', 'r', ')', ':', 'return', '3.14', '*', 'r'], OUT = ['def', 'circle_area', '(', 'r', ')'], W = 104, X = (i) => i * (W + 8);
  let s = T(0, -14, 'prompt: rename this function to circle_area', { a: 'start', z: 18, b: 700, c: 'mute' });
  PT.forEach((t, i) => { s += tk(X(i), 0, W, 50, t, i >= 2 && i <= 4 ? 'g' : 'd', 18); });
  s += T(0, 132, 'output so far', { a: 'start', z: 18, b: 700, c: 'mute' });
  OUT.forEach((t, i) => { s += tk(X(i) + (i > 1 ? 70 : 0), 150, i === 1 ? W + 70 : W, 50, t, i >= 2 ? 'g' : 'd', 18); });
  s += T(X(3) + 70 + W / 2, 228, 'last 3-gram', { z: 16, b: 800, c: 'g' });
  const cp = Gs(1, ['…', ':', 'return', '3.14', '*', 'r'].slice(1).map((t, i) => tk(X(5 + i) + 70, 150, W, 50, t, 'n', 18)).join('') + AR(X(5) + W / 2, 54, X(5) + 70 + W / 2, 146, BLUE, 3)
    + T(X(7) + 70, 228, 'copied draft → target verifies', { z: 16, b: 800, c: 'blue' }));
  slides.push({ part: 'p2', sub: 'Prompt Lookup: figure', short: 'PLD figure', steps: 1,
    title: 'When the output rewrites the input,\n**it averages 2.4× with no draft model**', cues: [],
    foot: foot('The left is an example code edit.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'What follows the same 3-gram in the prompt becomes the draft' }, svs(40, 190, 1190, 240, .9, s + cp))
      + NC(1325, 352, 475, 588, [['e', '<b class="g">No controlled comparison</b> (only vs greedy decoding). 1 A100 40GB, Mistral-7B-Instruct, greedy, n-gram 3 · length 10: 2.4× on average for summarization · document QA'],
        ['l', 'Sampling was not tested, n-gram 3 · length 10 were barely tuned, and the gain is small when output does not overlap the input, as in free generation']]) });
}

/* ---------- PART 3 본 모델 안의 head ---------- */
mapSlide(MAPCFG, 'p3', 3, 'The MTP branch drafts with **heads on the main model**\nand trains them from pretraining on', 'MTP map');
drv({ part: 'p3', sub: 'Medusa: derivation', short: 'Medusa derivation', steps: 2,
  title: 'To drop the burden of a separate draft model,\n**only heads are added on the main model’s hidden**',
  head: 'How to emit several future tokens from one main-model hidden?',
  rows: [[tex(String.raw`\text{main model: } p_t = \mathrm{softmax}(W h_t) \to x_{t+1}`), 0, 100],
    [tex(String.raw`\text{head } k\text{: } p^{(k)}_t = \mathrm{softmax}\big(\class{g}{W^{(k)}_2\,(\mathrm{SiLU}(W^{(k)}_1 h_t) + h_t)}\big) \to x_{t+k+1}`), 1, 120],
    [tex(String.raw`\text{typical acceptance: } p(x) > \class{g}{\min\!\big(\epsilon,\ \delta\, e^{-H(p)}\big)}\ \Rightarrow\ \text{accept}`), 2, 120]],
  z: 23, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Obtaining a separate draft model and maintaining · serving it with the target is cumbersome (the burden Leviathan · Chen left)'],
    ['i', 'Light heads on the main model’s last hidden can predict several future tokens, so <b class="g">no separate model is needed</b>']],
  foot: foot(paper('Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads', 2024, '2401.10774') + '. ε · δ: hyperparameters, H(p): entropy of the target distribution.') });
{
  let st = mbox(0, 120, 170, 100, 'main model', '', 'frozen (Medusa-1)') + AR(174, 170, 230, 170, 'var(--mute)', 2.5) + T(202, 158, 'h', { z: 18, b: 800 });
  const HD = [['LM head', 't+1', ['sat']], ['head 1', 't+2', ['on', 'in']], ['head 2', 't+3', ['the', 'a', 'my']]];
  HD.forEach((h, i) => { const y = 40 + i * 110; st += AR(230, 170, 250, y + 30, 'var(--mute)', 2) + mbox(254, y, 130, 60, h[0], i ? 'g' : '') + T(400, y + 22, h[1], { a: 'start', z: 16, b: 700, c: 'mute' }) + T(400, y + 48, 'top-' + h[2].length + ': ' + h[2].join(' · '), { a: 'start', z: 17, b: 800, c: i ? 'g' : 'ink' }); });
  let tr = tk(0, 150, 80, 44, 'sat', 'd', 17); [['on', 60], ['in', 250]].forEach((a, i) => { tr += L(80, 172, 130, a[1] + 22, 'stroke:var(--mute);stroke-width:2') + tk(130, a[1], 80, 44, a[0], 'g', 17);
    ['the', 'a', 'my'].forEach((b, j) => { const y = a[1] - 50 + j * 50; tr += L(210, a[1] + 22, 260, y + 20, 'stroke:var(--mute);stroke-width:2') + tk(260, y, 80, 40, b, 'g', 16); }); });
  tr += T(170, 350, '1 × 2 × 3 = 6 paths', { z: 18, b: 800, c: 'g' });
  slides.push({ part: 'p3', sub: 'Medusa: figure', short: 'Medusa figure',
    title: 'It verifies a tree of per-head top-k products;\n**training the backbone too gives 2.18 → 2.83×**', cues: [],
    foot: foot('The left shows example candidates. The paper uses a fixed tree keeping only high-accuracy combinations from the top-k product of 4–5 heads.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Candidate tree from the top-k of 3 heads' }, sv(40, 110, 620, 400, st) + sv(720, 110, 400, 380, tr))
      + NC(1325, 352, 475, 588, [['e', 'Controlled comparison (Vicuna-7B): frozen backbone (Medusa-1) 2.18×, trained together (Medusa-2) <b class="g">2.83×</b>. Ablations: a 64-node tree beats 256 nodes, and typical acceptance beats rejection'],
        ['l', 'Heads are independent, so they do not see earlier tokens and later heads’ accuracy drops sharply. Typical acceptance does not keep the output distribution equal to p']]) });
}
/* MTP 두 편은 한 장씩: 첫 장이 곧 마지막 장이라 네 박자를 한 화면에 둔다 */
{
  const cx = (i) => 420 + (i - 1) * 140, base = mbox(0, 40, 150, 90, 'main model') + AR(154, 85, cx(1) - 46, 85, 'var(--mute)', 2.5) + T(cx(1), 152, 'LM head', { z: 15, b: 600, c: 'mute' });
  const heads = (lab) => [2, 3, 4].map((i) => T(cx(i), 152, lab, { z: 15, b: 700, c: 'g' })).join('');
  const glo = mbox(0, 40, 150, 90, 'shared trunk', 'g') + AR(154, 85, cx(1) - 46, 85, 'var(--mute)', 2.5) + pos(cx, 61, 4, (i) => i > 1) + heads('head') + T(cx(1), 152, 'head 1', { z: 15, b: 600, c: 'mute' })
;
  const dsv = base + pos(cx, 61, 4, (i) => i > 1) + dep(cx, 85, 4, NEW) + heads('MTP module') + T(cx(2.5), 40, 'hidden + previous token embedding', { z: 15, b: 700, c: 'g' });
  const n1 = N4([['p', 'A problem from the <b class="g">training objective</b>, not speed: next-token training puts little pressure on choice points that decide many later tokens'],
    ['i', 'Pretraining a shared trunk to predict n future tokens puts the far future into representations; its heads then draft self-speculatively'],
    ['e', 'Quality, controlled: a 13B code model at equal compute scores MBPP pass@1 30.5 at n = 4 vs 26.0 at n = 1. Speed: no controlled comparison with other drafters (7B, greedy, 4 heads: 2.74–3.05×)'],
    ['l', 'No principle for choosing n, weak gains on natural-language benchmarks, and parallel heads do not always win (sequential heads lead on APPS)']]);
  slides.push({ part: 'p3', sub: 'Gloeckle MTP', short: 'Gloeckle MTP',
    title: 'Next-token training learns little about the far future,\nso it **pretrains to predict n future tokens together**', cues: [],
    foot: foot(paper('Better & Faster Large Language Models via Multi-token Prediction', 2024, '2404.19737') + '. ' + tex(String.raw`f_s`) + ': shared trunk, ' + tex(String.raw`z_t`) + ': trunk output. Green marks what Medusa lacked.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: n1.top - 372, d: .2, head: 'n heads on a shared trunk, trained with the pretraining loss' }, at(40, 84, tx(tex(String.raw`\mathcal{L}_n = -\sum_t \sum_{i=1}^{n} \log P_\theta(x_{t+i} \mid z_t),\quad z_t = f_s(x_{\le t})\qquad \text{jointly from pretraining; heads draft at inference}`), 24)) + svs(300, 150, 1000, 170, Math.min(1, (n1.top - 372 - 170) / 170), glo))
      + n1.html });
  const n2 = N4([['p', 'Also <b class="g">training-side</b>: a denser signal, as next-token training weakly prepares for the far future; independent heads miss each other’s outputs'],
    ['i', 'Sequential modules take the prior depth’s hidden and <b class="g">the actual next-token embedding</b>, keeping the causal chain'],
    ['e', 'Quality, controlled: same architecture · data, MTP on/off only: Large MoE HumanEval 44.5 → 53.7 (MTP removed at inference)'],
    ['l', 'Being sequential, several tokens need step-by-step execution, so latency grows linearly with block length (noted by DMTP)']]);
  slides.push({ part: 'p3', sub: 'DeepSeek-V3 MTP', short: 'DeepSeek-V3 MTP',
    title: 'Independent heads do not see each other’s tokens,\nso **sequential modules take the previous token**', cues: [],
    foot: foot(paper('DeepSeek-V3 Technical Report §2.2', 2024, '2412.19437') + '. ' + tex(String.raw`M_k`) + ': projection matrix, ' + tex(String.raw`\mathrm{TRM}_k`) + ': Transformer block. Green marks what independent heads lacked.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: n2.top - 372, d: .2, head: 'MTP module k takes the previous depth’s hidden and the next token' }, at(40, 84, tx(tex(String.raw`h'^{k}_i = M_k\big[\mathrm{RMSNorm}(\class{g}{h^{k-1}_i});\ \mathrm{RMSNorm}(\class{g}{\mathrm{Emb}(t_{i+k})})\big],\ \ h^k = \mathrm{TRM}_k(h'^k)`), 24)) + svs(300, 150, 1000, 170, Math.min(1, (n2.top - 372 - 170) / 170), dsv))
      + n2.html });
}

/* ---------- PART 4 feature drafter ---------- */
mapSlide(MAPCFG, 'p4', 4, 'The EAGLE branch drafts by **chaining target features**\nand grows the tree per context', 'EAGLE map');
drv({ part: 'p4', sub: 'EAGLE: derivation', short: 'EAGLE derivation', steps: 2,
  title: 'Medusa heads reach only 0.6 draft accuracy, so\n**a drafter chains features sequentially**',
  head: 'How to cheaply make drafts more accurate than independent heads?',
  rows: [[tex(String.raw`\text{Medusa: } p_{t+k} = \mathrm{Head}_k(h_t)\qquad(\text{independent per position})`), 0, 100],
    [tex(String.raw`\text{EAGLE: } f_{t+1} = D_\phi\big(\mathrm{FC}[\,\class{g}{f_t};\ e(x_{t+1})\,]\big),\quad p_{t+2} = \mathrm{LMHead}(f_{t+1})`), 1, 120],
    [tex(String.raw`\text{input } e(\class{g}{x_{t+1}})\text{: token actually sampled one step ahead}\ \Rightarrow\ \text{resolves the feature fork}`), 2, 120]],
  z: 23, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Small targets like 7B have no matching small draft model, and Medusa (about 0.6) · Lookahead (below 0.6) have low draft accuracy'],
    ['i', 'The target’s last-layer <b class="g">features</b> are more regular than tokens and easier to predict, and feeding the token sampled one step ahead removes sampling uncertainty']],
  foot: foot(paper('EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty', 2024, '2401.15077') + '. ' + tex(String.raw`f_t`) + ': feature right before the target LM head, ' + tex(String.raw`D_\phi`) + ': 1-layer decoder.') });
{
  /* 원리 장: drafter 입력만 다른 원문 통제 비교(token 대 feature + 한 step 앞 token) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const dr = (lab) => B(250, 150, 320, 60, 'var(--soft2)', 'var(--soft)', 8) + T(410, 188, lab, { z: 20, b: 800 }) + AR(570, 180, 640, 180, 'var(--mute)', 2.5) + kc(644, 160, 130, 40, 'v', 'p(t+2)');
  const B2 = lt(30, 'drafter input = embeddings of previous tokens') + ['sat', 'on'].map((t, i) => kc(150 + i * 300, 56, 220, 40, 'v', 'e(' + t + ')') + AR(260 + i * 300, 96, 300 + i * 40, 148, 'var(--mute)', 2)).join('') + dr('drafter (FC + 1 layer)')
    + lt(270, 'predicts the next token at the token level', 'ink', 20) + lt(302, 'the paper’s observation: tokens are less regular than features');
  const A2 = lt(30, 'drafter input = [feature f; token one step ahead]') + kc(150, 56, 220, 40, 'a', 'f<tspan baseline-shift="sub" font-size="70%">t</tspan>') + kc(450, 56, 220, 40, 'a', 'e(x<tspan baseline-shift="sub" font-size="70%">t+1</tspan>)') + AR(260, 96, 300, 148, NEW, 2) + AR(560, 96, 340, 148, NEW, 2) + dr('drafter (FC + 1 layer)')
    + lt(270, 'carries the feature before the target LM head', 'g', 20) + lt(302, 'the sampled token picks the feature’s branch');
  principle({ part: 'p4', sub: 'EAGLE: drafter input', short: 'EAGLE principle', labs: ['Before', 'After', 'Unchanged'],
    title: 'A token-only drafter misses the next feature’s branch,\nso it takes **the feature and the token one step ahead**', metric: 'speedup (Vicuna 7B, MT-bench)',
    B: { h: 'Paper baseline: token-input drafter', fig: B2, v: 1.5, t: '1.5×' }, A: { h: 'EAGLE: feature + token one step ahead', fig: A2, v: 2.8, t: '2.8×' },
    keep: 'Same target Vicuna 7B, MT-bench, temperature 0 and drafter architecture; only the drafter input changes',
    foot: foot('Conceptual figure. The middle step (feature input only) is 1.9×. Bars are the controlled comparison in §1 Figure 4 and start at 0.') });
}
{
  const cx = (i) => 420 + (i - 1) * 140;
  const med = mbox(0, 40, 150, 90, 'main model') + AR(154, 85, cx(1) - 46, 85, 'var(--mute)', 2.5) + pos(cx, 61, 4) + [2, 3, 4].map((i) => T(cx(i), 152, 'head', { z: 15, b: 600, c: 'mute' })).join('');
  const eag = mbox(0, 40, 150, 90, 'main model') + mbox(180, 40, 150, 90, 'drafter', 'g', 'FC + 1 layer') + AR(154, 85, 176, 85, 'var(--mute)', 2.5) + T(165, 30, 'f', { z: 16, b: 800 }) + AR(334, 85, cx(1) - 46, 85, 'var(--mute)', 2.5)
    + pos(cx, 61, 4) + dep(cx, 85, 4, NEW) + T(cx(2.5), 152, 'one slot at a time, passing features on', { z: 15, b: 700, c: 'g' });
  const ns = NS([['e', 'Controlled (Vicuna 7B, MT-bench, temp 0, drafter input only): token 1.5× → feature 1.9× → feature + token one step ahead <b class="g">2.8×</b>. Tree vs chain: τ 3.20 → 3.94'],
    ['l', 'The draft tree shape is static, set by position only, and the speedup falls to 1.5× on MoE (Mixtral)']], [1000, 680]);
  slides.push({ part: 'p4', sub: 'EAGLE: figure', short: 'EAGLE figure',
    title: 'Feature input and the token one step ahead\n**raise the speedup from 1.5× to 2.8×**', cues: [],
    foot: foot('Green marks what the row above (Medusa) lacked.'),
    body: mrow(352, 176, 'Medusa', 'independent head per position', med, 'main model ×1<br>+ 3 heads (parallel)', .2)
      + mrow(540, 176, 'EAGLE', 'feature-level autoregressive drafter', eag, 'main model ×1<br>+ drafter ×4 (sequential)', .4, 'gl')
      + ns.html });
}
drv({ part: 'p4', sub: 'EAGLE-2: derivation', short: 'EAGLE-2 derivation', steps: 2,
  title: 'A fixed tree’s shape ignores context, so\n**the tree grows by confidence products**',
  head: 'How to choose, per context, which nodes go into verification?',
  rows: [[tex(String.raw`\text{EAGLE: tree shape} = \text{fixed per depth}\qquad(\text{assumes acceptance depends only on position})`), 0, 100],
    [tex(String.raw`V(u) = \prod_{j \in \text{path}(u)} c_j\ \approx\ \class{g}{\Pr[u \text{ accepted}]}`), 1, 130],
    [tex(String.raw`\text{expand: grow only top-} k \text{ nodes by } V,\quad \text{rerank: } \class{g}{\text{verify only top-} m \text{ by } V}`), 2, 110]],
  z: 23, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Static trees (Sequoia · EAGLE · Medusa) assume acceptance depends only on position, but even at the same position acceptance varies widely with context (Vicuna 7B, Alpaca)'],
    ['i', 'Drafter confidence approximates acceptance well: below 0.05 confidence, acceptance is about 0.04; above 0.95, about 0.98']],
  foot: foot(paper('EAGLE-2: Faster Inference of Language Models with Dynamic Draft Trees', 2024, '2406.16858') + '. ' + tex(String.raw`c_j`) + ': token probability from the drafter (confidence), V: product of confidences along the path.') });
{
  const ND = [['is', 0, .7, null], ['was', 1, .2, null], ['a', 2, .42, 0], ['the', 3, .21, 0], ['not', 4, .1, 1], ['good', 5, .336, 2]];
  const PS = [[150, 40], [150, 250], [330, 0], [330, 110], [330, 250], [510, 0]];
  const tree = (sel, c) => { let s = tk(0, 145, 90, 44, 'It', 'd', 17); ND.forEach((n, k) => { const p = PS[k], par = n[3] == null ? [0, 145] : PS[n[3]], on = sel.indexOf(k) >= 0;
    s += L(par[0] + (n[3] == null ? 90 : 120), par[1] + (n[3] == null ? 22 : 24), p[0], p[1] + 24, 'stroke:var(--mute);stroke-width:2') + B(p[0], p[1], 120, 48, on ? c : 'var(--soft2)', on ? (c === NEW ? 'var(--gs)' : 'var(--soft)') : 'none', 8, !on)
      + T(p[0] + 60, p[1] + 21, n[0], { z: 17, b: 800, c: on ? (c === NEW ? 'g' : 'ink') : 'mute' }) + T(p[0] + 60, p[1] + 41, 'V ' + n[2], { z: 14, b: 700, c: on ? (c === NEW ? 'g' : 'ink') : 'mute' }); }); return s; };
  const ns = NS([['e', 'Controlled (Vicuna 7B, temp 0, MT-bench): no value, no rerank 2.81× · τ 3.92; EAGLE-2 <b class="g">3.62× · τ 4.98</b>. Same drafter, so Vicuna 13B 2.95 → 4.04× over EAGLE is the tree alone'],
    ['l', 'τ is low on QA · summarization; the drafter is trained on SFT data only, leaving room for more data']], [1060, 620]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'EAGLE-2: figure', short: 'EAGLE-2 figure',
    title: 'Choosing the same 4 nodes by top V raises\n**expected accepted tokens from 1.42 to 1.67**', cues: [],
    foot: foot('Confidences above are examples. Expected accepted ≈ sum of V over chosen nodes: ' + tex(String.raw`0.7 + 0.2 + 0.42 + 0.1 = 1.42`) + ', ' + tex(String.raw`0.7 + 0.42 + 0.336 + 0.21 = 1.67`) + '.'),
    body: cardS({ x: 120, y: 352, w: 828, h: ch, d: .2, head: 'Fixed tree: shape set per depth' }, svs(70, 84, 700, 320, Math.min(.95, (ch - 150) / 320), tree([0, 1, 2, 4], 'var(--ink)')) + inner(40, ch - 52, 740, 19, 'not, with V 0.1, is still verified', 'b5 m'))
      + cardS({ x: 972, y: 352, w: 828, h: ch, d: .4, cls: 'gl', head: 'Dynamic tree: top 4 nodes by V' }, svs(70, 84, 700, 320, Math.min(.95, (ch - 150) / 320), tree([0, 2, 3, 5], NEW)) + inner(40, ch - 52, 740, 19, 'Grows the is branch deeper and <b class="g">drops the low-V was branch</b>', 'b5'))
      + ns.html });
}
drv({ part: 'p4', sub: 'EAGLE-3: derivation', short: 'EAGLE-3 derivation', steps: 2,
  title: 'EAGLE’s acceptance stalls as data grows, so\n**it drops the feature loss and predicts tokens only**',
  head: 'How can the drafter improve as data grows?',
  rows: [[tex(String.raw`\text{EAGLE loss} = \ell_{\text{feature}}(\hat f_{t+1}, f_{t+1}) + \ell_{\text{token}}(\hat p_{t+2}, x_{t+2})`), 0, 110],
    [tex(String.raw`\text{EAGLE-3 loss} = \ell_{\text{token}}\ \text{only},\qquad g_t = \mathrm{FC}[\,\class{g}{l_t;\ m_t;\ h_t}\,] \to \text{predict token directly}`), 1, 120],
    [tex(String.raw`\text{training-time test: input at } t+2 = \class{g}{\text{drafter’s own output } \hat g_{t+1}}\quad(\text{as at inference})`), 2, 120]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'EAGLE’s acceptance barely rises with more training data, and the feature-prediction loss constrains the drafter’s expressiveness'],
    ['i', 'Dropping the feature loss and rolling forward on its own outputs during training (training-time test) makes <b class="g">acceptance keep rising with more data</b>']],
  foot: foot(paper('EAGLE-3: Scaling up Inference Acceleration of Large Language Models via Training-Time Test', 2025, '2503.01840') + '. l · m · h: target low · middle · high layer features, ℓ: loss term.') });
{
  const fu = ['low', 'mid', 'high'].map((n, i) => mbox(0, 20 + i * 90, 150, 70, n + ' layer', i < 2 ? 'g' : '') + AR(154, 55 + i * 90, 210, 145, i < 2 ? NEW : 'var(--mute)', 2.5)).join('')
    + mbox(214, 110, 120, 70, 'FC', 'g') + AR(338, 145, 380, 145, 'var(--mute)', 2.5) + mbox(384, 110, 150, 70, 'drafter', '', '1 layer') + AR(538, 145, 580, 145, 'var(--mute)', 2.5) + tk(584, 121, 90, 48, 'token', 'g', 17);
  const col = (x, lab, inp, k) => tk(x, 0, 150, 48, inp, k, 16) + AR(x + 75, 52, x + 75, 96, 'var(--mute)', 2.5) + mbox(x, 100, 150, 60, 'drafter') + AR(x + 75, 164, x + 75, 206, 'var(--mute)', 2.5) + tk(x, 210, 150, 48, lab, 'd', 17);
  const ttt = col(0, 't+1', 'target feature', 'd') + col(190, 't+2', 'own output', 'g') + col(380, 't+3', 'own output', 'g') + AR(150, 234, 186, 24, NEW, 2.5) + AR(340, 234, 376, 24, NEW, 2.5);
  const ns = NS([['e', 'Ablation (LLaMA-3.1-8B, MT-bench): EAGLE-2 3.16× · τ 4.05 → no feature loss 3.82× · τ 5.37 → multi-layer fusion <b class="g">4.40× · τ 6.13</b>. The paper does not give per-row data size · tree depth (full EAGLE-3 uses about 8× EAGLE’s data)'],
    ['l', 'Larger batches leave less spare compute, so the effect shrinks (1.38× at SGLang batch 64), and drafting is still one sequential forward per token']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'EAGLE-3: figure', short: 'EAGLE-3 figure',
    title: 'Removing the feature loss and fusing three layers\n**raise τ from 4.05 to 6.13**', cues: [],
    foot: foot('Green marks what EAGLE lacked.'),
    body: cardS({ x: 120, y: 352, w: 840, h: ch, d: .2, head: 'Multi-layer feature fusion' }, svs(70, 90, 700, 300, Math.min(1, (ch - 110) / 300), fu))
      + cardS({ x: 985, y: 352, w: 815, h: ch, d: .4, cls: 'gl', head: 'Training-time test: unrolling during training' }, svs(150, 90, 600, 280, Math.min(1, (ch - 110) / 280), ttt))
      + ns.html });
}
{
  const tl = gantt({ lanes: ['EAGLE-3', 'P-EAGLE'], T: 18, u: 62, rh: 52, lw: 120, segs: [[0, 0, 1, 'd1', 'var(--mute)'], [0, 1, 1, 'd2', 'var(--mute)'], [0, 2, 1, 'd3', 'var(--mute)'], [0, 3, 1, 'd4', 'var(--mute)'], [0, 4, 1, 'd5', 'var(--mute)'], [0, 5, 8, 'verify', 'var(--ink)'],
    [1, 0, 1.6, 'd1~5', NEW], [1, 1.6, 8, 'verify', 'var(--ink)']] });
  const cx = (i) => 70 + (i - 1) * 118, inp = ['g + e(x)', 'h shared', 'h shared', 'h shared', 'h shared'];
  let io = ''; inp.forEach((t, i) => { io += tk(cx(i + 1) - 54, 0, 108, 46, t, i ? 'g' : 'd', 15) + AR(cx(i + 1), 50, cx(i + 1), 86, 'var(--mute)', 2) + tk(cx(i + 1) - 42, 90, 84, 46, 't+' + (i + 1), 'd', 17); });
  const n4 = N4([['p', 'The EAGLE family needs K sequential forwards for K tokens, so drafting overhead is high, and earlier parallel drafters (PARD · ParallelSpec) run out of memory in long-context training'],
    ['i', 'With a learnable <b class="g">shared hidden</b> in place of earlier positions’ hidden, attention still carries position, so K tokens come from one forward; more layers recover the lost capacity'],
    ['e', 'Controlled: GPT-OSS 20B · 4 layers · K = 5, acceptance length shared hidden 3.16 vs NTP hidden 2.81; LLaMA 3.1 8B 1 layer 2.69 → 4 layers 3.92. vLLM · 1 H200: 20B 1.27–1.36× over AR EAGLE-3 (K = 7, concurrency 2)'],
    ['l', 'Big models · high concurrency: verify dominates, gain shrinks. At K = 3 one 4-layer forward is slower than three 1-layer ones: Qwen3-Coder 30B HumanEval 0.94× · 0.92× (conc. 2 · 4, Table 10; text: 0.98× · 0.92×)']]);
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'P-EAGLE', short: 'P-EAGLE',
    title: 'EAGLE-3 drafts need a forward per token, so\n**a shared hidden emits K at once**', cues: [],
    foot: foot(paper('P-EAGLE', 2026, '2602.01469') + '. The timeline is conceptual (K = 5); lengths are not to scale. Green marks what EAGLE-3 lacked.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Input slots and draft time' }, svs(40, 90, 610, 140, .85, io) + svs(620, 96, 1140, 120, .9, tl))
      + n4.html });
}

/* ---------- PART 5 병렬 block drafter (원문 관계 순서: DFlash → DSpark → DFlash 2 → DSpine) ---------- */
mapSlide(MAPCFG, 'p5', 5, 'The block branch uses **a drafter that fills a block at once**\nand restores acceptance at later positions', 'Block map');
drv({ part: 'p5', sub: 'DFlash: derivation', short: 'DFlash derivation', steps: 2,
  title: 'Sequential EAGLE-3 drafting ties the drafter to 1 layer,\nso **a 5-layer drafter fills a block at once**',
  head: 'How to emit γ drafts without sequential forwards?',
  rows: [[tex(String.raw`\text{EAGLE-3: } q(x_{t+1:t+\gamma}) = \prod_{i=1}^{\gamma} q\big(x_{t+i} \mid x_{<t+i}\big)\qquad(\gamma \text{ sequential})`), 0, 120],
    [tex(String.raw`\text{DFlash: } q(x_{t+1:t+B}) = \prod_{i=1}^{B} q_i\big(x_{t+i} \mid \class{g}{F_{\text{target}}}\big),\quad B = 16,\ \class{g}{\text{1 forward}}`), 1, 120],
    [tex(String.raw`F_{\text{target}}\text{: hidden of 5 target layers} \to \class{g}{\text{injected as KV into every drafter layer}}`), 2, 110]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'The EAGLE-3 family also drafts autoregressively with γ sequential forwards, so the drafter must stay shallow like 1 layer; τ saturates and the speedup stops at 2–3×'],
    ['i', 'With a diffusion model as drafter, verification covers its quality weakness and <b class="g">only the parallelism remains</b>. Conditioned on target hidden states that carry future information, even 5 layers get it right']],
  foot: foot(paper('DFlash: Block Diffusion for Flash Speculative Decoding', 2026, '2602.06036') + '. ' + tex(String.raw`F_{\text{target}}`) + ': feature combining hidden states of several target layers, B: block size.') });
{
  /* 원리 장: 원문 2×2 ablation 중 자기회귀 대 병렬 축. 칸 하나 = drafter forward 1번(시간 비례 아님) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), vf = (x) => kc(x, 60, 120, 44, 'v', 'verify', 16);
  const B3 = lt(30, '8 draft slots = 8 drafter forwards (sequential)') + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => B(24 + i * 66, 60, 58, 44, SUB, 'var(--soft)', 4) + T(53 + i * 66, 88, 't+' + (i + 1), { z: 14, b: 700, c: 'amber' })
      + (i ? AR(24 + i * 66 - 8, 82, 24 + i * 66, 82, SUB, 1.5) : '')).join('') + AR(554, 82, 600, 82, 'var(--mute)', 2) + vf(604)
    + lt(160, 'τ 4.8', 'ink', 21) + lt(250, 'each position waits for the previous draft') + lt(280, 'γ drafts need γ sequential forwards');
  const A3 = lt(30, '8 draft slots = 1 drafter forward (block)') + kc(24, 60, 520, 44, 'a') + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => T(53 + i * 66, 88, 't+' + (i + 1), { z: 14, b: 700, c: 'g' })).join('')
    + AR(554, 82, 600, 82, 'var(--mute)', 2) + vf(604)
    + lt(160, 'τ 4.2 (slightly lower)', 'ink', 21) + lt(250, 'fills all positions at once; verify covers quality', 'g') + lt(280, 'γ drafts need one forward');
  principle({ part: 'p5', sub: 'DFlash: sequential vs parallel', short: 'DFlash principle', labs: ['Before', 'After', 'Unchanged'],
    title: 'Filling drafts position by position takes γ forwards;\n**filling the block at once takes one**', metric: 'speedup (Qwen3-4B, GSM8K)',
    B: { h: 'Autoregressive drafter: one forward per slot', fig: B3, v: 2.4, t: '2.4×' }, A: { h: 'DFlash: the block in one forward', fig: A3, v: 3.3, t: '3.3×' },
    keep: 'Same target Qwen3-4B, 5-layer drafter and block 8; only how the drafts are filled changes',
    foot: foot('One slot = one drafter forward (not proportional to time). Bars and τ are GSM8K values on the autoregressive-vs-parallel axis (KV injection) of the 2×2 ablation in v2 §5.5.5 Table 9. Bars start at 0.') });
}
{
  let s = mbox(0, 20, 170, 330, 'target', '', 'multi-layer hidden') + AR(174, 185, 240, 185, NEW, 3) + mbox(244, 150, 110, 70, 'fuse', 'g');
  for (let l = 0; l < 5; l++) { const y = 20 + l * 70; s += B(420, y, 460, 56, 'var(--soft2)', 'var(--soft)', 8) + T(864, y + 34, 'layer ' + (l + 1), { a: 'end', z: 16, b: 700, c: 'mute' }) + B(500, y + 10, 70, 36, NEW, 'var(--gs)', 6) + T(535, y + 34, 'KV', { z: 15, b: 800, c: 'g' }) + AR(358, 185, 498, y + 28, NEW, 1.8); }
  s += [0, 1, 2, 3, 4, 5].map((i) => tk(600 + i * 46, 380, 42, 40, i ? 'M' : 'x', i ? 'd' : 'n', 15)).join('') + T(740, 446, 'anchor + 15 masks (5 shown) → at once', { z: 15, b: 700, c: 'mute' });
  const c = [.9, .8, .7, .6]; let pr = 1, b = T(0, 20, 'Per-position conditional acceptance c and survival probability', { a: 'start', z: 17, b: 700, c: 'mute' });
  c.forEach((v, i) => { pr *= v; const x = 30 + i * 120; b += '<rect x="' + x + '" y="' + (250 - v * 180) + '" width="40" height="' + (v * 180) + '" rx="4" style="fill:var(--mute);fill-opacity:.5"/>' + '<rect x="' + (x + 46) + '" y="' + (250 - pr * 180) + '" width="40" height="' + (pr * 180) + '" rx="4" style="fill:' + NEW + ';fill-opacity:.8"/>'
    + T(x + 20, 240 - v * 180, String(v), { z: 15, b: 700, c: 'mute' }) + T(x + 66, 240 - pr * 180, pr.toFixed(2), { z: 15, b: 800, c: 'g' }) + T(x + 43, 280, 't+' + (i + 1), { z: 16, b: 700 }); });
  const ns = NS([['e', 'Controlled comparison (2×2, Qwen3-4B, 5 layers, block 8): autoregressive → parallel lowers τ 4.8 → 4.2 yet raises speedup <b class="g">2.4 → 3.3×</b>; input fusion → KV injection τ 3.5 → 4.2 (GSM8K)'],
    ['l', 'Positions in a block do not see each other, so later ones survive less (top right); dense models halve the gain to 2.2–2.9× at concurrency 32. Adds a 5-layer draft model and its KV to serving (Uno · DStreamer · SoloSpec) and leaves the dense projection of target hidden unchecked (DNeo)']], [840, 840]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'DFlash: figure', short: 'DFlash figure',
    title: 'Filling the block at once lowers τ slightly, but\n**raises the speedup from 2.4× to 3.3×**', cues: [],
    foot: foot('Top right uses example c. ' + tex(String.raw`\tau = 1 + \sum_k \prod_{i \le k} c_i = 1 + 0.9 + 0.72 + 0.50 + 0.30 = 3.43`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1060, h: ch, d: .2, head: '5-layer block diffusion drafter and KV injection' }, svs(150, 76, 980, 470, (ch - 96) / 470, s))
      + cardS({ x: 1205, y: 352, w: 595, h: ch, d: .4, cls: 'gl', head: 'An earlier miss drops the rest' }, svs(70, 80, 520, 300, (ch - 100) / 300, b))
      + ns.html });
}
drv({ part: 'p5', sub: 'DSpark: derivation', short: 'DSpark derivation', steps: 2,
  title: 'Parallel drafters lose acceptance at later positions;\n**a light sequential head and per-request length** fix it',
  head: 'How to keep a parallel backbone and rescue only later positions?',
  rows: [[tex(String.raw`\text{DFlash: } q_i\big(x_{t+i} \mid F_{\text{target}}\big)\qquad(\text{positions independent})`), 0, 100],
    [tex(String.raw`\text{DSpark: } q_i\big(x_{t+i} \mid F_{\text{target}},\ \class{g}{x_{t+i-1}}\big)\qquad(\text{light head seeing only the previous token})`), 1, 120],
    [tex(String.raw`\ell_r = \max\{\, j : \class{g}{a_{r,j} \ge \lambda(\text{batch})} \,\}\qquad(\text{verify length per request } r)`), 2, 120]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'In parallel drafters positions are independent, so later-position acceptance collapses (suffix decay), and verifying every drafted token cuts high-concurrency throughput; DeepSeek kept MTP-1 through the V4 preview'],
    ['i', 'Parallel drafters win through <b class="g">first-position accuracy</b> from a deep network (it multiplies every survival term). Keep the backbone parallel, rescue later positions with a light head, and set verify length by the marginal gain of survival probability vs the throughput curve']],
  foot: foot(paper('DSpark: Confidence-Scheduled Speculative Decoding with Semi-Autoregressive Generation', 2026, '2607.05147') + '. ' + tex(String.raw`a_{r,j}`) + ': survival probability of position j for request r, λ: slope of the throughput curve per batch size.') });
{
  const cx = (i) => 60 + (i - 1) * 110;
  let st = mbox(0, 0, 440, 70, 'parallel backbone', '', 'whole block at once') + [1, 2, 3, 4].map((i) => AR(cx(i), 74, cx(i), 112, 'var(--mute)', 2)).join('') + pos(cx, 116, 4) + dep(cx, 140, 4, NEW) + T(220, 196, 'sequential head: sees only the previous token', { z: 16, b: 800, c: 'g' });
  const R = [['req 1', [.9, .8, .7, .55, .3]], ['req 2', [.6, .3, .1, .05, .02]], ['req 3', [.95, .9, .85, .8, .7]]], lam = .5;
  let rg = '';
  R.forEach((r, k) => { const y = k * 80; rg += T(90, y + 32, r[0], { a: 'end', z: 17, b: 800 }); let n = 0; r[1].forEach((a, j) => { const on = a >= lam; if (on) n++; rg += '<rect x="' + (110 + j * 92) + '" y="' + (y + 50 - a * 46) + '" width="70" height="' + (a * 46) + '" rx="4" style="fill:' + (on ? NEW : 'var(--mute)') + ';fill-opacity:' + (on ? .8 : .35) + '"/>'; });
    rg += T(110 + 5 * 92 + 10, y + 32, 'ℓ = ' + n, { a: 'start', z: 18, b: 800, c: 'g' }); });
  rg += T(110, 262, 'bar = survival prob. of position j, green = at or above λ = 0.5', { a: 'start', z: 15, b: 700, c: 'mute' });
  const ns = NS([['e', 'Controlled comparison (Qwen3-4B, 5 layers, batch 128): accepted length over DFlash <b class="g">+15–18%</b> at γ = 7, +22–30% at γ = 15, latency +0.2–1.3%. Production: DeepSeek-V4-Flash throughput +51% over MTP-1 at 80 tok/s per user'],
    ['l', 'The sequential head adds parameters and latency (+77.8M, cycle +9.6%, per the ' + ref('DFlash 2 blog', 'https://inco.ai/blog/dflash2/') + '); the Markov head models only the previous token']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'DSpark: figure', short: 'DSpark figure',
    title: 'The sequential head rescues later positions:\n**accepted length 15–30% longer than DFlash**', cues: [],
    foot: foot('Right: example survival probabilities and threshold. The paper sets λ from a throughput curve measured at engine start.'),
    body: cardS({ x: 120, y: 352, w: 760, h: ch, d: .2, head: 'Semi-autoregressive draft' }, svs(150, 90, 600, 220, .9, st))
      + cardS({ x: 905, y: 352, w: 895, h: ch, d: .4, cls: 'gl', head: 'Per-request verify length (ragged verify)' }, svs(100, 84, 820, 290, .82, rg))
      + ns.html });
}
drv({ part: 'p5', sub: 'DFlash 2: derivation', short: 'DFlash 2 derivation', steps: 2,
  title: 'A sequential correction head adds 9.6% latency,\nso **it picks a path among 16 candidates** instead',
  head: 'How to make positions agree without re-predicting distributions?',
  rows: [[tex(String.raw`\text{DSpark: } q_i\big(x_{t+i} \mid F,\ x_{t+i-1}\big)\qquad(\text{rewrites the full vocab distribution sequentially})`), 0, 100],
    [tex(String.raw`\text{DFlash 2: } \hat a = \arg\max_{a_i \in \class{g}{\text{top-16}_i}} \sum_i \big[\ell_i(a_i) + \class{g}{u_{a_{i-1}}^{\top} A\, v_{a_i}}\big]`), 1, 130],
    [tex(String.raw`\text{+ in-block 2-tap conv: mixes only } \class{g}{h_{i-1}} \text{ into } h_i\quad(\text{boosts later positions})`), 2, 110]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Parallel positions do not see each other, so blocks repeating a word get cut at verification, and DSpark-style sequential correction gives back part of the parallel advantage (+77.8M · latency +9.6%)'],
    ['i', 'At position 0, top-1 accuracy is 85.4% but top-16 coverage is 99.5%: the answer is already among candidates, so <b class="g">choosing is cheaper than predicting</b>']],
  foot: foot('DFlash 2: Keep Drafting Parallel, 2026, ' + ref('inco.ai blog', 'https://inco.ai/blog/dflash2/') + '. ℓ: drafter logit, u · v: low-dim embeddings of candidate tokens, A: pair score matrix (selector +2.0M), conv +16.5M.') });
{
  const C = [[['of', -.80], ['no', -.92]], [['problem', -.69], ['course', -.80]]], S = { 'of>course': 1, 'no>problem': 1, 'of>problem': -1, 'no>course': -1 };
  const X = [60, 460], Y = [60, 200];
  let s = ''; C[0].forEach((a, i) => C[1].forEach((b, j) => { const v = S[a[0] + '>' + b[0]], best = a[0] === 'of' && b[0] === 'course';
    s += L(X[0] + 170, Y[i] + 28, X[1], Y[j] + 28, 'stroke:' + (best ? NEW : v > 0 ? 'var(--mute)' : 'var(--soft2)') + ';stroke-width:' + (best ? 5 : 2) + (v < 0 ? ';stroke-dasharray:6 5' : '')) ; }));
  C.forEach((col, k) => col.forEach((a, i) => { s += tk(X[k], Y[i], 170, 56, a[0] + '  ' + a[1].toFixed(2), (k === 0 && i === 0) || (k === 1 && i === 1) ? 'g' : 'd', 17); }));
  s += T(X[0] + 85, 30, 'candidates at t+1', { z: 16, b: 700, c: 'mute' }) + T(X[1] + 85, 30, 'candidates at t+2', { z: 16, b: 700, c: 'mute' })
    + tk(60, 320, 300, 50, 'top-1 each: of problem', 'r', 17) + tk(400, 320, 300, 50, 'pair-score path: of course', 'g', 17)
    + T(700, 110, 'pair score', { a: 'start', z: 16, b: 800, c: 'mute' }) + T(700, 140, 'of → course  +1', { a: 'start', z: 16, b: 800, c: 'g' }) + T(700, 168, 'no → problem  +1', { a: 'start', z: 16, b: 700, c: 'mute' }) + T(700, 196, 'other two  −1', { a: 'start', z: 16, b: 700, c: 'mute' });
  slides.push({ part: 'p5', sub: 'DFlash 2: figure', short: 'DFlash 2 figure',
    title: 'Choosing paths by neighbor pair scores\n**raises τ more, and more cheaply, than correction**', cues: [],
    foot: foot('Left: example scores (cell number = log prob, right = pair score; the "of course / no problem" example is from the DSpark paper). Path scores: of course ' + tex(String.raw`-0.80 - 0.80 + 1 = -0.60`) + ', of problem ' + tex(String.raw`-0.80 - 0.69 - 1 = -2.49`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'What happens when positions do not see each other' }, sv(130, 110, 920, 400, s))
      + NC(1325, 352, 475, 588, [['e', 'Controlled comparison (Qwen3-4B 5 layers, GSM8K, temperature 0): τ DFlash 4.27 → + DSpark correction 4.49 (latency +9.6%) → + path selection <b class="g">4.61 (latency +0.6%)</b>'],
        ['l', 'The selector recovers only about 13% of the headroom to the oracle bound 6.79, throughput is reported only at batch 1, and no ablation toggles both modules together. The selector also sees earlier positions only after all backbone layers (noted by DSpine)']]) });
}
drv({ part: 'p5', sub: 'DSpine: derivation', short: 'DSpine derivation', steps: 2,
  title: 'Earlier-token info enters only after the backbone,\nso **every layer gets the previous position’s prediction**',
  head: 'How to feed earlier-position info early, inside the backbone?',
  rows: [[tex(String.raw`\text{DSpark · DFlash 2: } h_{L,t} \to \text{correct}\big(h_{L,t},\ x_{t-1}\big)\qquad(\text{after last layer } L)`), 0, 110],
    [tex(String.raw`\text{DSpine: } h_{l,t} = u_{l,t} + \mathrm{RMS}(u_{l,t})\, W_l\big(g \odot m(\class{g}{z_{l,t-1}})\big)\quad(\class{g}{\text{every layer } l})`), 1, 130],
    [tex(String.raw`\text{in-block attention: } \class{g}{\text{block-causal}}\qquad(\text{position } t \text{ sees only} \le t)`), 2, 110]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Post-backbone modules (DSpark head, DFlash 2 selector) receive earlier-token info only after all layers, and the in-backbone conv mixes in the whole earlier hidden, unable to isolate prediction info'],
    ['i', 'Earlier-position info helps more <b class="g">the earlier it enters</b>: the same number of injections in early layers raises the gain 1.2% → 4.3%, and making just the previous token correct raises later-position accuracy by 31.8 pp on average']],
  foot: foot(paper('Draft in Parallel, Condition Through Depth: Adjacent Causal Injection for Speculative Decoding (DSpine)', 2026, '2609.36173') + '. u: original hidden of layer l, z: prediction feature of the previous position, m: projection, g: gate.') });
{
  const PX = (i) => 60 + i * 120, LY = (l) => 30 + l * 70;
  let s = ''; for (let l = 0; l < 5; l++) { s += T(0, LY(l) + 6, 'layer ' + (l + 1), { a: 'start', z: 16, b: 700, c: 'mute' }); for (let i = 0; i < 4; i++) { s += '<circle cx="' + PX(i + 1) + '" cy="' + LY(l) + '" r="13" style="fill:var(--mute)"/>' + (i < 3 ? AR(PX(i + 1) + 16, LY(l), PX(i + 2) - 16, LY(l), NEW, 2.5) : ''); } }
  s += [1, 2, 3, 4].map((i) => T(PX(i), LY(4) + 50, 't+' + i, { z: 17, b: 700 })).join('') + '<path d="M' + PX(1) + ' ' + LY(0) + ' L' + PX(2) + ' ' + LY(1) + ' L' + PX(3) + ' ' + LY(2) + ' L' + PX(4) + ' ' + LY(3) + '" style="fill:none;stroke:' + BLUE + ';stroke-width:4;stroke-dasharray:8 6"/>'
    + T(PX(4) + 30, LY(3) + 6, 'earlier info flows back down the layers', { a: 'start', z: 15, b: 800, c: 'blue' });
  const bars = hbar(140, 0, 300, 46, 3.77, 4.82, 'var(--mute)', 'DFlash', '3.77') + hbar(140, 70, 300, 46, 4.39, 4.82, SUB, 'DFlash 2', '4.39') + hbar(140, 140, 300, 46, 4.82, 4.82, NEW, 'DSpine', '4.82');
  const ns = NS([['e', 'Controlled (Qwen3-8B, temp 0, 7 benchmarks, same data, bars above): τ DFlash 3.77, DFlash 2 4.39, DSpine <b class="g">4.82</b>. But dropping only injection costs just 1.7–3.6 pp more, and with neither injection nor refinement it still beats DFlash by about 16%'],
    ['l', 'Sources of the gain (block-causal attention · loss · per-layer supervision) are not separated; validated only on Qwen3 4B · 8B dense, 5 layers, block 16']], [1060, 620]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'DSpine: figure', short: 'DSpine figure',
    title: 'DSpine, injecting the previous position per layer,\n**is longest at τ 4.82 on the same data**', cues: [],
    foot: foot('The left shows only 4 positions of the 5-layer drafter.'),
    body: cardS({ x: 120, y: 352, w: 960, h: ch, d: .2, head: 'Layer l, position t gates in layer l’s t−1 prediction' }, svs(200, 80, 820, 400, ch / 500, s))
      + cardS({ x: 1105, y: 352, w: 695, h: ch, d: .4, cls: 'gl', head: 'acceptance length τ' }, sv(40, 100, 600, 200, bars) + inner(40, ch - 60, 620, 20, 'SGLang throughput <b class="g">+23.3%</b> over DFlash', 'b7'))
      + ns.html });
}
{
  const vec = (x, y, c) => [0, 1, 2, 3].map((k) => '<rect x="' + x + '" y="' + (y + k * 30) + '" width="34" height="26" rx="3" style="fill:' + c + '"/>').join('');
  const lay = (x0, dense) => { let s = '';
    for (let i = 0; i < 3; i++) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (dense || a === b) s += L(x0 + i * 60 + 34, 43 + a * 30, x0 + 300, 43 + b * 30, 'stroke:' + (dense ? 'var(--soft2)' : NEW) + ';stroke-width:' + (dense ? 1 : 2));
    [tex(String.raw`l_1`), tex(String.raw`l_2`), tex(String.raw`l_3`)].forEach((n, i) => { s += vec(x0 + i * 60, 30, 'var(--mute)') + ML(x0 + i * 60 + 17, 20, [n], { z: 15, b: 700, c: 'mute' }); });
    s += vec(x0 + 300, 30, dense ? SUB : NEW);
    return s + T(x0 + 317, 170, dense ? 'coordinates mixed' : 'same coordinates only', { z: 15, b: 800, c: dense ? 'amber' : 'g' }); };
  const n4 = N4([['p', 'Later parallel drafters copied DFlash’s dense projection of concatenated multi-layer target hidden unchecked; research went to causal heads'],
    ['i', 'All layers write to the same residual stream, so they <b class="g">share coordinate axes</b>; a dense projection mixes these axes and must relearn the structure'],
    ['e', 'Controlled (τ, 50K-rollout training): masking only coordinate mixing in DFlash 2’s encoder: 1.938 → <b class="g">2.361</b>; in DNeo, MoFA ≈ masked encoder (±0.3%)'],
    ['l', 'Validated only on Qwen3-4B, 1 H100, rollouts up to 1024 tokens; ablations are training-time τ from a single seed']]);
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'DNeo', short: 'DNeo',
    title: 'Dense projection mixes layer feature coordinates,\nso **layers merge with one weight each**', cues: [],
    foot: foot(paper('DNeo: Your Parallel Draft Model Needs Better Target Feature Encoding', 2026, '2611.21925') + '. The figure is an example with 3 layers · dimension 4. MoFA: per-layer softmax weighted sum.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Encoder passing target features to the drafter' }, at(40, 80, tx(tex(String.raw`\text{dense: } e = W\,[h_{l_1}; h_{l_2}; h_{l_3}]\qquad \text{MoFA: } e = \sum_l \class{g}{\mathrm{softmax}(\alpha)_l}\, h_l`), 22)) + svs(300, 140, 1080, 190, Math.min(1, (ch - 160) / 190), lay(0, true) + lay(560, false)))
      + n4.html });
}
{
  const cx = (i) => 420 + (i - 1) * 140;
  const df = mbox(0, 40, 150, 90, 'main model') + mbox(180, 40, 150, 90, 'par. drafter') + AR(154, 85, 176, 85, 'var(--mute)', 2.5) + [1, 2, 3, 4].map((i) => AR(334, 112, cx(i), 72, 'var(--mute)', 1.8)).join('') + pos(cx, 20, 4);
  const dm = mbox(0, 40, 150, 90, 'main model') + mbox(180, 0, 150, 60, 'native MTP', 'g') + mbox(180, 96, 150, 64, 'par. drafter') + AR(154, 70, 176, 34, 'var(--mute)', 2) + AR(154, 110, 176, 126, 'var(--mute)', 2)
    + AR(334, 30, cx(1) - 46, 44, NEW, 2.5) + L(cx(1), 70, cx(1), 150, 'stroke:' + NEW + ';stroke-width:2.5') + AR(cx(1), 150, 336, 150, NEW, 2.5)
    + [2, 3, 4].map((i) => AR(334, 112, cx(i), 72, 'var(--mute)', 1.8)).join('') + pos(cx, 20, 4, (i) => i === 1) + T(cx(3), 140, 'takes the first token as input, the rest at once', { z: 15, b: 700, c: 'g' });
  const n4 = N4([['p', 'SFT-only parallel drafters have a weak first token (Qwen3.6-35B-A3B Agent first-token acceptance DFlash 79.53%, native MTP 90.17%); sequential DeepSeek-V3 MTP grows latency linearly with block length'],
    ['i', 'The first token gates the block: <b class="g">pretraining-scale MTP picks it</b>; the parallel drafter takes it in and predicts the rest (shift)'],
    ['e', 'Controlled comparison (Qwen3.7-Turbo, similar first-token accuracy): swapping only the first token to MTP helps little (Long-horizon −0.01); feeding it as input and shifting gives τ <b class="g">+0.26–0.37</b>'],
    ['l', 'Only for models with native MTP; no throughput gain for long prompts at small batch; the MTP baseline verifies 4 vs 7']]);
  const mh = n4.top - 20 - 352, mk = Math.min(1.1, (mh - 30) / 170);
  slides.push({ part: 'p5', sub: 'DMTP', short: 'DMTP',
    title: 'The parallel drafter’s first token is weak,\nso **native MTP picks the first token**', cues: [],
    foot: foot(paper('DMTP: A Better First Token for Block Drafting via MTP', 2026, '2611.37561') + '. Green marks what DFlash (parallel drafter fills the whole block at once) lacked.'),
    body: mrow(352, mh, 'DMTP', 'native MTP drafts the first token, the parallel drafter the rest', dm, 'MTP ×1 + draft ×1<br>+ main-model verify ×1', .2, 'gl', mk)
      + n4.html });
}
{
  let s = ''; const xs = [0, 180, 360, 540];
  const PH = [tex(String.raw`\phi_1`), tex(String.raw`\phi_2`), tex(String.raw`\phi_3`), tex(String.raw`\phi_4`)];
  [tex(String.raw`a_1`), tex(String.raw`a_2`), tex(String.raw`a_3`), tex(String.raw`a_4`)].forEach((n, i) => { s += '<circle cx="' + (xs[i] + 50) + '" cy="60" r="40" style="fill:var(--soft);stroke:var(--soft2);stroke-width:2"/>' + ML(xs[i] + 50, 68, [n], { z: 22, b: 800 }) + ML(xs[i] + 50, 140, [PH[i]], { z: 16, b: 700, c: 'mute' }) + L(xs[i] + 50, 100, xs[i] + 50, 120, 'stroke:var(--mute);stroke-width:2');
    if (i < 3) s += L(xs[i] + 90, 60, xs[i + 1] + 10, 60, 'stroke:' + NEW + ';stroke-width:4') + B(xs[i] + 112, 44, 36, 32, NEW, 'var(--gs)', 4) + ML(xs[i] + 130, 28, [tex(String.raw`\psi`)], { z: 18, b: 800, c: 'g' }); });
  const n4 = N4([['p', 'A <b class="g">diffusion LM problem</b> (not speculative decoding): tokens revealed in one step are sampled independently, giving contradictory combinations like "the cat barks", and quality collapses as steps are cut'],
    ['i', 'Low-rank neighbor-pair factors allow exact full-vocabulary normalization · sampling in ' + tex(String.raw`O(L|V|H)`) + ', with no joint approximation'],
    ['e', 'Controlled comparison (SDLLM-MDLM, same data · updates): a size-matched factorized adapter (71.8k) is about equal to Native, while JoDD lowers 8-step GPT-2 NLL 6.536 → <b class="g">5.538</b>'],
    ['l', 'It models only adjacent dependence, so learned dependence nearly vanishes at distance 3, and step reduction stays at about 2×']]);
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'JoDD: the same problem from the other side', short: 'JoDD',
    title: 'Tokens a diffusion LM reveals together disagree,\nso **a neighbor-pair CRF head** fits the joint distribution', cues: [],
    foot: foot(paper('Joint Discrete Diffusion', 2026, '2612.29437') + '. φ: per-position distribution from the backbone, ψ: neighbor token pair score, H: low-rank feature dimension (rank 16).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Linear-chain CRF head on a frozen diffusion backbone' }, at(40, 84, tx(tex(String.raw`P(a_{1:L}) \propto \prod_i \phi_i(a_i)\ \prod_i \class{g}{\psi(a_{i-1}, a_i)},\qquad \psi(a, b) = 1 + g\, \class{dl_1_H}{u(a)^{\top}} \class{dl_H_1}{v(b)}`), 22)) + svs(1000, 70, 700, 170, Math.min(.9, (ch - 80) / 170), s))
      + n4.html });
}

/* ---------- PART 6 self-drafter ---------- */
mapSlide(MAPCFG, 'p6', 6, 'The self branch drops the separate drafter;\n**a main-model adapter drafts**', 'self map');
{
  const cx = (i) => 600 + (i - 1) * 104, cells = (f) => pos(cx, 112, 4) + [1, 2, 3, 4].map((i) => AR(f, 40, cx(i) - 10, 108, NEW, 1.8)).join('');
  const lay = (y0) => [0, 1, 2].map((k) => L(16, y0 + k * 30, 250, y0 + k * 30, 'stroke:var(--mute);stroke-width:2')).join('');
  const un = B(0, 10, 420, 156, 'var(--soft2)', 'var(--soft)') + T(130, 38, 'main model (AR)', { z: 21, b: 800 }) + lay(68) + [68, 98, 128].map((y) => B(262, y - 13, 140, 26, NEW, 'var(--gs)', 5) + T(332, y + 6, 'diffusion LoRA', { z: 14, b: 700, c: 'g' })).join('') + cells(424)
    + T(1040, 60, 'LoRA on, ×1: draft', { a: 'end', z: 17, b: 800, c: 'g' }) + T(1040, 92, 'LoRA off, ×1: AR verify', { a: 'end', z: 17, b: 700, c: 'mute' });
  const n4 = N4([['p', 'A separate draft model needs new design choices, and draft and verify hold separate KV, raising peak memory; diffusion LLMs change base weights, hurting quality, and lose the speed gain at large batch'],
    ['i', 'With frozen ' + tex(String.raw`\theta_{\text{AR}}`) + ' plus LoRA ' + tex(String.raw`\theta_\Delta`) + ', draft and verifier share the base and stay close; <b class="g">the verifier is unchanged</b>, so lossless by design'],
    ['e', 'Controlled comparison (common target Qwen3-8B, temperature 1, context 32,768, batch 1): τ 5.97 vs EAGLE-3 3.48 vs DFlash 2.74; throughput <b class="g">445</b> vs 284 vs 370 tok/s. At concurrency 64: 5733 vs DFlash 5351 (+7%)'],
    ['l', 'The lead falls to 7% at large batch (the whole 8B drafts); no results table for the RL claim; no lossless proof for the tree sampler']]);
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p6', sub: 'Uno', short: 'Uno',
    title: 'A separate draft model holds its own KV, so\n**a diffusion LoRA on the main model** drafts', cues: [],
    foot: foot(paper('Unlocking Lossless Speedups in LLMs via Discrete Diffusion (Uno)', 2026, '2609.04010') + '. B · A: LoRA matrices. Green marks what DFlash (separate 5-layer draft model + its KV cache) lacked.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Diffusion LoRA on each AR layer' }, at(40, 84, tx(tex(String.raw`W = W_{\text{AR}} + \class{g}{\mathbf{1}[\text{draft}]\,BA}`), 24)) + svs(560, 70, 1060, 170, Math.min(.95, (ch - 80) / 170), un))
      + n4.html });
}
drv({ part: 'p6', sub: 'DStreamer: derivation', short: 'DStreamer derivation', steps: 2,
  title: 'Per-position training mismatches prefix verification,\nso it **trains on verification survival as reward**',
  head: 'How to directly train drafts that survive verification?',
  rows: [[tex(String.raw`\text{per-position distillation: } \mathcal{L} = \sum_{i=1}^{w} \mathrm{KL}\big(p_i \,\|\, q_i\big)\qquad(\text{fit each position separately})`), 0, 120],
    [tex(String.raw`\text{DStreamer: } r_{\text{hard}}(\mathbf a) = \sum_{i=1}^{w} \gamma^{i-1} \class{g}{\prod_{j \le i} I_j(\mathbf a)}\quad(\text{GRPO with verify survival as reward})`), 1, 130],
    [tex(String.raw`\text{draft KV} = \class{g}{0}\qquad(\text{adapters in target layers read the target KV cache directly})`), 2, 110]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Single-pass parallel drafters are trained to fit per-position distributions, but verification pays only when the prefix survives (joint-marginal gap); separate drafts add KV, and in online RLVR the policy shifts and acceptance drops (generation is 94.5% of step time in Qwen3-4B GRPO)'],
    ['i', '<b class="g">Directly optimizing, as reward,</b> how much of the proposed path survives verification raises later-position survival, and reading the target KV directly makes draft KV zero']],
  foot: foot(paper('DStreamer: Acceptance-Aligned Diffusion Streaming for High-Throughput Serving and Online RLVR', 2026, '2612.04814') + '. w: proposed positions, ' + tex(String.raw`I_j`) + ': 1 if the proposal at j matches target top-1, γ: decay rate.') });
{
  const I = [1, 1, 1, 0, 1, 1, 1]; let pr = 1, r = 0, s = '';
  I.forEach((v, i) => { pr *= v; const w = Math.pow(.9, i) * pr; r += w; const x = 120 + i * 112;
    s += tk(x, 0, 96, 48, 'a' + (i + 1), v ? 'a' : 'r', 18) + T(x + 48, 80, 'I = ' + v, { z: 16, b: 700, c: v ? 'g' : 'amber' }) + T(x + 48, 112, '∏ = ' + pr, { z: 16, b: 700, c: pr ? 'g' : 'mute' }) + T(x + 48, 144, w ? '+' + w.toFixed(2) : '0', { z: 18, b: 800, c: w ? 'g' : 'mute' }); });
  s += T(100, 30, 'proposal', { a: 'end', z: 16, b: 700, c: 'mute' }) + T(100, 144, 'reward term', { a: 'end', z: 16, b: 700, c: 'mute' }) + T(120, 196, '6 positions match, but the reward is ' + r.toFixed(2) + ': everything after the first miss is dropped in verification too', { a: 'start', z: 17, b: 800, c: 'g' });
  const cx = (i) => 600 + (i - 1) * 104, cells = pos(cx, 112, 4) + [1, 2, 3, 4].map((i) => AR(424, 40, cx(i) - 10, 108, NEW, 1.8)).join('');
  const st = B(0, 10, 420, 156, 'var(--soft2)', 'var(--soft)') + T(130, 38, 'main model', { z: 21, b: 800 }) + [0, 1, 2].map((k) => L(16, 68 + k * 30, 170, 68 + k * 30, 'stroke:var(--mute);stroke-width:2')).join('') + [68, 128].map((y) => B(178, y - 16, 104, 32, NEW, 'var(--gs)', 6) + T(230, y + 7, 'adapter', { z: 17, b: 700, c: 'g' })).join('')
    + B(318, 52, 92, 92, 'var(--soft2)', 'none') + T(364, 92, 'KV', { z: 20, b: 800 }) + T(364, 120, 'cache', { z: 18, b: 700 }) + AR(316, 68, 286, 68, NEW) + AR(316, 128, 286, 128, NEW) + cells;
  slides.push({ part: 'p6', sub: 'DStreamer: figure', short: 'DStreamer figure',
    title: 'A drafter trained on survival reward\n**speeds up more despite a lower τ**', cues: [],
    foot: foot('Above is an example proposal (w = 7, γ = 0.9): ' + tex(String.raw`r_{\text{hard}} = 1 + 0.9 + 0.81 = 2.71`) + '. The figure below shows only 4 positions (paper w = 7).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Verification survival reward and the KV-reading adapter' }, sv(40, 110, 1020, 220, s) + hr(350) + svs(60, 380, 1000, 170, .95, st))
      + NC(1325, 352, 475, 588, [['e', 'Controlled comparison (same init · 10,000 steps): acceptance-aligned RL τ 3.74 vs KL distillation 3.45. GPT-OSS-20B, batch 128, length 512: DFlash τ 3.26 exceeds DStreamer 2.98, but speedup is 1.47 vs <b class="g">1.94×</b>'],
        ['l', 'Does not address batch-1 latency; fully parallel proposals leave the joint-marginal gap in principle; only synchronous RLVR is validated']]) });
}
/* SoloSpec: 통념을 뒤집은 논문이라 첫 장 제목에 통념과 반례를 쓴다. 통념은 원문이 아니라 이 deck(장 12)이 세운 결론이다 */
{
  const lv = hbar(130, 10, 220, 44, 3.4, 3.4, NEW, 'T5-small', '3.4× (α 0.75)') + hbar(130, 74, 220, 44, 1.7, 3.4, 'var(--mute)', 'T5-large', '1.7× (α 0.82)');
  const un = hbar(150, 10, 280, 44, 445, 445, NEW, 'Uno', '445 tok/s') + hbar(150, 74, 280, 44, 370, 445, 'var(--mute)', 'DFlash', '370 tok/s');
  slides.push({ part: 'p6', sub: 'SoloSpec: belief and counterexample', short: 'SoloSpec belief',
    title: 'Belief: drafts must be far cheaper than the target\n→ SoloSpec: **at batch 1, the main model can draft**', cues: [],
    foot: foot(ref('SoloSpec: Turning Any LLM into Its Own Diffusion Drafter', 'https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf') + ', 2026, nvlabs.github.io/SoloSpec. Uno figures: Qwen3-8B, temperature 1, context 32,768. SoloSpec figures: RTX PRO 6000, temperature 1, non-MoE target, in AR steps.'),
    body: cardS({ x: 120, y: 352, w: 570, h: 470, d: .2, head: 'Belief: smaller drafts are faster' }, inner(30, 80, 510, 19, 'Leviathan Table 2 (T5-XXL, batch 1): the small draft wins despite lower acceptance', 'b5 m') + sv(30, 170, 520, 130, lv))
      + cardS({ x: 710, y: 352, w: 590, h: 470, d: .3, cls: 'gl', head: 'Counterexample: full model drafts' }, inner(30, 80, 530, 19, 'Uno: the whole 8B drafts, yet throughput beats DFlash', 'b5 m') + sv(30, 130, 540, 130, un)
        + hr(276) + inner(30, 296, 530, 19, 'SoloSpec: a block costs 2.0–2.8 AR steps, more than the DFlash family (1.3–1.5), but accepts <b class="g">6.0–8.3</b> tokens vs 2.8–4.6', 'b5'))
      + cardS({ x: 120, y: 842, w: 1180, h: 98, d: .5 }, inner(30, 22, 1120, 19, 'The belief is this deck’s conclusion from Leviathan (slide 12), not a claim SoloSpec · Uno refute. SoloSpec only says "external drafters are cheap because small; SoloSpec makes its draft pass cheap" (§3.5)', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'Auxiliary drafters (MTP · Medusa · EAGLE · DFlash · DSpark) add weights and kernels to the serving stack, need a separate KV cache, and accept less on long prompts. The earlier self-drafter (NLD) needs diffusion pretraining'],
        ['i', 'The drafter is the target itself, so it gets more tokens per verify than external drafters (especially at long context), and since only verification must be exact, <b class="g">the draft pass can be cheap via low precision · shared experts · sparse attention</b>']]) });
}
{
  const two = gantt({ lanes: ['two-pass'], T: 12, u: 82, rh: 52, lw: 130, segs: [[0, 0, 2, 'draft B1', 'var(--mute)'], [0, 2, 3, 'verify B1', 'var(--ink)'], [0, 5, 2, 'draft B2', 'var(--mute)'], [0, 7, 3, 'verify B2', 'var(--ink)']] });
  const one = gantt({ lanes: ['one-pass'], T: 12, u: 82, rh: 52, lw: 130, segs: [[0, 0, 2, 'draft B1', 'var(--mute)'], [0, 2, 3.4, 'verify B1 + draft B2', NEW], [0, 5.4, 3.4, 'verify B2 + draft B3', NEW]] });
  slides.push({ part: 'p6', sub: 'SoloSpec: one-pass', short: 'SoloSpec figure',
    title: 'One-pass merges verification and the next draft\ninto one forward: **up to 1.43× faster than two-pass**', cues: [],
    foot: foot('The timeline is conceptual; lengths are not to scale.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Forwards per block' }, svs(20, 100, 1140, 60, .98, two) + inner(150, 172, 900, 19, '2 forwards per block: LoRA on for bidirectional draft, off for causal verify', 'b5 m') + svs(20, 250, 1140, 60, .98, one) + inner(150, 322, 900, 19, '1 forward per block', 'b5 g')
        + hr(400) + inner(40, 424, 1100, 19, 'prediction carry: the next draft starts from the distribution verification produced at the rejected position', 'b5 m'))
      + NC(1325, 352, 475, 588, [['e', 'Controlled comparison (same Qwen3-8B, RTX PRO 6000, temp. 1, batch 1, NVFP4 draft): <b class="g">1.32×</b> over Uno (2.11 vs 1.59 over AR), ~1/3 the draft params. One-pass: 1.03–1.43× two-pass (Qwen3.8-27B · Gemma-4-31B, 3 GPUs)'],
        ['l', 'At larger batch the full-model draft pass becomes compute-bound, limiting the gain, and the one-pass adapter was trained for only two targets']]) });
}

/* ---------- PART 7 batch와 serving: MagicDec은 통념을 뒤집은 논문이라 단독 3장 ---------- */
mapSlide(MAPCFG, 'p7', 7, 'The serving branch **caps the draft KV at a fixed size**\nto win back gains at large batch and long context', 'Serve map');
{
  const x0 = 110, w = 760, h = 330, X = (b) => x0 + (Math.log2(b) - 4.6) / 3.8 * w, Y = (v) => 40 + h - (v - .6) / .9 * h;
  let s = axes(x0, 40, w, h, [[32, '32'], [64, '64'], [128, '128'], [256, '256']].map((t) => [t[0], t[1]]), [[.6, '0.6'], [.9, '0.9'], [1.2, '1.2'], [1.5, '1.5']], X, Y, 'batch (log scale)', 'speedup (×)');
  s += L(X(24.25), Y(1), X(256 * 1.15), Y(1), 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 5') + T(X(24.25) + 8, Y(1) - 10, '1× = no gain', { a: 'start', z: 15, b: 700, c: 'mute' });
  s += poly([[X(32), Y(.90)], [X(256), Y(.76)]], SUB, 4) + dot(X(32), Y(.90), SUB, 8) + dot(X(256), Y(.76), SUB, 8) + T(X(32) - 12, Y(.90) + 6, '0.90', { a: 'end', z: 17, b: 800, c: 'amber' }) + T(X(256) + 12, Y(.76) + 6, '0.76', { a: 'start', z: 17, b: 800, c: 'amber' })
    + T(X(128), Y(.83) + 48, 'context 4,000: falls as batch grows', { z: 17, b: 800, c: 'amber' });
  s += poly([[X(32), Y(1.22)], [X(128), Y(1.35)]], NEW, 4) + dot(X(32), Y(1.22), NEW, 8) + dot(X(128), Y(1.35), NEW, 8) + T(X(32) - 12, Y(1.22) + 6, '1.22', { a: 'end', z: 17, b: 800, c: 'g' }) + T(X(128) + 12, Y(1.35) + 6, '1.35', { a: 'start', z: 17, b: 800, c: 'g' })
    + T(X(64), Y(1.29) - 22, 'context 32,000: rises as batch grows', { z: 17, b: 800, c: 'g' });
  slides.push({ part: 'p7', sub: 'MagicDec: belief and counterexample', short: 'MagicDec belief',
    title: 'Belief: large batches kill the speculative gain\n→ MagicDec: **with long context, bigger batch is faster**', cues: [],
    foot: foot(paper('MagicDec', 2024, '2408.11049') + ' v4, App. Table 3. LLaMA-3.1-8B, 8×A100, StreamingLLM self-speculation (KV budget 512, γ = 2). Only the two end batch values per context are plotted.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Same model · hardware: changing only context flips the slope’s sign' }, sv(60, 90, 1000, 460, s))
      + NC(1325, 352, 475, 588, [['p', 'Belief: at large batch, verification gets expensive and speculative decoding is inefficient. The paper attributes this to TurboSpec · Su 2023 · SpecInfer, and SpecInfer also reports the gain shrinking at large batch'],
        ['i', 'With long context and large batch, <b class="g">KV reads</b> set decode step time, and verify and decode read the same KV once, so the verify/decode cost ratio nears 1. Compressing draft KV to a fixed size drives the draft/target cost ratio to 0']]) });
}
drv({ part: 'p7', sub: 'MagicDec: derivation', short: 'MagicDec derivation', steps: 2,
  title: 'Verify reads KV only once, so at long context\n**verification costs the same as one decode step**',
  head: 'At batch b, context s, how much costlier is a verify step than decode?',
  rows: [[tex(String.raw`T_{\text{dec}} = \max\Big(\dfrac{2Pb}{F},\ \dfrac{2P + \class{g}{b\,s\,\kappa}}{BW}\Big)`), 0, 130],
    [tex(String.raw`T_{\text{ver}} = \max\Big(\dfrac{2Pb\,(\gamma+1)}{F},\ \dfrac{2P + b\,s\,\kappa}{BW}\Big)\qquad(\text{verify positions share the KV read})`), 1, 130],
    [tex(String.raw`\dfrac{T_{\text{ver}}}{T_{\text{dec}}} \to \boxed{1}\quad \text{when}\ \ b\,s\,\kappa \gg 2P\ \Rightarrow\ \text{gain} \approx \dfrac{\tau}{1 + \text{draft cost}}`), 2, 140]],
  z: 25, top: 92, lw: 1100, fig: fig2(1260, 380, ['Short context', 'With large b, compute saturates first and verification gets costly'], ['Long context', 'KV reads set the time, memory-bound again']), cues: [],
  foot: foot(EX + '. Attention FLOPs omitted.') });
{
  const bars = (y, lab, d, v, hl) => T(0, y + 24, lab, { a: 'start', z: 18, b: 800 }) + hbar(260, y + 40, 420, 40, d, 15.03, 'var(--mute)', 'decode', d.toFixed(2) + ' ms') + hbar(260, y + 90, 420, 40, v, 15.03, hl ? NEW : SUB, 'verify (γ = 3)', v.toFixed(2) + ' ms');
  const s = bars(0, 'context 128', 5.42, 8.28, false) + T(0, 172, 'compute 8.28 ms exceeds bytes 5.42 ms → 1.53×', { a: 'start', z: 16, b: 700, c: 'amber' })
    + bars(220, 'context 2,048', 15.03, 15.03, true) + T(0, 392, 'reading 34.4 GB of KV sets both → 1.00×', { a: 'start', z: 16, b: 700, c: 'g' });
  slides.push({ part: 'p7', sub: 'MagicDec: figure', short: 'MagicDec figure',
    title: 'In the batch-128 example, context 2,048 drops\n**the verify cost multiple from 1.53 to 1.00**', cues: [],
    foot: foot(EX + '. b = 128, γ = 3. Compute ' + tex(String.raw`2\cdot 8\text{B}\cdot 128\cdot 4/989\text{T} = 8.28`) + ' ms, KV ' + tex(String.raw`128\cdot s\cdot\kappa`) + ' = 2.15 GB (s = 128) · 34.4 GB (s = 2,048), byte time ' + tex(String.raw`(16 + 2.15)/3.35 = 5.42`) + ', ' + tex(String.raw`(16 + 34.4)/3.35 = 15.03`) + ' ms. MagicDec figures from arXiv v4.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Step time: plain decode vs verify' }, sv(60, 100, 1060, 420, s))
      + NC(1325, 352, 475, 588, [['e', 'Controlled comparison (LLaMA-3.1-8B, 8×A100, StreamingLLM self-speculation, KV budget 512, γ = 2): context 4,000 goes 0.90 → 0.76× for batch 32 → 256; context 32,000 goes 1.22 → <b class="g">1.35×</b> for batch 32 → 128. The 2.51× headline is SnapKV self-speculation, 8×H100, CWE task, prefill 100,000, batch 41, γ = 11'],
        ['l', 'Prefill is not covered, the effect is larger on high-end GPUs with a high FLOPS/bandwidth ratio, and only homogeneous batches were tested, leaving continuous batching open']]) });
}

/* ---------- PART 8 정리 ---------- */
{
  const R = [['Method', 'Draft generator', 'Inter-position dependence', 'Verification', 'Same branch (selected)'],
    ['Blockwise Parallel (2018)', 'k heads on main model', 'none', 'greedy-matching prefix', '—'],
    ['Leviathan · Chen (2022 · 23)', 'separate small model', 'sequential', 'rejection sampling, chain', '—'],
    ['SpecInfer (2023)', 'small model', 'sequential', 'token tree + tree mask', 'Sequoia'],
    ['Prompt Lookup (2023)', 'prompt n-gram search', 'copy', 'chain', 'REST · Lookahead · SuffixDecoding'],
    ['Medusa (2024)', 'heads on main model', 'none', 'fixed tree, typical', 'Hydra'],
    ['Gloeckle MTP (2024)', 'pretraining heads', 'none', 'chain', '—'],
    ['DeepSeek-V3 MTP (2024)', 'sequential MTP modules', 'sequential', 'chain', 'FastMTP']];
  slides.push({ part: 'p8', sub: 'Summary ① origins · heads', title: 'Early methods left drafting to a separate model or heads\nand **widened verification from chain to tree**', short: 'Summary ①', cues: [],
    body: table(120, 352, [360, 290, 230, 350, 410], R, 72, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Method', 'Draft generator', 'Inter-position dependence', 'Verification', 'Same branch (selected)'],
    ['EAGLE (2024)', '1-layer feature drafter', 'sequential (feature)', 'tree', '—'],
    ['EAGLE-2 (2024)', 'same', 'sequential', 'dyn. tree by confidence', '—'],
    ['EAGLE-3 (2025)', 'multi-layer feature fusion', 'sequential', 'dynamic tree', 'SpecForge'],
    ['P-EAGLE (2026)', 'EAGLE-3 + shared hidden', 'parallel', 'chain', '—'],
    ['DFlash (2026)', 'separate 5-layer block diffusion', 'parallel (independent)', 'chain', 'PARD'],
    ['DSpark (2026)', '+ light sequential head', 'previous token only', 'per-request length', 'TurboSpec / SmartSpec'],
    ['DFlash 2 (2026)', '+ candidate path pick · 2-tap', 'neighbor pair scores', 'chain', '—'],
    ['DSpine (2026)', '+ per-layer prefix injection', 'along layer depth', 'chain', '—'],
    ['DNeo · DMTP (2026)', 'coord-keeping encoder · MTP first token', 'parallel, 1st token seq.', 'chain', 'JoDD (diffusion LM side)']];
  slides.push({ part: 'p8', sub: 'Summary ② feature · parallel', title: 'Feature and parallel drafters chose, between sequential\nand parallel, **how much position dependence to keep**', short: 'Summary ②', cues: [],
    body: table(120, 352, [290, 420, 300, 260, 370], R, 57, 19, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R = [['Method', 'Where drafts come from', 'Extra KV', 'What changed', 'Same branch (selected)'],
    ['Uno (2026)', 'main model + diffusion LoRA', 'none', 'one model drafts · verifies', '—'],
    ['DStreamer (2026)', 'main model + rank-256 adapter', 'none', 'verify-survival reward RL, online RLVR adaptation', '—'],
    ['SoloSpec (2026)', 'main model + attention LoRA', 'none', 'one-pass, prediction carry', '—']];
  slides.push({ part: 'p8', sub: 'Summary ③ self-drafter', title: 'The three self-drafters drop the draft model\nand **differ in how the adapter is trained**', short: 'Summary ③', cues: [],
    body: table(120, 352, [290, 380, 230, 470, 330], R, 84, 19, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R = [['Method', 'Draft forwards', 'Extra KV', 'Verified positions', 'Example value in this deck'],
    ['Leviathan · Chen', 'small model ×γ', 'draft model KV', 'γ + 1', '2.80× at c = 0.05'],
    ['Prompt Lookup', '0 (string search)', 'none', 'K + 1', '—'],
    ['Medusa · MTP', 'heads · modules', 'none · small', 'tree nodes · γ + 1', '6 paths'],
    ['EAGLE family', '1-layer drafter ×γ', '1-layer KV', 'tree nodes', 'V sum 1.42 → 1.67'],
    ['DFlash family', '5-layer drafter ×1', '5-layer KV', 'block + 1', 'τ 3.43 (example c)'],
    ['DStreamer · SoloSpec', 'adapter ×1 (one-pass merges with verify)', '0', 'w + 1', 'draft KV 4.28 GiB → 0'],
    ['MagicDec', 'sparse-KV draft', 'compressed KV', 'γ + 1', 'verify multiple 1.53 → 1.00']];
  slides.push({ part: 'p8', sub: 'Cost grid', title: 'Draft cost moved from forward counts to extra KV,\nand **self-drafters cut extra KV to 0**', short: 'Cost', cues: [],
    foot: foot('Example values are computed on each method’s slides. 4.28 GiB is from Table 1(b) of the DStreamer paper (DFlash draft KV at batch 128, context 2,048).'),
    body: table(120, 352, [320, 470, 250, 260, 340], R, 70, 19, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R = [['Where', 'Methods used', 'Source'],
    ['vLLM', 'draft_model · ngram · suffix · mtp · eagle3 · dflash · PARD; P-EAGLE from v0.16.0', ref('vLLM docs', 'https://docs.vllm.ai/en/stable/features/speculative_decoding/') + ' · blog'],
    ['SGLang', 'EAGLE dynamic tree · NGRAM · DFLASH · DSPARK(ragged verify) · STANDALONE', 'SGLang option names'],
    ['DeepSeek service', 'replaced MTP-1 with DSpark in V4 Flash · Pro', 'DSpark paper · ' + ref('news', 'https://www.deeplearning.ai/the-batch/deepseeks-dspark-gains-velocity')],
    ['Models with built-in MTP', 'DeepSeek-V3 MTP, MiMo, Qwen3-Next · Qwen3.5 recipe, Gemma 4 companion MTP drafter', 'technical reports · vLLM recipes']];
  slides.push({ part: 'p8', sub: 'Adoption in 2026', title: 'In 2026, serving engines offer MTP · EAGLE-3 · DFlash\n**side by side as default options**', short: 'Adoption 2026', cues: [],
    body: table(120, 352, [300, 960, 380], R, 88, 19, (i, j) => j === 1 && i === 3, .2) });
}
{
  const C = [['Large batch', 'Spare compute disappears and verification gets costly', 'DSpark uses per-request length, TurboSpec per-batch γ; MagicDec revives it at long context'],
    ['RL rollout', 'Drafter acceptance drops as the policy changes', 'DStreamer++ adapts online'],
    ['Position independence', 'Fully parallel proposals cannot reproduce the AR joint distribution', 'Sequential heads · pair scores · CRF each fill part of the gap']];
  slides.push({ part: 'p8', sub: 'Limits and the next lineage', title: 'Large batches, shifting policies and position independence\n**remain open in 2026**', short: 'Limits', cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 360, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 23, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:206px;border-top:1.5px solid var(--line)"></div>' + inner(34, 228, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 740, w: 1680, h: 160, d: .6, head: 'Next' }, inner(40, 76, 1600, 22, '<b class="g">Speculative Speculative Decoding</b> (asynchronous), overlapping draft and verify on different devices, is the next branch candidate', 'b5')) });
}
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [], body: el({ cls: 'end-t' }, 'End') });
window.DECK = { parts: PARTS, slides };
