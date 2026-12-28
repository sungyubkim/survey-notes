/* Low Precision deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 표기: 실수 x, 저정밀 값 q, scale s, x ≈ s · q, s = amax / q_max, 블록 크기 b. 행렬 곱은 Y = XW(K 축으로 누산).
 * 모든 형식 장은 같은 "로그 축 수직선"(표현 범위 · 간격)과 같은 "scale 격자"(scale 하나가 덮는 칸)를, RL 장은 같은 "두 엔진 그림"(sampler · learner)을 쓴다.
 * 방법 그림의 초록(g)은 바로 앞 방법에 없던 칸이고, 호박색(am)은 막힌 지점(넘침 · 손실 · 붕괴)이다.
 * 계보도의 갈래 색: 학습 형식(16bit · 텐서 scale) 검정, 블록 scale 초록, 추론 양자화 호박색, RL mismatch 파랑. */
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
/* nar가 있으면(논문 첫 장) 오른쪽 NC 카드에 막힌 지점·핵심 통찰을 두고, 식 카드를 1180 폭으로 줄인다(Residual / Norm deck과 같음).
 * 이때 식 글자는 zr배(줄 높이는 그대로), 오른쪽 미니 그림(폭 fw, 기본 470)은 fk배로 줄여 식 오른쪽에 붙인다 */
const drv = (o) => { const nar = !!o.nar, fk = o.fk || .72, fw = o.fw || 470, zr = nar ? (o.zr || (o.fig ? .8 : 1)) : 1, lw = nar ? (o.nlw || (o.fig ? 770 : 1100)) : (o.lw || 1060);
  let y = o.top || 88;
  const body = o.rows.map((r, i) => { const h = r[2] || 120, nx = o.rows.map((q) => q[1]).filter((b) => b > r[1]), s = Hs(r[1], inner(44, y, lw, (o.z || 30) * zr, KT(r[0]), 'b5 nw'))
    + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, lw + (nar ? 16 : 40), h - 4)) : ''); y += h; return s; }).join('');
  let fig = o.fig || '';
  if (nar && fig) fig = fig.replace(/^<div class="abs" style="left:\d+px;top:\d+px(;width:\d+px)?">/, (m, w) => '<div class="abs" style="left:' + (1180 - fw * fk - 24).toFixed(0) + 'px;top:' + (84 + 490 * (1 - fk) / 2).toFixed(0) + 'px' + (w || '') + ';transform:scale(' + fk + ');transform-origin:0 0">');
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps, cues: o.cues, foot: o.foot,
    body: cardS({ x: 120, y: 352, w: nar ? 1180 : (o.w || 1680), h: 588, d: .2, cls: 'gl', head: o.head }, body + fig) + (nar ? NC(1325, 352, 475, 588, o.nar, null, o.nz) : '') + (o.extra || '') }); };
/* 논문 서사 부품(Residual / Norm deck과 같음): 첫 장에 막힌 지점(p)·핵심 통찰(i), 마지막 장에 근거(e)·남은 한계(l)를 화면 본문으로 둔다.
 * 글 높이는 글자 폭 근사(textW)로 줄 수를 어림해 위에서부터 쌓는다. NC는 카드 높이에 맞는 가장 큰 글자(22 → 17px)를 고른다 */
const NAR = { p: '막힌 지점', i: '핵심 통찰', e: '근거', l: '남은 한계' };
const hr = (t) => '<div class="abs" style="left:30px;right:30px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
const nH = (h, w, z) => { z = z || 19; return 30 + Math.max(1, Math.ceil(textW(h.replace(/<[^>]+>/g, ''), z) * 1.06 / w)) * z * 1.45; };
const nItem = (x, y, w, it, z) => inner(x, y, w, 17, NAR[it[0]], 'b8 g') + inner(x, y + 30, w, z || 19, it[1], 'b5');
const NC = (x, y, w, h, items, d, zf) => { const need = (z) => items.reduce((a, it) => a + nH(it[1], w - 60, z) + 36, 26);
  const z = zf || [22, 21, 20, 19, 18].find((v) => need(v) <= h - 30) || 17; let t = 26, s = '';
  items.forEach((it, k) => { if (k) { s += hr(t); t += 22; } s += nItem(30, t, w - 60, it, z); t += nH(it[1], w - 60, z) + 14; }); return cardS({ x, y, w, h, d: d == null ? .4 : d, cls: 'gl' }, s); };
/* 근거 장: 왼쪽 그림 카드(1180 폭), 오른쪽 근거·남은 한계 카드 */
const evid = (o) => slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, cues: o.cues || [], foot: o.foot, steps: o.steps,
  body: (o.body || cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: o.head }, o.fig)) + NC(1325, 352, 475, 588, o.nar) });
/* 근거 장의 가로 막대 한 줄: 라벨(왼쪽), 값 v를 [mn, mx] 구간 기준 길이로, 끝에 값 글자 */
const hb = (x, y, w, h, v, mn, mx, c, lab, val) => { const bw = Math.max(3, (v - mn) / (mx - mn) * w); return T(x - 14, y + h / 2 + 7, lab, { a: 'end', z: 18, b: 700 }) + '<rect x="' + x + '" y="' + y + '" width="' + bw.toFixed(1) + '" height="' + h + '" rx="5" style="fill:' + c + ';fill-opacity:.82"/>'
  + T(x + bw + 12, y + h / 2 + 7, val, { a: 'start', z: 18, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : c === BLUE ? 'blue' : 'ink' }); };
/* 카드 안 SVG를 k배로 줄여 두는 부품(좌표는 원래 크기 기준) */
const svk = (l, t, w, h, k, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + (w * k).toFixed(0) + '" height="' + (h * k).toFixed(0) + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 근거 장 그림 아래 원문 인용 한 줄 */
const src = (t, y) => hr(y || 470) + inner(40, (y || 470) + 20, 1100, 18, t, 'b5 m');
/* 카드 안 소제목 한 줄 */
const T0 = (x, y, t, c) => inner(x, y, 540, 18, t, 'b8 ' + c);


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

const DIMC = { 'd-row': '#0a84ff', 'd-col': '#ff9f0a' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '학습 형식' },
  { id: 'p3', tag: 'PART 3', name: '추론 양자화' },
  { id: 'p4', tag: 'PART 4', name: 'RL mismatch' },
  { id: 'p5', tag: 'PART 5', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];

/* ---------- 이 deck의 부품 ---------- */
const f2 = (v) => v.toFixed(2), f3 = (v) => v.toFixed(3);
/* E2M1(FP4) 값 격자와 가장 가까운 값으로 반올림(최대 6에서 saturate) */
const E2M1 = [0, .5, 1, 1.5, 2, 3, 4, 6];
const r4 = (v) => { const a = Math.min(Math.abs(v), 6), q = E2M1.reduce((b, g) => (Math.abs(g - a) < Math.abs(b - a) ? g : b), 0); return v < 0 ? -q : q; };
/* E4M3 반올림: 정규수 지수 하한 −6, 가수 3bit, 최대 448 */
const r8 = (v) => { const a = Math.abs(v); if (!a) return 0; const e = Math.max(-6, Math.floor(Math.log2(a))), st = Math.pow(2, e - 3), q = Math.min(448, Math.round(a / st) * st); return v < 0 ? -q : q; };
/* 예시 블록 8개(PART 2 MX · MXFP8 · NVFP4가 같은 값을 쓴다). amax = 3.2 */
const BLK = [0.15, -0.4, 3.2, 0.9, -1.3, 0.05, 2.1, -0.7];

/* 로그 축 수직선: 행마다 형식 하나. 막대는 최소 subnormal(또는 최소 정규수)부터 최대값까지, 진한 부분은 정규수 구간.
 * rows: [이름, 비트, 최소 log2, 정규수 최소 log2, 최대 log2, 오른쪽 라벨, 강조]. 축 밖으로 나가는 값은 끝에 화살표 */
const LN = (o) => { const e0 = o.e0, e1 = o.e1, x0 = o.x0 || 250, w = o.w || 1000, X = (e) => x0 + (Math.min(e1, Math.max(e0, e)) - e0) / (e1 - e0) * w, rh = o.rh || 62;
  let s = ''; for (let e = Math.ceil(e0 / 4) * 4; e <= e1; e += 4) s += L(X(e), 20, X(e), 30 + o.rows.length * rh, 'stroke:var(--line);stroke-width:1') + ML(X(e), 16, [o.tl ? o.tl[e] || '' : ''], { z: 15, b: 600, c: 'mute' });
  o.rows.forEach((r, i) => { const y = 40 + i * rh, c = r[6] === 'g' ? NEW : r[6] === 'am' ? SUB : 'var(--ink)', cc = r[6] || 'ink';
    s += T(0, y + 20, r[0], { a: 'start', z: 20, b: 800, c: cc }) + T(0, y + 44, r[1], { a: 'start', z: 14, b: 600, c: 'mute' })
      + '<rect x="' + X(r[2]).toFixed(1) + '" y="' + (y + 8) + '" width="' + (X(r[3]) - X(r[2])).toFixed(1) + '" height="28" rx="3" style="fill:' + c + ';fill-opacity:.25"/>'
      + '<rect x="' + X(r[3]).toFixed(1) + '" y="' + (y + 8) + '" width="' + (X(r[4]) - X(r[3])).toFixed(1) + '" height="28" rx="3" style="fill:' + c + ';fill-opacity:.8"/>'
      + (r[2] < e0 ? AR(X(e0) + 30, y + 22, X(e0) - 14, y + 22, c, 3) : '') + (r[4] > e1 ? AR(X(e1) - 30, y + 22, X(e1) + 14, y + 22, c, 3) : '')
      + (r[5] ? ML(x0 + w + 40, y + 30, [].concat(r[5]), { a: 'start', z: 19, b: 800, c: cc }) : ''); });
  return s; };
const P2T = {'-24': tex(String.raw`2^{-24}`), '-23': tex(String.raw`2^{-23}`), '-16': tex(String.raw`2^{-16}`), '-10': tex(String.raw`2^{-10}`), '-9': tex(String.raw`2^{-9}`), '-8': tex(String.raw`2^{-8}`), '-7': tex(String.raw`2^{-7}`), '-6': tex(String.raw`2^{-6}`), '-3': tex(String.raw`2^{-3}`), '-2': tex(String.raw`2^{-2}`), '-1': tex(String.raw`2^{-1}`), '0': tex(String.raw`2^{0}`), '8': tex(String.raw`2^{8}`), '16': tex(String.raw`2^{16}`)};
const P2 = (k) => P2T[String(k)];

/* scale 격자: rows × cols 칸 행렬에서 scale 하나가 덮는 칸을 같은 색 농도로 칠한다. bh × bw 블록마다 번갈아 진하게 */
const SG = (x, y, o) => { const cs = o.cs || 14, ch = o.ch || cs, R = o.r || 8, C = o.c || 16; let s = '';
  for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { const bi = Math.floor(i / o.bh), bj = Math.floor(j / o.bw), alt = (bi + bj) % 2;
    s += '<rect x="' + (x + j * cs) + '" y="' + (y + i * ch) + '" width="' + (cs - 1.5) + '" height="' + (ch - 2) + '" rx="1.5" style="fill:' + (o.col || NEW) + ';fill-opacity:' + (alt ? .35 : .85) + '"/>'; }
  return s; };

/* 두 엔진 그림(RL 장): 왼쪽 sampler(rollout 엔진), 오른쪽 learner(학습 엔진). o.sp · o.lp: 정밀도 라벨, o.hs · o.hl · o.hw: 초록 강조(sampler · learner · weight sync), o.wl: sync 라벨 */
const ENG = (o) => { const bx = (x, name, sub, prec, hi) => B(x, 40, 420, 190, hi ? NEW : 'var(--soft2)', hi ? 'var(--gs)' : 'var(--card)', 12)
    + T(x + 210, 88, name, { z: 24, b: 800, c: hi ? 'g' : 'ink' }) + ML(x + 210, 128, [].concat(sub), { z: 19, b: 600, c: 'mute' }) + ML(x + 210, 186, [].concat(prec), { z: 22, b: 800, c: hi ? 'g' : (o.am === 'p' ? 'amber' : 'ink') });
  return bx(0, o.sn || 'sampler (rollout)', o.ss || ['vLLM · SGLang'], o.sp, o.hs) + bx(820, o.ln || 'learner (학습)', o.ls || ['FSDP · Megatron'], o.lp, o.hl)
    + AR(430, 100, 810, 100, 'var(--mute)', 3) + ML(620, 86, [o.rl || '응답 y와 ', tex(String.raw`\pi_{\text{sampler}}(y)`)], { z: 18, b: 700, c: 'mute' })
    + AR(810, 180, 430, 180, o.hw ? NEW : 'var(--mute)', 3) + ML(620, 212, [o.wl || 'weight sync θ'], { z: 18, b: 700, c: o.hw ? 'g' : 'mute' })
    + (o.mid ? ML(620, 150, [].concat(o.mid), { z: 19, b: 800, c: o.midc || 'amber' }) : ''); };

/* 작은 비용 카드: rows [항목, 이전, 이 방법], 바뀐 칸은 초록 */
const COST = (x, y, w, head, rows, d) => cardS({ x, y, w, h: 96 + rows.length * 46, d: d == null ? .5 : d, head }, rows.map((r, i) => inner(28, 86 + i * 46, w * .42, 18, r[0], 'b7 m') + inner(28 + w * .42, 86 + i * 46, w * .25, 19, r[1], 'b5') + inner(28 + w * .68, 86 + i * 46, w * .3, 19, r[2], 'b8 g')).join(''));

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 위: 학습 중 linear 층 하나의 GEMM에 수가 들어가는 경로, 가운데: 추론 배포용 weight 양자화, 아래: RL의 rollout 엔진과 trainer. 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  master: [20, 160, 150, 40, 'master weight', [2]], scale: [200, 160, 220, 40, 'scale', [2]], fmt: [450, 160, 170, 40, 'GEMM 입력 형식', [2], 0, 'FP16 · BF16 · FP8 · FP4'], gemm: [650, 160, 100, 40, 'GEMM'],
  acc: [780, 160, 110, 40, '누산', [2]], out: [920, 160, 90, 40, '출력'], loss: [1040, 160, 200, 40, 'loss scale (backward)', [2], 1],
  calib: [20, 340, 180, 40, 'calibration', [3], 1], quant: [230, 340, 180, 40, 'weight 양자화', [3]], dep: [440, 340, 160, 40, '배포 weight'],
  roll: [20, 500, 180, 40, 'rollout 엔진', [4]], tok: [230, 500, 150, 40, 'token · logp'], corr: [410, 500, 170, 40, 'mismatch 보정', [4], 1], train: [610, 500, 150, 40, 'trainer', [4]] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~4: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 학습 형식', '형식 · scale 단위 · 누산 · loss scale'], [3, 'PART 3 추론 양자화', 'weight 양자화와 calibration 보정'], [4, 'PART 4 RL mismatch', 'rollout · trainer 정밀도와 보정']],
  2: [['MPT', ['master', 'loss'], 'FP32 master weight, loss에 상수 S'], ['BF16', ['fmt'], '지수를 FP32와 같은 8bit로'], ['FP8 Formats', ['fmt', 'scale'], 'E4M3 · E5M2 두 형식, per-tensor scale'], ['TE delayed scaling', ['scale'], '직전 amax 이력으로 텐서 scale'],
    ['DeepSeek-V3 FP8', ['scale', 'acc'], '128 단위 tile scale, FP32 누산 승격'], ['OCP MX', ['scale', 'fmt'], '32원소마다 2의 거듭제곱 scale'], ['MXFP8 recipe', ['scale'], 'scale 지수 올림, gradient도 E4M3'], ['NVFP4', ['scale', 'fmt'], '16원소 E4M3 scale + 텐서 FP32 scale']],
  3: [['GPTQ', ['quant', 'calib'], '반올림 오차를 남은 열에 넘김'], ['AWQ', ['calib'], 'activation이 큰 채널을 s배 키움'], ['DeepSeek-V4 FP4 QAT', ['quant'], 'post-training에서 FP4 QAT']],
  4: [['TIS + FlashRL', ['roll', 'corr'], '양자화 rollout, 확률 비를 C에서 자름'], ['FP16 RL', ['roll', 'train'], '두 엔진을 BF16에서 FP16으로'], ['FP8-RL', ['roll', 'corr'], 'step마다 FP8 재양자화 + TIS'], ['Jet-RL', ['roll', 'train'], '학습 forward도 같은 FP8 그래프'], ['Score Centering', ['corr'], 'importance ratio 대신 score centering']] };
/* 고정 선: 세 상자는 학습 GEMM, 추론 배포, RL 루프 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(0, 96, 1250, 160, 'var(--line)', 'var(--soft)', 16) + T(16, 122, '학습: linear 층 하나의 GEMM', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [[170, 199], [420, 449], [620, 649], [750, 779], [890, 919]].map(([a, b]) => ar(a, 180, b, 180)).join('') + L(1010, 180, 1039, 180, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5')
    + B(0, 280, 1250, 130, 'var(--line)', 'var(--soft)', 16) + T(16, 306, '추론 배포: weight만 낮은 bit', { a: 'start', z: 16, b: 700, c: 'mute' }) + ar(200, 360, 229, 360) + ar(410, 360, 439, 360)
    + B(0, 434, 1250, 150, 'var(--line)', 'var(--soft)', 16) + T(16, 460, 'RL: rollout 엔진과 trainer', { a: 'start', z: 16, b: 700, c: 'mute' }) + ar(200, 520, 229, 520) + ar(380, 520, 409, 520) + ar(580, 520, 609, 520)
    + ln(685, 540, 685, 566) + ln(685, 566, 110, 566) + ar(110, 566, 110, 541) + T(790, 572, 'weight 동기화', { a: 'start', z: 15, b: 700, c: 'mute' }); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1290, ny: 330, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음.', '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Low Precision', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'font-size:150px' }, 'Low Precision')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Mixed Precision Training에서 NVFP4 · 저정밀 RL까지 · 갈래 3개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['학습 형식', 'FP16 loss scale → FP8 텐서 scale → 1×128 · 128×128 → MX 32원소 → NVFP4 16원소', 'scale 하나가 덮는 칸이 계속 작아짐'],
    ['추론 양자화', 'RTN → GPTQ(오차 보정) → AWQ(activation 기준) → DeepSeek-V4 FP4 QAT', 'weight-only PTQ에서 배포 형식 그대로 학습으로'],
    ['RL mismatch', 'TIS(비율 보정) → FP16(형식 교체) → Jet-RL(정밀도 흐름 통일) → Score Centering', 'rollout · learner 수치 차이를 보정하거나 없앰']];
  slides.push({ part: 'p1', sub: '결론', title: 'bit를 줄여 얻는 처리량의 대가인 범위 · 간격 손실을\n**점점 잘게 붙이는 scale로** 메워 왔습니다', short: '결론', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 360, w: 540, h: 560, d: .2 + i * .12, cls: i ? '' : 'gl', head: k[0] },
      inner(32, 96, 476, 24, k[1], 'b8') + hr(330) + inner(32, 356, 476, 22, k[2], i ? 'b5 m' : 'b7 g'))).join('') });
}
/* 동기 ①: 얻는 것 */
{
  const GB = [['BF16', 16, 1342], ['FP8', 8, 671], ['MXFP4', 4.25, 356]];
  let s = T(0, 20, 'DeepSeek-V3 671B의 weight 용량 (GB)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + GB.map((g, i) => hb(140, 44 + i * 74, 560, 48, g[2], 0, 1400, i ? NEW : 'var(--soft2)', g[0], g[2].toLocaleString('en-US') + ' GB · ' + g[1] + ' bit')).join('');
  const t = T(0, 20, 'tensor core 처리량 (dense, TFLOPS)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(140, 44, 560, 48, 989, 0, 2600, 'var(--soft2)', 'H100 BF16', '989') + hb(140, 118, 560, 48, 1979, 0, 2600, NEW, 'H100 FP8', '1,979 (2배)');
  slides.push({ part: 'p1', sub: '왜 필요한가 ① bit를 줄이면 얻는 것', short: '동기: 얻는 것',
    title: '원소당 bit를 절반으로 줄이면 weight 용량이 절반이 되고\n**H100 tensor core 처리량은 2배가** 됩니다', cues: [],
    foot: foot('671B × 2 byte = 1,342 GB, × 1 byte = 671 GB, ' + tex(String.raw`671\text{B} \times 4.25 / 8 \approx 356\ \text{GB}`) + '. MXFP4 4.25 bit = ' + tex(String.raw`(32 \cdot 4 + 8)/32`) + '. ' + ref('H100 SXM 사양표', 'https://www.nvidia.com/en-us/data-center/h100/') + '는 sparsity 기준 1,979 · 3,958 TFLOPS이고 dense는 그 절반으로 계산. 671B는 arXiv:2412.19437 Abstract.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: 588, d: .2, head: '같은 모델을 더 적은 bit로 두면?' }, sv(120, 84, 900, 260, s) + sv(120, 340, 900, 200, t))
      + cardS({ x: 1245, y: 352, w: 555, h: 588, d: .4, cls: 'gl', head: 'FP4까지 내리면' }, inner(32, 96, 490, 24, 'NVFP4는 BF16보다 bit가 <b class="g">3.6배</b> 적고', 'b5')
        + inner(32, 170, 490, 24, 'GB300에서 BF16보다 <b class="g">최대 6배</b> 빠름', 'b5') + hr(270) + inner(32, 296, 490, 19, 'Thinking Machines, End-to-End 4-Bit Training, 2026-11-13, Introduction', 'b5 m')
        + inner(32, 380, 490, 19, '3.6 ≈ 16 / 4.5. NVFP4 4.5 bit = ' + tex(String.raw`(16 \cdot 4 + 8)/16`) + ' + 텐서당 FP32 하나', 'b5 m')) });
}
/* 동기 ②: 잃는 것 */
{
  const TL = {}; [-24, -16, -8, 0, 8, 16].forEach((e) => { TL[e] = P2(e); });
  const R = [['FP32', '(1, 8, 23)', -149, -126, 128, [P2(-23)]], ['BF16', '(1, 8, 7)', -126, -126, 128, [P2(-7)]], ['FP16', '(1, 5, 10)', -24, -14, 15.999, [P2(-10)]],
    ['FP8 E5M2', '(1, 5, 2)', -16, -14, 15.807, [P2(-2)], 'g'], ['FP8 E4M3', '(1, 4, 3)', -9, -6, 8.807, [P2(-3)], 'g'], ['FP4 E2M1', '(1, 2, 1)', -1, 0, 2.585, [P2(-1)], 'am']];
  const s = LN({ e0: -28, e1: 18, x0: 200, w: 1000, rh: 66, rows: R, tl: TL }) + T(1240, 28, '1과 2 사이 간격', { a: 'start', z: 17, b: 700, c: 'mute' });
  slides.push({ part: 'p1', sub: '왜 필요한가 ② bit를 줄이면 잃는 것', short: '동기: 잃는 것',
    title: '지수 bit를 줄이면 범위가, 가수 bit를 줄이면\n**간격이 넓어져** 작은 값과 작은 차이를 잃습니다', cues: [],
    foot: foot('(부호, 지수, 가수) bit. 막대: 옅은 부분은 subnormal, 진한 부분은 정규수, 화살표는 축 밖으로 이어짐. 최대값 FP16 65,504, E5M2 57,344, E4M3 448, E2M1 6. 간격 = ' + tex(String.raw`2^{-\text{가수 bit}}`) + '. BF16은 subnormal 없음. arXiv:1905.12322 Table 1, arXiv:2209.05433 Table 1, arXiv:2310.10537 Table 1.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '형식마다 표현할 수 있는 크기 범위(로그 축)와 간격은?' }, sv(60, 90, 1560, 470, s)) });
}
/* 계보도: 열 = 갈래(학습 형식 둘, 추론 하나, RL 셋), 줄은 대략 연도순. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 점선 상자(위)는 다른 곳(외부 사정 · 통념)에서 온 문제, 실선 회색 칩(아래)은 "채택"(방법을 그대로 가져다 쓴 관계, 연결 판정에서 뺌) */
{
  const X = [0, 282, 564, 846, 1128, 1410], W = 262, H = 40, P = 60, Yr = (r) => 4 + r * P;
  const ST = { tf: ['var(--ink)', 'var(--soft)'], bk: [NEW, 'var(--gs)'], inf: [SUB, 'var(--soft)'], rl: [BLUE, 'var(--bs)'] };
  const N = {}, node = (id, c, r, name, sub, k) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 18, name, { z: 16.5, b: 800 }) + T(x + W / 2, y + 35, sub, { z: 12.5, b: 500, c: 'mute' }); };
  const tag = (id, c, r, a, b) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, 'var(--mute)', 'none', 10, true) + T(x + W / 2, y + 17, a, { z: 13, b: 800, c: 'mute' }) + T(x + W / 2, y + 34, b, { z: 12.5, b: 600, c: 'mute' }); };
  const chip = (id, c, r, a) => { const x = X[c] + 20, y = Yr(r) + 4; N[id] = { x, y }; return B(x, y, W - 40, 28, 'var(--soft2)', 'var(--soft)', 14) + T(x + (W - 40) / 2, y + 19, a, { z: 13, b: 700, c: 'mute' }); };
  let s = [['MP', 0, 0, 'Mixed Precision Training', '2017 · 전역 loss scale', 'tf'], ['BF', 0, 1, 'BF16 study', '2019 · 지수 8bit', 'tf'], ['F8', 0, 3, 'FP8 Formats', '2022 · E4M3 · E5M2', 'tf'],
    ['TE', 0, 4, 'TE delayed scaling', '문서 · amax 이력', 'tf'], ['V3', 0, 6, 'DeepSeek-V3 FP8', '2024 · 1×128 · 128×128', 'tf'],
    ['MX', 1, 5, 'OCP MX', '2023 · 32원소 E8M0', 'bk'], ['M8', 1, 7, 'MXFP8 recipe', '2025 · scale 올림', 'bk'], ['NV', 1, 9, 'NVFP4', '2025 · 16원소 E4M3', 'bk'],
    ['GQ', 2, 3, 'GPTQ', '2022 · 열 순서 오차 보정', 'inf'], ['AW', 2, 5, 'AWQ', '2023 · activation 기준 scale', 'inf'], ['V4', 2, 8, 'DeepSeek-V4 FP4 QAT', '2026 · MXFP4 expert', 'inf'],
    ['TI', 3, 4, 'TIS + FlashRL', '2025 · 비율 보정', 'rl'], ['JR', 3, 8, 'Jet-RL', '2026 · 정밀도 흐름 통일', 'rl'], ['F16', 4, 6, 'FP16 RL', '2025 · 두 엔진 FP16', 'rl'],
    ['SC', 4, 9, 'Score Centering', '2026 · drift 상쇄', 'rl'], ['FR', 5, 7, 'FP8-RL', '2026 · FP8 rollout + TIS', 'rl']].map((a) => node.apply(null, a)).join('');
  s += tag('tF8', 0, 2, '연산량 감소 요구 (외부 사정)', '16bit 다음 단계로 FP8') + tag('tGQ', 2, 2, 'RTN · OBQ (선택)', 'RTN 3bit 붕괴 · OBQ O(d³)') + tag('tV4', 2, 7, 'Kimi K2 Thinking 블로그', '긴 decode에서 양자화 손실')
    + tag('tTI', 3, 3, '학습 · rollout 엔진 분리 설계', '같은 BF16에서도 확률 차이') + tag('tF16', 4, 5, '통념 (BF16 study 이후)', 'BF16이 사실상 표준') + tag('tFR', 5, 6, 'rollout이 시간의 약 80%', 'step마다 재양자화 필요')
    + chip('cV4', 2, 9, '채택: V3 FP8 · OCP MX') + chip('cJR', 3, 9, '채택: V3 블록 FP8') + chip('cFR', 5, 8, '채택: TIS · V3 블록 FP8');
  const EL = (x, y, t, a, c) => T(x, y, t, { a: a || 'start', z: 13, b: 700, c: c || 'mute' });
  const ax = (id) => N[id].x + 34, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, band = (a, b) => (bot(a) + N[b].y) / 2 + 5, mid = (r) => Yr(r) + H / 2 + 5;
  const sl = (c) => 'stroke:' + c + ';stroke-width:2.2';
  const V = (a, b, c, lab, ly) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + (lab ? EL(ax(a) + 10, ly || band(a, b), lab) : '');
  const D = (a, b) => L(ax(a), bot(a), ax(b), N[b].y - 9, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(ax(b), N[b].y - 10, ax(b), N[b].y - 1, 'var(--mute)', 2);
  const U = (a, b) => AR(N[a].x + (W - 40) / 2, N[a].y, N[a].x + (W - 40) / 2, bot(b) + 1, 'var(--soft2)', 2.2);
  const RD = (a, b, c, gx) => L(N[a].x + W, cy(a), gx, cy(a), sl(c)) + L(gx, cy(a), gx, cy(b), sl(c)) + AR(gx, cy(b), N[b].x - 1, cy(b), c, 2.2);
  const e = V('MP', 'BF', 'var(--ink)', 'loss scale을 모델마다 찾아야 함') + D('tF8', 'F8') + V('F8', 'TE', 'var(--ink)', 'scale 결정 방법은 범위 밖') + V('TE', 'V3', 'var(--ink)', 'outlier가 amax 이력을 지배', mid(5))
    + RD('TE', 'MX', NEW, X[1] - 10) + EL(X[1] + 10, mid(4), '텐서 scale은 8bit 미만에서 범위 부족', 'start', 'g')
    + V('MX', 'M8', NEW, 'OCP scale 내림 → saturation', mid(6)) + AR(N.M8.x + 30, bot('M8'), N.NV.x + 30, N.NV.y - 1, NEW, 2.2) + EL(N.M8.x + 38, mid(8), '채택')
    + L(N.MX.x + W, cy('MX'), X[2] - 10, cy('MX'), sl(NEW)) + L(X[2] - 10, cy('MX'), X[2] - 10, cy('NV'), sl(NEW)) + AR(X[2] - 10, cy('NV'), N.NV.x + W + 1, cy('NV'), NEW, 2.2) + EL(X[2] - 18, mid(8), 'pow-2 scale: binade 손실', 'end', 'g')
    + D('tGQ', 'GQ') + V('GQ', 'AW', SUB, 'calibration 과적합 · reorder 필요', mid(4)) + D('tV4', 'V4') + U('cV4', 'V4')
    + D('tTI', 'TI') + L(N.TI.x + W, cy('TI'), X[4] - 10, cy('TI'), sl(BLUE)) + L(X[4] - 10, cy('TI'), X[4] - 10, cy('SC'), sl(BLUE)) + AR(X[4] - 10, cy('F16'), N.F16.x - 1, cy('F16'), BLUE, 2.2) + AR(X[4] - 10, cy('SC'), N.SC.x - 1, cy('SC'), BLUE, 2.2)
    + EL(X[4] - 18, mid(5), 'TIS 편향 · MIS 분산 · +25%', 'end') + EL(X[4] - 18, mid(7), 'clip이 drift를 다시 들임', 'end')
    + V('TI', 'JR', BLUE, '긴 rollout에서 TIS 결론 취약', mid(6)) + U('cJR', 'JR') + D('tF16', 'F16') + V('F16', 'SC', BLUE, '줄이지만 없애지 못함', mid(7) + 30)
    + D('tFR', 'FR') + U('cFR', 'FR');
  const LG = [['tf', '학습 형식: 16bit · 텐서 scale'], ['bk', '학습 형식: 블록 scale'], ['inf', '추론 양자화'], ['rl', 'RL mismatch']];
  const ly = Yr(10) + 4;
  const lg = LG.map((g, i) => B(i * 300, ly, 26, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(36 + i * 300, ly + 18, g[1], { a: 'start', z: 16, b: 600 })).join('')
    + B(1200, ly, 26, 22, 'var(--mute)', 'none', 6, true) + T(1236, ly + 18, '점선: 외부 사정 · 통념', { a: 'start', z: 16, b: 600 })
    + T(0, ly + 50, '같은 갈래의 선택 논문 · 학습 형식: FP8-LM · Smooth-SwiGLU · COAT · Quartet · Quartet II', { a: 'start', z: 18, b: 500, c: 'mute' })
    + T(0, ly + 76, '추론: LLM.int8() · SmoothQuant · QuaRot · SpinQuant · KIVI · QLoRA\u2003\u2003RL mismatch: QeRL · QaRL · QUADS · Full-Pipeline FP8 RL', { a: 'start', z: 18, b: 500, c: 'mute' })
    + T(0, ly + 102, '회색 칩: 채택(방법을 그대로 가져다 씀, 연결 판정 제외)', { a: 'start', z: 18, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 논문이 남긴 한계(화살표 라벨)를 다음 논문이 풀며\n**학습 형식 · 추론 · RL 세 갈래가** 나왔습니다', short: '계보도',
    cues: [cue('읽는 법', '열은 갈래이고 줄은 대략 연도순입니다. FP8-RL과 Jet-RL은 같은 달에 나왔고 서로 인용하지 않아 잇지 않았습니다')],
    body: svg(124, 316, 1680, 716, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const K = [['텐서 전체', 'FP8 TE', 'FP32', 4, 32], ['1 × 128', 'V3 activation', 'FP32', 1, 16], ['128 × 128', 'V3 weight', 'FP32', 4, 16], ['32원소', 'OCP MX', 'E8M0', 1, 4], ['16원소', 'NVFP4', 'E4M3 + 텐서 FP32', 1, 2]];
  slides.push({ part: 'p1', sub: '통일 표기', title: '모든 방법을 x ≈ s · q 하나로 놓고\n**scale이 덮는 칸과 scale 형식만** 바꿔 읽습니다', short: '통일 표기', cues: [],
    foot: foot('amax: 블록 안 절댓값 최대. ' + tex(String.raw`q_{\max}`) + ': 저정밀 형식의 최대값(E4M3 448, E2M1 6). 격자는 4행 × 256열만 그렸고 칸 하나가 원소 8개(가로). 같은 농도의 연속 칸이 scale 하나를 공유. 128 × 128은 아래로 128행까지 이어짐.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 210, d: .2, cls: 'gl', head: '블록 하나마다 scale 하나' },
      '<div class="abs nw" style="left:60px;top:96px;font-size:34px">' + KT(tex(String.raw`x \approx \class{g}{s}\cdot q,\qquad \class{g}{s} = \frac{\mathrm{amax}(\text{블록 } b)}{q_{\max}},\qquad q = \mathrm{round}(x / s)\ \in\ \text{저정밀 격자}`)) + '</div>')
      + K.map((k, i) => cardS({ x: 120 + i * 340, y: 588, w: 320, h: 352, d: .35 + i * .08, head: k[0] }, sv(24, 90, 280, 120, SG(0, 0, { r: 4, c: 32, cs: 8.6, ch: 30, bh: k[3], bw: k[4] }))
        + inner(24, 236, 280, 20, k[1], 'b8') + inner(24, 280, 280, 19, 'scale 형식 ' + k[2], 'b5 m'))).join('') });
}

mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 학습 GEMM의 **형식과 scale**,\n배포 weight, RL 두 엔진의 정밀도를 바꿨습니다', '구조 지도');

/* ---------- PART 2 학습 형식 ---------- */
mapSlide(MAPCFG, 'p2', 2, '학습 형식 갈래는 bit를 줄이며\n**scale이 덮는 단위를 텐서에서 16원소까지** 좁혔습니다', '학습 형식 지도');
drv({ part: 'p2', sub: 'Mixed Precision Training: 유도', short: 'MPT 유도', steps: 2,
  title: 'FP16은 아주 작은 gradient를 0으로 만들어\nMPT는 **loss에 상수 S를 곱해 gradient를 범위 안으로** 옮깁니다',
  head: 'FP16으로 학습하면서 작은 gradient를 살리려면?',
  rows: [[tex(String.raw`g \in \text{FP16}:\quad |g| < 2^{-24}\ \Rightarrow\ g = 0`), 0, 100],
    [tex(String.raw`\mathcal{L} \to \class{g}{S}\,\mathcal{L}\ \ \Rightarrow\ \ \nabla_\theta(\class{g}{S}\mathcal{L}) = \class{g}{S}\, g\qquad \underbrace{\text{모든 gradient가 같은 배율}}_{\text{chain rule}}`), 1, 150],
    [tex(String.raw`\theta_{\text{FP32}} \leftarrow \theta_{\text{FP32}} - \eta\, \frac{\class{g}{S} g}{\class{g}{S}},\quad \text{inf · NaN이면 갱신 건너뜀}`), 2, 120]],
  z: 26, top: 84, cues: [],
  nar: [['p', 'FP16은 크기가 ' + tex(String.raw`2^{-24}`) + '보다 작은 값을 0으로 만듦. Mandarin 음성 모델은 weight gradient의 약 5%가 지수 −24 아래이고, weight가 update보다 2048배 이상 크면 FP16 덧셈에서 update가 사라져 FP16 weight 직접 갱신은 <b class="am">상대 정확도 80% 손실</b>. 원문이 비판하는 앞 방법은 binary · quantized 학습(큰 CNN에서 정확도 하락)'],
    ['i', 'gradient는 작은 값에 몰려 있고 FP16 범위의 위쪽은 비어 있으므로, <b class="g">loss에 상수 하나를 곱하면</b> chain rule로 모든 gradient가 같은 배율로 표현 범위 안으로 이동함']],
  foot: foot(paper('Mixed Precision Training', 2017, '1710.03740') + ' §2, §3.1~§3.2. S: loss scale(원문 실험 8~32K). 곱셈은 FP16, 누산은 FP32.') });
{
  /* 예시 분포: log2|g| 히스토그램(정규분포 근사, 중심 −25, 표준편차 3). SSD 원문 Fig.3은 [2⁻²⁷, 2⁻²⁴) 구간이 학습에 중요하다고 적음 */
  const e0 = -36, e1 = 18, x0 = 60, w = 1460, X = (e) => x0 + (e - e0) / (e1 - e0) * w, base = 330, pd = (e) => Math.exp(-Math.pow(e + 25, 2) / 18);
  const tot = [...Array(30).keys()].reduce((a, k) => a + pd(-39 + k), 0), below = (sh) => [...Array(30).keys()].reduce((a, k) => a + (-39 + k + sh < -24 ? pd(-39 + k) : 0), 0) / tot;
  const bars = (sh, c, op) => [...Array(20).keys()].map((k) => { const e = -35 + k, h = pd(e) * 220, xs = X(e + sh); return '<rect x="' + (xs + 2).toFixed(1) + '" y="' + (base - h).toFixed(1) + '" width="' + (w / (e1 - e0) - 4).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" style="fill:' + (e + sh < -24 ? SUB : c) + ';fill-opacity:' + op + '"/>'; }).join('');
  let s = '<rect x="' + X(-24) + '" y="70" width="' + (X(16) - X(-24)) + '" height="' + (base - 70) + '" style="fill:var(--soft);fill-opacity:.6"/>' + L(X(-24), 60, X(-24), base + 6, 'stroke:' + SUB + ';stroke-width:3;stroke-dasharray:8 6')
    + ML(X(-24) + 10, 92, ['FP16 최소 subnormal ', tex(String.raw`2^{-24}`)], { a: 'start', z: 18, b: 800, c: 'amber' }) + ML(X(16) - 10, 92, ['FP16 최대 ', tex(String.raw`\approx 2^{16}`)], { a: 'end', z: 18, b: 700, c: 'mute' })
    + T((X(-6) + X(16)) / 2, 200, '비어 있는 범위', { z: 22, b: 800, c: 'mute' }) + L(x0, base, x0 + w, base, 'stroke:var(--mute);stroke-width:1.5');
  [-32, -24, -16, -8, 0, 8, 16].forEach((e) => { s += ML(X(e), base + 30, [P2(e) || String(e)], { z: 16, b: 600, c: 'mute' }); });
  s += T(x0 + w / 2, base + 64, 'gradient 크기 |g| (로그 축)', { z: 17, b: 700, c: 'mute' });
  const g0 = Gs(1, bars(0, 'var(--ink)', .55) + T(X(-35), 60, 'S = 1: 0이 되는 몫 ' + Math.round(below(0) * 100) + '%', { a: 'start', z: 20, b: 800, c: 'amber' }));
  const g1 = Gs(2, bars(3, NEW, .8) + T(X(-35), 30, 'S = 8: 0이 되는 몫 ' + Math.round(below(3) * 100) + '%', { a: 'start', z: 20, b: 800, c: 'g' }));
  slides.push({ part: 'p2', sub: 'MPT: loss scale이 옮기는 히스토그램', short: 'MPT 그림', steps: 2,
    title: 'loss에 8을 곱하면 히스토그램이 세 칸 오른쪽으로 옮겨\n**0이 되던 gradient 대부분이 FP16 범위 안에** 듭니다', cues: [],
    foot: foot('예시 분포(로그 크기가 중심 −25, 표준편차 3인 정규분포 근사). 몫은 이 분포에서 계산. 8 = ' + tex(String.raw`2^3`) + '이라 로그 축에서 세 칸. SSD 원문(Fig.3)은 0이 아닌 값 중 ' + tex(String.raw`[2^{-27}, 2^{-24})`) + ' 구간이 학습에 중요하다고 적고 scale 8을 씀. 0인 값(67%)은 그리지 않음.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'activation gradient 히스토그램을 S배 하면 FP16에서 몇 %가 0이 되나?' }, sv(40, 86, 1600, 440, s + g0 + g1)) });
}
{
  const g = T(0, 20, 'VOC2007 mAP (%)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['Multibox SSD', 76.9, null, 77.1], ['Faster R-CNN', 69.1, 68.6, 69.7]].map((r, i) => { const y = 44 + i * 190;
      return T(0, y + 20, r[0], { a: 'start', z: 19, b: 800 }) + hb(300, y + 34, 600, 34, r[1], 0, 90, 'var(--soft2)', 'FP32', r[1].toFixed(1))
        + (r[2] == null ? T(286, y + 99, 'scale 없음', { a: 'end', z: 18, b: 700 }) + T(300, y + 99, '발산', { a: 'start', z: 20, b: 800, c: 'amber' }) : hb(300, y + 76, 600, 34, r[2], 0, 90, SUB, 'scale 없음', r[2].toFixed(1)))
        + hb(300, y + 118, 600, 34, r[3], 0, 90, NEW, 'loss scale', r[3].toFixed(1)); }).join('');
  evid({ part: 'p2', sub: 'MPT: 근거', short: 'MPT 근거',
    title: '같은 SSD에서 loss scaling을 빼면 발산하고\n**넣으면 FP32의 76.9를 77.1로** 따라잡습니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 detector에서 loss scaling만 넣고 빼면' }, sv(60, 84, 1060, 400, g) + src('막대는 0에서 시작. SSD scale 8', 500)),
    nar: [['e', '통제 비교(Table 2, VOC2007 mAP): Multibox SSD는 FP32 76.9, loss scaling 없음 <b class="am">발산</b>, loss scaling <b class="g">77.1</b>. Faster R-CNN 69.1 / 68.6 / 69.7. bigLSTM(1B Word)은 scaling 없이 300K iter 이후 발산하고 scale 128이면 FP32와 맞음'],
      ['l', '"automating loss-scaling factor selection would further simplify training". 후속 BF16 study가 "FP16/FP32 mixed precision training entails loss scaling"이고 RNN은 scale 결정이 반복 튜닝이라고 받음']],
    foot: foot(paper('Mixed Precision Training', 2017, '1710.03740') + ' §4.3 Table 2, §4.5 Fig.5, §5.') });
}
{
  const bits = (y, name, e, m, hi) => { const u = 13; let s = T(0, y + 20, name, { a: 'start', z: 18, b: 800, c: hi ? 'g' : 'ink' }), x = 90;
    const box = (n, c, op, lab) => { const r = '<rect x="' + x + '" y="' + y + '" width="' + (n * u - 2) + '" height="28" rx="3" style="fill:' + c + ';fill-opacity:' + op + '"/>' + T(x + n * u / 2, y + 20, lab, { z: 14, b: 800, c: op > .6 ? 'bg' : 'ink' }); x += n * u; return r; };
    return s + box(1, 'var(--mute)', .9, '') + box(e, hi === 'e' ? NEW : 'var(--ink)', hi === 'e' ? .85 : .5, e + '') + box(m, hi === 'm' ? SUB : 'var(--soft2)', hi === 'm' ? .85 : 1, m + ''); };
  const fig = sv(0, 0, 520, 260, T(0, 20, '부호 · 지수 · 가수 bit', { a: 'start', z: 16, b: 700, c: 'mute' }) + bits(40, 'FP32', 8, 23) + bits(100, 'FP16', 5, 10) + bits(160, 'BF16', 8, 7, 'e')
    + T(0, 240, '지수 초록 = FP32와 같음, BF16 = FP32 상위 16bit', { a: 'start', z: 15, b: 600, c: 'mute' }));
  drv({ part: 'p2', sub: 'BF16: 유도', short: 'BF16 유도', steps: 2,
    title: 'FP16의 loss scale은 모델마다 찾아야 해서\nBF16은 **지수를 FP32와 같은 8bit로** 둡니다',
    head: 'FP16의 지수 5bit를 FP32와 같은 8bit로 바꾸면?',
    rows: [[tex(String.raw`\text{FP16} = (1, \class{am}{5}, 10):\ \ [2^{-24},\ 65504]\ \Rightarrow\ \text{loss scale 필요}`), 0, 100],
      [tex(String.raw`\text{BF16} = (1, \class{g}{8}, 7):\ \ \max 3.38\times 10^{38} \approx \text{FP32}`), 1, 100],
      [tex(String.raw`\text{GEMM 입력 BF16},\ \ \text{누산 · master weight FP32},\ \ \class{g}{S = 1}`), 2, 100]],
    z: 25, top: 84, fig: '<div class="abs" style="left:0px;top:0px">' + fig + '</div>', fw: 520, fk: .9, cues: [],
    nar: [['p', 'FP16/FP32 mixed precision은 loss scaling이라는 hyper-parameter 조정이 필요하고, RNN 등은 맞는 scale을 찾는 과정이 "often iterative and requires significant time and resource investment". 실패 수치는 없음'],
      ['i', '지수를 FP32와 같은 8bit로 두면 <b class="g">작은 gradient도 표현 범위 안에 남아</b> loss scaling이 필요 없음("can now represent smaller gradient values without applying complicated loss scaling methods")']],
    foot: foot(paper('A Study of BFLOAT16 for Deep Learning Training', 2019, '1905.12322') + ' Abstract, §1, §3, Table 1. FP32 하위 16bit는 RNE로 버림. BF16 최소 정규수 ' + tex(String.raw`1.17\times10^{-38}`) + ', subnormal 없음.') });
}
{
  const g = T(0, 20, 'FP32 대 BF16 (에뮬레이션)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['ResNet-50 top-1 (%)', 74.7, 74.7, 100], ['GNMT DE→EN BLEU', 29.3, 29.3, 40]].map((r, i) => { const y = 44 + i * 140;
      return T(0, y + 20, r[0], { a: 'start', z: 19, b: 800 }) + hb(200, y + 34, 700, 32, r[1], 0, r[3], 'var(--soft2)', 'FP32', r[1].toFixed(1)) + hb(200, y + 72, 700, 32, r[2], 0, r[3], NEW, 'BF16', r[2].toFixed(1)); }).join('')
    + T(0, 330, '1과 2 사이 반올림 간격', { a: 'start', z: 18, b: 800, c: 'mute' }) + ML(200, 372, ['FP16 ', tex(String.raw`2^{-10}`), '  대  BF16 ', tex(String.raw`2^{-7}`), '  →  8배'], { a: 'start', z: 22, b: 800, c: 'amber' });
  evid({ part: 'p2', sub: 'BF16: 근거', short: 'BF16 근거',
    title: '통제 비교 없이 FP32 대비 동등성만 보였고\n**ResNet-50 · GNMT가 하이퍼파라미터 그대로** 같은 값을 냅니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'FP32 학습 설정 그대로 BF16으로 바꾸면' }, sv(60, 84, 1060, 420, g) + src('막대는 0에서 시작. 8배 = ' + tex(String.raw`2^{-7} / 2^{-10}`), 510)),
    nar: [['e', '<b class="am">통제 비교 없음</b>. FP16 대조군이나 loss scaling ablation 없이 FP32 대비 동등성만 보이고, 모든 결과는 하드웨어가 아닌 에뮬레이션(Quantlib). headline: ResNet-50 top-1 74.7 → 74.7, GNMT DE→EN BLEU 29.3 → 29.3, "without any hyperparameter changes"'],
      ['l', '원문에 한계 서술 없음. 가수가 7bit라 반올림 간격이 FP16의 8배. 후속 FP16 RL 논문이 이 짧은 가수가 RL의 학습 · 추론 엔진 차이를 키운다고 받음']],
    foot: foot(paper('A Study of BFLOAT16', 2019, '1905.12322') + ' §1, §4.1.2 Fig.2, Table 2. 후속은 arXiv:2510.26788 §3.4.') });
}
drv({ part: 'p2', sub: 'FP8 Formats: 유도', short: 'FP8 유도', steps: 3,
  title: '연산량을 더 줄이려 16bit에서 8bit로 내리며\nFP8은 **정밀도용 E4M3와 범위용 E5M2로** 형식을 나눕니다',
  head: '8bit 안에서 지수와 가수를 어떻게 나누나?',
  rows: [[tex(String.raw`\text{FP16} = (1, 5, 10)\ \ \to\ \ 8\text{bit}:\ \ \text{지수 } e + \text{가수 } m = 7`), 0, 100],
    [tex(String.raw`\class{g}{\text{E4M3}} = (1, 4, 3):\ \max 448\qquad \underbrace{\text{weight · activation}}_{\text{정밀도 우선}}`), 1, 120],
    [tex(String.raw`\class{am}{\text{E5M2}} = (1, 5, 2):\ \max 57344\qquad \underbrace{\text{gradient}}_{\text{범위 우선}}`), 2, 120],
    [tex(String.raw`x_{8} = \mathrm{sat}\big(x \cdot \class{g}{s_{\text{tensor}}}\big),\quad \text{bias는 고정, 위치 맞추기는 software scale}`), 3, 100]],
  z: 25, top: 84, cues: [],
  nar: [['p', '<b class="am">원문에 앞 형식의 실패 동기 없음</b>. "FP8 is a natural progression from 16-bit floating point types, reducing the compute requirements"라고 연산량 감소만 듦. 추론에서는 int8이 정확도를 못 지키는 사례를 듦(BERT Base SQuAD F1: int8 76.89, E4M3 88.09)'],
    ['i', 'forward 텐서는 정밀도가, gradient는 범위가 더 필요하므로 <b class="g">형식을 둘로 나누고</b>, 값의 위치 맞추기는 지수 bias가 아니라 소프트웨어 per-tensor scale에 맡김("scaling factor handling in software rather than via exponent bias")']],
  foot: foot(paper('FP8 Formats for Deep Learning', 2022, '2209.05433') + ' §1, §2, §3, §4.2 Table 5. sat: 범위 밖 값을 최대값으로 saturate.') });
{
  /* E4M3 · E5M2의 양수 값 전체를 로그 축 눈금으로 찍는다 */
  const vals = (eb, mb, bias, maxv) => { const out = []; for (let E = 0; E < (1 << eb); E++) for (let M = 0; M < (1 << mb); M++) { const v = E ? Math.pow(2, E - bias) * (1 + M / (1 << mb)) : Math.pow(2, 1 - bias) * (M / (1 << mb)); if (v > 0 && v <= maxv) out.push(v); } return out; };
  const A = vals(4, 3, 7, 448), Bv = vals(5, 2, 15, 57344), e0 = -17, e1 = 17, x0 = 150, w = 1350, X = (v) => x0 + (Math.log2(v) - e0) / (e1 - e0) * w;
  const row = (y, name, vs, c, cc, txt) => T(0, y + 26, name, { a: 'start', z: 20, b: 800, c: cc }) + vs.map((v) => L(X(v), y, X(v), y + 40, 'stroke:' + c + ';stroke-width:1.6')).join('') + T(x0 + w + 20, y + 26, txt, { a: 'start', z: 17, b: 700, c: cc });
  let s = row(40, 'E4M3', A, NEW, 'g', A.length + '개') + row(130, 'E5M2', Bv, SUB, 'amber', Bv.length + '개') + L(x0, 196, x0 + w, 196, 'stroke:var(--mute);stroke-width:1.5');
  [-16, -8, 0, 8, 16].forEach((e) => { s += ML(x0 + (e - e0) / (e1 - e0) * w, 224, [P2(e)], { z: 16, b: 600, c: 'mute' }); });
  s += T(X(448), 32, '448', { z: 16, b: 800, c: 'g' }) + T(X(57344), 122, '57,344', { z: 16, b: 800, c: 'amber' }) + T(X(Math.pow(2, -9)), 32, '2⁻⁹', { z: 15, b: 700, c: 'g' }).replace('2⁻⁹', '') ;
  slides.push({ part: 'p2', sub: 'FP8: 두 형식의 값 배치', short: 'FP8 그림',
    title: 'E4M3는 binade마다 값 8개, E5M2는 4개를 두어\n**E5M2가 범위를 128배 넓히는 대신 간격이 2배**입니다', cues: [],
    foot: foot('양수 유한값을 모두 세로 눈금으로 찍음(0 제외). E4M3: bias 7, 최소 subnormal ' + tex(String.raw`2^{-9}`) + ', infinity 없이 NaN 패턴 하나만 두어 최대값이 240이 아니라 448. E5M2: bias 15, 최소 subnormal ' + tex(String.raw`2^{-16}`) + ', IEEE 특수값. ' + tex(String.raw`2^7 \approx 57344/448 = 128`) + '. arXiv:2209.05433 Table 1, §3.1.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '두 FP8 형식은 어디에 값을 두나?' }, svk(60, 120, 1620, 260, .96, s)
      + inner(60, 400, 1500, 20, '권고: weight · activation은 <b class="g">E4M3</b>, gradient는 <b class="am">E5M2</b>', 'b5') + inner(60, 450, 1500, 19, '범위 밖 값은 최대값으로 saturate. 형식이 담지 못하는 위치는 per-tensor scale로 옮김', 'b5 m')) });
}
{
  const g = T(0, 20, 'BF16 학습 GPT 1.3B를 FP8로 바꿔 추론: wikitext103 ppl', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['BF16 기준', 10.19, 'var(--soft2)'], ['E4M3, scale 없이 bias 7', 12.59, SUB], ['E4M3 + per-tensor scale', 10.44, NEW]].map((r, i) => hb(330, 40 + i * 56, 580, 38, r[1], 0, 14, r[2], r[0], r[1].toFixed(2))).join('')
    + T(0, 240, 'FP8 학습(GEMM 입력만, 시뮬레이션): ppl', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['GPT 175B', 6.65, 6.68], ['GPT 1.3B', 10.62, 10.66]].map((r, i) => { const y = 262 + i * 92; return hb(330, y, 580, 34, r[1], 0, 14, 'var(--soft2)', r[0] + ' BF16', r[1].toFixed(2)) + hb(330, y + 40, 580, 34, r[2], 0, 14, NEW, 'FP8', r[2].toFixed(2)); }).join('');
  evid({ part: 'p2', sub: 'FP8 Formats: 근거', short: 'FP8 근거',
    title: 'residual까지 FP8로 바꾸면 bias만으로는 ppl 12.59이고\n**per-tensor scale을 쓰면 10.44로** 돌아옵니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 모델에서 scale 유무만 바꾸면' }, sv(60, 80, 1060, 460, g)),
    nar: [['e', '통제 비교(per-tensor scale, 추론 PTQ): BF16 학습 GPT 1.3B ppl 10.19. GEMM 입력과 residual까지 FP8이면 scale 없이 bias 7에서 12.59, per-tensor scale이면 <b class="g">10.44</b>. 학습(GEMM 입력만 FP8, 시뮬레이션, 하이퍼파라미터 동일): 175B 6.65 → 6.68(BF16이 75% 지점), 1.3B 10.62 → 10.66'],
      ['l', '"Details of the heuristics to select the scaling factors are beyond the scope of this paper". GEMM 출력은 고정밀로 남고 더 많은 텐서의 FP8화는 future study, 연산은 시뮬레이션. scale을 고르는 실무 방법은 Transformer Engine 문서가 맡음']],
    foot: foot(paper('FP8 Formats for Deep Learning', 2022, '2209.05433') + ' §4.3 Fig.2, §4.1 Table 4, §2. 막대는 0에서 시작.') });
}
drv({ part: 'p2', sub: 'TE delayed scaling: 유도', short: 'TE 유도', steps: 2,
  title: 'FP8은 loss scale 하나로 모든 텐서를 못 맞춰\nTE는 **텐서마다 직전 amax 이력으로 scale을** 정합니다',
  head: '텐서마다 scale을 두되 데이터를 한 번만 읽으려면?',
  rows: [[tex(String.raw`\text{just-in-time}:\ \ s_t = \dfrac{\text{FP8\_MAX}}{\mathrm{amax}(x_t)}\qquad \underbrace{\text{출력을 다 쓴 뒤 amax}}_{\text{데이터를 여러 번 읽음}}`), 0, 150],
    [tex(String.raw`\text{delayed}:\ \ s_t = \dfrac{\text{FP8\_MAX}\,/\,\class{g}{\max(\mathrm{amax}_{t-L}, \dots, \mathrm{amax}_{t-1})}}{2^{\text{margin}}}`), 1, 130],
    [tex(String.raw`L = 1024,\ \ \text{margin} = 0,\ \ \text{forward E4M3 · backward E5M2 (HYBRID)}`), 2, 100]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'FP8은 텐서 하나를 담을 범위는 되지만 "not sufficient for all of them at the same time", 그래서 FP16의 loss scale 하나는 "infeasible for FP8". 현재 텐서의 amax로 정하는 just-in-time 방식은 "requires multiple passes through data", <b class="am">"severely diminishing gains"</b>'],
    ['i', '텐서 값 분포가 step 사이에 크게 변하지 않는다고 보고, <b class="g">직전 iteration들의 amax로 이번 scale을</b> 정하면 데이터를 한 번만 읽고 FP8 연산 이득을 다 씀']],
  foot: foot(ref('NVIDIA Transformer Engine 문서', 'https://docs.nvidia.com/deeplearning/transformer-engine/user-guide/examples/fp8_primer.html') + ', 논문 아님: fp8_primer.ipynb, recipe DelayedScaling docstring(기본값). primer 예제는 L = 16. FP8_MAX: 형식 최대값(E4M3 448).') });
{
  /* 예시 amax 이력: 평소 1 안팎, step 6에 outlier 12. 창 L = 8(예시, 기본값은 1024) */
  const A = [1.0, 1.1, 0.9, 1.0, 1.05, 12, 1.0, 0.95, 1.1, 1.0, 0.9, 1.05, 1.0, 1.1, 1.0, 0.95], Lw = 8, n = A.length, x0 = 80, cw = 84, base = 300, Yv = (v) => base - Math.log2(v + 1) * 64;
  const hmax = A.map((_, t) => t ? Math.max.apply(null, A.slice(Math.max(0, t - Lw), t)) : A[0]);
  let s = L(x0, base, x0 + n * cw, base, 'stroke:var(--mute);stroke-width:1.5') + T(x0, 40, 'amax (로그 눈금)', { a: 'start', z: 16, b: 700, c: 'mute' });
  A.forEach((v, t) => { const x = x0 + t * cw, out = v > 5; s += '<rect x="' + (x + 14) + '" y="' + Yv(v).toFixed(1) + '" width="' + (cw - 28) + '" height="' + (base - Yv(v)).toFixed(1) + '" rx="3" style="fill:' + (out ? SUB : 'var(--soft2)') + '"/>'
    + T(x + cw / 2, base + 26, String(t + 1), { z: 15, b: 700, c: 'mute' }); });
  s += T(x0 + 5 * cw + cw / 2, Yv(12) - 10, 'outlier 12', { z: 17, b: 800, c: 'amber' }) + T(x0 + n * cw / 2, base + 54, 'step', { z: 16, b: 700, c: 'mute' });
  const u = Gs(1, T(x0 - 10, base + 96, '쓰는 범위', { a: 'end', z: 16, b: 800, c: 'g' }) + A.map((v, t) => { const r = Math.min(1, v / hmax[t]), x = x0 + t * cw;
    return '<rect x="' + (x + 8) + '" y="' + (base + 76) + '" width="' + (cw - 16) + '" height="34" rx="4" style="fill:' + (r < .2 ? SUB : NEW) + ';fill-opacity:' + Math.max(.15, r).toFixed(2) + '"/>' + T(x + cw / 2, base + 99, Math.round(r * 100) + '%', { z: 14, b: 800, c: r > .55 ? 'bg' : 'ink' }); }).join('')
    + '<rect x="' + (x0 + 6 * cw + 4) + '" y="' + (base + 70) + '" width="' + (Lw * cw - 8) + '" height="46" rx="6" style="fill:none;stroke:' + SUB + ';stroke-width:2.5;stroke-dasharray:7 5"/>');
  evid({ part: 'p2', sub: 'TE: 근거와 남은 한계', short: 'TE 근거', steps: 1,
    title: '이력 창에 outlier가 한 번 들어오면 그 뒤 L step 동안\n**텐서가 FP8 범위의 약 8%만** 씁니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'amax 이력에 outlier 하나가 섞이면 scale은?' }, svk(30, 84, 1460, 460, .76, s + u)),
    nar: [['e', '<b class="am">통제 비교 없음</b>(문서). 수치 근거를 제시하지 않음'],
      ['l', 'NVIDIA 블로그(2025-07-01): delayed scaling은 "its effectiveness hinges on a critical assumption", 분포가 바뀌면 "outliers can dominate the amax history, causing suboptimal scaling that leads to underflow or overflow". scale도 여전히 텐서 하나에 하나. DeepSeek-V3가 per-tensor scale의 outlier 민감도와 delayed quantization을 받음']],
    foot: foot('예시 이력(창 L = 8로 줄여 그림, 기본값 1024). 쓰는 범위 = 현재 amax / 창 안 최대 amax, 예: ' + tex(String.raw`1.0 / 12 \approx 8\%`) + '. ' + ref('NVIDIA 블로그 "Per-Tensor and Per-Block Scaling Strategies for Effective FP8 Training"', 'https://developer.nvidia.com/blog/per-tensor-and-per-block-scaling-strategies-for-effective-fp8-training/') + '. 후속은 arXiv:2412.19437 §3.3.2.') });
}
drv({ part: 'p2', sub: 'DeepSeek-V3 FP8: 유도', short: 'V3 유도', steps: 3,
  title: 'per-tensor scale은 outlier에 약하고 누산은 14bit라\nV3는 **scale과 FP32 누산을 128 단위로** 쪼갭니다',
  head: 'Y = XW를 FP8로 계산하면서 outlier와 누산 오차를 막으려면?',
  rows: [[tex(String.raw`Y = \big(s^X s^W\big) \sum_{k=1}^{K} q^X_{ik}\, q^W_{kj}\qquad(\text{텐서당 scale 하나, tensor core 누산})`), 0, 110],
    [tex(String.raw`Y_{ij} = \sum_{c=1}^{K/128} \class{g}{s^X_{i,c}\, s^W_{c,j}} \underbrace{\sum_{k \in c} q^X_{ik}\, q^W_{kj}}_{\text{tensor core, 약 14bit}}`), 1, 150],
    [tex(String.raw`s^X_{i,c}:\ 1 \times 128\ \text{tile},\quad s^W_{c,j}:\ 128 \times 128\ \text{block},\quad \text{모든 텐서 E4M3}`), 2, 90],
    [tex(String.raw`\sum_{k \in c}\ \text{가 끝날 때마다 }(N_C = 128)\ \ \class{g}{\text{CUDA core FP32 레지스터로 승격}}`), 3, 100]],
  z: 23, top: 84, cues: [],
  nar: [['p', '표준 per-tensor amax scaling은 "makes low-precision training highly sensitive to activation outliers". H800의 FP8 GEMM 누산은 "limited to retaining around 14 bits"이고, K = 4096 무작위 행렬 예비 시험에서 <b class="am">최대 상대 오차 약 2%</b>. delayed quantization(과거 amax 이력)도 대체 대상'],
    ['i', 'scale을 작은 묶음마다 두면 outlier가 <b class="g">그 묶음의 scale만</b> 키우고, 128원소마다 FP32로 옮겨 누산하면 14bit 절단 오차가 K를 따라 쌓이지 않음. amax는 이력 대신 online으로 계산']],
  foot: foot(paper('DeepSeek-V3 Technical Report', 2024, '2412.19437') + ' §3.3.1~§3.3.2 Fig.7. c: K 방향 128원소 묶음. embedding · output head · MoE gating · norm · attention은 BF16/FP32 유지.') });
{
  /* 예시: 같은 행의 두 tile. tile 1은 평범한 값(amax 0.9), tile 2에 outlier 60 */
  const v = 0.013, sT = 60 / 448, sB = 0.9 / 448, eT = Math.abs(r8(v / sT) * sT - v) / v, eB = Math.abs(r8(v / sB) * sB - v) / v;
  let a = T(0, 20, 'activation 한 행 (K = 256, 칸 = 원소 8개)', { a: 'start', z: 17, b: 800, c: 'mute' });
  for (let j = 0; j < 32; j++) a += '<rect x="' + (j * 18) + '" y="36" width="16" height="44" rx="2" style="fill:' + (j < 16 ? NEW : SUB) + ';fill-opacity:' + (j === 22 ? .95 : .35) + '"/>';
  a += T(144, 106, 'tile 1: amax 0.9', { z: 17, b: 800, c: 'g' }) + T(432, 106, 'tile 2: outlier 60', { z: 17, b: 800, c: 'amber' })
    + T(0, 160, '같은 값 0.013을 E4M3로 바꿀 때 상대 오차', { a: 'start', z: 17, b: 800, c: 'mute' })
    + hb(250, 180, 300, 34, eT * 100, 0, 8, SUB, '텐서 scale', (eT * 100).toFixed(1) + '%') + hb(250, 226, 300, 34, eB * 100, 0, 8, NEW, 'tile scale', (eB * 100).toFixed(1) + '%');
  let k = T(0, 20, 'K 축 누산 (K = 4096 = 32 묶음)', { a: 'start', z: 17, b: 800, c: 'mute' });
  for (let c = 0; c < 8; c++) { const x = c * 66; k += '<rect x="' + x + '" y="40" width="58" height="40" rx="4" style="fill:var(--soft2)"/>' + T(x + 29, 66, c < 7 ? String(c + 1) : '…', { z: 15, b: 800 }) + Gs(1, AR(x + 29, 84, x + 29, 132, NEW, 2.5)); }
  k += Gs(1, '<rect x="0" y="136" width="520" height="40" rx="6" style="fill:' + NEW + ';fill-opacity:.85"/>' + T(260, 162, 'FP32 레지스터(CUDA core)에 묶음마다 scale을 곱해 더함', { z: 16, b: 800, c: 'bg' }))
    + T(0, 108, '묶음 하나 = 128원소 = WGMMA 4회, tensor core 약 14bit', { a: 'start', z: 15, b: 600, c: 'mute' }).replace('y="108"', 'y="206"');
  slides.push({ part: 'p2', sub: 'DeepSeek-V3: tile scale과 누산 승격', short: 'V3 그림', steps: 1,
    title: 'outlier는 자기 tile의 scale만 키우고\n**128원소마다 FP32로 옮겨 누산 오차가** 쌓이지 않습니다', cues: [],
    foot: foot('예시 값. 텐서 scale ' + tex(String.raw`s = 60/448`) + ', tile scale ' + tex(String.raw`s = 0.9/448`) + '로 ' + tex(String.raw`0.013/s`) + '를 E4M3(가수 3bit)로 반올림한 뒤 되돌린 상대 오차. 누산 그림은 원문 Fig.7b의 구조(수치 없음).'),
    body: cardS({ x: 120, y: 352, w: 820, h: 588, d: .2, head: '1 × 128 tile scale' }, svk(40, 100, 600, 280, 1.25, a))
      + cardS({ x: 965, y: 352, w: 835, h: 588, d: .35, cls: 'gl', head: 'K 방향 누산 승격' }, svk(40, 100, 540, 230, 1.4, k)) });
}
{
  const R = [['실험', '설정', '결과'], ['BF16 대 FP8 (B.1)', '약 16B MoE · 1.33T token', '상대 loss 오차 < 0.25%'], ['BF16 대 FP8 (B.1)', '약 230B MoE · 약 0.9T token', '상대 loss 오차 < 0.25%'], ['Dgrad 128×128 (B.2)', '약 16B MoE · 약 300B token', '발산']];
  evid({ part: 'p2', sub: 'DeepSeek-V3: 근거', short: 'V3 근거',
    title: '같은 MoE를 BF16과 FP8로 학습하면 상대 loss 오차가\n**16B · 230B 모두 0.25% 미만**입니다',
    body: table(120, 352, [300, 420, 400], R, 72, 20, (i, j) => j === 2 && i < 3, .2)
      + cardS({ x: 120, y: 680, w: 1180, h: 260, d: .3 }, inner(40, 40, 1100, 19, 'B.2 발산의 원인(원문 가설): token 사이 불균형 outlier를 128 × 128 block이 감당하지 못함', 'b5')
        + inner(40, 130, 1100, 19, '누산 승격만 끈 학습 ablation은 없음. 2% 오차는 GEMM 예비 시험 값', 'b5 m')),
    nar: [['e', '통제 비교(부록 B.1 Fig.10): 같은 구조를 BF16과 FP8로 학습하면 약 16B MoE(1.33T token), 약 230B MoE(약 0.9T token)에서 상대 loss 오차 <b class="g">0.25% 미만</b>. 부록 B.2: Dgrad 관련 텐서를 block 단위로 묶으면 16B MoE가 약 300B token에서 <b class="am">발산</b>'],
      ['l', '누산 승격은 "merely a compromise due to the Hopper architecture\'s hardware deficiency", 그리고 "Current GPUs only support per-tensor quantization"이라 tensor core ↔ CUDA core 데이터 이동이 효율을 깎음. 다음 하드웨어가 블록 scale을 직접 지원해야 한다고 제안']],
    foot: foot(paper('DeepSeek-V3 Technical Report', 2024, '2412.19437') + ' 부록 B.1 Fig.10, B.2, §3.5.2.') });
}
/* 예시 블록 표: 값 V, 나눈 값 V/X, 원소 값 P(초록은 saturate되지 않은 칸, 호박색은 saturate) */
const blkT = (vals, X, rq, lim) => { const cw = 104; let s = T(0, 30, 'V', { a: 'start', z: 18, b: 800, c: 'mute' }) + T(0, 80, 'V / X', { a: 'start', z: 18, b: 800, c: 'mute' }) + T(0, 130, 'P', { a: 'start', z: 18, b: 800, c: 'mute' });
  vals.forEach((v, i) => { const x = 90 + i * cw, r = v / X, q = rq(r), sat = Math.abs(r) > lim;
    s += T(x + cw / 2, 30, String(v), { z: 18, b: 600 }) + T(x + cw / 2, 80, (Math.round(r * 100) / 100).toString(), { z: 18, b: 600, c: sat ? 'amber' : 'ink' })
      + '<rect x="' + (x + 8) + '" y="102" width="' + (cw - 16) + '" height="40" rx="5" style="fill:' + (sat ? SUB : NEW) + ';fill-opacity:' + (sat ? .85 : .25 + .1 * Math.abs(q)) + '"/>' + T(x + cw / 2, 129, String(q), { z: 19, b: 800 }); });
  return s; };
drv({ part: 'p2', sub: 'OCP MX: 유도', short: 'MX 유도', steps: 2,
  title: '텐서 scale 하나로는 8bit 미만 원소가 범위를 못 담아\nMX는 **32원소마다 2의 거듭제곱 scale을** 공유합니다',
  head: '8bit 미만 원소로 텐서 전체 범위를 담으려면?',
  rows: [[tex(String.raw`x \approx s_{\text{tensor}}\cdot q\qquad(\text{FP8 · INT8: 텐서당 scale})`), 0, 90],
    [tex(String.raw`\text{블록 } k = \class{g}{32}:\ \ X = 2^{\lfloor \log_2 \max_i |V_i| \rfloor - e^{\text{elem}}_{\max}},\ \ P_i = \mathrm{quant}(V_i / X)`), 1, 100],
    [tex(String.raw`X \in \class{g}{\text{E8M0}},\quad P_i \in \{\text{FP8, FP6, FP4, INT8}\}`), 2, 90]],
  z: 25, top: 84, fig: Hs(2, '<div class="abs" data-f="1" style="left:40px;top:370px">' + sv(0, 0, 960, 210, T(0, 16, '원소 8개 예시, E2M1(최대 6): X = 0.5', { a: 'start', z: 17, b: 800, c: 'g' }) + '<g transform="translate(0,34)">' + blkT(BLK, .5, r4, 6) + '</g>' + T(0, 206, '3.2 / 0.5 = 6.4 > 6 → 6으로 saturate', { a: 'start', z: 18, b: 800, c: 'amber' })) + '</div>'), nlw: 1100,
  cues: [],
  nar: [['p', '"The narrowest formats, such as FP8 and INT8, require per-tensor scaling factors … Tensor level scaling has been shown to be <b class="am">insufficient</b>, though, for sub-8-bit formats due to their limited dynamic range." 수치는 없음'],
    ['i', '32원소 블록마다 <b class="g">2의 거듭제곱 scale을 공유</b>하면 원소 형식은 블록 안의 좁은 범위만 표현하면 되므로 6bit · 4bit 원소로도 텐서 전체의 동적 범위를 감당함']],
  foot: foot(paper('Microscaling Data Formats for Deep Learning', 2023, '2310.10537') + ' §1, §2, §3 Alg.1. ' + tex(String.raw`e^{\text{elem}}_{\max}`) + ': 원소 형식의 최대 정규 지수(E2M1은 2). 예시: ' + tex(String.raw`\lfloor \log_2 3.2 \rfloor - 2 = -1`) + ', X = 0.5. 범위 밖은 clamp.') });
{
  const R = [['GPT (처음부터 학습)', 'FP32', 'W · A · G MXFP6', 'W MXFP4 + A · G MXFP6'], ['20M', '3.98', '4.01', '4.04'], ['1.5B', '2.74', '2.75', '2.76']];
  evid({ part: 'p2', sub: 'OCP MX: 근거', short: 'MX 근거',
    title: 'GPT 1.5B를 W · A · G 모두 MXFP6로 처음부터 학습하면\n**loss가 FP32 2.74 대비 2.75**입니다',
    body: table(120, 352, [300, 180, 300, 320], R, 76, 21, (i, j) => j > 1 && i > 0, .2)
      + cardS({ x: 120, y: 640, w: 1140, h: 300, d: .35 }, inner(40, 40, 1060, 20, '1.5B에서 FP32와의 차이는 0.01 · 0.02', 'b5 m')),
    nar: [['e', '통제 비교(FP32 대비 같은 하이퍼파라미터, 처음부터 학습, GPU 에뮬레이션): GPT 1.5B에서 W · A · G 모두 MXFP6_E3M2면 loss 2.74 → <b class="g">2.75</b>, weight MXFP4 + A · G MXFP6이면 2.74 → 2.76. 20M은 3.98 → 4.01, 3.98 → 4.04'],
      ['l', '원문에 한계 절이 없음. 후속 MXFP8 recipe가 OCP v1의 scale 내림 규칙이 saturation을 낸다고, NVFP4가 2의 거듭제곱 scale 때문에 MXFP4가 "lose up to one binade of dynamic range (and four samples: ±4 and ±6)"라고 받음']],
    foot: foot(paper('Microscaling Data Formats', 2023, '2310.10537') + ' §4.5 Table 7 · 8. 0.01 = 2.75 − 2.74, 0.02 = 2.76 − 2.74. 후속은 arXiv:2506.08027 §3.3, arXiv:2509.25149 §2 · 부록 B.4.') });
}
{
  /* 예시: E4M3 블록 amax 3.8. 내림이면 3.8 / 2⁻⁷ = 486.4 > 448, 올림이면 3.8 / 2⁻⁶ = 243.2 */
  const am = 3.8, fl = Math.floor(Math.log2(am)) - 8, ce = Math.ceil(Math.log2(am / 448)), vF = am / Math.pow(2, fl), vC = am / Math.pow(2, ce), X = (v) => 20 + v / 520 * 860;
  const fig = L(X(0), 120, X(520), 120, 'stroke:var(--mute);stroke-width:2') + '<rect x="' + X(0) + '" y="100" width="' + (X(448) - X(0)) + '" height="40" rx="4" style="fill:var(--soft2);fill-opacity:.6"/>'
    + L(X(448), 80, X(448), 160, 'stroke:var(--ink);stroke-width:2.5') + T(X(448), 72, 'E4M3 최대 448', { z: 18, b: 800 })
    + dot(X(vF), 120, SUB, 11) + T(X(vF), 200, '내림 ' + vF.toFixed(1), { z: 19, b: 800, c: 'amber' }) + dot(X(vC), 120, NEW, 11) + T(X(vC), 200, '올림 ' + vC.toFixed(1), { z: 19, b: 800, c: 'g' })
    + T(20, 250, '블록 amax 3.8을 scale로 나눈 값', { a: 'start', z: 16, b: 700, c: 'mute' });
  drv({ part: 'p2', sub: 'MXFP8 recipe: 유도', short: 'MXFP8 유도', steps: 2,
    title: 'OCP의 지수 내림이 블록 최대값을 넘치게 해\nMXFP8은 **scale 지수를 올림으로** 고릅니다',
    head: '블록 최대값이 E4M3 최대 448을 넘지 않게 scale을 고르려면?',
    rows: [[tex(String.raw`\text{OCP}:\ X = 2^{\class{am}{\lfloor} \log_2 \mathrm{amax} \class{am}{\rfloor} - 8}\ \Rightarrow\ \mathrm{amax}/X \in [256, 512)`), 0, 90],
      [tex(String.raw`\text{MXFP8}:\ X = 2^{\class{g}{\lceil} \log_2(\mathrm{amax}/448) \class{g}{\rceil}}\ \Rightarrow\ \mathrm{amax}/X \le 448`), 1, 90],
      [tex(String.raw`W,\ A,\ G\ \text{모두 } \class{g}{\text{E4M3}},\quad b = 32,\ \ X \in \text{E8M0}`), 2, 90]],
    z: 25, top: 84, fig: Hs(1, '<div class="abs" data-f="1" style="left:60px;top:350px">' + svk(0, 0, 900, 260, .82, fig) + '</div>'), nlw: 1100, cues: [],
    nar: [['p', 'OCP v1의 scale 계산(지수 내림)은 "will lead to scaled values overflowing the representable range, introducing more quantization noise. We hypothesize this aspect leading to MXFP8 training issues." 843M 모델 학습에서 OCP 방식이 BF16보다 나빠짐(원문 그림, 수치 미기재)'],
      ['i', 'E8M0 지수를 <b class="g">올림으로 고르면</b> 블록 최대값 / scale이 FP8 최대값을 넘지 않아 saturation이 사라지고, 32원소 블록이면 E4M3의 17.8 binade로 gradient 범위도 충분하므로 gradient에도 E4M3을 씀']],
    foot: foot(paper('Recipes for Pre-training LLMs with MXFP8', 2025, '2506.08027') + ' §3.3 Alg.1, §3.2.2. 예시 amax 3.8: ' + tex(String.raw`\lfloor \log_2 3.8 \rfloor - 8 = -7`) + ', ' + tex(String.raw`3.8 \cdot 2^7 = 486.4`) + '; ' + tex(String.raw`\lceil \log_2(3.8/448) \rceil = -6`) + ', ' + tex(String.raw`3.8 \cdot 2^6 = 243.2`) + '. 8 = E4M3 최대 정규 지수.') });
}
{
  const g = T(0, 20, '표현 가능한 binade 수 (최대 / 최소 subnormal, log2)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(220, 44, 760, 40, 17.8, 0, 35, NEW, 'E4M3', '17.8') + hb(220, 100, 760, 40, 31.8, 0, 35, SUB, 'E5M2', '31.8')
    + T(0, 200, '원문: 32원소 블록이면 "the dynamic range requirement … is sufficiently captured by 17.8 binades of E4M3"', { a: 'start', z: 17, b: 600, c: 'mute' })
    + T(0, 260, '8B, 15T token: validation perplexity 차이', { a: 'start', z: 18, b: 800, c: 'mute' }) + T(0, 318, 'MXFP8 대 BF16 < 0.50%', { a: 'start', z: 34, b: 800, c: 'g' });
  evid({ part: 'p2', sub: 'MXFP8: 관행과 근거', short: 'MXFP8 근거',
    title: '관행: gradient는 범위가 넓어 E5M2를 씁니다\n→ MXFP8: **32원소 블록 scale에서는 gradient도 E4M3**입니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '블록 scale이 범위를 맡으면 원소 형식은 무엇이 필요한가?' }, sv(60, 84, 1060, 360, g)
      + src('관행(원문 §3.2.2): "coarser-scaled FP8 training …, which used E4M3 for weights and activations but E5M2 for gradients"', 470)),
    nar: [['e', '통제 비교: 843M에서 scale 내림 대 올림(Fig.5, 올림만 BF16과 일치), 8B 1T token에서 gradient E5M2 대 E4M3(Fig.4b, E5M2는 "substantial degradation"). 둘 다 원문 그림, 수치 미기재. headline: 8B 15T token에서 validation perplexity 차이 <b class="g">0.50% 미만</b>, MMLU와 추론 과제 9종 평균이 BF16과 일치'],
      ['l', '"tensors have to be quantized along two separate axes with MX-formats, the training framework needs to store two copies for each tensor". BMM · embedding · output 양자화와 post-training(SFT, RL)은 future work. 결과는 MX 하드웨어가 아닌 Hopper 에뮬레이션']],
    foot: foot(paper('Recipes for Pre-training LLMs with MXFP8', 2025, '2506.08027') + ' §3.1 Fig.2, §3.2.2 Fig.4b, §3.3 Fig.5, §5. binade: ' + tex(String.raw`\log_2(448 / 2^{-9}) = 17.8`) + ', ' + tex(String.raw`\log_2(57344 / 2^{-16}) = 31.8`) + '.') });
}
drv({ part: 'p2', sub: 'NVFP4: 유도', short: 'NVFP4 유도', steps: 2,
  title: 'MXFP4의 2의 거듭제곱 scale은 binade 하나를 잃어\nNVFP4는 **16원소마다 E4M3 scale을** 둡니다',
  head: 'FP4 블록의 최대값을 E2M1 최대 6에 맞추려면?',
  rows: [[tex(String.raw`\text{MXFP4}:\ b = 32,\ \ X = 2^k\ (\text{E8M0})\ \Rightarrow\ \text{블록 amax가 6 아래에서 끝날 수 있음}`), 0, 100],
    [tex(String.raw`\text{NVFP4}:\ b = \class{g}{16},\ \ s_{\text{dec},b} = \frac{\mathrm{amax}_b}{6},\ \ \text{저장 } \mathrm{e4m3}\big(s_{\text{dec},b}\cdot \class{g}{s_{\text{enc}}}\big)`), 1, 120],
    [tex(String.raw`\class{g}{s_{\text{enc}}} = \frac{6 \cdot 448}{\mathrm{amax}_x}\qquad(\text{텐서당 FP32 하나})`), 2, 120]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'MXFP4는 "can potentially lose up to one binade of dynamic range (and four samples: ±4 and ±6) because of power-of-two scale factor rounding". 블록 amax가 3을 조금 넘으면 ' + tex(String.raw`\log_2(6/0.5) = 3.58`) + ' binade 중 2.58만 씀. NVFP4 scale만 쓰고 모든 linear를 FP4로 둔 기본 방식도 <b class="am">학습 초반에 발산</b>'],
    ['i', '블록을 16원소로 줄이고 scale을 소수 정밀도가 있는 <b class="g">E4M3로 두면</b> 블록 amax가 6에 거의 정확히 맞고, FP32 텐서 scale이 E4M3 scale의 좁은 범위를 메움. 나머지 세 기법은 outlier(RHT), forward · backward 양자화 불일치(2D), gradient 편향(SR)을 하나씩 막음']],
  foot: foot(paper('Pretraining Large Language Models with NVFP4', 2025, '2509.25149') + ' §2, 부록 B 식 (1)~(3), 부록 B.4, 부록 E.1. ' + tex(String.raw`\mathrm{amax}_x`) + ': 텐서 전체 amax, ' + tex(String.raw`\mathrm{amax}_b`) + ': 블록 amax. 0.5는 E2M1 최소 양수.') });
{
  /* 원리 장: 같은 예시 블록(원소 8개)을 MXFP4(OCP 내림) 대 NVFP4 scale로 E2M1에 담기. 막대는 원문 §5 Fig.6의 8B · 1T token 상대 loss 오차 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), cw = 80;
  const blk = (y, sc, c, lab) => { const q = BLK.map((v) => r4(v / sc)), err = Math.sqrt(BLK.reduce((a, v, i) => a + Math.pow(q[i] * sc - v, 2), 0) / 8), mx = Math.max.apply(null, q.map(Math.abs));
    return lt(y - 12, lab + ' · scale ' + (Math.round(sc * 1000) / 1000), c === 'g' ? 'g' : c === 'amber' ? 'amber' : 'mute') + q.map((v, i) => { const sat = Math.abs(BLK[i] / sc) > 6;
      return '<rect x="' + (24 + i * cw + 4) + '" y="' + y + '" width="' + (cw - 8) + '" height="44" rx="5" style="fill:' + (sat ? SUB : NEW) + ';fill-opacity:' + (sat ? .85 : .15 + .12 * Math.abs(v)).toFixed(2) + '"/>' + T(24 + i * cw + cw / 2, y + 30, String(v), { z: 19, b: 800 }); }).join('')
      + T(24 + 8 * cw + 16, y + 20, 'RMS 오차 ' + err.toFixed(3), { a: 'start', z: 17, b: 800, c }) + T(24 + 8 * cw + 16, y + 42, '최대 |P| ' + mx, { a: 'start', z: 15, b: 700, c: 'mute' }); };
  const hdr = lt(26, 'V: ' + BLK.join(' · ')), sE = 6 * 448 / 3.2, sN = r8(3.2 / 6 * sE) / sE;
  const B1 = hdr + blk(80, .5, 'amber', 'OCP 내림') + blk(190, Math.pow(2, Math.ceil(Math.log2(3.2 / 6))), 'ink', '올림') + lt(300, '내림이면 3.2가 넘쳐 6으로 saturate', 'ink', 20) + lt(332, '올림이면 E2M1의 3까지만 씀');
  const A1 = hdr + blk(80, sN, 'g', 'NVFP4') + lt(190, '블록 amax가 6에 거의 정확히 맞음', 'g', 20) + lt(222, '16원소마다 E4M3 scale, 텐서마다 FP32 scale') + lt(300, '그림은 예시 블록 하나', 'ink', 20) + lt(332, 'recipe: 일부 linear BF16, RHT · 2D scale · SR');
  principle({ part: 'p2', sub: 'NVFP4: 같은 블록의 세 scale', short: 'NVFP4 그림',
    title: '같은 블록에서 MXFP4는 넘치거나 3까지만 쓰고\n**NVFP4는 6까지 써서 오차가 가장 작습니다**', metric: 'BF16 대비 상대 loss 오차',
    B: { h: 'MXFP4: 32원소 E8M0 scale', fig: B1, v: 2.5, t: '약 2.5%' }, A: { h: 'NVFP4: 16원소 E4M3 scale', fig: A1, v: 1.5, t: '1.5%' },
    keep: '같은 8B hybrid · 1T token · 같은 recipe에서 scale 방식만 바꿨습니다',
    foot: foot('예시 블록(원소 8개). P = E2M1 반올림(V / scale). NVFP4는 이 블록이 텐서 amax를 가진다고 두고 ' + tex(String.raw`s_{\text{enc}} = 6\cdot 448/3.2 = 840`) + ', ' + tex(String.raw`\mathrm{e4m3}(3.2/6 \cdot 840) = 448`) + ' → scale ' + tex(String.raw`448/840 = 0.533`) + '. 호박색 칸은 saturate. 막대는 원문 §5 Fig.6의 8B hybrid · 1T token("around 2.5%")이고 0에서 시작. recipe: 민감한 linear 약 15% BF16, Wgrad 입력 16 × 16 RHT, weight 2D scale, gradient만 stochastic rounding.') });
}
{
  const g = T(0, 20, '8B hybrid, 1T token: BF16 대비 상대 loss 오차', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(200, 44, 700, 38, 2.5, 0, 3, SUB, 'MXFP4', '약 2.5%') + hb(200, 94, 700, 38, 1.5, 0, 3, NEW, 'NVFP4', '1.5%')
    + T(0, 180, 'MXFP4가 NVFP4 loss에 닿는 token', { a: 'start', z: 18, b: 800, c: 'mute' }) + T(0, 230, '1T × 1.36 = 1.36T (36% 더)', { a: 'start', z: 30, b: 800, c: 'amber' })
    + T(0, 300, '12B, 10T token: FP8 대 NVFP4', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['MMLU-Pro', 62.62, 62.58], ['MBPP+', 59.11, 55.91]].map((r, i) => { const y = 320 + i * 84; return hb(200, y, 700, 30, r[1], 0, 80, 'var(--soft2)', r[0] + ' FP8', r[1].toFixed(2)) + hb(200, y + 36, 700, 30, r[2], 0, 80, i ? SUB : NEW, 'NVFP4', r[2].toFixed(2)); }).join('');
  evid({ part: 'p2', sub: 'NVFP4: 근거', short: 'NVFP4 근거',
    title: '같은 8B를 1T token 학습하면 MXFP4는 NVFP4 loss에\n닿는 데 **token이 36% 더 필요합니다**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 모델 · 같은 token에서 scale 방식만 바꾸면' }, sv(60, 80, 1060, 490, g)),
    nar: [['e', '통제 비교(§5 Fig.6): 8B hybrid 1T token에서 BF16 대비 상대 loss 오차 MXFP4 약 2.5%, NVFP4 1.5%. "MXFP4 matches NVFP4 loss when trained on 36% more tokens". recipe ablation(Fig.4, SR · RHT · 2D를 하나씩 빼면 수렴이 나빠짐)은 원문 그림, 수치 미기재. headline: 12B 10T token, FP8 대비 MMLU-Pro 62.62 대 <b class="g">62.58</b>'],
      ['l', 'learning rate decay 구간에서 상대 loss 오차가 1.5%를 조금 넘고, 코드 과제는 "NVFP4 falls slightly behind"(MBPP+ 59.11 대 55.91, 원문은 평가 noise 가능성을 언급). 모든 linear 양자화, attention · 통신 경로, MoE 확장은 future work']],
    foot: foot(paper('Pretraining Large Language Models with NVFP4', 2025, '2509.25149') + ' §5 Fig.6, §4.0 Fig.4, §3 Table 2, §6. 약 2.5%는 원문의 "around 2.5%". 막대는 0에서 시작.') });
}

/* ---------- PART 3 추론 양자화 ---------- */
mapSlide(MAPCFG, 'p3', 3, '추론 양자화 갈래는 **배포 weight를 낮은 bit로** 줄이고\ncalibration으로 오차를 보정합니다', '추론 지도');
/* GPTQ 장난감 예시: weight 한 행(4열), calibration 입력 4 × 6, 격자 간격 0.25(예시) */
const GX = [[1.0, 0.8, -0.5, 1.2, -1.1, 0.3], [0.9, 0.7, -0.4, 1.1, -1.0, 0.4], [-0.2, 0.5, 1.0, -0.3, 0.6, -0.9], [0.3, -0.6, 0.2, 0.8, 0.1, -0.5]];
const GW = [0.62, -0.41, 0.33, 0.12], GQ = (v) => Math.round(v / .25) * .25;
const inv = (A) => { const n = A.length, M = A.map((r, i) => r.concat(r.map((_, j) => (i === j ? 1 : 0)))); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c]; for (let j = 0; j < 2 * n; j++) M[c][j] /= d; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j]; } } return M.map((r) => r.slice(n)); };
const GPT = (() => { const H = GX.map((a) => GX.map((b) => 2 * a.reduce((s, v, k) => s + v * b[k], 0))), dm = .01 * H.reduce((s, r, i) => s + r[i], 0) / 4; H.forEach((r, i) => { r[i] += dm; });
  let Hi = inv(H); const w = GW.slice(), steps = [w.slice()], q = [];
  for (let c = 0; c < 4; c++) { q[c] = GQ(w[c]); const e = (w[c] - q[c]) / Hi[c][c]; for (let j = c + 1; j < 4; j++) w[j] -= e * Hi[c][j]; w[c] = q[c]; steps.push(w.slice());
    const r = Hi[c].slice(), d = Hi[c][c]; Hi = Hi.map((row, i) => row.map((v, j) => v - Hi[i][c] * r[j] / d)); }
  const out = (ww) => GX[0].map((_, k) => ww.reduce((s, v, i) => s + v * GX[i][k], 0)), err = (ww) => { const a = out(GW), b = out(ww); return a.reduce((s, v, k) => s + Math.pow(v - b[k], 2), 0); };
  return { steps, q, rtn: GW.map(GQ), eG: err(q), eR: err(GW.map(GQ)) }; })();
drv({ part: 'p3', sub: 'GPTQ: 유도', short: 'GPTQ 유도', steps: 3,
  title: 'RTN은 3bit에서 무너지고 OBQ는 너무 느려\nGPTQ는 **모든 행을 같은 열 순서로 양자화하며 오차를** 넘깁니다',
  head: 'OBQ의 오차 보정을 수십억 파라미터에 쓰려면?',
  rows: [[tex(String.raw`\arg\min_{\hat W}\ \|\class{dl_d-row_d-col}{W}X - \class{dl_d-row_d-col}{\hat W} X\|_2^2,\qquad \class{dl_d-col_d-col}{H} = 2XX^\top`), 0, 100],
    [tex(String.raw`\text{열 } q \text{ 양자화 뒤 남은 열에}\ \ \class{g}{\delta = -\dfrac{w_q - \mathrm{quant}(w_q)}{[H^{-1}]_{qq}}\,(H^{-1})_{:,q}}`), 1, 120],
    [tex(String.raw`\text{OBQ: 행마다 다른 순서}\ \ O(d_{\text{row}}\, d_{\text{col}}^3)`), 2, 90],
    [tex(String.raw`\text{GPTQ: } \class{g}{\text{모든 행 같은 열 순서}}\ \Rightarrow\ O(\max\{d_{\text{row}}\, d_{\text{col}}^2,\ d_{\text{col}}^3\})`), 3, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', '반올림(RTN)은 8bit에서는 통하지만 "fail to preserve accuracy at higher rates". OPT-175B WikiText2 ppl은 FP16 8.34, RTN 4bit 10.54, <b class="am">3bit 7.3e3</b>. 오차를 보정하는 OBQ는 ' + tex(String.raw`O(d_{\text{row}} d_{\text{col}}^3)`) + '라 ResNet-50(25M)에도 약 1시간이 걸려 수십억 파라미터에는 쓸 수 없음'],
    ['i', 'OBQ처럼 오차가 작은 순서로 고르는 이득은 "generally small"이므로, <b class="g">모든 행을 같은 열 순서로</b> 양자화하면 ' + tex(String.raw`H^{-1}`) + '을 열마다 한 번만 갱신하면 됨']],
  foot: foot(paper('GPTQ: Accurate Post-Training Quantization for Generative Pre-trained Transformers', 2022, '2210.17323') + ' §1, §3 식 (1)~(3), §4. B = 128열 lazy batch, Cholesky 재정식화, 대각 평균 1% dampening. 기본 격자는 행별 min-max(group 128은 선택). calibration C4 2048 token × 128개.') });
{
  /* 원리 장: 같은 격자(간격 0.25)에서 RTN 대 GPTQ, 예시 한 행. 막대는 원문 Table 3의 OPT-175B 4bit WikiText2 ppl */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), cw = 130, x0 = 230;
  const hdr = [1, 2, 3, 4].map((j) => T(x0 + (j - 1) * cw + cw / 2, 22, 'w' + j, { z: 17, b: 800, c: 'mute' })).join('');
  const row = (y, lab, vals, f, lc) => lt(y + 28, lab, lc || 'ink', 17) + vals.map((v, j) => { const k = f(j); return '<rect x="' + (x0 + j * cw + 6) + '" y="' + y + '" width="' + (cw - 12) + '" height="40" rx="5" style="fill:' + k[0] + ';fill-opacity:' + k[1] + '"/>' + T(x0 + j * cw + cw / 2, y + 27, f3(v), { z: 17, b: 800, c: k[2] }); }).join('');
  const B2 = hdr + row(36, '원래 weight', GPT.steps[0], () => ['var(--soft2)', 1, 'ink']) + row(96, 'RTN', GPT.rtn, () => [SUB, .3, 'amber'], 'amber')
    + lt(190, '열마다 반올림만, 오차는 그대로 남음', 'ink', 20) + lt(222, '예시 출력 오차 ' + f3(GPT.eR));
  const A2 = hdr + GPT.steps.map((r, k) => row(36 + k * 52, k ? '열 ' + k : '원래 weight', r, (j) => j < k ? ['var(--ink)', .8, 'bg'] : k && Math.abs(r[j] - GPT.steps[k - 1][j]) > 1e-9 ? [NEW, .3, 'g'] : ['var(--soft2)', 1, 'ink'])).join('')
    + lt(318, '반올림 오차를 남은 열이 나눠 받음', 'g', 20) + lt(350, '예시 출력 오차 ' + f3(GPT.eG));
  principle({ part: 'p3', sub: 'GPTQ: 오차를 남은 열로', short: 'GPTQ 그림',
    title: '열 하나를 반올림한 오차를 남은 열이 나눠 받으면\n**같은 격자에서 출력 오차가 RTN의 ' + Math.round(GPT.eG / GPT.eR * 100) + '%로** 줄어듭니다', metric: 'OPT-175B 4bit ppl',
    B: { h: 'RTN: 같은 격자에 반올림', fig: B2, v: 10.54, t: '10.54' }, A: { h: 'GPTQ: 오차를 남은 열로 보정', fig: A2, v: 8.37, t: '8.37' },
    keep: '같은 OPT-175B · 같은 4bit 격자 · WikiText2에서 양자화 방식만 바꿨습니다(FP16은 8.34)',
    foot: foot('예시 값(weight 한 행, calibration 입력 6개, 격자 간격 0.25). 검정 칸은 확정된 양자화 값, 초록 칸은 앞 열의 오차를 받아 바뀐 값. H에 대각 평균 1% dampening. 막대는 원문 Table 3이고 0에서 시작.') });
}
{
  const R = [['OPT-175B (WikiText2)', 'FP16', 'RTN', 'GPTQ'], ['4bit', '8.34', '10.54', '8.37'], ['3bit', '8.34', '7.3e3', '8.68']], R2 = [['BLOOM-176B', 'FP16', 'RTN', 'GPTQ'], ['4bit', '8.11', '8.37', '8.21'], ['3bit', '8.11', '571', '8.64']];
  evid({ part: 'p3', sub: 'GPTQ: 근거', short: 'GPTQ 근거',
    title: '이전 PTQ는 8bit에서만 정확했지만 GPTQ는\nOPT-175B **4bit에서 ppl 8.37로 FP16 8.34에** 닿습니다',
    body: table(120, 352, [330, 200, 220, 220], R, 70, 21, (i, j) => j === 3 && i > 0, .2) + table(120, 640, [330, 200, 220, 220], R2, 70, 21, (i, j) => j === 3 && i > 0, .3),
    nar: [['e', '통제 비교(같은 격자의 RTN 대비, WikiText2 ppl): OPT-175B FP16 8.34, RTN 4bit 10.54, GPTQ 4bit <b class="g">8.37</b>, RTN 3bit 7.3e3, GPTQ 3bit 8.68. BLOOM-176B 8.11 / 8.37 / 8.21 / 571 / 8.64. OPT-175B 양자화에 4.2시간'],
      ['l', '"does not lead to computational reductions. In addition, our study … does not consider activation quantization." calibration 재구성에 기대므로 AWQ가 calibration 과적합을 받음']],
    foot: foot(paper('GPTQ', 2022, '2210.17323') + ' §1("prior post-training methods only remain accurate at 8 bits"), Table 3, Table 2, §6. 후속은 arXiv:2306.00978 §1.') });
}
drv({ part: 'p3', sub: 'AWQ: 유도', short: 'AWQ 유도', steps: 2,
  title: 'GPTQ의 재구성은 calibration에 과적합해\nAWQ는 **activation이 큰 채널을 s배 키워** 양자화합니다',
  head: '재구성 없이 중요한 weight 채널을 보호하려면?',
  rows: [[tex(String.raw`Q(w) = \Delta\cdot\mathrm{Round}(w/\Delta),\qquad \Delta = \dfrac{\max|w|}{2^{N-1}}`), 0, 110],
    [tex(String.raw`Q(w\cdot \class{g}{s})\cdot \dfrac{x}{\class{g}{s}}\ \Rightarrow\ \text{오차} \propto \underbrace{\frac{\Delta'}{\Delta}}_{\approx 1}\cdot \frac{1}{\class{g}{s}}`), 1, 140],
    [tex(String.raw`s = \class{g}{s_X^{\,\alpha}},\quad \alpha \in [0, 1]\ \text{grid 20},\quad \text{backprop · 재구성 없음}`), 2, 100]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'GPTQ는 "may overfit the calibration set during reconstruction, distorting the learned features on out-of-distribution domains"이고 일부 모델에는 reorder trick이 필요. LLaMA-7B INT3-g128에서 GPTQ <b class="am">8.81</b>은 RTN 7.01보다 나쁘고 reorder 버전은 6.53'],
    ['i', '중요한 weight는 weight 크기가 아니라 <b class="g">그 채널이 받는 activation 크기</b>로 정해지고("weight channels corresponding to larger activation magnitudes are more salient"), 그 채널을 양자화 전에 s배 키우면 상대 오차가 1/s로 줄어 mixed precision 없이 보호됨']],
  foot: foot(paper('AWQ: Activation-aware Weight Quantization for On-Device LLM Compression and Acceleration', 2023, '2306.00978') + ' §1, §2, §3.1~§3.2 식 (1)~(5), Table 4. ' + tex(String.raw`s_X`) + ': 채널별 평균 activation 크기, ' + tex(String.raw`\Delta'`) + ': s를 곱한 뒤의 group 간격. W4A16 · W3, group 128, calibration Pile.') });
{
  /* 예시: INT3(정수 −4~4), group 하나에 weight 4개, 채널 3의 activation이 8배 */
  const w = [0.9, -0.55, 0.30, 0.4], x = [1, 1, 8, 1], D = Math.max.apply(null, w.map(Math.abs)) / 4, q = (v) => Math.max(-4, Math.min(4, Math.round(v / D))) * D;
  const eR = w.map((v, i) => Math.abs(q(v) - v) * x[i]), w2 = w.map((v, i) => (i === 2 ? v * 2 : v)), eS = w2.map((v, i) => Math.abs(q(v) / (i === 2 ? 2 : 1) - w[i]) * x[i]);
  const cw = 200, x0 = 280; let s = [0, 1, 2, 3].map((j) => T(x0 + j * cw + cw / 2, 22, '채널 ' + (j + 1) + (j === 2 ? ' (x = 8)' : ' (x = 1)'), { z: 17, b: 800, c: j === 2 ? 'g' : 'mute' })).join('');
  const rowv = (y, lab, vals, c, cc, fmt) => T(0, y + 30, lab, { a: 'start', z: 18, b: 800, c: cc }) + vals.map((v, j) => '<rect x="' + (x0 + j * cw + 10) + '" y="' + y + '" width="' + (cw - 20) + '" height="44" rx="5" style="fill:' + c + ';fill-opacity:' + (j === 2 ? .35 : .12) + '"/>' + T(x0 + j * cw + cw / 2, y + 29, fmt(v), { z: 19, b: 800, c: cc })).join('');
  s += rowv(44, 'weight w', w, 'var(--ink)', 'ink', f2) + rowv(110, 'RTN 출력 오차', eR, SUB, 'amber', f3) + rowv(176, 's = 2 출력 오차', eS, NEW, 'g', f3);
  slides.push({ part: 'p3', sub: 'AWQ: 채널 하나를 키우면', short: 'AWQ 그림',
    title: 'activation이 8배 큰 채널 하나를 2배 키워 양자화하면\n**그 채널의 출력 오차가 ' + f2(eR[2]) + '에서 ' + f2(eS[2]) + '로** 줄어듭니다', cues: [],
    foot: foot('예시 값. INT3 대칭 격자 ' + tex(String.raw`\Delta = 0.9/4 = 0.225`) + ', 정수 −4~4. 채널 3: RTN은 ' + tex(String.raw`0.3/0.225 = 1.33 \to 1`) + ', 오차 ' + tex(String.raw`0.075 \cdot 8 = 0.6`) + '. s = 2면 ' + tex(String.raw`0.6/0.225 = 2.67 \to 3`) + ', ' + tex(String.raw`0.675/2 = 0.3375`) + ', 오차 ' + tex(String.raw`0.0375 \cdot 8 = 0.3`) + '. group 최대값(0.9)이 그대로라 Δ도 그대로.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'weight 크기는 작아도 activation이 큰 채널을 s배 키우면?' }, svk(60, 100, 1100, 240, 1.35, s)) });
}
{
  const g = T(0, 20, 'OPT-6.7B INT3-g128, 1%를 FP16으로 남길 때 WikiText2 ppl', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['FP16', 10.86, 'var(--soft2)'], ['RTN (모두 INT3)', 23.54, SUB], ['무작위 1%', 24.23, SUB], ['weight 크기 기준 1%', 22.37, SUB], ['activation 기준 1%', 11.39, NEW]].map((r, i) => hb(300, 40 + i * 58, 640, 40, r[1], 0, 26, r[2], r[0], r[1].toFixed(2))).join('')
    + T(0, 350, 'calibration 분포 이동(PubMed ↔ Enron) ppl 증가', { a: 'start', z: 18, b: 800, c: 'mute' }) + T(0, 396, 'GPTQ +2.33 / +4.89', { a: 'start', z: 24, b: 800, c: 'amber' }) + T(360, 396, 'AWQ +0.60 / +0.50', { a: 'start', z: 24, b: 800, c: 'g' });
  evid({ part: 'p3', sub: 'AWQ: 통념과 반례', short: 'AWQ 통념',
    title: '통념: weight 크기가 중요도를 정합니다\n→ AWQ: **activation 기준 1%면 11.39, weight 기준이면 22.37**입니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 1%를 어떤 기준으로 고르나?' }, sv(60, 80, 1060, 420, g)
      + src('통념(원문 §3.1): "A widely used method to determine the importance of weights is to look at its magnitude or L2-norm". 막대는 0에서 시작', 506)),
    nar: [['e', '통제 비교(Table 1, OPT-6.7B INT3-g128, FP16 10.86, RTN 23.54): 1%를 FP16으로 남기면 activation 기준 <b class="g">11.39</b>, weight 크기 기준 22.37, 무작위 24.23. mixed precision 없이 1% 채널만 s = 2로 키우면 11.92(Table 2). calibration 분포 이동에서 GPTQ +2.33 / +4.89, AWQ +0.60 / +0.50'],
      ['l', 'W4A16은 "speeds up the token generation (remedies memory-bound workload)"이고 context 단계는 arithmetic intensity 165 이상의 compute 영역이라 범위 밖(원문은 한계가 아니라 범위로 정함). weight-only라 activation은 16bit로 남음']],
    foot: foot(paper('AWQ', 2023, '2306.00978') + ' §3.1 Table 1, Table 2, Fig.8, §2 · §4.1 Fig.3.') });
}
drv({ part: 'p3', sub: 'DeepSeek-V4 FP4 QAT: 유도', short: 'V4 QAT 유도', steps: 2,
  title: '원문은 배포 효율만 동기로 들고\nV4는 **FP4 → FP8 역양자화가 무손실이라 FP8 학습을** 그대로 씁니다',
  head: 'MoE expert weight를 FP4로 학습하면서 FP8 프레임워크를 그대로 쓰려면?',
  rows: [[tex(String.raw`\theta_{\text{FP32}}\ \to\ \class{g}{\text{FP4 (MXFP4},\ 1\times 32)}\ \to\ \text{FP8 }(128\times 128)\ \to\ \text{GEMM}`), 0, 100],
    [tex(String.raw`\text{E4M3 지수} = \text{E2M1 지수} + 2:\ \ \dfrac{\max s_{1\times 32}}{\min s_{1\times 32}} \le \text{임계}\ \Rightarrow\ \class{g}{\text{FP4} \to \text{FP8 무손실}}`), 1, 130],
    [tex(String.raw`\text{backward: STE},\qquad \text{rollout · 추론: native FP4 weight}`), 2, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', '<b class="am">원문에 앞 방법의 한계로 든 동기 없음</b>. 동기는 "To achieve inference acceleration and reducing memory traffic at deployment"뿐이고 QAT는 "to adapt to the precision degradation introduced by quantization"(수치 없음). 긴 decode에서 양자화 손실이 크다는 동기는 Kimi K2 Thinking 블로그에 있음(수치 없음)'],
    ['i', 'E4M3는 E2M1보다 지수 bit가 2개 많아 128 × 128 안 sub-block scale의 비율이 임계 안이면 <b class="g">FP4 → FP8 역양자화가 무손실</b>이고, 그래서 QAT 전체가 기존 FP8 학습 프레임워크를 "without any modification" 재사용함']],
  foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + ' §5.2.1, §1. post-training 단계(teacher · reference 모델 포함)에 적용. 대상: MoE expert weight, CSA indexer QK 경로. ' + ref('Kimi 블로그: kimi.com/blog/kimi-k2-thinking', 'https://www.kimi.com/blog/kimi-k2-thinking.html') + ', Inference Efficiency(INT4 weight-only QAT, 생성 약 2배).') });
evid({ part: 'p3', sub: 'DeepSeek-V4 FP4 QAT: 근거', short: 'V4 QAT 근거',
  title: '통제 비교 없이 배포 형식을 post-training에 넣었고\n**수치는 top-k selector 2배 · recall 99.7% 하나**입니다',
  body: COST(120, 352, 1180, '바뀐 비용 (MoE expert weight)', [['원소 bit', 'FP8 8', 'MXFP4 4.25'], ['현재 HW peak', 'FP8 × FP8', 'FP4 × FP8 = 같음'], ['미래 HW (이론)', '—', '1/3 더 효율적']], .2)
    + cardS({ x: 120, y: 640, w: 1180, h: 300, d: .35 }, inner(40, 40, 1100, 20, 'index score FP32 → BF16: top-k selector <b class="g">2배</b>, recall <b class="g">99.7%</b>', 'b5')
      + inner(40, 130, 1100, 19, 'sub-block scale 비율 조건: "We empirically verify that current weights satisfy this condition" (수치 없음)', 'b5 m')),
  nar: [['e', '<b class="am">통제 비교 없음</b>. QAT · BF16 · FP8 사이 품질 비교가 없음. 수치는 QAT 중 index score를 BF16으로 내렸을 때 top-k selector "2× speedup … preserving a 99.7% recall rate of KV entries" 하나. rollout은 native FP4라 sampling이 배포와 같은 형식'],
    ['l', '원문 한계 절(§6)에 FP4 언급이 없음. §1: "the peak FLOPs for FP4 × FP8 operations are currently the same as FP8 × FP8 on existing hardware"(미래 하드웨어에서 이론상 1/3 효율 향상)']],
  foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + ' §5.2.1, §1, §6. ' + tex(String.raw`(32 \cdot 4 + 8)/32 = 4.25`) + '.') });

/* ---------- PART 4 RL mismatch ---------- */
mapSlide(MAPCFG, 'p4', 4, 'RL mismatch 갈래는 **rollout 엔진과 trainer의 정밀도**를\n맞추거나 그 차이를 보정합니다', 'RL 지도');
evid({ part: 'p4', sub: 'TIS + FlashRL: 막힌 지점', short: 'TIS 문제',
  title: '같은 θ · 같은 BF16인데도 sampler와 learner의 확률이\n**최대 1.0까지 달라 on-policy가 깨집니다**',
  body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'rollout 엔진과 학습 엔진이 같은 토큰에 주는 확률은?' }, svk(40, 90, 1240, 250, .88, ENG({ sp: 'BF16', lp: 'BF16', mid: ['같은 θ, 같은 BF16'], midc: 'mute' }))
    + inner(40, 340, 1100, 21, 'Qwen2.5-32B DAPO: 최대 토큰 확률 차이 <b class="am">1.0</b>. ' + tex(String.raw`\pi_{\text{vllm}} = 1,\ \pi_{\text{fsdp}} = 0`) + '인 토큰도 나옴', 'b5')
    + inner(40, 400, 1100, 19, 'lm_head를 FP32로 두고 실제 sampling 확률을 돌려받게 고쳐도 차이가 남음', 'b5 m')),
  nar: [['p', 'vLLM sampler와 FSDP learner가 같은 θ, 같은 BF16을 써도 토큰 확률이 크게 다름("secretly making the RL training become off-policy"). 원인으로 지목한 것은 앞 논문이 아니라 <b class="am">학습 · rollout 엔진을 분리한 hybrid 설계</b>'],
    ['i', '시스템에서 차이를 없애는 대신 차이를 인정하고, <b class="g">learner와 sampler의 확률 비를 importance weight로 곱해</b> 갱신을 보정("we propose to adapt the model update such that it\'s aware of this mismatch")']],
  foot: foot('Yao · Liu 외, ' + ref('Your Efficient RL Framework Secretly Brings You Off-Policy RL Training', 'https://fengyao.notion.site/off-policy-rl') + ', 블로그 2025-08-05(2025-10-13 갱신), "The Mismatch Problem" Fig.1. FlashRL은 Liu · Yao 외 ' + ref('별도 블로그', 'https://fengyao.notion.site/flash-rl') + '(2025-08-11).') });
{
  const X = (r) => 40 + r / 5 * 400, Y = (v) => 250 - v / 5 * 220;
  const fig = axes(40, 30, 400, 220, [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], X, Y, '확률 비 ρ', '가중치')
    + poly([[X(0), Y(0)], [X(5), Y(5)]], 'var(--mute)', 3, true) + poly([[X(0), Y(0)], [X(2), Y(2)], [X(5), Y(2)]], NEW, 5) + T(X(4.2), Y(4.6), 'ρ (IS)', { z: 17, b: 800, c: 'mute' }) + T(X(4), Y(2) - 14, 'min(ρ, C)', { z: 17, b: 800, c: 'g' });
  drv({ part: 'p4', sub: 'TIS: 유도', short: 'TIS 유도', steps: 2,
    title: 'sampler 분포로 뽑은 표본에 확률 비를 곱하되\n**C에서 잘라** 큰 가중치 하나가 갱신을 흔들지 않게 합니다',
    head: 'sampler에서 뽑은 토큰으로 learner의 정책 경사를 구하려면?',
    rows: [[tex(String.raw`\nabla J = \mathbb{E}_{a\sim \pi_{\text{learner}}}\big[R\,\nabla\log\pi_{\text{learner}}(a)\big]`), 0, 100],
      [tex(String.raw`= \mathbb{E}_{a\sim \class{am}{\pi_{\text{sampler}}}}\Big[\frac{\pi_{\text{learner}}(a)}{\pi_{\text{sampler}}(a)}\, R\,\nabla\log\pi_{\text{learner}}(a)\Big]`), 1, 130],
      [tex(String.raw`\approx \mathbb{E}_{a\sim \pi_{\text{sampler}}}\Big[\class{g}{\min\big(\rho(a), C\big)}\, R\,\nabla\log\pi_{\text{learner}}(a)\Big]`), 2, 120]],
    z: 25, top: 84, fig: '<div class="abs" style="left:1130px;top:120px">' + sv(0, 0, 480, 320, fig) + '</div>', fw: 480, lw: 1000, cues: [],
    foot: foot(ref('off-policy-rl 블로그', 'https://fengyao.notion.site/off-policy-rl') + ' "Embrace the mismatch". C는 hyper-parameter이고 블로그는 값을 정하지 않음(분석 절에 TIS-2 · TIS-8 예시). 그림은 C = 2(FP8-RL §2.1.3의 값). FlashRL은 INT8 · FP8 rollout에 이 보정을 묶음.') });
}
{
  const g = T(0, 20, '최대 토큰 확률 차이 (sampler 대 learner)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(320, 44, 560, 38, .4, 0, 1.1, 'var(--soft2)', '0.5B BF16 rollout', '약 0.4') + hb(320, 94, 560, 38, 1.0, 0, 1.1, SUB, '0.5B INT8 rollout', '1.0') + hb(320, 144, 560, 38, 1.0, 0, 1.1, SUB, '32B DAPO BF16', '1.0')
    + T(0, 250, 'FlashRL 8bit rollout 처리량 (BF16 대비)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(320, 274, 560, 38, 1.2, 0, 2, 'var(--soft2)', '7B', '1.2배 미만') + hb(320, 324, 560, 38, 1.75, 0, 2, NEW, '32B', '최대 1.75배');
  evid({ part: 'p4', sub: 'TIS + FlashRL: 근거', short: 'TIS 근거',
    title: 'INT8 rollout은 확률 차이를 0.4에서 1.0으로 키우고\n**TIS를 더하면 BF16 rollout 수준으로** 돌아옵니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'rollout 정밀도를 내리면 차이와 처리량은?' }, sv(60, 84, 1060, 380, g) + src('정확도 곡선은 원문 그림, 수치 미기재. 막대는 0에서 시작', 486)),
    nar: [['e', '통제 비교: Qwen2.5-0.5B GSM8K(A6000 4장)에서 BF16 rollout(최대 차이 약 0.4) 대 INT8 rollout(1.0). INT8 rollout에 TIS를 쓰면 <b class="g">BF16 rollout 수준으로 회복</b>(원문 그림, 수치 미기재). DAPO-32B는 TIS 항만 다른 두 run. FlashRL rollout 처리량은 7B에서 1.2배 미만, 32B에서 최대 1.75배'],
      ['l', '"While the exact mechanism of TIS remains an open question", 확률 차이가 작으면 TIS가 "cannot bring performance gain". 추가 분석: 응답이 20K면 4K보다 최대 mismatch가 큼. FP16 RL이 TIS의 편향과 비용을, Jet-RL이 긴 rollout에서의 취약함을, Score Centering이 C로 자르는 clip이 drift를 다시 들인다는 점을 받음']],
    foot: foot(ref('off-policy-rl 블로그', 'https://fengyao.notion.site/off-policy-rl') + ' "How well can TIS fix it?" Fig.2 · 3, "Rollout-Training Mismatch Analysis"; ' + ref('flash-rl 블로그', 'https://fengyao.notion.site/flash-rl') + ' "Rollout Speedup"(R1-Distill-Qwen 7B · 32B). 후속은 arXiv:2510.26788 §2.2, arXiv:2601.14243 §3.3, arXiv:2609.20807 §1 · Table 1.') });
}
drv({ part: 'p4', sub: 'FP16 RL: 유도', short: 'FP16 RL 유도', steps: 2,
  title: 'TIS는 편향되고 비싸서 FP16 RL은\n**두 엔진의 형식을 BF16에서 FP16으로** 바꿉니다',
  head: '보정 알고리즘 대신 mismatch의 원인을 없애려면?',
  rows: [[tex(String.raw`\text{BF16 } (1, 8, \class{am}{7}):\ \ \text{간격 } 2^{-7}\ \Rightarrow\ \pi_{\text{sampler}} \ne \pi_{\text{learner}}`), 0, 100],
    [tex(String.raw`\text{token TIS: 편향},\ \ \text{seq MIS: 분산},\ \ \text{forward 한 번 더: } {+}25\%`), 1, 100],
    [tex(String.raw`\text{FP16 } (1, 5, \class{g}{10}):\ \ \text{간격 } 2^{-10},\ \ \text{두 엔진 모두},\ \ \text{동적 loss scale}`), 2, 100]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'token TIS는 "insufficient to fully stabilize training due to its biased gradient"(Liu 2025a), sequence MIS는 분산이 커 수렴이 느리고, 둘 다 forward가 한 번 더 필요해 "approximately 25% to the training cost". 통념으로 <b class="am">"BF16 quickly became the de-facto standard"</b>를 듦'],
    ['i', 'RL 단계에서는 사전학습이 weight · activation 범위를 이미 정했으므로 BF16의 넓은 지수는 쓸모가 줄고, <b class="g">희생한 가수 정밀도가 엔진 간 차이의 주원인</b>("the extreme range of BF16 is less critical, while the precision it sacrifices becomes a dominant drawback")']],
  foot: foot(paper('Defeating the Training-Inference Mismatch via FP16', 2025, '2510.26788') + ' §1, §2.2, §3.1~§3.4. 알고리즘은 그대로(vanilla PG-Seq-IS도 가능). +25%는 backward = forward 2배 가정.') });
{
  /* 원리 장: [0.70, 0.75] 구간의 BF16 대 FP16 격자(같은 x 축척). 막대는 원문의 sequence mismatch KL */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), a = .70, b = .75, X = (v) => 24 + (v - a) / (b - a) * 760;
  const grid = (n, c, w) => { let g = L(X(a), 150, X(b), 150, 'stroke:var(--mute);stroke-width:1.5'); for (let k = Math.ceil(a * n); k <= b * n; k++) g += L(X(k / n), 70, X(k / n), 146, 'stroke:' + c + ';stroke-width:' + w); return g; };
  const ax = T(X(a), 178, '0.70', { z: 16, b: 700, c: 'mute' }) + T(X(b), 178, '0.75', { z: 16, b: 700, c: 'mute' });
  const B3 = lt(40, 'BF16: 가수 7bit, 값 사이 0.0039', 'amber', 18) + grid(128, SUB, 3) + ax + lt(250, '두 엔진의 반올림이 갈리는 폭이 큼', 'ink', 20) + lt(282, '[0.5, 1)에 값 128개');
  const A3 = lt(40, 'FP16: 가수 10bit, 값 사이 0.00049', 'g', 18) + grid(1024, NEW, 1.6) + ax + lt(250, '반올림 오차가 BF16의 1/8', 'g', 20) + lt(282, '[0.5, 1)에 값 1,024개, 동적 loss scale');
  principle({ part: 'p4', sub: 'FP16 RL: 같은 구간의 격자', short: 'FP16 RL 그림',
    title: '[0.5, 1) 구간에 BF16은 값 128개, FP16은 1,024개를 두어\n**FP16의 반올림 오차가 BF16의 1/8**입니다', metric: 'sequence mismatch KL',
    B: { h: 'BF16: sampler와 learner 모두', fig: B3, v: 7.64, t: '7.64' }, A: { h: 'FP16: 두 엔진 모두 FP16', fig: A3, v: .32, t: '0.32' },
    keep: 'R1-Distill-1.5B · AMC · AIME 응답 · RL 전 offline 분석에서 두 엔진의 형식만 바꿨습니다(§3.5 Fig. 2)',
    foot: foot('그림은 [0.70, 0.75]만 확대. [0.5, 1)의 간격: BF16 ' + tex(String.raw`2^{-8} = 0.0039`) + ', FP16 ' + tex(String.raw`2^{-11} = 0.00049`) + '. 막대는 원문의 sequence mismatch KL(작을수록 좋음)이고 0에서 시작.') });
}
{
  const g = T(0, 20, 'R1-Distill-1.5B, MATH 1,460문항: 학습 정확도 최고점 (VeRL)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['BF16 GRPO', 73, SUB, '73% 뒤 붕괴'], ['BF16 token-TIS', 82, SUB, '82% 뒤 붕괴'], ['BF16 seq-MIS', 95, 'var(--soft2)', '95%'], ['FP16', 99, NEW, '99%']].map((r, i) => hb(260, 40 + i * 54, 640, 38, r[1], 0, 100, r[2], r[0], r[3])).join('')
    + T(0, 290, 'sequence mismatch KL (RL 전 offline 분석, AMC · AIME)', { a: 'start', z: 18, b: 800, c: 'mute' }) + hb(260, 310, 640, 36, 7.64, 0, 8, SUB, 'BF16', '7.64') + hb(260, 356, 640, 36, .32, 0, 8, NEW, 'FP16', '0.32');
  evid({ part: 'p4', sub: 'FP16 RL: 통념과 반례', short: 'FP16 RL 통념',
    title: '통념: BF16이 표준이고 mismatch는 알고리즘으로 고칩니다\n→ FP16 RL: **FP16 99%가 BF16 + 보정 최고 95%를** 앞섭니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 모델 · 같은 데이터에서 정밀도와 보정만 바꾸면' }, sv(60, 80, 1060, 420, g)
      + src('통념(원문 §3.3, §6.1): "BF16 quickly became the de-facto standard", "this default deserves careful rethinking for RL fine-tuning". 막대는 0에서 시작', 506)),
    nar: [['e', '통제 비교(R1-Distill-1.5B, MATH 1,460문항, VeRL · Oat): BF16 GRPO는 정점 73% · 84%에서 붕괴, BF16 token-TIS는 82% · 88%에서 붕괴, BF16 seq-MIS는 붕괴하지 않지만 최대 95% · AIME24 34%, FP16(PG-Seq-IS)은 <b class="g">99% · 39%</b>. RL 전 offline 분석(AMC · AIME)의 sequence mismatch KL은 BF16 7.64, FP16 0.32'],
      ['l', '"we are not claiming FP16 is a universally optimal choice. The pursuit of efficiency may lead developer to even lower precisions like FP8. Furthermore, using FP16 for extremely large models might present engineering challenges related to its limited range". Score Centering이 FP16도 mismatch를 "does not eliminate it entirely"라고 받음']],
    foot: foot(paper('Defeating the Training-Inference Mismatch via FP16', 2025, '2510.26788') + ' §3.5 Fig.2, §4.1 Fig.3, §6.1. 앞 숫자 VeRL, 뒤 숫자 Oat. 후속은 arXiv:2609.20807 §2.1.') });
}
evid({ part: 'p4', sub: 'FP8-RL: 막힌 지점과 방법', short: 'FP8-RL 문제',
  title: 'rollout이 RL 시간의 약 80%라 FP8로 줄이려 하면\nFP8-RL은 **step마다 weight를 다시 양자화하고 TIS로** 보정합니다',
  body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'weight가 매 step 바뀌는 RL에서 FP8 rollout을 쓰려면?' }, svk(40, 90, 1240, 250, .88, ENG({ sp: 'FP8 W8A8 + KV FP8', lp: 'BF16', hs: 1, hw: 1, wl: 'step마다 BF16 → FP8 재양자화', mid: ['token TIS, C = 2'], midc: 'g' }))
    + inner(40, 340, 1100, 20, 'E4M3 blockwise 128 × 128 W8A8: weight 정적, activation 동적. lm_head · embedding · norm 제외', 'b5')),
  nar: [['p', 'rollout이 RL 반복 시간의 약 80%를 차지하므로(Seer 인용) FP8로 줄이고 싶지만, RL은 weight가 매 step 바뀌어 "the rollout engine must repeatedly ingest the newest weights and re-apply quantization at step granularity"이고, 저정밀 rollout은 <b class="am">mismatch로 붕괴</b>를 부름(FlashRL · TIS 블로그 등 인용)'],
    ['i', '정적 추론용 FP8을 그대로 쓰지 않고 <b class="g">step마다 재양자화 · KV scale 재보정</b>을 하며 token-level TIS로 남은 차이를 보정하면 BF16 학습 곡선을 따라감']],
  foot: foot(paper('FP8-RL: A Practical and Stable Low-Precision Stack for LLM Reinforcement Learning', 2026, '2601.18150') + ' Abstract, §1, §2.1.1~§2.1.3 식 (1)~(3). blockwise 형식은 DeepSeek-V3에서, TIS는 ' + ref('off-policy-rl 블로그', 'https://fengyao.notion.site/off-policy-rl') + '에서 채택.') });
{
  const g = T(0, 20, 'Qwen3-8B rollout 처리량 향상 (BF16 대비)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(260, 44, 600, 36, 20, 0, 50, 'var(--soft2)', 'linear W8A8', '약 20%') + hb(260, 90, 600, 36, 38, 0, 50, 'var(--soft2)', 'KV cache FP8', '38%') + hb(260, 136, 600, 36, 44, 0, 50, NEW, '둘 다', '44%')
    + T(0, 240, 'Qwen3-30B-A3B MoE (4 × 8 H100)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + T(0, 290, 'BF16 학습 + FP8 rollout', { a: 'start', z: 20, b: 800, c: 'amber' }) + T(400, 290, '약 700 step에서 KL > 5, 붕괴', { a: 'start', z: 20, b: 800, c: 'amber' })
    + T(0, 340, 'FP8 학습 + FP8 rollout', { a: 'start', z: 20, b: 800, c: 'g' }) + T(400, 340, 'BF16과 같은 수준 (AIME24 약 0.55~0.6)', { a: 'start', z: 20, b: 800, c: 'g' });
  evid({ part: 'p4', sub: 'FP8-RL: 근거', short: 'FP8-RL 근거',
    title: 'rollout은 44% 빨라지지만 MoE의 FP8 rollout은\n**약 700 step에서 KL 5를 넘어 붕괴합니다**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'FP8 rollout의 이득과 MoE에서의 위험' }, sv(60, 84, 1060, 380, g) + src('dense 8B의 TIS on/off 곡선은 원문 그림, 수치 미기재. 막대는 0에서 시작', 486)),
    nar: [['e', '통제 비교(Qwen3-8B-Base, DAPO, 최대 20K, H100 8장): FP8 + TIS는 BF16을 따라가고 TIS를 빼면 떨어짐(원문 그림, 수치 미기재). rollout 가속은 linear W8A8 약 20%, KV FP8 38%, 합쳐 <b class="g">44%</b>. MoE 30B-A3B에서 BF16 학습 + FP8 rollout은 약 700 step에서 mismatch KL이 5를 넘으며 <b class="am">붕괴</b>, 학습도 FP8로 맞춘 end-to-end는 BF16 수준'],
      ['l', '"for MoE models, TIS alone may be insufficient to control mismatch under mixed precision", end-to-end FP8도 "it does not fully eliminate mismatch", "we did not observe significant training-side speedup from enabling FP8 training on the 30B MoE model"']],
    foot: foot(paper('FP8-RL', 2026, '2601.18150') + ' §2.2.2~§2.2.4, §2.3.2 Fig.9, §2.4.2 Fig.10. AIME24 값은 그림 눈금에서 읽은 근삿값.') });
}
drv({ part: 'p4', sub: 'Jet-RL: 유도', short: 'Jet-RL 유도', steps: 3,
  title: 'BF16 학습 + FP8 rollout은 긴 rollout에서 무너져\nJet-RL은 **학습 forward도 rollout과 같은 FP8 그래프로** 맞춥니다',
  head: '두 엔진이 서로 다른 양자화 그래프를 쓴다면?',
  rows: [[tex(String.raw`\pi_{\text{learner}} = f_{\text{BF16}}(\theta),\qquad \pi_{\text{sampler}} = \class{am}{f_{\text{FP8}}}(\theta)`), 0, 90],
    [tex(String.raw`\Rightarrow\ \nabla J\ \text{가 off-policy}\quad(\text{두 그래프가 다름})`), 1, 90],
    [tex(String.raw`\text{Jet-RL}:\ \ \class{g}{G_{\text{infer}} \subset G^{\text{fwd}}_{\text{train}}}\quad(\text{같은 정밀도 · 같은 묶음})`), 2, 100],
    [tex(String.raw`W: 128\times 128,\ \ A,\ G: 1\times 128\ \text{E4M3},\ \ \text{차이는 BF16 master weight 하나}`), 3, 100]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'VeRL · SLIME · NeMo-RL · OpenRLHF가 쓰는 BF16 학습 + FP8 rollout은 "suffers from severe training instability and catastrophic accuracy collapse under long-rollout generation and challenging tasks". 4K에서는 BF16과 비슷하지만 8K부터 벌어지고 16K에서는 <b class="am">"collapses after only 20 steps of training"</b>. mismatch 크기는 재지 않고 정확도 곡선만 보임'],
    ['i', '실패의 근원은 학습 forward와 rollout이 서로 다른 양자화 그래프를 써 정책 경사가 off-policy가 되는 데 있으므로, <b class="g">rollout 그래프를 학습 forward 그래프의 부분 그래프로</b> 맞추면 다시 on-policy가 됨']],
  foot: foot(paper('Jet-RL: Enabling On-Policy FP8 Reinforcement Learning with Unified Training and Rollout Precision Flow', 2026, '2601.14243') + ' Abstract, §1, §3.2~§3.3, §4.1~§4.2. FProp · DGrad · WGrad 모두 FP8. 블록 형식은 DeepSeek-V3에서 채택.') });
slides.push({ part: 'p4', sub: 'Jet-RL: 두 엔진의 정밀도 흐름', short: 'Jet-RL 그림',
  title: '학습 forward도 rollout과 같은 FP8 블록으로 계산하면\n**두 엔진이 같은 양자화 그래프를** 씁니다', cues: [],
  foot: foot('arXiv:2601.14243 §4.2 Fig.5 · 6의 구조. FP8-RL(arXiv:2601.18150 §2.4.2)은 같은 달에 나왔고 서로 인용하지 않음.'),
  body: cardS({ x: 120, y: 352, w: 1680, h: 284, d: .2, head: 'BF16 학습 + FP8 rollout (기존)' }, svk(30, 76, 1240, 250, .8, ENG({ sp: 'FP8 (128 × 128 · 1 × 128)', lp: 'BF16 forward', mid: ['그래프가 다름'], am: 'p' })))
    + cardS({ x: 120, y: 656, w: 1680, h: 284, d: .35, cls: 'gl', head: 'Jet-RL' }, svk(30, 76, 1240, 250, .8, ENG({ sp: 'FP8 (128 × 128 · 1 × 128)', lp: 'FP8 forward + BF16 master', hs: 1, hl: 1, mid: ['같은 그래프'], midc: 'g' }))
      + inner(1070, 90, 570, 20, '같은 결론: FP8-RL도 MoE 30B에서 BF16 학습 + FP8 rollout이 붕괴하고, 학습까지 FP8로 맞춘 end-to-end가 BF16 수준이라고 보고', 'b5')) });
{
  const R = [['설정 (4개 벤치 평균)', 'BF16', 'BF16 학습 + FP8 rollout', 'Jet-RL'], ['8K · Llama3.1-8B', '23.2', '13.0', '25.2'], ['8K · Qwen3-8B-Base', '63.8', '60.9', '62.7'], ['16K · Qwen3-8B-Base', '64.0', '미수렴', '61.3'], ['16K · DeepMATH', '54.6', '44.3', '53.7']];
  evid({ part: 'p4', sub: 'Jet-RL: 통념과 반례', short: 'Jet-RL 통념',
    title: '통념: FP8 rollout cast와 TIS면 충분합니다\n→ Jet-RL: **16K rollout에서는 20 step 만에 붕괴합니다**',
    body: table(120, 352, [340, 160, 330, 170], R, 66, 20, (i, j) => j === 3 && i > 0, .2)
      + cardS({ x: 120, y: 738, w: 1080, h: 202, d: .3 }, inner(40, 36, 1000, 19, '통념(원문 §3.2 · §3.3): 이 방식은 VeRL · SLIME · NeMo-RL · OpenRLHF에 "widely adopted", TIS로 괜찮다는 결론도 "this conclusion is in fact very fragile"', 'b5 m')
        ),
    nar: [['e', '통제 비교(BF16 / BF16 학습 + FP8 rollout / Jet-RL, 4개 벤치 평균): 8K Llama3.1-8B 23.2 / 13.0 / 25.2, 16K Qwen3-8B-Base 64.0 / <b class="am">미수렴</b> / <b class="g">61.3</b>, 16K DeepMATH 54.6 / 44.3 / 53.7. TIS를 baseline에 넣은 비교는 없음'],
      ['l', '"A full scaling study on 14–32B models is left to future work given resource constraints." 표의 BF16 대비 −2.7 · −3.0은 결론의 "usually less than 1%"와 어긋남. 같은 실험의 모델 이름이 그림(Qwen3-8B-Base)과 본문(Qwen2.5-7B)에서 다름']],
    foot: foot(paper('Jet-RL', 2026, '2601.14243') + ' Table 2~4, §5.3, Fig.3 캡션 대 §3.3.') });
}
drv({ part: 'p4', sub: 'Score Centering: 유도', short: 'SC 유도', steps: 2,
  title: 'IS 보정의 clip은 drift를 다시 들여\nScore Centering은 **score에서 sampler 기대 score를** 뺍니다',
  head: 'sampler q로 뽑고 trainer p로 미분하면 정책 경사에는 무엇이 섞이나?',
  rows: [[tex(String.raw`\mathbb{E}_q[R\, s_{y_t}] = \underbrace{\mathbb{E}_q[R]\,\bar s}_{\class{am}{\text{drift}}} + \underbrace{\mathrm{Cov}_q(R, s_{y_t})}_{\text{signal}},\quad \bar s = \sum_v q_v \nabla\log p_v`), 0, 150],
    [tex(String.raw`\tilde s = s_{y_t} - \class{g}{\bar s}\ \ \Rightarrow\ \ \mathbb{E}_q[R\,\tilde s] = \mathrm{Cov}_q(R, s_{y_t})`), 1, 100],
    [tex(String.raw`L = -R\Big[\log p_{y_t} - \sum_{v\in H} \mathrm{sg}\big[q_v - \rho\, p_v\big]\log p_v\Big],\ \ H = \text{sampler top-}k`), 2, 120]],
  z: 23, top: 84, cues: [],
  nar: [['p', '실무 IS 보정은 "almost all practical implementations clip or mask large importance ratios in some way (Table 1), <b class="am">reintroducing drift</b>"(TIS, MIS · IcePop, CISPO, PPO, DAPO, GSPO 등). FP16은 "greatly reduces the mismatch … but does not eliminate it entirely"이고, Jet-RL처럼 양쪽에 같은 양자화를 쓰라는 권고도 인용'],
    ['i', '정책 경사는 보상과 무관하게 trainer를 sampler 쪽으로 끄는 drift와 보상 신호로 나뉘고("Drift is an artifact of TIM that acts as distillation toward the sampler"), sampler가 trainer에서 다시 동기화되므로 drift가 되먹임으로 쌓임. <b class="g">score에서 sampler 기대 score를 빼면</b> drift가 prefix마다 0']],
  foot: foot(paper('Score Centering Stabilizes Off-Policy RL', 2026, '2609.20807') + ' §1, §2.1, §4 식 (3)~(5), §4.1 식 (6) · (7). q: sampler, p: trainer, ' + tex(String.raw`s_{y_t} = \nabla\log p_{y_t}`) + ', sg: stop-gradient, k = 128. 추가 wall-clock 1% 이내. TIM: training-inference mismatch.') });
{
  /* 사고실험(원문 §4): 상수 보상 R = 1, vocab 3개. logit score ∇_z log p_y = e_y − p */
  const p = [.5, .3, .2], q = [.6, .25, .15], dr = q.map((v, i) => v - p[i]), X0 = 300, cw = 260;
  let s = ['A', 'B', 'C'].map((t, j) => T(X0 + j * cw + cw / 2, 24, '토큰 ' + t, { z: 18, b: 800, c: 'mute' })).join('');
  const row = (y, lab, vals, c, cc, fmt) => T(0, y + 30, lab, { a: 'start', z: 18, b: 800, c: cc }) + vals.map((v, j) => '<rect x="' + (X0 + j * cw + 14) + '" y="' + y + '" width="' + (cw - 28) + '" height="44" rx="5" style="fill:' + c + ';fill-opacity:.25"/>' + T(X0 + j * cw + cw / 2, y + 29, fmt(v), { z: 19, b: 800, c: cc })).join('');
  const sg = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  s += row(44, 'trainer p', p, 'var(--ink)', 'ink', f2) + row(104, 'sampler q', q, 'var(--ink)', 'ink', f2) + row(184, '보통 PG 기대 갱신', dr, SUB, 'amber', sg) + row(244, 'centering 뒤', [0, 0, 0], NEW, 'g', () => '0');
  slides.push({ part: 'p4', sub: 'Score Centering: 상수 보상 사고실험', short: 'SC 그림',
    title: '보상이 상수여도 보통 PG는 trainer를 sampler로 끌고\n**score centering은 그 갱신을 0으로** 만듭니다', cues: [],
    foot: foot('사고실험(원문 §4)에 예시 값을 넣음. logit 기준 ' + tex(String.raw`\nabla_z \log p_y = e_y - p`) + '이므로 ' + tex(String.raw`\mathbb{E}_q[R\, s_y] = q - p`) + '(R = 1): p를 q 쪽으로 옮기는 증류. ' + tex(String.raw`\bar s = q - p`) + '를 빼면 기대 갱신 0.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '모든 응답의 보상이 1이면 logit은 어디로 움직이나?' }, svk(80, 96, 1080, 310, 1.35, s)) });
}
{
  const g = T(0, 20, 'Qwen3-30B-A3B-Base, 800 step 학습 정확도 (sampler만 양자화)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + T(0, 62, 'INT8 W/A + INT4 KV', { a: 'start', z: 18, b: 800 }) + hb(260, 80, 640, 36, 30, 0, 60, NEW, 'SC', '30%') + hb(260, 124, 640, 36, 12, 0, 60, 'var(--soft2)', 'TIS', '12%') + hb(260, 168, 640, 36, 5, 0, 60, SUB, '나머지', '5% 미만')
    + T(0, 250, 'FP8 W/A + FP4 KV', { a: 'start', z: 18, b: 800 }) + hb(260, 268, 640, 36, 52, 0, 60, NEW, 'SC', '52%') + hb(260, 312, 640, 36, 51, 0, 60, 'var(--soft2)', 'TIS', '51%')
    + T(260, 380, '보정 없는 PG는 200 step 안에 붕괴', { a: 'start', z: 18, b: 800, c: 'amber' });
  evid({ part: 'p4', sub: 'Score Centering: 근거', short: 'SC 근거',
    title: 'INT8 sampler · INT4 KV의 심한 mismatch에서\n**SC는 30%, TIS는 12%, 나머지는 5% 미만**입니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '공유 목적함수에 보정만 바꾸면' }, sv(60, 84, 1060, 400, g) + src('"나머지": naive IS · MIS · PPO · DAPO · GSPO · TOPR · DPPO · PG. 막대는 0에서 시작', 496)),
    nar: [['e', '통제 비교(공유 목적함수에 보정만 바꿈, Qwen3-30B-A3B-Base, INTELLECT-2 math, 16 prompt × 8, 최대 1024 token, 800 step, trainer bf16): INT8 W/A + INT4 KV에서 SC <b class="g">30%</b>, TIS 12%, 나머지 5% 미만(seed SC 4, TIS 3). FP8 W/A + FP4 KV에서는 SC 52%, TIS 51%'],
      ['l', '"the remaining update measures the covariance between reward and score under the sampler rather than the trainer … This mismatch matters under severe staleness". headline은 "deliberately severe mismatch on short sequences"를 긴 학습의 대리로 쓴 결과. 후속 인용은 미확인(2026-09 공개)']],
    foot: foot(paper('Score Centering Stabilizes Off-Policy RL', 2026, '2609.20807') + ' Fig.1, §5.4, §6, 부록 B.') });
}

/* ---------- PART 5 정리 ---------- */
{
  const R = [['방법', 'scale 단위', '원소 · scale 형식', '바꾼 것', '같은 갈래 (선택)'],
    ['Mixed Precision', '전역 loss scale', 'FP16 · FP32 master', 'loss × S', 'FP8-LM'],
    ['BF16 study', '필요 없음', 'BF16', '지수 8bit', 'Smooth-SwiGLU'],
    ['FP8 Formats', '텐서', 'E4M3 · E5M2', '형식 둘로 분리', 'COAT'],
    ['TE delayed', '텐서', 'FP32 scale', 'amax 이력', ''],
    ['DeepSeek-V3', '1×128 · 128×128', 'E4M3 · FP32 scale', '블록 scale · 누산 승격', ''],
    ['OCP MX', '32원소', 'FP4~8 · E8M0', '블록 공유 지수', 'Quartet'],
    ['MXFP8 recipe', '32원소', 'E4M3 · E8M0', 'scale 올림 · G도 E4M3', 'Quartet II'],
    ['NVFP4', '16원소 + 텐서', 'E2M1 · E4M3 + FP32', '2단 scale · RHT · 2D · SR', ''],
    ['GPTQ', '행 · group', 'INT3 · 4 weight', '열 순서 오차 보정', 'LLM.int8() · SmoothQuant'],
    ['AWQ', 'group 128', 'INT3 · 4 weight', 'activation 기준 s배', 'QuaRot · SpinQuant · KIVI · QLoRA'],
    ['DeepSeek-V4 QAT', '1×32 → 128×128', 'MXFP4 → FP8', '배포 형식으로 QAT', '']];
  slides.push({ part: 'p5', sub: '요약표 ① 학습 형식 · 추론 양자화', title: 'scale 단위는 전역 하나에서 16원소까지 잘아졌고\n**추론은 PTQ에서 배포 형식 QAT로** 갔습니다', short: '요약표 ①', cues: [],
    body: table(120, 346, [260, 260, 320, 400, 400], R, 47, 18, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['방법', 'sampler / learner', '바꾼 것', '근거 headline', '같은 갈래 (선택)'],
    ['TIS + FlashRL', 'BF16 · INT8 · FP8 / BF16', '확률 비 min(ρ, C) 보정', 'INT8 + TIS → BF16 수준', 'QeRL'],
    ['FP16 RL', 'FP16 / FP16', '두 엔진 형식 교체', '99% 대 95%, KL 0.32 대 7.64', 'QaRL'],
    ['FP8-RL', 'FP8 / BF16', 'step마다 재양자화 + TIS', 'rollout +44%, MoE 700 step 붕괴', 'QUADS'],
    ['Jet-RL', 'FP8 / FP8 forward', '양자화 그래프 통일', '16K 61.3 대 미수렴', 'Full-Pipeline FP8 RL'],
    ['Score Centering', '그대로', 'score에서 sampler 기대 빼기', 'INT8 · INT4 KV: 30% 대 12%', '']];
  slides.push({ part: 'p5', sub: '요약표 ② RL mismatch', title: 'RL은 비율 보정에서 형식 교체 · 그래프 통일을 거쳐\n**drift를 덧셈으로 상쇄하는 데까지** 왔습니다', short: '요약표 ②', cues: [],
    body: table(120, 352, [250, 320, 360, 420, 290], R, 76, 19, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R = [['형식', '원소 bit', 'scale 오버헤드 bit', 'byte / param', '671B weight'],
    ['BF16', '16', '0', '2', '1,342 GB'],
    ['FP8 텐서 scale', '8', '≈ 0', '1', '671 GB'],
    ['FP8 128×128 (V3 weight)', '8', '32 / 16384 ≈ 0.002', '≈ 1', '≈ 671 GB'],
    ['MXFP8', '8', '8 / 32 = 0.25', '1.03', '692 GB'],
    ['MXFP4', '4', '8 / 32 = 0.25', '0.53', '356 GB'],
    ['NVFP4', '4', '8 / 16 = 0.5', '0.56', '377 GB']];
  slides.push({ part: 'p5', sub: '비용 격자', title: '블록이 작아질수록 scale 오버헤드는 늘지만\n**FP4는 오버헤드를 더해도 BF16의 27~28%**입니다', short: '비용', cues: [],
    foot: foot('byte / param = (원소 bit + scale 오버헤드 bit) / 8. 671B × byte / param. 텐서당 FP32 scale 하나(NVFP4 포함)는 무시. 27~28% = 4.25 / 16 · 4.5 / 16. V3 activation 1 × 128 tile은 FP32 scale 32 / 128 = 0.25 bit.'),
    body: table(120, 352, [440, 200, 380, 260, 300], R, 76, 20, (i, j) => i >= 5 && j === 4, .2) });
}
{
  const R = [['모델 · 시스템', '학습', '배포 · rollout'],
    ['DeepSeek-V3 / V4', 'FP8 블록 학습(V3), MXFP4 expert QAT(V4 post-training)', 'rollout · 추론 native FP4 expert'],
    ['Nemotron 3 Super · Ultra', 'NVFP4 사전학습(Super 25T, Ultra 20T token)', 'NVFP4 · FP8 · BF16 체크포인트'],
    ['gpt-oss', 'MoE weight를 MXFP4 4.25bit로 후학습', '120B가 80GB GPU 한 장'],
    ['Kimi K3', 'SFT부터 RL까지 MXFP4 expert · MXFP8 activation QAT', '배포 형식 그대로'],
    ['Thinking Machines', 'expert forward NVFP4 · backward MXFP8', '사전학습부터 RL rollout까지 같은 설정'],
    ['verl', 'BF16 학습 + rollout correction(TIS · MIS)', 'blockwise FP8 rollout(FP8-RL)']];
  slides.push({ part: 'p5', sub: '2026 채택 현황', title: '2026년 프런티어는 FP8 블록 학습을 기본으로\n**MoE expert를 FP4로 학습 · 배포합니다**', short: '2026 채택', cues: [],
    foot: foot('출처: arXiv:2412.19437 · arXiv:2606.19348, Nemotron 3 Super(arXiv:2604.12374) · Ultra(arXiv:2606.15007) 기술보고서, gpt-oss model card(arXiv:2508.10925), ' + ref('Kimi K3 기술보고서', 'https://github.com/MoonshotAI/Kimi-K3/blob/main/k3_tech_report.pdf') + ', ' + ref('Thinking Machines "End-to-End 4-Bit Training"', 'https://thinkingmachines.ai/blog/end-to-end-4-bit-training/') + '(2026-11-13), arXiv:2601.18150.'),
    body: table(120, 352, [380, 720, 540], R, 76, 20, (i, j) => j === 1 && i > 0, .2) });
}
{
  const C = [['학습 형식', 'NVFP4도 linear 16%를 BF16으로 남기고 코드 과제는 FP8보다 낮습니다', 'MX는 두 축 사본이 필요하고, MXFP8 결과는 에뮬레이션입니다'],
    ['추론 양자화', 'GPTQ · AWQ는 weight만 줄여 연산은 그대로이고 decode에만 이득입니다', 'DeepSeek-V4 QAT는 통제 비교가 없습니다'],
    ['RL mismatch', 'FP16 · FP8 end-to-end · Score Centering 모두 mismatch를 줄이되 없애지 못합니다', 'Jet-RL과 SC의 큰 모델 · 긴 학습 검증이 남았습니다']];
  slides.push({ part: 'p5', sub: '한계와 다음 계보', title: '세 갈래 모두 차이를 줄였지만 없애지 못했고\n**optimizer state 저정밀화는 Optimizer 계보가** 잇습니다', short: '한계', cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 420, d: .2 + i * .12, cls: i === 2 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 22, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:236px;border-top:1.5px solid var(--line)"></div>' + inner(34, 258, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, head: '다음으로' }, inner(40, 76, 1600, 23, '<b class="g">13 Optimizer</b> deck이 master weight 저정밀화까지 다룹니다', 'b5')) });
}

slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [], body: el({ cls: 'end-t' }, '끝') });
window.DECK = { parts: PARTS, slides };
