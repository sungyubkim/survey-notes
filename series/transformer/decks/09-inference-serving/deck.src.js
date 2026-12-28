/* Inference Serving deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 모든 방법을 서빙 타임라인(줄 = GPU·batch 칸·노드, 가로 = 시간, 진한 칸 = prefill, 옅은 칸 = decode step), KV 메모리 지도(HBM → DRAM → SSD → 원격, 칸 = block),
 * 노드 배치도(prefill 풀 · decode 풀 · attention GPU · expert GPU, KV 전송 화살표)로 그린다. 초록(g)은 바로 앞 방법에서 바뀐 칸이다.
 * 논문마다 첫 장에 막힌 지점 · 핵심 통찰, 마지막 장에 근거 · 남은 한계를 화면 본문(NC 카드, 한 장만 받는 논문은 N4 띠)으로 둔다.
 * 계보도의 갈래 색: 비용 모델 검정, 스케줄링 초록, 메모리 파랑, MoE 병렬 호박색. 지표는 TBT로 통일한다(TPOT · ITL과 같은 지표). */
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
 * rows: [식, 단계, 줄 높이]. fig: 오른쪽 미니 그림(카드 안 좌표의 html), extra: 카드 밖에 붙일 html(표 등). MathJax는 \text 안 한글을 serif로 그리므로 본문 글꼴로 바꾸고, 글자 칸(1000)을 채우도록 크기를 맞춘다.
 * \mathclap 라벨은 식 폭 밖으로 나가므로 가장 바깥 svg만 잘라 내지 않게 한다(안쪽 svg는 늘어나는 괄호 조각이라 잘라야 한다) */
const KT = (s) => s.replace(/font-size="884px" font-family="serif"/g, 'font-size="1000px" font-family="inherit"').replace('<svg ', '<svg overflow="visible" ');
const veil = (l, t, w, h) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + h + 'px;background:var(--bg);opacity:.62;border-radius:10px"></div>';
const drv = (o) => { let y = o.top || 88; const lw = o.lw || 1060;
  const body = o.rows.map((r, i) => { const h = r[2] || 120, nx = o.rows.map((q) => q[1]).filter((b) => b > r[1]), s = Hs(r[1], inner(44, y, lw, o.z || 30, KT(r[0]), 'b5 nw'))
    + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, lw + 40, h - 4)) : ''); y += h; return s; }).join('');
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps, cues: o.cues, foot: o.foot,
    body: cardS({ x: 120, y: 352, w: o.nar ? 1180 : (o.w || 1680), h: 588, d: .2, cls: 'gl', head: o.head }, body + (o.nar ? '' : (o.fig || ''))) + (o.nar ? NC(1325, 352, 475, 588, o.nar) : '') + (o.extra || '') }); };
/* 논문 서사 부품: 첫 장에 막힌 지점(p) · 핵심 통찰(i), 마지막 장에 근거(e) · 남은 한계(l)를 화면 본문으로 둔다(Speculative Decoding deck과 같음).
 * nar가 있는 유도 장은 식 카드를 1180 폭으로 줄이고 오른쪽 NC 카드에 서사를 둔다. 글 높이는 글자 폭 근사(textW)로 줄 수를 어림한다.
 * NC는 세로 카드이고 카드 높이에 맞는 가장 큰 글자(22 → 19px)를 고른다. N4는 한 장만 받는 논문의 2×2 띠로 무대 아래(y = 940)에 붙고 top을 돌려준다 */
const NAR = { p: '막힌 지점', i: '핵심 통찰', e: '근거', l: '남은 한계' };
const nH = (h, w, z) => { z = z || 19; return 30 + Math.max(1, Math.ceil(textW(h.replace(/<[^>]+>/g, ''), z) * 1.06 / w)) * z * 1.45; };
const nItem = (x, y, w, it, z) => inner(x, y, w, 17, NAR[it[0]], 'b8 g') + inner(x, y + 30, w, z || 19, it[1], 'b5');
const NC = (x, y, w, h, items, d) => { const need = (z) => items.reduce((a, it) => a + nH(it[1], w - 60, z) + 36, 26);
  const z = [22, 21, 20].find((v) => need(v) <= h - 30) || 19; let t = 26, s = '';
  items.forEach((it, k) => { if (k) { s += hr(t); t += 22; } s += nItem(30, t, w - 60, it, z); t += nH(it[1], w - 60, z) + 14; }); return cardS({ x, y, w, h, d: d == null ? .4 : d, cls: 'gl' }, s); };
const N4 = (items, d) => { const w = 780, a = Math.max(nH(items[0][1], w), nH(items[2][1], w)), b = Math.max(nH(items[1][1], w), nH(items[3][1], w)), h = 22 + a + 34 + b + 16, top = 940 - h;
  const s = '<div class="abs" style="left:840px;top:18px;bottom:18px;border-left:1.5px solid var(--line)"></div>' + hr(22 + a + 14)
    + nItem(30, 22, w, items[0]) + nItem(30, 22 + a + 34, w, items[1]) + nItem(870, 22, w, items[2]) + nItem(870, 22 + a + 34, w, items[3]);
  return { top, html: cardS({ x: 120, y: top, w: 1680, h, d: d == null ? .5 : d, cls: 'gl' }, s) }; };
/* 논문 마지막 장: 왼쪽 그림 카드(1180 폭), 오른쪽 근거 · 남은 한계 카드 */
const evid = (o) => slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, steps: o.steps, cues: o.cues || [], foot: o.foot,
  body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: o.head }, o.fig) + NC(1325, 352, 475, 588, o.nar) });
/* 카드 안 SVG를 k배로 줄여 두는 부품(좌표는 원래 크기 기준) */
const svs = (l, t, w, h, k, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + (w * k).toFixed(0) + '" height="' + (h * k).toFixed(0) + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';


/* 단계(steps) 부품: b번째 → 에서 나타난다. 앞 단계 그림은 그대로 남으므로 시간축은 열을 하나씩 더하는 방식으로 그린다 */
const Gs = (b, s, d) => '<g data-b="' + b + '" class="fade" style="--d:' + (d || 0).toFixed(2) + 's">' + s + '</g>';
const Hs = (b, html) => '<div data-b="' + b + '" class="fade">' + html + '</div>';
/* 카드 안에 SVG를 두는 부품 */
const sv = (l, t, w, h, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 값 하나를 적은 칸: v는 0~1 농도, txt는 칸 안 숫자 */
const cell = (x, y, w, h, v, txt, c, edge) => '<rect x="' + x + '" y="' + y + '" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="3" style="fill:' + (c || NEW) + ';fill-opacity:' + Math.max(.05, v).toFixed(2) + (edge ? ';stroke:' + edge + ';stroke-width:2.5' : '') + '"/>' + (txt == null ? '' : T(x + w / 2 - 1, y + h / 2 + 5, txt, { z: 15, b: 700, c: v > .55 ? 'bg' : 'ink' }));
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

/* 굵기가 바이트를 뜻하는 화살표. 머리 크기는 굵기에 맞춰 키운다 */
const ARw = (x1, y1, x2, y2, c, w) => { const a = Math.atan2(y2 - y1, x2 - x1), hl = Math.max(16, w * 1.7), hw = Math.max(9, w * 1.2), bx = x2 - hl * Math.cos(a), by = y2 - hl * Math.sin(a), px = -Math.sin(a) * hw, py = Math.cos(a) * hw;
  return L(x1, y1, bx, by, 'stroke:' + c + ';stroke-width:' + w) + '<polygon points="' + x2 + ',' + y2 + ' ' + (bx + px).toFixed(1) + ',' + (by + py).toFixed(1) + ' ' + (bx - px).toFixed(1) + ',' + (by - py).toFixed(1) + '" style="fill:' + c + '"/>'; };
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

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: 'batching' },
  { id: 'p3', tag: 'PART 3', name: 'prefix' },
  { id: 'p4', tag: 'PART 4', name: '섞기' },
  { id: 'p5', tag: 'PART 5', name: 'PD 분리' },
  { id: 'p6', tag: 'PART 6', name: 'KV 계층' },
  { id: 'p7', tag: 'PART 7', name: '대규모 EP' },
  { id: 'p8', tag: 'PART 8', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];

/* ---------- 이 deck의 부품 ---------- */
/* 서빙 타임라인: 줄 = GPU·batch 칸·노드, 가로 = 시간. segs [줄, 시작, 길이, 글, 색, 종류, 초록 테두리]
 * 종류: p = prefill(진함), d = decode step(옅음), w = 대기(점선 빈칸), x = 놀고 있는 칸(점선 회색) */
const tl = (o) => { const lw = o.lw || 150, u = o.u || 60, rh = o.rh || 40, g = o.g || 10, H = o.lanes.length * (rh + g); let s = '';
  o.lanes.forEach((nm, i) => { const y = i * (rh + g); s += ML(lw - 12, y + rh / 2 + 6, [nm], { a: 'end', z: 16, b: 700, c: 'mute' }) + L(lw, y + rh + g / 2, lw + o.T * u, y + rh + g / 2, 'stroke:var(--line);stroke-width:1'); });
  o.segs.forEach((q) => { const k = q[5] || 'p', c = q[4] || 'var(--mute)', x = lw + q[1] * u + 1.5, y = q[0] * (rh + g), w = q[2] * u - 3, dash = k === 'w' || k === 'x';
    s += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + rh + '" rx="5" style="fill:' + (k === 'x' ? 'var(--soft)' : c) + ';fill-opacity:' + (k === 'x' ? 1 : k === 'p' ? .85 : k === 'd' ? .35 : 0) + ';stroke:' + (q[6] ? NEW : dash ? 'var(--mute)' : c) + ';stroke-width:' + (q[6] ? 4 : 2) + (dash ? ';stroke-dasharray:6 4' : '') + '"/>'
      + (q[3] ? ML(x + w / 2, y + rh / 2 + 6, [q[3]], { z: o.z || 15, b: 800, c: k === 'p' ? 'bg' : dash ? 'mute' : 'ink' }) : ''); });
  if (o.ax) { s += L(lw, H, lw + o.T * u, H, 'stroke:var(--mute);stroke-width:1.5'); o.ax.forEach((t) => { s += L(lw + t[0] * u, H - 4, lw + t[0] * u, H + 4, 'stroke:var(--mute);stroke-width:1.5') + T(lw + t[0] * u, H + 24, t[1], { z: 15, b: 600, c: 'mute' }); }); }
  (o.marks || []).forEach((m) => { const x = lw + m[0] * u; s += L(x, -6, x, H - g / 2, 'stroke:' + (m[2] || 'var(--ink)') + ';stroke-width:2;stroke-dasharray:5 4') + T(x + 6, -12, m[1], { a: 'start', z: 15, b: 800, c: m[3] || 'ink' }); });
  return s; };
/* 노드 배치도의 상자: c가 초록이면 바뀐 자리 */
const nb = (x, y, w, h, t1, t2, c) => B(x, y, w, h, c || 'var(--soft2)', c === NEW ? 'var(--gs)' : c === BLUE ? 'var(--bs)' : c === SUB ? 'var(--soft)' : 'var(--card)', 10)
  + ML(x + w / 2, y + (t2 ? h / 2 - 4 : h / 2 + 7), [].concat(t1), { z: 19, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : c === BLUE ? 'blue' : 'ink' }) + (t2 ? ML(x + w / 2, y + h / 2 + 22, [].concat(t2), { z: 15, b: 600, c: 'mute' }) : '');
/* GPU 칸 n개: cols칸씩 줄바꿈 */
const gpus = (n, cols, cs, c, op) => { let s = ''; for (let k = 0; k < n; k++) s += '<rect x="' + (k % cols) * (cs + 3) + '" y="' + Math.floor(k / cols) * (cs + 3) + '" width="' + cs + '" height="' + cs + '" rx="3" style="fill:' + c + ';fill-opacity:' + (op || .75) + '"/>'; return s; };
/* 유도 장 오른쪽의 작은 카드 두 개 */
const fig2 = (x, w, a, b) => at(x, 110, cardS({ x: 0, y: 0, w, h: 200, d: .3, head: a[0] }, inner(24, 80, w - 48, 20, a[1], 'b5'))
  + cardS({ x: 0, y: 226, w, h: 200, d: .4, cls: 'gl', head: b[0] }, inner(24, 80, w - 48, 20, b[1], 'b5')));
const hr = (t) => '<div class="abs" style="left:30px;right:30px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
/* 예시 모델(이 deck 공통): P = 8B 파라미터 BF16 = 16 GB, 층 32, KV head 8, head 차원 128 → token당 KV κ = 128 KiB. H100 SXM: 989 TFLOPS, 3.35 TB/s */
const EX = '예시 모델: 파라미터 P = 8B(BF16 16 GB), 층 32 · KV head 8 · head 차원 128, ' + tex(String.raw`\kappa = 2\cdot 32\cdot 8\cdot 128\cdot 2 = 131{,}072`) + ' B. H100 SXM: BF16 dense 989 TFLOPS, HBM 3.35 TB/s(NVIDIA 제품 페이지)';

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 요청 하나가 지나는 serving 경로: 가운데 띠는 요청 경로(도착 → 라우터 → 스케줄러 → prefill → KV 전송 → decode → 응답),
 * 위 띠는 두 단계의 층마다 있는 MoE 층(일부 모델), 아래 띠는 KV 메모리(prefix tree, HBM의 KV block, DRAM · SSD · 원격).
 * 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  attn: [420, 122, 150, 44, 'attention DP', [7], 1], ep: [700, 122, 150, 44, 'expert EP', [7], 1],
  arr: [110, 246, 90, 48, '요청'], route: [228, 246, 128, 48, '라우터', [5, 6], 1], sched: [384, 246, 128, 48, '스케줄러', [2, 3, 4, 7]],
  prefill: [540, 246, 128, 48, 'prefill', [4, 5, 7]], kvx: [696, 246, 128, 48, 'KV 전송', [5, 6], 1], decode: [852, 246, 128, 48, 'decode', [5, 7]], resp: [1030, 246, 110, 48, '응답'],
  prefix: [384, 410, 128, 48, 'prefix tree', [3], 1], hbm: [540, 410, 440, 48, 'HBM의 KV block', [2]], tier: [540, 492, 440, 44, 'DRAM · SSD · 원격', [6, 7], 1] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~7: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 batching', 'iteration 단위 batch, KV block'], [3, 'PART 3 prefix', '끝난 요청의 KV를 radix tree에'], [4, 'PART 4 섞기', 'prefill chunk를 decode batch에'],
    [5, 'PART 5 PD 분리', '단계별 GPU 풀, KV 전송, 라우터'], [6, 'PART 6 KV 계층', 'DRAM · SSD · 원격 KV pool'], [7, 'PART 7 대규모 EP', 'attention DP + Wide EP, AFD']],
  2: [['Orca', ['sched'], 'iteration마다 batch를 다시 짬'], ['PagedAttention', ['hbm'], 'KV를 block과 block table로']],
  3: [['RadixAttention', ['prefix', 'sched'], 'KV를 tree에 남기고 최장 일치 우선']],
  4: [['Sarathi', ['sched', 'prefill'], 'prefill chunk를 decode batch에 얹음'], ['Sarathi-Serve', ['sched'], 'token 예산 τ 안에서만 prefill']],
  5: [['Splitwise', ['route', 'prefill', 'kvx', 'decode'], '두 단계를 다른 GPU 풀로'], ['DistServe', ['prefill', 'decode'], '단계별 GPU 수 · 병렬을 따로'], ['Dynamo · NIXL', ['route', 'kvx'], 'KV-aware 라우팅, NIXL 전송']],
  6: [['Mooncake', ['route', 'tier'], 'KV pool을 보고 노드 고름, 조기 거절'], ['LMCache', ['tier', 'kvx'], '256-token chunk로 엔진 밖 계층에']],
  7: [['DeepSeek 배포', ['prefill', 'decode', 'attn', 'ep'], 'P · D 단위 분리, DP + EP'], ['SGLang large-scale EP', ['attn', 'ep'], 'DP attention, EP 288칸 오픈 재현'], ['MegaScale-Infer', ['attn', 'ep'], 'attention · FFN을 다른 GPU에'], ['DeepInfer', ['sched', 'tier', 'ep'], 'Wide EP, 시간 예산 chunk, 3FS KV']] };
/* 고정 선: 요청이 가운데 띠를 왼쪽에서 오른쪽으로 지나고, prefill은 KV를 쓰고 decode는 읽는다. MoE 층은 두 단계의 층 안에 있다(점선) */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5'),
    lb = (x, y, t) => T(x, y, t, { a: 'start', z: 14, b: 700, c: 'mute' }), band = (y, h, a, b) => B(-10, y, 1255, h, 'var(--line)', 'var(--soft)', 16) + T(45, y + h / 2 - 2, a, { z: 18, b: 800, c: 'mute' }) + T(45, y + h / 2 + 22, b, { z: 14, b: 700, c: 'mute' });
  return band(90, 96, 'MoE 층', '일부 모델') + band(206, 118, '요청', '경로') + band(360, 200, 'KV', '메모리')
    + ar(571, 138, 699, 138) + ar(699, 152, 571, 152) + T(635, 128, 'all-to-all', { z: 14, b: 700, c: 'mute' }) + lb(1000, 150, 'prefill · decode의 층마다') + dl(560, 245, 560, 187) + dl(870, 245, 870, 187)
    + [[200, 227], [356, 383], [512, 539], [668, 695], [824, 851], [980, 1029]].map(([a, b]) => ar(a, 270, b, 270)).join('') + lb(1000, 316, 'decode는 출력 token마다 반복')
    + ar(448, 409, 448, 295) + lb(458, 352, 'prefix 조회') + ar(580, 295, 580, 409) + lb(590, 352, 'KV 쓰기') + ar(890, 409, 890, 295) + lb(900, 352, 'KV 읽기')
    + ar(740, 459, 740, 491) + ar(780, 491, 780, 459) + lb(792, 480, '내림 · 올림'); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1280, ny: 325, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 방법이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음. 요청 하나가 지나는 serving 경로의 개념도이고 decode는 출력 token마다 반복.',
    '초록 테두리 = 이 PART의 방법이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음. 요청 하나가 지나는 serving 경로의 개념도.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Inference Serving', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Inference<br>Serving')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'KV cache에서 PagedAttention · PD 분리 · Wide EP까지 · 갈래 3개') });

/* ---------- PART 1 개요 ---------- */
{
  const K1 = [['batching · 메모리', 'Orca → PagedAttention', 'iteration 단위 batch, block 단위 KV'], ['prefix 재사용', 'RadixAttention', '끝난 요청의 KV를 tree에 남김'], ['prefill · decode 섞기', 'Sarathi → Sarathi-Serve', 'prefill chunk를 decode batch에 얹음']];
  const K2 = [['PD 분리', 'Splitwise · DistServe → Dynamo', '두 단계를 다른 GPU 풀로'], ['KV 계층', 'Mooncake · LMCache', 'KV를 DRAM · SSD · 원격에 둠'], ['대규모 EP', 'DeepSeek → SGLang · MegaScale · DeepInfer', 'attention DP + Wide EP, attention · FFN 분리']];
  const cd = (k, x, y, w, h, gl, d) => cardS({ x, y, w, h, d, cls: gl ? 'gl' : '', head: k[0] }, inner(30, 82, w - 60, 22, k[1], 'b8') + inner(30, 150, w - 60, 21, k[2], gl ? 'b7 g' : 'b5 m'));
  slides.push({ part: 'p1', sub: '결론', title: '서빙 계보는 prefill(연산)과 decode(메모리)의 반대 병목을\n**한 GPU에서 섞는 답과 GPU를 나누는 답으로** 풀어 왔습니다', short: '결론', cues: [cue('읽는 법', 'Sarathi-Serve(2024-03)와 Splitwise(2023-11) · DistServe(2024-01)는 같은 시기에 나와 서로의 한계를 지목합니다. 두 줄은 순서가 아니라 같은 문제에 대한 두 답입니다')],
    body: inner(120, 348, 1680, 20, '2022~2024 · 한 GPU 안에서 batch와 KV 메모리를 다시 짬', 'b8 m') + K1.map((k, i) => cd(k, 120 + i * 570, 390, 540, 200, false, .2 + i * .1)).join('')
      + inner(120, 652, 1680, 20, '2023~2026 · 단계 · KV · expert를 다른 GPU와 저장소로 나눔', 'b8 g') + K2.map((k, i) => cd(k, 120 + i * 570, 700, 540, 200, true, .5 + i * .1)).join('') });
}
/* 동기 ①: KV cache */
{
  const gr = (kind) => grid({ nr: 4, nc: 4, cw: 84, ch: 52, rl: ['step 1', 'step 2', 'step 3', 'step 4'], cl: [tex(String.raw`x_1`), tex(String.raw`x_2`), tex(String.raw`x_3`), tex(String.raw`x_4`)],
    f: (i, j) => j > i ? {} : kind ? (j === i ? { c: NEW, o: .75, t: '계산', tc: 'bg' } : { c: 'var(--mute)', o: .25, t: '읽기' }) : { c: SUB, o: .75, t: '계산', tc: 'bg' } });
  const bars = hbar(160, 0, 220, 50, 16, 17.2, 'var(--ink)', '가중치', '16 GB') + hbar(160, 76, 220, 50, 17.2, 17.2, SUB, 'KV cache', '17.2 GB');
  slides.push({ part: 'p1', sub: '왜 필요한가 ① KV cache', short: '동기: KV cache',
    title: 'KV cache는 재계산 대신 저장을 택해 요청 64개면\n**KV 17.2 GB가 가중치 16 GB보다** 커집니다',
    cues: [cue('다른 deck', 'MQA가 정량화한 decode의 KV 읽기 병목과 KV 축소는 KV Sharing / Compression deck이 다룹니다')],
    foot: foot(EX + '. 요청 64개 × 문맥 2,048 token: ' + tex(String.raw`64\cdot 2048\cdot 131072 = 17.2`) + ' GB. 출발점: Attention Is All You Need, 2017, arXiv:1706.03762.'),
    body: cardS({ x: 120, y: 352, w: 1080, h: 588, d: .2, head: 'step마다 과거 token의 K·V를 어떻게 얻나?' }, sv(150, 120, 400, 240, gr(0)) + sv(620, 120, 400, 240, gr(1))
        + inner(80, 400, 420, 20, '재계산: step t에 K·V t개 계산', 'b8 am') + inner(560, 400, 460, 20, 'KV cache: 1개 계산, t − 1개 읽기', 'b8 g')
        + inner(80, 470, 940, 20, '저장한 K·V는 요청이 끝날 때까지 HBM에 남습니다', 'b5 m'))
      + cardS({ x: 1225, y: 352, w: 575, h: 588, d: .4, cls: 'gl', head: 'HBM 80 GB 안에서 누가 더 큰가?' }, at(30, 100, tx(tex(String.raw`\kappa = \underbrace{2}_{K,V}\cdot L \cdot h_{kv}\cdot d_h \cdot 2\text{ B} = 128\text{ KiB}`), 24))
        + sv(30, 230, 520, 140, bars) + inner(30, 410, 510, 20, '요청 수 × 문맥 길이만큼 자라는 KV가 <b class="g">batch 크기를 정합니다</b>', 'b5')) });
}
drv({ part: 'p1', sub: 'Efficiently Scaling: 유도', short: '비용 모델 유도', steps: 2,
  title: '분할과 batch를 계산으로 고르려 step을 연산 · 바이트로 나누면\n**prefill은 n, decode는 b가** 산술 강도입니다',
  head: '한 forward step은 연산과 HBM 읽기 중 무엇에 묶이나?',
  rows: [[tex(String.raw`T_{\text{step}} \approx \max\Big(\dfrac{\text{FLOP}}{F},\ \dfrac{\text{Byte}}{BW}\Big),\qquad \dfrac{F}{BW} = \dfrac{989}{3.35} = 295\ \text{FLOP/B}`), 0, 120],
    [tex(String.raw`\text{prefill } n\text{ token: } \dfrac{\text{FLOP}}{\text{Byte}} \approx \dfrac{2Pn}{2P} = \class{g}{n}\qquad(\text{가중치 한 번 읽고 } n\text{번 사용})`), 1, 110],
    [tex(String.raw`\text{decode batch } b: \dfrac{\text{FLOP}}{\text{Byte}} \approx \dfrac{2Pb}{2P + \underbrace{\class{g}{b\,s\,\kappa}}_{\text{KV 읽기}}}\ <\ b`), 2, 150]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', '500B급 dense 모델은 칩 하나에 들어가지 않고, 생성은 token마다 순차라 학습보다 병렬화가 어려움. batch 512 · 문맥 2,048이면 KV가 <b class="am">3 TB</b>로 파라미터의 3배'],
    ['i', 'step 시간을 가중치 · KV 읽기와 2N FLOP 연산으로 나눈 해석 모델이 있으면, 지연 · 처리량 목표마다 <b class="g">분할과 batch를 계산으로</b> 고를 수 있음']],
  foot: foot(paper('Efficiently Scaling Transformer Inference', 2022, '2211.05102') + '. P: 파라미터 수(BF16 2 B), s: 문맥 길이, κ: token당 KV 바이트. attention FLOP 생략. F, BW: H100 SXM 값.') });
{
  const x0 = 90, y0 = 30, w = 560, h = 380, l2 = Math.log2, X = (v) => x0 + (l2(v) + 1) / 13 * w, Y = (v) => y0 + h - v / 1000 * h;
  let s = axes(x0, y0, w, h, [[0.5, '0.5'], [2, '2'], [8, '8'], [32, '32'], [128, '128'], [512, '512'], [2048, '2048']], [[0, '0'], [250, '250'], [500, '500'], [750, '750'], [1000, '1000']], X, Y, '산술 강도 (FLOP / B, 로그 눈금)', '도달 가능 TFLOPS');
  const pts = []; for (let k = 0; k <= 130; k++) { const v = Math.pow(2, -1 + k * .1); pts.push([X(v), Y(Math.min(989, 3.35 * v))]); }
  s += poly(pts, 'var(--ink)', 4) + L(X(295), Y(989), X(295), Y(0), 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5') + T(X(295) + 8, Y(500), '꺾임점 295', { a: 'start', z: 16, b: 700, c: 'mute' })
    + dot(X(1), Y(3.35), SUB, 9) + T(X(1) + 8, Y(3.35) - 22, 'decode b = 1: 강도 1', { a: 'start', z: 17, b: 800, c: 'amber' })
    + dot(X(30.9), Y(103.5), SUB, 9) + T(X(30.9) - 6, Y(103.5) - 56, 'decode b = 64: 30.9', { a: 'end', z: 17, b: 800, c: 'amber' })
    + dot(X(2048), Y(989), NEW, 9) + T(X(2048), Y(989) + 34, 'prefill 2,048', { a: 'end', z: 17, b: 800, c: 'g' });
  const tb = T(0, 18, 'prefill 2,048 token', { a: 'start', z: 18, b: 800, c: 'g' }) + hbar(110, 34, 210, 40, 33.1, 33.1, NEW, '연산', '33.1 ms') + hbar(110, 84, 210, 40, 4.78, 33.1, 'var(--mute)', '바이트', '4.78 ms')
    + T(0, 172, 'decode b = 1', { a: 'start', z: 18, b: 800, c: 'amber' }) + hbar(110, 188, 210, 40, .0162, 33.1, 'var(--mute)', '연산', '0.016 ms') + hbar(110, 238, 210, 40, 4.78, 33.1, SUB, '바이트', '4.78 ms');
  evid({ part: 'p1', sub: 'Efficiently Scaling: 두 단계와 근거', short: 'ES 근거',
    title: 'decode 1 token은 가중치 읽기 4.78 ms에 묶여\n**같은 batch 512에서도 MFU가 prefill 76%, decode 33%**입니다',
    head: '두 단계는 roofline 어디에 놓이고 step 하나에 얼마 걸리나?',
    fig: sv(20, 80, 680, 480, s) + sv(720, 110, 440, 300, tb),
    nar: [['e', '통제 비교(PaLM 540B, TPU v4 64개): KV에 메모리 30%를 줄 때 MQA를 head 대신 batch로 나누면 최대 문맥이 <b class="g">최대 32배</b>. 같은 64칩 구성표의 MFU는 prefill batch 512 76%, decode batch 512 33%, 저지연 decode batch 64 14%'],
      ['l', 'dense Transformer는 FLOP 수와 칩 간 통신량이 근본 한계이고, 원문은 <b class="am">MoE 같은 sparsity</b>와 adaptive computation을 다음 후보로 꼽음']],
    foot: foot(EX + '. 연산 ' + tex(String.raw`2\cdot 8\text{B}\cdot 2048/989\text{T} = 33.1`) + ' ms, decode 연산 ' + tex(String.raw`2\cdot 8\text{B}/989\text{T} = 0.016`) + ' ms, 바이트 ' + tex(String.raw`16\text{ GB}/3.35\text{ TB/s} = 4.78`) + ' ms. b = 64, s = 2,048: ' + tex(String.raw`2\cdot 8\text{B}\cdot 64/(16 + 17.2)\text{ GB} = 30.9`) + '. 근거: 원문 Table 1 · Table 2, §7.') });
}
/* 계보도: 열 = 갈래, 줄은 대략 시간순. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 부품 · 통념 · 외부 출처에서 온 문제는 점선 상자(출처 + 막힌 지점)에서 점선 화살표로 잇는다. '채택'은 앞 방법을 부품으로 그대로 쓴 관계라 한계를 잇지 않는다 */
{
  const X = [0, 284, 568, 852, 1136, 1420], W = 258, H = 40, P = 68, Yr = (r) => 4 + r * P;
  const ST = { root: ['var(--ink)', 'var(--soft)'], sch: [NEW, 'var(--gs)'], mem: [BLUE, 'var(--bs)'], moe: [SUB, 'var(--soft)'] };
  const N = {}, node = (id, c, r, name, sub, k) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 18, name, { z: 16.5, b: 800 }) + T(x + W / 2, y + 35, sub, { z: 13, b: 500, c: 'mute' }); };
  const tag = (id, c, r, src, lim) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, 'var(--mute)', 'none', 10, true) + T(x + W / 2, y + 17, src, { z: 14, b: 800, c: 'mute' }) + T(x + W / 2, y + 34, lim, { z: 13, b: 600, c: 'mute' }); };
  let s = [['AI', 0, 0, 'Attention Is All You Need', '2017 · K·V를 캐시', 'root'], ['ES', 0, 1, 'Efficiently Scaling', '2022-11 · 비용 모델 · 분할', 'root'],
    ['OR', 1, 3, 'Orca', '2022-07 · iteration 단위 batch', 'sch'], ['SA', 1, 4, 'Sarathi', '2023-08 · chunk + piggyback', 'sch'], ['SS', 1, 5, 'Sarathi-Serve', '2024-03 · 토큰 예산 · stall-free', 'sch'],
    ['PD', 2, 5, 'Splitwise · DistServe', '2023-11 · 2024-01 · PD 분리', 'sch'], ['DY', 2, 7, 'Dynamo · NIXL', '2025 · 엔진 밖 PD · 라우팅', 'sch'],
    ['PA', 3, 4, 'PagedAttention', '2023 · block + block table', 'mem'], ['RA', 3, 5, 'RadixAttention', '2023 · prefix tree 재사용', 'mem'], ['MC', 3, 6, 'Mooncake', '2024 · 클러스터 KV pool', 'mem'], ['LM', 4, 6, 'LMCache', '2025 · 엔진 밖 KV 계층', 'mem'],
    ['DS', 5, 5, 'DeepSeek-V3 배포', '2024-12 · 2025-02 · DP + EP', 'moe'], ['SG', 5, 6, 'SGLang large-scale EP', '2025-05 · 96×H100 재현', 'moe'], ['MS', 5, 7, 'MegaScale-Infer', '2025-04 · attention · FFN 분리', 'moe'], ['DI', 5, 8, 'DeepInfer', '2026 · E/P/D + Wide EP', 'moe']].map((a) => node.apply(null, a)).join('');
  s += tag('tMQ', 1, 0, '부품: MQA (2019)', 'KV head 1개') + tag('tTR', 1, 2, '외부: 요청 단위 batching', 'Triton + FasterTransformer')
    + tag('tMC', 3, 7, '통념 (Mooncake §7)', '모든 요청을 처리한다고 가정') + tag('tMS', 4, 7, '통념 (MegaScale-Infer §1)', 'MoE는 계산이 적어 서빙도 쌈');
  const EL = (x, y, t, a) => T(x, y, t, { a: a || 'start', z: 14, b: 700, c: 'mute' });
  const ax = (id) => N[id].x + 44, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, band = (a, b) => (bot(a) + N[b].y) / 2 + 5;
  const ln = (pts, c, dash) => '<path d="M' + pts.map((p) => p.join(' ')).join(' L') + '" style="fill:none;stroke:' + c + ';stroke-width:' + (dash ? 2 : 2.2) + (dash ? ';stroke-dasharray:6 4' : '') + '"/>';
  const V = (a, b, c, lab, ly) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + (lab ? EL(ax(a) + 10, ly || band(a, b), lab) : '');
  const D = (pts) => { const n = pts.length, a = pts[n - 2], b = pts[n - 1], dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]), m = [b[0] - dx * 11, b[1] - dy * 11];
    return ln(pts.slice(0, -1).concat([m]), 'var(--mute)', 1) + AR(m[0], m[1], b[0], b[1], 'var(--mute)', 2); };
  /* 꺾인 실선 화살표: 마지막 구간에 머리 */
  const E = (pts, c) => ln(pts.slice(0, -1), c) + AR(pts[pts.length - 2][0], pts[pts.length - 2][1], pts[pts.length - 1][0], pts[pts.length - 1][1], c, 2.2);
  const e = V('AI', 'ES', 'var(--ink)', 'KV가 요청 수 × 문맥만큼 커짐')
    + D([[ax('tMQ'), bot('tMQ')], [ax('tMQ'), cy('ES') - 8], [N.ES.x + W + 1, cy('ES') - 8]])
    + E([[N.ES.x + W, cy('ES') + 8], [ax('DS'), cy('ES') + 8], [ax('DS'), N.DS.y - 1]], 'var(--ink)') + EL(600, cy('ES') + 30, 'dense는 FLOP · 통신이 한계, 다음 후보는 MoE')
    + D([[ax('tTR'), bot('tTR')], [ax('OR'), N.OR.y - 1]])
    + E([[N.OR.x + W, cy('OR') + 6], [ax('PA'), cy('OR') + 6], [ax('PA'), N.PA.y - 1]], NEW) + EL(560, cy('OR') - 6, '요청마다 max_tokens만큼 KV를 미리 예약')
    + V('OR', 'SA', NEW, 'decode만 도는 iteration은 연산이 놂 (Sarathi 지적)')
    + V('SA', 'SS', NEW, '처리량만 최적화, 지연은 다음 과제')
    + E([[N.SA.x + W, cy('SA')], [ax('PD'), cy('SA')], [ax('PD'), N.PD.y - 1]], NEW) + EL(ax('PD') + 10, cy('SA') + 5, '섞으면 prefill이 decode를 막음')
    + V('PD', 'DY', NEW, '채택: PD 분리를 엔진 밖에서', N.DY.y - 8)
    + E([[N.PD.x + 220, bot('PD')], [N.PD.x + 220, cy('MC')], [N.MC.x - 1, cy('MC')]], NEW) + EL(N.PD.x + 212, cy('MC') - 8, '채택: PD 분리', 'end')
    + V('PA', 'RA', BLUE, '미리 정한 prefix만 공유, 턴 사이 KV 미보존')
    + E([[N.RA.x + W, cy('RA')], [ax('LM'), cy('RA')], [ax('LM'), N.LM.y - 1]], BLUE) + EL(ax('LM') + 10, cy('RA') + 5, 'DRAM · Disk 확장은 과제')
    + D([[ax('tMC'), N.tMC.y], [ax('MC'), bot('MC') + 1]])
    + V('DS', 'SG', SUB, '설계만 공개, 오픈 구현은 처리량 미달')
    + D([[N.tMS.x + W, cy('tMS')], [N.MS.x - 1, cy('MS')]])
    + E([[N.DS.x + W, cy('DS')], [N.DS.x + W + 18, cy('DS')], [N.DS.x + W + 18, cy('DI')], [N.DI.x + W + 1, cy('DI')]], SUB) + EL(N.DS.x + W + 8, N.DI.y - 8, '채택: attention DP · EP', 'end');
  const LG = [['root', '비용 모델'], ['sch', '스케줄링 · PD 분리'], ['mem', '메모리 · KV 계층'], ['moe', 'MoE 병렬']];
  const lg = LG.map((g, i) => B(i * 300, 616, 28, 24, ST[g[0]][0], ST[g[0]][1], 6) + T(38 + i * 300, 635, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + B(1200, 616, 28, 24, 'var(--mute)', 'none', 6, true) + T(1238, 635, '점선: 부품 · 통념 · 외부 출처', { a: 'start', z: 17, b: 600 })
    + T(0, 672, '같은 갈래의 선택 논문 · 스케줄링: TetriInfer · Llumnix · NanoFlow · POD-Attention · PPD · prefill deflection\u2003\u2003MoE 병렬: Step-3 AFD · CloudMatrix384 · DWDP · llm-d · EvoDP', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(0, 698, '메모리: CacheGen · CacheBlend · Marconi · Strata · DualPath · vLLM V4 KV 관리 · agentic KV 계층(TripleKV 등)', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 논문이 남긴 한계(화살표 라벨)를 다음 논문이 풀며\n**스케줄링 · 메모리 · MoE 병렬 세 갈래가** 클러스터로 퍼졌습니다', short: '계보도',
    cues: [cue('읽는 법', '열은 갈래입니다. "채택"은 앞 방법을 부품으로 그대로 쓴 관계라 한계를 잇는 화살표가 아닙니다')],
    body: svg(120, 318, 1680, 714, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const t1 = tl({ lanes: ['GPU 0', 'GPU 1'], T: 9, u: 76, rh: 50, g: 16, lw: 80, segs: [[0, 0, 2, 'A', 'var(--ink)', 'p'], [0, 2, 1, 'a', 'var(--ink)', 'd'], [0, 3, 1, 'a', 'var(--ink)', 'd'], [0, 4, 1, 'a', 'var(--ink)', 'd'], [1, 1, 3, 'B', BLUE, 'p'], [1, 4, 1, 'b', BLUE, 'd'], [1, 5, 1, 'b', BLUE, 'd', 1], [0, 5, 3, '', '', 'x']] });
  const km = grid({ nr: 4, nc: 8, cw: 50, ch: 40, g: 4, rl: ['HBM', 'DRAM', 'SSD', '원격'], f: (i, j) => i === 0 ? (j < 3 ? { c: 'var(--ink)', o: .7 } : j < 5 ? { c: BLUE, o: .7 } : {}) : i === 1 && j < 2 ? { c: SUB, o: .7, e: NEW } : i === 2 && j < 4 ? { c: SUB, o: .4 } : {} });
  const pl = nb(0, 40, 200, 80, 'prefill 풀', 'GPU 2장', 'var(--soft2)') + AR(208, 80, 300, 80, NEW, 3) + T(254, 66, 'KV', { z: 16, b: 800, c: 'g' }) + nb(304, 40, 200, 80, 'decode 풀', 'GPU 4장', 'var(--soft2)')
    + nb(560, 10, 170, 60, 'attention GPU', '', BLUE) + nb(560, 90, 170, 60, 'expert GPU', '', SUB);
  const mt = tl({ lanes: ['요청'], T: 7, u: 90, rh: 40, lw: 60, segs: [[0, 0, 1, '대기', '', 'w'], [0, 1, 2, 'prefill', 'var(--ink)', 'p'], [0, 3, 1, 't1', 'var(--ink)', 'd'], [0, 4, 1, 't2', 'var(--ink)', 'd'], [0, 5, 1, 't3', 'var(--ink)', 'd']] })
    + L(60, 70, 60 + 3 * 90, 70, 'stroke:' + NEW + ';stroke-width:3') + T(60 + 1.5 * 90, 96, 'TTFT', { z: 18, b: 800, c: 'g' }) + L(60 + 3 * 90, 70, 60 + 4 * 90, 70, 'stroke:' + SUB + ';stroke-width:3') + T(60 + 3.5 * 90, 96, 'TBT', { z: 18, b: 800, c: 'amber' });
  slides.push({ part: 'p1', sub: '통일 표기', title: '모든 방법을 타임라인 · KV 지도 · 노드 배치도에 놓고\n**바뀐 칸만 초록으로** 칠합니다', short: '통일 표기', cues: [],
    foot: foot('그림 값은 예시. TBT는 Sarathi-Serve 표기이고 DistServe의 TPOT, Dynamo의 ITL과 같은 지표입니다.'),
    body: cardS({ x: 120, y: 352, w: 820, h: 284, d: .2, head: '서빙 타임라인: 줄 = GPU, 글자 = 요청' }, sv(40, 92, 760, 140, t1) + inner(40, 228, 760, 18, '진한 칸 = prefill, 옅은 칸 = decode step, 점선 = 노는 칸', 'b5 m'))
      + cardS({ x: 965, y: 352, w: 835, h: 284, d: .3, head: 'KV 메모리 지도: 칸 = block (16 token)' }, sv(110, 86, 440, 180, km) + inner(560, 110, 250, 18, '색 = 요청<br>계층을 내려갈수록 크고 느림', 'b5 m'))
      + cardS({ x: 120, y: 656, w: 820, h: 284, d: .4, head: '노드 배치도: 풀과 KV 전송' }, sv(40, 96, 740, 160, pl))
      + cardS({ x: 965, y: 656, w: 835, h: 284, d: .5, cls: 'gl', head: '지표: TTFT · TBT · throughput · goodput' }, sv(60, 86, 720, 110, mt) + inner(40, 210, 760, 18, 'throughput = 초당 token, goodput = SLO 안에서 처리하는 요청률(DistServe 정의)', 'b5'))
  });
}
mapSlide(MAPCFG, 'p1', 0, '이 deck의 방법은 요청이 지나는 serving 경로의\n**스케줄러 · 단계 배치 · KV 메모리**를 바꿨습니다', '구조 지도');

/* ---------- PART 2 batching과 메모리 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'batching 갈래는 한 GPU 안에서\n**batch 단위와 KV 할당 단위**를 바꿨습니다', 'batching 지도');
drv({ part: 'p2', sub: 'Orca: 유도', short: 'Orca 유도', steps: 2,
  title: '요청 단위 batch는 짧은 요청도 끝까지 붙잡아 Orca는\n**iteration마다 batch를 다시 짜고 attention만** 요청별로 계산합니다',
  head: '길이가 다른 요청을 한 batch에 묶을 때 빈칸을 없애려면?',
  rows: [[tex(String.raw`\text{요청 단위: } \mathcal{B} = \{A, B, C\}\ \text{를 끝까지}\ \Rightarrow\ T_{\mathcal{B}} = \max_{i\in\mathcal{B}} \ell_i\quad(\text{짧은 요청도 대기})`), 0, 110],
    [tex(String.raw`\text{iteration 단위: } \mathcal{B}_t = \big(\mathcal{B}_{t-1} \setminus \text{끝난 요청}\big) \cup \class{g}{\text{새 요청}}`), 1, 110],
    [tex(String.raw`\underbrace{\class{g}{X \in \mathbb{R}^{(\sum_i n_i)\times H}}}_{\text{Linear · LayerNorm · GeLU}}\qquad \underbrace{\mathrm{Attn}(X_i),\ \ i \in \mathcal{B}_t}_{\text{attention만 요청별}}`), 2, 150]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Triton + FasterTransformer처럼 요청 단위로 batch를 엔진에 넘기면, 일찍 끝난 요청도 batch 전체가 끝날 때까지 반환되지 못하고 <b class="am">새 요청은 현재 batch가 끝날 때까지</b> 기다림'],
    ['i', '길이가 다른 요청의 attention은 batch할 수 없지만, attention에는 파라미터가 없어 batch해도 가중치 읽기를 아끼지 못함. 그래서 <b class="g">attention만 요청별로</b> 나눠도 손실이 작음']],
  foot: foot(ref('Orca: A Distributed Serving System for Transformer-Based Generative Models', 'https://www.usenix.org/conference/osdi22/presentation/yu') + ', 2022, OSDI. ' + tex(String.raw`\ell_i`) + ': 요청 i의 step 수, ' + tex(String.raw`n_i`) + ': 이번 iteration에 처리할 token 수(prefill 요청은 n개, decode 요청은 1개), H: hidden 차원.') });
{
  const A = 'var(--ink)', Bc = BLUE, C = SUB, D = 'var(--mute)';
  const run = (ln, st, n, lab, c, hl) => [[ln, st, 1, lab, c, 'p', hl]].concat([...Array(n).keys()].map((k) => [ln, st + 1 + k, 1, '', c, 'd', hl]));
  const s0 = tl({ lanes: ['칸 1', '칸 2', '칸 3', 'D 대기'], T: 9, u: 92, rh: 38, lw: 110, segs: [].concat(run(0, 0, 4, 'A', A), run(1, 0, 1, 'B', Bc), [[1, 2, 3, '', '', 'x']], run(2, 0, 2, 'C', C), [[2, 3, 2, '', '', 'x']], run(0, 5, 3, 'D', D), [[1, 5, 4, '', '', 'x'], [2, 5, 4, '', '', 'x'], [3, 1, 4, 'D 대기', '', 'w']]), marks: [[9, '끝 9']] });
  const s1 = tl({ lanes: ['칸 1', '칸 2', '칸 3', 'D 대기'], T: 9, u: 92, rh: 38, lw: 110, segs: [].concat(run(0, 0, 4, 'A', A), [[0, 5, 1, '', '', 'x']], run(1, 0, 1, 'B', Bc), run(1, 2, 3, 'D', D, 1), run(2, 0, 2, 'C', C), [[2, 3, 3, '', '', 'x'], [3, 1, 1, '대기', '', 'w']]), marks: [[6, '끝 6', NEW, 'g']] });
  evid({ part: 'p2', sub: 'Orca: 서빙 타임라인과 근거', short: 'Orca 근거', steps: 1,
    title: '끝난 칸에 새 요청을 바로 넣으면 예시의\n**마지막 요청이 9 step에서 6 step에** 끝납니다',
    head: '요청 넷을 batch 칸 셋에 넣으면 언제 끝나나?',
    fig: inner(40, 84, 600, 19, '요청 단위 batch', 'b8 am') + sv(40, 140, 960, 190, s0) + inner(1010, 180, 150, 19, '칸 사용률<br><b class="am">52%</b>', 'b5')
      + Hs(1, inner(40, 336, 700, 19, 'iteration 단위 batch', 'b8 g') + sv(40, 384, 960, 190, s1) + inner(1010, 424, 150, 19, '칸 사용률<br><b class="g">78%</b>', 'b5')),
    nar: [['e', '통제 비교 없음(FasterTransformer 대비 시스템 비교). GPT-3 175B, Azure A100 40GB, 중앙 정규화 지연 190 ms에서 처리량 0.185 → <b class="g">6.81 req/s(36.9배)</b>. 요청 길이가 모두 같은 trace에서도 앞섬'],
      ['l', 'scheduler가 요청마다 <b class="am">max_tokens만큼 KV를 미리 예약</b>해 출력이 짧아도 메모리를 잡아 둠. decode만 도는 iteration이 연산을 거의 못 쓴다는 점은 뒤에 Sarathi가 지적']],
    foot: foot('예시: batch 칸 3개, 요청 A · B · C · D의 길이 5 · 2 · 3 · 4 step(prefill 1 + decode), D는 step 1에 도착. 칸 사용률 = 일한 칸 14 ÷ 전체 칸: ' + tex(String.raw`14/(3\cdot 9) = 52\%`) + ', ' + tex(String.raw`14/(3\cdot 6) = 78\%`) + '. 근거: 원문 §6(Fig. 10 · 11), §4.2.') });
}
drv({ part: 'p2', sub: 'PagedAttention: 유도', short: 'Paged 유도', steps: 2,
  title: '연속 KV 예약이 메모리를 버려 PagedAttention은\n**KV를 block으로 나눠 요청당 낭비를 B 미만으로** 묶습니다',
  head: '요청마다 최대 길이만큼 미리 잡는 연속 KV의 빈칸을 줄이려면?',
  rows: [[tex(String.raw`\text{연속 할당: 낭비}_i = \underbrace{L_{\max} - n_i}_{\text{미리 잡은 빈칸}}\ +\ \text{요청 사이 외부 단편화}`), 0, 120],
    [tex(String.raw`\text{token } j\ \mapsto\ \big(\class{g}{\text{table}_i[\lfloor j/B \rfloor]},\ \ j \bmod B\big)\qquad(\text{논리 block} \to \text{물리 block})`), 1, 110],
    [tex(String.raw`\text{낭비}_i = \lceil n_i/B \rceil B - n_i\ <\ \class{g}{B},\qquad \underbrace{\text{물리 block은 아무 데나}}_{\text{외부 단편화 없음}}`), 2, 150]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Orca · FasterTransformer는 요청마다 최대 길이(예: 2,048)만큼 연속 KV를 미리 잡아, KV 메모리의 <b class="am">20.4~38.2%</b>만 실제 token을 담음. 같은 요청의 여러 sample도 KV를 공유하지 못함'],
    ['i', 'KV를 OS paging처럼 고정 크기 block으로 나누면 물리 위치가 연속일 필요가 없어, 낭비는 <b class="g">마지막 block 안</b>으로 줄고 block 단위 공유가 가능해짐(page table = block table)']],
  foot: foot(paper('Efficient Memory Management for Large Language Model Serving with PagedAttention', 2023, '2309.06180') + '. B: block 크기(token), ' + tex(String.raw`L_{\max}`) + ': 미리 잡는 최대 길이, ' + tex(String.raw`n_i`) + ': 요청 i의 현재 길이. 20.4~38.2%는 원문 Fig. 2(OPT-13B).') });
{
  const RC = ['var(--ink)', BLUE, SUB], NM = ['A', 'B', 'C'], FILL = [[16, 16, 8, 0], [16, 4, 0, 0], [7, 0, 0, 0]];
  const pc = (x, y, w, h, f, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" style="fill:var(--soft);stroke:var(--soft2);stroke-width:1.5"/>' + (f ? '<rect x="' + x + '" y="' + y + '" width="' + (w * f / 16).toFixed(1) + '" height="' + h + '" rx="4" style="fill:' + c + ';fill-opacity:.75"/>' : '') + (f ? T(f === 16 ? x + w / 2 : x + w * f / 16 + w * (1 - f / 16) / 2, y + h / 2 + 6, String(f), { z: 15, b: 800, c: f === 16 ? 'bg' : 'ink' }) : '');
  let a = ''; FILL.forEach((r, i) => { a += T(-14, i * 70 + 32, NM[i] + ' (n = ' + [40, 20, 7][i] + ')', { a: 'end', z: 17, b: 800 }); r.forEach((f, j) => { a += pc(j * 98, i * 70, 92, 50, f, RC[i]); }); });
  const PH = [[0, 0, 16], [1, 1, 16], [0, 1, 16], [2, 0, 7], [-1], [1, 1, 4], [0, 2, 8], [-1], [-1], [-1], [-1], [-1]];
  let p = ''; PH.forEach((q, k) => { const x = (k % 6) * 98, y = Math.floor(k / 6) * 100; p += q[0] < 0 ? pc(x, y, 92, 50, 0) + T(x + 46, y + 32, '빈칸', { z: 14, b: 700, c: 'mute' }) : pc(x, y, 92, 50, q[2], RC[q[0]]); p += T(x + 46, y + 70, String(k), { z: 13, b: 600, c: 'mute' }); });
  p += T(0, 236, 'A의 block table: 0 → 2 → 6', { a: 'start', z: 17, b: 800, c: 'ink' }) + T(0, 268, '빈 물리 block 6개는 다른 요청이 씀', { a: 'start', z: 16, b: 700, c: 'g' });
  slides.push({ part: 'p2', sub: 'PagedAttention: KV 메모리 지도', short: 'Paged 그림',
    title: 'block 16 token으로 나누면 예시 세 요청의\n**KV 사용률이 35%에서 70%로** 오릅니다', cues: [],
    foot: foot('예시: 요청 길이 40 · 20 · 7 token, B = 16. 칸 숫자 = 찬 token 수. 연속: ' + tex(String.raw`67/(3\cdot 64) = 35\%`) + ', paged: ' + tex(String.raw`67/(6\cdot 16) = 70\%`) + '. 물리 block 번호는 예시.'),
    body: cardS({ x: 120, y: 352, w: 820, h: 588, d: .2, head: '연속 할당: 요청마다 64 token(4 block) 예약' }, sv(240, 120, 420, 260, a) + inner(40, 440, 740, 19, '예약했지만 비어 있는 칸은 다른 요청이 쓸 수 없습니다', 'b5 m'))
      + cardS({ x: 965, y: 352, w: 835, h: 588, d: .4, cls: 'gl', head: 'paged: 물리 block 12개를 필요한 만큼' }, sv(110, 110, 600, 290, p) + inner(40, 440, 760, 19, '요청당 빈칸은 마지막 block 안에서만 생깁니다 (16 미만)', 'b5')) });
}
{
  const cl = (x, y, lab, c, o) => '<rect x="' + x + '" y="' + y + '" width="96" height="52" rx="5" style="fill:' + c + ';fill-opacity:' + (o || .7) + ';stroke:var(--soft2);stroke-width:1.5"/>' + T(x + 48, y + 33, lab, { z: 16, b: 800, c: (o || .7) > .5 ? 'bg' : 'ink' });
  const tab = (y, nm) => T(-14, y + 33, nm, { a: 'end', z: 17, b: 800 }) + [0, 1, 2].map((k) => '<rect x="' + k * 104 + '" y="' + y + '" width="96" height="52" rx="5" style="fill:var(--card);stroke:var(--mute);stroke-width:1.5"/>' + T(k * 104 + 48, y + 33, '논리 ' + k, { z: 15, b: 700 })).join('');
  const PY = 190, px = (k) => 380 + k * 120;
  let s = tab(0, '샘플 1 table') + tab(380, '샘플 2 table') + cl(px(0), PY, 'P0', 'var(--ink)') + cl(px(1), PY, 'P1', 'var(--ink)') + cl(px(2), PY, 'P2 (8)', 'var(--ink)', .4)
    + [0, 1, 2].map((k) => AR(k * 104 + 48, 54, px(k) + 48, PY - 2, 'var(--mute)', 2.5) + AR(k * 104 + 48, 378, px(k) + 48, PY + 54, 'var(--mute)', 2.5)).join('');
  s += Gs(1, cl(px(3), PY, "P2′ (9)", NEW, .8) + L(306, 62, 330, 86, 'stroke:' + SUB + ';stroke-width:4') + L(330, 62, 306, 86, 'stroke:' + SUB + ';stroke-width:4') + AR(2 * 104 + 70, 54, px(3) + 48, PY - 2, NEW, 3.5) + T(px(3) + 48, PY - 22, '복사 후 쓰기', { z: 16, b: 800, c: 'g' }));
  const rc = (b, col, vals) => vals.map((v, i) => T(col, 104 + i * 54, v, { z: 19, b: 800, c: b && i >= 2 ? 'g' : 'ink' })).join('');
  const rt = ['P0', 'P1', 'P2', "P2′"].map((n, i) => T(0, 104 + i * 54, n, { a: 'start', z: 18, b: 800 })).join('') + T(110, 50, '시작', { z: 17, b: 700, c: 'mute' }) + rc(0, 110, ['2', '2', '2', '—'])
    + Gs(1, T(230, 50, '샘플 1이 씀', { z: 17, b: 700, c: 'g' }) + rc(1, 230, ['2', '2', '1', '1']));
  evid({ part: 'p2', sub: 'PagedAttention: copy-on-write와 근거', short: 'Paged 근거', steps: 1,
    title: '샘플 둘이 prompt block을 함께 가리키다가\n**처음 쓰는 순간에만 block을** 복사합니다',
    head: 'parallel sampling 두 개가 41번째 token을 쓸 때',
    fig: svs(140, 110, 880, 440, .74, s) + inner(840, 84, 300, 17, '물리 block의 참조 수', 'b8 m') + sv(850, 100, 300, 300, rt) + inner(840, 430, 310, 19, '꽉 찬 P0 · P1은 <b class="g">끝까지 공유</b>됩니다', 'b5'),
    nar: [['e', '통제 비교: 같은 구현 위에 KV 예약 방식만 바꾼 Orca(Max · Pow2 · Oracle)와 비교해 ShareGPT에서 같은 지연의 요청률이 Oracle 대비 <b class="g">1.7~2.7배</b>, Max 대비 2.7~8배. OPT-13B · Alpaca에서 Oracle 대비 이득은 basic sampling 1.3배, beam 6에서 2.3배'],
      ['l', '간접 참조로 attention kernel 지연이 FasterTransformer보다 20~26% 늘어남. prefix 공유는 <b class="am">제공자가 미리 정한 prefix만</b> 지원하고, 대화 턴 사이 KV는 보존하지 않음']],
    foot: foot('예시: prompt 40 token = block 16 · 16 · 8, B = 16. 공유 없이 ' + tex(String.raw`2\cdot 3 = 6`) + '개, 공유 후 복사까지 4개. 근거: 원문 §6.1~§6.3, §7, §4.4.') });
}

/* ---------- PART 3 prefix 재사용 ---------- */
mapSlide(MAPCFG, 'p3', 3, 'prefix 갈래는 끝난 요청의 KV를 버리지 않고\n**tree에 남겨 다음 요청이 다시** 씁니다', 'prefix 지도');
drv({ part: 'p3', sub: 'RadixAttention: 유도', short: 'Radix 유도', steps: 2,
  title: '끝난 요청의 KV를 버려 같은 prefix를 다시 계산하던 것을\n**radix tree에 남겨 최장 일치 뒤의 token만** prefill합니다',
  head: '끝난 요청의 KV를 다음 요청이 다시 쓰려면?',
  rows: [[tex(String.raw`(k_t, v_t) = f(x_{1:t})\qquad(\text{causal: 앞 token만 봄})`), 0, 96],
    [tex(String.raw`x = \class{g}{p}\,\|\,u\ \ \Rightarrow\ \ \mathrm{KV}(x)_{1:|p|} = \mathrm{KV}(p)\qquad(\text{prefix가 같으면 KV도 같음})`), 1, 110],
    [tex(String.raw`\text{prefill token} = |x| - \underbrace{\class{g}{\max_{\text{tree 경로 } q} |\mathrm{LCP}(x, q)|}}_{\text{radix tree에서 찾은 최장 일치}}`), 2, 160]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', '기존 엔진은 요청이 끝나면 KV를 버려 few-shot · 다회차 대화 · tree-of-thought 같은 여러 생성 호출이 <b class="am">같은 prefix를 반복 계산</b>함. vLLM은 미리 정한 prefix만 공유'],
    ['i', 'KV는 앞 token에만 의존하므로 끝난 요청의 KV를 radix tree에 LRU cache로 남기면 <b class="g">공통 prefix를 자동 재사용</b>함. cache와 실행 중 요청이 메모리 pool을 같이 쓰고, 차면 참조 0인 leaf부터 축출']],
  foot: foot(paper('SGLang: Efficient Execution of Structured Language Model Programs', 2023, '2312.07104') + '. LCP: 최장 공통 prefix, ' + tex(String.raw`\|`) + ': 이어 붙이기.') });
{
  const nd = (x, y, w, lab, t, c) => B(x, y, w, 56, c, c === BLUE ? 'var(--bs)' : 'var(--soft)', 8) + T(x + w / 2, y + 26, lab, { z: 17, b: 800 }) + T(x + w / 2, y + 47, t, { z: 14, b: 600, c: 'mute' });
  const ed = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2.5');
  const root = '<circle cx="20" cy="178" r="14" style="fill:var(--mute)"/>' + T(20, 214, 'root', { z: 14, b: 700, c: 'mute' });
  const r1 = ed(34, 178, 60, 178) + nd(60, 150, 200, 'S: system', '64 token', 'var(--ink)') + ed(260, 170, 300, 100) + nd(300, 72, 130, 'Q1', '32', 'var(--ink)') + ed(430, 100, 460, 100) + nd(460, 72, 130, 'A1 (답)', '32', 'var(--ink)');
  const r2 = ed(260, 186, 300, 256) + nd(300, 228, 130, 'Q2', '32', BLUE);
  const r3 = ed(590, 100, 620, 100) + nd(620, 72, 130, 'Q3', '32', SUB);
  const ev = '<rect x="290" y="218" width="150" height="76" rx="10" style="fill:none;stroke:' + SUB + ';stroke-width:3;stroke-dasharray:7 5"/>' + T(365, 322, 'LRU 축출', { z: 17, b: 800, c: 'amber' });
  const tree = root + r1 + Gs(1, r2) + Gs(2, r3) + Gs(3, ev);
  const row = (i, nm, tot, hit, comp) => T(0, 30 + i * 70, nm, { a: 'start', z: 18, b: 800 }) + T(250, 30 + i * 70, tot, { z: 18, b: 700 }) + T(340, 30 + i * 70, hit, { z: 18, b: 800, c: 'g' }) + T(430, 30 + i * 70, comp, { z: 18, b: 800 });
  const tb = T(250, -14, 'prompt', { z: 15, b: 700, c: 'mute' }) + T(340, -14, '재사용', { z: 15, b: 700, c: 'g' }) + T(430, -14, '계산', { z: 15, b: 700, c: 'mute' })
    + row(0, 'R1 = S Q1', '96', '0', '96') + Gs(1, row(1, 'R2 = S Q2', '96', '64', '32')) + Gs(2, row(2, 'R3 = S Q1 A1 Q3', '160', '128', '32') + L(0, 205, 470, 205, 'stroke:var(--line);stroke-width:1.5') + row(3, '합', '352', '192', '160'));
  slides.push({ part: 'p3', sub: 'RadixAttention: radix tree', short: 'Radix 그림', steps: 3,
    title: 'system prompt와 대화 이력을 공유하는 요청 셋은\n**prompt 352 token 중 160 token만** 계산합니다', cues: [],
    foot: foot('예시 token 수. R3은 R1의 다음 턴(R1 prompt + 답 A1 + 새 질문 Q3). 재사용 64 = S, 128 = S + Q1 + A1. ' + tex(String.raw`96 + 32 + 32 = 160`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, head: '요청이 올 때마다 tree가 어떻게 자라고 줄어드나?' }, sv(80, 130, 900, 360, tree) + inner(40, 500, 960, 19, '간선 하나가 token 열 하나와 그 KV에 대응합니다. 색 = 노드를 만든 요청', 'b5 m'))
      + cardS({ x: 1205, y: 352, w: 595, h: 588, d: .4, cls: 'gl', head: '요청별 prefill token' }, sv(40, 140, 520, 330, tb)) });
}
{
  const X_ = BLUE, Y_ = SUB;
  const seq = (o) => tl({ lanes: ['실행 순서'], T: 4, u: 170, rh: 50, lw: 120, z: 17, segs: o.map((q, i) => [0, i, 1, q[0] + (q[1] ? ' 적중' : ' miss'), q[0][0] === 'X' ? X_ : Y_, q[1] ? 'p' : 'd', q[1]]) });
  evid({ part: 'p3', sub: 'RadixAttention: cache-aware 스케줄링과 근거', short: 'Radix 근거', steps: 1,
    title: 'prefix 하나만 담는 cache에서 최장 일치 순으로\n**줄을 세우면 적중이 0회에서 2회로** 늘어납니다',
    head: '도착 순서 X1 · Y1 · X2 · Y2를 어떤 순서로 실행하나?',
    fig: inner(60, 100, 600, 20, '도착 순서대로 (FCFS)', 'b8 am') + sv(60, 150, 860, 60, seq([['X1'], ['Y1'], ['X2'], ['Y2']])) + inner(60, 226, 900, 20, '매번 앞 prefix를 밀어냄', 'b5 m')
      + Hs(1, inner(60, 320, 600, 20, '최장 prefix 일치 우선', 'b8 g') + sv(60, 370, 860, 60, seq([['X1'], ['X2', 1], ['Y1'], ['Y2', 1]])) + inner(60, 446, 900, 20, '같은 prefix끼리 붙음', 'b5')),
    nar: [['e', '통제 비교(Llama-7B, A10G 한 장): cache 없음 · tree 없는 표 cache · FCFS · 무작위 순서로 하나씩 바꾼 ablation에서 <b class="g">모든 요소가 있어야 최고</b>(그림 값만 있음). headline은 최대 6.4배 처리량'],
      ['l', '탐욕적 cache-aware 스케줄링은 공유가 적은 요청을 <b class="am">굶길 수 있고</b>, DRAM · Disk 같은 다층 메모리로 넓히는 일은 과제로 남김']],
    foot: foot('예시: 대기열 X1 · Y1 · X2 · Y2(X · Y는 서로 다른 긴 prefix), cache는 prefix 하나만 담음. 적중 = 실행 직전 cache에 같은 prefix가 있음. 근거: 원문 §6.3(Fig. 8c), §3, §8.') });
}

/* ---------- PART 4 prefill과 decode 섞기 ---------- */
mapSlide(MAPCFG, 'p4', 4, '섞기 갈래는 스케줄러가\n**prefill을 잘라 decode batch에 얹게** 했습니다', '섞기 지도');
drv({ part: 'p4', sub: 'Sarathi: 유도', short: 'Sarathi 유도', steps: 2,
  title: 'decode만 도는 iteration은 연산이 놀아 Sarathi는\n**prefill chunk를 꺾임점(295 token)까지** 얹습니다',
  head: 'decode만 도는 iteration의 놀고 있는 연산을 쓰려면?',
  rows: [[tex(String.raw`T_{\text{iter}}(t) = \max\Big(\dfrac{2Pt}{F},\ \dfrac{2P}{BW}\Big),\qquad t = \text{이번 iteration의 token 수}`), 0, 110],
    [tex(String.raw`\text{decode만: } t = b\ \text{(작음)}\ \Rightarrow\ T_{\text{iter}} = \dfrac{2P}{BW}\qquad(\text{연산 유닛은 대부분 놂})`), 1, 110],
    [tex(String.raw`t = b + \class{g}{c},\quad b + c \le \underbrace{F/BW = 295}_{\text{꺾임점}}\ \Rightarrow\ T_{\text{iter}} = \dfrac{2P}{BW}\ \text{그대로}`), 2, 150]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'decode는 token 하나씩이라 연산을 거의 못 씀. LLaMA-13B · A6000 · batch 1에서 decode의 token당 비용이 prefill의 <b class="am">200배</b>. Orca는 iteration 단위 스케줄링이 pipeline bubble을 없앤다고 했지만 bubble이 남음'],
    ['i', 'prefill과 decode를 한 batch에 섞으면 연산 사용률이 고르게 오름. prefill을 chunk로 자르면 prefill 하나로 <b class="g">여러 혼합 batch</b>를 만들어 더 많은 decode를 얹을 수 있음(piggyback)']],
  foot: foot(paper('SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills', 2023, '2308.16369') + '. attention FLOP과 KV 바이트를 뺀 근사. F, BW: H100 SXM 값. c: 얹는 prefill chunk의 token 수.') });
{
  /* 원리 장: 같은 iteration 시간 안에 담는 token. 칸 폭 = 꺾임점 295 token(예시 모델 · H100 SXM, 근거 장과 같은 값) */
  const tw = (n) => n / 295 * 596, rl = (y, t) => T(24, y + 29, t, { a: 'start', z: 17, b: 800 }), nt = (y, t, c) => T(180, y, t, { a: 'start', z: 16, b: 700, c: c || 'mute' });
  const head = (t) => T(24, 28, t, { a: 'start', z: 18, b: 600, c: 'mute' }) + T(24, 62, '칸 폭 = 꺾임점 295 token (이만큼은 iteration 시간이 그대로)', { a: 'start', z: 15, b: 700, c: 'mute' });
  const B1 = head('iteration마다 prefill만 또는 decode만 담음') + rl(84, 'decode만') + kc(180, 84, 8, 44, 'v') + kc(192, 84, 584, 44, 'x') + T(484, 112, '빈 자리 292 token: 연산이 놂', { z: 17, b: 800, c: 'amber' })
    + nt(152, '3 token · 4.78 ms') + rl(190, 'prefill만') + kc(180, 190, 596, 44, 'v', 'prompt 1,024 token') + nt(258, '1,024 token · 16.6 ms: 꺾임점을 넘어 시간이 늘어남', 'amber');
  const A1 = head('prefill을 chunk 256으로 잘라 decode iteration에 얹음') + rl(84, 'decode + chunk') + kc(180, 84, 8, 44, 'v') + kc(192, 84, tw(256) - 4, 44, 'a', 'chunk 256') + kc(192 + tw(256), 84, 584 - tw(256), 44, 'x')
    + nt(152, '259 token · 4.78 ms 그대로', 'g') + rl(190, 'prompt 1,024') + [0, 1, 2, 3].map((i) => kc(180 + i * 151, 190, 143, 44, 'a', '3 + 256')).join('') + nt(258, 'prompt 하나가 혼합 batch 4개가 되어 decode를 얹음', 'g');
  principle({ part: 'p4', sub: 'Sarathi: iteration 구성', short: 'Sarathi 원리',
    title: 'decode iteration의 남는 연산에 prefill chunk를 얹자\n**처리량이 단계별 baseline의 1.27배로** 올랐습니다', metric: '처리량 (baseline = 1)',
    B: { h: 'baseline: prefill만 · decode만 iteration', fig: B1, v: 1, t: '1.0 (기준)' }, A: { h: 'Sarathi: decode + prefill chunk 256', fig: A1, v: 1.27, t: '1.27배' },
    keep: '같은 LLaMA-13B · A6000 · 문맥 1K 요청이고, 바뀐 것은 iteration 하나에 담는 token 구성뿐입니다',
    foot: foot('<span style="word-break:keep-all">' + paper('SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills', 2023, '2308.16369') + ' §5.2(Fig. 11). 그림은 예시 모델 · H100 SXM 계산(근거 장과 같은 값)이고 막대는 원문 LLaMA-13B · A6000 측정. decode 3개는 예시, 292 = 295 − 3. 막대는 근거 장과 같은 값이고 0에서 시작.</span>') });
}
{
  const tx0 = 220, tw = 440, tk = (v) => tx0 + v / 1100 * tw, TX = 720, TW = 230;
  const rowS = (y, lab, parts, tot, ms, c) => { let x = tx0, s = T(tx0 - 16, y + 30, lab, { a: 'end', z: 18, b: 800 });
    parts.forEach((p) => { const w = p[0] / 1100 * tw; s += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + Math.max(4, w - 2).toFixed(1) + '" height="46" rx="4" style="fill:' + p[1] + ';fill-opacity:.8"/>'; x += Math.max(4, w); });
    return s + T(Math.max(x + 12, tk(295) + 12), y + 30, tot, { a: 'start', z: 17, b: 700, c: 'mute' }) + '<rect x="' + TX + '" y="' + y + '" width="' + (ms / 16.6 * TW).toFixed(1) + '" height="46" rx="4" style="fill:' + c + ';fill-opacity:.8"/>' + T(TX + ms / 16.6 * TW + 12, y + 30, ms.toFixed(ms < 10 ? 2 : 1) + ' ms', { a: 'start', z: 18, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : 'ink' }); };
  const s = L(tk(295), -10, tk(295), 290, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 5') + T(tk(295) + 8, -14, '꺾임점 295 token', { a: 'start', z: 15, b: 700, c: 'mute' })
    + T(tx0, -46, 'iteration의 token 수', { a: 'start', z: 16, b: 700, c: 'mute' }) + T(TX, -46, 'iteration 시간', { a: 'start', z: 16, b: 700, c: 'mute' })
    + rowS(0, 'decode 3개만', [[3, 'var(--ink)']], '3', 4.78, 'var(--ink)') + rowS(100, '+ chunk 256', [[3, 'var(--ink)'], [256, NEW]], '259', 4.78, NEW) + rowS(200, '+ prompt 1,024 통째로', [[3, 'var(--ink)'], [1024, SUB]], '1,027', 16.6, SUB);
  evid({ part: 'p4', sub: 'Sarathi: token 예산과 근거', short: 'Sarathi 근거',
    title: 'decode 3개에 prefill chunk 256을 얹어도\n**iteration은 4.78 ms 그대로입니다**',
    head: '한 iteration에 token을 얼마나 담으면 시간이 늘어나나?',
    fig: sv(30, 170, 1100, 300, s),
    nar: [['e', '통제 비교(LLaMA-13B, A6000, 문맥 1K): prefill만 · decode만 도는 baseline 대비 Sarathi(chunk 256)는 처리량 <b class="g">1.27배</b>, 최선 조건의 Orca식 혼합 batch는 1.11배'],
      ['l', '처리량만 최적화해 <b class="am">지연 · 대기는 다음 과제</b>로 남김(같은 길이 요청, 3K 이하 문맥만 실험). DistServe는 chunk로 섞어도 prefill이 decode를 막는다고 지적']],
    foot: foot(EX + '. ' + tex(String.raw`2P/BW = 4.78`) + ' ms, ' + tex(String.raw`2\cdot 8\text{B}\cdot 259/989\text{T} = 4.19 < 4.78`) + ' ms, ' + tex(String.raw`2\cdot 8\text{B}\cdot 1027/989\text{T} = 16.6`) + ' ms. 근거: 원문 §5.2(Fig. 11), §6.') });
}
drv({ part: 'p4', sub: 'Sarathi-Serve: 유도', short: 'Sarathi-Serve 유도', steps: 2,
  title: 'prefill 우선은 TBT를, decode 우선은 TTFT를 깨서\n**Sarathi-Serve는 token 예산 τ 안에서만** prefill을 넣습니다',
  head: 'prefill 우선과 decode 우선 사이의 상충을 풀려면?',
  rows: [[tex(String.raw`\text{prefill 우선 (Orca · vLLM): } T_{\text{iter}} = T(b + n_{\text{prompt}})\ \Rightarrow\ \text{TBT가 튐}`), 0, 100],
    [tex(String.raw`\text{decode 우선 (FasterTransformer): 새 요청이 batch 끝까지 대기}\ \Rightarrow\ \text{TTFT가 늘어남}`), 1, 100],
    [tex(String.raw`\text{stall-free: } b + c \le \class{g}{\tau},\qquad \tau = \max\{\,t : T_{\text{iter}}(t) \le \text{TBT SLO}\,\}`), 2, 130]],
  z: 24, top: 92, lw: 1100, cues: [],
  nar: [['p', '기존 스케줄러는 decode 우선(FasterTransformer)이나 prefill 우선(Orca · vLLM)이라 처리량과 지연을 함께 못 얻음. vLLM에서 긴 prefill이 진행 중인 decode를 <b class="am">몇 초씩 멈춤</b>(Yi-34B, A100 2장)'],
    ['i', 'iteration마다 prefill token 수를 예산으로 묶으면 iteration 시간이 prompt 길이와 거의 무관해져, <b class="g">decode를 멈추지 않고</b> 새 요청을 넣을 수 있음']],
  foot: foot(paper('Taming Throughput-Latency Tradeoff in LLM Inference with Sarathi-Serve', 2024, '2403.02310') + '. 예시 모델에서 TBT SLO 10 ms면 ' + tex(String.raw`\tau = 10\text{ ms}\cdot 989\text{T}/16\text{G} = 618`) + '.') });
{
  const A = 'var(--ink)', D = SUB, u = 24;
  const dec = (st, n) => [...Array(n).keys()].map((k) => [0, st + k * 4.78, 4.78, 'ABC', A, 'd']);
  const r0 = tl({ lanes: ['prefill 우선'], T: 32, u, rh: 46, lw: 160, segs: [[0, 0, 16.6, 'D prompt 1,024 + ABC', D, 'p'], [0, 16.6, 4.78, 'ABC · D', A, 'd'], [0, 21.38, 4.78, 'ABC · D', A, 'd']] });
  const r1 = tl({ lanes: ['decode 우선'], T: 32, u, rh: 46, lw: 160, segs: dec(0, 3).concat([[0, 14.34, 16.57, 'D prompt 1,024', D, 'p']]) });
  const r2 = tl({ lanes: ['stall-free'], T: 32, u, rh: 46, lw: 160, segs: [0, 1, 2, 3].map((k) => [0, k * 4.78, 4.78, '256 + ABC', NEW, 'p']).concat([[0, 19.12, 4.78, 'ABC · D', A, 'd']]), ax: [[0, '0'], [10, '10'], [20, '20'], [30, '30 ms']] });
  const res = (y, a, b, ca, cb, bold) => inner(980, y, 180, 19, 'TBT <' + (bold ? 'b' : 'span') + ' class="' + ca + '">' + a + '</' + (bold ? 'b' : 'span') + '><br>TTFT <' + (bold ? 'b' : 'span') + ' class="' + cb + '">' + b + '</' + (bold ? 'b' : 'span') + '>', 'b5');
  evid({ part: 'p4', sub: 'Sarathi-Serve: 서빙 타임라인과 근거', short: 'Sarathi-Serve 근거', steps: 1,
    title: '1,024-token prompt가 끼어들 때 stall-free만\n**TBT 4.78 ms와 TTFT 19.1 ms를** 함께 지킵니다',
    head: 'decode 중인 A · B · C 사이에 새 요청 D가 오면?',
    fig: sv(20, 110, 940, 60, r0) + res(104, '16.6 ms', '16.6 ms', 'am', 'w') + sv(20, 230, 940, 60, r1) + res(224, '4.78 ms', '30.9 ms', 'w', 'am')
      + Hs(1, sv(20, 350, 940, 100, r2) + res(344, '4.78 ms', '19.1 ms', 'g', 'g', 1)) + inner(40, 500, 1100, 19, '한 블록 = iteration 하나, 블록 길이 = 그 iteration의 시간(TBT)', 'b5 m'),
    nar: [['e', '통제 비교(Yi-34B, A100 2장, 예산 1024): hybrid batching만 쓰면 P99 TBT 0.68 s, chunked prefill만 쓰면 P50 TTFT 1.04 s, 둘을 함께 쓰면 <b class="g">TTFT 0.76 s · TBT 0.14 s</b>. headline은 Mistral-7B · A100 한 장에서 vLLM 대비 capacity 2.6배(SLO 설정 미확인)'],
      ['l', 'token 예산을 workload에 맞춰 바꾸는 일은 과제. chunk prefill은 통째 prefill보다 약간 느려 TTFT에서 분리 방식에 지고, <b class="am">분리 방식과의 정량 비교</b>는 남김']],
    foot: foot(EX + '. D는 0 ms에 도착, A · B · C는 decode 중. prompt만 ' + tex(String.raw`2\cdot 8\text{B}\cdot 1024/989\text{T} = 16.6`) + ' ms, decode 우선 TTFT ' + tex(String.raw`3\cdot 4.78 + 16.6 = 30.9`) + ', stall-free ' + tex(String.raw`4\cdot 4.78 = 19.1`) + ' ms. 근거: 원문 §5.4.2(Table 4), §5.1, §6.') });
}

/* ---------- PART 5 PD 분리 ---------- */
mapSlide(MAPCFG, 'p5', 5, 'PD 분리 갈래는 **prefill과 decode를 다른 GPU에** 두고\n그 사이에 KV 전송과 라우터를 넣었습니다', 'PD 분리 지도');
/* Splitwise는 한 장만 받으므로 그 화면 아래 2×2 띠(N4)에 ①②④⑤를 모두 둔다 */
{
  const n = N4([['p', '혼합 continuous batching은 conversation trace에서 시간의 60~70%를 활성 token 20개 이하로 돌고, 두 단계를 섞으면 지연이 들쭉날쭉해 SLO를 지키려 GPU를 과잉 배치함'],
    ['i', 'token 단계는 최신 GPU 연산이 필요 없음. H100 전력을 700 W에서 350 W로 낮춰도 <b class="g">token 지연이 거의 그대로</b>라 단계마다 다른 GPU · 전력을 고를 수 있음'],
    ['e', '통제 비교(시뮬레이터, conversation trace, DGX-H100 40대분 전력 예산): Baseline-A100 대비 Splitwise-AA는 같은 전력 · 비용에서 처리량 <b class="g">2.15배</b>, Splitwise-HA는 10% 낮은 비용으로 1.18배. KV 전송은 E2E의 0.8%'],
    ['l', 'H100과 A100 사이 InfiniBand 연결은 흔하지 않고, 이종 GPU로 데이터센터가 조각나며, 다회차 대화에선 KV를 prompt 머신으로 되돌려 보내야 할 수 있음']]);
  const ch = n.top - 20 - 352;
  const s = nb(0, 40, 150, 70, '라우터', '요청 배정') + AR(158, 60, 218, 35, 'var(--mute)', 2.5) + AR(158, 90, 218, 118, 'var(--mute)', 2.5)
    + nb(222, 0, 250, 70, 'prompt 풀', 'prefill', NEW) + nb(222, 90, 250, 60, 'mixed 풀', '부하에 따라 늘고 줆')
    + AR(480, 35, 640, 35, NEW, 4) + T(560, 22, 'KV 층별 전송', { z: 15, b: 800, c: 'g' }) + T(560, 62, 'InfiniBand', { z: 14, b: 600, c: 'mute' }) + nb(644, 0, 250, 70, 'token 풀', 'decode', NEW);
  const R = [['구성', 'prompt 풀', 'token 풀'], ['Splitwise-AA', 'A100', 'A100'], ['Splitwise-HA', 'H100', 'A100'], ['Splitwise-HHcap', 'H100', 'H100, 전력 70%']];
  slides.push({ part: 'p5', sub: 'Splitwise: 노드 배치도와 서사', short: 'Splitwise',
    title: '섞으면 token 단계가 최신 GPU 연산을 놀려 Splitwise는\n**두 단계를 다른 GPU 풀로 나눠 같은 전력에서 처리량 2.15배**를 냅니다', cues: [],
    foot: foot(paper('Splitwise: Efficient Generative LLM Inference Using Phase Splitting', 2023, '2311.18677') + '. 근거: 원문 §III(Table I, Fig. 9), §VI-A · §VI-B(Fig. 15, Fig. 18a), §VII.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: ch, d: .2, head: '요청은 어느 풀을 거치나?' }, sv(60, 76, 900, 150, s))
      + table(1245, 352, [180, 130, 195], R, Math.min(52, (ch - 24) / 4), 17, (i, j) => i === 2 && j > 0, .3) + n.html });
}
drv({ part: 'p5', sub: 'DistServe: 유도', short: 'DistServe 유도', steps: 2,
  title: '같은 GPU의 prefill이 decode의 TBT를 깨서 DistServe는\n**두 단계를 다른 GPU에 두고 수를 따로** 맞춥니다',
  head: 'TTFT와 TBT SLO를 함께 지키는 요청률을 GPU당 최대로 하려면?',
  rows: [[tex(String.raw`\text{colocate: } \text{TBT}_{\text{decode}} \ni T_{\text{prefill}}\qquad(\text{같은 GPU의 prefill이 decode를 막음})`), 0, 100],
    [tex(String.raw`\text{goodput} = \dfrac{\max\{\lambda : \Pr[\text{TTFT} \le S_1 \wedge \text{TBT} \le S_2] \ge 90\%\}}{\#\text{GPU}}`), 1, 120],
    [tex(String.raw`\text{분리: } \lambda = \min\big(\class{g}{n_P}\,\lambda_P,\ \class{g}{n_D}\,\lambda_D\big),\qquad \text{GPU당} = \dfrac{\lambda}{n_P + n_D}`), 2, 130]],
  z: 25, top: 92, lw: 1100, cues: [],
  nar: [['p', '기존 시스템은 가중치 · KV를 공유하려 두 단계를 한 GPU에 둠. 13B · A100 한 장(입력 512 · 출력 64)에서 colocate goodput은 <b class="am">1.6 rps</b>인데 prefill만 5.6, decode만 10 rps. Sarathi식 chunk는 간섭을 줄일 뿐 없애지 못함'],
    ['i', '두 단계를 다른 GPU에 두면 간섭이 사라지고, 단계마다 GPU 수와 병렬 전략을 <b class="g">TTFT · TBT 목표에 따로</b> 맞출 수 있음. 분리로 생기는 KV 전송은 현대 GPU 클러스터에서 작음']],
  foot: foot(paper('DistServe: Disaggregating Prefill and Decoding for Goodput-optimized LLM Serving', 2024, '2401.09670') + '. λ: 요청률(rps), ' + tex(String.raw`S_1, S_2`) + ': SLO, ' + tex(String.raw`n_P, n_D`) + ': prefill · decode GPU 수. 1.6 · 5.6 · 10 rps는 원문 §1(Fig. 1).') });
{
  const g1 = nb(0, 90, 220, 90, 'GPU 1장', 'prefill + decode', SUB) + T(110, 220, '1.6 rps (측정)', { z: 21, b: 800, c: 'amber' });
  const g2 = nb(330, 20, 220, 80, 'prefill GPU', '5.6 rps', NEW) + nb(330, 160, 220, 80, 'prefill GPU', '5.6 rps', NEW) + AR(558, 60, 668, 118, NEW, 3) + AR(558, 200, 668, 142, NEW, 3) + T(600, 136, 'KV', { z: 16, b: 800, c: 'g' })
    + nb(672, 90, 220, 80, 'decode GPU', '10 rps', NEW) + T(781, 220, '합 10 rps (계산)', { z: 21, b: 800, c: 'g' });
  const gb = hbar(150, 0, 220, 50, 1.6, 3.3, SUB, 'colocate', '1.6') + hbar(150, 80, 220, 50, 3.3, 3.3, NEW, '2P + 1D', '3.3');
  slides.push({ part: 'p5', sub: 'DistServe: goodput', short: 'DistServe 그림',
    title: 'prefill 5.6 · decode 10 rps GPU를 2:1로 묶으면\n**GPU당 goodput이 이상적으로 1.6에서 3.3 rps**가 됩니다', cues: [],
    foot: foot('DistServe 원문 §1 예(13B, A100 80GB, 입력 512 · 출력 64, SLO 달성 90%). ' + tex(String.raw`\min(2\cdot 5.6,\ 10) = 10`) + ' rps, ' + tex(String.raw`10/3 = 3.3`) + ', ' + tex(String.raw`3.3/1.6 = 2.1`) + '배.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'SLO를 지키며 받을 수 있는 요청률은?' }, sv(60, 120, 1080, 260, g1 + g2))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, cls: 'gl', head: 'GPU당 goodput (rps)' }, sv(20, 120, 440, 150, gb) + inner(30, 320, 420, 19, '3.3은 단계별 단독 측정에서 원문이 계산한 <b class="am">이상적 값</b>("Ideally")이고, 두 방식을 함께 돌린 측정은 다음 장입니다', 'b5')) });
}
{
  const s = nb(0, 0, 300, 84, 'vLLM', 'colocate, 기본 병렬', 'var(--soft2)') + nb(370, 0, 300, 84, 'vLLM++', 'colocate + 병렬 전략 탐색', SUB) + nb(740, 0, 300, 84, 'DistServe', 'prefill · decode 분리', NEW)
    + AR(305, 42, 365, 42, 'var(--mute)', 2.5) + AR(675, 42, 735, 42, 'var(--mute)', 2.5)
    + T(150, 118, '기준', { z: 18, b: 800, c: 'mute' }) + T(520, 118, 'goodput 같음', { z: 19, b: 800, c: 'amber' }) + T(890, 118, 'goodput 오름', { z: 19, b: 800, c: 'g' })
    + L(0, 150, 1040, 150, 'stroke:var(--line);stroke-width:1.5') + T(0, 186, '실측 요청률, vLLM 대비 (SLO 달성 90%)', { a: 'start', z: 17, b: 800, c: 'mute' })
    + hbar(270, 204, 600, 36, 4.6, 5.7, NEW, '챗봇 · ShareGPT · OPT-13B~175B', '2.0~4.6배') + hbar(270, 252, 600, 36, 5.7, 5.7, NEW, '코드 · HumanEval · OPT-66B', '5.7배') + hbar(270, 300, 600, 36, 4.3, 5.7, NEW, '요약 · LongBench · OPT-66B', '4.3배');
  evid({ part: 'p5', sub: 'DistServe: 통념과 반례', short: 'DistServe 통념',
    title: '통념: prefill과 decode는 한 GPU에 섞는 게 효율적이다\n→ DistServe: **SLO가 있으면 나누는 쪽이 GPU당 goodput이** 높습니다',
    head: 'colocate에 병렬 탐색만 더하면 나눈 것만큼 오르나?',
    fig: sv(60, 92, 1060, 350, s) + hr(462) + inner(40, 480, 1100, 18, '통념(원문 §2.3): 기존 시스템처럼 두 단계를 함께 두고 batch하는 것은 "cost-effective for service providers"(전체 처리량 기준). 원문은 SLO가 붙으면 이 관행이 깨진다고 봄', 'b5 m'),
    nar: [['e', '통제 비교(OPT-66B, ShareGPT, 실측 대비 오차 2% 미만 시뮬레이터): colocate에 병렬 전략 탐색을 더한 vLLM++는 vLLM과 <b class="am">같은 goodput</b>이고 분리한 DistServe만 오름(그림 값만 있음). headline은 최대 7.4배 요청(DeepSpeed-MII 대비) 또는 12.6배 엄격한 SLO(vLLM 대비)'],
      ['l', 'SLO가 없는 offline 처리량 목표에선 chunked prefill이 낫고, GPU가 몇 장뿐이면 병렬 전략을 고를 여지가 없어 <b class="am">분리하지 않는 편이 단순</b>함']],
    foot: foot(paper('DistServe', 2024, '2401.09670') + ' §6.4(Fig. 11, Table 2), §6.2(A100 80GB 32장, 노드 간 25 Gbps), §7. 막대는 0에서 시작, 챗봇 막대는 범위의 위 끝.') });
}
drv({ part: 'p5', sub: 'Dynamo · NIXL: 유도', short: 'Dynamo 유도', steps: 2,
  title: '여러 노드의 PD 분리를 엔진마다 따로 짜야 해서 Dynamo는\n**KV가 남은 worker로 보내는 층을** 엔진 밖에 둡니다',
  head: '여러 prefill worker 중 어디로 보내야 prefill이 가장 짧나?',
  rows: [[tex(String.raw`\text{worker } w\text{의 prefill token} = n - \class{g}{h_w}\qquad(h_w:\ w\text{에 남은 prefix KV token})`), 0, 110],
    [tex(String.raw`w^{*}:\ \ \text{작은 } n - h_w\ \ \text{와}\ \ \text{낮은 부하를 함께 보고 고름}\qquad(\text{KV-aware 라우팅})`), 1, 110],
    [tex(String.raw`\text{prefill } w^{*} \xrightarrow{\ \class{g}{\text{NIXL}}\ } \text{decode},\qquad \text{쉬는 KV} \to \text{host · disk · 공유 저장소}`), 2, 130]],
  z: 24, top: 92, lw: 1100, cues: [],
  nar: [['p', '대부분의 추론 엔진은 GPU 한 장이나 노드 하나만 최적화해, 여러 노드의 PD 분리 · 라우팅 · KV 계층을 <b class="am">엔진마다 따로</b> 짜야 함(Dynamo README)'],
    ['i', 'vLLM · SGLang · TRT-LLM 위에 조율 층을 두고 요청을 worker 부하와 <b class="g">KV 겹침</b>으로 보내면 중복 prefill을 피함. 분리의 핵심은 prefill에서 decode GPU로 가는 비동기 KV 전송']],
  foot: foot('NVIDIA Dynamo, 2025, ' + ref('docs.nvidia.com/dynamo', 'https://docs.nvidia.com/dynamo/latest/') + ' · GitHub ai-dynamo/dynamo. NIXL: NVIDIA Inference Xfer Library(NVLink · RDMA · TCP 중 빠른 경로).') });
{
  const hit = [3, 0, 1], wy = (k) => 10 + k * 110;
  let s = nb(0, 120, 170, 90, '라우터', 'KV-aware') + nb(0, 0, 170, 80, 'Planner', 'worker 수 조정', 'var(--soft2)') + AR(178, 22, 268, 22, 'var(--mute)', 2);
  hit.forEach((h, k) => { const c = k === 0 ? NEW : 'var(--soft2)'; s += AR(178, 165, 268, wy(k) + 40, k === 0 ? NEW : 'var(--mute)', k === 0 ? 3.5 : 2) + nb(272, wy(k), 250, 80, 'prefill worker ' + (k + 1), ' ', c)
    + [0, 1, 2, 3].map((j) => '<rect x="' + (300 + j * 50) + '" y="' + (wy(k) + 48) + '" width="44" height="22" rx="3" style="fill:' + (j < h ? NEW : 'var(--soft)') + ';fill-opacity:' + (j < h ? .7 : 1) + ';stroke:var(--soft2)"/>').join(''); });
  s += AR(530, 50, 690, 160, NEW, 4) + T(640, 92, 'NIXL', { z: 17, b: 800, c: 'g' }) + nb(694, 140, 230, 90, 'decode worker', '', 'var(--soft2)')
    + AR(810, 238, 810, 300, 'var(--mute)', 2.5) + '<g transform="translate(694,306)">' + grid({ nr: 1, nc: 3, cw: 76, ch: 50, g: 4, f: (i, j) => ({ c: 'var(--soft)', t: ['host', 'disk', '공유'][j] }) }) + '</g>';
  evid({ part: 'p5', sub: 'Dynamo · NIXL: 노드 배치도와 근거', short: 'Dynamo 근거',
    title: '라우팅 · 분리 · KV 전송을 엔진 밖 한 층이 맡자\n**KV-aware 라우팅만으로 TTFT가 2배** 빨라졌습니다',
    head: '요청 하나가 거치는 경로',
    fig: sv(80, 100, 960, 400, s) + inner(40, 520, 1100, 18, '작은 칸 = 그 worker에 남은 prefix KV block(예시: 3 · 0 · 1개). Planner는 TTFT · TBT 목표에 맞춰 worker 수를 늘리고 줄임', 'b5 m'),
    nar: [['e', '통제 비교 없음. README 결과: KV-aware 라우팅으로 Qwen3-Coder 480B의 <b class="g">TTFT 2배</b>(Baseten 벤치마크), GB200 NVL72의 DeepSeek R1이 Dynamo 없는 B200 대비 GPU당 처리량 7배(InferenceX). 세부 조건은 외부 링크에 있어 미확인'],
      ['l', '분리는 공짜가 아님. 동시성이 낮으면 합친 worker가 낫고, decode KV 용량이 병목이면 prefill 복제를 늘릴수록 용량이 줆. 그래서 요청마다 분리 여부를 고르는 <b class="am">conditional disaggregation</b>(실험 기능)을 둠']],
    foot: foot('Dynamo README "Key Results", disaggregated-serving.md "Capacity effects of disaggregation", conditional-disaggregation.md. KV 계층 offload(KVBM)는 v1.8.0에서 제거되고 엔진 자체 offload · KVCR로 대체.') });
}

/* ---------- PART 6 KV 계층 ---------- */
mapSlide(MAPCFG, 'p6', 6, 'KV 계층 갈래는 HBM에서 밀려난 KV를\n**DRAM · SSD · 원격 저장소에** 두고 다시 씁니다', 'KV 계층 지도');
drv({ part: 'p6', sub: 'Mooncake: 유도', short: 'Mooncake 유도', steps: 2,
  title: '과부하에서 KV 재사용이 오히려 TTFT를 늘려 Mooncake는\n**KV 위치로 노드를 고르고 못 지킬 요청은 미리** 거절합니다',
  head: '과부하에서 KV 재사용과 SLO를 함께 지키려면?',
  rows: [[tex(String.raw`\text{처리량을 올리는 두 길: }\ \underbrace{\text{KV 재사용}}_{\text{원격 KV 대기} \,\to\, \text{TTFT}\uparrow},\qquad \underbrace{\text{큰 batch}}_{\text{TBT}\uparrow}`), 0, 130],
    [tex(String.raw`\text{prefill 노드 } w^{*} = \arg\min_{w}\Big(\underbrace{T_{\text{queue}}(w)}_{\text{대기}} + T_{\text{prefill}}\big(n - \class{g}{h_w}\big)\Big)`), 1, 130],
    [tex(String.raw`\text{예측 TTFT 또는 TBT} > \text{SLO}\ \Rightarrow\ \class{g}{\text{prefill 전에 거절}}`), 2, 110]],
  z: 25, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Kimi는 GPU가 부족해 피크 때 과부하가 일상인데 기존 연구는 <b class="am">모든 요청을 처리한다고 가정</b>함. 처리량을 올리는 KV 재사용과 큰 batch는 각각 TTFT(원격 KV 대기)와 TBT를 늘려 SLO를 깸'],
    ['i', '스케줄링의 중심을 KV cache에 둠. 놀던 CPU · DRAM · SSD를 전역 KV pool로 묶고, prefix 적중 길이와 대기 시간을 함께 보고 prefill 노드를 고르며, SLO를 못 지킬 요청은 <b class="g">prefill 전에 거절</b>']],
  foot: foot(paper('Mooncake: A KVCache-centric Disaggregated Architecture for LLM Serving', 2024, '2407.00079') + '. ' + tex(String.raw`h_w`) + ': 노드 w에서 적중한 prefix token 수, n: 입력 길이. Kimi 평균 입력 8,590 · 출력 182 token.') });
{
  /* 원리 장: 같은 노드 4개를 colocate instance 4개로 쓸 때와 3P+1D + 분산 KV pool로 쓸 때 */
  const head = (t) => T(24, 28, t, { a: 'start', z: 18, b: 600, c: 'mute' });
  const node = (i, nm, sub) => { const x = 24 + i * 196; return kc(x, 52, 180, 64, 'v') + T(x + 90, 80, nm, { z: 17, b: 800 }) + T(x + 90, 104, sub, { z: 14, b: 700, c: 'mute' }) + kc(x, 132, 180, 36, 'v', 'HBM KV', 15); };
  const B1 = head('instance마다 prefill과 decode를 함께 돌림') + [0, 1, 2, 3].map((i) => node(i, 'vLLM ' + (i + 1), 'prefill + decode')).join('')
    + kc(24, 200, 768, 64, 'x') + T(408, 240, '놀던 CPU DRAM · SSD: KV에 쓰지 않음', { z: 17, b: 800, c: 'amber' });
  const A1 = head('Conductor가 KV 위치를 보고 prefill 노드를 고름') + [0, 1, 2, 3].map((i) => node(i, i < 3 ? 'prefill ' + (i + 1) : 'decode', i < 3 ? 'P 풀' : 'D 풀') + AR(114 + i * 196, 170, 114 + i * 196, 198, NEW, 2.5)).join('')
    + kc(24, 200, 768, 64, 'a') + T(408, 240, '분산 KV pool: 각 노드의 CPU DRAM · SSD', { z: 17, b: 800, c: 'g' })
    + T(24, 312, 'prefix 적중 길이와 대기를 함께 보고, 못 지킬 요청은 미리 거절', { a: 'start', z: 16, b: 700, c: 'g' });
  principle({ part: 'p6', sub: 'Mooncake: instance 구성', short: 'Mooncake 원리',
    title: '4 instance를 3P+1D와 공유 KV pool로 다시 짜자\n**SLO 안 처리량이 L-Eval에서 40%** 늘었습니다', metric: 'SLO 안 처리량 (vLLM = 1)',
    B: { h: 'vLLM 4 instance: 각자 prefill + decode', fig: B1, v: 1, t: '1.0 (기준)' }, A: { h: 'Mooncake 3P+1D + 분산 KV pool', fig: A1, v: 1.4, t: '1.4 (+40%)' },
    keep: '같은 A800 8장 노드 4개 · 노드 간 800 Gbps RDMA · LLaMA2-70B 구조 dummy 모델 · L-Eval · 같은 SLO입니다',
    foot: foot('<span style="word-break:keep-all">Mooncake 원문 §8.1.1(Fig. 11). 막대는 L-Eval 값이고 ArXiv Summarization에서는 +20%. 그림은 개념도이고 노드 사이 KV 전송 화살표는 생략. 막대는 근거 장과 같은 값이고 0에서 시작.</span>') });
}
{
  const s = nb(0, 0, 220, 70, 'Conductor', '전역 스케줄러') + AR(228, 35, 318, 35, 'var(--mute)', 2.5)
    + nb(322, 0, 280, 70, 'prefill 풀', 'GPU', 'var(--soft2)') + AR(610, 35, 700, 35, NEW, 3.5) + T(655, 22, 'KV', { z: 16, b: 800, c: 'g' }) + nb(704, 0, 280, 70, 'decode 풀', 'GPU', 'var(--soft2)')
    + '<rect x="322" y="110" width="662" height="140" rx="12" style="fill:var(--gs);stroke:' + NEW + ';stroke-width:2.5;stroke-dasharray:8 5"/>' + T(653, 140, '분산 KV pool: 각 노드의 CPU DRAM · SSD를 묶음', { z: 18, b: 800, c: 'g' })
    + [0, 1, 2, 3].map((k) => nb(342 + k * 160, 160, 140, 70, '노드 ' + (k + 1), 'DRAM · SSD', 'var(--soft2)')).join('') + AR(462, 104, 462, 76, NEW, 3) + AR(844, 76, 844, 104, NEW, 3);
  const bars = hbar(240, 0, 460, 30, 1, 1.4, 'var(--mute)', 'ArXiv Summ. · vLLM', '기준') + hbar(240, 36, 460, 30, 1.2, 1.4, NEW, 'Mooncake 3P+1D', '+20%')
    + hbar(240, 90, 460, 30, 1, 1.4, 'var(--mute)', 'L-Eval · vLLM', '기준') + hbar(240, 126, 460, 30, 1.4, 1.4, NEW, 'Mooncake 3P+1D', '+40%');
  evid({ part: 'p6', sub: 'Mooncake: 노드 배치도와 근거', short: 'Mooncake 근거',
    title: 'KV pool을 보고 노드를 고르자 같은 4 instance에서\n**SLO 안 처리량이 vLLM보다 20~40%** 늘었습니다',
    head: 'KV는 어디에 있고, 같은 instance 수에서 얼마나 더 받나?',
    fig: svs(60, 84, 1000, 250, .88, s) + sv(60, 330, 1060, 160, bars) + inner(40, 520, 1100, 18, '막대: SLO 안 처리량, vLLM 4 instance = 1', 'b5 m'),
    nar: [['e', '통제 비교(A800 8장 노드 4개, 노드 간 800 Gbps RDMA, LLaMA2-70B 구조의 dummy 모델): Mooncake 3P+1D가 vLLM 4 instance보다 SLO 안 처리량 ArXiv Summarization <b class="g">+20%</b>, L-Eval +40%. 원격 KV를 기다리면 TTFT가 늘 수 있어 적중 길이와 대기를 함께 봄'],
      ['l', '우선순위 · SLO가 다른 요청의 스케줄링과 부분 적중 처리가 남음. decode attention은 batch로 산술 강도가 안 늘어, attention을 떼어 <b class="am">대역폭 중심 장치에 두는 분리</b>를 다음 방향으로 적음']],
    foot: foot('Mooncake 원문 §8.1.1(Fig. 11), §1.1, §10. 막대는 0에서 시작.') });
}
drv({ part: 'p6', sub: 'LMCache: 유도', short: 'LMCache 유도', steps: 2,
  title: '작은 page 단위 전송이 대역폭을 못 채워 LMCache는\n**256-token chunk로 엔진 밖 계층에 KV를** 옮깁니다',
  head: 'GPU에서 밀려난 KV를 다른 요청과 다른 엔진이 쓰려면?',
  rows: [[tex(String.raw`\text{엔진 안 KV: HBM에서 축출되면 사라짐}\ \Rightarrow\ \text{다음에 다시 prefill}`), 0, 100],
    [tex(String.raw`\text{chunk}_k = x_{256(k-1)+1\,:\,256k}\ \text{단위로}\ \ \class{g}{\text{store}}:\ \text{HBM} \to \text{CPU} \to \text{disk} \to \text{원격}`), 1, 110],
    [tex(String.raw`\class{g}{\text{retrieve}}\text{를 부르는 쪽}:\ \underbrace{\text{같은 엔진의 다음 요청}}_{\text{prefix 재사용}}\ \text{또는}\ \underbrace{\text{decode 엔진}}_{\text{PD 전송}}`), 2, 150]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'KV는 한 요청 안에서 GPU에만 머무는데 사용자가 쌓는 KV는 GPU 메모리를 크게 넘음. paged 엔진은 page가 16~64 KB로 작아 GPU 밖으로 옮기면 <b class="am">작은 I/O 수천 개</b>로 쪼개져 대역폭을 못 채움'],
    ['i', '엔진 page 대신 큰 chunk(기본 256 token) 단위로 옮기고 연산과 I/O를 겹치면 <b class="g">저장소 · GPU 대역폭을 채움</b>. 엔진과는 표준 connector로만 이어 엔진 변경을 흡수']],
  foot: foot(paper('LMCache: An Efficient KV Cache Layer for Enterprise-Scale LLM Inference', 2025, '2510.09665') + '. chunk 기본 256 token(설정 가능). 제어 API: pin · lookup · 이동 · 압축.') });
{
  const tier = (y, nm, sub, hi) => B(300, y, 520, 70, hi ? NEW : 'var(--soft2)', hi ? 'var(--gs)' : 'var(--card)', 10) + T(330, y + 31, nm, { a: 'start', z: 19, b: 800, c: hi ? 'g' : 'ink' }) + T(330, y + 55, sub, { a: 'start', z: 15, b: 600, c: 'mute' })
    + [0, 1, 2, 3].map((j) => '<rect x="' + (600 + j * 52) + '" y="' + (y + 18) + '" width="44" height="34" rx="4" style="fill:' + (j < [4, 3, 2, 1][Math.round((y - 20) / 100)] ? BLUE : 'var(--soft)') + ';fill-opacity:.7"/>').join('');
  const s = nb(0, 20, 230, 90, 'prefill 엔진', 'vLLM · SGLang') + nb(0, 290, 230, 90, 'decode 엔진', '다른 GPU')
    + tier(20, 'GPU HBM', '엔진 안', 0) + tier(120, 'CPU DRAM', 'LMCache', 1) + tier(220, '로컬 디스크', 'LMCache', 1) + tier(320, '원격', 'Redis · Mooncake store 등', 1)
    + AR(238, 60, 292, 155, NEW, 3) + T(250, 128, 'store', { a: 'end', z: 15, b: 800, c: 'g' }) + AR(292, 255, 238, 330, NEW, 3) + T(240, 270, 'retrieve', { a: 'end', z: 15, b: 800, c: 'g' })
    + AR(860, 155, 860, 355, 'var(--mute)', 2.5) + T(880, 260, '내림', { a: 'start', z: 15, b: 700, c: 'mute' });
  slides.push({ part: 'p6', sub: 'LMCache: KV 메모리 지도', short: 'LMCache 그림',
    title: 'LMCache는 KV를 CPU · 디스크 · 원격에 내렸다가\n**prefix 재사용과 PD 전송에 같은 길로** 올립니다', cues: [],
    foot: foot('칸 = 256-token chunk(예시 모델에서 ' + tex(String.raw`256\cdot 128\text{ KiB} = 32\text{ MiB}`) + '), 칸 수는 예시.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '엔진 밖 KV 계층은 어떻게 쌓여 있나?' }, sv(220, 100, 960, 400, s)
      + inner(1230, 140, 400, 20, '초록 = 엔진 밖으로 옮긴 자리', 'b8 g') + inner(1230, 210, 400, 20, '요청이 오면 가장 가까운 계층에서 올립니다', 'b5 m')) });
}
/* LMCache 통념 장: 원문 §9가 통념을 명시하지만 반례 근거는 사용자 보고뿐이다. 그림은 예시 모델에서 대역폭에 따른 손익분기를 계산해 반례의 조건을 보인다 */
{
  const bars = hbar(250, 0, 620, 40, 132.5, 1070, SUB, '다시 prefill', '132.5 ms') + hbar(250, 56, 620, 40, 10.7, 1070, NEW, '로드 · RDMA 100 GB/s', '10.7 ms')
    + hbar(250, 112, 620, 40, 1070, 1070, 'var(--mute)', '로드 · 약 1 GB/s', '1,070 ms');
  evid({ part: 'p6', sub: 'LMCache: 통념과 반례', short: 'LMCache 통념',
    title: '통념: 원격 KV를 불러오는 것은 prefill보다 느리다\n→ LMCache: **저장소가 충분히 빠르면 불러오는 쪽이** 빠릅니다',
    head: '예시 모델 · H100에서 prefix 8,192 token의 KV를 얻는 시간',
    fig: sv(40, 100, 1100, 160, bars)
      + inner(40, 290, 1100, 24, '불러오기가 이기는 조건: ' + KT(tex(String.raw`\dfrac{\kappa}{BW} < \dfrac{2P}{F}\ \iff\ BW > \class{g}{8.1\ \text{GB/s}}`)) + '  (prefix 길이와 무관)', 'b5')
      + hr(420) + inner(40, 440, 1100, 18, '통념(원문 §9): 원격 저장소에서 KV를 불러오는 것은 "slower than performing a full prefill"로 여겨짐. 원문은 S3가 100 MB/s 안팎이던 때의 믿음이고 S3 Express로 1 GB/s 가까이 올랐다고 적음', 'b5 m'),
    nar: [['e', '통제 비교(CPU 메모리 → GPU 로드 대역폭): vLLM 자체 offloading(page 단위) 88 Gbps 대비 LMCache(chunk) <b class="g">400 Gbps</b>(모델 · GPU 조건 미확인). 통념의 반례는 <b class="am">통제 비교 없음</b>: 사용자 Company C가 자체 원격 저장소 로드로 full prefill보다 TTFT 22~32% 낮다고 보고(모델 · 대역폭 미기재)'],
      ['l', '입력이 길어 최근 token만 남기는 context truncation이 prefix 적중률을 85%에서 45%로 떨어뜨림(Company F). attention 변형을 끼우는 연구용 API는 뒤로 미룸']],
    foot: foot(EX + '. KV ' + tex(String.raw`8192\cdot 131072 = 1.07`) + ' GB ÷ 100 GB/s = 10.7 ms, ÷ 1 GB/s = 1.07 s, 재계산 ' + tex(String.raw`2\cdot 8\text{B}\cdot 8192/989\text{T} = 132.5`) + ' ms, 손익분기 ' + tex(String.raw`\kappa F/2P = 131072\cdot 989\text{T}/16\text{G} = 8.1`) + ' GB/s. 근거: LMCache 원문 §8.6(Table 5), §9.') });
}

/* ---------- PART 7 대규모 EP serving ---------- */
mapSlide(MAPCFG, 'p7', 7, '대규모 EP 갈래는 MoE 층을\n**attention DP와 expert EP로** 나눠 여러 GPU에 펼칩니다', 'EP 지도');
drv({ part: 'p7', sub: 'DeepSeek 배포: 유도', short: 'DeepSeek 유도', steps: 2,
  title: 'GPU 한 장에선 expert당 token이 2개뿐이라 DeepSeek은\n**DP rank 144개의 token을 모아 288개로** 늘립니다',
  head: 'decode에서 expert 가중치를 읽은 만큼 쓰려면?',
  rows: [[tex(String.raw`\text{expert당 token} = \dfrac{b\,k}{E}\qquad(\text{GPU 한 장이 expert 전부: } \tfrac{64\cdot 8}{256} = 2)`), 0, 120],
    [tex(String.raw`\text{attention DP } N\text{개가 모으면: } \dfrac{\class{g}{N}\,b\,k}{E} = \dfrac{144\cdot 64\cdot 8}{256} = 288`), 1, 120],
    [tex(String.raw`\underbrace{\text{expert GEMM 산술 강도} \approx \text{expert당 token}}_{\text{가중치 한 번 읽고 288번 사용}}\ \approx\ 295\ (\text{꺾임점})`), 2, 140]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'layer마다 256개 중 8개 expert만 켜지는 sparsity 때문에 expert당 batch를 채우려면 전체 batch가 <b class="am">극도로 커야</b> 함. SLO와 높은 처리량을 함께 지키려 prefill과 decode를 다른 배포 단위로 나눔'],
    ['i', '노드를 가로지르는 EP는 여러 GPU의 token을 expert로 모아 <b class="g">행렬 연산의 batch를 키우고</b>, GPU마다 expert 몇 개만 두어 메모리 접근도 줄임. 늘어난 통신은 micro-batch 둘을 번갈아 돌려 숨김']],
  foot: foot(paper('DeepSeek-V3 Technical Report', 2024, '2412.19437') + ', ' + ref('DeepSeek-V3/R1 Inference System Overview', 'https://github.com/deepseek-ai/open-infra-index') + ', 2025-02, GitHub deepseek-ai/open-infra-index. E = 256, k = 8(routed). GPU당 batch b = 64는 예시, 295는 H100 SXM 꺾임점.') });
{
  const pf = gpus(32, 8, 26, NEW), dc = gpus(144, 16, 26, NEW);
  const s = T(0, 22, 'prefill 단위: 4노드 · EP32 · DP32', { a: 'start', z: 19, b: 800 }) + '<g transform="translate(0,44)">' + pf + '</g>' + T(250, 74, 'GPU마다 routed 9 + shared 1', { a: 'start', z: 17, b: 700 }) + T(250, 104, '32 × 9 = 288 = 256 + redundant 32', { a: 'start', z: 17, b: 800, c: 'g' })
    + T(0, 200, 'decode 단위: 18노드 · EP144 · DP144', { a: 'start', z: 19, b: 800 }) + '<g transform="translate(0,222)">' + dc + '</g>' + T(500, 252, 'GPU마다 routed 2 + shared 1', { a: 'start', z: 17, b: 700 }) + T(500, 282, '144 × 2 = 288 = 256 + redundant 32', { a: 'start', z: 17, b: 800, c: 'g' });
  slides.push({ part: 'p7', sub: 'DeepSeek 배포: 노드 배치도', short: 'DeepSeek 그림',
    title: 'DeepSeek은 prefill 4노드와 decode 18노드로\n**배포 단위를 나누고 expert 288칸을** 채웁니다',
    cues: [cue('V3 논문 시점', '2024-12 논문은 decode 단위를 40노드 · EP320, attention은 TP4 + SP + DP80으로 적었습니다')],
    foot: foot('DeepSeek-V3/R1 Inference System Overview(2025-02) 값. 칸 하나 = GPU 하나. EPLB가 부하 높은 expert를 redundant 칸에 복제.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '두 배포 단위에 expert를 어떻게 나누나?' }, sv(80, 100, 1120, 440, s)) });
}
{
  const C = 'var(--ink)', M = BLUE;
  const s0 = tl({ lanes: ['연산', '통신'], T: 6.5, u: 150, rh: 44, lw: 90, segs: [[0, 0, 2, 'attention', C], [1, 2, 1, 'dispatch', C], [0, 3, 2, 'MoE', C], [1, 5, 1, 'combine', C]], marks: [[6, '6', 'var(--ink)']] });
  const s1 = tl({ lanes: ['연산', '통신'], T: 6.5, u: 150, rh: 44, lw: 90, segs: [[0, 0, 1, 'attn ①', C], [0, 1, 1, 'attn ②', M], [1, 1, .5, 'disp ①', C, 'p', 1], [1, 2, .5, 'disp ②', M, 'p', 1], [0, 2, 1, 'MoE ①', C], [0, 3, 1, 'MoE ②', M], [1, 3, .5, 'comb ①', C, 'p', 1], [1, 4, .5, 'comb ②', M]], marks: [[4.5, '4.5', NEW, 'g']] });
  evid({ part: 'p7', sub: 'DeepSeek 배포: two-batch overlap과 근거', short: 'DeepSeek 근거', steps: 1,
    title: 'all-to-all 통신이 연산을 멈추므로 micro-batch 둘을 번갈아\n**돌려 통신을 다른 쪽 연산 뒤에** 숨깁니다',
    cues: [cue('decode', 'decode는 단계 길이가 고르지 않아 attention을 두 단계로 나눈 5단 pipeline을 씁니다')],
    head: 'MoE 층 하나에서 통신은 언제 일어나나?',
    fig: inner(50, 92, 600, 19, '한 batch', 'b8') + sv(40, 150, 1100, 110, s0)
      + Hs(1, inner(50, 290, 900, 19, 'micro-batch ① · ②(파랑): 초록 테두리 = 연산과 겹친 통신', 'b8 g') + sv(40, 350, 1100, 110, s1) + inner(50, 500, 1100, 20, '통신 4칸 중 <b class="g">3칸이</b> 연산과 겹쳐 6 → 4.5 단위', 'b5')),
    nar: [['e', '통제 비교 없음. 2025-02-27~28 하루 운영 통계: H800 노드당 평균 prefill 입력 약 73.7k token/s(KV 적중 포함), decode 출력 약 <b class="g">14.8k token/s</b>, 입력의 56.3%가 디스크 KV cache 적중'],
      ['l', 'EP는 노드 간 통신과 DP 사이 부하 균형이라는 복잡도를 더함. 원문은 설계와 통계만 공개했고, <b class="am">오픈소스 구현은 그 처리량에 이르지 못함</b>(SGLang 블로그 서두)']],
    foot: foot('칸 길이는 예시(연산 2 · 통신 1 단위). micro-batch 하나는 절반 크기라 연산 1 · 통신 0.5. 원문은 prefill에서 두 micro-batch를 번갈아 실행합니다. 근거: ' + ref('open-infra-index 개요', 'https://github.com/deepseek-ai/open-infra-index') + '의 운영 통계 절.') });
}
drv({ part: 'p7', sub: 'SGLang large-scale EP: 유도', short: 'SGLang 유도', steps: 2,
  title: '오픈 구현이 DeepSeek 처리량에 못 미쳐 SGLang은\n**DP attention에 EP 288칸을 더해 72 · 32처럼** 나눕니다',
  head: 'H100 노드 수에 맞는 EP 크기를 고르려면?',
  rows: [[tex(String.raw`E = 256 = 2^8:\ \ N \mid 256\ \Rightarrow\ N \in \{8, 16, 32, 64, 128, 256\}`), 0, 100],
    [tex(String.raw`E' = 256 + \class{g}{32} = 288 = 2^5\cdot 3^2`), 1, 100],
    [tex(String.raw`N \in \{12, 32, 72, 144, \dots\}:\ \ \underbrace{288/72 = 4}_{\text{decode 9노드}},\ \ \underbrace{288/32 = 9}_{\text{prefill 4노드}}`), 2, 150]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'DeepSeek은 추론 시스템 설계만 공개했고, MLA와 MoE를 대규모로 서빙하는 오픈소스 구현이 그 처리량에 못 미침. MLA는 KV head가 하나라 TP로 나누면 <b class="am">KV가 장치마다 중복</b>됨'],
    ['i', 'attention은 DP로 나눠 KV 중복을 없애고 expert는 EP로 나눔. redundant expert 32개로 288칸을 만들면 EP 크기를 <b class="g">노드 수에 맞게</b> 고를 수 있음. prefill과 decode는 다른 DeepEP 모드를 쓰도록 PD 분리']],
  foot: foot('SGLang 팀, ' + ref('LMSYS 블로그', 'https://lmsys.org/blog/2025-05-05-large-scale-ep/') + ' 2025-05-05, "Deploying DeepSeek with PD Disaggregation and Large-Scale Expert Parallelism on 96 H100 GPUs". N: EP 크기(GPU 수).') });
{
  /* 원리 장: 같은 H100 96장을 TP16 × 6으로 쓸 때와 PD 분리 + DP attention + EP72(decode)로 쓸 때. 그림은 GPU 16장만 그린다 */
  const head = (t) => T(24, 28, t, { a: 'start', z: 18, b: 600, c: 'mute' }), nt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 16, b: 700, c: c || 'mute' });
  const g16 = (k, lab) => [...Array(16).keys()].map((n) => kc(24 + (n % 8) * 96, 56 + Math.floor(n / 8) * 58, 88, 48, k, lab(n), 15)).join('');
  const B1 = head('GPU 16장이 한 묶음(TP16), 6묶음이 따로 서빙') + g16('v', () => 'KV 사본') + nt(200, 'MLA는 KV head가 1개라 TP로 나누면 16장이 같은 KV를 중복 저장', 'amber') + nt(280, '그림은 한 묶음(16장)', 'mute', 15);
  const A1 = head('decode 9노드 · 72장: attention은 DP, expert는 EP') + g16('a', (n) => 'KV ' + (n + 1)) + nt(200, 'GPU마다 자기 요청의 KV만 저장 (중복 없음)', 'g')
    + nt(240, 'expert 288칸 ÷ 72장 = GPU당 4칸', 'ink') + nt(280, '그림은 72장 중 16장', 'mute', 15);
  principle({ part: 'p7', sub: 'SGLang large-scale EP: 병렬 방식', short: 'SGLang 원리',
    title: 'attention을 TP 대신 DP로, expert를 EP72로 나누자\n**decode 노드당 처리량이 TP16의 5.2배로** 올랐습니다', metric: 'decode 노드당 처리량 (TP16 = 1)',
    B: { h: 'TP16 × 6: attention도 TP로 나눔', fig: B1, v: 1, t: '1.0 (기준)' }, A: { h: 'PD 분리 + DP attention + EP72', fig: A1, v: 5.2, t: '5.2배 (22.3k)' },
    keep: '같은 H100 96장 · 같은 DeepSeek 모델 · 입력 2K이고, decode 노드당 token/s로 잽니다',
    foot: foot('<span style="word-break:keep-all">SGLang 팀, ' + ref('LMSYS 블로그', 'https://lmsys.org/blog/2025-05-05-large-scale-ep/') + ' 2025-05-05 "Evaluation" 절. 22.3k = 노드당 22,282 token/s. After는 PD 분리 위에서 decode만 따로 잰 값. 그림은 개념도이고 16장만 그림. 막대는 근거 장과 같은 값이고 0에서 시작.</span>') });
}
{
  const pf = gpus(32, 8, 40, NEW), dc = gpus(72, 8, 30, NEW);
  const s = T(0, 22, 'prefill: 4노드 · EP32', { a: 'start', z: 19, b: 800 }) + '<g transform="translate(0,40)">' + pf + '</g>' + T(0, 230, '1K · 2K · 4K 입력:', { a: 'start', z: 16, b: 700 }) + T(0, 258, '노드당 57.7k · 54.5k · 50.3k', { a: 'start', z: 16, b: 700 })
    + T(420, 22, 'decode: 9노드 · EP72', { a: 'start', z: 19, b: 800 }) + '<g transform="translate(420,40)">' + dc + '</g>' + T(420, 360, '2K 입력: 노드당 22.3k', { a: 'start', z: 16, b: 700 });
  const chips = ['DeepEP normal · low-latency', 'DP attention', 'PD 분리 (Mooncake · NIXL)', 'two-batch overlap', 'EPLB 288칸'].map((t, i) => B(0, i * 50, 300, 40, NEW, 'var(--gs)', 8) + T(150, i * 50 + 27, t, { z: 15, b: 800, c: 'g' })).join('');
  evid({ part: 'p7', sub: 'SGLang large-scale EP: 노드 배치도와 근거', short: 'SGLang 근거',
    title: '96×H100 오픈소스 재현은 decode 9노드 EP72에서\n**TP16 대비 5.2배인 노드당 22.3k token/s를** 냅니다',
    head: '두 단계를 따로 측정한 배치 (token/s)',
    fig: sv(40, 96, 720, 400, s) + inner(830, 84, 300, 17, '구성 요소', 'b8 m') + sv(830, 120, 300, 260, chips),
    nar: [['e', '통제 비교: 같은 96×H100에서 TP16 × 6 대비 decode(9노드 EP72, 입력 2K) 노드당 22,282 token/s로 <b class="g">5.2배</b>, prefill(4노드 EP32) 최대 3.3배. EPLB는 prefill 1.49배 · decode 2.54배'],
      ['l', '처리량에 집중해 TTFT 2~5 s, ITL 약 100 ms라 실시간 용도엔 <b class="am">지연 최적화가 남음</b>. 두 단계를 따로 측정하며 상대 단계 자원은 충분하다고 가정']],
    foot: foot(ref('LMSYS 블로그', 'https://lmsys.org/blog/2025-05-05-large-scale-ep/') + ' 2025-05-05 "Evaluation" 절 값(서두는 2,000-token 입력 prefill을 52.3k로 적음), "EPLB", "Limitations and Future Work". 칸 하나 = GPU 하나.') });
}
/* MegaScale-Infer 문제 장: 원문 §2.3의 A100 roofline 추정으로 MoE FFN이 decode에서 메모리에 묶이는 정도를 보인다 */
{
  const s = hbar(300, 0, 560, 44, 156, 156, 'var(--ink)', '연산에 묶이는 데 필요', '156 token') + hbar(300, 60, 560, 44, 39, 156, SUB, 'Mixtral 8x22B expert당', '39 token')
    + T(300, 150, '이론 FFN MFU = 39 / 156 = 25%', { a: 'start', z: 22, b: 800, c: 'amber' })
    + L(0, 186, 1060, 186, 'stroke:var(--line);stroke-width:1.5')
    + [0, 1, 2].map((k) => nb(0, 210 + k * 76, 230, 62, 'attention ' + ['①', '②', '③'][k], 'DP 복제', BLUE) + AR(238, 241 + k * 76, 418, 317, NEW, 3)).join('')
    + nb(422, 272, 280, 90, 'expert GPU', 'replica 수만큼 token이 모임', NEW)
    + T(740, 300, 'attention과 FFN을 다른 GPU에', { a: 'start', z: 18, b: 800 }) + T(740, 332, '(disaggregated EP, AFD 갈래)', { a: 'start', z: 16, b: 700, c: 'mute' });
  slides.push({ part: 'p7', sub: 'MegaScale-Infer: 문제', short: 'MegaScale 문제',
    title: 'decode에서 expert당 token이 39개라 MFU가 25%인 FFN에\n**attention 여러 벌의 token을 모아** 채웁니다', cues: [],
    foot: foot(paper('MegaScale-Infer: Serving Mixture-of-Experts at Scale with Disaggregated Expert Parallelism', 2025, '2504.02263') + ' §2.3. A100-SXM-80GB 312 TFLOPS · 2 TB/s, BF16. 156 = 312 / 2, 39 = 156 · 2/8, MFU = 2/8. 원문의 roofline 추정값.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'A100에서 FFN이 연산에 묶이려면 expert당 몇 token이 필요한가?' }, sv(60, 96, 1060, 470, s))
      + NC(1325, 352, 475, 588, [['p', 'MoE의 계산량 감소가 서빙 비용 감소로 이어지지 않음. A100에서 FFN이 연산에 묶이려면 token 156개가 필요한데 Mixtral 8x22B(top-2, expert 8)는 expert당 39개라 이론 MFU가 <b class="am">25%</b>. KV 메모리와 지연 목표 때문에 batch를 더 키울 수도 없음'],
        ['i', 'attention을 떼어 DP로 여러 벌 복제하면 여러 replica의 token이 한 expert로 모여 <b class="g">expert가 연산에 묶임</b>. 두 모듈을 다른 GPU에 두면 attention엔 대역폭이 싼 GPU, FFN엔 연산이 싼 GPU를 고를 수 있음']]) });
}
drv({ part: 'p7', sub: 'MegaScale-Infer: 유도', short: 'MegaScale 유도', steps: 2,
  title: '떨어진 두 노드가 서로를 기다리지 않으려면\n**micro-batch가 통신 비율에 따라 3개나 4개** 필요합니다',
  head: 'micro-batch가 몇 개면 두 노드가 서로를 기다리지 않나?',
  rows: [[tex(String.raw`T_a \approx T_e,\qquad T_c < T_f = \max(T_a, T_e)`), 0, 96],
    [tex(String.raw`m\,T_f \ \ge\ 2\,(T_f + T_c)\qquad(\text{한 층의 연산이 micro-batch 하나의 왕복을 덮음})`), 1, 110],
    [tex(String.raw`m \ge 2\Big(1 + \dfrac{T_c}{T_f}\Big):\quad \dfrac{T_c}{T_f} < \tfrac12 \Rightarrow \class{g}{m \ge 3},\quad \text{그 밖} \Rightarrow \class{g}{m \ge 4}`), 2, 150]],
  z: 26, top: 92, lw: 1100, fig: fig2(1260, 380, ['ping-pong', 'micro-batch m개가 attention과 expert 노드를 번갈아 오감'], ['M2N', 'All2All이 M개 송신 · N개 수신 통신이 됨']), cues: [],
  foot: foot('MegaScale-Infer 원문 §4. ' + tex(String.raw`T_a, T_e`) + ': micro-batch 하나의 attention · expert 연산 시간, ' + tex(String.raw`T_c`) + ': 한 방향 통신 시간, m: micro-batch 수.') });
{
  const c = ['var(--ink)', BLUE, SUB], lan = ['attention', 'A → E', 'expert', 'E → A'];
  const one = [[0, 0, 1, '①', c[0]], [1, 1, .4, '', c[0]], [2, 1.4, 1, '①', c[0]], [3, 2.4, .4, '', c[0]], [0, 2.8, 1, '①', c[0]], [1, 3.8, .4, '', c[0]], [2, 4.2, 1, '①', c[0]], [3, 5.2, .4, '', c[0]]];
  const mb = (i, a1, e1, a2, e2) => [[0, a1, 1, '', c[i]], [1, a1 + 1, .4, '', c[i]], [2, e1, 1, '', c[i]], [3, e1 + 1, .4, '', c[i]], [0, a2, 1, '', c[i]], [1, a2 + 1, .4, '', c[i]], [2, e2, 1, '', c[i]], [3, e2 + 1, .4, '', c[i]]];
  const lab = (q, i) => (q[0] === 0 || q[0] === 2) ? Object.assign([], q, { 3: ['①', '②', '③'][i] }) : q;
  const three = [].concat(mb(0, 0, 1.4, 3, 4.4).map((q) => lab(q, 0)), mb(1, 1, 2.4, 4, 5.4).map((q) => lab(q, 1)), mb(2, 2, 3.4, 5, 6.4).map((q) => lab(q, 2)));
  const s0 = tl({ lanes: lan, T: 8, u: 110, rh: 32, g: 8, lw: 120, segs: one, marks: [[5.6, '5.6']] });
  const s1 = tl({ lanes: lan, T: 8, u: 110, rh: 32, g: 8, lw: 120, segs: three, marks: [[7.8, '7.8', NEW, 'g']] });
  evid({ part: 'p7', sub: 'MegaScale-Infer: ping-pong과 근거', short: 'MegaScale 근거', steps: 1,
    title: '한쪽이 기다리던 두 노드에 micro-batch 3개를 돌리면\n**attention 바쁜 비율이 36%에서 100%로** 오릅니다',
    head: '층 두 개를 지나는 동안 노드는 언제 노나?',
    fig: inner(40, 84, 560, 19, 'm = 1: 한쪽이 계산하면 다른 쪽은 기다림', 'b8 am') + inner(700, 84, 440, 19, '원 숫자 = micro-batch, 가는 칸 = 통신', 'b5 m') + sv(30, 140, 1000, 160, s0)
      + Hs(1, inner(40, 318, 800, 19, 'm = 3 (ping-pong): ① ② ③이 번갈아 attention을 채움', 'b8 g') + sv(30, 374, 1000, 160, s1)),
    nar: [['e', '통제 비교(Ampere 80GB, kernel 성능이 비슷한 colocate vLLM 대비): 분리만으로(NCCL) 처리량 최대 <b class="g">4.66배</b>, 자체 M2N · ping-pong이 최대 1.53배를 더함. micro-batch 1 → 2는 1.9배. headline은 GPU당 decode 처리량 최대 1.90배(TensorRT-LLM 대비, TBT 150 ms)'],
      ['l', 'ping-pong은 attention과 FFN 연산 시간이 비슷해야 효과가 있고 micro-batch 하나의 token 지연은 줄이지 못함. 실제 traffic에선 <b class="am">expert 부하가 크게 불균형</b>']],
    foot: foot('예시 ' + tex(String.raw`T_f = 1,\ T_c = 0.4`) + ', MoE 층 2개. ' + tex(String.raw`3\cdot 1 \ge 2(1 + 0.4) = 2.8`) + '. attention 바쁜 비율: m = 1이면 ' + tex(String.raw`2/5.6 = 36\%`) + ', m = 3이면 0~6 구간 100%. 이종 GPU(H20 + L40S)의 비용당 decode 처리량은 TensorRT-LLM 대비 1.86배(원문 §1 기여 요약 · §7.2, §1 본문은 1.7배로 적음). 근거: 원문 §7.4(Fig. 13 · 14), §7.2, §8.') });
}
{
  const s = nb(0, 140, 190, 90, 'vision encoder', 'GPU 1장, 싼 GPU', 'var(--soft2)') + AR(198, 185, 268, 185, 'var(--mute)', 2.5)
    + B(272, 100, 300, 170, NEW, 'var(--gs)', 10) + T(422, 140, 'prefill', { z: 20, b: 800, c: 'g' }) + T(422, 175, 'EP 2~8 · DP 2~8', { z: 17, b: 800, c: 'g' }) + T(422, 205, '8-GPU 일반 서버', { z: 15, b: 600, c: 'mute' }) + T(422, 232, '64 GPU', { z: 15, b: 600, c: 'mute' })
    + AR(580, 185, 690, 185, NEW, 3.5) + T(635, 170, 'KV', { z: 16, b: 800, c: 'g' })
    + B(694, 100, 300, 170, NEW, 'var(--gs)', 10) + T(844, 140, 'decode', { z: 20, b: 800, c: 'g' }) + T(844, 175, 'Wide EP 64~128', { z: 17, b: 800, c: 'g' }) + T(844, 205, '64~128-GPU 슈퍼노드', { z: 15, b: 600, c: 'mute' }) + T(844, 232, '64 GPU', { z: 15, b: 600, c: 'mute' })
    + '<rect x="272" y="330" width="722" height="90" rx="12" style="fill:var(--bs);stroke:' + BLUE + ';stroke-width:2.5"/>' + T(633, 368, '저장 노드: 3FS 약 100 PiB SSD, KV 72시간 넘게 보존', { z: 18, b: 800, c: 'blue' }) + T(633, 398, 'TTL agent 3일 · chatbot 7일', { z: 15, b: 600, c: 'mute' })
    + AR(422, 276, 422, 324, BLUE, 2.5) + AR(844, 324, 844, 276, BLUE, 2.5);
  slides.push({ part: 'p7', sub: 'DeepInfer: 노드 배치도', short: 'DeepInfer 그림',
    title: '여러 vendor · KV 72시간 보존을 목표로 DeepInfer는\n**prefill은 작은 EP, decode는 Wide EP로** 나눕니다',
    cues: [cue('규모', '원문은 클러스터 하나가 하루 155조 token을 처리한다고 밝힙니다')],
    foot: foot('DeepInfer, 2026, ' + ref('GitHub deepseek-ai/DeepInfer', 'https://github.com/deepseek-ai/DeepInfer') + ', doc/inference_deployment_qa.md(DeepSeek-V4.1-Flash 운영 배포). 가장 작은 효율 단위 = prefill 64 GPU + decode 64 GPU. attention은 DP(#DP = #EP), TP · CP 미사용. EPLB redundant expert는 GPU당 prefill 4 · decode 1.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '운영 배포의 E/P/D 풀과 저장 노드' }, sv(70, 90, 1060, 440, s))
      + NC(1325, 352, 475, 588, [['p', '원문 서두의 세 목표: 여러 vendor 가속기에서 돌리고, 일반 8-GPU 서버(prefill)와 64~128-GPU 슈퍼노드(decode)로 구성하며, <b class="am">KV를 72시간 넘게 보존</b>해 반복 prefill을 줄임'],
        ['i', 'prefill은 이미 expert당 batch가 충분하므로 HBM이 허락하는 <b class="g">가장 작은 EP</b>로 부하 균형과 NVLink 트래픽을 줄이고, decode는 Wide EP로 step당 expert 메모리 트래픽을 줄임']]) });
}
drv({ part: 'p7', sub: 'DeepInfer: prefill chunk와 근거', short: 'DeepInfer 근거', steps: 1,
  title: 'prefill step마다 계산할 token 수를 정하려 DeepInfer는\n**예측 step 시간이 예산 안인 최대 token으로** 풉니다',
  head: 'prefill step마다 몇 token을 계산할지 어떻게 정하나?',
  rows: [[tex(String.raw`q^{*} = \max\{\, q \le 32{,}768 \ :\ \class{g}{\mathrm{cost}(q, c)} \le \text{quota} \,\}`), 0, 110],
    [tex(String.raw`\underbrace{\mathrm{cost}(q, c)}_{\text{측정으로 맞춘 2차식, 예측 step 시간}}\qquad q:\ \text{이번 token 수},\ \ c:\ \text{이미 계산한 prefix 길이}`), 1, 150]],
  z: 24, top: 92, lw: 1100, cues: [],
  nar: [['e', '통제 비교 수치 없음(decode EP8 · EP64를 같은 스크립트로 비교한 그래프만 있고 본문 수치는 없음). 측정한 EP 부하 불균형(가장 느린 rank ÷ 평균)은 prefill EP4DP4 1.074 · EP2DP2 <b class="g">1.045</b>, decode 1.090'],
    ['l', 'KV cache 관리와 부하 균형 구성 요소는 내부 인프라에 묶여 <b class="am">아직 비공개</b>. EP를 키우면 메모리 병목이 풀린 뒤 통신 · 동기화 비용이 늘고, CP는 EP 부하 균형을 악화시켜 쓰지 않음']],
  foot: foot(ref('DeepInfer', 'https://github.com/deepseek-ai/DeepInfer') + ' doc/inference_deployment_qa.md. quota = compute_quota_limit(나노초 단위). 요청은 문맥 16K · 64K · 256K 경계로 묶어 스케줄. 오픈 릴리스는 offline 추론이고 E/P/D 분리와 KV cache 시스템은 아직 포함되지 않았습니다.') });

/* ---------- PART 8 정리 ---------- */
{
  const R = [['방법', '바꾼 자리', '핵심', '개선 지표', '같은 갈래 (선택)'],
    ['Orca (2022)', '스케줄러 · 배치 단위', 'iteration 단위 batch, selective batching', 'throughput (36.9배)', 'Llumnix'],
    ['PagedAttention (2023)', 'KV 메모리', 'block + block table, copy-on-write', 'throughput (Oracle 대비 1.7~2.7배)', 'vLLM V4 KV 관리'],
    ['RadixAttention (2023)', 'KV 메모리 · 스케줄러', 'radix tree 보존, 최장 prefix 우선, LRU', 'TTFT · throughput', 'Marconi'],
    ['Sarathi (2023)', '배치 단위', 'prefill chunk + decode piggyback', 'throughput (1.27배)', 'POD-Attention'],
    ['Sarathi-Serve (2024)', '스케줄러', 'token 예산 τ, stall-free', 'TBT · capacity 2.6배', 'NanoFlow']];
  slides.push({ part: 'p8', sub: '요약표 ① 한 GPU 안', title: '한 GPU 안의 방법들은 batch와 KV 단위를 바꿔\n**throughput과 TBT를** 함께 올렸습니다', short: '요약표 ①', cues: [],
    foot: foot('괄호 값은 원문 결과: Orca는 GPT-3 175B · FasterTransformer 대비 같은 지연에서, PagedAttention은 ShareGPT에서 KV 예약만 다른 Orca 대비, Sarathi는 LLaMA-13B · A6000에서 단계별 baseline 대비, Sarathi-Serve는 Mistral-7B · vLLM 대비.'),
    body: table(120, 352, [290, 250, 450, 330, 320], R, 84, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['방법', '바꾼 자리', '핵심', '개선 지표', '같은 갈래 (선택)'],
    ['Splitwise · DistServe (2023 · 24)', '노드 배치', 'prefill · decode 풀 분리, 단계별 병렬', 'goodput (vLLM 대비 2.0~4.6배)', 'TetriInfer · PPD · prefill deflection'],
    ['Dynamo · NIXL (2025)', '노드 배치 · 라우팅', 'KV-aware 라우팅, NIXL 전송, Planner', 'TTFT · SLA', 'llm-d'],
    ['Mooncake (2024)', 'KV 메모리 (클러스터)', 'DRAM · SSD KV pool, 조기 거절', 'SLO 안 처리량 +20~40%', 'Strata · DualPath'],
    ['LMCache (2025)', 'KV 메모리 (엔진 밖)', '256-token chunk, CPU · 디스크 · 원격', 'throughput 최대 15배', 'CacheGen · CacheBlend'],
    ['DeepSeek-V3 배포 (2025)', '노드 배치 · 배치 단위', 'attention DP + EP144, EPLB, TBO', 'throughput 14.8k/노드', 'CloudMatrix384 · DWDP'],
    ['SGLang large-scale EP (2025)', '노드 배치', '96×H100 오픈 재현, EPLB 288칸', '22.3k/노드 (TP16 대비 5.2배)', '—'],
    ['MegaScale-Infer (2025)', '노드 배치 · 배치 단위', 'attention · FFN 분리, ping-pong, M2N', 'GPU당 throughput 1.90배', 'Step-3 AFD'],
    ['DeepInfer (2026)', '노드 배치 · 스케줄러', 'E/P/D, 작은 EP / Wide EP, 시간 예산 chunk', 'throughput · TTFT', 'EvoDP']];
  slides.push({ part: 'p8', sub: '요약표 ② 클러스터', title: '클러스터 방법들은 단계 · KV · expert를\n**서로 다른 GPU와 저장소에** 나눴습니다', short: '요약표 ②', cues: [],
    foot: foot('수치는 각 방법 장의 원문 값. LMCache 15배는 vLLM과 함께 다회차 QA · 문서 분석에서의 최대값.'),
    body: table(120, 352, [360, 240, 410, 290, 340], R, 64, 18, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['방법', '줄인 비용', '대신 늘어난 비용', '이 deck의 예시 값'],
    ['Orca', '빈 batch 칸 (시간)', '요청마다 다른 attention 처리', '칸 사용률 52 → 78%'],
    ['PagedAttention', 'KV 예약 낭비 (용량)', 'block table 간접 참조', '사용률 35 → 70%'],
    ['RadixAttention', 'prefill 재계산 (FLOP)', 'tree 유지 · 축출', '352 → 160 token'],
    ['Sarathi(-Serve)', 'decode stall (TBT)', 'prompt를 여러 iteration에 나눔', 'TBT 16.6 → 4.78 ms'],
    ['PD 분리', '단계 간 간섭 (goodput)', 'GPU 간 KV 전송', '1.6 → 3.3 rps/GPU (이상적 계산)'],
    ['Mooncake · LMCache', '재계산 (FLOP · TTFT)', '저장 용량 · 망 바이트', '132.5 → 10.7 ms (100 GB/s)'],
    ['Wide EP', '가중치 읽기당 연산 부족', 'all-to-all 통신', 'expert당 token 2 → 288'],
    ['MegaScale-Infer', '노드 대기 (시간)', 'micro-batch m ≥ 3 · M2N 통신', 'attention 바쁨 36 → 100%']];
  slides.push({ part: 'p8', sub: '비용 격자', title: '각 방법은 연산 · 용량 · 시간 중 하나를 줄이고\n**대신 전송이나 관리 비용을** 늘렸습니다', short: '비용', cues: [],
    foot: foot('예시 값은 각 방법 장의 계산(예시 모델 · H100 SXM)과 DistServe 원문 §1의 예. 3.3 rps는 원문이 단계별 단독 측정에서 계산한 이상적 값.'),
    body: table(120, 352, [320, 390, 490, 440], R, 64, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['자리', '서빙 구성', '근거'],
    ['DeepSeek 운영 (V4.1-Flash)', 'E/P/D 분리, prefill EP 2~8 · decode Wide EP 64~128, 3FS KV 저장, 클러스터당 하루 155조 token', 'DeepInfer Q&A 2026'],
    ['DeepSeek 운영 (V3 · R1)', 'PD 분리 + EP144 decode, 평균 226.75노드, 입력의 56.3%가 KV 적중', 'open-infra-index 2025-02'],
    ['SGLang', 'PD 분리 + large-scale EP 정식 기능, GB200 NVL72 decode H100 대비 2.7배', 'LMSYS 블로그 2025-05 · 06'],
    ['NVIDIA Dynamo', 'E/P/D, KV-aware 라우팅, NIXL. KVBM 제거 후 엔진 offload · KVCR · LMCache · Mooncake 연결', 'Dynamo 문서 v1.8.0'],
    ['LMCache', 'vLLM · SGLang connector로 KV를 CPU · 디스크 · 원격에', 'LMCache 논문 2025'],
    ['Mooncake', 'Kimi 서비스의 KV 중심 PD 분리 운영', 'Mooncake 논문 2024']];
  slides.push({ part: 'p8', sub: '2026 채택 현황', title: '2026년 프런티어 서빙은 PD 분리와 KV 계층 저장,\n**Wide EP를 한 시스템에서** 함께 씁니다', short: '2026 채택', cues: [],
    body: table(120, 352, [360, 880, 400], R, 80, 19, (i, j) => j === 1 && (i === 1 || i === 2), .2) });
}
{
  const C = [['agentic 다회차', '도구 호출 동안 쉬는 KV를 HBM · DRAM · SSD 중 어디에 두고 언제 불러올지', '2026 preprint 여럿(TripleKV · BraidKV 등)이 도구 지연 예측을 공통 축으로 씁니다'],
    ['PD 분리 재검토', 'multi-turn의 append-prefill을 decode 노드가 직접 처리 (PPD)', 'prefill을 decode 노드로 돌리는 deflection도 나왔습니다'],
    ['AFD 재검토', '최신 MoE 모델과 하드웨어에서 attention · FFN 분리 이득이 줄어드는 지점', '2026 분석 논문이 조합별로 따졌습니다']];
  slides.push({ part: 'p8', sub: '한계와 다음 계보', title: '쉬는 agent KV의 위치, PD 분리와 AFD의 이득 조건이\n**2026년의 숙제로** 남습니다', short: '한계', cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 360, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 23, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:206px;border-top:1.5px solid var(--line)"></div>' + inner(34, 228, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 740, w: 1680, h: 160, d: .6, head: '다음으로' }, inner(40, 76, 1600, 22, 'decode token을 여러 개 미리 쓰는 <b class="g">speculative decoding</b>은 별도 deck, EP 통신 kernel(DeepEP)과 병렬화 일반론은 Parallelism deck에서 다룹니다', 'b5')) });
}
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [], body: el({ cls: 'end-t' }, '끝') });
window.DECK = { parts: PARTS, slides };
