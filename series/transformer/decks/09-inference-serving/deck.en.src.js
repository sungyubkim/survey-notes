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
const NAR = { p: 'Where it was stuck', i: 'Key insight', e: 'Evidence', l: 'Remaining limits' };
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
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Batch' },
  { id: 'p3', tag: 'PART 3', name: 'Prefix' },
  { id: 'p4', tag: 'PART 4', name: 'Mix' },
  { id: 'p5', tag: 'PART 5', name: 'PD' },
  { id: 'p6', tag: 'PART 6', name: 'KV tiers' },
  { id: 'p7', tag: 'PART 7', name: 'Wide EP' },
  { id: 'p8', tag: 'PART 8', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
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
const EX = 'Example model: P = 8B parameters (BF16 16 GB), 32 layers · 8 KV heads · head dim 128, ' + tex(String.raw`\kappa = 2\cdot 32\cdot 8\cdot 128\cdot 2 = 131{,}072`) + ' B. H100 SXM: BF16 dense 989 TFLOPS, HBM 3.35 TB/s (NVIDIA product page)';

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 요청 하나가 지나는 serving 경로: 가운데 띠는 요청 경로(도착 → 라우터 → 스케줄러 → prefill → KV 전송 → decode → 응답),
 * 위 띠는 두 단계의 층마다 있는 MoE 층(일부 모델), 아래 띠는 KV 메모리(prefix tree, HBM의 KV block, DRAM · SSD · 원격).
 * 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  attn: [420, 122, 150, 44, 'attention DP', [7], 1], ep: [700, 122, 150, 44, 'expert EP', [7], 1],
  arr: [110, 246, 90, 48, 'Request'], route: [228, 246, 128, 48, 'Router', [5, 6], 1], sched: [384, 246, 128, 48, 'Scheduler', [2, 3, 4, 7]],
  prefill: [540, 246, 128, 48, 'prefill', [4, 5, 7]], kvx: [696, 246, 128, 48, 'KV transfer', [5, 6], 1], decode: [852, 246, 128, 48, 'decode', [5, 7]], resp: [1030, 246, 110, 48, 'Response'],
  prefix: [384, 410, 128, 48, 'prefix tree', [3], 1], hbm: [540, 410, 440, 48, 'KV blocks in HBM', [2]], tier: [540, 492, 440, 44, 'DRAM · SSD · remote', [6, 7], 1] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~7: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Batch', 'Per-iteration batches, KV blocks'], [3, 'PART 3 Prefix', 'Keep finished KV in a radix tree'], [4, 'PART 4 Mix', 'Prefill chunks in decode batches'],
    [5, 'PART 5 PD', 'Phase GPU pools, KV transfer, router'], [6, 'PART 6 KV tiers', 'DRAM · SSD · remote KV pool'], [7, 'PART 7 Wide EP', 'attention DP + Wide EP, AFD']],
  2: [['Orca', ['sched'], 'Rebuild the batch every iteration'], ['PagedAttention', ['hbm'], 'KV in blocks with a block table']],
  3: [['RadixAttention', ['prefix', 'sched'], 'Keep KV in a tree, longest match first']],
  4: [['Sarathi', ['sched', 'prefill'], 'Prefill chunks ride decode batches'], ['Sarathi-Serve', ['sched'], 'Prefill only within token budget τ']],
  5: [['Splitwise', ['route', 'prefill', 'kvx', 'decode'], 'Two phases on separate GPU pools'], ['DistServe', ['prefill', 'decode'], 'GPU count · parallelism per phase'], ['Dynamo · NIXL', ['route', 'kvx'], 'KV-aware routing, NIXL transfer']],
  6: [['Mooncake', ['route', 'tier'], 'Pick nodes by KV pool, reject early'], ['LMCache', ['tier', 'kvx'], '256-token chunks to off-engine tiers']],
  7: [['DeepSeek deployment', ['prefill', 'decode', 'attn', 'ep'], 'Separate P · D units, DP + EP'], ['SGLang large-scale EP', ['attn', 'ep'], 'Open DP attention + 288-slot EP'], ['MegaScale-Infer', ['attn', 'ep'], 'attention and FFN on different GPUs'], ['DeepInfer', ['sched', 'tier', 'ep'], 'Wide EP, time-budget chunks, 3FS KV']] };
/* 고정 선: 요청이 가운데 띠를 왼쪽에서 오른쪽으로 지나고, prefill은 KV를 쓰고 decode는 읽는다. MoE 층은 두 단계의 층 안에 있다(점선) */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5'),
    lb = (x, y, t) => T(x, y, t, { a: 'start', z: 14, b: 700, c: 'mute' }), band = (y, h, a, b) => B(-10, y, 1255, h, 'var(--line)', 'var(--soft)', 16) + T(45, y + h / 2 - 2, a, { z: 18, b: 800, c: 'mute' }) + T(45, y + h / 2 + 22, b, { z: 14, b: 700, c: 'mute' });
  return band(90, 96, 'MoE layer', 'some models') + band(206, 118, 'Request', 'path') + band(360, 200, 'KV', 'memory')
    + ar(571, 138, 699, 138) + ar(699, 152, 571, 152) + T(635, 128, 'all-to-all', { z: 14, b: 700, c: 'mute' }) + lb(1000, 150, 'in each layer of both phases') + dl(560, 245, 560, 187) + dl(870, 245, 870, 187)
    + [[200, 227], [356, 383], [512, 539], [668, 695], [824, 851], [980, 1029]].map(([a, b]) => ar(a, 270, b, 270)).join('') + lb(1000, 316, 'decode repeats per token')
    + ar(448, 409, 448, 295) + lb(458, 352, 'prefix lookup') + ar(580, 295, 580, 409) + lb(590, 352, 'write KV') + ar(890, 409, 890, 295) + lb(900, 352, 'read KV')
    + ar(740, 459, 740, 491) + ar(780, 491, 780, 459) + lb(792, 480, 'offload · load'); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1280, ny: 325, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s methods, number = PART that changed it. Dashed cells exist only in some methods. Conceptual serving path of one request; decode repeats per output token.',
    'Green border = cell changed by this PART’s methods, number = paper on the right, faded text = cell changed in another PART. Dashed cells exist only in some methods. Conceptual serving path of one request.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Inference Serving', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Inference<br>Serving')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From the KV cache to PagedAttention · PD disaggregation · Wide EP · 3 branches') });

/* ---------- PART 1 개요 ---------- */
{
  const K1 = [['Batching · memory', 'Orca → PagedAttention', 'per-iteration batches, per-block KV'], ['Prefix reuse', 'RadixAttention', 'keeps finished requests’ KV in a tree'], ['Mixing prefill · decode', 'Sarathi → Sarathi-Serve', 'adds prefill chunks to the decode batch']];
  const K2 = [['PD disaggregation', 'Splitwise · DistServe → Dynamo', 'the two phases on different GPU pools'], ['KV tiers', 'Mooncake · LMCache', 'KV kept in DRAM · SSD · remote'], ['Large-scale EP', 'DeepSeek → SGLang · MegaScale · DeepInfer', 'attention DP + Wide EP, attention · FFN split']];
  const cd = (k, x, y, w, h, gl, d) => cardS({ x, y, w, h, d, cls: gl ? 'gl' : '', head: k[0] }, inner(30, 82, w - 60, 22, k[1], 'b8') + inner(30, 150, w - 60, 21, k[2], gl ? 'b7 g' : 'b5 m'));
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Serving answered prefill (compute) vs decode (memory)\nbottlenecks **by mixing on one GPU or splitting GPUs**', short: 'Conclusion', cues: [cue('How to read', 'Sarathi-Serve (2024-03) and Splitwise (2023-11) · DistServe (2024-01) appeared at the same time and point out each other’s limits. The two rows are two answers to the same problem, not a sequence')],
    body: inner(120, 348, 1680, 20, '2022–2024 · reorganizing batches and KV memory within one GPU', 'b8 m') + K1.map((k, i) => cd(k, 120 + i * 570, 390, 540, 200, false, .2 + i * .1)).join('')
      + inner(120, 652, 1680, 20, '2023–2026 · splitting phases · KV · experts across GPUs and storage', 'b8 g') + K2.map((k, i) => cd(k, 120 + i * 570, 700, 540, 200, true, .5 + i * .1)).join('') });
}
/* 동기 ①: KV cache */
{
  const gr = (kind) => grid({ nr: 4, nc: 4, cw: 84, ch: 52, rl: ['step 1', 'step 2', 'step 3', 'step 4'], cl: [tex(String.raw`x_1`), tex(String.raw`x_2`), tex(String.raw`x_3`), tex(String.raw`x_4`)],
    f: (i, j) => j > i ? {} : kind ? (j === i ? { c: NEW, o: .75, t: 'comp', tc: 'bg' } : { c: 'var(--mute)', o: .25, t: 'read' }) : { c: SUB, o: .75, t: 'comp', tc: 'bg' } });
  const bars = hbar(160, 0, 220, 50, 16, 17.2, 'var(--ink)', 'weights', '16 GB') + hbar(160, 76, 220, 50, 17.2, 17.2, SUB, 'KV cache', '17.2 GB');
  slides.push({ part: 'p1', sub: 'Why it matters ① KV cache', short: 'Motivation: KV cache',
    title: 'Caching KV instead of recomputing, at 64 requests\n**17.2 GB of KV outgrows the 16 GB of weights**',
    cues: [cue('Other deck', 'The decode KV-read bottleneck quantified by MQA, and KV reduction, are covered in the KV Sharing / Compression deck')],
    foot: foot(EX + '. 64 requests × 2,048-token context: ' + tex(String.raw`64\cdot 2048\cdot 131072 = 17.2`) + ' GB. Starting point: Attention Is All You Need, 2017, arXiv:1706.03762.'),
    body: cardS({ x: 120, y: 352, w: 1080, h: 588, d: .2, head: 'How does each step get the K·V of past tokens?' }, sv(150, 120, 400, 240, gr(0)) + sv(620, 120, 400, 240, gr(1))
        + inner(80, 400, 420, 20, 'Recompute: t K·V computed at step t', 'b8 am') + inner(560, 400, 460, 20, 'KV cache: compute 1, read t − 1', 'b8 g')
        + inner(80, 470, 940, 20, 'Stored K·V stays in HBM until the request finishes', 'b5 m'))
      + cardS({ x: 1225, y: 352, w: 575, h: 588, d: .4, cls: 'gl', head: 'Which is larger in 80 GB of HBM?' }, at(30, 100, tx(tex(String.raw`\kappa = \underbrace{2}_{K,V}\cdot L \cdot h_{kv}\cdot d_h \cdot 2\text{ B} = 128\text{ KiB}`), 24))
        + sv(30, 230, 520, 140, bars) + inner(30, 410, 510, 20, 'KV, growing with requests × context length, <b class="g">sets the batch size</b>', 'b5')) });
}
drv({ part: 'p1', sub: 'Efficiently Scaling: derivation', short: 'Cost model derivation', steps: 2,
  title: 'Splitting a step into FLOPs and bytes to pick sharding\n**puts arithmetic intensity at n for prefill, b for decode**',
  head: 'Is a forward step bound by compute or by HBM reads?',
  rows: [[tex(String.raw`T_{\text{step}} \approx \max\Big(\dfrac{\text{FLOP}}{F},\ \dfrac{\text{Byte}}{BW}\Big),\qquad \dfrac{F}{BW} = \dfrac{989}{3.35} = 295\ \text{FLOP/B}`), 0, 120],
    [tex(String.raw`\text{prefill } n\text{ token: } \dfrac{\text{FLOP}}{\text{Byte}} \approx \dfrac{2Pn}{2P} = \class{g}{n}\qquad(\text{read weights once, use } n\text{ times})`), 1, 110],
    [tex(String.raw`\text{decode batch } b: \dfrac{\text{FLOP}}{\text{Byte}} \approx \dfrac{2Pb}{2P + \underbrace{\class{g}{b\,s\,\kappa}}_{\text{KV reads}}}\ <\ b`), 2, 150]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'A 500B-class dense model does not fit on one chip, and generation is sequential per token, so it is harder to parallelize than training. At batch 512 · context 2,048 the KV is <b class="am">3 TB</b>, 3× the parameters'],
    ['i', 'An analytical model that splits step time into weight · KV reads and 2N FLOPs of compute lets you <b class="g">compute the sharding and batch</b> for each latency · throughput target']],
  foot: foot(paper('Efficiently Scaling Transformer Inference', 2022, '2211.05102') + '. P: parameter count (BF16, 2 B), s: context length, κ: KV bytes per token. Attention FLOPs omitted. F, BW: H100 SXM values.') });
{
  const x0 = 90, y0 = 30, w = 560, h = 380, l2 = Math.log2, X = (v) => x0 + (l2(v) + 1) / 13 * w, Y = (v) => y0 + h - v / 1000 * h;
  let s = axes(x0, y0, w, h, [[0.5, '0.5'], [2, '2'], [8, '8'], [32, '32'], [128, '128'], [512, '512'], [2048, '2048']], [[0, '0'], [250, '250'], [500, '500'], [750, '750'], [1000, '1000']], X, Y, 'arithmetic intensity (FLOP / B, log scale)', 'attainable TFLOPS');
  const pts = []; for (let k = 0; k <= 130; k++) { const v = Math.pow(2, -1 + k * .1); pts.push([X(v), Y(Math.min(989, 3.35 * v))]); }
  s += poly(pts, 'var(--ink)', 4) + L(X(295), Y(989), X(295), Y(0), 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5') + T(X(295) + 8, Y(500), 'ridge point 295', { a: 'start', z: 16, b: 700, c: 'mute' })
    + dot(X(1), Y(3.35), SUB, 9) + T(X(1) + 8, Y(3.35) - 22, 'decode b = 1: 1 FLOP/B', { a: 'start', z: 17, b: 800, c: 'amber' })
    + dot(X(30.9), Y(103.5), SUB, 9) + T(X(30.9) - 6, Y(103.5) - 56, 'decode b = 64: 30.9', { a: 'end', z: 17, b: 800, c: 'amber' })
    + dot(X(2048), Y(989), NEW, 9) + T(X(2048), Y(989) + 34, 'prefill 2,048', { a: 'end', z: 17, b: 800, c: 'g' });
  const tb = T(0, 18, 'prefill 2,048 token', { a: 'start', z: 18, b: 800, c: 'g' }) + hbar(110, 34, 210, 40, 33.1, 33.1, NEW, 'compute', '33.1 ms') + hbar(110, 84, 210, 40, 4.78, 33.1, 'var(--mute)', 'bytes', '4.78 ms')
    + T(0, 172, 'decode b = 1', { a: 'start', z: 18, b: 800, c: 'amber' }) + hbar(110, 188, 210, 40, .0162, 33.1, 'var(--mute)', 'compute', '0.016 ms') + hbar(110, 238, 210, 40, 4.78, 33.1, SUB, 'bytes', '4.78 ms');
  evid({ part: 'p1', sub: 'Efficiently Scaling: two phases and evidence', short: 'ES evidence',
    title: 'One decode token is bound by the 4.78 ms weight read;\n**at batch 512, MFU is 76% for prefill, 33% for decode**',
    head: 'Where do the phases sit on the roofline, and how long is a step?',
    fig: sv(20, 80, 680, 480, s) + sv(720, 110, 440, 300, tb),
    nar: [['e', 'Controlled comparison (PaLM 540B, 64 TPU v4): with 30% of memory for KV, sharding MQA by batch instead of heads raises max context <b class="g">up to 32×</b>. In the same 64-chip setup table, MFU is 76% for prefill batch 512, 33% for decode batch 512, 14% for low-latency decode batch 64'],
      ['l', 'For dense Transformers FLOP count and inter-chip communication are the fundamental limits; the paper names <b class="am">sparsity such as MoE</b> and adaptive computation as next candidates']],
    foot: foot(EX + '. Compute ' + tex(String.raw`2\cdot 8\text{B}\cdot 2048/989\text{T} = 33.1`) + ' ms, decode compute ' + tex(String.raw`2\cdot 8\text{B}/989\text{T} = 0.016`) + ' ms, bytes ' + tex(String.raw`16\text{ GB}/3.35\text{ TB/s} = 4.78`) + ' ms. b = 64, s = 2,048: ' + tex(String.raw`2\cdot 8\text{B}\cdot 64/(16 + 17.2)\text{ GB} = 30.9`) + '. Source: the paper’s Table 1 · Table 2, §7.') });
}
/* 계보도: 열 = 갈래, 줄은 대략 시간순. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 부품 · 통념 · 외부 출처에서 온 문제는 점선 상자(출처 + 막힌 지점)에서 점선 화살표로 잇는다. '채택'은 앞 방법을 부품으로 그대로 쓴 관계라 한계를 잇지 않는다 */
{
  const X = [0, 284, 568, 852, 1136, 1420], W = 258, H = 40, P = 68, Yr = (r) => 4 + r * P;
  const ST = { root: ['var(--ink)', 'var(--soft)'], sch: [NEW, 'var(--gs)'], mem: [BLUE, 'var(--bs)'], moe: [SUB, 'var(--soft)'] };
  const N = {}, node = (id, c, r, name, sub, k) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 18, name, { z: 16.5, b: 800 }) + T(x + W / 2, y + 35, sub, { z: 13, b: 500, c: 'mute' }); };
  const tag = (id, c, r, src, lim) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, 'var(--mute)', 'none', 10, true) + T(x + W / 2, y + 17, src, { z: 14, b: 800, c: 'mute' }) + T(x + W / 2, y + 34, lim, { z: 13, b: 600, c: 'mute' }); };
  let s = [['AI', 0, 0, 'Attention Is All You Need', '2017 · caches K·V', 'root'], ['ES', 0, 1, 'Efficiently Scaling', '2022-11 · cost model · sharding', 'root'],
    ['OR', 1, 3, 'Orca', '2022-07 · per-iteration batches', 'sch'], ['SA', 1, 4, 'Sarathi', '2023-08 · chunk + piggyback', 'sch'], ['SS', 1, 5, 'Sarathi-Serve', '2024-03 · token budget · stall-free', 'sch'],
    ['PD', 2, 5, 'Splitwise · DistServe', '2023-11 · 2024-01 · PD split', 'sch'], ['DY', 2, 7, 'Dynamo · NIXL', '2025 · PD · routing outside engine', 'sch'],
    ['PA', 3, 4, 'PagedAttention', '2023 · block + block table', 'mem'], ['RA', 3, 5, 'RadixAttention', '2023 · prefix tree reuse', 'mem'], ['MC', 3, 6, 'Mooncake', '2024 · cluster KV pool', 'mem'], ['LM', 4, 6, 'LMCache', '2025 · KV tiers outside engine', 'mem'],
    ['DS', 5, 5, 'DeepSeek-V3 deployment', '2024-12 · 2025-02 · DP + EP', 'moe'], ['SG', 5, 6, 'SGLang large-scale EP', '2025-05 · 96×H100 reproduction', 'moe'], ['MS', 5, 7, 'MegaScale-Infer', '2025-04 · attention · FFN split', 'moe'], ['DI', 5, 8, 'DeepInfer', '2026 · E/P/D + Wide EP', 'moe']].map((a) => node.apply(null, a)).join('');
  s += tag('tMQ', 1, 0, 'part: MQA (2019)', 'one KV head') + tag('tTR', 1, 2, 'external: per-request batching', 'Triton + FasterTransformer')
    + tag('tMC', 3, 7, 'belief (Mooncake §7)', 'assumes every request is served') + tag('tMS', 4, 7, 'belief (MegaScale-Infer §1)', 'MoE computes less, so serves cheap');
  const EL = (x, y, t, a) => T(x, y, t, { a: a || 'start', z: 14, b: 700, c: 'mute' });
  const ax = (id) => N[id].x + 44, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, band = (a, b) => (bot(a) + N[b].y) / 2 + 5;
  const ln = (pts, c, dash) => '<path d="M' + pts.map((p) => p.join(' ')).join(' L') + '" style="fill:none;stroke:' + c + ';stroke-width:' + (dash ? 2 : 2.2) + (dash ? ';stroke-dasharray:6 4' : '') + '"/>';
  const V = (a, b, c, lab, ly) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + (lab ? EL(ax(a) + 10, ly || band(a, b), lab) : '');
  const D = (pts) => { const n = pts.length, a = pts[n - 2], b = pts[n - 1], dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]), m = [b[0] - dx * 11, b[1] - dy * 11];
    return ln(pts.slice(0, -1).concat([m]), 'var(--mute)', 1) + AR(m[0], m[1], b[0], b[1], 'var(--mute)', 2); };
  /* 꺾인 실선 화살표: 마지막 구간에 머리 */
  const E = (pts, c) => ln(pts.slice(0, -1), c) + AR(pts[pts.length - 2][0], pts[pts.length - 2][1], pts[pts.length - 1][0], pts[pts.length - 1][1], c, 2.2);
  const e = V('AI', 'ES', 'var(--ink)', 'KV grows with requests × context')
    + D([[ax('tMQ'), bot('tMQ')], [ax('tMQ'), cy('ES') - 8], [N.ES.x + W + 1, cy('ES') - 8]])
    + E([[N.ES.x + W, cy('ES') + 8], [ax('DS'), cy('ES') + 8], [ax('DS'), N.DS.y - 1]], 'var(--ink)') + EL(600, cy('ES') + 30, 'dense: FLOPs · comms are the limit, MoE next')
    + D([[ax('tTR'), bot('tTR')], [ax('OR'), N.OR.y - 1]])
    + E([[N.OR.x + W, cy('OR') + 6], [ax('PA'), cy('OR') + 6], [ax('PA'), N.PA.y - 1]], NEW) + EL(560, cy('OR') - 6, 'reserves max_tokens of KV per request')
    + V('OR', 'SA', NEW, 'decode-only iterations idle compute (per Sarathi)')
    + V('SA', 'SS', NEW, 'throughput only; latency left for later')
    + E([[N.SA.x + W, cy('SA')], [ax('PD'), cy('SA')], [ax('PD'), N.PD.y - 1]], NEW) + EL(ax('PD') + 10, cy('SA') + 5, 'mixing lets prefill stall decode')
    + V('PD', 'DY', NEW, 'adopted: PD split outside the engine', N.DY.y - 8)
    + E([[N.PD.x + 220, bot('PD')], [N.PD.x + 220, cy('MC')], [N.MC.x - 1, cy('MC')]], NEW) + EL(N.PD.x + 212, cy('MC') - 8, 'adopted: PD split', 'end')
    + V('PA', 'RA', BLUE, 'only preset prefixes shared; no KV across turns')
    + E([[N.RA.x + W, cy('RA')], [ax('LM'), cy('RA')], [ax('LM'), N.LM.y - 1]], BLUE) + EL(ax('LM') + 10, cy('RA') + 5, 'DRAM · disk extension left open')
    + D([[ax('tMC'), N.tMC.y], [ax('MC'), bot('MC') + 1]])
    + V('DS', 'SG', SUB, 'design only; OSS lags')
    + D([[N.tMS.x + W, cy('tMS')], [N.MS.x - 1, cy('MS')]])
    + E([[N.DS.x + W, cy('DS')], [N.DS.x + W + 18, cy('DS')], [N.DS.x + W + 18, cy('DI')], [N.DI.x + W + 1, cy('DI')]], SUB) + EL(N.DS.x + W + 8, N.DI.y - 8, 'adopted: attention DP · EP', 'end');
  const LG = [['root', 'cost model'], ['sch', 'scheduling · PD split'], ['mem', 'memory · KV tiers'], ['moe', 'MoE parallelism']];
  const lg = LG.map((g, i) => B(i * 300, 616, 28, 24, ST[g[0]][0], ST[g[0]][1], 6) + T(38 + i * 300, 635, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + B(1200, 616, 28, 24, 'var(--mute)', 'none', 6, true) + T(1238, 635, 'dashed: part · belief · external', { a: 'start', z: 17, b: 600 })
    + T(0, 672, 'Selected papers in the same branches · scheduling: TetriInfer · Llumnix · NanoFlow · POD-Attention · PPD · prefill deflection\u2003\u2003MoE parallelism: Step-3 AFD · CloudMatrix384 · DWDP · llm-d · EvoDP', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(0, 698, 'memory: CacheGen · CacheBlend · Marconi · Strata · DualPath · vLLM V4 KV management · agentic KV tiers (TripleKV etc.)', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each paper fixed the last one’s limit (arrow labels),\nand **scheduling, memory and MoE spread to clusters**', short: 'Lineage map',
    cues: [cue('How to read', 'Columns are branches. “Adopted” means the earlier method is used as a part as is, so it is not an arrow carrying a limit')],
    body: svg(120, 318, 1680, 714, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const t1 = tl({ lanes: ['GPU 0', 'GPU 1'], T: 9, u: 76, rh: 50, g: 16, lw: 80, segs: [[0, 0, 2, 'A', 'var(--ink)', 'p'], [0, 2, 1, 'a', 'var(--ink)', 'd'], [0, 3, 1, 'a', 'var(--ink)', 'd'], [0, 4, 1, 'a', 'var(--ink)', 'd'], [1, 1, 3, 'B', BLUE, 'p'], [1, 4, 1, 'b', BLUE, 'd'], [1, 5, 1, 'b', BLUE, 'd', 1], [0, 5, 3, '', '', 'x']] });
  const km = grid({ nr: 4, nc: 8, cw: 50, ch: 40, g: 4, rl: ['HBM', 'DRAM', 'SSD', 'remote'], f: (i, j) => i === 0 ? (j < 3 ? { c: 'var(--ink)', o: .7 } : j < 5 ? { c: BLUE, o: .7 } : {}) : i === 1 && j < 2 ? { c: SUB, o: .7, e: NEW } : i === 2 && j < 4 ? { c: SUB, o: .4 } : {} });
  const pl = nb(0, 40, 200, 80, 'prefill pool', '2 GPUs', 'var(--soft2)') + AR(208, 80, 300, 80, NEW, 3) + T(254, 66, 'KV', { z: 16, b: 800, c: 'g' }) + nb(304, 40, 200, 80, 'decode pool', '4 GPUs', 'var(--soft2)')
    + nb(560, 10, 170, 60, 'attention GPU', '', BLUE) + nb(560, 90, 170, 60, 'expert GPU', '', SUB);
  const mt = tl({ lanes: ['request'], T: 7, u: 90, rh: 40, lw: 60, segs: [[0, 0, 1, 'wait', '', 'w'], [0, 1, 2, 'prefill', 'var(--ink)', 'p'], [0, 3, 1, 't1', 'var(--ink)', 'd'], [0, 4, 1, 't2', 'var(--ink)', 'd'], [0, 5, 1, 't3', 'var(--ink)', 'd']] })
    + L(60, 70, 60 + 3 * 90, 70, 'stroke:' + NEW + ';stroke-width:3') + T(60 + 1.5 * 90, 96, 'TTFT', { z: 18, b: 800, c: 'g' }) + L(60 + 3 * 90, 70, 60 + 4 * 90, 70, 'stroke:' + SUB + ';stroke-width:3') + T(60 + 3.5 * 90, 96, 'TBT', { z: 18, b: 800, c: 'amber' });
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'Every method goes on a timeline · KV map · node layout,\nand **only the changed cells are green**', short: 'Unified notation', cues: [],
    foot: foot('Figure values are examples. TBT is Sarathi-Serve’s notation and the same metric as DistServe’s TPOT and Dynamo’s ITL.'),
    body: cardS({ x: 120, y: 352, w: 820, h: 284, d: .2, head: 'Serving timeline: row = GPU, letter = request' }, sv(40, 92, 760, 140, t1) + inner(40, 228, 760, 18, 'dark = prefill, light = decode step, dashed = idle', 'b5 m'))
      + cardS({ x: 965, y: 352, w: 835, h: 284, d: .3, head: 'KV memory map: cell = block (16 tokens)' }, sv(110, 86, 440, 180, km) + inner(560, 110, 250, 18, 'color = request<br>lower tiers are larger and slower', 'b5 m'))
      + cardS({ x: 120, y: 656, w: 820, h: 284, d: .4, head: 'Node layout: pools and KV transfer' }, sv(40, 96, 740, 160, pl))
      + cardS({ x: 965, y: 656, w: 835, h: 284, d: .5, cls: 'gl', head: 'Metrics: TTFT · TBT · throughput · goodput' }, sv(60, 86, 720, 110, mt) + inner(40, 210, 760, 18, 'throughput = tokens per second, goodput = request rate served within SLO (DistServe’s definition)', 'b5'))
  });
}
mapSlide(MAPCFG, 'p1', 0, 'This deck’s methods change the serving path’s\n**scheduler, phase placement, and KV memory**', 'Structure map');

/* ---------- PART 2 batching과 메모리 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'Batching changes, within one GPU,\n**the batch unit and the KV allocation unit**', 'Batch map');
drv({ part: 'p2', sub: 'Orca: derivation', short: 'Orca derivation', steps: 2,
  title: 'Per-request batches hold short ones to the end, so Orca\n**re-forms batches each iteration, attention per request**',
  head: 'How to remove idle slots when batching requests of different lengths?',
  rows: [[tex(String.raw`\text{per request: } \mathcal{B} = \{A, B, C\}\ \text{to the end}\ \Rightarrow\ T_{\mathcal{B}} = \max_{i\in\mathcal{B}} \ell_i\quad(\text{short ones wait})`), 0, 110],
    [tex(String.raw`\text{per iteration: } \mathcal{B}_t = \big(\mathcal{B}_{t-1} \setminus \text{finished}\big) \cup \class{g}{\text{new requests}}`), 1, 110],
    [tex(String.raw`\underbrace{\class{g}{X \in \mathbb{R}^{(\sum_i n_i)\times H}}}_{\text{Linear · LayerNorm · GeLU}}\qquad \underbrace{\mathrm{Attn}(X_i),\ \ i \in \mathcal{B}_t}_{\text{only attention per request}}`), 2, 150]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'When batches are handed to the engine per request, as with Triton + FasterTransformer, early-finishing requests cannot return until the whole batch ends, and <b class="am">new requests wait for the current batch to finish</b>'],
    ['i', 'Attention over requests of different lengths cannot be batched, but attention has no parameters, so batching it saves no weight reads. Splitting <b class="g">only attention per request</b> costs little']],
  foot: foot(ref('Orca: A Distributed Serving System for Transformer-Based Generative Models', 'https://www.usenix.org/conference/osdi22/presentation/yu') + ', 2022, OSDI. ' + tex(String.raw`\ell_i`) + ': steps of request i, ' + tex(String.raw`n_i`) + ': tokens processed this iteration (n for a prefill request, 1 for a decode request), H: hidden dim.') });
{
  const A = 'var(--ink)', Bc = BLUE, C = SUB, D = 'var(--mute)';
  const run = (ln, st, n, lab, c, hl) => [[ln, st, 1, lab, c, 'p', hl]].concat([...Array(n).keys()].map((k) => [ln, st + 1 + k, 1, '', c, 'd', hl]));
  const s0 = tl({ lanes: ['slot 1', 'slot 2', 'slot 3', 'D waits'], T: 9, u: 92, rh: 38, lw: 110, segs: [].concat(run(0, 0, 4, 'A', A), run(1, 0, 1, 'B', Bc), [[1, 2, 3, '', '', 'x']], run(2, 0, 2, 'C', C), [[2, 3, 2, '', '', 'x']], run(0, 5, 3, 'D', D), [[1, 5, 4, '', '', 'x'], [2, 5, 4, '', '', 'x'], [3, 1, 4, 'D waits', '', 'w']]), marks: [[9, 'end 9']] });
  const s1 = tl({ lanes: ['slot 1', 'slot 2', 'slot 3', 'D waits'], T: 9, u: 92, rh: 38, lw: 110, segs: [].concat(run(0, 0, 4, 'A', A), [[0, 5, 1, '', '', 'x']], run(1, 0, 1, 'B', Bc), run(1, 2, 3, 'D', D, 1), run(2, 0, 2, 'C', C), [[2, 3, 3, '', '', 'x'], [3, 1, 1, 'wait', '', 'w']]), marks: [[6, 'end 6', NEW, 'g']] });
  evid({ part: 'p2', sub: 'Orca: serving timeline and evidence', short: 'Orca evidence', steps: 1,
    title: 'Filling a freed slot with a new request at once makes\n**the last request finish at step 6 instead of 9**',
    head: 'When do four requests finish in three batch slots?',
    fig: inner(40, 84, 600, 19, 'per-request batch', 'b8 am') + sv(40, 140, 960, 190, s0) + inner(1010, 180, 150, 19, 'slot use<br><b class="am">52%</b>', 'b5')
      + Hs(1, inner(40, 336, 700, 19, 'per-iteration batch', 'b8 g') + sv(40, 384, 960, 190, s1) + inner(1010, 424, 150, 19, 'slot use<br><b class="g">78%</b>', 'b5')),
    nar: [['e', 'No controlled comparison (system comparison vs FasterTransformer). GPT-3 175B, Azure A100 40GB, at 190 ms median normalized latency throughput goes 0.185 → <b class="g">6.81 req/s (36.9×)</b>. Also ahead on a trace with equal request lengths'],
      ['l', 'The scheduler <b class="am">reserves max_tokens of KV per request</b>, holding memory even for short outputs. That decode-only iterations barely use compute was later pointed out by Sarathi']],
    foot: foot('Example: 3 batch slots, requests A · B · C · D of 5 · 2 · 3 · 4 steps (1 prefill + decode), D arrives at step 1. Slot use = 14 busy cells ÷ all cells: ' + tex(String.raw`14/(3\cdot 9) = 52\%`) + ', ' + tex(String.raw`14/(3\cdot 6) = 78\%`) + '. Source: the paper’s §6 (Fig. 10 · 11), §4.2.') });
}
drv({ part: 'p2', sub: 'PagedAttention: derivation', short: 'Paged derivation', steps: 2,
  title: 'Contiguous KV wastes memory, so PagedAttention\n**uses blocks, keeping waste per request under B**',
  head: 'How to cut the empty space of contiguous KV reserved at max length?',
  rows: [[tex(String.raw`\text{contiguous: waste}_i = \underbrace{L_{\max} - n_i}_{\text{reserved, empty}}\ +\ \text{external fragmentation}`), 0, 120],
    [tex(String.raw`\text{token } j\ \mapsto\ \big(\class{g}{\text{table}_i[\lfloor j/B \rfloor]},\ \ j \bmod B\big)\qquad(\text{logical block} \to \text{physical block})`), 1, 110],
    [tex(String.raw`\text{waste}_i = \lceil n_i/B \rceil B - n_i\ <\ \class{g}{B},\qquad \underbrace{\text{physical blocks anywhere}}_{\text{no external fragmentation}}`), 2, 150]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Orca · FasterTransformer reserve contiguous KV at max length (e.g. 2,048) per request, so only <b class="am">20.4–38.2%</b> of KV memory holds real tokens. Multiple samples of one request cannot share KV either'],
    ['i', 'Splitting KV into fixed-size blocks like OS paging removes the need for contiguous placement, so waste shrinks to <b class="g">inside the last block</b> and blocks can be shared (page table = block table)']],
  foot: foot(paper('Efficient Memory Management for Large Language Model Serving with PagedAttention', 2023, '2309.06180') + '. B: block size (tokens), ' + tex(String.raw`L_{\max}`) + ': reserved max length, ' + tex(String.raw`n_i`) + ': current length of request i. 20.4–38.2% is from the paper’s Fig. 2 (OPT-13B).') });
{
  const RC = ['var(--ink)', BLUE, SUB], NM = ['A', 'B', 'C'], FILL = [[16, 16, 8, 0], [16, 4, 0, 0], [7, 0, 0, 0]];
  const pc = (x, y, w, h, f, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" style="fill:var(--soft);stroke:var(--soft2);stroke-width:1.5"/>' + (f ? '<rect x="' + x + '" y="' + y + '" width="' + (w * f / 16).toFixed(1) + '" height="' + h + '" rx="4" style="fill:' + c + ';fill-opacity:.75"/>' : '') + (f ? T(f === 16 ? x + w / 2 : x + w * f / 16 + w * (1 - f / 16) / 2, y + h / 2 + 6, String(f), { z: 15, b: 800, c: f === 16 ? 'bg' : 'ink' }) : '');
  let a = ''; FILL.forEach((r, i) => { a += T(-14, i * 70 + 32, NM[i] + ' (n = ' + [40, 20, 7][i] + ')', { a: 'end', z: 17, b: 800 }); r.forEach((f, j) => { a += pc(j * 98, i * 70, 92, 50, f, RC[i]); }); });
  const PH = [[0, 0, 16], [1, 1, 16], [0, 1, 16], [2, 0, 7], [-1], [1, 1, 4], [0, 2, 8], [-1], [-1], [-1], [-1], [-1]];
  let p = ''; PH.forEach((q, k) => { const x = (k % 6) * 98, y = Math.floor(k / 6) * 100; p += q[0] < 0 ? pc(x, y, 92, 50, 0) + T(x + 46, y + 32, 'empty', { z: 14, b: 700, c: 'mute' }) : pc(x, y, 92, 50, q[2], RC[q[0]]); p += T(x + 46, y + 70, String(k), { z: 13, b: 600, c: 'mute' }); });
  p += T(0, 236, 'A’s block table: 0 → 2 → 6', { a: 'start', z: 17, b: 800, c: 'ink' }) + T(0, 268, '6 free physical blocks go to other requests', { a: 'start', z: 16, b: 700, c: 'g' });
  slides.push({ part: 'p2', sub: 'PagedAttention: KV memory map', short: 'Paged figure',
    title: 'Splitting into 16-token blocks raises the example’s\n**KV utilization from 35% to 70%**', cues: [],
    foot: foot('Example: request lengths 40 · 20 · 7 tokens, B = 16. Cell number = tokens filled. Contiguous: ' + tex(String.raw`67/(3\cdot 64) = 35\%`) + ', paged: ' + tex(String.raw`67/(6\cdot 16) = 70\%`) + '. Physical block numbers are examples.'),
    body: cardS({ x: 120, y: 352, w: 820, h: 588, d: .2, head: 'Contiguous: 64 tokens (4 blocks) per request' }, sv(240, 120, 420, 260, a) + inner(40, 440, 740, 19, 'Reserved but empty cells cannot be used by other requests', 'b5 m'))
      + cardS({ x: 965, y: 352, w: 835, h: 588, d: .4, cls: 'gl', head: 'Paged: 12 physical blocks, used as needed' }, sv(110, 110, 600, 290, p) + inner(40, 440, 760, 19, 'Empty space per request occurs only in its last block (under 16)', 'b5')) });
}
{
  const cl = (x, y, lab, c, o) => '<rect x="' + x + '" y="' + y + '" width="96" height="52" rx="5" style="fill:' + c + ';fill-opacity:' + (o || .7) + ';stroke:var(--soft2);stroke-width:1.5"/>' + T(x + 48, y + 33, lab, { z: 16, b: 800, c: (o || .7) > .5 ? 'bg' : 'ink' });
  const tab = (y, nm) => T(-14, y + 33, nm, { a: 'end', z: 17, b: 800 }) + [0, 1, 2].map((k) => '<rect x="' + k * 104 + '" y="' + y + '" width="96" height="52" rx="5" style="fill:var(--card);stroke:var(--mute);stroke-width:1.5"/>' + T(k * 104 + 48, y + 33, 'logical ' + k, { z: 15, b: 700 })).join('');
  const PY = 190, px = (k) => 380 + k * 120;
  let s = tab(0, 'sample 1 table') + tab(380, 'sample 2 table') + cl(px(0), PY, 'P0', 'var(--ink)') + cl(px(1), PY, 'P1', 'var(--ink)') + cl(px(2), PY, 'P2 (8)', 'var(--ink)', .4)
    + [0, 1, 2].map((k) => AR(k * 104 + 48, 54, px(k) + 48, PY - 2, 'var(--mute)', 2.5) + AR(k * 104 + 48, 378, px(k) + 48, PY + 54, 'var(--mute)', 2.5)).join('');
  s += Gs(1, cl(px(3), PY, "P2′ (9)", NEW, .8) + L(306, 62, 330, 86, 'stroke:' + SUB + ';stroke-width:4') + L(330, 62, 306, 86, 'stroke:' + SUB + ';stroke-width:4') + AR(2 * 104 + 70, 54, px(3) + 48, PY - 2, NEW, 3.5) + T(px(3) + 48, PY - 22, 'copy, then write', { z: 16, b: 800, c: 'g' }));
  const rc = (b, col, vals) => vals.map((v, i) => T(col, 104 + i * 54, v, { z: 19, b: 800, c: b && i >= 2 ? 'g' : 'ink' })).join('');
  const rt = ['P0', 'P1', 'P2', "P2′"].map((n, i) => T(0, 104 + i * 54, n, { a: 'start', z: 18, b: 800 })).join('') + T(110, 50, 'start', { z: 17, b: 700, c: 'mute' }) + rc(0, 110, ['2', '2', '2', '—'])
    + Gs(1, T(230, 50, 'sample 1 writes', { z: 17, b: 700, c: 'g' }) + rc(1, 230, ['2', '2', '1', '1']));
  evid({ part: 'p2', sub: 'PagedAttention: copy-on-write and evidence', short: 'Paged evidence', steps: 1,
    title: 'Two samples point to the same prompt blocks\nand **copy a block only on the first write**',
    head: 'When two parallel samples write the 41st token',
    fig: svs(140, 110, 880, 440, .74, s) + inner(840, 84, 300, 17, 'reference count of physical blocks', 'b8 m') + sv(850, 100, 300, 300, rt) + inner(840, 430, 310, 19, 'Full P0 · P1 stay <b class="g">shared to the end</b>', 'b5'),
    nar: [['e', 'Controlled comparison: against Orca (Max · Pow2 · Oracle) on the same implementation with only KV reservation changed, the request rate at equal latency on ShareGPT is <b class="g">1.7–2.7×</b> Oracle and 2.7–8× Max. On OPT-13B · Alpaca the gain over Oracle is 1.3× for basic sampling and 2.3× for beam 6'],
      ['l', 'Indirection makes the attention kernel 20–26% slower than FasterTransformer. Prefix sharing supports <b class="am">only prefixes preset by the provider</b>, and KV is not kept between conversation turns']],
    foot: foot('Example: prompt 40 tokens = blocks 16 · 16 · 8, B = 16. Without sharing ' + tex(String.raw`2\cdot 3 = 6`) + ' blocks; with sharing and the copy, 4. Source: the paper’s §6.1–§6.3, §7, §4.4.') });
}

/* ---------- PART 3 prefix 재사용 ---------- */
mapSlide(MAPCFG, 'p3', 3, 'Prefix reuse keeps finished requests’ KV\n**in a tree so the next request reuses it**', 'Prefix map');
drv({ part: 'p3', sub: 'RadixAttention: derivation', short: 'Radix derivation', steps: 2,
  title: 'Instead of dropping KV and recomputing prefixes, keep it\n**in a radix tree and prefill only past the longest match**',
  head: 'How can the next request reuse a finished request’s KV?',
  rows: [[tex(String.raw`(k_t, v_t) = f(x_{1:t})\qquad(\text{causal: sees only earlier tokens})`), 0, 96],
    [tex(String.raw`x = \class{g}{p}\,\|\,u\ \ \Rightarrow\ \ \mathrm{KV}(x)_{1:|p|} = \mathrm{KV}(p)\qquad(\text{same prefix, same KV})`), 1, 110],
    [tex(String.raw`\text{prefill token} = |x| - \underbrace{\class{g}{\max_{\text{tree path } q} |\mathrm{LCP}(x, q)|}}_{\text{longest match in the radix tree}}`), 2, 160]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Existing engines drop KV when a request ends, so multiple generation calls such as few-shot · multi-turn chat · tree-of-thought <b class="am">recompute the same prefix</b>. vLLM shares only preset prefixes'],
    ['i', 'KV depends only on earlier tokens, so keeping finished requests’ KV in a radix tree as an LRU cache <b class="g">reuses common prefixes automatically</b>. Cache and running requests share one memory pool; when full, leaves with zero references are evicted first']],
  foot: foot(paper('SGLang: Efficient Execution of Structured Language Model Programs', 2023, '2312.07104') + '. LCP: longest common prefix, ' + tex(String.raw`\|`) + ': concatenation.') });
{
  const nd = (x, y, w, lab, t, c) => B(x, y, w, 56, c, c === BLUE ? 'var(--bs)' : 'var(--soft)', 8) + T(x + w / 2, y + 26, lab, { z: 17, b: 800 }) + T(x + w / 2, y + 47, t, { z: 14, b: 600, c: 'mute' });
  const ed = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2.5');
  const root = '<circle cx="20" cy="178" r="14" style="fill:var(--mute)"/>' + T(20, 214, 'root', { z: 14, b: 700, c: 'mute' });
  const r1 = ed(34, 178, 60, 178) + nd(60, 150, 200, 'S: system', '64 token', 'var(--ink)') + ed(260, 170, 300, 100) + nd(300, 72, 130, 'Q1', '32', 'var(--ink)') + ed(430, 100, 460, 100) + nd(460, 72, 130, 'A1 (answer)', '32', 'var(--ink)');
  const r2 = ed(260, 186, 300, 256) + nd(300, 228, 130, 'Q2', '32', BLUE);
  const r3 = ed(590, 100, 620, 100) + nd(620, 72, 130, 'Q3', '32', SUB);
  const ev = '<rect x="290" y="218" width="150" height="76" rx="10" style="fill:none;stroke:' + SUB + ';stroke-width:3;stroke-dasharray:7 5"/>' + T(365, 322, 'LRU eviction', { z: 17, b: 800, c: 'amber' });
  const tree = root + r1 + Gs(1, r2) + Gs(2, r3) + Gs(3, ev);
  const row = (i, nm, tot, hit, comp) => T(0, 30 + i * 70, nm, { a: 'start', z: 18, b: 800 }) + T(250, 30 + i * 70, tot, { z: 18, b: 700 }) + T(340, 30 + i * 70, hit, { z: 18, b: 800, c: 'g' }) + T(430, 30 + i * 70, comp, { z: 18, b: 800 });
  const tb = T(250, -14, 'prompt', { z: 15, b: 700, c: 'mute' }) + T(340, -14, 'reused', { z: 15, b: 700, c: 'g' }) + T(430, -14, 'computed', { z: 15, b: 700, c: 'mute' })
    + row(0, 'R1 = S Q1', '96', '0', '96') + Gs(1, row(1, 'R2 = S Q2', '96', '64', '32')) + Gs(2, row(2, 'R3 = S Q1 A1 Q3', '160', '128', '32') + L(0, 205, 470, 205, 'stroke:var(--line);stroke-width:1.5') + row(3, 'total', '352', '192', '160'));
  slides.push({ part: 'p3', sub: 'RadixAttention: radix tree', short: 'Radix figure', steps: 3,
    title: 'Three requests sharing a system prompt and chat history\n**compute only 160 of 352 prompt tokens**', cues: [],
    foot: foot('Example token counts. R3 is R1’s next turn (R1 prompt + answer A1 + new question Q3). Reused 64 = S, 128 = S + Q1 + A1. ' + tex(String.raw`96 + 32 + 32 = 160`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, head: 'How does the tree grow and shrink as requests arrive?' }, sv(80, 130, 900, 360, tree) + inner(40, 500, 960, 19, 'Each edge maps to one token sequence and its KV. Color = the request that created the node', 'b5 m'))
      + cardS({ x: 1205, y: 352, w: 595, h: 588, d: .4, cls: 'gl', head: 'Prefill tokens per request' }, sv(40, 140, 520, 330, tb)) });
}
{
  const X_ = BLUE, Y_ = SUB;
  const seq = (o) => tl({ lanes: ['run order'], T: 4, u: 170, rh: 50, lw: 120, z: 17, segs: o.map((q, i) => [0, i, 1, q[0] + (q[1] ? ' hit' : ' miss'), q[0][0] === 'X' ? X_ : Y_, q[1] ? 'p' : 'd', q[1]]) });
  evid({ part: 'p3', sub: 'RadixAttention: cache-aware scheduling and evidence', short: 'Radix evidence', steps: 1,
    title: 'A one-prefix cache ordered by longest match\n**raises hits from 0 to 2**',
    head: 'In what order to run arrivals X1 · Y1 · X2 · Y2?',
    fig: inner(60, 100, 600, 20, 'In arrival order (FCFS)', 'b8 am') + sv(60, 150, 860, 60, seq([['X1'], ['Y1'], ['X2'], ['Y2']])) + inner(60, 226, 900, 20, 'Each one evicts the previous prefix', 'b5 m')
      + Hs(1, inner(60, 320, 600, 20, 'Longest prefix match first', 'b8 g') + sv(60, 370, 860, 60, seq([['X1'], ['X2', 1], ['Y1'], ['Y2', 1]])) + inner(60, 446, 900, 20, 'Same prefixes run back to back', 'b5')),
    nar: [['e', 'Controlled comparison (Llama-7B, one A10G): in ablations swapping in no cache · a table cache without tree · FCFS · random order one at a time, <b class="g">all components are needed for the best</b> (figure values only). Headline: up to 6.4× throughput'],
      ['l', 'Greedy cache-aware scheduling <b class="am">can starve</b> requests with little sharing, and extending to multi-tier memory such as DRAM · disk is left open']],
    foot: foot('Example: queue X1 · Y1 · X2 · Y2 (X · Y are different long prefixes); the cache holds one prefix. Hit = the same prefix is in cache right before running. Source: the paper’s §6.3 (Fig. 8c), §3, §8.') });
}

/* ---------- PART 4 prefill과 decode 섞기 ---------- */
mapSlide(MAPCFG, 'p4', 4, 'Mixing makes the scheduler\n**cut prefills and add them to decode batches**', 'Mix map');
drv({ part: 'p4', sub: 'Sarathi: derivation', short: 'Sarathi derivation', steps: 2,
  title: 'Decode-only iterations leave compute idle, so Sarathi\n**adds prefill chunks up to the ridge point (295 tokens)**',
  head: 'How to use the idle compute of decode-only iterations?',
  rows: [[tex(String.raw`T_{\text{iter}}(t) = \max\Big(\dfrac{2Pt}{F},\ \dfrac{2P}{BW}\Big),\qquad t = \text{tokens this iteration}`), 0, 110],
    [tex(String.raw`\text{decode only: } t = b\ \text{(small)}\ \Rightarrow\ T_{\text{iter}} = \dfrac{2P}{BW}\qquad(\text{compute units mostly idle})`), 1, 110],
    [tex(String.raw`t = b + \class{g}{c},\quad b + c \le \underbrace{F/BW = 295}_{\text{ridge point}}\ \Rightarrow\ T_{\text{iter}} = \dfrac{2P}{BW}\ \text{unchanged}`), 2, 150]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Decode handles one token at a time and barely uses compute. On LLaMA-13B · A6000 · batch 1, decode costs <b class="am">200×</b> prefill per token. Orca said per-iteration scheduling removes pipeline bubbles, but bubbles remain'],
    ['i', 'Mixing prefill and decode in one batch evens out compute use. Chunking a prefill turns one prefill into <b class="g">several mixed batches</b> that carry more decodes (piggyback)']],
  foot: foot(paper('SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills', 2023, '2308.16369') + '. Approximation without attention FLOPs and KV bytes. F, BW: H100 SXM values. c: tokens in the added prefill chunk.') });
{
  /* 원리 장: 같은 iteration 시간 안에 담는 token. 칸 폭 = 꺾임점 295 token(예시 모델 · H100 SXM, 근거 장과 같은 값) */
  const tw = (n) => n / 295 * 596, rl = (y, t) => T(24, y + 29, t, { a: 'start', z: 17, b: 800 }), nt = (y, t, c) => T(180, y, t, { a: 'start', z: 16, b: 700, c: c || 'mute' });
  const head = (t) => T(24, 28, t, { a: 'start', z: 18, b: 600, c: 'mute' }) + T(24, 62, 'Cell width = ridge point, 295 tokens (time stays the same)', { a: 'start', z: 15, b: 700, c: 'mute' });
  const B1 = head('Each iteration holds only prefill or only decode') + rl(84, 'decode only') + kc(180, 84, 8, 44, 'v') + kc(192, 84, 584, 44, 'x') + T(484, 112, 'Empty 292 tokens: compute idles', { z: 17, b: 800, c: 'amber' })
    + nt(152, '3 tokens · 4.78 ms') + rl(190, 'prefill only') + kc(180, 190, 596, 44, 'v', 'prompt 1,024 tokens') + nt(258, '1,024 tokens · 16.6 ms: past the ridge, time grows', 'amber');
  const A1 = head('Prefill cut into 256-token chunks rides decode iterations') + rl(84, 'decode+chunk') + kc(180, 84, 8, 44, 'v') + kc(192, 84, tw(256) - 4, 44, 'a', 'chunk 256') + kc(192 + tw(256), 84, 584 - tw(256), 44, 'x')
    + nt(152, '259 tokens · still 4.78 ms', 'g') + rl(190, 'prompt 1,024') + [0, 1, 2, 3].map((i) => kc(180 + i * 151, 190, 143, 44, 'a', '3 + 256')).join('') + nt(258, 'One prompt becomes 4 mixed batches carrying decodes', 'g');
  principle({ part: 'p4', sub: 'Sarathi: iteration makeup', short: 'Sarathi principle', labs: ['Before', 'After', 'Unchanged'],
    title: 'Adding prefill chunks to idle decode compute\n**raises throughput to 1.27× the phase-split baseline**', metric: 'Throughput (baseline = 1)',
    B: { h: 'Baseline: prefill-only or decode-only', fig: B1, v: 1, t: '1.0 (baseline)' }, A: { h: 'Sarathi: decodes + a 256 prefill chunk', fig: A1, v: 1.27, t: '1.27×' },
    keep: 'Same LLaMA-13B · A6000 · 1K-context requests; only the token mix per iteration changes',
    foot: foot(paper('SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills', 2023, '2308.16369') + ' §5.2 (Fig. 11). Figure: example model on H100 SXM; bars: the paper’s LLaMA-13B · A6000 measurement (as on the evidence slide). 3 decodes are illustrative; 292 = 295 − 3. Bars start at 0.') });
}
{
  const tx0 = 220, tw = 440, tk = (v) => tx0 + v / 1100 * tw, TX = 720, TW = 230;
  const rowS = (y, lab, parts, tot, ms, c) => { let x = tx0, s = T(tx0 - 16, y + 30, lab, { a: 'end', z: 18, b: 800 });
    parts.forEach((p) => { const w = p[0] / 1100 * tw; s += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + Math.max(4, w - 2).toFixed(1) + '" height="46" rx="4" style="fill:' + p[1] + ';fill-opacity:.8"/>'; x += Math.max(4, w); });
    return s + T(Math.max(x + 12, tk(295) + 12), y + 30, tot, { a: 'start', z: 17, b: 700, c: 'mute' }) + '<rect x="' + TX + '" y="' + y + '" width="' + (ms / 16.6 * TW).toFixed(1) + '" height="46" rx="4" style="fill:' + c + ';fill-opacity:.8"/>' + T(TX + ms / 16.6 * TW + 12, y + 30, ms.toFixed(ms < 10 ? 2 : 1) + ' ms', { a: 'start', z: 18, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : 'ink' }); };
  const s = L(tk(295), -10, tk(295), 290, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 5') + T(tk(295) + 8, -14, 'ridge point 295 tokens', { a: 'start', z: 15, b: 700, c: 'mute' })
    + T(tx0, -46, 'tokens per iteration', { a: 'start', z: 16, b: 700, c: 'mute' }) + T(TX, -46, 'iteration time', { a: 'start', z: 16, b: 700, c: 'mute' })
    + rowS(0, '3 decodes only', [[3, 'var(--ink)']], '3', 4.78, 'var(--ink)') + rowS(100, '+ chunk 256', [[3, 'var(--ink)'], [256, NEW]], '259', 4.78, NEW) + rowS(200, '+ whole prompt 1,024', [[3, 'var(--ink)'], [1024, SUB]], '1,027', 16.6, SUB);
  evid({ part: 'p4', sub: 'Sarathi: token budget and evidence', short: 'Sarathi evidence',
    title: 'Adding a 256-token prefill chunk to 3 decodes\n**keeps the iteration at 4.78 ms**',
    head: 'How many tokens fit in an iteration before it gets slower?',
    fig: sv(30, 170, 1100, 300, s),
    nar: [['e', 'Controlled comparison (LLaMA-13B, A6000, 1K context): against a baseline running prefill-only · decode-only, Sarathi (chunk 256) reaches <b class="g">1.27×</b> throughput; Orca-style mixed batches at best 1.11×'],
      ['l', 'Optimizes throughput only, leaving <b class="am">latency · queuing for later</b> (tested with equal-length requests, contexts up to 3K). DistServe notes prefill still blocks decode even with chunks']],
    foot: foot(EX + '. ' + tex(String.raw`2P/BW = 4.78`) + ' ms, ' + tex(String.raw`2\cdot 8\text{B}\cdot 259/989\text{T} = 4.19 < 4.78`) + ' ms, ' + tex(String.raw`2\cdot 8\text{B}\cdot 1027/989\text{T} = 16.6`) + ' ms. Source: the paper’s §5.2 (Fig. 11), §6.') });
}
drv({ part: 'p4', sub: 'Sarathi-Serve: derivation', short: 'Sarathi-Serve derivation', steps: 2,
  title: 'Prefill-first breaks TBT and decode-first breaks TTFT,\nso **Sarathi-Serve caps prefill with a token budget τ**',
  head: 'How to resolve the prefill-first vs decode-first tradeoff?',
  rows: [[tex(String.raw`\text{prefill first (Orca · vLLM): } T_{\text{iter}} = T(b + n_{\text{prompt}})\ \Rightarrow\ \text{TBT spikes}`), 0, 100],
    [tex(String.raw`\text{decode first (FasterTransformer): new requests wait for the batch}\ \Rightarrow\ \text{TTFT grows}`), 1, 100],
    [tex(String.raw`\text{stall-free: } b + c \le \class{g}{\tau},\qquad \tau = \max\{\,t : T_{\text{iter}}(t) \le \text{TBT SLO}\,\}`), 2, 130]],
  z: 24, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Existing schedulers are decode-first (FasterTransformer) or prefill-first (Orca · vLLM), so they cannot get throughput and latency together. In vLLM a long prefill <b class="am">stalls ongoing decodes for seconds</b> (Yi-34B, 2 A100s)'],
    ['i', 'Capping prefill tokens per iteration with a budget makes iteration time nearly independent of prompt length, so new requests enter <b class="g">without stalling decode</b>']],
  foot: foot(paper('Taming Throughput-Latency Tradeoff in LLM Inference with Sarathi-Serve', 2024, '2403.02310') + '. For the example model with a 10 ms TBT SLO, ' + tex(String.raw`\tau = 10\text{ ms}\cdot 989\text{T}/16\text{G} = 618`) + '.') });
{
  const A = 'var(--ink)', D = SUB, u = 24;
  const dec = (st, n) => [...Array(n).keys()].map((k) => [0, st + k * 4.78, 4.78, 'ABC', A, 'd']);
  const r0 = tl({ lanes: ['prefill first'], T: 32, u, rh: 46, lw: 160, segs: [[0, 0, 16.6, 'D prompt 1,024 + ABC', D, 'p'], [0, 16.6, 4.78, 'ABC · D', A, 'd'], [0, 21.38, 4.78, 'ABC · D', A, 'd']] });
  const r1 = tl({ lanes: ['decode first'], T: 32, u, rh: 46, lw: 160, segs: dec(0, 3).concat([[0, 14.34, 16.57, 'D prompt 1,024', D, 'p']]) });
  const r2 = tl({ lanes: ['stall-free'], T: 32, u, rh: 46, lw: 160, segs: [0, 1, 2, 3].map((k) => [0, k * 4.78, 4.78, '256 + ABC', NEW, 'p']).concat([[0, 19.12, 4.78, 'ABC · D', A, 'd']]), ax: [[0, '0'], [10, '10'], [20, '20'], [30, '30 ms']] });
  const res = (y, a, b, ca, cb, bold) => inner(980, y, 180, 19, 'TBT <' + (bold ? 'b' : 'span') + ' class="' + ca + '">' + a + '</' + (bold ? 'b' : 'span') + '><br>TTFT <' + (bold ? 'b' : 'span') + ' class="' + cb + '">' + b + '</' + (bold ? 'b' : 'span') + '>', 'b5');
  evid({ part: 'p4', sub: 'Sarathi-Serve: serving timeline and evidence', short: 'Sarathi-Serve evidence', steps: 1,
    title: 'When a 1,024-token prompt cuts in, only stall-free\n**keeps both TBT 4.78 ms and TTFT 19.1 ms**',
    head: 'What if new request D arrives while A · B · C decode?',
    fig: sv(20, 110, 940, 60, r0) + res(104, '16.6 ms', '16.6 ms', 'am', 'w') + sv(20, 230, 940, 60, r1) + res(224, '4.78 ms', '30.9 ms', 'w', 'am')
      + Hs(1, sv(20, 350, 940, 100, r2) + res(344, '4.78 ms', '19.1 ms', 'g', 'g', 1)) + inner(40, 500, 1100, 19, 'One block = one iteration; block length = that iteration’s time (TBT)', 'b5 m'),
    nar: [['e', 'Controlled comparison (Yi-34B, 2 A100s, budget 1024): hybrid batching alone gives P99 TBT 0.68 s, chunked prefill alone P50 TTFT 1.04 s, both together <b class="g">TTFT 0.76 s · TBT 0.14 s</b>. Headline: 2.6× capacity vs vLLM on Mistral-7B · one A100 (SLO setting unverified)'],
      ['l', 'Adapting the token budget to the workload is open. Chunked prefill is slightly slower than whole prefill, so it loses to disaggregation on TTFT, and <b class="am">a quantitative comparison with disaggregation</b> is left out']],
    foot: foot(EX + '. D arrives at 0 ms while A · B · C decode. Prompt alone ' + tex(String.raw`2\cdot 8\text{B}\cdot 1024/989\text{T} = 16.6`) + ' ms, decode-first TTFT ' + tex(String.raw`3\cdot 4.78 + 16.6 = 30.9`) + ', stall-free ' + tex(String.raw`4\cdot 4.78 = 19.1`) + ' ms. Source: the paper’s §5.4.2 (Table 4), §5.1, §6.') });
}

/* ---------- PART 5 PD 분리 ---------- */
mapSlide(MAPCFG, 'p5', 5, 'PD disaggregation **separates the two phases**\nand adds KV transfer and a router between them', 'PD map');
/* Splitwise는 한 장만 받으므로 그 화면 아래 2×2 띠(N4)에 ①②④⑤를 모두 둔다 */
{
  const n = N4([['p', 'On the conversation trace, mixed continuous batching runs ≤20 active tokens 60–70% of the time, and mixing phases makes latency erratic, so GPUs are over-provisioned for SLOs'],
    ['i', 'Token phase needs no newest-GPU compute: at 350 W instead of 700 W, H100 <b class="g">token latency barely changes</b>, so phases pick GPU · power'],
    ['e', 'Controlled comparison (simulator, conversation trace, power of 40 DGX-H100s): vs Baseline-A100, Splitwise-AA gets <b class="g">2.15×</b> throughput at equal power · cost, Splitwise-HA 1.18× at 10% less cost. KV transfer: 0.8% of E2E'],
    ['l', 'H100–A100 InfiniBand links are rare, mixed GPUs fragment the datacenter, and multi-turn chat may send KV back to the prompt machine']]);
  const ch = n.top - 20 - 352;
  const s = nb(0, 40, 150, 70, 'router', 'assigns requests') + AR(158, 60, 218, 35, 'var(--mute)', 2.5) + AR(158, 90, 218, 118, 'var(--mute)', 2.5)
    + nb(222, 0, 250, 70, 'prompt pool', 'prefill', NEW) + nb(222, 90, 250, 60, 'mixed pool', 'grows and shrinks with load')
    + AR(480, 35, 640, 35, NEW, 4) + T(560, 22, 'KV sent per layer', { z: 15, b: 800, c: 'g' }) + T(560, 62, 'InfiniBand', { z: 14, b: 600, c: 'mute' }) + nb(644, 0, 250, 70, 'token pool', 'decode', NEW);
  const R = [['Config', 'prompt pool', 'token pool'], ['Splitwise-AA', 'A100', 'A100'], ['Splitwise-HA', 'H100', 'A100'], ['Splitwise-HHcap', 'H100', 'H100, 70% power']];
  slides.push({ part: 'p5', sub: 'Splitwise: node layout and narrative', short: 'Splitwise',
    title: 'Mixing idles new GPU compute in the token phase, so\n**Splitwise uses separate GPU pools: 2.15× at equal power**', cues: [],
    foot: foot(paper('Splitwise: Efficient Generative LLM Inference Using Phase Splitting', 2023, '2311.18677') + '. Source: the paper’s §III (Table I, Fig. 9), §VI-A · §VI-B (Fig. 15, Fig. 18a), §VII.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: ch, d: .2, head: 'Which pools does a request pass through?' }, sv(60, 76, 900, 150, s))
      + table(1245, 352, [180, 130, 195], R, Math.min(52, (ch - 24) / 4), 17, (i, j) => i === 2 && j > 0, .3) + n.html });
}
drv({ part: 'p5', sub: 'DistServe: derivation', short: 'DistServe derivation', steps: 2,
  title: 'Prefill on the same GPU breaks decode TBT, so DistServe\n**splits phases onto different GPUs, sized separately**',
  head: 'How to maximize per-GPU rate under TTFT and TBT SLOs?',
  rows: [[tex(String.raw`\text{colocate: } \text{TBT}_{\text{decode}} \ni T_{\text{prefill}}\qquad(\text{prefill on the same GPU blocks decode})`), 0, 100],
    [tex(String.raw`\text{goodput} = \dfrac{\max\{\lambda : \Pr[\text{TTFT} \le S_1 \wedge \text{TBT} \le S_2] \ge 90\%\}}{\#\text{GPU}}`), 1, 120],
    [tex(String.raw`\text{split: } \lambda = \min\big(\class{g}{n_P}\,\lambda_P,\ \class{g}{n_D}\,\lambda_D\big),\qquad \text{per GPU} = \dfrac{\lambda}{n_P + n_D}`), 2, 130]],
  z: 25, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Existing systems keep both phases on one GPU to share weights · KV. On 13B · one A100 (input 512 · output 64), colocated goodput is <b class="am">1.6 rps</b>, but prefill alone is 5.6 and decode alone 10 rps. Sarathi-style chunks reduce interference but do not remove it'],
    ['i', 'Putting the phases on different GPUs removes interference, and GPU count and parallelism can be tuned <b class="g">separately to the TTFT · TBT targets</b>. The KV transfer this adds is small on modern GPU clusters']],
  foot: foot(paper('DistServe: Disaggregating Prefill and Decoding for Goodput-optimized LLM Serving', 2024, '2401.09670') + '. λ: request rate (rps), ' + tex(String.raw`S_1, S_2`) + ': SLO, ' + tex(String.raw`n_P, n_D`) + ': number of prefill · decode GPUs. 1.6 · 5.6 · 10 rps from the paper’s §1 (Fig. 1).') });
{
  const g1 = nb(0, 90, 220, 90, '1 GPU', 'prefill + decode', SUB) + T(110, 220, '1.6 rps (measured)', { z: 21, b: 800, c: 'amber' });
  const g2 = nb(330, 20, 220, 80, 'prefill GPU', '5.6 rps', NEW) + nb(330, 160, 220, 80, 'prefill GPU', '5.6 rps', NEW) + AR(558, 60, 668, 118, NEW, 3) + AR(558, 200, 668, 142, NEW, 3) + T(600, 136, 'KV', { z: 16, b: 800, c: 'g' })
    + nb(672, 90, 220, 80, 'decode GPU', '10 rps', NEW) + T(781, 220, 'total 10 rps (computed)', { z: 21, b: 800, c: 'g' });
  const gb = hbar(150, 0, 220, 50, 1.6, 3.3, SUB, 'colocate', '1.6') + hbar(150, 80, 220, 50, 3.3, 3.3, NEW, '2P + 1D', '3.3');
  slides.push({ part: 'p5', sub: 'DistServe: goodput', short: 'DistServe figure',
    title: 'Grouping 5.6-rps prefill and 10-rps decode GPUs 2:1 ideally\nraises **per-GPU goodput from 1.6 to 3.3 rps**', cues: [],
    foot: foot('Example from DistServe §1 (13B, A100 80GB, input 512 · output 64, 90% SLO attainment). ' + tex(String.raw`\min(2\cdot 5.6,\ 10) = 10`) + ' rps, ' + tex(String.raw`10/3 = 3.3`) + ', ' + tex(String.raw`3.3/1.6 = 2.1`) + '×.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'What request rate can be served within SLO?' }, sv(60, 120, 1080, 260, g1 + g2))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, cls: 'gl', head: 'Goodput per GPU (rps)' }, sv(20, 120, 440, 150, gb) + inner(30, 320, 420, 19, '3.3 is an <b class="am">ideal value</b> ("Ideally") the paper computed from per-phase measurements; the measured head-to-head comparison is on the next slide', 'b5')) });
}
{
  const s = nb(0, 0, 300, 84, 'vLLM', 'colocated, default parallelism', 'var(--soft2)') + nb(370, 0, 300, 84, 'vLLM++', 'colocated + parallelism search', SUB) + nb(740, 0, 300, 84, 'DistServe', 'prefill · decode split', NEW)
    + AR(305, 42, 365, 42, 'var(--mute)', 2.5) + AR(675, 42, 735, 42, 'var(--mute)', 2.5)
    + T(150, 118, 'baseline', { z: 18, b: 800, c: 'mute' }) + T(520, 118, 'same goodput', { z: 19, b: 800, c: 'amber' }) + T(890, 118, 'goodput rises', { z: 19, b: 800, c: 'g' })
    + L(0, 150, 1040, 150, 'stroke:var(--line);stroke-width:1.5') + T(0, 186, 'Measured request rate vs vLLM (90% SLO attainment)', { a: 'start', z: 17, b: 800, c: 'mute' })
    + hbar(270, 204, 600, 36, 4.6, 5.7, NEW, 'chat · ShareGPT · OPT 13B–175B', '2.0–4.6×') + hbar(270, 252, 600, 36, 5.7, 5.7, NEW, 'code · HumanEval · OPT-66B', '5.7×') + hbar(270, 300, 600, 36, 4.3, 5.7, NEW, 'summary · LongBench · OPT-66B', '4.3×');
  evid({ part: 'p5', sub: 'DistServe: belief and counterexample', short: 'DistServe belief',
    title: 'Belief: mixing prefill and decode on one GPU is efficient\n→ Paper: **with SLOs, splitting gives higher goodput per GPU**',
    head: 'Does colocation plus parallelism search match the split?',
    fig: sv(60, 92, 1060, 350, s) + hr(462) + inner(40, 480, 1100, 18, 'Belief (paper §2.3): colocating and batching both phases, as existing systems do, is "cost-effective for service providers" (by total throughput). The paper argues this breaks once SLOs apply', 'b5 m'),
    nar: [['e', 'Controlled comparison (OPT-66B, ShareGPT, simulator within 2% of measurement): vLLM++, colocation plus parallelism search, has <b class="am">the same goodput</b> as vLLM; only the split DistServe rises (figure values only). Headline: up to 7.4× requests (vs DeepSpeed-MII) or 12.6× tighter SLO (vs vLLM)'],
      ['l', 'For offline throughput without SLOs chunked prefill is better, and with only a few GPUs there is no room to choose parallelism, so <b class="am">not splitting is simpler</b>']],
    foot: foot(paper('DistServe', 2024, '2401.09670') + ' §6.4 (Fig. 11, Table 2), §6.2 (32 A100 80GB, 25 Gbps between nodes), §7. Bars start at 0; the chatbot bar is the top of the range.') });
}
drv({ part: 'p5', sub: 'Dynamo · NIXL: derivation', short: 'Dynamo derivation', steps: 2,
  title: 'Each engine rebuilt multi-node PD splits, so Dynamo\n**moves KV-aware routing to a layer outside the engine**',
  head: 'Which prefill worker gives the shortest prefill?',
  rows: [[tex(String.raw`\text{prefill tokens on worker } w = n - \class{g}{h_w}\qquad(h_w:\ \text{prefix KV tokens cached on } w)`), 0, 110],
    [tex(String.raw`w^{*}:\ \ \text{pick by small } n - h_w\ \ \text{and}\ \ \text{low load together}\qquad(\text{KV-aware routing})`), 1, 110],
    [tex(String.raw`\text{prefill } w^{*} \xrightarrow{\ \class{g}{\text{NIXL}}\ } \text{decode},\qquad \text{idle KV} \to \text{host · disk · shared storage}`), 2, 130]],
  z: 24, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Most inference engines optimize one GPU or one node, so multi-node PD splitting · routing · KV tiers must be built <b class="am">separately per engine</b> (Dynamo README)'],
    ['i', 'An orchestration layer over vLLM · SGLang · TRT-LLM that routes requests by worker load and <b class="g">KV overlap</b> avoids duplicate prefill. The core of disaggregation is async KV transfer from prefill to decode GPUs']],
  foot: foot('NVIDIA Dynamo, 2025, ' + ref('docs.nvidia.com/dynamo', 'https://docs.nvidia.com/dynamo/latest/') + ' · GitHub ai-dynamo/dynamo. NIXL: NVIDIA Inference Xfer Library (fastest path among NVLink · RDMA · TCP).') });
{
  const hit = [3, 0, 1], wy = (k) => 10 + k * 110;
  let s = nb(0, 120, 170, 90, 'router', 'KV-aware') + nb(0, 0, 170, 80, 'Planner', 'scales workers', 'var(--soft2)') + AR(178, 22, 268, 22, 'var(--mute)', 2);
  hit.forEach((h, k) => { const c = k === 0 ? NEW : 'var(--soft2)'; s += AR(178, 165, 268, wy(k) + 40, k === 0 ? NEW : 'var(--mute)', k === 0 ? 3.5 : 2) + nb(272, wy(k), 250, 80, 'prefill worker ' + (k + 1), ' ', c)
    + [0, 1, 2, 3].map((j) => '<rect x="' + (300 + j * 50) + '" y="' + (wy(k) + 48) + '" width="44" height="22" rx="3" style="fill:' + (j < h ? NEW : 'var(--soft)') + ';fill-opacity:' + (j < h ? .7 : 1) + ';stroke:var(--soft2)"/>').join(''); });
  s += AR(530, 50, 690, 160, NEW, 4) + T(640, 92, 'NIXL', { z: 17, b: 800, c: 'g' }) + nb(694, 140, 230, 90, 'decode worker', '', 'var(--soft2)')
    + AR(810, 238, 810, 300, 'var(--mute)', 2.5) + '<g transform="translate(694,306)">' + grid({ nr: 1, nc: 3, cw: 76, ch: 50, g: 4, f: (i, j) => ({ c: 'var(--soft)', t: ['host', 'disk', 'shared'][j] }) }) + '</g>';
  evid({ part: 'p5', sub: 'Dynamo · NIXL: node layout and evidence', short: 'Dynamo evidence',
    title: 'With routing · PD · KV transfer moved outside the engine,\n**KV-aware routing alone made TTFT 2× faster**',
    head: 'The path of one request',
    fig: sv(80, 100, 960, 400, s) + inner(40, 520, 1100, 18, 'Small cells = prefix KV blocks cached on that worker (example: 3 · 0 · 1). The Planner scales workers up and down to the TTFT · TBT targets', 'b5 m'),
    nar: [['e', 'No controlled comparison. README results: KV-aware routing gives <b class="g">2× TTFT</b> on Qwen3-Coder 480B (Baseten benchmark); DeepSeek R1 on GB200 NVL72 gets 7× per-GPU throughput vs B200 without Dynamo (InferenceX). Details are in external links, unverified'],
      ['l', 'Disaggregation is not free. At low concurrency aggregated workers win, and if decode KV capacity is the bottleneck, more prefill replicas shrink it. Hence <b class="am">conditional disaggregation</b> (experimental), choosing per request whether to split']],
    foot: foot('Dynamo README "Key Results", disaggregated-serving.md "Capacity effects of disaggregation", conditional-disaggregation.md. KV tier offload (KVBM) was removed in v1.8.0, replaced by the engines’ own offload · KVCR.') });
}

/* ---------- PART 6 KV 계층 ---------- */
mapSlide(MAPCFG, 'p6', 6, 'KV tiers keep KV evicted from HBM\n**in DRAM · SSD · remote storage** for reuse', 'KV tier map');
drv({ part: 'p6', sub: 'Mooncake: derivation', short: 'Mooncake derivation', steps: 2,
  title: 'Under overload KV reuse can raise TTFT, so Mooncake\n**picks nodes by KV and rejects doomed requests early**',
  head: 'How to keep both KV reuse and SLOs under overload?',
  rows: [[tex(String.raw`\text{two ways to raise throughput: }\ \underbrace{\text{KV reuse}}_{\text{remote KV wait} \,\to\, \text{TTFT}\uparrow},\qquad \underbrace{\text{large batch}}_{\text{TBT}\uparrow}`), 0, 130],
    [tex(String.raw`\text{prefill node } w^{*} = \arg\min_{w}\Big(\underbrace{T_{\text{queue}}(w)}_{\text{queue}} + T_{\text{prefill}}\big(n - \class{g}{h_w}\big)\Big)`), 1, 130],
    [tex(String.raw`\text{predicted TTFT or TBT} > \text{SLO}\ \Rightarrow\ \class{g}{\text{reject before prefill}}`), 2, 110]],
  z: 25, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Kimi is short of GPUs, so overload at peak is routine, yet prior work <b class="am">assumes every request is served</b>. KV reuse and large batches raise throughput but increase TTFT (remote KV wait) and TBT respectively, breaking SLOs'],
    ['i', 'Scheduling centers on the KV cache. Idle CPU · DRAM · SSD form a global KV pool; the prefill node is chosen by prefix hit length and queue time together; requests that would miss the SLO are <b class="g">rejected before prefill</b>']],
  foot: foot(paper('Mooncake: A KVCache-centric Disaggregated Architecture for LLM Serving', 2024, '2407.00079') + '. ' + tex(String.raw`h_w`) + ': prefix tokens hit on node w, n: input length. Kimi averages 8,590 input · 182 output tokens.') });
{
  /* 원리 장: 같은 노드 4개를 colocate instance 4개로 쓸 때와 3P+1D + 분산 KV pool로 쓸 때 */
  const head = (t) => T(24, 28, t, { a: 'start', z: 18, b: 600, c: 'mute' });
  const node = (i, nm, sub) => { const x = 24 + i * 196; return kc(x, 52, 180, 64, 'v') + T(x + 90, 80, nm, { z: 17, b: 800 }) + T(x + 90, 104, sub, { z: 14, b: 700, c: 'mute' }) + kc(x, 132, 180, 36, 'v', 'HBM KV', 15); };
  const B1 = head('Each instance runs prefill and decode together') + [0, 1, 2, 3].map((i) => node(i, 'vLLM ' + (i + 1), 'prefill + decode')).join('')
    + kc(24, 200, 768, 64, 'x') + T(408, 240, 'Idle CPU DRAM · SSD: unused for KV', { z: 17, b: 800, c: 'amber' });
  const A1 = head('Conductor picks the prefill node by KV location') + [0, 1, 2, 3].map((i) => node(i, i < 3 ? 'prefill ' + (i + 1) : 'decode', i < 3 ? 'P pool' : 'D pool') + AR(114 + i * 196, 170, 114 + i * 196, 198, NEW, 2.5)).join('')
    + kc(24, 200, 768, 64, 'a') + T(408, 240, 'Distributed KV pool: every node’s CPU DRAM · SSD', { z: 17, b: 800, c: 'g' })
    + T(24, 312, 'Weighs prefix hit length and queue time; rejects requests it cannot serve early', { a: 'start', z: 16, b: 700, c: 'g' });
  principle({ part: 'p6', sub: 'Mooncake: instance layout', short: 'Mooncake principle', labs: ['Before', 'After', 'Unchanged'],
    title: 'Re-forming 4 instances as 3P+1D with a shared KV pool\n**raised throughput within SLO by 40% on L-Eval**', metric: 'Throughput in SLO (vLLM = 1)',
    B: { h: 'vLLM, 4 instances: each runs P + D', fig: B1, v: 1, t: '1.0 (baseline)' }, A: { h: 'Mooncake 3P+1D + shared KV pool', fig: A1, v: 1.4, t: '1.4 (+40%)' },
    keep: 'Same 4 nodes of 8 A800s · 800 Gbps RDMA · dummy LLaMA2-70B-shaped model · L-Eval · same SLO',
    foot: foot('Mooncake paper §8.1.1 (Fig. 11). Bars are L-Eval values; ArXiv Summarization gives +20%. Conceptual figure; KV transfer arrows between nodes omitted. Bars: same values as the evidence slide. Bars start at 0.') });
}
{
  const s = nb(0, 0, 220, 70, 'Conductor', 'global scheduler') + AR(228, 35, 318, 35, 'var(--mute)', 2.5)
    + nb(322, 0, 280, 70, 'prefill pool', 'GPU', 'var(--soft2)') + AR(610, 35, 700, 35, NEW, 3.5) + T(655, 22, 'KV', { z: 16, b: 800, c: 'g' }) + nb(704, 0, 280, 70, 'decode pool', 'GPU', 'var(--soft2)')
    + '<rect x="322" y="110" width="662" height="140" rx="12" style="fill:var(--gs);stroke:' + NEW + ';stroke-width:2.5;stroke-dasharray:8 5"/>' + T(653, 140, 'distributed KV pool: CPU DRAM · SSD of each node', { z: 18, b: 800, c: 'g' })
    + [0, 1, 2, 3].map((k) => nb(342 + k * 160, 160, 140, 70, 'node ' + (k + 1), 'DRAM · SSD', 'var(--soft2)')).join('') + AR(462, 104, 462, 76, NEW, 3) + AR(844, 76, 844, 104, NEW, 3);
  const bars = hbar(240, 0, 460, 30, 1, 1.4, 'var(--mute)', 'ArXiv Summ. · vLLM', 'baseline') + hbar(240, 36, 460, 30, 1.2, 1.4, NEW, 'Mooncake 3P+1D', '+20%')
    + hbar(240, 90, 460, 30, 1, 1.4, 'var(--mute)', 'L-Eval · vLLM', 'baseline') + hbar(240, 126, 460, 30, 1.4, 1.4, NEW, 'Mooncake 3P+1D', '+40%');
  evid({ part: 'p6', sub: 'Mooncake: node layout and evidence', short: 'Mooncake evidence',
    title: 'Choosing nodes by the KV pool, on the same 4 instances,\n**throughput within SLO rose 20–40% over vLLM**',
    head: 'Where is the KV, and how much more fits on the same instances?',
    fig: svs(60, 84, 1000, 250, .88, s) + sv(60, 330, 1060, 160, bars) + inner(40, 520, 1100, 18, 'Bars: throughput within SLO, 4 vLLM instances = 1', 'b5 m'),
    nar: [['e', 'Controlled comparison (4 nodes of 8 A800s, 800 Gbps RDMA between nodes, dummy model shaped like LLaMA2-70B): Mooncake 3P+1D beats 4 vLLM instances in throughput within SLO, ArXiv Summarization <b class="g">+20%</b>, L-Eval +40%. Waiting for remote KV can raise TTFT, so hit length and queue are weighed together'],
      ['l', 'Scheduling requests with different priorities · SLOs and handling partial hits remain. Decode attention gains no arithmetic intensity from batching, so the paper names <b class="am">splitting attention onto bandwidth-oriented devices</b> as a next step']],
    foot: foot('Mooncake paper §8.1.1 (Fig. 11), §1.1, §10. Bars start at 0.') });
}
drv({ part: 'p6', sub: 'LMCache: derivation', short: 'LMCache derivation', steps: 2,
  title: 'Small per-page transfers waste bandwidth, so LMCache\n**moves KV in 256-token chunks to tiers outside the engine**',
  head: 'How can other requests and engines use KV evicted from the GPU?',
  rows: [[tex(String.raw`\text{in-engine KV: gone once evicted from HBM}\ \Rightarrow\ \text{prefill again}`), 0, 100],
    [tex(String.raw`\text{chunk}_k = x_{256(k-1)+1\,:\,256k}\ \text{at a time,}\ \ \class{g}{\text{store}}:\ \text{HBM} \to \text{CPU} \to \text{disk} \to \text{remote}`), 1, 110],
    [tex(String.raw`\text{caller of }\class{g}{\text{retrieve}}:\ \underbrace{\text{next request, same engine}}_{\text{prefix reuse}}\ \text{or}\ \underbrace{\text{decode engine}}_{\text{PD transfer}}`), 2, 150]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'KV stays on the GPU within one request, yet users accumulate far more KV than GPU memory. Paged engines use small 16–64 KB pages, so moving KV off the GPU splits into <b class="am">thousands of small I/Os</b> that waste bandwidth'],
    ['i', 'Moving large chunks (256 tokens by default) instead of engine pages and overlapping compute with I/O <b class="g">fills storage · GPU bandwidth</b>. It connects to engines only through standard connectors, absorbing engine changes']],
  foot: foot(paper('LMCache: An Efficient KV Cache Layer for Enterprise-Scale LLM Inference', 2025, '2510.09665') + '. Chunk is 256 tokens by default (configurable). Control API: pin · lookup · move · compress.') });
{
  const tier = (y, nm, sub, hi) => B(300, y, 520, 70, hi ? NEW : 'var(--soft2)', hi ? 'var(--gs)' : 'var(--card)', 10) + T(330, y + 31, nm, { a: 'start', z: 19, b: 800, c: hi ? 'g' : 'ink' }) + T(330, y + 55, sub, { a: 'start', z: 15, b: 600, c: 'mute' })
    + [0, 1, 2, 3].map((j) => '<rect x="' + (600 + j * 52) + '" y="' + (y + 18) + '" width="44" height="34" rx="4" style="fill:' + (j < [4, 3, 2, 1][Math.round((y - 20) / 100)] ? BLUE : 'var(--soft)') + ';fill-opacity:.7"/>').join('');
  const s = nb(0, 20, 230, 90, 'prefill engine', 'vLLM · SGLang') + nb(0, 290, 230, 90, 'decode engine', 'another GPU')
    + tier(20, 'GPU HBM', 'in engine', 0) + tier(120, 'CPU DRAM', 'LMCache', 1) + tier(220, 'local disk', 'LMCache', 1) + tier(320, 'remote', 'Redis · Mooncake store etc.', 1)
    + AR(238, 60, 292, 155, NEW, 3) + T(250, 128, 'store', { a: 'end', z: 15, b: 800, c: 'g' }) + AR(292, 255, 238, 330, NEW, 3) + T(240, 270, 'retrieve', { a: 'end', z: 15, b: 800, c: 'g' })
    + AR(860, 155, 860, 355, 'var(--mute)', 2.5) + T(880, 260, 'demote', { a: 'start', z: 15, b: 700, c: 'mute' });
  slides.push({ part: 'p6', sub: 'LMCache: KV memory map', short: 'LMCache figure',
    title: 'LMCache demotes KV to CPU · disk · remote and\n**loads it back one way for prefix reuse and PD transfer**', cues: [],
    foot: foot('Cell = 256-token chunk (' + tex(String.raw`256\cdot 128\text{ KiB} = 32\text{ MiB}`) + ' for the example model); cell counts are examples.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'How are the KV tiers outside the engine stacked?' }, sv(220, 100, 960, 400, s)
      + inner(1230, 140, 400, 20, 'Green = moved outside the engine', 'b8 g') + inner(1230, 210, 400, 20, 'On a request, KV is loaded from the nearest tier', 'b5 m')) });
}
/* LMCache 통념 장: 원문 §9가 통념을 명시하지만 반례 근거는 사용자 보고뿐이다. 그림은 예시 모델에서 대역폭에 따른 손익분기를 계산해 반례의 조건을 보인다 */
{
  const bars = hbar(250, 0, 620, 40, 132.5, 1070, SUB, 'prefill again', '132.5 ms') + hbar(250, 56, 620, 40, 10.7, 1070, NEW, 'load · RDMA 100 GB/s', '10.7 ms')
    + hbar(250, 112, 620, 40, 1070, 1070, 'var(--mute)', 'load · ~1 GB/s', '1,070 ms');
  evid({ part: 'p6', sub: 'LMCache: belief and counterexample', short: 'LMCache belief',
    title: 'Belief: loading remote KV is slower than prefill\n→ Paper: **with fast enough storage, loading is faster**',
    head: 'Time to get KV for an 8,192-token prefix (example model · H100)',
    fig: sv(40, 100, 1100, 160, bars)
      + inner(40, 290, 1100, 24, 'Loading wins when: ' + KT(tex(String.raw`\dfrac{\kappa}{BW} < \dfrac{2P}{F}\ \iff\ BW > \class{g}{8.1\ \text{GB/s}}`)) + '  (independent of prefix length)', 'b5')
      + hr(420) + inner(40, 440, 1100, 18, 'Belief (paper §9): loading KV from remote storage is seen as "slower than performing a full prefill". The paper says this dates from when S3 was around 100 MB/s, and S3 Express is now near 1 GB/s', 'b5 m'),
    nar: [['e', 'Controlled comparison (CPU memory → GPU load bandwidth): LMCache (chunks) <b class="g">400 Gbps</b> vs vLLM’s own offloading (pages) 88 Gbps (model · GPU unverified). The counterexample has <b class="am">no controlled comparison</b>: user Company C reports 22–32% lower TTFT than full prefill by loading from its remote store (model · bandwidth not stated)'],
      ['l', 'Context truncation, keeping only recent tokens of long inputs, dropped the prefix hit rate from 85% to 45% (Company F). A research API for plugging in attention variants is deferred']],
    foot: foot(EX + '. KV ' + tex(String.raw`8192\cdot 131072 = 1.07`) + ' GB ÷ 100 GB/s = 10.7 ms, ÷ 1 GB/s = 1.07 s, recompute ' + tex(String.raw`2\cdot 8\text{B}\cdot 8192/989\text{T} = 132.5`) + ' ms, break-even ' + tex(String.raw`\kappa F/2P = 131072\cdot 989\text{T}/16\text{G} = 8.1`) + ' GB/s. Source: LMCache paper §8.6 (Table 5), §9.') });
}

/* ---------- PART 7 대규모 EP serving ---------- */
mapSlide(MAPCFG, 'p7', 7, 'Wide EP splits the MoE layer into\n**attention DP and expert EP** across many GPUs', 'EP map');
drv({ part: 'p7', sub: 'DeepSeek deployment: derivation', short: 'DeepSeek derivation', steps: 2,
  title: 'On one GPU an expert gets only 2 tokens, so DeepSeek\n**pools tokens from 144 DP ranks to reach 288**',
  head: 'How to make decode use the expert weights it reads?',
  rows: [[tex(String.raw`\text{tokens per expert} = \dfrac{b\,k}{E}\qquad(\text{one GPU holds all experts: } \tfrac{64\cdot 8}{256} = 2)`), 0, 120],
    [tex(String.raw`\text{pooled over } N\text{ attention DP ranks: } \dfrac{\class{g}{N}\,b\,k}{E} = \dfrac{144\cdot 64\cdot 8}{256} = 288`), 1, 120],
    [tex(String.raw`\underbrace{\text{expert GEMM intensity} \approx \text{tokens per expert}}_{\text{read weights once, use 288 times}}\ \approx\ 295\ (\text{ridge point})`), 2, 140]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'With only 8 of 256 experts active per layer, filling each expert’s batch needs an <b class="am">extremely large</b> total batch. To meet SLOs with high throughput, prefill and decode use different deployment units'],
    ['i', 'Cross-node EP gathers tokens from many GPUs per expert, <b class="g">growing the GEMM batch</b>, and keeps only a few experts per GPU, cutting memory access. The added communication is hidden by alternating two micro-batches']],
  foot: foot(paper('DeepSeek-V3 Technical Report', 2024, '2412.19437') + ', ' + ref('DeepSeek-V3/R1 Inference System Overview', 'https://github.com/deepseek-ai/open-infra-index') + ', 2025-02, GitHub deepseek-ai/open-infra-index. E = 256, k = 8 (routed). Per-GPU batch b = 64 is an example; 295 is the H100 SXM ridge point.') });
{
  const pf = gpus(32, 8, 26, NEW), dc = gpus(144, 16, 26, NEW);
  const s = T(0, 22, 'prefill unit: 4 nodes · EP32 · DP32', { a: 'start', z: 19, b: 800 }) + '<g transform="translate(0,44)">' + pf + '</g>' + T(250, 74, 'per GPU: 9 routed + 1 shared', { a: 'start', z: 17, b: 700 }) + T(250, 104, '32 × 9 = 288 = 256 + redundant 32', { a: 'start', z: 17, b: 800, c: 'g' })
    + T(0, 200, 'decode unit: 18 nodes · EP144 · DP144', { a: 'start', z: 19, b: 800 }) + '<g transform="translate(0,222)">' + dc + '</g>' + T(500, 252, 'per GPU: 2 routed + 1 shared', { a: 'start', z: 17, b: 700 }) + T(500, 282, '144 × 2 = 288 = 256 + redundant 32', { a: 'start', z: 17, b: 800, c: 'g' });
  slides.push({ part: 'p7', sub: 'DeepSeek deployment: node layout', short: 'DeepSeek figure',
    title: 'DeepSeek uses 4 prefill and 18 decode nodes as units\nand **fills 288 expert slots**',
    cues: [cue('At the V3 paper', 'The 2024-12 paper gave the decode unit as 40 nodes · EP320, with attention TP4 + SP + DP80')],
    foot: foot('Values from DeepSeek-V3/R1 Inference System Overview (2025-02). One cell = one GPU. EPLB replicates heavily loaded experts into redundant slots.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'How are experts split across the two deployment units?' }, sv(80, 100, 1120, 440, s)) });
}
{
  const C = 'var(--ink)', M = BLUE;
  const s0 = tl({ lanes: ['compute', 'comms'], T: 6.5, u: 150, rh: 44, lw: 90, segs: [[0, 0, 2, 'attention', C], [1, 2, 1, 'dispatch', C], [0, 3, 2, 'MoE', C], [1, 5, 1, 'combine', C]], marks: [[6, '6', 'var(--ink)']] });
  const s1 = tl({ lanes: ['compute', 'comms'], T: 6.5, u: 150, rh: 44, lw: 90, segs: [[0, 0, 1, 'attn ①', C], [0, 1, 1, 'attn ②', M], [1, 1, .5, 'disp ①', C, 'p', 1], [1, 2, .5, 'disp ②', M, 'p', 1], [0, 2, 1, 'MoE ①', C], [0, 3, 1, 'MoE ②', M], [1, 3, .5, 'comb ①', C, 'p', 1], [1, 4, .5, 'comb ②', M]], marks: [[4.5, '4.5', NEW, 'g']] });
  evid({ part: 'p7', sub: 'DeepSeek deployment: two-batch overlap and evidence', short: 'DeepSeek evidence', steps: 1,
    title: 'All-to-all comms stall compute, so two micro-batches\nalternate to **hide comms behind each other’s compute**',
    cues: [cue('decode', 'Decode stages are uneven in length, so it uses a 5-stage pipeline with attention split in two')],
    head: 'When does communication happen in one MoE layer?',
    fig: inner(50, 92, 600, 19, 'one batch', 'b8') + sv(40, 150, 1100, 110, s0)
      + Hs(1, inner(50, 290, 900, 19, 'micro-batch ① · ② (blue): green border = comms overlapped with compute', 'b8 g') + sv(40, 350, 1100, 110, s1) + inner(50, 500, 1100, 20, '<b class="g">3 of 4</b> comm cells overlap compute: 6 → 4.5 units', 'b5')),
    nar: [['e', 'No controlled comparison. One day of production stats (2025-02-27–28): per H800 node, about 73.7k prefill input tokens/s (incl. KV hits) and about <b class="g">14.8k decode output tokens/s</b>; 56.3% of input hit the on-disk KV cache'],
      ['l', 'EP adds the complexity of cross-node communication and load balance across DP. The source published only design and statistics, and <b class="am">open-source implementations fell short of that throughput</b> (SGLang blog intro)']],
    foot: foot('Cell lengths are examples (compute 2 · comms 1 unit). A micro-batch is half size: compute 1 · comms 0.5. The source alternates two micro-batches in prefill. Source: ' + ref('open-infra-index overview', 'https://github.com/deepseek-ai/open-infra-index') + ', operational statistics section.') });
}
drv({ part: 'p7', sub: 'SGLang large-scale EP: derivation', short: 'SGLang derivation', steps: 2,
  title: 'Open implementations fell short of DeepSeek, so SGLang\n**adds 288-slot EP to DP attention, split as 72 · 32**',
  head: 'How to pick an EP size that fits the number of H100 nodes?',
  rows: [[tex(String.raw`E = 256 = 2^8:\ \ N \mid 256\ \Rightarrow\ N \in \{8, 16, 32, 64, 128, 256\}`), 0, 100],
    [tex(String.raw`E' = 256 + \class{g}{32} = 288 = 2^5\cdot 3^2`), 1, 100],
    [tex(String.raw`N \in \{12, 32, 72, 144, \dots\}:\ \ \underbrace{288/72 = 4}_{\text{decode, 9 nodes}},\ \ \underbrace{288/32 = 9}_{\text{prefill, 4 nodes}}`), 2, 150]],
  z: 26, top: 92, lw: 1100, cues: [],
  nar: [['p', 'DeepSeek published only its inference system design, and open-source serving of MLA and MoE at scale fell short of its throughput. MLA has one KV head, so TP sharding <b class="am">duplicates KV on every device</b>'],
    ['i', 'Attention is split by DP to remove KV duplication and experts by EP. 32 redundant experts make 288 slots, so the EP size can <b class="g">match the node count</b>. PD is split so prefill and decode use different DeepEP modes']],
  foot: foot('SGLang team, ' + ref('LMSYS blog', 'https://lmsys.org/blog/2025-05-05-large-scale-ep/') + ' 2025-05-05, "Deploying DeepSeek with PD Disaggregation and Large-Scale Expert Parallelism on 96 H100 GPUs". N: EP size (GPU count).') });
{
  /* 원리 장: 같은 H100 96장을 TP16 × 6으로 쓸 때와 PD 분리 + DP attention + EP72(decode)로 쓸 때. 그림은 GPU 16장만 그린다 */
  const head = (t) => T(24, 28, t, { a: 'start', z: 18, b: 600, c: 'mute' }), nt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 16, b: 700, c: c || 'mute' });
  const g16 = (k, lab) => [...Array(16).keys()].map((n) => kc(24 + (n % 8) * 96, 56 + Math.floor(n / 8) * 58, 88, 48, k, lab(n), 15)).join('');
  const B1 = head('16 GPUs form a group (TP16); 6 groups serve separately') + g16('v', () => 'KV copy') + nt(200, 'MLA has one KV head, so under TP all 16 GPUs store the same KV', 'amber') + nt(280, 'Figure: one group (16 GPUs)', 'mute', 15);
  const A1 = head('decode on 9 nodes · 72 GPUs: attention DP, expert EP') + g16('a', (n) => 'KV ' + (n + 1)) + nt(200, 'Each GPU stores only its own requests’ KV (no copies)', 'g')
    + nt(240, '288 expert slots ÷ 72 GPUs = 4 slots per GPU', 'ink') + nt(280, 'Figure: 16 of the 72 GPUs', 'mute', 15);
  principle({ part: 'p7', sub: 'SGLang large-scale EP: parallel layout', short: 'SGLang principle', labs: ['Before', 'After', 'Unchanged'],
    title: 'Splitting attention by DP instead of TP, experts by EP72,\n**raised per-node decode throughput to 5.2× TP16**', metric: 'Decode per node (TP16 = 1)',
    B: { h: 'TP16 × 6: attention split by TP too', fig: B1, v: 1, t: '1.0 (baseline)' }, A: { h: 'PD split + DP attention + EP72', fig: A1, v: 5.2, t: '5.2× (22.3k)' },
    keep: 'Same 96 H100s · same DeepSeek model · 2K input; measured as decode tokens/s per node',
    foot: foot('SGLang team, ' + ref('LMSYS blog', 'https://lmsys.org/blog/2025-05-05-large-scale-ep/') + ' 2025-05-05, "Evaluation" section. 22.3k = 22,282 tokens/s per node. After: decode measured alone on top of PD disaggregation. Conceptual figure showing only 16 GPUs. Bars: same values as the evidence slide. Bars start at 0.') });
}
{
  const pf = gpus(32, 8, 40, NEW), dc = gpus(72, 8, 30, NEW);
  const s = T(0, 22, 'prefill: 4 nodes · EP32', { a: 'start', z: 19, b: 800 }) + '<g transform="translate(0,40)">' + pf + '</g>' + T(0, 230, '1K · 2K · 4K input:', { a: 'start', z: 16, b: 700 }) + T(0, 258, '57.7k · 54.5k · 50.3k per node', { a: 'start', z: 16, b: 700 })
    + T(420, 22, 'decode: 9 nodes · EP72', { a: 'start', z: 19, b: 800 }) + '<g transform="translate(420,40)">' + dc + '</g>' + T(420, 360, '2K input: 22.3k per node', { a: 'start', z: 16, b: 700 });
  const chips = ['DeepEP normal · low-latency', 'DP attention', 'PD split (Mooncake · NIXL)', 'two-batch overlap', 'EPLB 288 slots'].map((t, i) => B(0, i * 50, 300, 40, NEW, 'var(--gs)', 8) + T(150, i * 50 + 27, t, { z: 15, b: 800, c: 'g' })).join('');
  evid({ part: 'p7', sub: 'SGLang large-scale EP: node layout and evidence', short: 'SGLang evidence',
    title: 'The open 96×H100 reproduction, decode on 9 nodes EP72,\nreaches **22.3k tokens/s per node, 5.2× TP16**',
    head: 'Layouts with the two phases measured separately (tokens/s)',
    fig: sv(40, 96, 720, 400, s) + inner(830, 84, 300, 17, 'components', 'b8 m') + sv(830, 120, 300, 260, chips),
    nar: [['e', 'Controlled comparison: on the same 96×H100 vs TP16 × 6, decode (9 nodes EP72, 2K input) reaches 22,282 tokens/s per node, <b class="g">5.2×</b>; prefill (4 nodes EP32) up to 3.3×. EPLB adds 1.49× prefill · 2.54× decode'],
      ['l', 'Focused on throughput: TTFT 2–5 s and ITL about 100 ms, so <b class="am">latency optimization remains</b> for real-time use. Each phase was measured alone, assuming ample resources for the other']],
    foot: foot(ref('LMSYS blog', 'https://lmsys.org/blog/2025-05-05-large-scale-ep/') + ' 2025-05-05, values from "Evaluation" (the intro gives 52.3k for 2,000-token input prefill), "EPLB", "Limitations and Future Work". One cell = one GPU.') });
}
/* MegaScale-Infer 문제 장: 원문 §2.3의 A100 roofline 추정으로 MoE FFN이 decode에서 메모리에 묶이는 정도를 보인다 */
{
  const s = hbar(300, 0, 560, 44, 156, 156, 'var(--ink)', 'needed to be compute-bound', '156 tokens') + hbar(300, 60, 560, 44, 39, 156, SUB, 'Mixtral 8x22B per expert', '39 tokens')
    + T(300, 150, 'theoretical FFN MFU = 39 / 156 = 25%', { a: 'start', z: 22, b: 800, c: 'amber' })
    + L(0, 186, 1060, 186, 'stroke:var(--line);stroke-width:1.5')
    + [0, 1, 2].map((k) => nb(0, 210 + k * 76, 230, 62, 'attention ' + ['①', '②', '③'][k], 'DP replica', BLUE) + AR(238, 241 + k * 76, 418, 317, NEW, 3)).join('')
    + nb(422, 272, 280, 90, 'expert GPU', 'gathers tokens from all replicas', NEW)
    + T(740, 300, 'attention and FFN on different GPUs', { a: 'start', z: 18, b: 800 }) + T(740, 332, '(disaggregated EP, AFD branch)', { a: 'start', z: 16, b: 700, c: 'mute' });
  slides.push({ part: 'p7', sub: 'MegaScale-Infer: problem', short: 'MegaScale problem',
    title: 'Decode gives an expert 39 tokens, so FFN MFU is 25%;\n**tokens from many attention replicas** fill it', cues: [],
    foot: foot(paper('MegaScale-Infer: Serving Mixture-of-Experts at Scale with Disaggregated Expert Parallelism', 2025, '2504.02263') + ' §2.3. A100-SXM-80GB 312 TFLOPS · 2 TB/s, BF16. 156 = 312 / 2, 39 = 156 · 2/8, MFU = 2/8. The paper’s roofline estimates.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'How many tokens per expert make the FFN compute-bound on A100?' }, sv(60, 96, 1060, 470, s))
      + NC(1325, 352, 475, 588, [['p', 'MoE’s lower compute does not translate into lower serving cost. On A100 the FFN needs 156 tokens to be compute-bound, but Mixtral 8x22B (top-2, 8 experts) gives 39 per expert, so theoretical MFU is <b class="am">25%</b>. KV memory and latency targets prevent a larger batch'],
        ['i', 'Detaching attention and replicating it with DP gathers tokens from many replicas into one expert, so <b class="g">experts become compute-bound</b>. With the modules on different GPUs, attention can use bandwidth-cheap GPUs and FFN compute-cheap ones']]) });
}
drv({ part: 'p7', sub: 'MegaScale-Infer: derivation', short: 'MegaScale derivation', steps: 2,
  title: 'For two separate nodes never to wait on each other,\n**3 or 4 micro-batches are needed, by communication ratio**',
  head: 'How many micro-batches keep both nodes from waiting?',
  rows: [[tex(String.raw`T_a \approx T_e,\qquad T_c < T_f = \max(T_a, T_e)`), 0, 96],
    [tex(String.raw`m\,T_f \ \ge\ 2\,(T_f + T_c)\qquad(\text{a layer of compute covers one micro-batch round trip})`), 1, 110],
    [tex(String.raw`m \ge 2\Big(1 + \dfrac{T_c}{T_f}\Big):\quad \dfrac{T_c}{T_f} < \tfrac12 \Rightarrow \class{g}{m \ge 3},\quad \text{otherwise} \Rightarrow \class{g}{m \ge 4}`), 2, 150]],
  z: 26, top: 92, lw: 1100, fig: fig2(1260, 380, ['ping-pong', 'm micro-batches alternate between attention and expert nodes'], ['M2N', 'All2All becomes M senders · N receivers']), cues: [],
  foot: foot('MegaScale-Infer paper §4. ' + tex(String.raw`T_a, T_e`) + ': attention · expert compute time of one micro-batch, ' + tex(String.raw`T_c`) + ': one-way communication time, m: number of micro-batches.') });
{
  const c = ['var(--ink)', BLUE, SUB], lan = ['attention', 'A → E', 'expert', 'E → A'];
  const one = [[0, 0, 1, '①', c[0]], [1, 1, .4, '', c[0]], [2, 1.4, 1, '①', c[0]], [3, 2.4, .4, '', c[0]], [0, 2.8, 1, '①', c[0]], [1, 3.8, .4, '', c[0]], [2, 4.2, 1, '①', c[0]], [3, 5.2, .4, '', c[0]]];
  const mb = (i, a1, e1, a2, e2) => [[0, a1, 1, '', c[i]], [1, a1 + 1, .4, '', c[i]], [2, e1, 1, '', c[i]], [3, e1 + 1, .4, '', c[i]], [0, a2, 1, '', c[i]], [1, a2 + 1, .4, '', c[i]], [2, e2, 1, '', c[i]], [3, e2 + 1, .4, '', c[i]]];
  const lab = (q, i) => (q[0] === 0 || q[0] === 2) ? Object.assign([], q, { 3: ['①', '②', '③'][i] }) : q;
  const three = [].concat(mb(0, 0, 1.4, 3, 4.4).map((q) => lab(q, 0)), mb(1, 1, 2.4, 4, 5.4).map((q) => lab(q, 1)), mb(2, 2, 3.4, 5, 6.4).map((q) => lab(q, 2)));
  const s0 = tl({ lanes: lan, T: 8, u: 110, rh: 32, g: 8, lw: 120, segs: one, marks: [[5.6, '5.6']] });
  const s1 = tl({ lanes: lan, T: 8, u: 110, rh: 32, g: 8, lw: 120, segs: three, marks: [[7.8, '7.8', NEW, 'g']] });
  evid({ part: 'p7', sub: 'MegaScale-Infer: ping-pong and evidence', short: 'MegaScale evidence', steps: 1,
    title: 'Running 3 micro-batches on two nodes that used to wait\n**raises attention busy time from 36% to 100%**',
    head: 'When are the nodes idle across two layers?',
    fig: inner(40, 84, 560, 19, 'm = 1: one side computes while the other waits', 'b8 am') + inner(700, 84, 440, 19, 'circled number = micro-batch, thin cell = comms', 'b5 m') + sv(30, 140, 1000, 160, s0)
      + Hs(1, inner(40, 318, 800, 19, 'm = 3 (ping-pong): ① ② ③ take turns filling attention', 'b8 g') + sv(30, 374, 1000, 160, s1)),
    nar: [['e', 'Controlled comparison (Ampere 80GB, vs colocated vLLM with similar kernel speed): disaggregation alone (NCCL) gives up to <b class="g">4.66×</b> throughput; the custom M2N · ping-pong add up to 1.53×. Micro-batches 1 → 2 give 1.9×. Headline: up to 1.90× per-GPU decode throughput (vs TensorRT-LLM, TBT 150 ms)'],
      ['l', 'Ping-pong works only when attention and FFN compute times are similar, and it does not cut one micro-batch’s token latency. In real traffic <b class="am">expert load is highly imbalanced</b>']],
    foot: foot('Example: ' + tex(String.raw`T_f = 1,\ T_c = 0.4`) + ', 2 MoE layers. ' + tex(String.raw`3\cdot 1 \ge 2(1 + 0.4) = 2.8`) + '. Attention busy share: ' + tex(String.raw`2/5.6 = 36\%`) + ' at m = 1, 100% over 0–6 at m = 3. Decode throughput per cost on mixed GPUs (H20 + L40S) is 1.86× TensorRT-LLM (paper §1 contributions · §7.2; the §1 body says 1.7×). Source: the paper’s §7.4 (Fig. 13 · 14), §7.2, §8.') });
}
{
  const s = nb(0, 140, 190, 90, 'vision encoder', '1 GPU, cheap GPU', 'var(--soft2)') + AR(198, 185, 268, 185, 'var(--mute)', 2.5)
    + B(272, 100, 300, 170, NEW, 'var(--gs)', 10) + T(422, 140, 'prefill', { z: 20, b: 800, c: 'g' }) + T(422, 175, 'EP 2~8 · DP 2~8', { z: 17, b: 800, c: 'g' }) + T(422, 205, 'regular 8-GPU server', { z: 15, b: 600, c: 'mute' }) + T(422, 232, '64 GPU', { z: 15, b: 600, c: 'mute' })
    + AR(580, 185, 690, 185, NEW, 3.5) + T(635, 170, 'KV', { z: 16, b: 800, c: 'g' })
    + B(694, 100, 300, 170, NEW, 'var(--gs)', 10) + T(844, 140, 'decode', { z: 20, b: 800, c: 'g' }) + T(844, 175, 'Wide EP 64~128', { z: 17, b: 800, c: 'g' }) + T(844, 205, '64–128-GPU supernode', { z: 15, b: 600, c: 'mute' }) + T(844, 232, '64 GPU', { z: 15, b: 600, c: 'mute' })
    + '<rect x="272" y="330" width="722" height="90" rx="12" style="fill:var(--bs);stroke:' + BLUE + ';stroke-width:2.5"/>' + T(633, 368, 'storage nodes: 3FS ~100 PiB SSD, KV kept over 72 hours', { z: 18, b: 800, c: 'blue' }) + T(633, 398, 'TTL agent 3 days · chatbot 7 days', { z: 15, b: 600, c: 'mute' })
    + AR(422, 276, 422, 324, BLUE, 2.5) + AR(844, 324, 844, 276, BLUE, 2.5);
  slides.push({ part: 'p7', sub: 'DeepInfer: node layout', short: 'DeepInfer figure',
    title: 'Aiming at multiple vendors and 72-hour KV retention,\n**DeepInfer uses small EP for prefill, Wide EP for decode**',
    cues: [cue('Scale', 'The source states one cluster processes 155 trillion tokens per day')],
    foot: foot('DeepInfer, 2026, ' + ref('GitHub deepseek-ai/DeepInfer', 'https://github.com/deepseek-ai/DeepInfer') + ', doc/inference_deployment_qa.md (production deployment of DeepSeek-V4.1-Flash). Smallest efficient unit = 64 prefill GPUs + 64 decode GPUs. Attention is DP (#DP = #EP), no TP · CP. EPLB redundant experts per GPU: prefill 4 · decode 1.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'E/P/D pools and storage nodes in production' }, sv(70, 90, 1060, 440, s))
      + NC(1325, 352, 475, 588, [['p', 'Three goals stated up front: run on accelerators from several vendors, build from regular 8-GPU servers (prefill) and 64–128-GPU supernodes (decode), and <b class="am">keep KV over 72 hours</b> to cut repeated prefill'],
        ['i', 'Prefill already has enough batch per expert, so it uses <b class="g">the smallest EP</b> HBM allows to cut load imbalance and NVLink traffic; decode uses Wide EP to cut expert memory traffic per step']]) });
}
drv({ part: 'p7', sub: 'DeepInfer: prefill chunks and evidence', short: 'DeepInfer evidence', steps: 1,
  title: 'To set tokens per prefill step, DeepInfer takes\n**the most tokens whose predicted time fits the budget**',
  head: 'How many tokens to compute in each prefill step?',
  rows: [[tex(String.raw`q^{*} = \max\{\, q \le 32{,}768 \ :\ \class{g}{\mathrm{cost}(q, c)} \le \text{quota} \,\}`), 0, 110],
    [tex(String.raw`\underbrace{\mathrm{cost}(q, c)}_{\text{fitted quadratic, predicted step time}}\qquad q:\ \text{tokens this step},\ \ c:\ \text{prefix length already computed}`), 1, 150]],
  z: 24, top: 92, lw: 1100, cues: [],
  nar: [['e', 'No controlled comparison numbers (only a graph comparing decode EP8 · EP64 with the same script, no numbers in text). Measured EP load imbalance (slowest rank ÷ mean): prefill EP4DP4 1.074 · EP2DP2 <b class="g">1.045</b>, decode 1.090'],
    ['l', 'KV cache management and load-balancing components are tied to internal infrastructure and <b class="am">not yet public</b>. Larger EP, once the memory bottleneck is gone, adds communication · sync cost; CP worsens EP load balance and is not used']],
  foot: foot(ref('DeepInfer', 'https://github.com/deepseek-ai/DeepInfer') + ' doc/inference_deployment_qa.md. quota = compute_quota_limit (nanoseconds). Requests are grouped by context at 16K · 64K · 256K boundaries for scheduling. The open release is offline inference and does not yet include E/P/D disaggregation or the KV cache system.') });

/* ---------- PART 8 정리 ---------- */
{
  const R = [['Method', 'What changed', 'Core idea', 'Improved metric', 'Same branch (selected)'],
    ['Orca (2022)', 'scheduler · batching', 'per-iteration batch, selective batching', 'throughput (36.9×)', 'Llumnix'],
    ['PagedAttention (2023)', 'KV memory', 'block + block table, copy-on-write', 'throughput (1.7–2.7× Oracle)', 'vLLM V4 KV management'],
    ['RadixAttention (2023)', 'KV memory · scheduler', 'radix tree retention, longest prefix first, LRU', 'TTFT · throughput', 'Marconi'],
    ['Sarathi (2023)', 'batching unit', 'prefill chunk + decode piggyback', 'throughput (1.27×)', 'POD-Attention'],
    ['Sarathi-Serve (2024)', 'scheduler', 'token budget τ, stall-free', 'TBT · capacity 2.6×', 'NanoFlow']];
  slides.push({ part: 'p8', sub: 'Summary ① within one GPU', title: 'Methods within one GPU changed the batch and KV units\nand **improved throughput and TBT together**', short: 'Summary ①', cues: [],
    foot: foot('Values in parentheses are the papers’ results: Orca on GPT-3 175B at equal latency vs FasterTransformer, PagedAttention on ShareGPT vs Orca differing only in KV reservation, Sarathi on LLaMA-13B · A6000 vs per-phase baselines, Sarathi-Serve on Mistral-7B vs vLLM.'),
    body: table(120, 352, [290, 250, 450, 330, 320], R, 84, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Method', 'What changed', 'Core idea', 'Improved metric', 'Same branch (selected)'],
    ['Splitwise · DistServe (2023 · 24)', 'node layout', 'prefill/decode pools, per-phase parallelism', 'goodput (2.0–4.6× vLLM)', 'TetriInfer · PPD · prefill deflection'],
    ['Dynamo · NIXL (2025)', 'node layout · routing', 'KV-aware routing, NIXL transfer, Planner', 'TTFT · SLA', 'llm-d'],
    ['Mooncake (2024)', 'KV memory (cluster)', 'DRAM · SSD KV pool, early rejection', 'SLO throughput +20–40%', 'Strata · DualPath'],
    ['LMCache (2025)', 'KV memory (off-engine)', '256-token chunks, CPU · disk · remote', 'throughput up to 15×', 'CacheGen · CacheBlend'],
    ['DeepSeek-V3 deployment (2025)', 'node layout · batching', 'attention DP + EP144, EPLB, TBO', 'throughput 14.8k/node', 'CloudMatrix384 · DWDP'],
    ['SGLang large-scale EP (2025)', 'node layout', 'open 96×H100 reproduction, EPLB 288 slots', '22.3k/node (5.2× TP16)', '—'],
    ['MegaScale-Infer (2025)', 'node layout · batching', 'attention · FFN split, ping-pong, M2N', 'per-GPU throughput 1.90×', 'Step-3 AFD'],
    ['DeepInfer (2026)', 'node layout · scheduler', 'E/P/D, small/Wide EP, time-budget chunks', 'throughput · TTFT', 'EvoDP']];
  slides.push({ part: 'p8', sub: 'Summary ② cluster', title: 'Cluster methods split phases · KV · experts\n**across different GPUs and storage**', short: 'Summary ②', cues: [],
    foot: foot('Numbers are the papers’ values from each method’s slides. LMCache’s 15× is the maximum with vLLM on multi-turn QA · document analysis.'),
    body: table(120, 352, [360, 240, 410, 290, 340], R, 64, 18, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Method', 'Cost cut', 'Cost added instead', 'Example value in this deck'],
    ['Orca', 'empty batch slots (time)', 'per-request attention handling', 'slot use 52 → 78%'],
    ['PagedAttention', 'KV reservation waste (capacity)', 'block table indirection', 'utilization 35 → 70%'],
    ['RadixAttention', 'prefill recompute (FLOPs)', 'tree upkeep · eviction', '352 → 160 tokens'],
    ['Sarathi(-Serve)', 'decode stall (TBT)', 'prompt split over iterations', 'TBT 16.6 → 4.78 ms'],
    ['PD split', 'phase interference (goodput)', 'KV transfer between GPUs', '1.6 → 3.3 rps/GPU (ideal, computed)'],
    ['Mooncake · LMCache', 'recompute (FLOPs · TTFT)', 'storage capacity · network bytes', '132.5 → 10.7 ms (100 GB/s)'],
    ['Wide EP', 'too little compute per weight read', 'all-to-all comms', 'tokens per expert 2 → 288'],
    ['MegaScale-Infer', 'node waiting (time)', 'micro-batches m ≥ 3 · M2N comms', 'attention busy 36 → 100%']];
  slides.push({ part: 'p8', sub: 'Cost grid', title: 'Each method cut compute, capacity or time\nand **paid in transfer or management cost**', short: 'Cost grid', cues: [],
    foot: foot('Example values are each method slide’s calculations (example model · H100 SXM) and the example in DistServe §1. 3.3 rps is the ideal value the paper computed from per-phase measurements.'),
    body: table(120, 352, [320, 390, 490, 440], R, 64, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Where', 'Serving setup', 'Source'],
    ['DeepSeek production (V4.1-Flash)', 'E/P/D split, prefill EP 2–8 · decode Wide EP 64–128, 3FS KV storage, 155T tokens per cluster per day', 'DeepInfer Q&A 2026'],
    ['DeepSeek production (V3 · R1)', 'PD split + EP144 decode, 226.75 nodes on average, 56.3% of input hits KV', 'open-infra-index 2025-02'],
    ['SGLang', 'PD split + large-scale EP as official features, GB200 NVL72 decode 2.7× H100', 'LMSYS blog 2025-05 · 06'],
    ['NVIDIA Dynamo', 'E/P/D, KV-aware routing, NIXL. After KVBM’s removal, connects engine offload · KVCR · LMCache · Mooncake', 'Dynamo docs v1.8.0'],
    ['LMCache', 'KV to CPU · disk · remote via vLLM · SGLang connectors', 'LMCache paper 2025'],
    ['Mooncake', 'KV-centric PD split in production for Kimi', 'Mooncake paper 2024']];
  slides.push({ part: 'p8', sub: 'Adoption in 2026', title: 'Frontier serving in 2026 runs PD splits, tiered KV storage\nand **Wide EP together in one system**', short: 'Adoption in 2026', cues: [],
    body: table(120, 352, [360, 880, 400], R, 80, 19, (i, j) => j === 1 && (i === 1 || i === 2), .2) });
}
{
  const C = [['Agentic multi-turn', 'Where among HBM · DRAM · SSD to keep idle KV during tool calls, and when to load it back', 'Several 2026 preprints (TripleKV · BraidKV etc.) build on predicting tool latency'],
    ['PD split revisited', 'Decode nodes handle multi-turn append-prefill directly (PPD)', 'Deflection, routing prefill to decode nodes, has also appeared'],
    ['AFD revisited', 'Where the gain of splitting attention · FFN shrinks on recent MoE models and hardware', 'A 2026 analysis paper examined it per combination']];
  slides.push({ part: 'p8', sub: 'Limits and the next lineage', title: 'Where idle agent KV lives, and when PD splits and AFD pay off,\n**remain open problems in 2026**', short: 'Limits', cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 360, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 23, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:206px;border-top:1.5px solid var(--line)"></div>' + inner(34, 228, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 740, w: 1680, h: 160, d: .6, head: 'Next' }, inner(40, 76, 1600, 22, '<b class="g">Speculative decoding</b>, drafting several decode tokens ahead, has its own deck; EP communication kernels (DeepEP) and parallelism in general are in the Parallelism deck', 'b5')) });
}
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [], body: el({ cls: 'end-t' }, 'End') });
window.DECK = { parts: PARTS, slides };
