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
const NAR = { p: 'Where it was stuck', i: 'Key insight', e: 'Evidence', l: 'Remaining limits' };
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
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Training' },
  { id: 'p3', tag: 'PART 3', name: 'Inference' },
  { id: 'p4', tag: 'PART 4', name: 'RL' },
  { id: 'p5', tag: 'PART 5', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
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
  return bx(0, o.sn || 'sampler (rollout)', o.ss || ['vLLM · SGLang'], o.sp, o.hs) + bx(820, o.ln || 'learner (training)', o.ls || ['FSDP · Megatron'], o.lp, o.hl)
    + AR(430, 100, 810, 100, 'var(--mute)', 3) + ML(620, 86, [o.rl || 'y and ', tex(String.raw`\pi_{\text{sampler}}(y)`)], { z: 18, b: 700, c: 'mute' })
    + AR(810, 180, 430, 180, o.hw ? NEW : 'var(--mute)', 3) + ML(620, 212, [o.wl || 'weight sync θ'], { z: 18, b: 700, c: o.hw ? 'g' : 'mute' })
    + (o.mid ? ML(620, 150, [].concat(o.mid), { z: 19, b: 800, c: o.midc || 'amber' }) : ''); };

/* 작은 비용 카드: rows [항목, 이전, 이 방법], 바뀐 칸은 초록 */
const COST = (x, y, w, head, rows, d) => cardS({ x, y, w, h: 96 + rows.length * 46, d: d == null ? .5 : d, head }, rows.map((r, i) => inner(28, 86 + i * 46, w * .42, 18, r[0], 'b7 m') + inner(28 + w * .42, 86 + i * 46, w * .25, 19, r[1], 'b5') + inner(28 + w * .68, 86 + i * 46, w * .3, 19, r[2], 'b8 g')).join(''));

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 위: 학습 중 linear 층 하나의 GEMM에 수가 들어가는 경로, 가운데: 추론 배포용 weight 양자화, 아래: RL의 rollout 엔진과 trainer. 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  master: [20, 160, 150, 40, 'master weight', [2]], scale: [200, 160, 220, 40, 'scale', [2]], fmt: [450, 160, 170, 40, 'input format', [2], 0, 'FP16 · BF16 · FP8 · FP4'], gemm: [650, 160, 100, 40, 'GEMM'],
  acc: [780, 160, 110, 40, 'accumulate', [2]], out: [920, 160, 90, 40, 'output'], loss: [1040, 160, 200, 40, 'loss scale (backward)', [2], 1],
  calib: [20, 340, 180, 40, 'calibration', [3], 1], quant: [230, 340, 180, 40, 'weight quantize', [3]], dep: [440, 340, 160, 40, 'deployed weight'],
  roll: [20, 500, 180, 40, 'rollout engine', [4]], tok: [230, 500, 150, 40, 'token · logp'], corr: [410, 500, 170, 40, 'mismatch fix', [4], 1], train: [610, 500, 150, 40, 'trainer', [4]] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~4: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Training formats', 'format, scale granularity, accumulation'], [3, 'PART 3 Inference quant.', 'weight quantization and calibration'], [4, 'PART 4 RL mismatch', 'rollout · trainer precision and fixes']],
  2: [['MPT', ['master', 'loss'], 'FP32 master weight, loss times S'], ['BF16', ['fmt'], 'exponent 8 bits like FP32'], ['FP8 Formats', ['fmt', 'scale'], 'E4M3 and E5M2, per-tensor scale'], ['TE delayed scaling', ['scale'], 'tensor scale from past amax history'],
    ['DeepSeek-V3 FP8', ['scale', 'acc'], '128-wide tile scales, FP32 promotion'], ['OCP MX', ['scale', 'fmt'], 'power-of-two scale per 32 elements'], ['MXFP8 recipe', ['scale'], 'round scale up, gradients in E4M3'], ['NVFP4', ['scale', 'fmt'], 'E4M3 scale per 16, FP32 per tensor']],
  3: [['GPTQ', ['quant', 'calib'], 'pass rounding error to remaining columns'], ['AWQ', ['calib'], 'scale up high-activation channels'], ['DeepSeek-V4 FP4 QAT', ['quant'], 'FP4 QAT in post-training']],
  4: [['TIS + FlashRL', ['roll', 'corr'], 'quantized rollout, IS ratio clipped at C'], ['FP16 RL', ['roll', 'train'], 'both engines from BF16 to FP16'], ['FP8-RL', ['roll', 'corr'], 're-quantize to FP8 each step + TIS'], ['Jet-RL', ['roll', 'train'], 'training forward on the same FP8 graph'], ['Score Centering', ['corr'], 'score centering instead of IS ratios']] };
/* 고정 선: 세 상자는 학습 GEMM, 추론 배포, RL 루프 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(0, 96, 1250, 160, 'var(--line)', 'var(--soft)', 16) + T(16, 122, 'training: the GEMM of one linear layer', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [[170, 199], [420, 449], [620, 649], [750, 779], [890, 919]].map(([a, b]) => ar(a, 180, b, 180)).join('') + L(1010, 180, 1039, 180, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5')
    + B(0, 280, 1250, 130, 'var(--line)', 'var(--soft)', 16) + T(16, 306, 'inference deployment: low-bit weights', { a: 'start', z: 16, b: 700, c: 'mute' }) + ar(200, 360, 229, 360) + ar(410, 360, 439, 360)
    + B(0, 434, 1250, 150, 'var(--line)', 'var(--soft)', 16) + T(16, 460, 'RL: rollout engine and trainer', { a: 'start', z: 16, b: 700, c: 'mute' }) + ar(200, 520, 229, 520) + ar(380, 520, 409, 520) + ar(580, 520, 609, 520)
    + ln(685, 540, 685, 566) + ln(685, 566, 110, 566) + ar(110, 566, 110, 541) + T(790, 572, 'weight sync', { a: 'start', z: 15, b: 700, c: 'mute' }); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1290, ny: 330, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s papers, number = PART that changed it. Dashed cells exist only in some methods.', 'Green border = cell changed by this PART’s papers, number = paper on the right, faded text = cell changed in another PART. Dashed cells exist only in some methods.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Low Precision', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'font-size:150px' }, 'Low Precision')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From Mixed Precision Training to NVFP4 · low-precision RL · 3 branches') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Training formats', 'FP16 loss scale → FP8 tensor scale → 1×128 · 128×128 → MX 32 elements → NVFP4 16 elements', 'the cells one scale covers keep shrinking'],
    ['Inference quantization', 'RTN → GPTQ (error correction) → AWQ (activation-aware) → DeepSeek-V4 FP4 QAT', 'from weight-only PTQ to training in the deployment format'],
    ['RL mismatch', 'TIS (ratio correction) → FP16 (format swap) → Jet-RL (unified precision flow) → Score Centering', 'correct or remove the numeric gap between rollout and learner']];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Fewer bits buy throughput but cost range and spacing,\nrepaid by **scales attached at ever finer granularity**', short: 'Conclusion', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 360, w: 540, h: 560, d: .2 + i * .12, cls: i ? '' : 'gl', head: k[0] },
      inner(32, 96, 476, 24, k[1], 'b8') + hr(330) + inner(32, 356, 476, 22, k[2], i ? 'b5 m' : 'b7 g'))).join('') });
}
/* 동기 ①: 얻는 것 */
{
  const GB = [['BF16', 16, 1342], ['FP8', 8, 671], ['MXFP4', 4.25, 356]];
  let s = T(0, 20, 'DeepSeek-V3 671B weight size (GB)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + GB.map((g, i) => hb(140, 44 + i * 74, 560, 48, g[2], 0, 1400, i ? NEW : 'var(--soft2)', g[0], g[2].toLocaleString('en-US') + ' GB · ' + g[1] + ' bit')).join('');
  const t = T(0, 20, 'tensor core throughput (dense, TFLOPS)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(140, 44, 560, 48, 989, 0, 2600, 'var(--soft2)', 'H100 BF16', '989') + hb(140, 118, 560, 48, 1979, 0, 2600, NEW, 'H100 FP8', '1,979 (2×)');
  slides.push({ part: 'p1', sub: 'Why it matters ① what fewer bits buy', short: 'Motivation: gains',
    title: 'Halving bits per element halves weight size\nand **doubles H100 tensor core throughput**', cues: [],
    foot: foot('671B × 2 byte = 1,342 GB, × 1 byte = 671 GB, ' + tex(String.raw`671\text{B} \times 4.25 / 8 \approx 356\ \text{GB}`) + '. MXFP4 4.25 bit = ' + tex(String.raw`(32 \cdot 4 + 8)/32`) + '. ' + 'The ' + ref('H100 SXM spec sheet', 'https://www.nvidia.com/en-us/data-center/h100/') + ' gives 1,979 · 3,958 TFLOPS with sparsity; dense is computed as half. 671B is from arXiv:2412.19437 Abstract.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: 588, d: .2, head: 'What if the same model uses fewer bits?' }, sv(120, 84, 900, 260, s) + sv(120, 340, 900, 200, t))
      + cardS({ x: 1245, y: 352, w: 555, h: 588, d: .4, cls: 'gl', head: 'Going down to FP4' }, inner(32, 96, 490, 24, 'NVFP4 uses <b class="g">3.6×</b> fewer bits than BF16', 'b5')
        + inner(32, 170, 490, 24, 'and is <b class="g">up to 6×</b> faster than BF16 on GB300', 'b5') + hr(270) + inner(32, 296, 490, 19, 'Thinking Machines, End-to-End 4-Bit Training, 2026-11-13, Introduction', 'b5 m')
        + inner(32, 380, 490, 19, '3.6 ≈ 16 / 4.5. NVFP4 4.5 bit = ' + tex(String.raw`(16 \cdot 4 + 8)/16`) + ' + one FP32 per tensor', 'b5 m')) });
}
/* 동기 ②: 잃는 것 */
{
  const TL = {}; [-24, -16, -8, 0, 8, 16].forEach((e) => { TL[e] = P2(e); });
  const R = [['FP32', '(1, 8, 23)', -149, -126, 128, [P2(-23)]], ['BF16', '(1, 8, 7)', -126, -126, 128, [P2(-7)]], ['FP16', '(1, 5, 10)', -24, -14, 15.999, [P2(-10)]],
    ['FP8 E5M2', '(1, 5, 2)', -16, -14, 15.807, [P2(-2)], 'g'], ['FP8 E4M3', '(1, 4, 3)', -9, -6, 8.807, [P2(-3)], 'g'], ['FP4 E2M1', '(1, 2, 1)', -1, 0, 2.585, [P2(-1)], 'am']];
  const s = LN({ e0: -28, e1: 18, x0: 200, w: 1000, rh: 66, rows: R, tl: TL }) + T(1240, 28, 'spacing between 1 and 2', { a: 'start', z: 17, b: 700, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Why it matters ② what fewer bits lose', short: 'Motivation: losses',
    title: 'Fewer exponent bits shrink range, fewer mantissa bits\n**widen spacing**: small values and differences are lost', cues: [],
    foot: foot('(sign, exponent, mantissa) bits. Bars: light part is subnormal, dark part is normal, arrows continue past the axis. Max values FP16 65,504, E5M2 57,344, E4M3 448, E2M1 6. Spacing = ' + tex(String.raw`2^{-\text{mantissa bits}}`) + '. BF16 has no subnormals. arXiv:1905.12322 Table 1, arXiv:2209.05433 Table 1, arXiv:2310.10537 Table 1.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'What range (log axis) and spacing can each format represent?' }, sv(60, 90, 1560, 470, s)) });
}
/* 계보도: 열 = 갈래(학습 형식 둘, 추론 하나, RL 셋), 줄은 대략 연도순. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 점선 상자(위)는 다른 곳(외부 사정 · 통념)에서 온 문제, 실선 회색 칩(아래)은 "채택"(방법을 그대로 가져다 쓴 관계, 연결 판정에서 뺌) */
{
  const X = [0, 282, 564, 846, 1128, 1410], W = 262, H = 40, P = 60, Yr = (r) => 4 + r * P;
  const ST = { tf: ['var(--ink)', 'var(--soft)'], bk: [NEW, 'var(--gs)'], inf: [SUB, 'var(--soft)'], rl: [BLUE, 'var(--bs)'] };
  const N = {}, node = (id, c, r, name, sub, k) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 18, name, { z: 16.5, b: 800 }) + T(x + W / 2, y + 35, sub, { z: 12.5, b: 500, c: 'mute' }); };
  const tag = (id, c, r, a, b) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, 'var(--mute)', 'none', 10, true) + T(x + W / 2, y + 17, a, { z: 13, b: 800, c: 'mute' }) + T(x + W / 2, y + 34, b, { z: 12.5, b: 600, c: 'mute' }); };
  const chip = (id, c, r, a) => { const x = X[c] + 20, y = Yr(r) + 4; N[id] = { x, y }; return B(x, y, W - 40, 28, 'var(--soft2)', 'var(--soft)', 14) + T(x + (W - 40) / 2, y + 19, a, { z: 13, b: 700, c: 'mute' }); };
  let s = [['MP', 0, 0, 'Mixed Precision Training', '2017 · global loss scale', 'tf'], ['BF', 0, 1, 'BF16 study', '2019 · 8-bit exponent', 'tf'], ['F8', 0, 3, 'FP8 Formats', '2022 · E4M3 · E5M2', 'tf'],
    ['TE', 0, 4, 'TE delayed scaling', 'docs · amax history', 'tf'], ['V3', 0, 6, 'DeepSeek-V3 FP8', '2024 · 1×128 · 128×128', 'tf'],
    ['MX', 1, 5, 'OCP MX', '2023 · 32 elem. E8M0', 'bk'], ['M8', 1, 7, 'MXFP8 recipe', '2025 · scale round-up', 'bk'], ['NV', 1, 9, 'NVFP4', '2025 · 16 elem. E4M3', 'bk'],
    ['GQ', 2, 3, 'GPTQ', '2022 · column-wise error fix', 'inf'], ['AW', 2, 5, 'AWQ', '2023 · activation-aware scale', 'inf'], ['V4', 2, 8, 'DeepSeek-V4 FP4 QAT', '2026 · MXFP4 expert', 'inf'],
    ['TI', 3, 4, 'TIS + FlashRL', '2025 · ratio correction', 'rl'], ['JR', 3, 8, 'Jet-RL', '2026 · unified precision flow', 'rl'], ['F16', 4, 6, 'FP16 RL', '2025 · both engines FP16', 'rl'],
    ['SC', 4, 9, 'Score Centering', '2026 · cancels drift', 'rl'], ['FR', 5, 7, 'FP8-RL', '2026 · FP8 rollout + TIS', 'rl']].map((a) => node.apply(null, a)).join('');
  s += tag('tF8', 0, 2, 'need for less compute (external)', 'FP8 as the step after 16-bit') + tag('tGQ', 2, 2, 'RTN · OBQ (selected)', 'RTN collapses at 3 bits · OBQ O(d³)') + tag('tV4', 2, 7, 'Kimi K2 Thinking blog', 'quantization loss in long decode')
    + tag('tTI', 3, 3, 'separate training · rollout engines', 'probabilities differ even in BF16') + tag('tF16', 4, 5, 'belief (since BF16 study)', 'BF16 is the de facto standard') + tag('tFR', 5, 6, 'rollout ≈ 80% of time', 'requantize every step')
    + chip('cV4', 2, 9, 'adopted: V3 FP8 · OCP MX') + chip('cJR', 3, 9, 'adopted: V3 block FP8') + chip('cFR', 5, 8, 'adopted: TIS · V3 block FP8');
  const EL = (x, y, t, a, c) => T(x, y, t, { a: a || 'start', z: 13, b: 700, c: c || 'mute' });
  const ax = (id) => N[id].x + 34, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, band = (a, b) => (bot(a) + N[b].y) / 2 + 5, mid = (r) => Yr(r) + H / 2 + 5;
  const sl = (c) => 'stroke:' + c + ';stroke-width:2.2';
  const V = (a, b, c, lab, ly) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + (lab ? EL(ax(a) + 10, ly || band(a, b), lab) : '');
  const D = (a, b) => L(ax(a), bot(a), ax(b), N[b].y - 9, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(ax(b), N[b].y - 10, ax(b), N[b].y - 1, 'var(--mute)', 2);
  const U = (a, b) => AR(N[a].x + (W - 40) / 2, N[a].y, N[a].x + (W - 40) / 2, bot(b) + 1, 'var(--soft2)', 2.2);
  const RD = (a, b, c, gx) => L(N[a].x + W, cy(a), gx, cy(a), sl(c)) + L(gx, cy(a), gx, cy(b), sl(c)) + AR(gx, cy(b), N[b].x - 1, cy(b), c, 2.2);
  const e = V('MP', 'BF', 'var(--ink)', 'loss scale must be tuned per model') + D('tF8', 'F8') + V('F8', 'TE', 'var(--ink)', 'choosing scales out of scope') + V('TE', 'V3', 'var(--ink)', 'outliers dominate amax history', mid(5))
    + RD('TE', 'MX', NEW, X[1] - 10) + EL(X[1] + 10, mid(4), 'tensor scale lacks range below 8 bits', 'start', 'g')
    + V('MX', 'M8', NEW, 'OCP scale round-down → saturation', mid(6)) + AR(N.M8.x + 30, bot('M8'), N.NV.x + 30, N.NV.y - 1, NEW, 2.2) + EL(N.M8.x + 38, mid(8), 'adopted')
    + L(N.MX.x + W, cy('MX'), X[2] - 10, cy('MX'), sl(NEW)) + L(X[2] - 10, cy('MX'), X[2] - 10, cy('NV'), sl(NEW)) + AR(X[2] - 10, cy('NV'), N.NV.x + W + 1, cy('NV'), NEW, 2.2) + EL(X[2] - 18, mid(8), 'pow-2: binade loss', 'end', 'g')
    + D('tGQ', 'GQ') + V('GQ', 'AW', SUB, 'calibration overfit · needs reorder', mid(4)) + D('tV4', 'V4') + U('cV4', 'V4')
    + D('tTI', 'TI') + L(N.TI.x + W, cy('TI'), X[4] - 10, cy('TI'), sl(BLUE)) + L(X[4] - 10, cy('TI'), X[4] - 10, cy('SC'), sl(BLUE)) + AR(X[4] - 10, cy('F16'), N.F16.x - 1, cy('F16'), BLUE, 2.2) + AR(X[4] - 10, cy('SC'), N.SC.x - 1, cy('SC'), BLUE, 2.2)
    + EL(X[4] - 18, mid(5), 'TIS bias · MIS variance · +25%', 'end') + EL(X[4] - 18, mid(7), 'clipping lets drift back in', 'end')
    + V('TI', 'JR', BLUE, 'TIS weak on long rollouts', mid(6)) + U('cJR', 'JR') + D('tF16', 'F16') + V('F16', 'SC', BLUE, 'reduces but does not remove', mid(7) + 30)
    + D('tFR', 'FR') + U('cFR', 'FR');
  const LG = [['tf', 'training: 16-bit · tensor scale'], ['bk', 'training: block scale'], ['inf', 'inference quantization'], ['rl', 'RL mismatch']];
  const ly = Yr(10) + 4;
  const lg = LG.map((g, i) => B(i * 300, ly, 26, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(36 + i * 300, ly + 18, g[1], { a: 'start', z: 16, b: 600 })).join('')
    + B(1200, ly, 26, 22, 'var(--mute)', 'none', 6, true) + T(1236, ly + 18, 'dashed: external · belief', { a: 'start', z: 16, b: 600 })
    + T(0, ly + 50, 'Selected papers in the same branches · training: FP8-LM · Smooth-SwiGLU · COAT · Quartet · Quartet II', { a: 'start', z: 18, b: 500, c: 'mute' })
    + T(0, ly + 76, 'inference: LLM.int8() · SmoothQuant · QuaRot · SpinQuant · KIVI · QLoRA\u2003\u2003RL mismatch: QeRL · QaRL · QUADS · Full-Pipeline FP8 RL', { a: 'start', z: 18, b: 500, c: 'mute' })
    + T(0, ly + 102, 'gray chips: adopted (method reused as is, excluded from link checks)', { a: 'start', z: 18, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each paper solved the limit (arrow label) left before it,\nyielding **three branches: training, inference and RL**', short: 'Lineage map',
    cues: [cue('How to read', 'Columns are branches; rows run roughly by year. FP8-RL and Jet-RL came out the same month and do not cite each other, so they are not linked')],
    body: svg(124, 316, 1680, 716, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const K = [['whole tensor', 'FP8 TE', 'FP32', 4, 32], ['1 × 128', 'V3 activation', 'FP32', 1, 16], ['128 × 128', 'V3 weight', 'FP32', 4, 16], ['32 elements', 'OCP MX', 'E8M0', 1, 4], ['16 elements', 'NVFP4', 'E4M3 + tensor FP32', 1, 2]];
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'Every method is written as x ≈ s · q, and only\n**the cells a scale covers and the scale format** change', short: 'Unified notation', cues: [],
    foot: foot('amax: max absolute value in the block. ' + tex(String.raw`q_{\max}`) + ': max value of the low-precision format (E4M3 448, E2M1 6). The grid shows only 4 rows × 256 columns, one cell = 8 elements (horizontal). Contiguous cells of the same shade share one scale. 128 × 128 continues down to 128 rows.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 210, d: .2, cls: 'gl', head: 'One scale per block' },
      '<div class="abs nw" style="left:60px;top:96px;font-size:34px">' + KT(tex(String.raw`x \approx \class{g}{s}\cdot q,\qquad \class{g}{s} = \frac{\mathrm{amax}(\text{block } b)}{q_{\max}},\qquad q = \mathrm{round}(x / s)\ \in\ \text{low-precision grid}`)) + '</div>')
      + K.map((k, i) => cardS({ x: 120 + i * 340, y: 588, w: 320, h: 352, d: .35 + i * .08, head: k[0] }, sv(24, 90, 280, 120, SG(0, 0, { r: 4, c: 32, cs: 8.6, ch: 30, bh: k[3], bw: k[4] }))
        + inner(24, 236, 280, 20, k[1], 'b8') + inner(24, 280, 280, 19, 'scale format ' + k[2], 'b5 m'))).join('') });
}

mapSlide(MAPCFG, 'p1', 0, 'This deck’s papers change **format and scale** in GEMMs,\ndeployed weights and RL engine precision', 'Structure map');

/* ---------- PART 2 학습 형식 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'The training-format branch cuts bits and narrows\n**the scale’s reach from a tensor to 16 elements**', 'Training map');
drv({ part: 'p2', sub: 'Mixed Precision Training: derivation', short: 'MPT derivation', steps: 2,
  title: 'FP16 flushes tiny gradients to zero, so MPT\n**multiplies the loss by S to move gradients into range**',
  head: 'How to keep small gradients while training in FP16?',
  rows: [[tex(String.raw`g \in \text{FP16}:\quad |g| < 2^{-24}\ \Rightarrow\ g = 0`), 0, 100],
    [tex(String.raw`\mathcal{L} \to \class{g}{S}\,\mathcal{L}\ \ \Rightarrow\ \ \nabla_\theta(\class{g}{S}\mathcal{L}) = \class{g}{S}\, g\qquad \underbrace{\text{all gradients scaled alike}}_{\text{chain rule}}`), 1, 150],
    [tex(String.raw`\theta_{\text{FP32}} \leftarrow \theta_{\text{FP32}} - \eta\, \frac{\class{g}{S} g}{\class{g}{S}},\quad \text{skip the update on inf · NaN}`), 2, 120]],
  z: 26, top: 84, cues: [],
  nar: [['p', 'FP16 flushes values below ' + tex(String.raw`2^{-24}`) + ' to zero. In a Mandarin speech model about 5% of weight gradients fall below exponent −24, and when a weight is over 2048× its update, the update vanishes in FP16 addition, so updating FP16 weights directly <b class="am">loses 80% relative accuracy</b>. Prior work the paper criticizes: binary · quantized training (accuracy drops on large CNNs)'],
    ['i', 'Gradients cluster at small values while the top of the FP16 range is empty, so <b class="g">multiplying the loss by one constant</b> moves all gradients into range by the same factor via the chain rule']],
  foot: foot(paper('Mixed Precision Training', 2017, '1710.03740') + ' §2, §3.1–§3.2. S: loss scale (8–32K in the paper’s experiments). Multiplies in FP16, accumulation in FP32.') });
{
  /* 예시 분포: log2|g| 히스토그램(정규분포 근사, 중심 −25, 표준편차 3). SSD 원문 Fig.3은 [2⁻²⁷, 2⁻²⁴) 구간이 학습에 중요하다고 적음 */
  const e0 = -36, e1 = 18, x0 = 60, w = 1460, X = (e) => x0 + (e - e0) / (e1 - e0) * w, base = 330, pd = (e) => Math.exp(-Math.pow(e + 25, 2) / 18);
  const tot = [...Array(30).keys()].reduce((a, k) => a + pd(-39 + k), 0), below = (sh) => [...Array(30).keys()].reduce((a, k) => a + (-39 + k + sh < -24 ? pd(-39 + k) : 0), 0) / tot;
  const bars = (sh, c, op) => [...Array(20).keys()].map((k) => { const e = -35 + k, h = pd(e) * 220, xs = X(e + sh); return '<rect x="' + (xs + 2).toFixed(1) + '" y="' + (base - h).toFixed(1) + '" width="' + (w / (e1 - e0) - 4).toFixed(1) + '" height="' + h.toFixed(1) + '" rx="2" style="fill:' + (e + sh < -24 ? SUB : c) + ';fill-opacity:' + op + '"/>'; }).join('');
  let s = '<rect x="' + X(-24) + '" y="70" width="' + (X(16) - X(-24)) + '" height="' + (base - 70) + '" style="fill:var(--soft);fill-opacity:.6"/>' + L(X(-24), 60, X(-24), base + 6, 'stroke:' + SUB + ';stroke-width:3;stroke-dasharray:8 6')
    + ML(X(-24) + 10, 92, ['FP16 min subnormal ', tex(String.raw`2^{-24}`)], { a: 'start', z: 18, b: 800, c: 'amber' }) + ML(X(16) - 10, 92, ['FP16 max ', tex(String.raw`\approx 2^{16}`)], { a: 'end', z: 18, b: 700, c: 'mute' })
    + T((X(-6) + X(16)) / 2, 200, 'empty range', { z: 22, b: 800, c: 'mute' }) + L(x0, base, x0 + w, base, 'stroke:var(--mute);stroke-width:1.5');
  [-32, -24, -16, -8, 0, 8, 16].forEach((e) => { s += ML(X(e), base + 30, [P2(e) || String(e)], { z: 16, b: 600, c: 'mute' }); });
  s += T(x0 + w / 2, base + 64, 'gradient magnitude |g| (log axis)', { z: 17, b: 700, c: 'mute' });
  const g0 = Gs(1, bars(0, 'var(--ink)', .55) + T(X(-35), 60, 'S = 1: zeroed share ' + Math.round(below(0) * 100) + '%', { a: 'start', z: 20, b: 800, c: 'amber' }));
  const g1 = Gs(2, bars(3, NEW, .8) + T(X(-35), 30, 'S = 8: zeroed share ' + Math.round(below(3) * 100) + '%', { a: 'start', z: 20, b: 800, c: 'g' }));
  slides.push({ part: 'p2', sub: 'MPT: the histogram loss scale shifts', short: 'MPT figure', steps: 2,
    title: 'Loss × 8 shifts the histogram three bins right, so\n**most gradients that were zeroed fit in FP16 range**', cues: [],
    foot: foot('Example distribution (log magnitude approximated as normal with mean −25, std 3). Shares are computed from this distribution. 8 = ' + tex(String.raw`2^3`) + ', so three bins on the log axis. The SSD paper (Fig.3) says the ' + tex(String.raw`[2^{-27}, 2^{-24})`) + ' range of nonzero values matters for training and uses scale 8. Zero values (67%) are not drawn.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'Scaling activation gradients by S: what % become 0 in FP16?' }, sv(40, 86, 1600, 440, s + g0 + g1)) });
}
{
  const g = T(0, 20, 'VOC2007 mAP (%)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['Multibox SSD', 76.9, null, 77.1], ['Faster R-CNN', 69.1, 68.6, 69.7]].map((r, i) => { const y = 44 + i * 190;
      return T(0, y + 20, r[0], { a: 'start', z: 19, b: 800 }) + hb(300, y + 34, 600, 34, r[1], 0, 90, 'var(--soft2)', 'FP32', r[1].toFixed(1))
        + (r[2] == null ? T(286, y + 99, 'no scale', { a: 'end', z: 18, b: 700 }) + T(300, y + 99, 'diverges', { a: 'start', z: 20, b: 800, c: 'amber' }) : hb(300, y + 76, 600, 34, r[2], 0, 90, SUB, 'no scale', r[2].toFixed(1)))
        + hb(300, y + 118, 600, 34, r[3], 0, 90, NEW, 'loss scale', r[3].toFixed(1)); }).join('');
  evid({ part: 'p2', sub: 'MPT: evidence', short: 'MPT evidence',
    title: 'Without loss scaling the same SSD diverges;\n**with it, it matches FP32’s 76.9 at 77.1**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Same detector, with and without loss scaling' }, sv(60, 84, 1060, 400, g) + src('Bars start at 0. SSD scale 8', 500)),
    nar: [['e', 'Controlled comparison (Table 2, VOC2007 mAP): Multibox SSD FP32 76.9, no loss scaling <b class="am">diverges</b>, loss scaling <b class="g">77.1</b>. Faster R-CNN 69.1 / 68.6 / 69.7. bigLSTM (1B Word) diverges after 300K iter without scaling and matches FP32 with scale 128'],
      ['l', '"automating loss-scaling factor selection would further simplify training". The later BF16 study picks this up: "FP16/FP32 mixed precision training entails loss scaling", and for RNNs choosing the scale is iterative tuning']],
    foot: foot(paper('Mixed Precision Training', 2017, '1710.03740') + ' §4.3 Table 2, §4.5 Fig.5, §5.') });
}
{
  const bits = (y, name, e, m, hi) => { const u = 13; let s = T(0, y + 20, name, { a: 'start', z: 18, b: 800, c: hi ? 'g' : 'ink' }), x = 90;
    const box = (n, c, op, lab) => { const r = '<rect x="' + x + '" y="' + y + '" width="' + (n * u - 2) + '" height="28" rx="3" style="fill:' + c + ';fill-opacity:' + op + '"/>' + T(x + n * u / 2, y + 20, lab, { z: 14, b: 800, c: op > .6 ? 'bg' : 'ink' }); x += n * u; return r; };
    return s + box(1, 'var(--mute)', .9, '') + box(e, hi === 'e' ? NEW : 'var(--ink)', hi === 'e' ? .85 : .5, e + '') + box(m, hi === 'm' ? SUB : 'var(--soft2)', hi === 'm' ? .85 : 1, m + ''); };
  const fig = sv(0, 0, 520, 260, T(0, 20, 'sign · exponent · mantissa bits', { a: 'start', z: 16, b: 700, c: 'mute' }) + bits(40, 'FP32', 8, 23) + bits(100, 'FP16', 5, 10) + bits(160, 'BF16', 8, 7, 'e')
    + T(0, 240, 'green exponent = same as FP32; BF16 = top 16 bits of FP32', { a: 'start', z: 15, b: 600, c: 'mute' }));
  drv({ part: 'p2', sub: 'BF16: derivation', short: 'BF16 derivation', steps: 2,
    title: 'FP16 loss scales must be tuned per model, so\nBF16 **keeps an 8-bit exponent like FP32**',
    head: 'What if FP16’s 5-bit exponent became 8 bits like FP32?',
    rows: [[tex(String.raw`\text{FP16} = (1, \class{am}{5}, 10):\ \ [2^{-24},\ 65504]\ \Rightarrow\ \text{loss scale needed}`), 0, 100],
      [tex(String.raw`\text{BF16} = (1, \class{g}{8}, 7):\ \ \max 3.38\times 10^{38} \approx \text{FP32}`), 1, 100],
      [tex(String.raw`\text{GEMM inputs BF16},\ \ \text{accumulation · master weights FP32},\ \ \class{g}{S = 1}`), 2, 100]],
    z: 25, top: 84, fig: '<div class="abs" style="left:0px;top:0px">' + fig + '</div>', fw: 520, fk: .9, cues: [],
    nar: [['p', 'FP16/FP32 mixed precision needs a tuned hyper-parameter, the loss scale, and for RNNs and others finding the right scale is "often iterative and requires significant time and resource investment". No failure numbers given'],
      ['i', 'With an 8-bit exponent like FP32, <b class="g">small gradients stay within range</b>, so no loss scaling is needed ("can now represent smaller gradient values without applying complicated loss scaling methods")']],
    foot: foot(paper('A Study of BFLOAT16 for Deep Learning Training', 2019, '1905.12322') + ' Abstract, §1, §3, Table 1. The low 16 bits of FP32 are dropped with RNE. BF16 min normal ' + tex(String.raw`1.17\times10^{-38}`) + ', no subnormals.') });
}
{
  const g = T(0, 20, 'FP32 vs BF16 (emulated)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['ResNet-50 top-1 (%)', 74.7, 74.7, 100], ['GNMT DE→EN BLEU', 29.3, 29.3, 40]].map((r, i) => { const y = 44 + i * 140;
      return T(0, y + 20, r[0], { a: 'start', z: 19, b: 800 }) + hb(200, y + 34, 700, 32, r[1], 0, r[3], 'var(--soft2)', 'FP32', r[1].toFixed(1)) + hb(200, y + 72, 700, 32, r[2], 0, r[3], NEW, 'BF16', r[2].toFixed(1)); }).join('')
    + T(0, 330, 'rounding spacing between 1 and 2', { a: 'start', z: 18, b: 800, c: 'mute' }) + ML(200, 372, ['FP16 ', tex(String.raw`2^{-10}`), '  vs  BF16 ', tex(String.raw`2^{-7}`), '  →  8×'], { a: 'start', z: 22, b: 800, c: 'amber' });
  evid({ part: 'p2', sub: 'BF16: evidence', short: 'BF16 evidence',
    title: 'Only parity with FP32, no controlled comparison:\n**ResNet-50 · GNMT match, same hyperparameters**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Switching to BF16 with the FP32 training setup' }, sv(60, 84, 1060, 420, g) + src('Bars start at 0. 8× = ' + tex(String.raw`2^{-7} / 2^{-10}`), 510)),
    nar: [['e', '<b class="am">No controlled comparison</b>. Only parity with FP32, with no FP16 control or loss-scaling ablation; all results are emulated (Quantlib), not hardware. Headline: ResNet-50 top-1 74.7 → 74.7, GNMT DE→EN BLEU 29.3 → 29.3, "without any hyperparameter changes"'],
      ['l', 'The paper states no limits. With a 7-bit mantissa the rounding spacing is 8× FP16’s. The later FP16 RL paper argues this short mantissa widens the gap between RL training and inference engines']],
    foot: foot(paper('A Study of BFLOAT16', 2019, '1905.12322') + ' §1, §4.1.2 Fig.2, Table 2. Follow-up: arXiv:2510.26788 §3.4.') });
}
drv({ part: 'p2', sub: 'FP8 Formats: derivation', short: 'FP8 derivation', steps: 3,
  title: 'Going from 16 to 8 bits to cut compute further,\nFP8 **splits into E4M3 for precision and E5M2 for range**',
  head: 'How are exponent and mantissa split within 8 bits?',
  rows: [[tex(String.raw`\text{FP16} = (1, 5, 10)\ \ \to\ \ 8\text{bit}:\ \ \text{exponent } e + \text{mantissa } m = 7`), 0, 100],
    [tex(String.raw`\class{g}{\text{E4M3}} = (1, 4, 3):\ \max 448\qquad \underbrace{\text{weight · activation}}_{\text{precision first}}`), 1, 120],
    [tex(String.raw`\class{am}{\text{E5M2}} = (1, 5, 2):\ \max 57344\qquad \underbrace{\text{gradient}}_{\text{range first}}`), 2, 120],
    [tex(String.raw`x_{8} = \mathrm{sat}\big(x \cdot \class{g}{s_{\text{tensor}}}\big),\quad \text{fixed bias; placement by software scale}`), 3, 100]],
  z: 25, top: 84, cues: [],
  nar: [['p', '<b class="am">No failure of earlier formats is given as motivation</b>. The paper cites only lower compute: "FP8 is a natural progression from 16-bit floating point types, reducing the compute requirements". For inference it cites int8 failing to hold accuracy (BERT Base SQuAD F1: int8 76.89, E4M3 88.09)'],
    ['i', 'Forward tensors need more precision and gradients more range, so <b class="g">the format is split in two</b>, and placing values is left to a software per-tensor scale, not the exponent bias ("scaling factor handling in software rather than via exponent bias")']],
  foot: foot(paper('FP8 Formats for Deep Learning', 2022, '2209.05433') + ' §1, §2, §3, §4.2 Table 5. sat: saturate out-of-range values to the max.') });
{
  /* E4M3 · E5M2의 양수 값 전체를 로그 축 눈금으로 찍는다 */
  const vals = (eb, mb, bias, maxv) => { const out = []; for (let E = 0; E < (1 << eb); E++) for (let M = 0; M < (1 << mb); M++) { const v = E ? Math.pow(2, E - bias) * (1 + M / (1 << mb)) : Math.pow(2, 1 - bias) * (M / (1 << mb)); if (v > 0 && v <= maxv) out.push(v); } return out; };
  const A = vals(4, 3, 7, 448), Bv = vals(5, 2, 15, 57344), e0 = -17, e1 = 17, x0 = 150, w = 1350, X = (v) => x0 + (Math.log2(v) - e0) / (e1 - e0) * w;
  const row = (y, name, vs, c, cc, txt) => T(0, y + 26, name, { a: 'start', z: 20, b: 800, c: cc }) + vs.map((v) => L(X(v), y, X(v), y + 40, 'stroke:' + c + ';stroke-width:1.6')).join('') + T(x0 + w + 20, y + 26, txt, { a: 'start', z: 17, b: 700, c: cc });
  let s = row(40, 'E4M3', A, NEW, 'g', A.length + ' values') + row(130, 'E5M2', Bv, SUB, 'amber', Bv.length + ' values') + L(x0, 196, x0 + w, 196, 'stroke:var(--mute);stroke-width:1.5');
  [-16, -8, 0, 8, 16].forEach((e) => { s += ML(x0 + (e - e0) / (e1 - e0) * w, 224, [P2(e)], { z: 16, b: 600, c: 'mute' }); });
  s += T(X(448), 32, '448', { z: 16, b: 800, c: 'g' }) + T(X(57344), 122, '57,344', { z: 16, b: 800, c: 'amber' }) + T(X(Math.pow(2, -9)), 32, '2⁻⁹', { z: 15, b: 700, c: 'g' }).replace('2⁻⁹', '') ;
  slides.push({ part: 'p2', sub: 'FP8: where the two formats place values', short: 'FP8 figure',
    title: 'E4M3 has 8 values per binade, E5M2 has 4, so\n**E5M2 gains 128× range at 2× the spacing**', cues: [],
    foot: foot('Every positive finite value is a vertical tick (0 excluded). E4M3: bias 7, min subnormal ' + tex(String.raw`2^{-9}`) + '; with no infinity and a single NaN pattern its max is 448, not 240. E5M2: bias 15, min subnormal ' + tex(String.raw`2^{-16}`) + ', IEEE special values. ' + tex(String.raw`2^7 \approx 57344/448 = 128`) + '. arXiv:2209.05433 Table 1, §3.1.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'Where do the two FP8 formats place values?' }, svk(60, 120, 1620, 260, .96, s)
      + inner(60, 400, 1500, 20, 'Recommended: <b class="g">E4M3</b> for weights · activations, <b class="am">E5M2</b> for gradients', 'b5') + inner(60, 450, 1500, 19, 'Out-of-range values saturate to the max. Positions the format cannot hold are shifted by a per-tensor scale', 'b5 m')) });
}
{
  const g = T(0, 20, 'BF16-trained GPT 1.3B run in FP8 at inference: wikitext103 ppl', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['BF16 baseline', 10.19, 'var(--soft2)'], ['E4M3, bias 7, no scale', 12.59, SUB], ['E4M3 + per-tensor scale', 10.44, NEW]].map((r, i) => hb(330, 40 + i * 56, 580, 38, r[1], 0, 14, r[2], r[0], r[1].toFixed(2))).join('')
    + T(0, 240, 'FP8 training (GEMM inputs only, simulated): ppl', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['GPT 175B', 6.65, 6.68], ['GPT 1.3B', 10.62, 10.66]].map((r, i) => { const y = 262 + i * 92; return hb(330, y, 580, 34, r[1], 0, 14, 'var(--soft2)', r[0] + ' BF16', r[1].toFixed(2)) + hb(330, y + 40, 580, 34, r[2], 0, 14, NEW, 'FP8', r[2].toFixed(2)); }).join('');
  evid({ part: 'p2', sub: 'FP8 Formats: evidence', short: 'FP8 evidence',
    title: 'With residuals in FP8 too, bias alone gives ppl 12.59;\n**a per-tensor scale brings it back to 10.44**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Same model, with and without scale' }, sv(60, 80, 1060, 460, g)),
    nar: [['e', 'Controlled comparison (per-tensor scale, inference PTQ): BF16-trained GPT 1.3B ppl 10.19. With GEMM inputs and residuals in FP8: 12.59 with bias 7 and no scale, <b class="g">10.44</b> with per-tensor scale. Training (only GEMM inputs FP8, simulated, same hyperparameters): 175B 6.65 → 6.68 (BF16 at the 75% point), 1.3B 10.62 → 10.66'],
      ['l', '"Details of the heuristics to select the scaling factors are beyond the scope of this paper". GEMM outputs stay high precision, more FP8 tensors are left to future study, and compute is simulated. Practical scale selection is covered by the Transformer Engine docs']],
    foot: foot(paper('FP8 Formats for Deep Learning', 2022, '2209.05433') + ' §4.3 Fig.2, §4.1 Table 4, §2. Bars start at 0.') });
}
drv({ part: 'p2', sub: 'TE delayed scaling: derivation', short: 'TE derivation', steps: 2,
  title: 'One loss scale cannot fit every tensor in FP8, so\nTE **sets each tensor’s scale from recent amax history**',
  head: 'How to give each tensor a scale while reading data only once?',
  rows: [[tex(String.raw`\text{just-in-time}:\ \ s_t = \dfrac{\text{FP8\_MAX}}{\mathrm{amax}(x_t)}\qquad \underbrace{\text{amax after writing output}}_{\text{reads data several times}}`), 0, 150],
    [tex(String.raw`\text{delayed}:\ \ s_t = \dfrac{\text{FP8\_MAX}\,/\,\class{g}{\max(\mathrm{amax}_{t-L}, \dots, \mathrm{amax}_{t-1})}}{2^{\text{margin}}}`), 1, 130],
    [tex(String.raw`L = 1024,\ \ \text{margin} = 0,\ \ \text{forward E4M3 · backward E5M2 (HYBRID)}`), 2, 100]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'FP8 has range for one tensor but is "not sufficient for all of them at the same time", so FP16’s single loss scale is "infeasible for FP8". Just-in-time scaling from the current tensor’s amax "requires multiple passes through data", <b class="am">"severely diminishing gains"</b>'],
    ['i', 'Assuming tensor distributions change little between steps, <b class="g">setting this step’s scale from recent iterations’ amax</b> reads data once and keeps the full FP8 compute gain']],
  foot: foot(ref('NVIDIA Transformer Engine docs', 'https://docs.nvidia.com/deeplearning/transformer-engine/user-guide/examples/fp8_primer.html') + ', not a paper: fp8_primer.ipynb, recipe DelayedScaling docstring (defaults). The primer example uses L = 16. FP8_MAX: format max (E4M3 448).') });
{
  /* 예시 amax 이력: 평소 1 안팎, step 6에 outlier 12. 창 L = 8(예시, 기본값은 1024) */
  const A = [1.0, 1.1, 0.9, 1.0, 1.05, 12, 1.0, 0.95, 1.1, 1.0, 0.9, 1.05, 1.0, 1.1, 1.0, 0.95], Lw = 8, n = A.length, x0 = 80, cw = 84, base = 300, Yv = (v) => base - Math.log2(v + 1) * 64;
  const hmax = A.map((_, t) => t ? Math.max.apply(null, A.slice(Math.max(0, t - Lw), t)) : A[0]);
  let s = L(x0, base, x0 + n * cw, base, 'stroke:var(--mute);stroke-width:1.5') + T(x0, 40, 'amax (log scale)', { a: 'start', z: 16, b: 700, c: 'mute' });
  A.forEach((v, t) => { const x = x0 + t * cw, out = v > 5; s += '<rect x="' + (x + 14) + '" y="' + Yv(v).toFixed(1) + '" width="' + (cw - 28) + '" height="' + (base - Yv(v)).toFixed(1) + '" rx="3" style="fill:' + (out ? SUB : 'var(--soft2)') + '"/>'
    + T(x + cw / 2, base + 26, String(t + 1), { z: 15, b: 700, c: 'mute' }); });
  s += T(x0 + 5 * cw + cw / 2, Yv(12) - 10, 'outlier 12', { z: 17, b: 800, c: 'amber' }) + T(x0 + n * cw / 2, base + 54, 'step', { z: 16, b: 700, c: 'mute' });
  const u = Gs(1, T(x0 - 10, base + 96, 'range used', { a: 'end', z: 16, b: 800, c: 'g' }) + A.map((v, t) => { const r = Math.min(1, v / hmax[t]), x = x0 + t * cw;
    return '<rect x="' + (x + 8) + '" y="' + (base + 76) + '" width="' + (cw - 16) + '" height="34" rx="4" style="fill:' + (r < .2 ? SUB : NEW) + ';fill-opacity:' + Math.max(.15, r).toFixed(2) + '"/>' + T(x + cw / 2, base + 99, Math.round(r * 100) + '%', { z: 14, b: 800, c: r > .55 ? 'bg' : 'ink' }); }).join('')
    + '<rect x="' + (x0 + 6 * cw + 4) + '" y="' + (base + 70) + '" width="' + (Lw * cw - 8) + '" height="46" rx="6" style="fill:none;stroke:' + SUB + ';stroke-width:2.5;stroke-dasharray:7 5"/>');
  evid({ part: 'p2', sub: 'TE: evidence and remaining limits', short: 'TE evidence', steps: 1,
    title: 'Once an outlier enters the history window, for L steps\n**the tensor uses only about 8% of the FP8 range**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'What happens to the scale when one outlier enters the amax history?' }, svk(30, 84, 1460, 460, .76, s + u)),
    nar: [['e', '<b class="am">No controlled comparison</b> (docs). No numeric evidence given'],
      ['l', 'NVIDIA blog (2025-07-01): for delayed scaling "its effectiveness hinges on a critical assumption"; when distributions shift "outliers can dominate the amax history, causing suboptimal scaling that leads to underflow or overflow". Still one scale per tensor. DeepSeek-V3 picks up the outlier sensitivity of per-tensor scales and delayed quantization']],
    foot: foot('Example history (window drawn as L = 8; default 1024). Range used = current amax / max amax in the window, e.g. ' + tex(String.raw`1.0 / 12 \approx 8\%`) + '. ' + ref('NVIDIA blog "Per-Tensor and Per-Block Scaling Strategies for Effective FP8 Training"', 'https://developer.nvidia.com/blog/per-tensor-and-per-block-scaling-strategies-for-effective-fp8-training/') + '. Follow-up: arXiv:2412.19437 §3.3.2.') });
}
drv({ part: 'p2', sub: 'DeepSeek-V3 FP8: derivation', short: 'V3 derivation', steps: 3,
  title: 'Tensor scales are outlier-prone, accumulation is 14-bit,\nso V3 **splits scales and FP32 accumulation into 128s**',
  head: 'How to compute Y = XW in FP8 without outlier and accumulation errors?',
  rows: [[tex(String.raw`Y = \big(s^X s^W\big) \sum_{k=1}^{K} q^X_{ik}\, q^W_{kj}\qquad(\text{one scale per tensor, tensor core accumulation})`), 0, 110],
    [tex(String.raw`Y_{ij} = \sum_{c=1}^{K/128} \class{g}{s^X_{i,c}\, s^W_{c,j}} \underbrace{\sum_{k \in c} q^X_{ik}\, q^W_{kj}}_{\text{tensor core, about 14 bits}}`), 1, 150],
    [tex(String.raw`s^X_{i,c}:\ 1 \times 128\ \text{tile},\quad s^W_{c,j}:\ 128 \times 128\ \text{block},\quad \text{all tensors E4M3}`), 2, 90],
    [tex(String.raw`\text{after each }\sum_{k \in c}\ (N_C = 128)\ \ \class{g}{\text{promote to CUDA core FP32 registers}}`), 3, 100]],
  z: 23, top: 84, cues: [],
  nar: [['p', 'Standard per-tensor amax scaling "makes low-precision training highly sensitive to activation outliers". FP8 GEMM accumulation on H800 is "limited to retaining around 14 bits", and a pilot test with random K = 4096 matrices shows <b class="am">max relative error about 2%</b>. Delayed quantization (past amax history) is also replaced'],
    ['i', 'With a scale per small group, an outlier enlarges <b class="g">only that group’s scale</b>, and moving to FP32 every 128 elements keeps 14-bit truncation error from piling up along K. amax is computed online instead of from history']],
  foot: foot(paper('DeepSeek-V3 Technical Report', 2024, '2412.19437') + ' §3.3.1–§3.3.2 Fig.7. c: group of 128 elements along K. Embedding, output head, MoE gating, norm and attention stay BF16/FP32.') });
{
  /* 예시: 같은 행의 두 tile. tile 1은 평범한 값(amax 0.9), tile 2에 outlier 60 */
  const v = 0.013, sT = 60 / 448, sB = 0.9 / 448, eT = Math.abs(r8(v / sT) * sT - v) / v, eB = Math.abs(r8(v / sB) * sB - v) / v;
  let a = T(0, 20, 'one activation row (K = 256, cell = 8 elements)', { a: 'start', z: 17, b: 800, c: 'mute' });
  for (let j = 0; j < 32; j++) a += '<rect x="' + (j * 18) + '" y="36" width="16" height="44" rx="2" style="fill:' + (j < 16 ? NEW : SUB) + ';fill-opacity:' + (j === 22 ? .95 : .35) + '"/>';
  a += T(144, 106, 'tile 1: amax 0.9', { z: 17, b: 800, c: 'g' }) + T(432, 106, 'tile 2: outlier 60', { z: 17, b: 800, c: 'amber' })
    + T(0, 160, 'relative error converting the same value 0.013 to E4M3', { a: 'start', z: 17, b: 800, c: 'mute' })
    + hb(250, 180, 300, 34, eT * 100, 0, 8, SUB, 'tensor scale', (eT * 100).toFixed(1) + '%') + hb(250, 226, 300, 34, eB * 100, 0, 8, NEW, 'tile scale', (eB * 100).toFixed(1) + '%');
  let k = T(0, 20, 'accumulation along K (K = 4096 = 32 groups)', { a: 'start', z: 17, b: 800, c: 'mute' });
  for (let c = 0; c < 8; c++) { const x = c * 66; k += '<rect x="' + x + '" y="40" width="58" height="40" rx="4" style="fill:var(--soft2)"/>' + T(x + 29, 66, c < 7 ? String(c + 1) : '…', { z: 15, b: 800 }) + Gs(1, AR(x + 29, 84, x + 29, 132, NEW, 2.5)); }
  k += Gs(1, '<rect x="0" y="136" width="520" height="40" rx="6" style="fill:' + NEW + ';fill-opacity:.85"/>' + T(260, 162, 'scale each group and add in FP32 registers (CUDA core)', { z: 16, b: 800, c: 'bg' }))
    + T(0, 108, 'one group = 128 elements = 4 WGMMAs, tensor core ≈ 14 bits', { a: 'start', z: 15, b: 600, c: 'mute' }).replace('y="108"', 'y="206"');
  slides.push({ part: 'p2', sub: 'DeepSeek-V3: tile scale and accumulation promotion', short: 'V3 figure', steps: 1,
    title: 'An outlier enlarges only its own tile’s scale, and\n**moving to FP32 every 128 elements stops error buildup**', cues: [],
    foot: foot('Example values. Relative error after rounding ' + tex(String.raw`0.013/s`) + ' to E4M3 (3-bit mantissa) and back, with tensor scale ' + tex(String.raw`s = 60/448`) + ' or tile scale ' + tex(String.raw`s = 0.9/448`) + '. The accumulation figure follows the structure of the paper’s Fig.7b (no numbers).'),
    body: cardS({ x: 120, y: 352, w: 820, h: 588, d: .2, head: '1 × 128 tile scale' }, svk(40, 100, 600, 280, 1.25, a))
      + cardS({ x: 965, y: 352, w: 835, h: 588, d: .35, cls: 'gl', head: 'Accumulation promotion along K' }, svk(40, 100, 540, 230, 1.4, k)) });
}
{
  const R = [['Experiment', 'Setup', 'Result'], ['BF16 vs FP8 (B.1)', '~16B MoE · 1.33T tokens', 'relative loss error < 0.25%'], ['BF16 vs FP8 (B.1)', '~230B MoE · ~0.9T tokens', 'relative loss error < 0.25%'], ['Dgrad 128×128 (B.2)', '~16B MoE · ~300B tokens', 'diverges']];
  evid({ part: 'p2', sub: 'DeepSeek-V3: evidence', short: 'V3 evidence',
    title: 'The same MoE trained in BF16 and FP8 differs in loss\nby **under 0.25% (relative) at both 16B and 230B**',
    body: table(120, 352, [300, 420, 400], R, 72, 20, (i, j) => j === 2 && i < 3, .2)
      + cardS({ x: 120, y: 680, w: 1180, h: 260, d: .3 }, inner(40, 40, 1100, 19, 'Cause of the B.2 divergence (paper’s hypothesis): 128 × 128 blocks cannot handle outliers unevenly spread across tokens', 'b5')
        + inner(40, 130, 1100, 19, 'No training ablation that turns off only accumulation promotion. The 2% error is from the GEMM pilot test', 'b5 m')),
    nar: [['e', 'Controlled comparison (App. B.1 Fig.10): training the same architecture in BF16 and FP8 gives relative loss error <b class="g">under 0.25%</b> at ~16B MoE (1.33T tokens) and ~230B MoE (~0.9T tokens). App. B.2: grouping Dgrad-related tensors by block makes the 16B MoE <b class="am">diverge</b> at ~300B tokens'],
      ['l', 'Accumulation promotion is "merely a compromise due to the Hopper architecture\'s hardware deficiency", and "Current GPUs only support per-tensor quantization", so moving data between tensor cores and CUDA cores costs efficiency. The paper proposes that future hardware support block scales directly']],
    foot: foot(paper('DeepSeek-V3 Technical Report', 2024, '2412.19437') + ' App. B.1 Fig.10, B.2, §3.5.2.') });
}
/* 예시 블록 표: 값 V, 나눈 값 V/X, 원소 값 P(초록은 saturate되지 않은 칸, 호박색은 saturate) */
const blkT = (vals, X, rq, lim) => { const cw = 104; let s = T(0, 30, 'V', { a: 'start', z: 18, b: 800, c: 'mute' }) + T(0, 80, 'V / X', { a: 'start', z: 18, b: 800, c: 'mute' }) + T(0, 130, 'P', { a: 'start', z: 18, b: 800, c: 'mute' });
  vals.forEach((v, i) => { const x = 90 + i * cw, r = v / X, q = rq(r), sat = Math.abs(r) > lim;
    s += T(x + cw / 2, 30, String(v), { z: 18, b: 600 }) + T(x + cw / 2, 80, (Math.round(r * 100) / 100).toString(), { z: 18, b: 600, c: sat ? 'amber' : 'ink' })
      + '<rect x="' + (x + 8) + '" y="102" width="' + (cw - 16) + '" height="40" rx="5" style="fill:' + (sat ? SUB : NEW) + ';fill-opacity:' + (sat ? .85 : .25 + .1 * Math.abs(q)) + '"/>' + T(x + cw / 2, 129, String(q), { z: 19, b: 800 }); });
  return s; };
drv({ part: 'p2', sub: 'OCP MX: derivation', short: 'MX derivation', steps: 2,
  title: 'A tensor scale leaves sub-8-bit elements short of range,\nso MX **shares a power-of-two scale per 32 elements**',
  head: 'How can sub-8-bit elements cover the whole tensor’s range?',
  rows: [[tex(String.raw`x \approx s_{\text{tensor}}\cdot q\qquad(\text{FP8 · INT8: scale per tensor})`), 0, 90],
    [tex(String.raw`\text{block } k = \class{g}{32}:\ \ X = 2^{\lfloor \log_2 \max_i |V_i| \rfloor - e^{\text{elem}}_{\max}},\ \ P_i = \mathrm{quant}(V_i / X)`), 1, 100],
    [tex(String.raw`X \in \class{g}{\text{E8M0}},\quad P_i \in \{\text{FP8, FP6, FP4, INT8}\}`), 2, 90]],
  z: 25, top: 84, fig: Hs(2, '<div class="abs" data-f="1" style="left:40px;top:370px">' + sv(0, 0, 960, 210, T(0, 16, 'example with 8 elements, E2M1 (max 6): X = 0.5', { a: 'start', z: 17, b: 800, c: 'g' }) + '<g transform="translate(0,34)">' + blkT(BLK, .5, r4, 6) + '</g>' + T(0, 206, '3.2 / 0.5 = 6.4 > 6 → saturates to 6', { a: 'start', z: 18, b: 800, c: 'amber' })) + '</div>'), nlw: 1100,
  cues: [],
  nar: [['p', '"The narrowest formats, such as FP8 and INT8, require per-tensor scaling factors … Tensor level scaling has been shown to be <b class="am">insufficient</b>, though, for sub-8-bit formats due to their limited dynamic range." No numbers given'],
    ['i', '<b class="g">Sharing a power-of-two scale</b> per 32-element block means element formats only need the narrow range within a block, so 6-bit and 4-bit elements can still cover the whole tensor’s dynamic range']],
  foot: foot(paper('Microscaling Data Formats for Deep Learning', 2023, '2310.10537') + ' §1, §2, §3 Alg.1. ' + tex(String.raw`e^{\text{elem}}_{\max}`) + ': max normal exponent of the element format (2 for E2M1). Example: ' + tex(String.raw`\lfloor \log_2 3.2 \rfloor - 2 = -1`) + ', X = 0.5. Out-of-range values are clamped.') });
{
  const R = [['GPT (from scratch)', 'FP32', 'W · A · G MXFP6', 'W MXFP4 + A · G MXFP6'], ['20M', '3.98', '4.01', '4.04'], ['1.5B', '2.74', '2.75', '2.76']];
  evid({ part: 'p2', sub: 'OCP MX: evidence', short: 'MX evidence',
    title: 'Training GPT 1.5B from scratch with W · A · G in MXFP6\ngives **loss 2.75 vs 2.74 for FP32**',
    body: table(120, 352, [300, 180, 300, 320], R, 76, 21, (i, j) => j > 1 && i > 0, .2)
      + cardS({ x: 120, y: 640, w: 1140, h: 300, d: .35 }, inner(40, 40, 1060, 20, 'At 1.5B the gap to FP32 is 0.01 · 0.02', 'b5 m')),
    nar: [['e', 'Controlled comparison (vs FP32 with the same hyperparameters, from scratch, GPU emulation): GPT 1.5B with W · A · G all MXFP6_E3M2 goes 2.74 → <b class="g">2.75</b>, with weights MXFP4 + A · G MXFP6 2.74 → 2.76. 20M: 3.98 → 4.01, 3.98 → 4.04'],
      ['l', 'The paper has no limitations section. The later MXFP8 recipe says OCP v1’s round-down scale rule causes saturation, and NVFP4 says power-of-two scales make MXFP4 "lose up to one binade of dynamic range (and four samples: ±4 and ±6)"']],
    foot: foot(paper('Microscaling Data Formats', 2023, '2310.10537') + ' §4.5 Table 7 · 8. 0.01 = 2.75 − 2.74, 0.02 = 2.76 − 2.74. Follow-ups: arXiv:2506.08027 §3.3, arXiv:2509.25149 §2 · App. B.4.') });
}
{
  /* 예시: E4M3 블록 amax 3.8. 내림이면 3.8 / 2⁻⁷ = 486.4 > 448, 올림이면 3.8 / 2⁻⁶ = 243.2 */
  const am = 3.8, fl = Math.floor(Math.log2(am)) - 8, ce = Math.ceil(Math.log2(am / 448)), vF = am / Math.pow(2, fl), vC = am / Math.pow(2, ce), X = (v) => 20 + v / 520 * 860;
  const fig = L(X(0), 120, X(520), 120, 'stroke:var(--mute);stroke-width:2') + '<rect x="' + X(0) + '" y="100" width="' + (X(448) - X(0)) + '" height="40" rx="4" style="fill:var(--soft2);fill-opacity:.6"/>'
    + L(X(448), 80, X(448), 160, 'stroke:var(--ink);stroke-width:2.5') + T(X(448), 72, 'E4M3 max 448', { z: 18, b: 800 })
    + dot(X(vF), 120, SUB, 11) + T(X(vF), 200, 'round down ' + vF.toFixed(1), { z: 19, b: 800, c: 'amber' }) + dot(X(vC), 120, NEW, 11) + T(X(vC), 200, 'round up ' + vC.toFixed(1), { z: 19, b: 800, c: 'g' })
    + T(20, 250, 'block amax 3.8 divided by the scale', { a: 'start', z: 16, b: 700, c: 'mute' });
  drv({ part: 'p2', sub: 'MXFP8 recipe: derivation', short: 'MXFP8 derivation', steps: 2,
    title: 'OCP’s exponent round-down overflows the block max, so\nMXFP8 **rounds the scale exponent up**',
    head: 'How to pick the scale so the block max stays under E4M3’s 448?',
    rows: [[tex(String.raw`\text{OCP}:\ X = 2^{\class{am}{\lfloor} \log_2 \mathrm{amax} \class{am}{\rfloor} - 8}\ \Rightarrow\ \mathrm{amax}/X \in [256, 512)`), 0, 90],
      [tex(String.raw`\text{MXFP8}:\ X = 2^{\class{g}{\lceil} \log_2(\mathrm{amax}/448) \class{g}{\rceil}}\ \Rightarrow\ \mathrm{amax}/X \le 448`), 1, 90],
      [tex(String.raw`W,\ A,\ G\ \text{all } \class{g}{\text{E4M3}},\quad b = 32,\ \ X \in \text{E8M0}`), 2, 90]],
    z: 25, top: 84, fig: Hs(1, '<div class="abs" data-f="1" style="left:60px;top:350px">' + svk(0, 0, 900, 260, .82, fig) + '</div>'), nlw: 1100, cues: [],
    nar: [['p', 'OCP v1’s scale computation (exponent round-down) "will lead to scaled values overflowing the representable range, introducing more quantization noise. We hypothesize this aspect leading to MXFP8 training issues." In 843M model training the OCP method falls behind BF16 (paper figure, no numbers)'],
      ['i', '<b class="g">Rounding the E8M0 exponent up</b> keeps block max / scale under the FP8 max, removing saturation, and with 32-element blocks E4M3’s 17.8 binades cover the gradient range too, so gradients also use E4M3']],
    foot: foot(paper('Recipes for Pre-training LLMs with MXFP8', 2025, '2506.08027') + ' §3.3 Alg.1, §3.2.2. Example amax 3.8: ' + tex(String.raw`\lfloor \log_2 3.8 \rfloor - 8 = -7`) + ', ' + tex(String.raw`3.8 \cdot 2^7 = 486.4`) + '; ' + tex(String.raw`\lceil \log_2(3.8/448) \rceil = -6`) + ', ' + tex(String.raw`3.8 \cdot 2^6 = 243.2`) + '. 8 = max normal exponent of E4M3.') });
}
{
  const g = T(0, 20, 'representable binades (max / min subnormal, log2)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(220, 44, 760, 40, 17.8, 0, 35, NEW, 'E4M3', '17.8') + hb(220, 100, 760, 40, 31.8, 0, 35, SUB, 'E5M2', '31.8')
    + T(0, 200, 'Paper: with 32-element blocks "the dynamic range requirement … is sufficiently captured by 17.8 binades of E4M3"', { a: 'start', z: 17, b: 600, c: 'mute' })
    + T(0, 260, '8B, 15T tokens: validation perplexity gap', { a: 'start', z: 18, b: 800, c: 'mute' }) + T(0, 318, 'MXFP8 vs BF16 < 0.50%', { a: 'start', z: 34, b: 800, c: 'g' });
  evid({ part: 'p2', sub: 'MXFP8: convention and evidence', short: 'MXFP8 evidence',
    title: 'Convention: gradients need range, so they use E5M2\n→ MXFP8: **with 32-element block scales, E4M3 too**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'If block scales handle range, what does the element format need?' }, sv(60, 84, 1060, 360, g)
      + src('Convention (paper §3.2.2): "coarser-scaled FP8 training …, which used E4M3 for weights and activations but E5M2 for gradients"', 470)),
    nar: [['e', 'Controlled comparison: scale round-down vs round-up at 843M (Fig.5, only round-up matches BF16), gradient E5M2 vs E4M3 at 8B 1T tokens (Fig.4b, E5M2 shows "substantial degradation"). Both are paper figures without numbers. Headline: at 8B 15T tokens the validation perplexity gap is <b class="g">under 0.50%</b>, and MMLU and the average of 9 reasoning tasks match BF16'],
      ['l', '"tensors have to be quantized along two separate axes with MX-formats, the training framework needs to store two copies for each tensor". BMM · embedding · output quantization and post-training (SFT, RL) are future work. Results are Hopper emulation, not MX hardware']],
    foot: foot(paper('Recipes for Pre-training LLMs with MXFP8', 2025, '2506.08027') + ' §3.1 Fig.2, §3.2.2 Fig.4b, §3.3 Fig.5, §5. binade: ' + tex(String.raw`\log_2(448 / 2^{-9}) = 17.8`) + ', ' + tex(String.raw`\log_2(57344 / 2^{-16}) = 31.8`) + '.') });
}
drv({ part: 'p2', sub: 'NVFP4: derivation', short: 'NVFP4 derivation', steps: 2,
  title: 'MXFP4’s power-of-two scale loses a binade, so\nNVFP4 **puts an E4M3 scale on every 16 elements**',
  head: 'How to align an FP4 block’s max with E2M1’s max of 6?',
  rows: [[tex(String.raw`\text{MXFP4}:\ b = 32,\ \ X = 2^k\ (\text{E8M0})\ \Rightarrow\ \text{block amax may end below 6}`), 0, 100],
    [tex(String.raw`\text{NVFP4}:\ b = \class{g}{16},\ \ s_{\text{dec},b} = \frac{\mathrm{amax}_b}{6},\ \ \text{store } \mathrm{e4m3}\big(s_{\text{dec},b}\cdot \class{g}{s_{\text{enc}}}\big)`), 1, 120],
    [tex(String.raw`\class{g}{s_{\text{enc}}} = \frac{6 \cdot 448}{\mathrm{amax}_x}\qquad(\text{one FP32 per tensor})`), 2, 120]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'MXFP4 "can potentially lose up to one binade of dynamic range (and four samples: ±4 and ±6) because of power-of-two scale factor rounding". If block amax is just over 3, only 2.58 of the ' + tex(String.raw`\log_2(6/0.5) = 3.58`) + ' binades are used. Even the baseline using only NVFP4 scales with all linears in FP4 <b class="am">diverges early in training</b>'],
    ['i', 'Shrinking blocks to 16 elements and <b class="g">using an E4M3 scale</b> with fractional precision aligns block amax almost exactly with 6, and the FP32 tensor scale covers the E4M3 scale’s narrow range. The other three techniques each block one problem: outliers (RHT), forward/backward quantization mismatch (2D), gradient bias (SR)']],
  foot: foot(paper('Pretraining Large Language Models with NVFP4', 2025, '2509.25149') + ' §2, App. B eq. (1)–(3), App. B.4, App. E.1. ' + tex(String.raw`\mathrm{amax}_x`) + ': whole-tensor amax, ' + tex(String.raw`\mathrm{amax}_b`) + ': block amax. 0.5 is the smallest positive E2M1 value.') });
{
  /* 원리 장: 같은 예시 블록(원소 8개)을 MXFP4(OCP 내림) 대 NVFP4 scale로 E2M1에 담기. 막대는 원문 §5 Fig.6의 8B · 1T token 상대 loss 오차 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), cw = 80;
  const blk = (y, sc, c, lab) => { const q = BLK.map((v) => r4(v / sc)), err = Math.sqrt(BLK.reduce((a, v, i) => a + Math.pow(q[i] * sc - v, 2), 0) / 8), mx = Math.max.apply(null, q.map(Math.abs));
    return lt(y - 12, lab + ' · scale ' + (Math.round(sc * 1000) / 1000), c === 'g' ? 'g' : c === 'amber' ? 'amber' : 'mute') + q.map((v, i) => { const sat = Math.abs(BLK[i] / sc) > 6;
      return '<rect x="' + (24 + i * cw + 4) + '" y="' + y + '" width="' + (cw - 8) + '" height="44" rx="5" style="fill:' + (sat ? SUB : NEW) + ';fill-opacity:' + (sat ? .85 : .15 + .12 * Math.abs(v)).toFixed(2) + '"/>' + T(24 + i * cw + cw / 2, y + 30, String(v), { z: 19, b: 800 }); }).join('')
      + T(24 + 8 * cw + 16, y + 20, 'RMS error ' + err.toFixed(3), { a: 'start', z: 17, b: 800, c }) + T(24 + 8 * cw + 16, y + 42, 'max |P| ' + mx, { a: 'start', z: 15, b: 700, c: 'mute' }); };
  const hdr = lt(26, 'V: ' + BLK.join(' · ')), sE = 6 * 448 / 3.2, sN = r8(3.2 / 6 * sE) / sE;
  const B1 = hdr + blk(80, .5, 'amber', 'OCP round-down') + blk(190, Math.pow(2, Math.ceil(Math.log2(3.2 / 6))), 'ink', 'round-up') + lt(300, 'round-down saturates 3.2 to 6', 'ink', 20) + lt(332, 'round-up uses E2M1 only up to 3');
  const A1 = hdr + blk(80, sN, 'g', 'NVFP4') + lt(190, 'block amax lands almost exactly on 6', 'g', 20) + lt(222, 'E4M3 scale per 16, FP32 per tensor') + lt(300, 'one example block', 'ink', 20) + lt(332, 'recipe: some linears BF16, RHT · 2D scale · SR');
  principle({ part: 'p2', sub: 'NVFP4: three scales for one block', short: 'NVFP4 figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'On the same block MXFP4 overflows or stops at 3;\n**NVFP4 reaches 6 with the smallest error**', metric: 'loss gap vs BF16',
    B: { h: 'MXFP4: E8M0 scale per 32', fig: B1, v: 2.5, t: '~2.5%' }, A: { h: 'NVFP4: E4M3 scale per 16', fig: A1, v: 1.5, t: '1.5%' },
    keep: 'Same 8B hybrid, 1T tokens and recipe; only the scale scheme changes',
    foot: foot('Example block (8 elements). P = E2M1 rounding of V / scale. NVFP4 assumes this block holds the tensor amax: ' + tex(String.raw`s_{\text{enc}} = 6\cdot 448/3.2 = 840`) + ', ' + tex(String.raw`\mathrm{e4m3}(3.2/6 \cdot 840) = 448`) + ' → scale ' + tex(String.raw`448/840 = 0.533`) + '. Amber cells saturate. Bars: the paper’s §5 Fig.6, 8B hybrid at 1T tokens ("around 2.5%"); bars start at 0. Recipe: ~15% sensitive linears in BF16, 16 × 16 RHT on Wgrad inputs, 2D weight scales, stochastic rounding on gradients only.') });
}
{
  const g = T(0, 20, '8B hybrid, 1T tokens: relative loss error vs BF16', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(200, 44, 700, 38, 2.5, 0, 3, SUB, 'MXFP4', '~2.5%') + hb(200, 94, 700, 38, 1.5, 0, 3, NEW, 'NVFP4', '1.5%')
    + T(0, 180, 'tokens MXFP4 needs to reach NVFP4 loss', { a: 'start', z: 18, b: 800, c: 'mute' }) + T(0, 230, '1T × 1.36 = 1.36T (36% more)', { a: 'start', z: 30, b: 800, c: 'amber' })
    + T(0, 300, '12B, 10T tokens: FP8 vs NVFP4', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['MMLU-Pro', 62.62, 62.58], ['MBPP+', 59.11, 55.91]].map((r, i) => { const y = 320 + i * 84; return hb(200, y, 700, 30, r[1], 0, 80, 'var(--soft2)', r[0] + ' FP8', r[1].toFixed(2)) + hb(200, y + 36, 700, 30, r[2], 0, 80, i ? SUB : NEW, 'NVFP4', r[2].toFixed(2)); }).join('');
  evid({ part: 'p2', sub: 'NVFP4: evidence', short: 'NVFP4 evidence',
    title: 'Training the same 8B on 1T tokens, MXFP4 needs\n**36% more tokens to reach NVFP4’s loss**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Same model and tokens, only the scale scheme changes' }, sv(60, 80, 1060, 490, g)),
    nar: [['e', 'Controlled comparison (§5 Fig.6): 8B hybrid at 1T tokens, relative loss error vs BF16 is ~2.5% for MXFP4 and 1.5% for NVFP4. "MXFP4 matches NVFP4 loss when trained on 36% more tokens". The recipe ablation (Fig.4, removing SR, RHT or 2D one at a time hurts convergence) is a paper figure without numbers. Headline: 12B 10T tokens, MMLU-Pro 62.62 for FP8 vs <b class="g">62.58</b>'],
      ['l', 'In the learning-rate decay phase relative loss error goes slightly above 1.5%, and on code tasks "NVFP4 falls slightly behind" (MBPP+ 59.11 vs 55.91; the paper mentions possible evaluation noise). Quantizing all linears, attention and communication paths, and MoE scaling are future work']],
    foot: foot(paper('Pretraining Large Language Models with NVFP4', 2025, '2509.25149') + ' §5 Fig.6, §4.0 Fig.4, §3 Table 2, §6. ~2.5% is the paper’s "around 2.5%". Bars start at 0.') });
}

/* ---------- PART 3 추론 양자화 ---------- */
mapSlide(MAPCFG, 'p3', 3, 'The inference branch **cuts deployed weights to low bits**\nand corrects error with calibration', 'Inference map');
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
drv({ part: 'p3', sub: 'GPTQ: derivation', short: 'GPTQ derivation', steps: 3,
  title: 'RTN collapses at 3 bits and OBQ is too slow, so GPTQ\n**quantizes rows in one column order, passing error on**',
  head: 'How to apply OBQ’s error correction to billions of parameters?',
  rows: [[tex(String.raw`\arg\min_{\hat W}\ \|\class{dl_d-row_d-col}{W}X - \class{dl_d-row_d-col}{\hat W} X\|_2^2,\qquad \class{dl_d-col_d-col}{H} = 2XX^\top`), 0, 100],
    [tex(String.raw`\text{after quantizing column } q\text{, to the remaining columns:}\ \ \class{g}{\delta = -\dfrac{w_q - \mathrm{quant}(w_q)}{[H^{-1}]_{qq}}\,(H^{-1})_{:,q}}`), 1, 120],
    [tex(String.raw`\text{OBQ: a different order per row}\ \ O(d_{\text{row}}\, d_{\text{col}}^3)`), 2, 90],
    [tex(String.raw`\text{GPTQ: } \class{g}{\text{same column order for all rows}}\ \Rightarrow\ O(\max\{d_{\text{row}}\, d_{\text{col}}^2,\ d_{\text{col}}^3\})`), 3, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'Rounding (RTN) works at 8 bits but methods "fail to preserve accuracy at higher rates". OPT-175B WikiText2 ppl: FP16 8.34, RTN 4-bit 10.54, <b class="am">3-bit 7.3e3</b>. Error-correcting OBQ is ' + tex(String.raw`O(d_{\text{row}} d_{\text{col}}^3)`) + ', taking about an hour even for ResNet-50 (25M), so it cannot handle billions of parameters'],
    ['i', 'The gain from OBQ’s smallest-error-first order is "generally small", so quantizing <b class="g">all rows in the same column order</b> means ' + tex(String.raw`H^{-1}`) + ' is updated only once per column']],
  foot: foot(paper('GPTQ: Accurate Post-Training Quantization for Generative Pre-trained Transformers', 2022, '2210.17323') + ' §1, §3 eq. (1)–(3), §4. Lazy batches of B = 128 columns, Cholesky reformulation, 1% dampening of the diagonal mean. Default grid is per-row min-max (group 128 optional). Calibration: 128 × 2048 tokens of C4.') });
{
  /* 원리 장: 같은 격자(간격 0.25)에서 RTN 대 GPTQ, 예시 한 행. 막대는 원문 Table 3의 OPT-175B 4bit WikiText2 ppl */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), cw = 130, x0 = 230;
  const hdr = [1, 2, 3, 4].map((j) => T(x0 + (j - 1) * cw + cw / 2, 22, 'w' + j, { z: 17, b: 800, c: 'mute' })).join('');
  const row = (y, lab, vals, f, lc) => lt(y + 28, lab, lc || 'ink', 17) + vals.map((v, j) => { const k = f(j); return '<rect x="' + (x0 + j * cw + 6) + '" y="' + y + '" width="' + (cw - 12) + '" height="40" rx="5" style="fill:' + k[0] + ';fill-opacity:' + k[1] + '"/>' + T(x0 + j * cw + cw / 2, y + 27, f3(v), { z: 17, b: 800, c: k[2] }); }).join('');
  const B2 = hdr + row(36, 'original', GPT.steps[0], () => ['var(--soft2)', 1, 'ink']) + row(96, 'RTN', GPT.rtn, () => [SUB, .3, 'amber'], 'amber')
    + lt(190, 'round each column, errors stay', 'ink', 20) + lt(222, 'example output error ' + f3(GPT.eR));
  const A2 = hdr + GPT.steps.map((r, k) => row(36 + k * 52, k ? 'col ' + k : 'original', r, (j) => j < k ? ['var(--ink)', .8, 'bg'] : k && Math.abs(r[j] - GPT.steps[k - 1][j]) > 1e-9 ? [NEW, .3, 'g'] : ['var(--soft2)', 1, 'ink'])).join('')
    + lt(318, 'remaining columns absorb the error', 'g', 20) + lt(350, 'example output error ' + f3(GPT.eG));
  principle({ part: 'p3', sub: 'GPTQ: error to remaining columns', short: 'GPTQ figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Passing each column’s rounding error onward\n**cuts output error to ' + Math.round(GPT.eG / GPT.eR * 100) + '% of RTN on the same grid**', metric: 'OPT-175B 4-bit ppl',
    B: { h: 'RTN: round to the grid', fig: B2, v: 10.54, t: '10.54' }, A: { h: 'GPTQ: correct the remaining columns', fig: A2, v: 8.37, t: '8.37' },
    keep: 'Same OPT-175B, same 4-bit grid and WikiText2; only the quantizer changes (FP16 is 8.34)',
    foot: foot('Example values (one weight row, 6 calibration inputs, grid step 0.25). Black cells are fixed quantized values; green cells changed by absorbing the previous column’s error. 1% mean-diagonal dampening on H. Bars: the paper’s Table 3; bars start at 0.') });
}
{
  const R = [['OPT-175B (WikiText2)', 'FP16', 'RTN', 'GPTQ'], ['4bit', '8.34', '10.54', '8.37'], ['3bit', '8.34', '7.3e3', '8.68']], R2 = [['BLOOM-176B', 'FP16', 'RTN', 'GPTQ'], ['4bit', '8.11', '8.37', '8.21'], ['3bit', '8.11', '571', '8.64']];
  evid({ part: 'p3', sub: 'GPTQ: evidence', short: 'GPTQ evidence',
    title: 'Earlier PTQ was accurate only at 8 bits; GPTQ brings\nOPT-175B **at 4 bits to ppl 8.37, near FP16’s 8.34**',
    body: table(120, 352, [330, 200, 220, 220], R, 70, 21, (i, j) => j === 3 && i > 0, .2) + table(120, 640, [330, 200, 220, 220], R2, 70, 21, (i, j) => j === 3 && i > 0, .3),
    nar: [['e', 'Controlled comparison (vs RTN on the same grid, WikiText2 ppl): OPT-175B FP16 8.34, RTN 4-bit 10.54, GPTQ 4-bit <b class="g">8.37</b>, RTN 3-bit 7.3e3, GPTQ 3-bit 8.68. BLOOM-176B 8.11 / 8.37 / 8.21 / 571 / 8.64. Quantizing OPT-175B takes 4.2 hours'],
      ['l', '"does not lead to computational reductions. In addition, our study … does not consider activation quantization." Because it relies on calibration reconstruction, AWQ picks up calibration overfitting']],
    foot: foot(paper('GPTQ', 2022, '2210.17323') + ' §1 ("prior post-training methods only remain accurate at 8 bits"), Table 3, Table 2, §6. Follow-up: arXiv:2306.00978 §1.') });
}
drv({ part: 'p3', sub: 'AWQ: derivation', short: 'AWQ derivation', steps: 2,
  title: 'GPTQ’s reconstruction overfits calibration, so AWQ\n**scales up channels with large activations by s**',
  head: 'How to protect important weight channels without reconstruction?',
  rows: [[tex(String.raw`Q(w) = \Delta\cdot\mathrm{Round}(w/\Delta),\qquad \Delta = \dfrac{\max|w|}{2^{N-1}}`), 0, 110],
    [tex(String.raw`Q(w\cdot \class{g}{s})\cdot \dfrac{x}{\class{g}{s}}\ \Rightarrow\ \text{error} \propto \underbrace{\frac{\Delta'}{\Delta}}_{\approx 1}\cdot \frac{1}{\class{g}{s}}`), 1, 140],
    [tex(String.raw`s = \class{g}{s_X^{\,\alpha}},\quad \alpha \in [0, 1]\ \text{grid 20},\quad \text{no backprop · reconstruction}`), 2, 100]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'GPTQ "may overfit the calibration set during reconstruction, distorting the learned features on out-of-distribution domains", and some models need a reorder trick. On LLaMA-7B INT3-g128, GPTQ’s <b class="am">8.81</b> is worse than RTN’s 7.01; the reorder version gets 6.53'],
    ['i', 'Important weights are set not by weight magnitude but by <b class="g">the activation magnitude the channel receives</b> ("weight channels corresponding to larger activation magnitudes are more salient"), and scaling that channel by s before quantization cuts its relative error to 1/s, protecting it without mixed precision']],
  foot: foot(paper('AWQ: Activation-aware Weight Quantization for On-Device LLM Compression and Acceleration', 2023, '2306.00978') + ' §1, §2, §3.1–§3.2 eq. (1)–(5), Table 4. ' + tex(String.raw`s_X`) + ': mean activation magnitude per channel, ' + tex(String.raw`\Delta'`) + ': group spacing after multiplying by s. W4A16 · W3, group 128, calibration Pile.') });
{
  /* 예시: INT3(정수 −4~4), group 하나에 weight 4개, 채널 3의 activation이 8배 */
  const w = [0.9, -0.55, 0.30, 0.4], x = [1, 1, 8, 1], D = Math.max.apply(null, w.map(Math.abs)) / 4, q = (v) => Math.max(-4, Math.min(4, Math.round(v / D))) * D;
  const eR = w.map((v, i) => Math.abs(q(v) - v) * x[i]), w2 = w.map((v, i) => (i === 2 ? v * 2 : v)), eS = w2.map((v, i) => Math.abs(q(v) / (i === 2 ? 2 : 1) - w[i]) * x[i]);
  const cw = 200, x0 = 280; let s = [0, 1, 2, 3].map((j) => T(x0 + j * cw + cw / 2, 22, 'channel ' + (j + 1) + (j === 2 ? ' (x = 8)' : ' (x = 1)'), { z: 17, b: 800, c: j === 2 ? 'g' : 'mute' })).join('');
  const rowv = (y, lab, vals, c, cc, fmt) => T(0, y + 30, lab, { a: 'start', z: 18, b: 800, c: cc }) + vals.map((v, j) => '<rect x="' + (x0 + j * cw + 10) + '" y="' + y + '" width="' + (cw - 20) + '" height="44" rx="5" style="fill:' + c + ';fill-opacity:' + (j === 2 ? .35 : .12) + '"/>' + T(x0 + j * cw + cw / 2, y + 29, fmt(v), { z: 19, b: 800, c: cc })).join('');
  s += rowv(44, 'weight w', w, 'var(--ink)', 'ink', f2) + rowv(110, 'RTN output error', eR, SUB, 'amber', f3) + rowv(176, 's = 2 output error', eS, NEW, 'g', f3);
  slides.push({ part: 'p3', sub: 'AWQ: scaling up one channel', short: 'AWQ figure',
    title: 'Scaling the channel with 8× activations by 2 first\n**cuts its output error from ' + f2(eR[2]) + ' to ' + f2(eS[2]) + '**', cues: [],
    foot: foot('Example values. INT3 symmetric grid ' + tex(String.raw`\Delta = 0.9/4 = 0.225`) + ', integers −4 to 4. Channel 3: RTN gives ' + tex(String.raw`0.3/0.225 = 1.33 \to 1`) + ', error ' + tex(String.raw`0.075 \cdot 8 = 0.6`) + '. With s = 2, ' + tex(String.raw`0.6/0.225 = 2.67 \to 3`) + ', ' + tex(String.raw`0.675/2 = 0.3375`) + ', error ' + tex(String.raw`0.0375 \cdot 8 = 0.3`) + '. The group max (0.9) is unchanged, so Δ is unchanged.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'What if a channel with small weights but large activations is scaled by s?' }, svk(60, 100, 1100, 240, 1.35, s)) });
}
{
  const g = T(0, 20, 'OPT-6.7B INT3-g128, WikiText2 ppl keeping 1% in FP16', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['FP16', 10.86, 'var(--soft2)'], ['RTN (all INT3)', 23.54, SUB], ['random 1%', 24.23, SUB], ['1% by weight magnitude', 22.37, SUB], ['1% by activation', 11.39, NEW]].map((r, i) => hb(300, 40 + i * 58, 640, 40, r[1], 0, 26, r[2], r[0], r[1].toFixed(2))).join('')
    + T(0, 350, 'ppl increase under calibration shift (PubMed ↔ Enron)', { a: 'start', z: 18, b: 800, c: 'mute' }) + T(0, 396, 'GPTQ +2.33 / +4.89', { a: 'start', z: 24, b: 800, c: 'amber' }) + T(360, 396, 'AWQ +0.60 / +0.50', { a: 'start', z: 24, b: 800, c: 'g' });
  evid({ part: 'p3', sub: 'AWQ: belief and counterexample', short: 'AWQ belief',
    title: 'Belief: weight magnitude sets importance\n→ Paper: **1% by activation gives 11.39, by weight 22.37**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'By what criterion is the same 1% chosen?' }, sv(60, 80, 1060, 420, g)
      + src('Belief (paper §3.1): "A widely used method to determine the importance of weights is to look at its magnitude or L2-norm". Bars start at 0', 506)),
    nar: [['e', 'Controlled comparison (Table 1, OPT-6.7B INT3-g128, FP16 10.86, RTN 23.54): keeping 1% in FP16 chosen by activation <b class="g">11.39</b>, by weight magnitude 22.37, at random 24.23. Scaling only 1% of channels by s = 2 without mixed precision gives 11.92 (Table 2). Under calibration shift GPTQ +2.33 / +4.89, AWQ +0.60 / +0.50'],
      ['l', 'W4A16 "speeds up the token generation (remedies memory-bound workload)"; the context stage is compute-bound with arithmetic intensity 165+ and out of scope (the paper frames this as scope, not a limit). Weight-only, so activations stay 16-bit']],
    foot: foot(paper('AWQ', 2023, '2306.00978') + ' §3.1 Table 1, Table 2, Fig.8, §2 · §4.1 Fig.3.') });
}
drv({ part: 'p3', sub: 'DeepSeek-V4 FP4 QAT: derivation', short: 'V4 QAT derivation', steps: 2,
  title: 'The only stated motive is deployment efficiency; V4\n**reuses FP8 training as FP4 → FP8 is lossless**',
  head: 'How to train MoE expert weights in FP4 while keeping the FP8 framework?',
  rows: [[tex(String.raw`\theta_{\text{FP32}}\ \to\ \class{g}{\text{FP4 (MXFP4},\ 1\times 32)}\ \to\ \text{FP8 }(128\times 128)\ \to\ \text{GEMM}`), 0, 100],
    [tex(String.raw`\text{E4M3 exponent} = \text{E2M1 exponent} + 2:\ \ \dfrac{\max s_{1\times 32}}{\min s_{1\times 32}} \le \text{threshold}\ \Rightarrow\ \class{g}{\text{FP4} \to \text{FP8 lossless}}`), 1, 130],
    [tex(String.raw`\text{backward: STE},\qquad \text{rollout · inference: native FP4 weights}`), 2, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', '<b class="am">No limit of a prior method is given as motivation</b>. The only motive is "To achieve inference acceleration and reducing memory traffic at deployment", and QAT is "to adapt to the precision degradation introduced by quantization" (no numbers). The motive that quantization loss is large in long decodes comes from the Kimi K2 Thinking blog (no numbers)'],
    ['i', 'E4M3 has 2 more exponent bits than E2M1, so if the ratio of sub-block scales within a 128 × 128 block is under a threshold, <b class="g">FP4 → FP8 dequantization is lossless</b>, and the whole QAT reuses the existing FP8 training framework "without any modification"']],
  foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + ' §5.2.1, §1. Applied in post-training (including teacher and reference models). Targets: MoE expert weights, CSA indexer QK path. ' + ref('Kimi blog: kimi.com/blog/kimi-k2-thinking', 'https://www.kimi.com/blog/kimi-k2-thinking.html') + ', Inference Efficiency (INT4 weight-only QAT, ~2× generation).') });
evid({ part: 'p3', sub: 'DeepSeek-V4 FP4 QAT: evidence', short: 'V4 QAT evidence',
  title: 'Deployment format entered post-training uncontrolled;\n**the only number: top-k selector 2× at 99.7% recall**',
  body: COST(120, 352, 1180, 'Changed cost (MoE expert weights)', [['bits per element', 'FP8 8', 'MXFP4 4.25'], ['current HW peak', 'FP8 × FP8', 'FP4 × FP8 = same'], ['future HW (theory)', '—', '1/3 more efficient']], .2)
    + cardS({ x: 120, y: 640, w: 1180, h: 300, d: .35 }, inner(40, 40, 1100, 20, 'index score FP32 → BF16: top-k selector <b class="g">2×</b>, recall <b class="g">99.7%</b>', 'b5')
      + inner(40, 130, 1100, 19, 'sub-block scale ratio condition: "We empirically verify that current weights satisfy this condition" (no numbers)', 'b5 m')),
  nar: [['e', '<b class="am">No controlled comparison</b>. No quality comparison among QAT, BF16 and FP8. The only number: lowering index scores to BF16 during QAT gives the top-k selector a "2× speedup … preserving a 99.7% recall rate of KV entries". Rollout uses native FP4, so sampling matches the deployment format'],
    ['l', 'The limitations section (§6) does not mention FP4. §1: "the peak FLOPs for FP4 × FP8 operations are currently the same as FP8 × FP8 on existing hardware" (a theoretical 1/3 efficiency gain on future hardware)']],
  foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + ' §5.2.1, §1, §6. ' + tex(String.raw`(32 \cdot 4 + 8)/32 = 4.25`) + '.') });

/* ---------- PART 4 RL mismatch ---------- */
mapSlide(MAPCFG, 'p4', 4, 'The RL mismatch branch aligns **rollout and trainer precision**\nor corrects the gap', 'RL map');
evid({ part: 'p4', sub: 'TIS + FlashRL: where it was stuck', short: 'TIS problem',
  title: 'Same θ, same BF16, yet sampler and learner probabilities\n**differ by up to 1.0, breaking on-policy**',
  body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'What probability do rollout and training engines give the same token?' }, svk(40, 90, 1240, 250, .88, ENG({ sp: 'BF16', lp: 'BF16', mid: ['same θ, same BF16'], midc: 'mute' }))
    + inner(40, 340, 1100, 21, 'Qwen2.5-32B DAPO: max token probability gap <b class="am">1.0</b>. Some tokens even have ' + tex(String.raw`\pi_{\text{vllm}} = 1,\ \pi_{\text{fsdp}} = 0`), 'b5')
    + inner(40, 400, 1100, 19, 'The gap remains even with lm_head in FP32 and the actual sampling probabilities returned', 'b5 m')),
  nar: [['p', 'Even with the same θ and BF16, the vLLM sampler and FSDP learner give very different token probabilities ("secretly making the RL training become off-policy"). The cause named is not a prior paper but <b class="am">the hybrid design separating training and rollout engines</b>'],
    ['i', 'Instead of removing the gap in the system, accept it and correct the update by <b class="g">multiplying by the learner/sampler probability ratio as an importance weight</b> ("we propose to adapt the model update such that it\'s aware of this mismatch")']],
  foot: foot('Yao · Liu et al., ' + ref('Your Efficient RL Framework Secretly Brings You Off-Policy RL Training', 'https://fengyao.notion.site/off-policy-rl') + ', blog 2025-08-05 (updated 2025-10-13), "The Mismatch Problem" Fig.1. FlashRL is Liu · Yao et al., ' + ref('a separate blog', 'https://fengyao.notion.site/flash-rl') + ' (2025-08-11).') });
{
  const X = (r) => 40 + r / 5 * 400, Y = (v) => 250 - v / 5 * 220;
  const fig = axes(40, 30, 400, 220, [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5']], [[0, '0'], [1, '1'], [2, '2'], [3, '3'], [4, '4']], X, Y, 'probability ratio ρ', 'weight')
    + poly([[X(0), Y(0)], [X(5), Y(5)]], 'var(--mute)', 3, true) + poly([[X(0), Y(0)], [X(2), Y(2)], [X(5), Y(2)]], NEW, 5) + T(X(4.2), Y(4.6), 'ρ (IS)', { z: 17, b: 800, c: 'mute' }) + T(X(4), Y(2) - 14, 'min(ρ, C)', { z: 17, b: 800, c: 'g' });
  drv({ part: 'p4', sub: 'TIS: derivation', short: 'TIS derivation', steps: 2,
    title: 'Sampler draws are weighted by the probability ratio,\n**truncated at C** so no single weight swings the update',
    head: 'How to get the learner’s policy gradient from sampler tokens?',
    rows: [[tex(String.raw`\nabla J = \mathbb{E}_{a\sim \pi_{\text{learner}}}\big[R\,\nabla\log\pi_{\text{learner}}(a)\big]`), 0, 100],
      [tex(String.raw`= \mathbb{E}_{a\sim \class{am}{\pi_{\text{sampler}}}}\Big[\frac{\pi_{\text{learner}}(a)}{\pi_{\text{sampler}}(a)}\, R\,\nabla\log\pi_{\text{learner}}(a)\Big]`), 1, 130],
      [tex(String.raw`\approx \mathbb{E}_{a\sim \pi_{\text{sampler}}}\Big[\class{g}{\min\big(\rho(a), C\big)}\, R\,\nabla\log\pi_{\text{learner}}(a)\Big]`), 2, 120]],
    z: 25, top: 84, fig: '<div class="abs" style="left:1130px;top:120px">' + sv(0, 0, 480, 320, fig) + '</div>', fw: 480, lw: 1000, cues: [],
    foot: foot(ref('off-policy-rl blog', 'https://fengyao.notion.site/off-policy-rl') + ' "Embrace the mismatch". C is a hyper-parameter the blog does not fix (TIS-2 · TIS-8 examples in its analysis). Figure uses C = 2 (the value in FP8-RL §2.1.3). FlashRL bundles this correction with INT8 · FP8 rollout.') });
}
{
  const g = T(0, 20, 'max token probability gap (sampler vs learner)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(320, 44, 560, 38, .4, 0, 1.1, 'var(--soft2)', '0.5B BF16 rollout', '~0.4') + hb(320, 94, 560, 38, 1.0, 0, 1.1, SUB, '0.5B INT8 rollout', '1.0') + hb(320, 144, 560, 38, 1.0, 0, 1.1, SUB, '32B DAPO BF16', '1.0')
    + T(0, 250, 'FlashRL 8-bit rollout throughput (vs BF16)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(320, 274, 560, 38, 1.2, 0, 2, 'var(--soft2)', '7B', 'under 1.2×') + hb(320, 324, 560, 38, 1.75, 0, 2, NEW, '32B', 'up to 1.75×');
  evid({ part: 'p4', sub: 'TIS + FlashRL: evidence', short: 'TIS evidence',
    title: 'INT8 rollout widens the probability gap from 0.4 to 1.0;\n**adding TIS restores BF16-rollout level**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Lower rollout precision: what happens to the gap and throughput?' }, sv(60, 84, 1060, 380, g) + src('Accuracy curves are paper figures without numbers. Bars start at 0', 486)),
    nar: [['e', 'Controlled comparison: Qwen2.5-0.5B GSM8K (4 A6000s), BF16 rollout (max gap ~0.4) vs INT8 rollout (1.0). With TIS, INT8 rollout <b class="g">recovers to BF16-rollout level</b> (paper figure, no numbers). DAPO-32B: two runs differing only in the TIS term. FlashRL rollout throughput: under 1.2× at 7B, up to 1.75× at 32B'],
      ['l', '"While the exact mechanism of TIS remains an open question"; when the gap is small TIS "cannot bring performance gain". Further analysis: max mismatch is larger for 20K responses than 4K. FP16 RL picks up TIS’s bias and cost, Jet-RL its fragility on long rollouts, and Score Centering the point that clipping at C lets drift back in']],
    foot: foot(ref('off-policy-rl blog', 'https://fengyao.notion.site/off-policy-rl') + ' "How well can TIS fix it?" Fig.2 · 3, "Rollout-Training Mismatch Analysis"; ' + ref('flash-rl blog', 'https://fengyao.notion.site/flash-rl') + ' "Rollout Speedup" (R1-Distill-Qwen 7B · 32B). Follow-ups: arXiv:2510.26788 §2.2, arXiv:2601.14243 §3.3, arXiv:2609.20807 §1 · Table 1.') });
}
drv({ part: 'p4', sub: 'FP16 RL: derivation', short: 'FP16 RL derivation', steps: 2,
  title: 'TIS is biased and costly, so FP16 RL\n**switches both engines from BF16 to FP16**',
  head: 'How to remove the cause of mismatch instead of correcting it?',
  rows: [[tex(String.raw`\text{BF16 } (1, 8, \class{am}{7}):\ \ \text{spacing } 2^{-7}\ \Rightarrow\ \pi_{\text{sampler}} \ne \pi_{\text{learner}}`), 0, 100],
    [tex(String.raw`\text{token TIS: bias},\ \ \text{seq MIS: variance},\ \ \text{one more forward: } {+}25\%`), 1, 100],
    [tex(String.raw`\text{FP16 } (1, 5, \class{g}{10}):\ \ \text{spacing } 2^{-10},\ \ \text{both engines},\ \ \text{dynamic loss scale}`), 2, 100]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'Token TIS is "insufficient to fully stabilize training due to its biased gradient" (Liu 2025a), sequence MIS converges slowly due to high variance, and both need an extra forward pass, adding "approximately 25% to the training cost". The belief cited: <b class="am">"BF16 quickly became the de-facto standard"</b>'],
    ['i', 'In RL, pretraining has already settled weight and activation ranges, so BF16’s wide exponent matters less and <b class="g">the mantissa precision it gave up is the main cause of the engine gap</b> ("the extreme range of BF16 is less critical, while the precision it sacrifices becomes a dominant drawback")']],
  foot: foot(paper('Defeating the Training-Inference Mismatch via FP16', 2025, '2510.26788') + ' §1, §2.2, §3.1–§3.4. Algorithm unchanged (vanilla PG-Seq-IS also works). +25% assumes backward = 2× forward.') });
{
  /* 원리 장: [0.70, 0.75] 구간의 BF16 대 FP16 격자(같은 x 축척). 막대는 원문의 sequence mismatch KL */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), a = .70, b = .75, X = (v) => 24 + (v - a) / (b - a) * 760;
  const grid = (n, c, w) => { let g = L(X(a), 150, X(b), 150, 'stroke:var(--mute);stroke-width:1.5'); for (let k = Math.ceil(a * n); k <= b * n; k++) g += L(X(k / n), 70, X(k / n), 146, 'stroke:' + c + ';stroke-width:' + w); return g; };
  const ax = T(X(a), 178, '0.70', { z: 16, b: 700, c: 'mute' }) + T(X(b), 178, '0.75', { z: 16, b: 700, c: 'mute' });
  const B3 = lt(40, 'BF16: 7-bit mantissa, spacing 0.0039', 'amber', 18) + grid(128, SUB, 3) + ax + lt(250, 'engines round apart by a wide margin', 'ink', 20) + lt(282, '128 values in [0.5, 1)');
  const A3 = lt(40, 'FP16: 10-bit mantissa, spacing 0.00049', 'g', 18) + grid(1024, NEW, 1.6) + ax + lt(250, 'rounding error 1/8 of BF16', 'g', 20) + lt(282, '1,024 values in [0.5, 1), dynamic loss scale');
  principle({ part: 'p4', sub: 'FP16 RL: grids on one interval', short: 'FP16 RL figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'On [0.5, 1) BF16 has 128 values and FP16 has 1,024,\nso **FP16 rounding error is 1/8 of BF16**', metric: 'sequence mismatch KL',
    B: { h: 'BF16: both sampler and learner', fig: B3, v: 7.64, t: '7.64' }, A: { h: 'FP16: both engines in FP16', fig: A3, v: .32, t: '0.32' },
    keep: 'R1-Distill-1.5B on AMC · AIME responses, offline before RL; only both engines’ format changes (§3.5 Fig. 2)',
    foot: foot('Zoomed to [0.70, 0.75]. Spacing on [0.5, 1): BF16 ' + tex(String.raw`2^{-8} = 0.0039`) + ', FP16 ' + tex(String.raw`2^{-11} = 0.00049`) + '. Bars: the paper’s sequence mismatch KL (lower is better); bars start at 0.') });
}
{
  const g = T(0, 20, 'R1-Distill-1.5B, 1,460 MATH problems: peak training accuracy (VeRL)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + [['BF16 GRPO', 73, SUB, '73%, then collapse'], ['BF16 token-TIS', 82, SUB, '82%, then collapse'], ['BF16 seq-MIS', 95, 'var(--soft2)', '95%'], ['FP16', 99, NEW, '99%']].map((r, i) => hb(260, 40 + i * 54, 640, 38, r[1], 0, 100, r[2], r[0], r[3])).join('')
    + T(0, 290, 'sequence mismatch KL (offline before RL, AMC · AIME)', { a: 'start', z: 18, b: 800, c: 'mute' }) + hb(260, 310, 640, 36, 7.64, 0, 8, SUB, 'BF16', '7.64') + hb(260, 356, 640, 36, .32, 0, 8, NEW, 'FP16', '0.32');
  evid({ part: 'p4', sub: 'FP16 RL: belief and counterexample', short: 'FP16 RL belief',
    title: 'Belief: BF16 is standard; fix mismatch with algorithms\n→ Paper: **FP16 at 99% beats BF16 + correction’s best 95%**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Same model and data, changing only precision and correction' }, sv(60, 80, 1060, 420, g)
      + src('Belief (paper §3.3, §6.1): "BF16 quickly became the de-facto standard", "this default deserves careful rethinking for RL fine-tuning". Bars start at 0', 506)),
    nar: [['e', 'Controlled comparison (R1-Distill-1.5B, 1,460 MATH problems, VeRL · Oat): BF16 GRPO collapses after peaks of 73% · 84%, BF16 token-TIS after 82% · 88%, BF16 seq-MIS does not collapse but peaks at 95% · AIME24 34%, FP16 (PG-Seq-IS) reaches <b class="g">99% · 39%</b>. Offline sequence mismatch KL before RL (AMC · AIME): BF16 7.64, FP16 0.32'],
      ['l', '"we are not claiming FP16 is a universally optimal choice. The pursuit of efficiency may lead developer to even lower precisions like FP8. Furthermore, using FP16 for extremely large models might present engineering challenges related to its limited range". Score Centering notes FP16 "does not eliminate it entirely"']],
    foot: foot(paper('Defeating the Training-Inference Mismatch via FP16', 2025, '2510.26788') + ' §3.5 Fig.2, §4.1 Fig.3, §6.1. First number VeRL, second Oat. Follow-up: arXiv:2609.20807 §2.1.') });
}
evid({ part: 'p4', sub: 'FP8-RL: where it was stuck and method', short: 'FP8-RL problem',
  title: 'Rollout is ~80% of RL time; to cut it with FP8, FP8-RL\n**requantizes weights every step and corrects with TIS**',
  body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'How to use FP8 rollout in RL, where weights change every step?' }, svk(40, 90, 1240, 250, .88, ENG({ sp: 'FP8 W8A8 + KV FP8', lp: 'BF16', hs: 1, hw: 1, wl: 'BF16 → FP8 requantized each step', mid: ['token TIS, C = 2'], midc: 'g' }))
    + inner(40, 340, 1100, 20, 'E4M3 blockwise 128 × 128 W8A8: static weights, dynamic activations. lm_head · embedding · norm excluded', 'b5')),
  nar: [['p', 'Rollout takes ~80% of RL iteration time (citing Seer), so FP8 is attractive, but in RL weights change every step, so "the rollout engine must repeatedly ingest the newest weights and re-apply quantization at step granularity", and low-precision rollout invites <b class="am">collapse from mismatch</b> (citing the FlashRL · TIS blogs and others)'],
    ['i', 'Instead of static inference FP8, <b class="g">requantize and recalibrate KV scales every step</b> and correct the remaining gap with token-level TIS, and training follows the BF16 curve']],
  foot: foot(paper('FP8-RL: A Practical and Stable Low-Precision Stack for LLM Reinforcement Learning', 2026, '2601.18150') + ' Abstract, §1, §2.1.1–§2.1.3 eq. (1)–(3). Blockwise format adopted from DeepSeek-V3, TIS from the ' + ref('off-policy-rl blog', 'https://fengyao.notion.site/off-policy-rl') + '.') });
{
  const g = T(0, 20, 'Qwen3-8B rollout throughput gain (vs BF16)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(260, 44, 600, 36, 20, 0, 50, 'var(--soft2)', 'linear W8A8', '~20%') + hb(260, 90, 600, 36, 38, 0, 50, 'var(--soft2)', 'KV cache FP8', '38%') + hb(260, 136, 600, 36, 44, 0, 50, NEW, 'both', '44%')
    + T(0, 240, 'Qwen3-30B-A3B MoE (4 × 8 H100)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + T(0, 290, 'BF16 training + FP8 rollout', { a: 'start', z: 20, b: 800, c: 'amber' }) + T(400, 290, 'KL > 5 at ~700 steps, collapse', { a: 'start', z: 20, b: 800, c: 'amber' })
    + T(0, 340, 'FP8 training + FP8 rollout', { a: 'start', z: 20, b: 800, c: 'g' }) + T(400, 340, 'same level as BF16 (AIME24 ~0.55–0.6)', { a: 'start', z: 20, b: 800, c: 'g' });
  evid({ part: 'p4', sub: 'FP8-RL: evidence', short: 'FP8-RL evidence',
    title: 'Rollout gets 44% faster, but MoE FP8 rollout\n**collapses past KL 5 at about 700 steps**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'The gain of FP8 rollout and its risk for MoE' }, sv(60, 84, 1060, 380, g) + src('Dense 8B TIS on/off curves are paper figures without numbers. Bars start at 0', 486)),
    nar: [['e', 'Controlled comparison (Qwen3-8B-Base, DAPO, up to 20K, 8 H100s): FP8 + TIS follows BF16 and drops without TIS (paper figure, no numbers). Rollout speedup: linear W8A8 ~20%, KV FP8 38%, combined <b class="g">44%</b>. On MoE 30B-A3B, BF16 training + FP8 rollout <b class="am">collapses</b> as mismatch KL passes 5 at ~700 steps; end-to-end with FP8 training too stays at BF16 level'],
      ['l', '"for MoE models, TIS alone may be insufficient to control mismatch under mixed precision"; end-to-end FP8 also "does not fully eliminate mismatch", "we did not observe significant training-side speedup from enabling FP8 training on the 30B MoE model"']],
    foot: foot(paper('FP8-RL', 2026, '2601.18150') + ' §2.2.2–§2.2.4, §2.3.2 Fig.9, §2.4.2 Fig.10. AIME24 values are approximations read from figure ticks.') });
}
drv({ part: 'p4', sub: 'Jet-RL: derivation', short: 'Jet-RL derivation', steps: 3,
  title: 'BF16 training + FP8 rollout breaks on long rollouts, so\nJet-RL **runs training forward on the same FP8 graph**',
  head: 'What if the two engines use different quantization graphs?',
  rows: [[tex(String.raw`\pi_{\text{learner}} = f_{\text{BF16}}(\theta),\qquad \pi_{\text{sampler}} = \class{am}{f_{\text{FP8}}}(\theta)`), 0, 90],
    [tex(String.raw`\Rightarrow\ \nabla J\ \text{ is off-policy}\quad(\text{the graphs differ})`), 1, 90],
    [tex(String.raw`\text{Jet-RL}:\ \ \class{g}{G_{\text{infer}} \subset G^{\text{fwd}}_{\text{train}}}\quad(\text{same precision · same grouping})`), 2, 100],
    [tex(String.raw`W: 128\times 128,\ \ A,\ G: 1\times 128\ \text{E4M3},\ \ \text{only difference: BF16 master weights}`), 3, 100]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'BF16 training + FP8 rollout, as used by VeRL, SLIME, NeMo-RL and OpenRLHF, "suffers from severe training instability and catastrophic accuracy collapse under long-rollout generation and challenging tasks". Close to BF16 at 4K, it diverges from 8K and at 16K <b class="am">"collapses after only 20 steps of training"</b>. Mismatch size is not measured; only accuracy curves are shown'],
    ['i', 'The failure stems from training forward and rollout using different quantization graphs, making the policy gradient off-policy, so <b class="g">making the rollout graph a subgraph of the training forward graph</b> restores on-policy']],
  foot: foot(paper('Jet-RL: Enabling On-Policy FP8 Reinforcement Learning with Unified Training and Rollout Precision Flow', 2026, '2601.14243') + ' Abstract, §1, §3.2–§3.3, §4.1–§4.2. FProp · DGrad · WGrad all FP8. Block format adopted from DeepSeek-V3.') });
slides.push({ part: 'p4', sub: 'Jet-RL: precision flow of the two engines', short: 'Jet-RL figure',
  title: 'When training forward uses rollout’s FP8 blocks,\n**both engines share one quantization graph**', cues: [],
  foot: foot('Structure of arXiv:2601.14243 §4.2 Fig.5 · 6. FP8-RL (arXiv:2601.18150 §2.4.2) came out the same month; neither cites the other.'),
  body: cardS({ x: 120, y: 352, w: 1680, h: 284, d: .2, head: 'BF16 training + FP8 rollout (existing)' }, svk(30, 76, 1240, 250, .8, ENG({ sp: 'FP8 (128 × 128 · 1 × 128)', lp: 'BF16 forward', mid: ['graphs differ'], am: 'p' })))
    + cardS({ x: 120, y: 656, w: 1680, h: 284, d: .35, cls: 'gl', head: 'Jet-RL' }, svk(30, 76, 1240, 250, .8, ENG({ sp: 'FP8 (128 × 128 · 1 × 128)', lp: 'FP8 forward + BF16 master', hs: 1, hl: 1, mid: ['same graph'], midc: 'g' }))
      + inner(1070, 90, 570, 20, 'Same conclusion: FP8-RL also reports BF16 training + FP8 rollout collapsing on MoE 30B, with end-to-end FP8 training at BF16 level', 'b5')) });
{
  const R = [['Setup (avg of 4 benches)', 'BF16', 'BF16 train + FP8 rollout', 'Jet-RL'], ['8K · Llama3.1-8B', '23.2', '13.0', '25.2'], ['8K · Qwen3-8B-Base', '63.8', '60.9', '62.7'], ['16K · Qwen3-8B-Base', '64.0', 'no convergence', '61.3'], ['16K · DeepMATH', '54.6', '44.3', '53.7']];
  evid({ part: 'p4', sub: 'Jet-RL: belief and counterexample', short: 'Jet-RL belief',
    title: 'Belief: an FP8 rollout cast plus TIS is enough\n→ Paper: **at 16K rollouts it collapses in 20 steps**',
    body: table(120, 352, [340, 160, 330, 170], R, 66, 20, (i, j) => j === 3 && i > 0, .2)
      + cardS({ x: 120, y: 738, w: 1080, h: 202, d: .3 }, inner(40, 36, 1000, 19, 'Belief (paper §3.2 · §3.3): this approach is "widely adopted" in VeRL, SLIME, NeMo-RL and OpenRLHF, and the conclusion that TIS suffices is "in fact very fragile"', 'b5 m')
        ),
    nar: [['e', 'Controlled comparison (BF16 / BF16 training + FP8 rollout / Jet-RL, avg of 4 benches): 8K Llama3.1-8B 23.2 / 13.0 / 25.2, 16K Qwen3-8B-Base 64.0 / <b class="am">no convergence</b> / <b class="g">61.3</b>, 16K DeepMATH 54.6 / 44.3 / 53.7. No comparison with TIS in the baseline'],
      ['l', '"A full scaling study on 14–32B models is left to future work given resource constraints." The table’s −2.7 · −3.0 vs BF16 conflicts with the conclusion’s "usually less than 1%". The same experiment’s model is named differently in the figure (Qwen3-8B-Base) and text (Qwen2.5-7B)']],
    foot: foot(paper('Jet-RL', 2026, '2601.14243') + ' Table 2–4, §5.3, Fig.3 caption vs §3.3.') });
}
drv({ part: 'p4', sub: 'Score Centering: derivation', short: 'SC derivation', steps: 2,
  title: 'Clipping in IS correction lets drift back in, so\nScore Centering **subtracts the sampler’s expected score**',
  head: 'Sampling from q but differentiating p: what mixes into the gradient?',
  rows: [[tex(String.raw`\mathbb{E}_q[R\, s_{y_t}] = \underbrace{\mathbb{E}_q[R]\,\bar s}_{\class{am}{\text{drift}}} + \underbrace{\mathrm{Cov}_q(R, s_{y_t})}_{\text{signal}},\quad \bar s = \sum_v q_v \nabla\log p_v`), 0, 150],
    [tex(String.raw`\tilde s = s_{y_t} - \class{g}{\bar s}\ \ \Rightarrow\ \ \mathbb{E}_q[R\,\tilde s] = \mathrm{Cov}_q(R, s_{y_t})`), 1, 100],
    [tex(String.raw`L = -R\Big[\log p_{y_t} - \sum_{v\in H} \mathrm{sg}\big[q_v - \rho\, p_v\big]\log p_v\Big],\ \ H = \text{sampler top-}k`), 2, 120]],
  z: 23, top: 84, cues: [],
  nar: [['p', 'In practice "almost all practical implementations clip or mask large importance ratios in some way (Table 1), <b class="am">reintroducing drift</b>" (TIS, MIS · IcePop, CISPO, PPO, DAPO, GSPO, etc.). FP16 "greatly reduces the mismatch … but does not eliminate it entirely", and the paper also cites the advice to use the same quantization on both sides, as in Jet-RL'],
    ['i', 'The policy gradient splits into a reward signal and a drift that pulls the trainer toward the sampler regardless of reward ("Drift is an artifact of TIM that acts as distillation toward the sampler"), and since the sampler resyncs from the trainer, drift accumulates through feedback. <b class="g">Subtracting the sampler’s expected score</b> makes drift zero at every prefix']],
  foot: foot(paper('Score Centering Stabilizes Off-Policy RL', 2026, '2609.20807') + ' §1, §2.1, §4 eq. (3)–(5), §4.1 eq. (6) · (7). q: sampler, p: trainer, ' + tex(String.raw`s_{y_t} = \nabla\log p_{y_t}`) + ', sg: stop-gradient, k = 128. Extra wall-clock within 1%. TIM: training-inference mismatch.') });
{
  /* 사고실험(원문 §4): 상수 보상 R = 1, vocab 3개. logit score ∇_z log p_y = e_y − p */
  const p = [.5, .3, .2], q = [.6, .25, .15], dr = q.map((v, i) => v - p[i]), X0 = 300, cw = 260;
  let s = ['A', 'B', 'C'].map((t, j) => T(X0 + j * cw + cw / 2, 24, 'token ' + t, { z: 18, b: 800, c: 'mute' })).join('');
  const row = (y, lab, vals, c, cc, fmt) => T(0, y + 30, lab, { a: 'start', z: 18, b: 800, c: cc }) + vals.map((v, j) => '<rect x="' + (X0 + j * cw + 14) + '" y="' + y + '" width="' + (cw - 28) + '" height="44" rx="5" style="fill:' + c + ';fill-opacity:.25"/>' + T(X0 + j * cw + cw / 2, y + 29, fmt(v), { z: 19, b: 800, c: cc })).join('');
  const sg = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  s += row(44, 'trainer p', p, 'var(--ink)', 'ink', f2) + row(104, 'sampler q', q, 'var(--ink)', 'ink', f2) + row(184, 'expected update, plain PG', dr, SUB, 'amber', sg) + row(244, 'after centering', [0, 0, 0], NEW, 'g', () => '0');
  slides.push({ part: 'p4', sub: 'Score Centering: constant-reward thought experiment', short: 'SC figure',
    title: 'Even with constant reward, plain PG pulls p toward q;\n**score centering makes that update zero**', cues: [],
    foot: foot('The thought experiment (paper §4) with example values. For logits ' + tex(String.raw`\nabla_z \log p_y = e_y - p`) + ', so ' + tex(String.raw`\mathbb{E}_q[R\, s_y] = q - p`) + ' (R = 1): distillation moving p toward q. Subtracting ' + tex(String.raw`\bar s = q - p`) + ' gives an expected update of 0.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'If every response has reward 1, where do the logits move?' }, svk(80, 96, 1080, 310, 1.35, s)) });
}
{
  const g = T(0, 20, 'Qwen3-30B-A3B-Base, training accuracy at 800 steps (sampler quantized only)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + T(0, 62, 'INT8 W/A + INT4 KV', { a: 'start', z: 18, b: 800 }) + hb(260, 80, 640, 36, 30, 0, 60, NEW, 'SC', '30%') + hb(260, 124, 640, 36, 12, 0, 60, 'var(--soft2)', 'TIS', '12%') + hb(260, 168, 640, 36, 5, 0, 60, SUB, 'others', 'under 5%')
    + T(0, 250, 'FP8 W/A + FP4 KV', { a: 'start', z: 18, b: 800 }) + hb(260, 268, 640, 36, 52, 0, 60, NEW, 'SC', '52%') + hb(260, 312, 640, 36, 51, 0, 60, 'var(--soft2)', 'TIS', '51%')
    + T(260, 380, 'PG without correction collapses within 200 steps', { a: 'start', z: 18, b: 800, c: 'amber' });
  evid({ part: 'p4', sub: 'Score Centering: evidence', short: 'SC evidence',
    title: 'Under severe mismatch (INT8 sampler, INT4 KV),\n**SC reaches 30%, TIS 12%, others under 5%**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Shared objective, changing only the correction' }, sv(60, 84, 1060, 400, g) + src('"others": naive IS · MIS · PPO · DAPO · GSPO · TOPR · DPPO · PG. Bars start at 0', 496)),
    nar: [['e', 'Controlled comparison (shared objective, only the correction changes; Qwen3-30B-A3B-Base, INTELLECT-2 math, 16 prompts × 8, up to 1024 tokens, 800 steps, trainer bf16): with INT8 W/A + INT4 KV, SC <b class="g">30%</b>, TIS 12%, others under 5% (seeds: SC 4, TIS 3). With FP8 W/A + FP4 KV, SC 52%, TIS 51%'],
      ['l', '"the remaining update measures the covariance between reward and score under the sampler rather than the trainer … This mismatch matters under severe staleness". The headline uses "deliberately severe mismatch on short sequences" as a proxy for long training. Follow-up citations unverified (released 2026-09)']],
    foot: foot(paper('Score Centering Stabilizes Off-Policy RL', 2026, '2609.20807') + ' Fig.1, §5.4, §6, App. B.') });
}

/* ---------- PART 5 정리 ---------- */
{
  const R = [['Method', 'Scale unit', 'Element · scale format', 'What changed', 'Same branch (selected)'],
    ['Mixed Precision', 'global loss scale', 'FP16 · FP32 master', 'loss × S', 'FP8-LM'],
    ['BF16 study', 'not needed', 'BF16', '8-bit exponent', 'Smooth-SwiGLU'],
    ['FP8 Formats', 'tensor', 'E4M3 · E5M2', 'split into two formats', 'COAT'],
    ['TE delayed', 'tensor', 'FP32 scale', 'amax history', ''],
    ['DeepSeek-V3', '1×128 · 128×128', 'E4M3 · FP32 scale', 'block scale · acc. promotion', ''],
    ['OCP MX', '32 elements', 'FP4–8 · E8M0', 'shared block exponent', 'Quartet'],
    ['MXFP8 recipe', '32 elements', 'E4M3 · E8M0', 'scale round-up · G in E4M3', 'Quartet II'],
    ['NVFP4', '16 elem. + tensor', 'E2M1 · E4M3 + FP32', '2-level scale · RHT · 2D · SR', ''],
    ['GPTQ', 'row · group', 'INT3 · 4 weight', 'column-order error fix', 'LLM.int8() · SmoothQuant'],
    ['AWQ', 'group 128', 'INT3 · 4 weight', 'activation-aware ×s', 'QuaRot · SpinQuant · KIVI · QLoRA'],
    ['DeepSeek-V4 QAT', '1×32 → 128×128', 'MXFP4 → FP8', 'QAT in deployment format', '']];
  slides.push({ part: 'p5', sub: 'Summary ① training formats · inference quantization', title: 'Scale units shrank from one global scale to 16 elements,\nand **inference moved from PTQ to deployment-format QAT**', short: 'Summary ①', cues: [],
    body: table(120, 346, [260, 260, 320, 400, 400], R, 47, 18, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Method', 'sampler / learner', 'What changed', 'Evidence headline', 'Same branch (selected)'],
    ['TIS + FlashRL', 'BF16 · INT8 · FP8 / BF16', 'ratio correction min(ρ, C)', 'INT8 + TIS → BF16 level', 'QeRL'],
    ['FP16 RL', 'FP16 / FP16', 'format swap in both engines', '99% vs 95%, KL 0.32 vs 7.64', 'QaRL'],
    ['FP8-RL', 'FP8 / BF16', 'per-step requantization + TIS', 'rollout +44%, MoE collapse at 700', 'QUADS'],
    ['Jet-RL', 'FP8 / FP8 forward', 'unified quantization graph', '16K 61.3 vs no convergence', 'Full-Pipeline FP8 RL'],
    ['Score Centering', 'unchanged', 'subtract sampler expected score', 'INT8 · INT4 KV: 30% vs 12%', '']];
  slides.push({ part: 'p5', sub: 'Summary ② RL mismatch', title: 'RL went from ratio correction to format swaps and\none graph, **then to cancelling drift by addition**', short: 'Summary ②', cues: [],
    body: table(120, 352, [250, 320, 360, 420, 290], R, 76, 19, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R = [['Format', 'Element bits', 'Scale overhead bits', 'byte / param', '671B weights'],
    ['BF16', '16', '0', '2', '1,342 GB'],
    ['FP8 tensor scale', '8', '≈ 0', '1', '671 GB'],
    ['FP8 128×128 (V3 weight)', '8', '32 / 16384 ≈ 0.002', '≈ 1', '≈ 671 GB'],
    ['MXFP8', '8', '8 / 32 = 0.25', '1.03', '692 GB'],
    ['MXFP4', '4', '8 / 32 = 0.25', '0.53', '356 GB'],
    ['NVFP4', '4', '8 / 16 = 0.5', '0.56', '377 GB']];
  slides.push({ part: 'p5', sub: 'Cost grid', title: 'Smaller blocks raise scale overhead, but\n**FP4 with overhead is still 27–28% of BF16**', short: 'Cost grid', cues: [],
    foot: foot('byte / param = (element bits + scale overhead bits) / 8. 671B × byte / param. One FP32 scale per tensor (including NVFP4) is ignored. 27–28% = 4.25 / 16 · 4.5 / 16. V3 activation 1 × 128 tiles add FP32 scale 32 / 128 = 0.25 bit.'),
    body: table(120, 352, [440, 200, 380, 260, 300], R, 76, 20, (i, j) => i >= 5 && j === 4, .2) });
}
{
  const R = [['Model · system', 'Training', 'Deployment · rollout'],
    ['DeepSeek-V3 / V4', 'FP8 block training (V3), MXFP4 expert QAT (V4 post-training)', 'native FP4 experts for rollout · inference'],
    ['Nemotron 3 Super · Ultra', 'NVFP4 pretraining (Super 25T, Ultra 20T tokens)', 'NVFP4 · FP8 · BF16 checkpoints'],
    ['gpt-oss', 'MoE weights post-trained in MXFP4 4.25-bit', '120B on one 80GB GPU'],
    ['Kimi K3', 'MXFP4 expert · MXFP8 activation QAT from SFT to RL', 'deployment format as is'],
    ['Thinking Machines', 'expert forward NVFP4 · backward MXFP8', 'same setup from pretraining to RL rollout'],
    ['verl', 'BF16 training + rollout correction (TIS · MIS)', 'blockwise FP8 rollout (FP8-RL)']];
  slides.push({ part: 'p5', sub: 'Adoption in 2026', title: 'In 2026 the frontier defaults to FP8 block training\nand **trains and deploys MoE experts in FP4**', short: 'Adoption 2026', cues: [],
    foot: foot('Sources: arXiv:2412.19437 · arXiv:2606.19348, Nemotron 3 Super (arXiv:2604.12374) · Ultra (arXiv:2606.15007) technical reports, gpt-oss model card (arXiv:2508.10925), ' + ref('Kimi K3 technical report', 'https://github.com/MoonshotAI/Kimi-K3/blob/main/k3_tech_report.pdf') + ', ' + ref('Thinking Machines "End-to-End 4-Bit Training"', 'https://thinkingmachines.ai/blog/end-to-end-4-bit-training/') + ' (2026-11-13), arXiv:2601.18150.'),
    body: table(120, 352, [380, 720, 540], R, 76, 20, (i, j) => j === 1 && i > 0, .2) });
}
{
  const C = [['Training formats', 'NVFP4 still keeps 16% of linears in BF16 and trails FP8 on code tasks', 'MX needs copies along two axes, and the MXFP8 results are emulated'],
    ['Inference quantization', 'GPTQ and AWQ shrink only weights, so compute is unchanged and only decode benefits', 'DeepSeek-V4 QAT has no controlled comparison'],
    ['RL mismatch', 'FP16, FP8 end-to-end and Score Centering all reduce mismatch but do not remove it', 'Jet-RL and SC still need validation on large models and long training']];
  slides.push({ part: 'p5', sub: 'Limits and the next lineage', title: 'All three branches narrowed the gap without closing it;\n**low-precision optimizer state is the Optimizer lineage**', short: 'Limits', cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 420, d: .2 + i * .12, cls: i === 2 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 22, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:236px;border-top:1.5px solid var(--line)"></div>' + inner(34, 258, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, head: 'Next' }, inner(40, 76, 1600, 23, 'The <b class="g">13 Optimizer</b> deck covers low-precision master weights as well', 'b5')) });
}

slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [], body: el({ cls: 'end-t' }, 'End') });
window.DECK = { parts: PARTS, slides };
