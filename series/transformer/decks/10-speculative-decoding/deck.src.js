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

const DIMC = { '1': '#8a8a8e', 'H': '#0a84ff' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '검증' },
  { id: 'p3', tag: 'PART 3', name: 'MTP' },
  { id: 'p4', tag: 'PART 4', name: 'EAGLE' },
  { id: 'p5', tag: 'PART 5', name: '병렬' },
  { id: 'p6', tag: 'PART 6', name: 'self' },
  { id: 'p7', tag: 'PART 7', name: 'serving' },
  { id: 'p8', tag: 'PART 8', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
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
const EX = '예시 모델: 파라미터 P = 8B(BF16 16 GB), token당 KV ' + tex(String.raw`\kappa = 131{,}072`) + ' B. H100 SXM: BF16 dense 989 TFLOPS, HBM 3.35 TB/s(NVIDIA 제품 페이지)';


/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * decode step 한 번: prefix → 초안 생성기(방법마다 하나, 점선) → 초안 모양 → target 검증 → 수락 → prefix로. 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  prefix: [20, 302, 150, 40, 'prefix · KV'],
  small: [220, 136, 230, 40, '소형 draft 모델', [2], 1], ngram: [220, 200, 230, 40, 'n-gram 복사', [2], 1], head: [220, 264, 230, 40, '출력 head · MTP', [2, 3, 5], 1], feat: [220, 328, 230, 40, 'feature drafter', [4], 1],
  par: [220, 392, 230, 40, '병렬 block drafter', [5], 1], self: [220, 456, 230, 40, '본 모델 adapter', [6], 1], sparse: [220, 520, 230, 40, '희소 KV 본 모델', [7], 1],
  shape: [510, 302, 140, 40, '초안 모양', [2, 4, 5]], verify: [690, 302, 150, 40, 'target 검증', [2, 6]], accept: [880, 302, 130, 40, '수락 규칙', [2, 3]], out: [1050, 302, 150, 40, '수락 token'],
  hid: [690, 182, 150, 40, 'target hidden', [4, 5]], train: [510, 452, 150, 40, 'drafter 학습', [3, 4, 6], 1, '추론 전'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~7: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 검증', '무손실 수락 규칙, token tree, n-gram 초안'], [3, 'PART 3 MTP', '본 모델 hidden 위 head와 그 학습'], [4, 'PART 4 EAGLE', 'feature drafter, 동적 tree, 다층 feature'],
    [5, 'PART 5 병렬', '블록을 한 번에 채우는 drafter와 경로 선택'], [6, 'PART 6 self', '본 모델 adapter가 초안, 검증과 합침'], [7, 'PART 7 serving', '희소 KV 본 모델 초안, 큰 batch · 긴 문맥']],
  2: [['Blockwise Parallel', ['head', 'accept'], 'head k개로 미리 내고 greedy 일치만 수락'], ['Leviathan · Chen', ['small', 'accept'], '작은 모델 초안을 min(1, p/q)로 수락'],
    ['SpecInfer', ['shape', 'verify'], 'token tree를 tree mask 하나로 검증'], ['Prompt Lookup', ['ngram'], 'prompt의 n-gram 뒤 조각을 초안으로']],
  3: [['Medusa', ['head', 'accept'], 'hidden 위 head, typical acceptance'], ['Gloeckle MTP', ['head', 'train'], '미래 n개 예측을 사전학습 손실로'], ['DeepSeek-V3 MTP', ['head'], '앞 token을 받는 순차 MTP 모듈']],
  4: [['EAGLE', ['feat', 'hid'], 'feature + 한 step 앞 token으로 순차 초안'], ['EAGLE-2', ['shape'], '신뢰도 곱 V로 tree를 문맥마다 키움'], ['EAGLE-3', ['hid', 'train'], '세 층 feature 융합, feature 손실 제거'],
    ['P-EAGLE', ['feat'], '공유 hidden으로 K개를 한 forward에']],
  5: [['DFlash', ['par', 'hid'], '5층 block diffusion, target hidden KV 주입'], ['DSpark', ['par', 'shape'], '가벼운 순차 head, 요청별 검증 길이'], ['DFlash 2', ['shape'], '후보 16개 중 이웃 쌍 점수로 경로 선택'],
    ['DSpine', ['par'], '모든 층에 앞 위치 예측을 gate로 주입'], ['DNeo', ['hid'], '층 feature를 층별 가중치 하나로 합침'], ['DMTP', ['head', 'par'], 'native MTP가 첫 token, 병렬이 이어 받음'], ['JoDD', ['par'], 'diffusion LM 쪽: 이웃 쌍 CRF head']],
  6: [['Uno', ['self'], '본 모델 각 층 diffusion LoRA가 초안'], ['DStreamer', ['self', 'train'], '검증 생존 보상으로 adapter 학습'], ['SoloSpec', ['self', 'verify'], '검증과 다음 초안을 한 forward에']],
  7: [['MagicDec', ['sparse'], '초안 KV를 고정 크기로, 큰 batch · 긴 문맥']] };
/* 고정 선: 가운데 줄이 decode step 한 번, 아래 선이 다음 step으로 돌아가는 고리 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'),
    dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(200, 96, 270, 480, 'var(--mute)', 'none', 14, true) + T(216, 122, '초안 생성기 (방법마다 하나)', { a: 'start', z: 16, b: 700, c: 'mute' })
    + ar(170, 322, 200, 322) + ar(470, 322, 509, 322) + ar(650, 322, 689, 322) + ar(840, 322, 879, 322) + ar(1010, 322, 1049, 322)
    + ar(765, 302, 765, 223) + ar(690, 202, 471, 202) + T(580, 192, 'feature · KV', { z: 14, b: 700, c: 'mute' })
    + dl(510, 472, 486, 472) + ar(486, 472, 471, 472)
    + ln(1125, 342, 1125, 592) + ln(1125, 592, 95, 592) + ar(95, 592, 95, 343) + T(1110, 582, '받은 token을 prefix에 붙이고 다음 step', { a: 'end', z: 15, b: 700, c: 'mute' }); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 340, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음. 초안 생성기는 방법마다 하나를 씀.',
    '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Speculative Decoding', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Speculative<br>Decoding')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Blockwise Parallel Decoding에서<br>DSpine · DStreamer · SoloSpec까지') });

/* ---------- PART 1 개요 ---------- */
{
  const K1 = [['무손실 검증', 'Leviathan · Chen', 'min(1, p/q)로 받고 거절하면 (p − q)+에서 다시 뽑음'], ['검증 구조', 'SpecInfer → EAGLE-2 → DSpark', 'chain → token tree → 동적 tree → 요청별 길이'], ['배치와 이득', 'MagicDec', '배치가 크면 줄고, 문맥이 길면 되살아남']];
  const K2 = [['별도 소형 모델', 'Leviathan'], ['본 모델 위 head', 'Medusa · MTP'], ['feature drafter', 'EAGLE 1~3'], ['병렬 block drafter', 'DFlash · DSpark · DSpine'], ['self-drafter', 'DStreamer · SoloSpec']];
  slides.push({ part: 'p1', sub: '결론', title: '검증은 rejection sampling 하나로 무손실이고\n**초안을 누가 만드느냐가** 계보를 나눕니다', short: '결론', cues: [],
    body: inner(120, 348, 1680, 20, '검증과 이득', 'b8 m') + K1.map((k, i) => cardS({ x: 120 + i * 570, y: 390, w: 540, h: 230, d: .2 + i * .1, head: k[0] }, inner(30, 82, 480, 22, k[1], 'b8') + inner(30, 140, 480, 20, k[2], 'b5 m'))).join('')
      + inner(120, 660, 1680, 20, '초안 출처 · 2022 → 2026, 오른쪽으로 갈수록 본 모델 안으로 들어옴', 'b8 g')
      + K2.map((k, i) => cardS({ x: 120 + i * 342, y: 708, w: 318, h: 200, d: .5 + i * .08, cls: 'gl', head: k[0] }, inner(26, 92, 266, 21, k[1], 'b7 g'))).join('') });
}
/* 동기 */
drv({ part: 'p1', sub: '왜 필요한가: 유도', short: '동기 유도', steps: 2,
  title: 'decode step 시간은 가중치 읽기가 정해\n**token을 295개까지 넣어도** 거의 같습니다',
  head: 'batch 1에서 한 forward에 token k개를 넣으면 시간은?',
  rows: [[tex(String.raw`T(k) \approx \max\Big(\underbrace{\dfrac{2Pk}{F}}_{\text{연산}},\ \underbrace{\dfrac{2P}{BW}}_{\text{가중치 읽기}}\Big)`), 0, 150],
    [tex(String.raw`\dfrac{2P}{BW} = \dfrac{16\text{ GB}}{3.35\text{ TB/s}} = 4.78\text{ ms},\qquad \dfrac{2P}{F} = 0.016\text{ ms} \times k`), 1, 120],
    [tex(String.raw`T(k) = 4.78\text{ ms}\quad \text{for}\ \ k \le \boxed{\class{g}{F/BW = 295}}`), 2, 120]],
  z: 26, top: 92, lw: 1100, fig: fig2(1260, 380, ['decode', '가중치 16 GB를 읽는 동안 연산 유닛은 대부분 쉼'], ['남는 연산', 'token 여러 개를 같은 읽기 한 번에 처리']), cues: [],
  foot: foot(EX + '. KV 읽기와 attention FLOP은 생략(문맥 2,048이면 KV 0.27 GB). ' + tex(String.raw`2\cdot 8\text{B}/989\text{T} = 0.016`) + ' ms, ' + tex(String.raw`989/3.35 = 295`) + '.') });
{
  const x0 = 90, y0 = 30, w = 620, h = 330, X = (k) => x0 + k / 600 * w, Y = (t) => y0 + h - t / 10 * h;
  let s = axes(x0, y0, w, h, [[1, '1'], [100, '100'], [200, '200'], [300, '300'], [400, '400'], [500, '500'], [600, '600']], [[0, '0'], [2.5, '2.5'], [5, '5'], [7.5, '7.5'], [10, '10']], X, Y, '한 forward에 넣은 token 수 k', 'T(k), ms');
  const pts = []; for (let k = 1; k <= 600; k += 5) pts.push([X(k), Y(Math.max(4.78, .0162 * k))]);
  s += poly(pts, 'var(--ink)', 4) + L(X(295), Y(0), X(295), Y(4.78), 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5') + T(X(295) + 8, Y(0) - 12, '꺾임 295', { a: 'start', z: 16, b: 700, c: 'mute' })
    + dot(X(1), Y(4.78), NEW, 9) + dot(X(295), Y(4.78), NEW, 9) + T(X(148), Y(4.78) - 18, 'k = 1 ~ 295: 4.78 ms', { z: 18, b: 800, c: 'g' });
  const tlA = gantt({ lanes: ['보통 decode'], T: 21, u: 40, rh: 46, lw: 150, segs: [0, 1, 2].map((i) => [0, i * 5, 4.8, 'token ' + (i + 1), 'var(--ink)']) });
  const tlB = gantt({ lanes: ['초안', '검증'], T: 21, u: 40, rh: 46, lw: 150, segs: [[0, 0, 1, '', 'var(--mute)'], [1, 1, 5, '5칸 검증', 'var(--ink)'], [0, 6, 1, '', 'var(--mute)'], [1, 7, 5, '5칸 검증', 'var(--ink)']] });
  slides.push({ part: 'p1', sub: '왜 필요한가: 그림', short: '동기 그림',
    title: '초안 4개를 forward 한 번으로 검증하면\n**token당 4.78 ms가 1.71 ms로** 줄어듭니다',
    cues: [cue('조건', 'batch가 커지면 남는 연산이 사라져 이 이득이 줄어듭니다(PART 7)')],
    foot: foot(EX + '. 예시 α = 0.8, γ = 4, 초안 비용 c = 0.05: ' + tex(String.raw`\tau = (1-0.8^5)/(1-0.8) = 3.36`) + ', ' + tex(String.raw`4.78\cdot(1 + 4\cdot 0.05)/3.36 = 1.71`) + ' ms. α · γ · c의 정의는 PART 2.'),
    body: cardS({ x: 120, y: 352, w: 860, h: 588, d: .2, head: 'k를 늘리면 forward 시간은 언제 늘어나나?' }, sv(30, 90, 800, 420, s))
      + cardS({ x: 1005, y: 352, w: 795, h: 588, d: .4, cls: 'gl', head: '같은 시간에 몇 token이 나오나?' }, sv(20, 100, 760, 60, tlA) + inner(170, 170, 600, 19, '4.78 ms마다 token 1개', 'b5 m')
        + sv(20, 230, 760, 110, tlB) + inner(170, 360, 600, 19, '초안 + 검증 한 번(5.74 ms)마다 평균 <b class="g">3.36개</b>', 'b5')) });
}
/* 계보도: 열 = 갈래, 줄 = 순서. 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 장의 "막힌 지점") */
{
  const CW = 210, W = 184, H = 42, P = 60, Yr = (r) => 4 + r * P;
  const ST = { root: ['var(--ink)', 'var(--soft)'], head: [BLUE, 'var(--bs)'], par: [SUB, 'var(--soft)'], self: [NEW, 'var(--gs)'] };
  const N = {}, node = (id, c, r, name, sub, k, dash) => { const x = c * CW, y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10, dash) + T(x + W / 2, y + 19, name, { z: 16, b: 800 }) + T(x + W / 2, y + 36, sub, { z: 12.5, b: 500, c: 'mute' }); };
  const s = [['BP', 0, 0, 'Blockwise Parallel', '2018 · head k개 · greedy', 'root'], ['LC', 0, 1, 'Leviathan · Chen', '2022 · 23 · 무손실 검증', 'root'],
    ['SI', 1, 2, 'SpecInfer', '2023 · token tree', 'root'], ['PL', 2, 2, 'Prompt Lookup', '2023 · n-gram 복사', 'root'], ['MD', 1, 3, 'MagicDec', '2024 · 긴 문맥 큰 batch', 'root'],
    ['ME', 3, 2, 'Medusa', '2024 · 위치별 독립 head', 'head'], ['GL', 3, 3, 'Gloeckle MTP', '2024 · 사전학습 head', 'head', true], ['DV', 3, 4, 'DeepSeek-V3 MTP', '2024 · 순차 모듈', 'head'],
    ['EA', 4, 3, 'EAGLE', '2024 · feature 순차', 'head'], ['E2', 4, 4, 'EAGLE-2', '2024 · 동적 tree', 'head'], ['E3', 4, 5, 'EAGLE-3', '2025 · 다층 feature', 'head'], ['PE', 4, 6, 'P-EAGLE', '2026 · 병렬 drafting', 'head'],
    ['DM', 3, 6, 'DMTP', '2026 · MTP가 첫 token', 'par'], ['DF', 5, 6, 'DFlash', '2026 · block diffusion', 'par'], ['DK', 5, 7, 'DSpark', '2026 · 순차 head · 길이', 'par'], ['D2', 5, 8, 'DFlash 2', '2026 · 후보 경로 선택', 'par'], ['SP', 5, 9, 'DSpine', '2026 · 층별 앞 위치 주입', 'par'],
    ['DN', 6, 7, 'DNeo', '2026 · 좌표 보존 encoder', 'par'], ['JD', 6, 9, 'JoDD', '2026 · diffusion LM 쪽', 'par', true],
    ['UN', 7, 7, 'Uno', '2026 · diffusion LoRA', 'self'], ['ST', 7, 8, 'DStreamer', '2026 · 생존 보상 adapter', 'self'], ['SO', 7, 9, 'SoloSpec', '2026 · LoRA 켜고 끄기', 'self']].map((a) => node.apply(null, a)).join('');
  const cx = (id) => N[id].x + W / 2, cy = (id) => N[id].y + H / 2, bot = (id) => N[id].y + H;
  const EL = (x, y, t, a) => T(x, y, t, { a: a || 'start', z: 14, b: 700, c: 'mute' });
  const mid = (a, b) => (bot(a) + N[b].y) / 2 + 5;
  const V = (a, b, c, lab, left) => AR(cx(a), bot(a), cx(b), N[b].y - 1, c, 2.2) + EL(cx(a) + (left ? -8 : 8), mid(a, b), lab, left ? 'end' : 'start');
  const el2 = (a, b, c, lab) => L(N[a].x + W, cy(a), cx(b), cy(a), 'stroke:' + c + ';stroke-width:2.2') + AR(cx(b), cy(a), cx(b), N[b].y - 1, c, 2.2) + EL(cx(b) + 8, mid(a, b), lab);
  const bus = L(N.LC.x + W, cy('LC'), cx('ME'), cy('LC'), 'stroke:var(--ink);stroke-width:2.2')
    + [['SI', 'chain 하나뿐'], ['PL', '별도 draft 모델'], ['ME', '별도 draft 모델']].map((k) => AR(cx(k[0]), cy('LC'), cx(k[0]), N[k[0]].y - 1, k[0] === 'ME' ? BLUE : 'var(--ink)', 2.2) + EL(cx(k[0]) + 8, mid('LC', k[0]), k[1])).join('');
  const XB = N.UN.x - 24;
  const trunk = L(N.DF.x + W, cy('DF'), XB, cy('DF'), 'stroke:' + SUB + ';stroke-width:2.2') + AR(cx('DN'), cy('DF'), cx('DN'), N.DN.y - 1, SUB, 2.2) + EL(N.DF.x + W + 8, cy('DF') - 8, 'dense 투영 관례')
    + L(XB, cy('DF'), XB, cy('SO'), 'stroke:' + NEW + ';stroke-width:2.2') + ['UN', 'ST', 'SO'].map((k) => AR(XB, cy(k), N[k].x - 1, cy(k), NEW, 2.2)).join('') + EL(cx('DN') + 10, cy('DF') - 8, '별도 초안 모델 · KV');
  const e = V('BP', 'LC', 'var(--ink)', 'greedy만 받음') + bus + V('SI', 'MD', 'var(--ink)', '큰 batch 이득 감소')
    + V('ME', 'GL', BLUE, '학습 목표에서 출발') + V('GL', 'DV', BLUE, '독립 head 한계') + V('DV', 'DM', SUB, '순차라 지연 선형 증가', true)
    + el2('ME', 'EA', BLUE, '초안 정확도 0.6') + V('EA', 'E2', BLUE, 'tree 모양 고정') + V('E2', 'E3', BLUE, 'SFT 데이터만') + V('E3', 'PE', BLUE, 'token마다 순차')
    + el2('E3', 'DF', SUB, '순차라 1층에 묶임') + V('DF', 'DK', SUB, '뒤 위치 붕괴') + V('DK', 'D2', SUB, '순차 head 비용') + V('D2', 'SP', SUB, 'backbone 뒤 보정', true) + trunk;
  const LG = [['root', '출발점 · 검증 · serving'], ['head', 'target 위 head · feature'], ['par', '병렬 block drafter'], ['self', 'self-drafter (본 모델 adapter)']];
  const lg = LG.map((g, i) => B(i * 340, 604, 28, 24, ST[g[0]][0], ST[g[0]][1], 6) + T(38 + i * 340, 623, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + B(1360, 604, 28, 24, SUB, 'var(--soft)', 6, true) + T(1398, 623, '점선: 다른 문제에서 출발', { a: 'start', z: 17, b: 600 })
    + T(0, 660, '같은 갈래의 선택 논문 · 검증 · serving: Sequoia · TurboSpec / SmartSpec · Speculative Speculative Decoding\u2003\u2003draft-free: REST · Lookahead · SuffixDecoding', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(0, 686, 'head · feature: Hydra · FastMTP · SpecForge\u2003\u2003병렬 block: PARD', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 논문이 남긴 한계(화살표 라벨)를 다음 논문이 풀며\n**초안 출처가 본 모델 adapter까지** 옮겨 왔습니다', short: '계보도',
    cues: [cue('읽는 법', '열은 초안 출처, 아래로 갈수록 나중 방법입니다. 화살표 라벨은 뒤 논문 첫 장의 막힌 지점을 줄인 말입니다')],
    body: svg(120, 318, 1680, 694, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const cx = (i) => 380 + (i - 1) * 104;
  const ex = mbox(0, 20, 130, 100, '본 모델') + mbox(160, 20, 130, 100, '초안', 'g', '생성기') + AR(294, 70, cx(1) - 46, 70, 'var(--mute)', 2.5) + pos(cx, 46, 4) + dep(cx, 70, 4, NEW)
    + T(cx(2.5), 132, '화살표 = 앞 위치에 의존', { z: 16, b: 700, c: 'g' });
  const tl1 = gantt({ lanes: ['초안', '본 모델'], T: 14, u: 40, rh: 44, lw: 100, segs: [[0, 0, 1, '', 'var(--mute)'], [0, 1, 1, '', 'var(--mute)'], [0, 2, 1, '', 'var(--mute)'], [1, 3, 5, 'verify', 'var(--ink)'], [0, 8, 1, '', 'var(--mute)'], [0, 9, 1, '', 'var(--mute)'], [0, 10, 1, '', 'var(--mute)'], [1, 11, 3, '', 'var(--ink)']] });
  const res = tk(0, 0, 96, 50, 'sat', 'a') + tk(108, 0, 96, 50, 'on', 'a') + tk(216, 0, 96, 50, 'a', 'r') + tk(324, 0, 96, 50, 'the', 'n')
    + T(48, 82, '수락', { z: 16, b: 700, c: 'g' }) + T(156, 82, '수락', { z: 16, b: 700, c: 'g' }) + T(264, 82, '거절', { z: 16, b: 700, c: 'amber' }) + T(372, 82, 'target이 낸 token', { z: 16, b: 700, c: 'blue' });
  slides.push({ part: 'p1', sub: '통일 표기', title: '모든 방법을 초안 · 검증 그림과 타임라인에 놓고\n**기준 방식에 없던 칸만 초록으로** 칠합니다', short: '통일 표기', cues: [],
    foot: foot('그림 값은 예시. γ: 한 번에 제안하는 초안 token 수, τ(acceptance length)는 target이 낸 token 1개를 포함하며 최대 γ + 1.'),
    body: cardS({ x: 120, y: 352, w: 940, h: 284, d: .2, head: '초안 · 검증 그림: 누가 어느 위치를 어떤 순서로' }, sv(40, 90, 880, 150, ex) + inner(40, 236, 860, 18, '오른쪽 끝에 forward 횟수(초안 · 검증)를 적습니다', 'b5 m'))
      + cardS({ x: 1085, y: 352, w: 715, h: 284, d: .3, head: '타임라인: 회색 초안, 검정 본 모델 forward' }, sv(30, 100, 660, 100, tl1) + inner(40, 220, 640, 18, '막대 길이 = 시간', 'b5 m'))
      + cardS({ x: 120, y: 656, w: 940, h: 284, d: .4, head: '검증 결과 칸' }, sv(60, 100, 440, 100, res) + inner(540, 96, 370, 19, '첫 거절에서 멈추고 그 자리를 target이 채웁니다', 'b5'))
      + cardS({ x: 1085, y: 656, w: 715, h: 284, d: .5, cls: 'gl', head: '수락 지표는 τ 하나' }, at(40, 92, tx(tex(String.raw`\tau = \mathbb{E}\big[\#\,\text{받아들인 token} \mid \text{검증 1번}\big]`), 26)) + inner(40, 190, 640, 19, '왼쪽 예시는 τ 표본 하나 = 3 (sat · on · the)', 'b5')) });
}

mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 decode step 한 번에서\n**초안 생성기 · 초안 모양 · 수락 규칙**을 바꿨습니다', '구조 지도');

/* ---------- PART 2 원조와 무손실 검증 ---------- */
mapSlide(MAPCFG, 'p2', 2, '검증 갈래는 **수락 규칙과 초안 모양**을 정하고\n초안 출처를 n-gram 복사까지 넓혔습니다', '검증 지도');
drv({ part: 'p2', sub: 'Blockwise Parallel Decoding: 유도', short: 'BPD 유도', steps: 2,
  title: 'token마다 순차 step이 필요해 head k개로 미리 내고\n**greedy와 맞는 prefix만 받아** step을 줄입니다',
  head: '미래 token k개를 한 번에 내고, 틀린 것은 어떻게 거르나?',
  rows: [[tex(String.raw`\text{predict: }\ \hat y_{t+j} = \arg\max_y\, p_{\class{g}{j}}(y \mid x_{\le t}),\qquad j = 1,\dots,k`), 0, 110],
    [tex(String.raw`\text{verify: }\ \tilde y_{t+j} = \arg\max_y\, p_1(y \mid x_{\le t},\ \hat y_{t+1:t+j-1})\quad(\text{모든 } j \text{를 forward 한 번에})`), 1, 110],
    [tex(String.raw`\text{accept: }\ \hat k = \max\{\, j : \hat y_{t+i} = \tilde y_{t+i}\ \ \forall i \le j \,\}\ \Rightarrow\ \boxed{x \leftarrow x \,\|\, \hat y_{t+1:t+\hat k}}`), 2, 130]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'greedy decoding은 출력 길이 m만큼 순차 step이 필요하고, 앞선 병렬화(비자기회귀 번역 · distillation)는 속도 이득이 작거나 품질을 잃음'],
    ['i', 'Transformer는 모든 출력 위치를 forward 한 번에 채점하므로, 미래 k token을 제안해 두면 검증은 순차 step 하나로 끝남']],
  foot: foot(paper('Blockwise Parallel Decoding for Deep Autoregressive Models', 2018, '1811.03115') + '. ' + tex(String.raw`p_1`) + ': 원래 모델, ' + tex(String.raw`p_2, \dots, p_k`) + ': 덧붙인 출력 head, ' + tex(String.raw`\hat k`) + ': 받아들인 token 수, ' + tex(String.raw`\|`) + ': 이어 붙이기.') });
{
  const W = 104, X = (i) => 150 + i * (W + 10), ctx = tk(X(0), 0, W, 50, 'The') + tk(X(1), 0, W, 50, 'cat');
  const prop = ['sat', 'on', 'a', 'mat'], ver = ['sat', 'on', 'the', ''];
  const r0 = T(130, 32, 'predict', { a: 'end', z: 18, b: 800 }) + ctx + prop.map((t, i) => tk(X(2 + i), 0, W, 50, t, 'd') + T(X(2 + i) + W / 2, 76, 'head ' + (i + 1), { z: 15, b: 600, c: 'mute' })).join('');
  const r1 = T(130, 152, 'verify', { a: 'end', z: 18, b: 800 }) + ver.slice(0, 3).map((t, i) => tk(X(2 + i), 120, W, 50, t, i < 2 ? 'a' : 'r')).join('')
    + T(X(5) + W / 2, 152, '…', { z: 22, b: 800, c: 'mute' }) + T(X(2) - 10, 204, 'head 1(원래 모델)의 greedy 출력을 위치마다 한 번에', { a: 'start', z: 16, b: 600, c: 'mute' });
  const r2 = T(130, 272, 'accept', { a: 'end', z: 18, b: 800 }) + tk(X(0), 240, W, 50, 'The') + tk(X(1), 240, W, 50, 'cat') + tk(X(2), 240, W, 50, 'sat', 'a') + tk(X(3), 240, W, 50, 'on', 'a')
    + tk(X(4), 240, W, 50, 'the', 'n') + T(X(4) + W / 2, 316, '다음 블록의 첫 token', { z: 15, b: 700, c: 'blue' }) + ML(X(2) + W + 5, 352, [tex(String.raw`\hat k = 2`), ': a · mat은 버림'], { z: 17, b: 800, c: 'g' });
  slides.push({ part: 'p2', sub: 'Blockwise Parallel Decoding: 그림', short: 'BPD 그림', steps: 2,
    title: '맞는 prefix만 받는 블록은\n**base까지 함께 학습해야** 길어집니다', cues: [],
    foot: foot('왼쪽은 예시 문장. 원문은 predict와 verify를 한 forward로 합쳐, 검증과 다음 블록 제안을 같은 호출에서 냅니다.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '블록 하나가 predict → verify → accept를 지나면' }, sv(40, 110, 1100, 380, Gs(0, r0) + Gs(1, r1) + Gs(2, r2)))
      + NC(1325, 352, 475, 588, [['e', '통제 비교(WMT14 En-De, Transformer base): base를 고정하고 head만 학습하면 평균 수락 블록 1.76(k = 6), base까지 fine-tune + distillation하면 <b class="g">4.69</b>(k = 8). 실제 시간은 newstest2014 k = 8에서 3.31배(BLEU 29.11 → 27.88)'],
        ['l', 'greedy 일치만 받아 sampling을 쓸 수 없고 head 학습이 필요함. base를 고정하면 정확 일치가 엄격해 가속이 거의 없음']]) });
}
drv({ part: 'p2', sub: 'Leviathan · Chen: 무손실 유도', short: '무손실 유도', steps: 3,
  title: 'target 직렬 호출 K번을 줄이려 작은 모델 초안을\n**min(1, p/q)로 받아 분포를 p로** 지킵니다',
  head: '초안 분포 q로 뽑은 token을 받아도 target 분포 p가 유지되려면?',
  rows: [[tex(String.raw`x \sim q,\qquad \Pr[\text{수락} \mid x] = \min\!\Big(1,\ \dfrac{p(x)}{q(x)}\Big)`), 0, 120],
    [tex(String.raw`\Pr[x,\ \text{수락}] = q(x)\min\!\Big(1, \dfrac{p(x)}{q(x)}\Big) = \class{g}{\min\big(p(x), q(x)\big)},\quad \beta = \textstyle\sum_x \min(p,q)`), 1, 120],
    [tex(String.raw`\text{거절이면 } x \sim r(x) = \dfrac{\class{g}{(p(x)-q(x))_+}}{1-\beta}\qquad\big(\textstyle\sum_x (p-q)_+ = 1-\beta\big)`), 2, 120],
    [tex(String.raw`\Pr[x] = \min(p,q) + (1-\beta)\,\dfrac{(p-q)_+}{1-\beta} = \boxed{p(x)}`), 3, 120]],
  z: 22, top: 84, lw: 1100, cues: [],
  nar: [['p', 'token K개에 target 직렬 호출이 K번 필요함. 기존 adaptive computation은 구조 변경 · 재학습이 필요하고 출력이 달라지며, Blockwise Parallel은 greedy만 지원'],
    ['i', '어려운 생성에도 작은 모델이 맞히는 쉬운 부분이 섞여 있고, 수정 rejection sampling을 쓰면 초안 오류가 품질 손실이 아니라 <b class="g">낭비 연산</b>이 됨']],
  foot: foot(paper('Fast Inference from Transformers via Speculative Decoding', 2022, '2211.17192') + ' · ' + paper('Accelerating Large Language Model Decoding with Speculative Sampling', 2023, '2302.01318') + '. p: target 분포, q: 초안 분포(같은 prefix에서), ' + tex(String.raw`(a)_+ = \max(a, 0)`) + '.') });
{
  const V = ['cat', 'dog', 'fox', 'owl'], q = [.3, .5, .1, .1], p = [.5, .3, .15, .05], x0 = 80, bw = 120, gap = 70, base = 380, sc = 560, X = (i) => x0 + i * (bw + gap);
  let s0 = L(x0 - 20, base, X(3) + bw + 20, base, 'stroke:var(--mute);stroke-width:1.5'), s1 = '', s2 = '';
  V.forEach((v, i) => { const mn = Math.min(p[i], q[i]), ex = Math.max(0, p[i] - q[i]);
    s0 += B(X(i), base - q[i] * sc, bw, q[i] * sc, SUB, 'none', 4, true) + B(X(i), base - p[i] * sc, bw, p[i] * sc, 'var(--ink)', 'none', 4) + T(X(i) + bw / 2, base + 30, v, { z: 20, b: 800 })
      + T(X(i) + bw / 2, base + 58, 'p ' + p[i] + ' · q ' + q[i], { z: 15, b: 600, c: 'mute' });
    s1 += '<rect x="' + X(i) + '" y="' + (base - mn * sc) + '" width="' + bw + '" height="' + (mn * sc) + '" rx="4" style="fill:' + NEW + ';fill-opacity:.55"/>' + T(X(i) + bw / 2, base - mn * sc / 2 + 7, String(mn), { z: 17, b: 800, c: 'ink' });
    if (ex > 0) s2 += '<rect x="' + X(i) + '" y="' + (base - p[i] * sc) + '" width="' + bw + '" height="' + (ex * sc) + '" rx="4" style="fill:' + BLUE + ';fill-opacity:.6"/>' + T(X(i) + bw + 8, base - (p[i] - ex / 2) * sc + 6, '+' + ex.toFixed(2), { a: 'start', z: 16, b: 800, c: 'blue' }); });
  const lg = B(0, 0, 26, 18, 'var(--ink)', 'none', 3) + T(34, 16, 'p (target)', { a: 'start', z: 16, b: 700 }) + B(170, 0, 26, 18, SUB, 'none', 3, true) + T(204, 16, 'q (초안)', { a: 'start', z: 16, b: 700, c: 'amber' })
    + Gs(1, '<rect x="320" y="0" width="26" height="18" rx="3" style="fill:' + NEW + ';fill-opacity:.55"/>' + T(354, 16, '그대로 수락 min(p, q)', { a: 'start', z: 16, b: 700, c: 'g' }))
    + Gs(2, '<rect x="560" y="0" width="26" height="18" rx="3" style="fill:' + BLUE + ';fill-opacity:.6"/>' + T(594, 16, '거절 뒤 재샘플 (p − q)+', { a: 'start', z: 16, b: 700, c: 'blue' }));
  const R = [['token', '수락 확률', '수락 + 재샘플'], ['cat', '1', '0.3 + 0.2 = 0.5'], ['dog', '0.6', '0.3 + 0 = 0.3'], ['fox', '1', '0.1 + 0.05 = 0.15'], ['owl', '0.5', '0.05 + 0 = 0.05']];
  slides.push({ part: 'p2', sub: 'Leviathan · Chen: 분포 그림', short: '무손실 그림', steps: 2,
    title: '예시 분포에서 75%는 초안을 그대로 받고\n**나머지 25%를 (p − q)+로** 채워 p를 복원합니다', cues: [],
    foot: foot('예시 분포(vocab 4개). ' + tex(String.raw`\beta = 0.3 + 0.3 + 0.1 + 0.05 = 0.75`) + ', 수락 확률 = ' + tex(String.raw`\min(1, p/q)`) + ', 마지막 열 = ' + tex(String.raw`\min(p,q) + (p-q)_+`) + '. 거절 확률 0.25를 재샘플 분포 (0.8, 0, 0.2, 0)에 곱한 값.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, head: '한 위치에서 초안 token이 받아들여지는 몫' }, sv(60, 100, 880, 460, Gs(0, s0) + Gs(1, s1) + Gs(2, s2) + '<g transform="translate(0,-10)">' + lg + '</g>'))
      + Hs(2, table(1145, 352, [150, 160, 300], R, 84, 19, (i, j) => j === 2 && i > 0, .1)) });
}
drv({ part: 'p2', sub: 'Leviathan · Chen: 기대 길이 유도', short: 'τ 유도', steps: 2,
  title: 'token마다 α 확률로 받으면 예시 α = 0.8, γ = 4에서\n**τ = 3.36, 가속 2.80배**입니다',
  head: '초안 γ개를 내면 검증 한 번에 평균 몇 token이 나오나?',
  rows: [[tex(String.raw`\Pr[\text{앞 } j\text{개 모두 수락}] = \alpha^{j},\qquad \alpha = \mathbb{E}[\beta] = \mathbb{E}\big[\textstyle\sum_x \min(p, q)\big]`), 0, 120],
    [tex(String.raw`\tau = \sum_{j=0}^{\gamma} \alpha^{j} = \dfrac{1-\alpha^{\gamma+1}}{1-\alpha} = \dfrac{1-0.8^{5}}{0.2} = \class{g}{3.36}`), 1, 130],
    [tex(String.raw`S = \dfrac{\tau}{\gamma c + 1} = \dfrac{3.36}{4\cdot 0.05 + 1} = \boxed{\class{g}{2.80}}\qquad c = \dfrac{\text{초안 forward 시간}}{\text{target forward 시간}}`), 2, 140]],
  z: 25, top: 92, lw: 1100, fig: fig2(1260, 380, ['j = 0 항', '모두 거절돼도 target이 token 1개를 냄'], ['상한', 'γ를 늘려도 τ는 1/(1 − α) = 5를 넘지 못함']), cues: [],
  foot: foot('Leviathan 2022의 식(1)과 정리 3.8. 위치마다 수락이 독립이고 α가 같다고 둔 근사. α = 0.8, c = 0.05는 예시 값.') });
{
  const tauF = (a, g) => (1 - Math.pow(a, g + 1)) / (1 - a), x0 = 70, w = 440, h = 300;
  const XA = (g) => x0 + g / 10 * w, YA = (v) => 30 + h - v / 10 * h, YS = (v) => 30 + h - v / 4 * h;
  let a = axes(x0, 30, w, h, [[0, '0'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10']], [[0, '0'], [2.5, '2.5'], [5, '5'], [7.5, '7.5'], [10, '10']], XA, YA, '초안 길이 γ', 'τ');
  [[.6, 'var(--mute)', 'α = 0.6'], [.8, NEW, 'α = 0.8'], [.9, BLUE, 'α = 0.9']].forEach((c) => { const pts = []; for (let g = 0; g <= 10; g++) pts.push([XA(g), YA(tauF(c[0], g))]); a += poly(pts, c[1], 4) + T(XA(10) + 10, YA(tauF(c[0], 10)) + 6, c[2], { a: 'start', z: 17, b: 800, c: c[1] === NEW ? 'g' : c[1] === BLUE ? 'blue' : 'mute' }); });
  a += dot(XA(4), YA(3.36), NEW, 8) + T(XA(4) + 10, YA(3.36) + 26, '3.36', { a: 'start', z: 17, b: 800, c: 'g' });
  let b = axes(x0, 30, w, h, [[1, '1'], [2, '2'], [4, '4'], [6, '6'], [8, '8'], [10, '10']], [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], XA, YS, '초안 길이 γ', '가속 S (α = 0.8)');
  [[.05, NEW, 'c = 0.05', 'g'], [.2, SUB, 'c = 0.2', 'amber']].forEach((c) => { const pts = []; let best = [0, 0]; for (let g = 1; g <= 10; g++) { const v = tauF(.8, g) / (g * c[0] + 1); pts.push([XA(g), YS(v)]); if (v > best[1]) best = [g, v]; }
    b += poly(pts, c[1], 4) + dot(XA(best[0]), YS(best[1]), c[1], 8) + T(XA(best[0]), YS(best[1]) - 16, c[2] + ': γ = ' + best[0] + ', ' + best[1].toFixed(2) + '배', { z: 17, b: 800, c: c[3] }); });
  slides.push({ part: 'p2', sub: 'Leviathan · Chen: 길이와 가속', short: 'τ 그림',
    title: 'τ는 1/(1 − α)에서 멈추고\n**수락률보다 초안 비용이** 가속을 정합니다', cues: [],
    foot: foot('곡선은 앞 장의 식으로 계산. ' + tex(String.raw`S(8) = 4.33/1.4 = 3.09`) + ' (c = 0.05), ' + tex(String.raw`S(4) = 3.36/1.8 = 1.87`) + ' (c = 0.2).'),
    body: cardS({ x: 120, y: 352, w: 1040, h: 588, d: .2, head: '수락률 α와 초안 비용 c가 정하는 τ와 가속' }, svs(10, 120, 600, 420, .82, a) + svs(510, 120, 600, 420, .82, b))
      + NC(1185, 352, 615, 588, [['e', '통제 비교(Leviathan: T5-XXL 11B, TPU-v4 1장, batch 1, EnDe, temperature 0): 초안 크기만 바꾸면 T5-small이 <b class="g">3.4배</b>(α 0.75)로 T5-large 1.7배(α 0.82)보다 빠름. Chen: Chinchilla 70B, TPU v4 16장, batch 1, K = 4에서 XSum 1.92~2.01배, HumanEval 2.46배, 품질 지표 같음'],
        ['l', '남는 연산이 없는 설정에서는 이득이 없고, 별도 draft 모델을 골라 학습 · 서빙해야 함. 초안이 chain 하나라 첫 거절에서 끝나 τ는 1/(1 − α)를 넘지 못함']]) });
}

/* ---------- PART 2 (이어서) token tree와 draft-free ---------- */
drv({ part: 'p2', sub: 'SpecInfer: 유도', short: 'SpecInfer 유도', steps: 2,
  title: '초안 chain 하나는 길수록 맞을 확률이 줄어\n**token tree를 mask 하나로** 함께 검증합니다',
  head: '후보 경로 여러 개를 target forward 한 번에 검증하려면?',
  rows: [[tex(String.raw`\text{chain: } M_{ij} = \mathbf{1}[\,j \le i\,]\qquad(\text{causal mask})`), 0, 100],
    [tex(String.raw`\text{tree: } M_{ij} = \mathbf{1}\big[\,\class{g}{j \in \mathrm{anc}(i) \cup \{i\}}\,\big],\qquad \text{위치 id} = \mathrm{depth}(i)`), 1, 110],
    [tex(String.raw`\text{자식 } c_k \text{를 } \min\!\Big(1, \dfrac{p(c_k)}{q(c_k)}\Big)\text{로 시험, 거절이면 } \class{g}{p \leftarrow \dfrac{(p-q)_+}{\sum (p-q)_+}}\ \text{후 다음 자식}`), 2, 150]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'draft 모델은 target보다 100~1000배 작아 sequence 하나가 맞을 확률이 길이에 따라 지수로 줄어듦. LLaMA-7B + LLaMA-68M에서 후보 1개의 stochastic 수락 52~57%'],
    ['i', '후보를 여러 개 보면 수락이 크게 오르고(top-5면 96~97%), tree 전체는 target 파라미터를 한 번 읽어 검증할 수 있음']],
  foot: foot(paper('SpecInfer: Accelerating Large Language Model Serving with Tree-based Speculative Inference and Verification', 2023, '2305.09781') + '. ' + tex(String.raw`\mathrm{anc}(i)`) + ': 노드 i의 조상. 원문 이름은 multi-step speculative sampling.') });
{
  /* 원리 장: chain 하나(폭 1) 대 token tree(폭 5). 칸 글자는 예시 token */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), rj = (x, y, w, h, t) => B(x, y, w, h, SUB, 'var(--soft)', 3) + T(x + w / 2, y + h / 2 + 6, t, { z: 17, b: 700, c: 'amber' });
  const chain = (y, ws, ks) => ws.map((t, i) => (i ? AR(24 + i * 118 - 18, y + 20, 24 + i * 118, y + 20, 'var(--mute)', 2) : '') + (ks[i] === 'r' ? rj(24 + i * 118, y, 100, 40, t) : kc(24 + i * 118, y, 100, 40, ks[i], ks[i] === 'x' ? '' : t))).join('');
  const B1 = lt(30, '초안 chain 하나 (깊이 5)') + chain(50, ['The', 'cat', 'sat', 'a', 'mat', ''], ['v', 'a', 'a', 'r', 'x', 'x']) + lt(124, '첫 거절에서 뒤 위치를 모두 버림', 'ink', 20)
    + lt(210, 'LLaMA-68M 후보 1개의 stochastic 수락 52~57%') + lt(240, '길이가 길수록 sequence가 맞을 확률이 지수로 줄어듦') + lt(330, '검증: target forward 1번, causal mask', 'ink', 21);
  const A1 = lt(30, 'token tree (경로 5개)') + kc(24, 140, 100, 40, 'v', 'The')
    + [['cat', 'sat', 'on', 'a'], ['cat', 'sat', 'in'], ['cat', 'ran'], ['dog', 'sat'], ['dog', 'ran']].map((r, j) => { const y = 50 + j * 46;
      return AR(124, 160, 160, y + 20, 'var(--mute)', 1.5) + r.map((t, i) => kc(160 + i * 118, y, 100, 40, j === 0 ? 'a' : 'v', t, 16)).join(''); }).join('')
    + lt(300, '후보 여러 개 중 하나만 맞아도 이어감 (top-5 수락 96~97%)') + lt(340, '검증: target forward 1번, tree mask', 'ink', 21);
  principle({ part: 'p2', sub: 'SpecInfer: chain과 tree', short: 'SpecInfer 원리',
    title: '초안 chain은 첫 거절에서 끝나고 tree는\n**경로 여러 개를 forward 한 번에** 검증합니다', metric: 'step당 검증 token (greedy)',
    B: { h: '폭 1: 초안 chain 하나', fig: B1, v: 2.95, t: '2.95' }, A: { h: 'SpecInfer: 폭 5 token tree', fig: A1, v: 3.43, t: '3.43' },
    keep: 'target LLaMA-7B · 초안 LLaMA-68M · 깊이 8 · Alpaca가 같고, tree 폭만 1에서 5로 바꿨습니다',
    foot: foot('그림 token은 예시. 52~57%와 96~97%는 원문의 후보 1개 · top-5 수락률(LLaMA-7B + LLaMA-68M). 막대는 원문 §6.4 Table 2의 greedy 값(stochastic은 1.79 → 2.38)이고 0에서 시작.') });
}
{
  const ND = [['cat', 1, 0, null], ['dog', 1, 1, null], ['sat', 2, 0, 0], ['ran', 2, 1, 0], ['sat', 2, 2, 1]];
  const P = (k) => ({ x: 150 + ND[k][1] * 170, y: [40, 170, 300][ND[k][2]] - (ND[k][1] === 1 ? -40 : 0) });
  let tr = B(0, 160, 110, 54, 'var(--soft2)', 'var(--soft)', 8) + T(55, 194, 'The', { z: 19, b: 800 }) + T(55, 240, 'prefix', { z: 15, b: 600, c: 'mute' });
  ND.forEach((n, k) => { const p = P(k), par = n[3] == null ? { x: 0, y: 160 } : P(n[3]), px = n[3] == null ? 110 : par.x + 110, py = n[3] == null ? 187 : par.y + 27;
    tr += L(px, py, p.x, p.y + 27, 'stroke:var(--mute);stroke-width:2.5') + tk(p.x, p.y, 110, 54, n[0], 'd') + T(p.x + 55, p.y - 10, '노드 ' + (k + 1), { z: 15, b: 800, c: 'mute' }); });
  const path = Gs(2, tk(P(0).x, P(0).y, 110, 54, 'cat', 'a') + tk(P(2).x, P(2).y, 110, 54, 'sat', 'a') + tk(P(2).x + 170, P(2).y, 110, 54, 'on', 'n') + L(P(2).x + 110, P(2).y + 27, P(2).x + 170, P(2).y + 27, 'stroke:' + BLUE + ';stroke-width:2.5;stroke-dasharray:6 4'));
  const anc = [[0], [1], [0, 2], [0, 3], [1, 4]];
  const mk = grid({ nr: 5, nc: 5, cw: 62, ch: 56, cl: ['1', '2', '3', '4', '5'], rl: ['1 cat', '2 dog', '3 sat', '4 ran', '5 sat'], f: (i, j) => anc[i].indexOf(j) >= 0 ? { c: NEW, o: .7, t: '1', tc: 'bg' } : {} });
  const ns = NS([['e', '통제 비교(LLaMA-7B + LLaMA-68M, 깊이 8, Alpaca): tree 폭만 1 → 5로 바꾸면 step당 검증 token이 greedy 2.95 → <b class="g">3.43</b>, stochastic 1.79 → <b class="g">2.38</b>. 같은 tree에서 multi-step sampling은 naive sampling보다 1.27~1.28배'],
    ['l', 'tree 확장 모양이 정적 설정이고, batch가 커지면 이득이 줄어 batch 4 이상에서는 넓은 tree가 검증을 비싸게 함']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'SpecInfer: 그림', short: 'SpecInfer 그림', steps: 2,
    title: 'tree로 경로 여러 개를 한 번에 검증하면\n**폭 1 → 5에서 step당 token이** 늘어납니다', cues: [],
    foot: foot('위는 예시 tree. 같은 노드 5개를 chain으로 두면 경로 1개(깊이 5)입니다.'),
    body: cardS({ x: 120, y: 352, w: 900, h: ch, d: .2, head: '초안 token tree와 검증 결과' }, svs(80, 84, 800, 360, ch > 400 ? .9 : .78, tr + path))
      + Hs(1, cardS({ x: 1045, y: 352, w: 755, h: ch, d: .1, cls: 'gl', head: 'tree attention mask: 행 = 노드, 열 = 볼 수 있는 노드' }, svs(250, 110, 340, 320, .78, mk) + inner(40, ch - 60, 680, 19, '노드 4(ran)는 1(cat)과 자기만 보고 dog 가지는 못 봄', 'b5')))
      + ns.html });
}
drv({ part: 'p2', sub: 'Prompt Lookup: 유도', short: 'PLD 유도', steps: 2,
  title: '초안을 얻으려 draft 모델을 따로 두는 대신\n**prompt의 n-gram 뒤 조각을** 복사합니다',
  head: '초안 모델 없이 초안을 얻으려면?',
  rows: [[tex(String.raw`s = x_{t-n+1:t}\qquad(\text{마지막 } n\text{-gram},\ n = 3 \to 1\text{ 순서로 시도})`), 0, 100],
    [tex(String.raw`\text{찾기: } i \ \text{ s.t. }\ x_{i:i+n-1} = s,\quad i + n - 1 < t - n + 1`), 1, 100],
    [tex(String.raw`\text{초안} = \class{g}{x_{i+n\,:\,i+n+K-1}},\ \ K = 10\qquad \underbrace{\text{검증은 앞 장과 같음}}_{\text{초안 비용 } c \approx 0}`), 2, 150]],
  z: 24, top: 92, lw: 1100, cues: [],
  nar: [['p', '초안을 얻으려면 별도 draft 모델을 두어야 함(Leviathan · Chen이 남긴 부담)'],
    ['i', '요약 · 문서 QA · 코드 편집처럼 입력에 근거한 작업은 입력과 출력의 n-gram이 많이 겹쳐, prompt 문자열 검색만으로 초안이 나옴']],
  foot: foot('Prompt Lookup Decoding, 2023, ' + ref('GitHub apoorvumang/prompt-lookup-decoding', 'https://github.com/apoorvumang/prompt-lookup-decoding') + '. i: prompt와 지금까지 출력 안의 위치.') });
{
  const PT = ['def', 'area', '(', 'r', ')', ':', 'return', '3.14', '*', 'r'], OUT = ['def', 'circle_area', '(', 'r', ')'], W = 104, X = (i) => i * (W + 8);
  let s = T(0, -14, 'prompt: 이 함수 이름을 circle_area로 바꿔 줘', { a: 'start', z: 18, b: 700, c: 'mute' });
  PT.forEach((t, i) => { s += tk(X(i), 0, W, 50, t, i >= 2 && i <= 4 ? 'g' : 'd', 18); });
  s += T(0, 132, '지금까지 출력', { a: 'start', z: 18, b: 700, c: 'mute' });
  OUT.forEach((t, i) => { s += tk(X(i) + (i > 1 ? 70 : 0), 150, i === 1 ? W + 70 : W, 50, t, i >= 2 ? 'g' : 'd', 18); });
  s += T(X(3) + 70 + W / 2, 228, '마지막 3-gram', { z: 16, b: 800, c: 'g' });
  const cp = Gs(1, ['…', ':', 'return', '3.14', '*', 'r'].slice(1).map((t, i) => tk(X(5 + i) + 70, 150, W, 50, t, 'n', 18)).join('') + AR(X(5) + W / 2, 54, X(5) + 70 + W / 2, 146, BLUE, 3)
    + T(X(7) + 70, 228, '복사한 초안 → target이 검증', { z: 16, b: 800, c: 'blue' }));
  slides.push({ part: 'p2', sub: 'Prompt Lookup: 그림', short: 'PLD 그림', steps: 1,
    title: '출력이 입력을 다시 쓰는 작업에서\n**초안 모델 없이 평균 2.4배**가 나옵니다', cues: [],
    foot: foot('왼쪽은 예시 코드 편집.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'prompt 안의 같은 3-gram 뒤를 초안으로' }, svs(40, 190, 1190, 240, .9, s + cp))
      + NC(1325, 352, 475, 588, [['e', '<b class="g">통제 비교 없음</b>(greedy decoding 대비만). A100 40GB 1장, Mistral-7B-Instruct, greedy, n-gram 3 · 길이 10에서 요약 · 문서 QA 평균 2.4배'],
        ['l', 'sampling은 시험하지 않았고 n-gram 3 · 길이 10은 거의 튜닝하지 않았으며, 자유 생성처럼 입력과 겹치지 않는 출력에서는 이득이 작음']]) });
}

/* ---------- PART 3 본 모델 안의 head ---------- */
mapSlide(MAPCFG, 'p3', 3, 'MTP 갈래는 초안을 **본 모델 hidden 위 head**에 맡기고\n그 head를 사전학습부터 학습합니다', 'MTP 지도');
drv({ part: 'p3', sub: 'Medusa: 유도', short: 'Medusa 유도', steps: 2,
  title: '별도 draft 모델을 유지하는 부담을 없애려\n**본 모델 hidden 위에 head만** 덧붙입니다',
  head: '본 모델 hidden 하나에서 미래 token 여러 개를 내려면?',
  rows: [[tex(String.raw`\text{본 모델: } p_t = \mathrm{softmax}(W h_t) \to x_{t+1}`), 0, 100],
    [tex(String.raw`\text{head } k\text{: } p^{(k)}_t = \mathrm{softmax}\big(\class{g}{W^{(k)}_2\,(\mathrm{SiLU}(W^{(k)}_1 h_t) + h_t)}\big) \to x_{t+k+1}`), 1, 120],
    [tex(String.raw`\text{typical acceptance: } p(x) > \class{g}{\min\!\big(\epsilon,\ \delta\, e^{-H(p)}\big)}\ \Rightarrow\ \text{수락}`), 2, 120]],
  z: 23, top: 92, lw: 1100, cues: [],
  nar: [['p', '별도 초안 모델을 구하고 target과 함께 유지 · 서빙하는 일이 번거로움(Leviathan · Chen이 남긴 부담)'],
    ['i', '본 모델 마지막 hidden 위에 가벼운 head만 붙여도 여러 미래 token을 예측할 수 있어 <b class="g">별도 모델이 필요 없음</b>']],
  foot: foot(paper('Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads', 2024, '2401.10774') + '. ε · δ: hyperparameter, H(p): target 분포의 엔트로피.') });
{
  let st = mbox(0, 120, 170, 100, '본 모델', '', '고정(Medusa-1)') + AR(174, 170, 230, 170, 'var(--mute)', 2.5) + T(202, 158, 'h', { z: 18, b: 800 });
  const HD = [['LM head', 't+1', ['sat']], ['head 1', 't+2', ['on', 'in']], ['head 2', 't+3', ['the', 'a', 'my']]];
  HD.forEach((h, i) => { const y = 40 + i * 110; st += AR(230, 170, 250, y + 30, 'var(--mute)', 2) + mbox(254, y, 130, 60, h[0], i ? 'g' : '') + T(400, y + 22, h[1], { a: 'start', z: 16, b: 700, c: 'mute' }) + T(400, y + 48, 'top-' + h[2].length + ': ' + h[2].join(' · '), { a: 'start', z: 17, b: 800, c: i ? 'g' : 'ink' }); });
  let tr = tk(0, 150, 80, 44, 'sat', 'd', 17); [['on', 60], ['in', 250]].forEach((a, i) => { tr += L(80, 172, 130, a[1] + 22, 'stroke:var(--mute);stroke-width:2') + tk(130, a[1], 80, 44, a[0], 'g', 17);
    ['the', 'a', 'my'].forEach((b, j) => { const y = a[1] - 50 + j * 50; tr += L(210, a[1] + 22, 260, y + 20, 'stroke:var(--mute);stroke-width:2') + tk(260, y, 80, 40, b, 'g', 16); }); });
  tr += T(170, 350, '1 × 2 × 3 = 경로 6개', { z: 18, b: 800, c: 'g' });
  slides.push({ part: 'p3', sub: 'Medusa: 그림', short: 'Medusa 그림',
    title: 'head별 top-k를 곱한 tree를 검증하고\n**backbone까지 학습하면 2.18 → 2.83배**입니다', cues: [],
    foot: foot('왼쪽은 예시 후보. 원문은 head 4~5개의 top-k 곱 중 정확도가 높은 조합만 남긴 고정 tree를 씁니다.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'head 3개의 top-k가 만드는 후보 tree' }, sv(40, 110, 620, 400, st) + sv(720, 110, 400, 380, tr))
      + NC(1325, 352, 475, 588, [['e', '통제 비교(Vicuna-7B): backbone 고정(Medusa-1) 2.18배, 함께 학습(Medusa-2) <b class="g">2.83배</b>. 절제 결과로 tree 64노드가 256노드보다 낫고 typical acceptance가 rejection보다 나음'],
        ['l', 'head끼리 독립이라 앞 token 결과를 모르고 뒤 head 정확도가 급감함. typical acceptance는 출력 분포를 p와 같게 지키지 않음']]) });
}
/* MTP 두 편은 한 장씩: 첫 장이 곧 마지막 장이라 네 박자를 한 화면에 둔다 */
{
  const cx = (i) => 420 + (i - 1) * 140, base = mbox(0, 40, 150, 90, '본 모델') + AR(154, 85, cx(1) - 46, 85, 'var(--mute)', 2.5) + T(cx(1), 152, 'LM head', { z: 15, b: 600, c: 'mute' });
  const heads = (lab) => [2, 3, 4].map((i) => T(cx(i), 152, lab, { z: 15, b: 700, c: 'g' })).join('');
  const glo = mbox(0, 40, 150, 90, '공유 trunk', 'g') + AR(154, 85, cx(1) - 46, 85, 'var(--mute)', 2.5) + pos(cx, 61, 4, (i) => i > 1) + heads('head') + T(cx(1), 152, 'head 1', { z: 15, b: 600, c: 'mute' })
;
  const dsv = base + pos(cx, 61, 4, (i) => i > 1) + dep(cx, 85, 4, NEW) + heads('MTP 모듈') + T(cx(2.5), 40, 'hidden + 앞 token embedding', { z: 15, b: 700, c: 'g' });
  const n1 = N4([['p', '속도가 아니라 <b class="g">학습 목표</b>에서 온 문제: next-token 학습은 뒤 여러 token을 정하는 갈림길(choice point)에 압력을 덜 줌'],
    ['i', '공유 trunk가 미래 n개를 함께 예측하도록 사전학습하면 표현이 먼 미래를 담고, 그 head를 그대로 self-speculative 초안으로 씀'],
    ['e', '품질 통제 비교: 같은 계산 예산의 13B code 모델 MBPP pass@1이 n = 4에서 30.5, n = 1에서 26.0. 속도는 다른 drafter와의 통제 비교 없음(7B, greedy, head 4개로 2.74~3.05배)'],
    ['l', '최적 n을 정하는 원칙이 없고 자연어 벤치마크 이득이 약하며, 병렬 head가 늘 이기지는 않음(APPS에서는 순차 head가 앞섬)']]);
  slides.push({ part: 'p3', sub: 'Gloeckle MTP', short: 'Gloeckle MTP',
    title: 'next-token 학습이 먼 미래를 덜 배워\n**미래 n개를 함께 예측하게** 사전학습합니다', cues: [],
    foot: foot(paper('Better & Faster Large Language Models via Multi-token Prediction', 2024, '2404.19737') + '. ' + tex(String.raw`f_s`) + ': 공유 trunk, ' + tex(String.raw`z_t`) + ': trunk 출력. 초록은 Medusa에 없던 부분.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: n1.top - 372, d: .2, head: '공유 trunk 위 head n개를 사전학습 손실로' }, at(40, 84, tx(tex(String.raw`\mathcal{L}_n = -\sum_t \sum_{i=1}^{n} \log P_\theta(x_{t+i} \mid z_t),\quad z_t = f_s(x_{\le t})\qquad \text{사전학습부터 함께, 추론 땐 head를 초안으로}`), 24)) + svs(300, 150, 1000, 170, Math.min(1, (n1.top - 372 - 170) / 170), glo))
      + n1.html });
  const n2 = N4([['p', '이것도 <b class="g">학습 쪽 동기</b>: next-token 학습은 표현이 먼 미래를 준비하도록 압박이 약해 학습 신호를 조밀하게 하려 함. 앞 갈래의 독립 head는 서로의 출력을 모름'],
    ['i', '독립 head 대신 앞 깊이 hidden과 <b class="g">실제 다음 token embedding</b>을 받는 순차 모듈로 causal chain을 보존'],
    ['e', '품질 통제 비교: 같은 구조 · 데이터에서 MTP 유무만 바꾸면 Large MoE의 HumanEval이 44.5 → 53.7(추론 때는 MTP 모듈을 떼고 평가)'],
    ['l', '순차 모듈이라 여러 token을 내려면 단계마다 순차 실행이 필요해, 블록이 길수록 지연이 선형으로 늘어남(DMTP가 지적)']]);
  slides.push({ part: 'p3', sub: 'DeepSeek-V3 MTP', short: 'DeepSeek-V3 MTP',
    title: '독립 head는 서로의 token을 몰라\n**앞 token을 받는 순차 모듈로** 바꿉니다', cues: [],
    foot: foot(paper('DeepSeek-V3 Technical Report §2.2', 2024, '2412.19437') + '. ' + tex(String.raw`M_k`) + ': 투영 행렬, ' + tex(String.raw`\mathrm{TRM}_k`) + ': Transformer block. 초록은 독립 head에 없던 부분.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: n2.top - 372, d: .2, head: 'MTP 모듈 k는 앞 깊이 hidden과 다음 token을 받음' }, at(40, 84, tx(tex(String.raw`h'^{k}_i = M_k\big[\mathrm{RMSNorm}(\class{g}{h^{k-1}_i});\ \mathrm{RMSNorm}(\class{g}{\mathrm{Emb}(t_{i+k})})\big],\ \ h^k = \mathrm{TRM}_k(h'^k)`), 24)) + svs(300, 150, 1000, 170, Math.min(1, (n2.top - 372 - 170) / 170), dsv))
      + n2.html });
}

/* ---------- PART 4 feature drafter ---------- */
mapSlide(MAPCFG, 'p4', 4, 'EAGLE 갈래는 head를 **target feature를 잇는 drafter**로\n바꾸고 tree를 문맥마다 키웁니다', 'EAGLE 지도');
drv({ part: 'p4', sub: 'EAGLE: 유도', short: 'EAGLE 유도', steps: 2,
  title: 'Medusa head의 초안 정확도가 0.6에 그쳐\n**feature를 순차로 잇는 drafter로** 바꿉니다',
  head: '독립 head보다 잘 맞는 초안을 싸게 만들려면?',
  rows: [[tex(String.raw`\text{Medusa: } p_{t+k} = \mathrm{Head}_k(h_t)\qquad(\text{위치마다 독립})`), 0, 100],
    [tex(String.raw`\text{EAGLE: } f_{t+1} = D_\phi\big(\mathrm{FC}[\,\class{g}{f_t};\ e(x_{t+1})\,]\big),\quad p_{t+2} = \mathrm{LMHead}(f_{t+1})`), 1, 120],
    [tex(String.raw`\text{입력 } e(\class{g}{x_{t+1}})\text{: 한 step 앞에서 실제로 뽑힌 token}\ \Rightarrow\ \text{feature 갈림길을 정함}`), 2, 120]],
  z: 23, top: 92, lw: 1100, cues: [],
  nar: [['p', '7B 같은 작은 target에는 맞는 소형 draft 모델이 없고, Medusa(약 0.6) · Lookahead(0.6 미만)의 초안 정확도가 낮음'],
    ['i', 'token보다 target 마지막 층 <b class="g">feature</b>가 규칙적이라 예측하기 쉽고, 한 step 앞 sampled token을 함께 넣으면 sampling 불확실성이 사라짐']],
  foot: foot(paper('EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty', 2024, '2401.15077') + '. ' + tex(String.raw`f_t`) + ': target LM head 바로 앞의 feature, ' + tex(String.raw`D_\phi`) + ': 1층 decoder.') });
{
  /* 원리 장: drafter 입력만 다른 원문 통제 비교(token 대 feature + 한 step 앞 token) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const dr = (lab) => B(250, 150, 320, 60, 'var(--soft2)', 'var(--soft)', 8) + T(410, 188, lab, { z: 20, b: 800 }) + AR(570, 180, 640, 180, 'var(--mute)', 2.5) + kc(644, 160, 130, 40, 'v', 'p(t+2)');
  const B2 = lt(30, 'drafter 입력 = 앞 token의 embedding') + ['sat', 'on'].map((t, i) => kc(150 + i * 300, 56, 220, 40, 'v', 'e(' + t + ')') + AR(260 + i * 300, 96, 300 + i * 40, 148, 'var(--mute)', 2)).join('') + dr('drafter (FC + 1층)')
    + lt(270, 'token 수준에서 다음 token을 바로 예측', 'ink', 20) + lt(302, '원문의 관찰: token 열은 feature보다 불규칙함');
  const A2 = lt(30, 'drafter 입력 = [feature f; 한 step 앞 token]') + kc(150, 56, 220, 40, 'a', 'f<tspan baseline-shift="sub" font-size="70%">t</tspan>') + kc(450, 56, 220, 40, 'a', 'e(x<tspan baseline-shift="sub" font-size="70%">t+1</tspan>)') + AR(260, 96, 300, 148, NEW, 2) + AR(560, 96, 340, 148, NEW, 2) + dr('drafter (FC + 1층)')
    + lt(270, 'target LM head 앞 feature를 이어 받음', 'g', 20) + lt(302, '실제로 뽑힌 token이 feature의 갈림길을 정함');
  principle({ part: 'p4', sub: 'EAGLE: drafter 입력', short: 'EAGLE 원리',
    title: 'drafter가 token만 받으면 다음 feature의 갈림길을 몰라\n**feature와 한 step 앞 token을 함께** 받습니다', metric: '가속 (Vicuna 7B, MT-bench)',
    B: { h: '원문 baseline: token 입력 drafter', fig: B2, v: 1.5, t: '1.5배' }, A: { h: 'EAGLE: feature + 한 step 앞 token', fig: A2, v: 2.8, t: '2.8배' },
    keep: 'target Vicuna 7B · MT-bench · temperature 0과 drafter 구조가 같고, drafter 입력만 바꿨습니다',
    foot: foot('그림은 개념도. 중간 단계(feature만 입력)는 1.9배. 막대는 원문 §1 Figure 4의 통제 비교이고 0에서 시작.') });
}
{
  const cx = (i) => 420 + (i - 1) * 140;
  const med = mbox(0, 40, 150, 90, '본 모델') + AR(154, 85, cx(1) - 46, 85, 'var(--mute)', 2.5) + pos(cx, 61, 4) + [2, 3, 4].map((i) => T(cx(i), 152, 'head', { z: 15, b: 600, c: 'mute' })).join('');
  const eag = mbox(0, 40, 150, 90, '본 모델') + mbox(180, 40, 150, 90, 'drafter', 'g', 'FC + 1층') + AR(154, 85, 176, 85, 'var(--mute)', 2.5) + T(165, 30, 'f', { z: 16, b: 800 }) + AR(334, 85, cx(1) - 46, 85, 'var(--mute)', 2.5)
    + pos(cx, 61, 4) + dep(cx, 85, 4, NEW) + T(cx(2.5), 152, 'feature를 이어 받아 한 칸씩', { z: 15, b: 700, c: 'g' });
  const ns = NS([['e', '통제 비교(Vicuna 7B, MT-bench, temperature 0, drafter 입력만 바꿈): token 입력 1.5배 → feature 1.9배 → feature + 한 step 앞 token <b class="g">2.8배</b>. 같은 조건에서 tree는 chain보다 τ 3.20 → 3.94'],
    ['l', 'draft tree 모양이 위치만으로 정해진 정적 구조이고, MoE(Mixtral)에서는 가속이 1.5배로 떨어짐']], [1000, 680]);
  slides.push({ part: 'p4', sub: 'EAGLE: 그림', short: 'EAGLE 그림',
    title: 'feature 입력과 한 step 앞 token이\n**가속을 1.5배에서 2.8배로** 올립니다', cues: [],
    foot: foot('초록은 위 줄(Medusa)에 없던 부분.'),
    body: mrow(352, 176, 'Medusa', '위치마다 독립 head', med, '본 모델 1번<br>+ head 3개(병렬)', .2)
      + mrow(540, 176, 'EAGLE', 'feature 수준 autoregressive drafter', eag, '본 모델 1번<br>+ drafter 4번(순차)', .4, 'gl')
      + ns.html });
}
drv({ part: 'p4', sub: 'EAGLE-2: 유도', short: 'EAGLE-2 유도', steps: 2,
  title: '고정 tree는 문맥과 무관하게 모양이 정해져\n**신뢰도 곱으로 tree를 키우게** 바꿉니다',
  head: '어느 노드를 검증에 넣을지 문맥마다 고르려면?',
  rows: [[tex(String.raw`\text{EAGLE: tree 모양} = \text{깊이별로 고정}\qquad(\text{수락률이 위치에만 달렸다고 가정})`), 0, 100],
    [tex(String.raw`V(u) = \prod_{j \in \text{path}(u)} c_j\ \approx\ \class{g}{\Pr[u \text{ 수락}]}`), 1, 130],
    [tex(String.raw`\text{expand: } V \text{ 상위 } k \text{ 노드만 키움},\quad \text{rerank: } \class{g}{V \text{ 상위 } m \text{ 노드만 검증}}`), 2, 110]],
  z: 23, top: 92, lw: 1100, cues: [],
  nar: [['p', '정적 tree(Sequoia · EAGLE · Medusa)는 수락률이 위치에만 달렸다고 가정하지만, 같은 위치에서도 문맥에 따라 수락률 분산이 큼(Vicuna 7B, Alpaca)'],
    ['i', 'drafter 신뢰도가 수락률을 잘 근사함: 신뢰도 0.05 미만이면 수락 약 0.04, 0.95 초과면 약 0.98']],
  foot: foot(paper('EAGLE-2: Faster Inference of Language Models with Dynamic Draft Trees', 2024, '2406.16858') + '. ' + tex(String.raw`c_j`) + ': drafter가 낸 token 확률(신뢰도), V: 경로의 신뢰도 곱.') });
{
  const ND = [['is', 0, .7, null], ['was', 1, .2, null], ['a', 2, .42, 0], ['the', 3, .21, 0], ['not', 4, .1, 1], ['good', 5, .336, 2]];
  const PS = [[150, 40], [150, 250], [330, 0], [330, 110], [330, 250], [510, 0]];
  const tree = (sel, c) => { let s = tk(0, 145, 90, 44, 'It', 'd', 17); ND.forEach((n, k) => { const p = PS[k], par = n[3] == null ? [0, 145] : PS[n[3]], on = sel.indexOf(k) >= 0;
    s += L(par[0] + (n[3] == null ? 90 : 120), par[1] + (n[3] == null ? 22 : 24), p[0], p[1] + 24, 'stroke:var(--mute);stroke-width:2') + B(p[0], p[1], 120, 48, on ? c : 'var(--soft2)', on ? (c === NEW ? 'var(--gs)' : 'var(--soft)') : 'none', 8, !on)
      + T(p[0] + 60, p[1] + 21, n[0], { z: 17, b: 800, c: on ? (c === NEW ? 'g' : 'ink') : 'mute' }) + T(p[0] + 60, p[1] + 41, 'V ' + n[2], { z: 14, b: 700, c: on ? (c === NEW ? 'g' : 'ink') : 'mute' }); }); return s; };
  const ns = NS([['e', '통제 비교(Vicuna 7B, temperature 0, MT-bench): value와 rerank를 모두 빼면 2.81배 · τ 3.92, EAGLE-2는 <b class="g">3.62배 · τ 4.98</b>. draft 모델이 같으므로 EAGLE 대비 Vicuna 13B 2.95 → 4.04배는 tree만의 효과'],
    ['l', 'QA · 요약에서 τ가 낮고, draft 모델을 SFT 데이터로만 학습해 데이터를 늘릴 여지가 남음']], [1060, 620]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'EAGLE-2: 그림', short: 'EAGLE-2 그림',
    title: '같은 노드 4개를 V 상위로 고르면\n**기대 수락 수가 1.42에서 1.67로** 늘어납니다', cues: [],
    foot: foot('위는 예시 신뢰도. 기대 수락 수 ≈ 고른 노드의 V 합: ' + tex(String.raw`0.7 + 0.2 + 0.42 + 0.1 = 1.42`) + ', ' + tex(String.raw`0.7 + 0.42 + 0.336 + 0.21 = 1.67`) + '.'),
    body: cardS({ x: 120, y: 352, w: 828, h: ch, d: .2, head: '고정 tree: 깊이마다 정해진 모양' }, svs(70, 84, 700, 320, Math.min(.95, (ch - 150) / 320), tree([0, 1, 2, 4], 'var(--ink)')) + inner(40, ch - 52, 740, 19, 'V 0.1인 not도 검증에 들어감', 'b5 m'))
      + cardS({ x: 972, y: 352, w: 828, h: ch, d: .4, cls: 'gl', head: '동적 tree: V 상위 노드 4개' }, svs(70, 84, 700, 320, Math.min(.95, (ch - 150) / 320), tree([0, 2, 3, 5], NEW)) + inner(40, ch - 52, 740, 19, 'is 가지를 깊게 키우고 <b class="g">V 낮은 was 가지를 버림</b>', 'b5'))
      + ns.html });
}
drv({ part: 'p4', sub: 'EAGLE-3: 유도', short: 'EAGLE-3 유도', steps: 2,
  title: 'EAGLE은 데이터를 늘려도 수락이 정체해\n**feature 손실을 버리고 token만** 맞힙니다',
  head: '데이터를 늘린 만큼 drafter가 좋아지게 하려면?',
  rows: [[tex(String.raw`\text{EAGLE 손실} = \ell_{\text{feature}}(\hat f_{t+1}, f_{t+1}) + \ell_{\text{token}}(\hat p_{t+2}, x_{t+2})`), 0, 110],
    [tex(String.raw`\text{EAGLE-3 손실} = \ell_{\text{token}}\ \text{만},\qquad g_t = \mathrm{FC}[\,\class{g}{l_t;\ m_t;\ h_t}\,] \to \text{token 직접 예측}`), 1, 120],
    [tex(String.raw`\text{training-time test: 위치 } t+2 \text{의 입력} = \class{g}{\text{drafter 자신의 출력 } \hat g_{t+1}}\quad(\text{추론과 같게})`), 2, 120]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'EAGLE은 학습 데이터를 늘려도 수락률이 거의 오르지 않고, feature 예측 손실이 draft 표현력을 묶음'],
    ['i', 'feature 손실을 버리고 학습 중에도 자기 출력으로 전진하면(training-time test) <b class="g">데이터를 늘릴수록 수락률이 계속 오름</b>']],
  foot: foot(paper('EAGLE-3: Scaling up Inference Acceleration of Large Language Models via Training-Time Test', 2025, '2503.01840') + '. l · m · h: target 아래 · 가운데 · 위층 feature, ℓ: 손실 항.') });
{
  const fu = ['low', 'mid', 'high'].map((n, i) => mbox(0, 20 + i * 90, 150, 70, n + ' 층', i < 2 ? 'g' : '') + AR(154, 55 + i * 90, 210, 145, i < 2 ? NEW : 'var(--mute)', 2.5)).join('')
    + mbox(214, 110, 120, 70, 'FC', 'g') + AR(338, 145, 380, 145, 'var(--mute)', 2.5) + mbox(384, 110, 150, 70, 'drafter', '', '1층') + AR(538, 145, 580, 145, 'var(--mute)', 2.5) + tk(584, 121, 90, 48, 'token', 'g', 17);
  const col = (x, lab, inp, k) => tk(x, 0, 150, 48, inp, k, 16) + AR(x + 75, 52, x + 75, 96, 'var(--mute)', 2.5) + mbox(x, 100, 150, 60, 'drafter') + AR(x + 75, 164, x + 75, 206, 'var(--mute)', 2.5) + tk(x, 210, 150, 48, lab, 'd', 17);
  const ttt = col(0, 't+1', 'target feature', 'd') + col(190, 't+2', '자기 출력', 'g') + col(380, 't+3', '자기 출력', 'g') + AR(150, 234, 186, 24, NEW, 2.5) + AR(340, 234, 376, 24, NEW, 2.5);
  const ns = NS([['e', 'ablation(LLaMA-3.1-8B, MT-bench): EAGLE-2 3.16배 · τ 4.05 → feature 손실 제거 3.82배 · τ 5.37 → 다층 융합 <b class="g">4.40배 · τ 6.13</b>. 원문은 행마다 학습 데이터 양 · tree 깊이를 밝히지 않음(EAGLE-3 전체는 EAGLE보다 데이터 약 8배)'],
    ['l', 'batch가 커지면 남는 연산이 줄어 효과가 감소하고(SGLang batch 64에서 1.38배), 초안은 여전히 token마다 순차 forward']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'EAGLE-3: 그림', short: 'EAGLE-3 그림',
    title: 'feature 손실 제거와 세 층 융합이\n**τ를 4.05에서 6.13으로** 올립니다', cues: [],
    foot: foot('초록은 EAGLE에 없던 부분.'),
    body: cardS({ x: 120, y: 352, w: 840, h: ch, d: .2, head: '다층 feature 융합' }, svs(70, 90, 700, 300, Math.min(1, (ch - 110) / 300), fu))
      + cardS({ x: 985, y: 352, w: 815, h: ch, d: .4, cls: 'gl', head: 'training-time test: 학습 중 펼치기' }, svs(150, 90, 600, 280, Math.min(1, (ch - 110) / 280), ttt))
      + ns.html });
}
{
  const tl = gantt({ lanes: ['EAGLE-3', 'P-EAGLE'], T: 18, u: 62, rh: 52, lw: 120, segs: [[0, 0, 1, 'd1', 'var(--mute)'], [0, 1, 1, 'd2', 'var(--mute)'], [0, 2, 1, 'd3', 'var(--mute)'], [0, 3, 1, 'd4', 'var(--mute)'], [0, 4, 1, 'd5', 'var(--mute)'], [0, 5, 8, 'verify', 'var(--ink)'],
    [1, 0, 1.6, 'd1~5', NEW], [1, 1.6, 8, 'verify', 'var(--ink)']] });
  const cx = (i) => 70 + (i - 1) * 118, inp = ['g + e(x)', 'h shared', 'h shared', 'h shared', 'h shared'];
  let io = ''; inp.forEach((t, i) => { io += tk(cx(i + 1) - 54, 0, 108, 46, t, i ? 'g' : 'd', 15) + AR(cx(i + 1), 50, cx(i + 1), 86, 'var(--mute)', 2) + tk(cx(i + 1) - 42, 90, 84, 46, 't+' + (i + 1), 'd', 17); });
  const n4 = N4([['p', 'EAGLE 계열은 token K개에 순차 forward K번이 필요해 drafting 오버헤드가 크고, 기존 병렬 drafter(PARD · ParallelSpec)는 긴 문맥 학습에서 메모리가 부족함'],
    ['i', '앞 위치 hidden 대신 학습 가능한 <b class="g">공유 hidden</b>을 넣어도 attention이 위치 정보를 담아 K개를 한 forward에 내고, 잃은 용량은 층을 늘려 보상'],
    ['e', '통제 비교: GPT-OSS 20B · 4층 · K = 5에서 acceptance length 공유 hidden 3.16 대 NTP hidden 2.81, LLaMA 3.1 8B에서 1층 2.69 → 4층 3.92. vLLM · H200 1장에서 AR EAGLE-3 대비 20B 1.27~1.36배(K = 7, 동시성 2)'],
    ['l', '큰 모델 · 높은 동시성에서는 검증 지연이 지배해 이득이 줄고, K = 3에서는 4층 forward 1번이 1층 3번보다 느림: Qwen3-Coder 30B HumanEval 0.94배 · 0.92배(동시성 2 · 4, Table 10. 본문은 0.98배 · 0.92배로 적음)']]);
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'P-EAGLE', short: 'P-EAGLE',
    title: 'EAGLE-3 초안은 token마다 순차 forward라\n**공유 hidden으로 K개를 한 번에** 냅니다', cues: [],
    foot: foot(paper('P-EAGLE', 2026, '2602.01469') + '. 타임라인은 개념도(K = 5), 길이는 실제 비율이 아님. 초록은 EAGLE-3에 없던 부분.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: '입력 칸과 draft 시간' }, svs(40, 90, 610, 140, .85, io) + svs(620, 96, 1140, 120, .9, tl))
      + n4.html });
}

/* ---------- PART 5 병렬 block drafter (원문 관계 순서: DFlash → DSpark → DFlash 2 → DSpine) ---------- */
mapSlide(MAPCFG, 'p5', 5, '병렬 갈래는 **블록을 한 번에 채우는 drafter**를 두고\n뒤 위치 수락을 되살립니다', '병렬 지도');
drv({ part: 'p5', sub: 'DFlash: 유도', short: 'DFlash 유도', steps: 2,
  title: 'EAGLE-3 초안은 순차라 drafter가 1층에 묶여\n**블록을 한 번에 채우는 5층 drafter로** 바꿉니다',
  head: '초안 γ개를 순차 forward 없이 내려면?',
  rows: [[tex(String.raw`\text{EAGLE-3: } q(x_{t+1:t+\gamma}) = \prod_{i=1}^{\gamma} q\big(x_{t+i} \mid x_{<t+i}\big)\qquad(\gamma\text{번 순차})`), 0, 120],
    [tex(String.raw`\text{DFlash: } q(x_{t+1:t+B}) = \prod_{i=1}^{B} q_i\big(x_{t+i} \mid \class{g}{F_{\text{target}}}\big),\quad B = 16,\ \class{g}{\text{forward 1번}}`), 1, 120],
    [tex(String.raw`F_{\text{target}}\text{: target 5개 층 hidden} \to \class{g}{\text{drafter 모든 층의 KV로 주입}}`), 2, 110]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'EAGLE-3 계열도 초안을 자기회귀로 만들어 γ번 순차 forward가 필요하므로 drafter를 1층처럼 얕게 묶어야 하고, 그래서 τ가 포화해 가속이 2~3배에서 멈춤'],
    ['i', 'diffusion 모델을 초안 자리에 두면 품질 약점은 검증이 덮고 <b class="g">병렬성만 남음</b>. 미래 정보를 담은 target hidden을 조건으로 받으면 5층으로도 맞힘']],
  foot: foot(paper('DFlash: Block Diffusion for Flash Speculative Decoding', 2026, '2602.06036') + '. ' + tex(String.raw`F_{\text{target}}`) + ': target 여러 층의 hidden을 합친 feature, B: 블록 크기.') });
{
  /* 원리 장: 원문 2×2 ablation 중 자기회귀 대 병렬 축. 칸 하나 = drafter forward 1번(시간 비례 아님) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), vf = (x) => kc(x, 60, 120, 44, 'v', 'verify', 16);
  const B3 = lt(30, '초안 8칸 = drafter forward 8번 (순차)') + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => B(24 + i * 66, 60, 58, 44, SUB, 'var(--soft)', 4) + T(53 + i * 66, 88, 't+' + (i + 1), { z: 14, b: 700, c: 'amber' })
      + (i ? AR(24 + i * 66 - 8, 82, 24 + i * 66, 82, SUB, 1.5) : '')).join('') + AR(554, 82, 600, 82, 'var(--mute)', 2) + vf(604)
    + lt(160, 'τ 4.8', 'ink', 21) + lt(250, '앞 위치 초안이 나와야 다음 위치를 냄') + lt(280, '초안 γ개에 순차 forward γ번');
  const A3 = lt(30, '초안 8칸 = drafter forward 1번 (블록)') + kc(24, 60, 520, 44, 'a') + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => T(53 + i * 66, 88, 't+' + (i + 1), { z: 14, b: 700, c: 'g' })).join('')
    + AR(554, 82, 600, 82, 'var(--mute)', 2) + vf(604)
    + lt(160, 'τ 4.2 (조금 내려감)', 'ink', 21) + lt(250, '위치를 한 번에 채우고 품질 약점은 검증이 덮음', 'g') + lt(280, '초안 γ개에 forward 1번');
  principle({ part: 'p5', sub: 'DFlash: 순차와 병렬', short: 'DFlash 원리',
    title: '초안을 위치마다 순차로 채우면 forward가 γ번이고\n**블록을 한 번에 채우면 1번**입니다', metric: '가속 (Qwen3-4B, 5층, 블록 8, GSM8K)',
    B: { h: '자기회귀 drafter: 위치마다 forward', fig: B3, v: 2.4, t: '2.4배' }, A: { h: 'DFlash: 블록을 forward 1번에', fig: A3, v: 3.3, t: '3.3배' },
    keep: 'target Qwen3-4B · drafter 5층 · 블록 8이 같고, 초안을 채우는 방식만 바꿨습니다',
    foot: foot('칸 하나 = drafter forward 1번(시간에 비례하지 않음). 막대와 τ는 원문 v2 §5.5.5 Table 9의 2×2 ablation 중 KV 주입에서 자기회귀 대 병렬 축의 GSM8K 값이고 막대는 0에서 시작.') });
}
{
  let s = mbox(0, 20, 170, 330, 'target', '', '여러 층 hidden') + AR(174, 185, 240, 185, NEW, 3) + mbox(244, 150, 110, 70, '융합', 'g');
  for (let l = 0; l < 5; l++) { const y = 20 + l * 70; s += B(420, y, 460, 56, 'var(--soft2)', 'var(--soft)', 8) + T(864, y + 34, (l + 1) + '층', { a: 'end', z: 16, b: 700, c: 'mute' }) + B(500, y + 10, 70, 36, NEW, 'var(--gs)', 6) + T(535, y + 34, 'KV', { z: 15, b: 800, c: 'g' }) + AR(358, 185, 498, y + 28, NEW, 1.8); }
  s += [0, 1, 2, 3, 4, 5].map((i) => tk(600 + i * 46, 380, 42, 40, i ? 'M' : 'x', i ? 'd' : 'n', 15)).join('') + T(740, 446, 'anchor + 빈칸 15개(그림은 5개) → 한 번에', { z: 15, b: 700, c: 'mute' });
  const c = [.9, .8, .7, .6]; let pr = 1, b = T(0, 20, '위치별 조건부 수락률 c와 생존 확률', { a: 'start', z: 17, b: 700, c: 'mute' });
  c.forEach((v, i) => { pr *= v; const x = 30 + i * 120; b += '<rect x="' + x + '" y="' + (250 - v * 180) + '" width="40" height="' + (v * 180) + '" rx="4" style="fill:var(--mute);fill-opacity:.5"/>' + '<rect x="' + (x + 46) + '" y="' + (250 - pr * 180) + '" width="40" height="' + (pr * 180) + '" rx="4" style="fill:' + NEW + ';fill-opacity:.8"/>'
    + T(x + 20, 240 - v * 180, String(v), { z: 15, b: 700, c: 'mute' }) + T(x + 66, 240 - pr * 180, pr.toFixed(2), { z: 15, b: 800, c: 'g' }) + T(x + 43, 280, 't+' + (i + 1), { z: 16, b: 700 }); });
  const ns = NS([['e', '통제 비교(2×2, Qwen3-4B, 5층, 블록 8): 자기회귀 → 병렬은 τ가 4.8 → 4.2로 내려도 가속이 <b class="g">2.4 → 3.3배</b>, 입력 융합 → KV 주입은 τ 3.5 → 4.2(GSM8K)'],
    ['l', '블록 안 위치가 서로를 몰라 뒤 위치 생존이 떨어지고(오른쪽 위), dense 모델은 concurrency 32에서 2.2~2.9배로 이득이 절반이 됨. 별도 5층 초안 모델과 그 KV를 serving에 더하고(Uno · DStreamer · SoloSpec이 지적), target 여러 층 hidden을 dense 투영하는 설계를 검증 없이 남김(DNeo가 지적)']], [840, 840]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'DFlash: 그림', short: 'DFlash 그림',
    title: '블록을 한 번에 채우면 τ가 조금 내려도\n**가속은 2.4배에서 3.3배로** 오릅니다', cues: [],
    foot: foot('오른쪽 위는 예시 c. ' + tex(String.raw`\tau = 1 + \sum_k \prod_{i \le k} c_i = 1 + 0.9 + 0.72 + 0.50 + 0.30 = 3.43`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1060, h: ch, d: .2, head: '5층 block diffusion drafter와 KV injection' }, svs(150, 76, 980, 470, (ch - 96) / 470, s))
      + cardS({ x: 1205, y: 352, w: 595, h: ch, d: .4, cls: 'gl', head: '앞 위치가 틀리면 뒤는 버려짐' }, svs(70, 80, 520, 300, (ch - 100) / 300, b))
      + ns.html });
}
drv({ part: 'p5', sub: 'DSpark: 유도', short: 'DSpark 유도', steps: 2,
  title: '병렬 drafter는 뒤 위치 수락이 무너져\n**가벼운 순차 head와 요청별 길이로** 고칩니다',
  head: '병렬 backbone을 두고 뒤 위치만 살리려면?',
  rows: [[tex(String.raw`\text{DFlash: } q_i\big(x_{t+i} \mid F_{\text{target}}\big)\qquad(\text{위치끼리 독립})`), 0, 100],
    [tex(String.raw`\text{DSpark: } q_i\big(x_{t+i} \mid F_{\text{target}},\ \class{g}{x_{t+i-1}}\big)\qquad(\text{앞 token 하나만 보는 가벼운 head})`), 1, 120],
    [tex(String.raw`\ell_r = \max\{\, j : \class{g}{a_{r,j} \ge \lambda(\text{batch})} \,\}\qquad(\text{요청 } r \text{마다 검증 길이})`), 2, 120]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', '병렬 drafter는 위치가 독립이라 뒤 위치 수락률이 무너지고(suffix decay), 뽑은 token을 모두 검증하면 고동시성 처리량이 깎여 DeepSeek은 V4 preview까지 MTP-1을 유지함'],
    ['i', '병렬 drafter가 이기는 이유는 깊은 망 덕의 <b class="g">첫 위치 정확도</b>(생존 확률의 모든 항에 곱해짐). backbone은 병렬로 두고 가벼운 head로 뒤 위치만 살리며, 검증 길이는 생존 확률과 처리량 곡선의 한계 이득으로 정함']],
  foot: foot(paper('DSpark: Confidence-Scheduled Speculative Decoding with Semi-Autoregressive Generation', 2026, '2607.05147') + '. ' + tex(String.raw`a_{r,j}`) + ': 요청 r의 위치 j 생존 확률, λ: batch 크기별 처리량 곡선의 기울기.') });
{
  const cx = (i) => 60 + (i - 1) * 110;
  let st = mbox(0, 0, 440, 70, '병렬 backbone', '', '블록 전체를 한 번에') + [1, 2, 3, 4].map((i) => AR(cx(i), 74, cx(i), 112, 'var(--mute)', 2)).join('') + pos(cx, 116, 4) + dep(cx, 140, 4, NEW) + T(220, 196, '순차 head: 바로 앞 token 하나만 봄', { z: 16, b: 800, c: 'g' });
  const R = [['요청 1', [.9, .8, .7, .55, .3]], ['요청 2', [.6, .3, .1, .05, .02]], ['요청 3', [.95, .9, .85, .8, .7]]], lam = .5;
  let rg = '';
  R.forEach((r, k) => { const y = k * 80; rg += T(90, y + 32, r[0], { a: 'end', z: 17, b: 800 }); let n = 0; r[1].forEach((a, j) => { const on = a >= lam; if (on) n++; rg += '<rect x="' + (110 + j * 92) + '" y="' + (y + 50 - a * 46) + '" width="70" height="' + (a * 46) + '" rx="4" style="fill:' + (on ? NEW : 'var(--mute)') + ';fill-opacity:' + (on ? .8 : .35) + '"/>'; });
    rg += T(110 + 5 * 92 + 10, y + 32, 'ℓ = ' + n, { a: 'start', z: 18, b: 800, c: 'g' }); });
  rg += T(110, 262, '막대 = 위치 j의 생존 확률, 초록 = 문턱 λ = 0.5 이상', { a: 'start', z: 15, b: 700, c: 'mute' });
  const ns = NS([['e', '통제 비교(Qwen3-4B, 5층, batch 128): DFlash 대비 accepted length가 γ = 7에서 <b class="g">+15~18%</b>, γ = 15에서 +22~30%, 지연은 +0.2~1.3%. 프로덕션: DeepSeek-V4-Flash에서 MTP-1 대비 사용자당 80 tok/s 기준 처리량 +51%'],
    ['l', '순차 보정 head가 파라미터와 지연을 더하고(+77.8M, 사이클 +9.6%: ' + ref('DFlash 2 블로그', 'https://inco.ai/blog/dflash2/') + ' 측정), Markov head는 바로 앞 token 하나의 의존만 표현']], [1000, 680]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'DSpark: 그림', short: 'DSpark 그림',
    title: '순차 head가 뒤 위치를 살려\n**DFlash보다 accepted length가 15~30%** 깁니다', cues: [],
    foot: foot('오른쪽은 예시 생존 확률과 문턱. 원문은 λ를 엔진 시작 때 잰 처리량 곡선에서 정함.'),
    body: cardS({ x: 120, y: 352, w: 760, h: ch, d: .2, head: 'semi-autoregressive 초안' }, svs(150, 90, 600, 220, .9, st))
      + cardS({ x: 905, y: 352, w: 895, h: ch, d: .4, cls: 'gl', head: 'batch 안 요청별 검증 길이 (ragged verify)' }, svs(100, 84, 820, 290, .82, rg))
      + ns.html });
}
drv({ part: 'p5', sub: 'DFlash 2: 유도', short: 'DFlash 2 유도', steps: 2,
  title: '순차 보정 head는 지연을 9.6% 더해\n**후보 16개 중 경로를 고르게** 바꿉니다',
  head: '분포를 새로 예측하지 않고 위치끼리 맞물리게 하려면?',
  rows: [[tex(String.raw`\text{DSpark: } q_i\big(x_{t+i} \mid F,\ x_{t+i-1}\big)\qquad(\text{전체 어휘 분포를 순차로 다시 씀})`), 0, 100],
    [tex(String.raw`\text{DFlash 2: } \hat a = \arg\max_{a_i \in \class{g}{\text{top-16}_i}} \sum_i \big[\ell_i(a_i) + \class{g}{u_{a_{i-1}}^{\top} A\, v_{a_i}}\big]`), 1, 130],
    [tex(String.raw`\text{+ 블록 안 2-tap 합성곱: } h_i \text{에 바로 앞 } \class{g}{h_{i-1}} \text{만 섞음}\quad(\text{뒤 위치 보강})`), 2, 110]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', '병렬 위치끼리 서로를 몰라 같은 단어를 반복하는 블록이 검증에서 잘리고, DSpark식 순차 보정은 +77.8M · 지연 +9.6%로 병렬 이점을 일부 되돌림'],
    ['i', '위치 0에서 top-1 정답률은 85.4%지만 top-16 포함률은 99.5%: 정답이 이미 후보 안에 있어 <b class="g">고르는 쪽이 예측하는 쪽보다 쌈</b>']],
  foot: foot('DFlash 2: Keep Drafting Parallel, 2026, ' + ref('inco.ai 블로그', 'https://inco.ai/blog/dflash2/') + '. ℓ: drafter logit, u · v: 후보 token의 저차원 임베딩, A: 쌍 점수 행렬(선택기 +2.0M), 합성곱 +16.5M.') });
{
  const C = [[['of', -.80], ['no', -.92]], [['problem', -.69], ['course', -.80]]], S = { 'of>course': 1, 'no>problem': 1, 'of>problem': -1, 'no>course': -1 };
  const X = [60, 460], Y = [60, 200];
  let s = ''; C[0].forEach((a, i) => C[1].forEach((b, j) => { const v = S[a[0] + '>' + b[0]], best = a[0] === 'of' && b[0] === 'course';
    s += L(X[0] + 170, Y[i] + 28, X[1], Y[j] + 28, 'stroke:' + (best ? NEW : v > 0 ? 'var(--mute)' : 'var(--soft2)') + ';stroke-width:' + (best ? 5 : 2) + (v < 0 ? ';stroke-dasharray:6 5' : '')) ; }));
  C.forEach((col, k) => col.forEach((a, i) => { s += tk(X[k], Y[i], 170, 56, a[0] + '  ' + a[1].toFixed(2), (k === 0 && i === 0) || (k === 1 && i === 1) ? 'g' : 'd', 17); }));
  s += T(X[0] + 85, 30, '위치 t+1 후보', { z: 16, b: 700, c: 'mute' }) + T(X[1] + 85, 30, '위치 t+2 후보', { z: 16, b: 700, c: 'mute' })
    + tk(60, 320, 300, 50, 'top-1끼리: of problem', 'r', 17) + tk(400, 320, 300, 50, '쌍 점수 경로: of course', 'g', 17)
    + T(700, 110, '쌍 점수', { a: 'start', z: 16, b: 800, c: 'mute' }) + T(700, 140, 'of → course  +1', { a: 'start', z: 16, b: 800, c: 'g' }) + T(700, 168, 'no → problem  +1', { a: 'start', z: 16, b: 700, c: 'mute' }) + T(700, 196, '나머지 둘  −1', { a: 'start', z: 16, b: 700, c: 'mute' });
  slides.push({ part: 'p5', sub: 'DFlash 2: 그림', short: 'DFlash 2 그림',
    title: '이웃 쌍 점수로 경로를 고르면\n**순차 보정보다 싸게 τ가 더** 오릅니다', cues: [],
    foot: foot('왼쪽은 예시 점수(칸 숫자 = log 확률, 오른쪽 = 쌍 점수, "of course / no problem" 예는 DSpark 논문). 경로 점수: of course ' + tex(String.raw`-0.80 - 0.80 + 1 = -0.60`) + ', of problem ' + tex(String.raw`-0.80 - 0.69 - 1 = -2.49`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '위치끼리 서로를 모르면 생기는 일' }, sv(130, 110, 920, 400, s))
      + NC(1325, 352, 475, 588, [['e', '통제 비교(Qwen3-4B 5층, GSM8K, temperature 0): τ DFlash 4.27 → + DSpark 보정 4.49(지연 +9.6%) → + 경로 선택 <b class="g">4.61(지연 +0.6%)</b>'],
        ['l', '선택기는 oracle 상한 6.79 대비 선택 여유의 약 13%만 회수하고, 처리량은 batch 1 수치만 있으며, 두 모듈을 함께 끄고 켠 ablation이 없음. 선택기도 backbone의 모든 층이 끝난 뒤에야 앞 위치를 봄(DSpine이 지적)']]) });
}
drv({ part: 'p5', sub: 'DSpine: 유도', short: 'DSpine 유도', steps: 2,
  title: '앞 token 정보가 backbone 뒤에서야 들어가\n**모든 층에 앞 위치 예측을** 주입합니다',
  head: '앞 위치 정보를 backbone 안에서 일찍 넣으려면?',
  rows: [[tex(String.raw`\text{DSpark · DFlash 2: } h_{L,t} \to \text{보정}\big(h_{L,t},\ x_{t-1}\big)\qquad(\text{마지막 층 } L \text{ 뒤에서})`), 0, 110],
    [tex(String.raw`\text{DSpine: } h_{l,t} = u_{l,t} + \mathrm{RMS}(u_{l,t})\, W_l\big(g \odot m(\class{g}{z_{l,t-1}})\big)\quad(\class{g}{\text{모든 층 } l})`), 1, 130],
    [tex(String.raw`\text{블록 안 attention: } \class{g}{\text{block-causal}}\qquad(\text{위치 } t \text{는 } t \text{ 이하만 봄})`), 2, 110]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', 'backbone 뒤 모듈(DSpark head, DFlash 2 선택기)은 모든 층이 끝난 뒤에야 앞 token 정보를 받고, backbone 안 합성곱은 앞 위치 hidden을 통째로 섞어 예측 정보를 분리하지 못함'],
    ['i', '앞 위치 정보는 <b class="g">일찍 들어갈수록</b> 효과가 큼: 같은 횟수를 앞 층에 주입하면 이득이 1.2% → 4.3%, 바로 앞 token만 정답으로 바꿔도 뒤 위치 정확도가 평균 31.8%p 오름']],
  foot: foot(paper('Draft in Parallel, Condition Through Depth: Adjacent Causal Injection for Speculative Decoding (DSpine)', 2026, '2609.36173') + '. u: 층 l의 원래 hidden, z: 앞 위치의 예측 feature, m: 투영, g: gate.') });
{
  const PX = (i) => 60 + i * 120, LY = (l) => 30 + l * 70;
  let s = ''; for (let l = 0; l < 5; l++) { s += T(0, LY(l) + 6, (l + 1) + '층', { a: 'start', z: 16, b: 700, c: 'mute' }); for (let i = 0; i < 4; i++) { s += '<circle cx="' + PX(i + 1) + '" cy="' + LY(l) + '" r="13" style="fill:var(--mute)"/>' + (i < 3 ? AR(PX(i + 1) + 16, LY(l), PX(i + 2) - 16, LY(l), NEW, 2.5) : ''); } }
  s += [1, 2, 3, 4].map((i) => T(PX(i), LY(4) + 50, 't+' + i, { z: 17, b: 700 })).join('') + '<path d="M' + PX(1) + ' ' + LY(0) + ' L' + PX(2) + ' ' + LY(1) + ' L' + PX(3) + ' ' + LY(2) + ' L' + PX(4) + ' ' + LY(3) + '" style="fill:none;stroke:' + BLUE + ';stroke-width:4;stroke-dasharray:8 6"/>'
    + T(PX(4) + 30, LY(3) + 6, '층을 내려가며 앞 정보가 뒤로', { a: 'start', z: 15, b: 800, c: 'blue' });
  const bars = hbar(140, 0, 300, 46, 3.77, 4.82, 'var(--mute)', 'DFlash', '3.77') + hbar(140, 70, 300, 46, 4.39, 4.82, SUB, 'DFlash 2', '4.39') + hbar(140, 140, 300, 46, 4.82, 4.82, NEW, 'DSpine', '4.82');
  const ns = NS([['e', '통제 비교(Qwen3-8B, temperature 0, 7개 벤치, 같은 데이터로 재학습, 위 막대): τ DFlash 3.77, DFlash 2 4.39, DSpine <b class="g">4.82</b>. 단 주입만 뺀 추가 하락은 1.7~3.6%p뿐이고, 주입과 refinement를 모두 뺀 변형도 DFlash를 약 16% 앞섬'],
    ['l', '이득의 출처(block-causal attention · 손실 · 층별 감독)가 분리되지 않았고, Qwen3 4B · 8B dense, 5층, 블록 16만 검증']], [1060, 620]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'DSpine: 그림', short: 'DSpine 그림',
    title: '층마다 앞 위치를 주입한 DSpine이\n**같은 데이터에서 τ 4.82로** 가장 깁니다', cues: [],
    foot: foot('왼쪽은 5층 drafter의 위치 4개만 그림.'),
    body: cardS({ x: 120, y: 352, w: 960, h: ch, d: .2, head: '층 l의 위치 t는 층 l의 위치 t−1 예측을 gate로 받음' }, svs(200, 80, 820, 400, ch / 500, s))
      + cardS({ x: 1105, y: 352, w: 695, h: ch, d: .4, cls: 'gl', head: 'acceptance length τ' }, sv(40, 100, 600, 200, bars) + inner(40, ch - 60, 620, 20, 'SGLang 처리량 DFlash 대비 <b class="g">+23.3%</b>', 'b7'))
      + ns.html });
}
{
  const vec = (x, y, c) => [0, 1, 2, 3].map((k) => '<rect x="' + x + '" y="' + (y + k * 30) + '" width="34" height="26" rx="3" style="fill:' + c + '"/>').join('');
  const lay = (x0, dense) => { let s = '';
    for (let i = 0; i < 3; i++) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (dense || a === b) s += L(x0 + i * 60 + 34, 43 + a * 30, x0 + 300, 43 + b * 30, 'stroke:' + (dense ? 'var(--soft2)' : NEW) + ';stroke-width:' + (dense ? 1 : 2));
    [tex(String.raw`l_1`), tex(String.raw`l_2`), tex(String.raw`l_3`)].forEach((n, i) => { s += vec(x0 + i * 60, 30, 'var(--mute)') + ML(x0 + i * 60 + 17, 20, [n], { z: 15, b: 700, c: 'mute' }); });
    s += vec(x0 + 300, 30, dense ? SUB : NEW);
    return s + T(x0 + 317, 170, dense ? '좌표가 섞임' : '같은 좌표끼리만', { z: 15, b: 800, c: dense ? 'amber' : 'g' }); };
  const n4 = N4([['p', 'DFlash가 세운 관례(target 여러 층 hidden을 이어 붙여 dense 행렬로 투영)를 뒤 병렬 drafter들이 검증 없이 써 왔고, 연구는 causal head 쪽에 몰림'],
    ['i', '모든 층은 같은 residual stream에 쓰므로 <b class="g">좌표 축이 같고</b>, dense 투영은 이 축을 섞어 구조를 다시 배워야 함'],
    ['e', '통제 비교(50K rollout 학습 중 τ): DFlash 2 encoder에서 좌표 섞임만 가리면 1.938 → <b class="g">2.361</b>, DNeo에서는 MoFA와 좌표를 가린 encoder가 0.3% 이내로 같음'],
    ['l', 'Qwen3-4B, H100 1장, rollout 1024 token까지만 검증했고, ablation이 단일 시드의 학습 중 τ임']]);
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'DNeo', short: 'DNeo',
    title: 'dense 투영이 층 feature의 좌표를 섞어\n**층별 가중치 하나로** 합칩니다', cues: [],
    foot: foot(paper('DNeo: Your Parallel Draft Model Needs Better Target Feature Encoding', 2026, '2611.21925') + '. 그림은 층 3개 · 차원 4의 예시. MoFA: 층별 softmax 가중합.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'target feature를 drafter에 넘기는 encoder' }, at(40, 80, tx(tex(String.raw`\text{dense: } e = W\,[h_{l_1}; h_{l_2}; h_{l_3}]\qquad \text{MoFA: } e = \sum_l \class{g}{\mathrm{softmax}(\alpha)_l}\, h_l`), 22)) + svs(300, 140, 1080, 190, Math.min(1, (ch - 160) / 190), lay(0, true) + lay(560, false)))
      + n4.html });
}
{
  const cx = (i) => 420 + (i - 1) * 140;
  const df = mbox(0, 40, 150, 90, '본 모델') + mbox(180, 40, 150, 90, '병렬 drafter') + AR(154, 85, 176, 85, 'var(--mute)', 2.5) + [1, 2, 3, 4].map((i) => AR(334, 112, cx(i), 72, 'var(--mute)', 1.8)).join('') + pos(cx, 20, 4);
  const dm = mbox(0, 40, 150, 90, '본 모델') + mbox(180, 0, 150, 60, 'native MTP', 'g') + mbox(180, 96, 150, 64, '병렬 drafter') + AR(154, 70, 176, 34, 'var(--mute)', 2) + AR(154, 110, 176, 126, 'var(--mute)', 2)
    + AR(334, 30, cx(1) - 46, 44, NEW, 2.5) + L(cx(1), 70, cx(1), 150, 'stroke:' + NEW + ';stroke-width:2.5') + AR(cx(1), 150, 336, 150, NEW, 2.5)
    + [2, 3, 4].map((i) => AR(334, 112, cx(i), 72, 'var(--mute)', 1.8)).join('') + pos(cx, 20, 4, (i) => i === 1) + T(cx(3), 140, '첫 token을 입력으로 받아 나머지를 한 번에', { z: 15, b: 700, c: 'g' });
  const n4 = N4([['p', '병렬 drafter는 SFT 데이터로만 학습해 첫 token이 약하고(Qwen3.6-35B-A3B Agent 첫 token 수락 DFlash 79.53%, native MTP 90.17%), DeepSeek-V3식 MTP는 순차라 블록이 길면 지연이 선형으로 늘어남'],
    ['i', '첫 token이 블록 전체의 관문이므로, 사전학습 규모로 학습된 <b class="g">MTP가 첫 token을 정하고</b> 병렬 drafter가 그 token을 입력으로 받아 다음 위치부터 예측(shift)'],
    ['e', '통제 비교(첫 token 정확도가 비슷한 Qwen3.7-Turbo): 첫 token만 MTP로 바꾸면 이득이 작고 Long-horizon은 −0.01, 그 token을 입력에 넣고 shift하면 τ <b class="g">+0.26~0.37</b>'],
    ['l', 'native MTP가 있는 모델에만 적용되고, 작은 batch의 긴 prompt에서 처리량 이득이 사라지며, MTP 기준선과 검증 길이(4 대 7)가 다름']]);
  const mh = n4.top - 20 - 352, mk = Math.min(1.1, (mh - 30) / 170);
  slides.push({ part: 'p5', sub: 'DMTP', short: 'DMTP',
    title: '병렬 drafter의 첫 token이 약해\n**native MTP가 첫 token을** 정합니다', cues: [],
    foot: foot(paper('DMTP: A Better First Token for Block Drafting via MTP', 2026, '2611.37561') + '. 초록은 DFlash(병렬 drafter가 블록 전체를 한 번에)에 없던 부분.'),
    body: mrow(352, mh, 'DMTP', 'native MTP가 첫 token, 병렬 drafter가 나머지', dm, 'MTP 1번 + 초안 1번<br>+ 본 모델 1번 검증', .2, 'gl', mk)
      + n4.html });
}
{
  let s = ''; const xs = [0, 180, 360, 540];
  const PH = [tex(String.raw`\phi_1`), tex(String.raw`\phi_2`), tex(String.raw`\phi_3`), tex(String.raw`\phi_4`)];
  [tex(String.raw`a_1`), tex(String.raw`a_2`), tex(String.raw`a_3`), tex(String.raw`a_4`)].forEach((n, i) => { s += '<circle cx="' + (xs[i] + 50) + '" cy="60" r="40" style="fill:var(--soft);stroke:var(--soft2);stroke-width:2"/>' + ML(xs[i] + 50, 68, [n], { z: 22, b: 800 }) + ML(xs[i] + 50, 140, [PH[i]], { z: 16, b: 700, c: 'mute' }) + L(xs[i] + 50, 100, xs[i] + 50, 120, 'stroke:var(--mute);stroke-width:2');
    if (i < 3) s += L(xs[i] + 90, 60, xs[i + 1] + 10, 60, 'stroke:' + NEW + ';stroke-width:4') + B(xs[i] + 112, 44, 36, 32, NEW, 'var(--gs)', 4) + ML(xs[i] + 130, 28, [tex(String.raw`\psi`)], { z: 18, b: 800, c: 'g' }); });
  const n4 = N4([['p', '<b class="g">diffusion LM 쪽 문제</b>(speculative decoding 아님): 한 단계에 공개하는 token을 독립으로 뽑아 "the cat barks" 같은 모순 조합이 나오고, 단계를 줄일수록 품질이 무너짐'],
    ['i', '이웃 쌍 factor를 저랭크로 두면 전체 어휘에서 정확한 정규화 · 샘플링이 ' + tex(String.raw`O(L|V|H)`) + '로 가능해 결합 분포를 근사 없이 다룸'],
    ['e', '통제 비교(SDLLM-MDLM, 같은 데이터 · update): 크기를 맞춘 factorized adapter(71.8k)는 Native와 거의 같고, JoDD는 8단계 GPT-2 NLL을 6.536 → <b class="g">5.538</b>로 낮춤'],
    ['l', '인접 의존만 표현해 학습된 의존이 거리 3에서 거의 사라지고, 단계 감소 폭은 약 2배에 머묾']]);
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'JoDD: 같은 문제의 다른 쪽', short: 'JoDD',
    title: 'diffusion LM은 함께 공개한 token이 어긋나\n**이웃 쌍 CRF head로** 결합 분포를 맞춥니다', cues: [],
    foot: foot(paper('Joint Discrete Diffusion', 2026, '2612.29437') + '. φ: backbone이 낸 위치별 분포, ψ: 이웃 token 쌍 점수, H: 저랭크 특징 차원(rank 16).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: '동결된 diffusion backbone 위 linear-chain CRF head' }, at(40, 84, tx(tex(String.raw`P(a_{1:L}) \propto \prod_i \phi_i(a_i)\ \prod_i \class{g}{\psi(a_{i-1}, a_i)},\qquad \psi(a, b) = 1 + g\, \class{dl_1_H}{u(a)^{\top}} \class{dl_H_1}{v(b)}`), 22)) + svs(1000, 70, 700, 170, Math.min(.9, (ch - 80) / 170), s))
      + n4.html });
}

/* ---------- PART 6 self-drafter ---------- */
mapSlide(MAPCFG, 'p6', 6, 'self 갈래는 별도 drafter 대신\n**본 모델 adapter가 초안**을 냅니다', 'self 지도');
{
  const cx = (i) => 600 + (i - 1) * 104, cells = (f) => pos(cx, 112, 4) + [1, 2, 3, 4].map((i) => AR(f, 40, cx(i) - 10, 108, NEW, 1.8)).join('');
  const lay = (y0) => [0, 1, 2].map((k) => L(16, y0 + k * 30, 250, y0 + k * 30, 'stroke:var(--mute);stroke-width:2')).join('');
  const un = B(0, 10, 420, 156, 'var(--soft2)', 'var(--soft)') + T(130, 38, '본 모델(AR)', { z: 21, b: 800 }) + lay(68) + [68, 98, 128].map((y) => B(262, y - 13, 140, 26, NEW, 'var(--gs)', 5) + T(332, y + 6, 'diffusion LoRA', { z: 14, b: 700, c: 'g' })).join('') + cells(424)
    + T(1040, 60, 'LoRA 켜고 1번: 초안', { a: 'end', z: 17, b: 800, c: 'g' }) + T(1040, 92, 'LoRA 끄고 1번: AR 검증', { a: 'end', z: 17, b: 700, c: 'mute' });
  const n4 = N4([['p', '별도 draft 모델은 설계 선택을 새로 요구하고 draft와 verify가 KV를 따로 들어 peak memory가 늘며, diffusion LLM은 base 가중치를 바꿔 품질을 깎고 batch가 크면 속도 이득이 사라짐'],
    ['i', '가중치를 동결 ' + tex(String.raw`\theta_{\text{AR}}`) + '과 LoRA ' + tex(String.raw`\theta_\Delta`) + '로 나누면 draft와 verifier가 base를 공유해 분포가 가깝고, <b class="g">verifier가 변하지 않아</b> 무손실이 설계에서 나옴'],
    ['e', '통제 비교(target Qwen3-8B 공통, temperature 1, 문맥 32,768, batch 1): τ 5.97 대 EAGLE-3 3.48 대 DFlash 2.74, 처리량 <b class="g">445</b> 대 284 대 370 tok/s. concurrency 64에서는 5733 대 DFlash 5351(+7%)'],
    ['l', '큰 batch에서 우위가 7%로 줄고(8B 전체가 초안이라 비용이 큼), RL 가속 주장에 결과 표가 없으며, tree 샘플러의 무손실 논증이 없음']]);
  const ch = n4.top - 20 - 352;
  slides.push({ part: 'p6', sub: 'Uno', short: 'Uno',
    title: '별도 draft 모델은 KV를 따로 들어\n**본 모델의 diffusion LoRA가** 초안을 냅니다', cues: [],
    foot: foot(paper('Unlocking Lossless Speedups in LLMs via Discrete Diffusion (Uno)', 2026, '2609.04010') + '. B · A: LoRA 행렬. 초록은 DFlash(별도 5층 초안 모델 + 그 KV cache)에 없던 부분.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'AR 각 층에 diffusion LoRA' }, at(40, 84, tx(tex(String.raw`W = W_{\text{AR}} + \class{g}{\mathbf{1}[\text{draft}]\,BA}`), 24)) + svs(560, 70, 1060, 170, Math.min(.95, (ch - 80) / 170), un))
      + n4.html });
}
drv({ part: 'p6', sub: 'DStreamer: 유도', short: 'DStreamer 유도', steps: 2,
  title: '위치별로 맞히는 학습은 prefix 검증과 어긋나\n**검증 생존을 보상으로** 학습합니다',
  head: '검증에서 살아남는 초안을 직접 학습하려면?',
  rows: [[tex(String.raw`\text{위치별 증류: } \mathcal{L} = \sum_{i=1}^{w} \mathrm{KL}\big(p_i \,\|\, q_i\big)\qquad(\text{위치마다 따로 맞춤})`), 0, 120],
    [tex(String.raw`\text{DStreamer: } r_{\text{hard}}(\mathbf a) = \sum_{i=1}^{w} \gamma^{i-1} \class{g}{\prod_{j \le i} I_j(\mathbf a)}\quad(\text{검증 생존을 보상으로 GRPO})`), 1, 130],
    [tex(String.raw`\text{draft KV} = \class{g}{0}\qquad(\text{target 층의 adapter가 target KV cache를 직접 읽음})`), 2, 110]],
  z: 22, top: 92, lw: 1100, cues: [],
  nar: [['p', '단일 패스 병렬 drafter는 위치별 분포를 맞추도록 학습하지만 검증은 prefix가 살아야 이득이라 목표가 어긋나고(joint-marginal gap), 별도 draft는 KV를 늘리며, online RLVR에서는 정책이 바뀌어 수락이 떨어짐(Qwen3-4B GRPO에서 생성이 스텝 시간의 94.5%)'],
    ['i', '제안 경로 전체가 검증에서 살아남는 정도를 <b class="g">보상으로 직접 최적화</b>하면 뒤 위치 생존이 오르고, target KV를 직접 읽으면 draft KV가 0']],
  foot: foot(paper('DStreamer: Acceptance-Aligned Diffusion Streaming for High-Throughput Serving and Online RLVR', 2026, '2612.04814') + '. w: 제안 위치 수, ' + tex(String.raw`I_j`) + ': 위치 j의 제안이 target top-1과 맞으면 1, γ: 감쇠율.') });
{
  const I = [1, 1, 1, 0, 1, 1, 1]; let pr = 1, r = 0, s = '';
  I.forEach((v, i) => { pr *= v; const w = Math.pow(.9, i) * pr; r += w; const x = 120 + i * 112;
    s += tk(x, 0, 96, 48, 'a' + (i + 1), v ? 'a' : 'r', 18) + T(x + 48, 80, 'I = ' + v, { z: 16, b: 700, c: v ? 'g' : 'amber' }) + T(x + 48, 112, '∏ = ' + pr, { z: 16, b: 700, c: pr ? 'g' : 'mute' }) + T(x + 48, 144, w ? '+' + w.toFixed(2) : '0', { z: 18, b: 800, c: w ? 'g' : 'mute' }); });
  s += T(100, 30, '제안', { a: 'end', z: 16, b: 700, c: 'mute' }) + T(100, 144, '보상 항', { a: 'end', z: 16, b: 700, c: 'mute' }) + T(120, 196, '위치별로 맞힌 수는 6개지만 보상은 ' + r.toFixed(2) + ': 첫 불일치 뒤는 검증에서도 버려짐', { a: 'start', z: 17, b: 800, c: 'g' });
  const cx = (i) => 600 + (i - 1) * 104, cells = pos(cx, 112, 4) + [1, 2, 3, 4].map((i) => AR(424, 40, cx(i) - 10, 108, NEW, 1.8)).join('');
  const st = B(0, 10, 420, 156, 'var(--soft2)', 'var(--soft)') + T(130, 38, '본 모델', { z: 21, b: 800 }) + [0, 1, 2].map((k) => L(16, 68 + k * 30, 170, 68 + k * 30, 'stroke:var(--mute);stroke-width:2')).join('') + [68, 128].map((y) => B(178, y - 16, 104, 32, NEW, 'var(--gs)', 6) + T(230, y + 7, 'adapter', { z: 17, b: 700, c: 'g' })).join('')
    + B(318, 52, 92, 92, 'var(--soft2)', 'none') + T(364, 92, 'KV', { z: 20, b: 800 }) + T(364, 120, 'cache', { z: 18, b: 700 }) + AR(316, 68, 286, 68, NEW) + AR(316, 128, 286, 128, NEW) + cells;
  slides.push({ part: 'p6', sub: 'DStreamer: 그림', short: 'DStreamer 그림',
    title: '생존 보상으로 학습한 drafter는\n**τ가 낮아도 가속이 더** 큽니다', cues: [],
    foot: foot('위는 예시 제안(w = 7, γ = 0.9): ' + tex(String.raw`r_{\text{hard}} = 1 + 0.9 + 0.81 = 2.71`) + '. 아래 그림은 위치 4개만 그림(원문 w = 7).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '검증 생존 보상과 KV를 읽는 adapter' }, sv(40, 110, 1020, 220, s) + hr(350) + svs(60, 380, 1000, 170, .95, st))
      + NC(1325, 352, 475, 588, [['e', '통제 비교(같은 초기화 · 10,000 step): 수용 정합 RL τ 3.74 대 KL distillation 3.45. GPT-OSS-20B, batch 128, 길이 512에서 DFlash τ 3.26이 DStreamer 2.98보다 높지만 가속은 1.47 대 <b class="g">1.94배</b>'],
        ['l', 'batch 1 지연은 다루지 않고, 완전 병렬 제안이라 joint-marginal gap이 원리적으로 남으며, 동기식 RLVR만 검증']]) });
}
/* SoloSpec: 통념을 뒤집은 논문이라 첫 장 제목에 통념과 반례를 쓴다. 통념은 원문이 아니라 이 deck(장 12)이 세운 결론이다 */
{
  const lv = hbar(130, 10, 220, 44, 3.4, 3.4, NEW, 'T5-small', '3.4배 (α 0.75)') + hbar(130, 74, 220, 44, 1.7, 3.4, 'var(--mute)', 'T5-large', '1.7배 (α 0.82)');
  const un = hbar(150, 10, 280, 44, 445, 445, NEW, 'Uno', '445 tok/s') + hbar(150, 74, 280, 44, 370, 445, 'var(--mute)', 'DFlash', '370 tok/s');
  slides.push({ part: 'p6', sub: 'SoloSpec: 통념과 반례', short: 'SoloSpec 통념',
    title: '통념: 초안은 target보다 훨씬 싸야 한다\n→ SoloSpec: **batch 1이면 본 모델이 초안이어도** 빠릅니다', cues: [],
    foot: foot(ref('SoloSpec: Turning Any LLM into Its Own Diffusion Drafter', 'https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf') + ', 2026, nvlabs.github.io/SoloSpec. Uno 수치: Qwen3-8B, temperature 1, 문맥 32,768. SoloSpec 수치: RTX PRO 6000, temperature 1, MoE가 아닌 target, AR step 단위.'),
    body: cardS({ x: 120, y: 352, w: 570, h: 470, d: .2, head: '통념: 초안이 작을수록 빠르다' }, inner(30, 80, 510, 19, 'Leviathan Table 2(T5-XXL, batch 1): 수락률이 낮아도 작은 초안이 이김', 'b5 m') + sv(30, 170, 520, 130, lv))
      + cardS({ x: 710, y: 352, w: 590, h: 470, d: .3, cls: 'gl', head: '반례: 본 모델 전체로 초안 (batch 1)' }, inner(30, 80, 530, 19, 'Uno: 8B 전체가 초안인데 처리량이 DFlash보다 높음', 'b5 m') + sv(30, 130, 540, 130, un)
        + hr(276) + inner(30, 296, 530, 19, 'SoloSpec: 블록 비용 2.0~2.8 AR step으로 DFlash 계열(1.3~1.5)보다 비싸지만, 받은 token이 <b class="g">6.0~8.3</b>으로 DFlash 계열 2.8~4.6을 넘음', 'b5'))
      + cardS({ x: 120, y: 842, w: 1180, h: 98, d: .5 }, inner(30, 22, 1120, 19, '통념은 SoloSpec · Uno 원문이 반박 대상으로 적은 문장이 아니라 이 deck이 장 12에서 Leviathan 결과로 세운 결론입니다. SoloSpec 원문은 "외부 drafter는 작아서 싸고, SoloSpec은 본 모델의 draft pass를 싸게 만든다"(§3.5)고만 씁니다', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', '보조 drafter(MTP · Medusa · EAGLE · DFlash · DSpark)는 serving stack에 가중치와 kernel을 더하고 별도 KV cache가 필요하며 긴 prompt에서 수락이 제한됨. 앞선 self-drafter(NLD)는 diffusion 사전학습이 필요'],
        ['i', 'drafter가 target 자신이라 외부 drafter보다 검증당 더 많은 token을 받고(특히 긴 문맥), 검증만 정확하면 되므로 <b class="g">draft pass는 저정밀 · 전문가 공유 · sparse attention으로 싸게</b> 만들 수 있음']]) });
}
{
  const two = gantt({ lanes: ['two-pass'], T: 12, u: 82, rh: 52, lw: 130, segs: [[0, 0, 2, 'draft B1', 'var(--mute)'], [0, 2, 3, 'verify B1', 'var(--ink)'], [0, 5, 2, 'draft B2', 'var(--mute)'], [0, 7, 3, 'verify B2', 'var(--ink)']] });
  const one = gantt({ lanes: ['one-pass'], T: 12, u: 82, rh: 52, lw: 130, segs: [[0, 0, 2, 'draft B1', 'var(--mute)'], [0, 2, 3.4, 'verify B1 + draft B2', NEW], [0, 5.4, 3.4, 'verify B2 + draft B3', NEW]] });
  slides.push({ part: 'p6', sub: 'SoloSpec: one-pass', short: 'SoloSpec 그림',
    title: 'one-pass는 검증과 다음 초안을 한 forward에 합쳐\n**two-pass보다 최대 1.43배** 빠릅니다', cues: [],
    foot: foot('타임라인은 개념도, 길이는 실제 비율이 아님.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '블록마다 forward 횟수' }, svs(20, 100, 1140, 60, .98, two) + inner(150, 172, 900, 19, '블록당 forward 2번: LoRA 켜고 양방향 초안, 끄고 causal 검증', 'b5 m') + svs(20, 250, 1140, 60, .98, one) + inner(150, 322, 900, 19, '블록당 forward 1번', 'b5 g')
        + hr(400) + inner(40, 424, 1100, 19, 'prediction carry: 거절된 위치에서 검증이 낸 분포로 다음 초안을 시작', 'b5 m'))
      + NC(1325, 352, 475, 588, [['e', '통제 비교(같은 Qwen3-8B target, RTX PRO 6000, temperature 1, batch 1, NVFP4 draft): Uno 대비 <b class="g">1.32배</b>(AR 대비 2.11 대 1.59), draft 파라미터는 약 1/3. one-pass는 two-pass의 1.03~1.43배(Qwen3.8-27B · Gemma-4-31B, GPU 3종)'],
        ['l', 'batch가 커지면 본 모델 전체를 쓰는 draft pass가 compute-bound가 되어 이득이 제한되고, one-pass adapter는 target 두 개만 학습']]) });
}

/* ---------- PART 7 batch와 serving: MagicDec은 통념을 뒤집은 논문이라 단독 3장 ---------- */
mapSlide(MAPCFG, 'p7', 7, 'serving 갈래는 **초안 KV를 고정 크기로** 줄여\n큰 batch · 긴 문맥에서 이득을 되살립니다', 'serving 지도');
{
  const x0 = 110, w = 760, h = 330, X = (b) => x0 + (Math.log2(b) - 4.6) / 3.8 * w, Y = (v) => 40 + h - (v - .6) / .9 * h;
  let s = axes(x0, 40, w, h, [[32, '32'], [64, '64'], [128, '128'], [256, '256']].map((t) => [t[0], t[1]]), [[.6, '0.6'], [.9, '0.9'], [1.2, '1.2'], [1.5, '1.5']], X, Y, 'batch (log 눈금)', '가속 (배)');
  s += L(X(24.25), Y(1), X(256 * 1.15), Y(1), 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 5') + T(X(24.25) + 8, Y(1) - 10, '1배 = 이득 없음', { a: 'start', z: 15, b: 700, c: 'mute' });
  s += poly([[X(32), Y(.90)], [X(256), Y(.76)]], SUB, 4) + dot(X(32), Y(.90), SUB, 8) + dot(X(256), Y(.76), SUB, 8) + T(X(32) - 12, Y(.90) + 6, '0.90', { a: 'end', z: 17, b: 800, c: 'amber' }) + T(X(256) + 12, Y(.76) + 6, '0.76', { a: 'start', z: 17, b: 800, c: 'amber' })
    + T(X(128), Y(.83) + 48, '문맥 4,000: batch를 키우면 내려감', { z: 17, b: 800, c: 'amber' });
  s += poly([[X(32), Y(1.22)], [X(128), Y(1.35)]], NEW, 4) + dot(X(32), Y(1.22), NEW, 8) + dot(X(128), Y(1.35), NEW, 8) + T(X(32) - 12, Y(1.22) + 6, '1.22', { a: 'end', z: 17, b: 800, c: 'g' }) + T(X(128) + 12, Y(1.35) + 6, '1.35', { a: 'start', z: 17, b: 800, c: 'g' })
    + T(X(64), Y(1.29) - 22, '문맥 32,000: batch를 키우면 올라감', { z: 17, b: 800, c: 'g' });
  slides.push({ part: 'p7', sub: 'MagicDec: 통념과 반례', short: 'MagicDec 통념',
    title: '통념: batch가 크면 speculative 이득이 없다\n→ MagicDec: **문맥이 길면 batch가 클수록** 빨라집니다', cues: [],
    foot: foot(paper('MagicDec', 2024, '2408.11049') + ' v4, App. Table 3. LLaMA-3.1-8B, 8×A100, StreamingLLM self-speculation(KV budget 512, γ = 2). 각 문맥의 양 끝 batch 값만 그림.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 모델 · 장치에서 문맥 길이만 바꾸면 기울기 부호가 바뀜' }, sv(60, 90, 1000, 460, s))
      + NC(1325, 352, 475, 588, [['p', '통념: batch가 크면 검증 비용이 커져 speculative decoding이 비효율적. 원문은 이 통념을 TurboSpec · Su 2023 · SpecInfer에 귀속하고, SpecInfer도 batch가 크면 이득이 준다고 보고함'],
        ['i', '문맥이 길고 batch가 크면 decode step 시간을 <b class="g">KV 읽기</b>가 정하고, 검증과 decode가 같은 KV를 한 번 읽어 검증/decode 비용비가 1에 가까워짐. 초안 KV를 고정 크기로 압축하면 초안/target 비용비는 0으로 감']]) });
}
drv({ part: 'p7', sub: 'MagicDec: 유도', short: 'MagicDec 유도', steps: 2,
  title: 'verify는 KV를 한 번만 읽어 문맥이 길면\n**검증 비용이 decode 한 step과 같아**집니다',
  head: 'batch b, 문맥 s에서 검증 step은 보통 decode step보다 얼마나 비싼가?',
  rows: [[tex(String.raw`T_{\text{dec}} = \max\Big(\dfrac{2Pb}{F},\ \dfrac{2P + \class{g}{b\,s\,\kappa}}{BW}\Big)`), 0, 130],
    [tex(String.raw`T_{\text{ver}} = \max\Big(\dfrac{2Pb\,(\gamma+1)}{F},\ \dfrac{2P + b\,s\,\kappa}{BW}\Big)\qquad(\text{KV는 검증 위치가 함께 읽음})`), 1, 130],
    [tex(String.raw`\dfrac{T_{\text{ver}}}{T_{\text{dec}}} \to \boxed{1}\quad \text{when}\ \ b\,s\,\kappa \gg 2P\ \Rightarrow\ \text{이득} \approx \dfrac{\tau}{1 + \text{초안 비용}}`), 2, 140]],
  z: 25, top: 92, lw: 1100, fig: fig2(1260, 380, ['짧은 문맥', 'b가 크면 연산이 먼저 차서 검증이 비싸짐'], ['긴 문맥', 'KV 읽기가 시간을 정해 다시 memory-bound']), cues: [],
  foot: foot(EX + '. attention FLOP 생략.') });
{
  const bars = (y, lab, d, v, hl) => T(0, y + 24, lab, { a: 'start', z: 18, b: 800 }) + hbar(260, y + 40, 420, 40, d, 15.03, 'var(--mute)', 'decode', d.toFixed(2) + ' ms') + hbar(260, y + 90, 420, 40, v, 15.03, hl ? NEW : SUB, 'verify (γ = 3)', v.toFixed(2) + ' ms');
  const s = bars(0, '문맥 128', 5.42, 8.28, false) + T(0, 172, '연산 8.28 ms가 바이트 5.42 ms를 넘음 → 1.53배', { a: 'start', z: 16, b: 700, c: 'amber' })
    + bars(220, '문맥 2,048', 15.03, 15.03, true) + T(0, 392, 'KV 34.4 GB 읽기가 둘 다를 정함 → 1.00배', { a: 'start', z: 16, b: 700, c: 'g' });
  slides.push({ part: 'p7', sub: 'MagicDec: 그림', short: 'MagicDec 그림',
    title: '예시 batch 128에서 문맥이 2,048이면\n**검증 비용 배수가 1.53에서 1.00으로** 내려갑니다', cues: [],
    foot: foot(EX + '. b = 128, γ = 3. 연산 ' + tex(String.raw`2\cdot 8\text{B}\cdot 128\cdot 4/989\text{T} = 8.28`) + ' ms, KV ' + tex(String.raw`128\cdot s\cdot\kappa`) + ' = 2.15 GB(s = 128) · 34.4 GB(s = 2,048), 바이트 시간 ' + tex(String.raw`(16 + 2.15)/3.35 = 5.42`) + ', ' + tex(String.raw`(16 + 34.4)/3.35 = 15.03`) + ' ms. MagicDec 수치는 arXiv v4.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'step 시간: 보통 decode 대 검증' }, sv(60, 100, 1060, 420, s))
      + NC(1325, 352, 475, 588, [['e', '통제 비교(LLaMA-3.1-8B, 8×A100, StreamingLLM self-speculation, KV budget 512, γ = 2): 문맥 4,000은 batch 32 → 256에 0.90 → 0.76배, 문맥 32,000은 batch 32 → 128에 1.22 → <b class="g">1.35배</b>. headline 2.51배는 SnapKV self-speculation, 8×H100, CWE 과제, prefill 100,000, batch 41, γ = 11의 값'],
        ['l', 'prefill은 다루지 않고, FLOPS/대역폭 비가 큰 고급 GPU에서 효과가 크며, 동질 batch만 실험해 continuous batching과의 결합은 남김']]) });
}

/* ---------- PART 8 정리 ---------- */
{
  const R = [['방법', '초안 생성기', '위치 사이 의존', '검증', '같은 갈래 (선택)'],
    ['Blockwise Parallel (2018)', '본 모델 head k개', '없음', 'greedy 일치 prefix', '—'],
    ['Leviathan · Chen (2022 · 23)', '별도 소형 모델', '순차', 'rejection sampling, chain', '—'],
    ['SpecInfer (2023)', '소형 모델', '순차', 'token tree + tree mask', 'Sequoia'],
    ['Prompt Lookup (2023)', 'prompt n-gram 검색', '복사', 'chain', 'REST · Lookahead · SuffixDecoding'],
    ['Medusa (2024)', '본 모델 위 head', '없음', '고정 tree, typical', 'Hydra'],
    ['Gloeckle MTP (2024)', '사전학습 head', '없음', 'chain', '—'],
    ['DeepSeek-V3 MTP (2024)', '순차 MTP 모듈', '순차', 'chain', 'FastMTP']];
  slides.push({ part: 'p8', sub: '요약표 ① 출발점 · head', title: '초기 방법들은 초안을 별도 모델이나 head에 맡기고\n**검증 구조를 chain에서 tree로** 넓혔습니다', short: '요약표 ①', cues: [],
    body: table(120, 352, [360, 290, 230, 350, 410], R, 72, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['방법', '초안 생성기', '위치 사이 의존', '검증', '같은 갈래 (선택)'],
    ['EAGLE (2024)', 'feature drafter 1층', '순차(feature)', 'tree', '—'],
    ['EAGLE-2 (2024)', '같음', '순차', '신뢰도 기반 동적 tree', '—'],
    ['EAGLE-3 (2025)', '다층 feature 융합', '순차', '동적 tree', 'SpecForge'],
    ['P-EAGLE (2026)', 'EAGLE-3 + 공유 hidden', '병렬', 'chain', '—'],
    ['DFlash (2026)', '별도 5층 block diffusion', '병렬(독립)', 'chain', 'PARD'],
    ['DSpark (2026)', '+ 경량 순차 head', '앞 token 하나', '요청별 길이', 'TurboSpec / SmartSpec'],
    ['DFlash 2 (2026)', '+ 후보 경로 선택 · 2-tap', '이웃 쌍 점수', 'chain', '—'],
    ['DSpine (2026)', '+ 층별 앞 위치 주입', '층 깊이를 따라', 'chain', '—'],
    ['DNeo · DMTP (2026)', '좌표 보존 encoder · MTP 첫 token', '병렬 · 첫 token만 순차', 'chain', 'JoDD(diffusion LM 쪽)']];
  slides.push({ part: 'p8', sub: '요약표 ② feature · 병렬', title: 'feature drafter와 병렬 drafter는 순차와 병렬 사이에서\n**위치 의존을 얼마나 남길지** 골랐습니다', short: '요약표 ②', cues: [],
    body: table(120, 352, [290, 420, 300, 260, 370], R, 57, 19, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R = [['방법', '초안을 내는 곳', '추가 KV', '바꾼 것', '같은 갈래 (선택)'],
    ['Uno (2026)', '본 모델 + diffusion LoRA', '없음', '한 모델이 초안 · 검증', '—'],
    ['DStreamer (2026)', '본 모델 + rank-256 adapter', '없음', '검증 생존 보상 RL, online RLVR 적응', '—'],
    ['SoloSpec (2026)', '본 모델 + attention LoRA', '없음', 'one-pass, prediction carry', '—']];
  slides.push({ part: 'p8', sub: '요약표 ③ self-drafter', title: 'self-drafter 세 방법은 초안 모델을 없애고\n**adapter 학습 방식으로** 갈립니다', short: '요약표 ③', cues: [],
    body: table(120, 352, [290, 380, 230, 470, 330], R, 84, 19, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R = [['방법', '초안 forward', '추가 KV', '검증 위치', '이 deck의 예시 값'],
    ['Leviathan · Chen', '소형 모델 γ번', '초안 모델 KV', 'γ + 1', 'c = 0.05면 2.80배'],
    ['Prompt Lookup', '0 (문자열 검색)', '없음', 'K + 1', '—'],
    ['Medusa · MTP', 'head · 모듈', '없음 · 작음', 'tree 노드 · γ + 1', '경로 6개'],
    ['EAGLE 계열', '1층 drafter γ번', '1층 KV', 'tree 노드', 'V 합 1.42 → 1.67'],
    ['DFlash 계열', '5층 drafter 1번', '5층 KV', '블록 + 1', 'τ 3.43 (c 예시)'],
    ['DStreamer · SoloSpec', 'adapter 1번(one-pass는 검증과 합침)', '0', 'w + 1', 'draft KV 4.28 GiB → 0'],
    ['MagicDec', 'sparse KV 초안', '압축 KV', 'γ + 1', '검증 배수 1.53 → 1.00']];
  slides.push({ part: 'p8', sub: '비용 격자', title: '초안 비용은 forward 횟수에서 추가 KV로 옮겨 갔고\n**self-drafter가 추가 KV를 0으로** 만들었습니다', short: '비용', cues: [],
    foot: foot('예시 값은 각 방법 장의 계산. 4.28 GiB는 DStreamer 원문 표 1(b)(batch 128, 문맥 2,048의 DFlash draft KV).'),
    body: table(120, 352, [320, 470, 250, 260, 340], R, 70, 19, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R = [['자리', '쓰는 방법', '근거'],
    ['vLLM', 'draft_model · ngram · suffix · mtp · eagle3 · dflash · PARD, P-EAGLE은 v0.16.0부터', ref('vLLM 문서', 'https://docs.vllm.ai/en/stable/features/speculative_decoding/') + ' · 블로그'],
    ['SGLang', 'EAGLE 동적 tree · NGRAM · DFLASH · DSPARK(ragged verify) · STANDALONE', 'SGLang 옵션 이름'],
    ['DeepSeek 서비스', 'V4 Flash · Pro에서 MTP-1을 DSpark로 교체', 'DSpark 논문 · ' + ref('보도', 'https://www.deeplearning.ai/the-batch/deepseeks-dspark-gains-velocity')],
    ['MTP 내장 모델', 'DeepSeek-V3 MTP, MiMo, Qwen3-Next · Qwen3.5 recipe, Gemma 4 동반 MTP drafter', '각 기술 보고서 · vLLM recipe']];
  slides.push({ part: 'p8', sub: '2026 채택 현황', title: '2026년 serving 엔진은 MTP · EAGLE-3 · DFlash 계열을\n**함께 기본 선택지로** 둡니다', short: '2026 채택', cues: [],
    body: table(120, 352, [300, 960, 380], R, 88, 19, (i, j) => j === 1 && i === 3, .2) });
}
{
  const C = [['큰 batch', '남는 연산이 사라져 검증이 비싸짐', 'DSpark는 요청별 길이, TurboSpec은 batch별 γ, MagicDec은 긴 문맥에서 되살림'],
    ['RL rollout', '정책이 바뀌면 drafter 수락률이 떨어짐', 'DStreamer++는 online 적응'],
    ['위치 독립', '완전 병렬 제안은 AR의 결합 분포를 재현하지 못함', '순차 head · 쌍 점수 · CRF가 각자 일부를 메움']];
  slides.push({ part: 'p8', sub: '한계와 다음 계보', title: '큰 batch, 바뀌는 정책, 위치 독립이\n**2026년의 숙제로** 남습니다', short: '한계', cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 360, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 23, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:206px;border-top:1.5px solid var(--line)"></div>' + inner(34, 228, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 740, w: 1680, h: 160, d: .6, head: '다음으로' }, inner(40, 76, 1600, 22, '초안과 검증을 다른 장치에서 겹쳐 도는 <b class="g">Speculative Speculative Decoding</b>(비동기)이 다음 갈래 후보입니다', 'b5')) });
}
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [], body: el({ cls: 'end-t' }, '끝') });
window.DECK = { parts: PARTS, slides };
