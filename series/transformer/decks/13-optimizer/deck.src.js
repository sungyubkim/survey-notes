/* Optimizer deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 표기: weight W ∈ ℝ^{m×n}, gradient G, momentum M, update ΔW = −η · P(M). P는 원소별 정규화 · Kronecker 전처리 · 직교화 중 하나.
 * 모든 방법 장은 같은 "update 행렬 그림"(4×3 예시 행렬 M0)과 "특이값 막대"(P가 특이값을 어떻게 바꾸나)를, 상태는 같은 "칸 그림"을 쓴다.
 * 방법 그림의 초록(g)은 바로 앞 방법에 없던 칸이고, 호박색(am)은 막힌 지점(발산 · 메모리 · 폭발)이다.
 * 계보도의 갈래 색: 원소별 적응 검정, 행렬 전처리 호박색, 직교화 초록, 학습률 스케일링 · 재평가 파랑. */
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
 * 이때 식 글자는 zr배(줄 높이는 그대로), 오른쪽 미니 그림(폭 fw, 기본 470)은 fk배로 줄여 식 오른쪽에 붙인다.
 * x: 식 왼쪽 위치(기본 44). 맨 왼쪽 기호의 크기 라벨이 카드 왼쪽 밖으로 밀리면 키운다 */
const drv = (o) => { const nar = !!o.nar, fk = o.fk || .72, fw = o.fw || 470, zr = nar ? (o.zr || (o.fig ? .8 : 1)) : 1, lw = nar ? (o.nlw || (o.fig ? 770 : 1100)) : (o.lw || 1060);
  let y = o.top || 88;
  const body = o.rows.map((r, i) => { const h = r[2] || 120, nx = o.rows.map((q) => q[1]).filter((b) => b > r[1]), s = Hs(r[1], inner(o.x || 44, y, lw, (o.z || 30) * zr, KT(r[0]), 'b5 nw'))
    + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, lw + (nar ? 16 : 40), h - 4)) : ''); y += h; return s; }).join('');
  let fig = o.fig || '';
  if (nar && fig) fig = fig.replace(/^<div class="abs" style="left:\d+px;top:\d+px(;width:\d+px)?">/, (m, w) => '<div class="abs" style="left:' + (1180 - fw * fk - 24).toFixed(0) + 'px;top:' + (84 + 490 * (1 - fk) / 2).toFixed(0) + 'px' + (w || '') + ';transform:scale(' + fk + ');transform-origin:0 0">');
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps, cues: o.cues, foot: o.foot,
    body: cardS({ x: 120, y: 352, w: nar ? 1180 : (o.w || 1680), h: 588, d: .2, cls: 'gl', head: o.head }, body + fig) + (nar ? NC(1325, 352, 475, 588, o.nar, null, o.nz) : '') + (o.extra || '') }); };
/* 논문 서사 부품(Residual / Norm deck과 같음): 첫 장에 막힌 지점(p)·핵심 통찰(i), 마지막 장에 근거(e)·남은 한계(l)를 화면 본문으로 둔다.
 * 글 높이는 글자 폭 근사(textW)로 줄 수를 어림해 위에서부터 쌓는다. NC는 카드 높이에 맞는 가장 큰 글자(22 → 17px)를 고른다 */
const NAR = { p: '막힌 지점', i: '핵심 통찰', e: '근거', l: '남은 한계' };
const hr = (t) => '<div class="abs" style="left:30px;right:30px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
const nH = (h, w, z) => { z = z || 19; return 30 + Math.max(1, Math.ceil(textW(h.replace(/<[^>]+>/g, ''), z) * 1.18 / w)) * z * 1.45; };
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

/* 행렬 크기 라벨 색: 같은 크기 기호는 같은 색(tools/deck-common.js 참고) */
const DIMC = { '1': '#8a8a8e', 'm': '#0a84ff', 'n': '#ff9f0a', 'A': '#30d158', 'B': '#bf5af2', 'd': '#ff375f', 'm.n': '#40c8e0',
  '4': '#0a84ff', '3': '#ff9f0a', 'H': '#ac8e68', '1024': '#ac8e68', '4H': '#ff375f', '4096': '#ff375f', '512': '#bf5af2', '128': '#40c8e0' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '원소별 적응' },
  { id: 'p3', tag: 'PART 3', name: '행렬 전처리' },
  { id: 'p4', tag: 'PART 4', name: '직교화' },
  { id: 'p5', tag: 'PART 5', name: '학습률 스케일링' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];

/* 작은 비용 카드: rows [항목, 이전, 이 방법], 바뀐 칸은 초록 */
const COST = (x, y, w, head, rows, d) => cardS({ x, y, w, h: 96 + rows.length * 46, d: d == null ? .5 : d, head }, rows.map((r, i) => inner(28, 86 + i * 46, w * .42, 18, r[0], 'b7 m') + inner(28 + w * .42, 86 + i * 46, w * .25, 19, r[1], 'b5') + inner(28 + w * .68, 86 + i * 46, w * .3, 19, r[2], 'b5 g')).join(''));

/* ---------- 이 deck의 부품 ---------- */
/* 작은 행렬 연산: 전치, 곱, 대칭 행렬 Jacobi 고유분해, 특이값, 특이값 함수 f를 적용한 행렬 U f(Σ) Vᵀ */
const tr_ = (A) => A[0].map((_, j) => A.map((r) => r[j]));
const mm = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((a, v, k) => a + v * B[k][j], 0)));
const jac = (S) => { const n = S.length, A = S.map((r) => r.slice()), V = A.map((_, i) => A.map((_, j) => (i === j ? 1 : 0)));
  for (let it = 0; it < 60; it++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(A[p][q]) < 1e-14) continue;
    const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
    for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - s * b; A[k][q] = s * a + c * b; }
    for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - s * b; A[q][k] = s * a + c * b; }
    for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; } }
  const ix = [...Array(n).keys()].sort((a, b) => A[b][b] - A[a][a]); return { vals: ix.map((i) => A[i][i]), vecs: V.map((r) => ix.map((i) => r[i])) }; };
const svs = (M) => jac(mm(tr_(M), M)).vals.map((v) => Math.sqrt(Math.max(0, v)));
const sfun = (M, f) => { const e = jac(mm(tr_(M), M)), s = e.vals.map((v) => Math.sqrt(Math.max(0, v))), D = s.map((x, i) => s.map((_, j) => (i === j ? f(x) : 0))); return mm(mm(M, mm(e.vecs, D)), tr_(e.vecs)); };
const fro = (M) => Math.sqrt(M.flat().reduce((a, v) => a + v * v, 0));
const fx = (v, d) => (v < -1e-9 ? '−' : '') + Math.abs(v).toFixed(d == null ? 1 : d);
/* 예시 momentum 행렬 M0 (4×3): 첫 두 열이 비슷해 특이값 하나가 지배한다(거의 low-rank) */
const M0 = [[2.0, 1.6, 0.3], [1.8, 1.5, 0.2], [-0.4, -0.1, 0.5], [0.1, 0.3, -0.2]];
const S0 = svs(M0), F0 = fro(M0);
const SIGN0 = M0.map((r) => r.map((v) => Math.sign(v)));
const ORTH0 = sfun(M0, (x) => 1 / x), KRON0 = sfun(M0, (x) => 1 / Math.sqrt(x * x + 0.01));
/* Newton-Schulz 5차 다항식은 특이값마다 따로 작용한다: φ(x) = ax + bx³ + cx⁵ */
const NSK = [3.4445, -4.7750, 2.0315], NSB = [2, -1.5, 0.5];
const phi = (x, k) => k[0] * x + k[1] * Math.pow(x, 3) + k[2] * Math.pow(x, 5);
const nsRun = (s0, ks) => { const out = [s0]; ks.forEach((k) => out.push(out[out.length - 1].map((x) => phi(x, k)))); return out; };

/* update 행렬 그림: 칸 농도 = |값| / max, 칸 안에 값. o.hl(i,j)가 참이면 초록 */
const MXF = (x0, y0, A, o) => { o = o || {}; const cw = o.cw || 58, ch = o.ch || 40, mx = o.max || Math.max.apply(null, A.flat().map(Math.abs)); let s = o.lab ? ML(x0, y0 - 12, [].concat(o.lab), { a: 'start', z: o.lz || 16, b: 800, c: o.lc || 'mute' }) : '';
  A.forEach((r, i) => r.forEach((v, j) => { const op = .08 + .72 * Math.min(1, Math.abs(v) / mx), c = o.hl && o.hl(i, j) ? NEW : (o.c || 'var(--ink)');
    s += '<rect x="' + (x0 + j * cw) + '" y="' + (y0 + i * ch) + '" width="' + (cw - 3) + '" height="' + (ch - 3) + '" rx="4" style="fill:' + c + ';fill-opacity:' + op.toFixed(2) + '"/>'
      + T(x0 + j * cw + cw / 2 - 1.5, y0 + i * ch + ch / 2 + 5, fx(v, o.dp), { z: o.z || 15, b: 700, c: op > .55 ? 'bg' : 'ink' }); }));
  return s; };
/* 특이값 막대: s는 특이값 목록, o.max는 막대 높이 o.h에 대응하는 값, o.one이면 1 위치 점선 */
const SVB = (x0, y0, s, o) => { o = o || {}; const bw = o.bw || 34, gp = o.gp || 14, h = o.h || 120, mx = o.max || Math.max.apply(null, s), Y = (v) => y0 + h - Math.min(v, mx * 1.08) / mx * h;
  let r = o.lab ? T(x0, y0 - 14, o.lab, { a: 'start', z: o.lz || 16, b: 800, c: o.lc || 'mute' }) : '';
  if (o.one) r += L(x0 - 6, Y(1), x0 + s.length * (bw + gp), Y(1), 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:5 4') + T(x0 + s.length * (bw + gp) + 2, Y(1) + 5, '1', { a: 'start', z: 14, b: 700, c: 'mute' });
  s.forEach((v, i) => { const x = x0 + i * (bw + gp), c = typeof o.c === 'function' ? o.c(i) : (o.c || 'var(--ink)');
    r += '<rect x="' + x + '" y="' + Y(v).toFixed(1) + '" width="' + bw + '" height="' + Math.max(1.5, y0 + h - Y(v)).toFixed(1) + '" rx="3" style="fill:' + c + ';fill-opacity:.85"/>'
      + (o.nov ? '' : T(x + bw / 2, o.one ? y0 + h + 18 : Y(v) - 7, v.toFixed(o.dp == null ? 2 : o.dp), { z: o.vz || 14, b: 700, c: o.vc || 'ink' })); });
  return r + L(x0 - 6, y0 + h, x0 + s.length * (bw + gp) - gp + 6, y0 + h, 'stroke:var(--mute);stroke-width:1.5'); };
/* 상태 칸 그림 한 줄: 이름, 칸 묶음 [개수, 라벨, 색], 오른쪽 합계 */
const STC = (y, name, groups, total, hi) => { let s = T(0, y + 22, name, { a: 'start', z: 19, b: 800, c: hi || 'ink' }), x = 190;
  groups.forEach((g) => { for (let k = 0; k < g[0]; k++) s += '<rect x="' + (x + k * 17) + '" y="' + (y + 4) + '" width="14" height="24" rx="2" style="fill:' + g[2] + ';fill-opacity:.7"/>';
    const cx = x + g[0] * 17 / 2 - 2;
    s += g[3] ? T(cx - 4, y + 48, g[1], { a: 'end', z: 13, b: 700, c: 'mute' }) + dimsvg(cx + 2, y + 49, g[3], 16, 'start') : T(cx, y + 48, g[1], { z: 13, b: 700, c: 'mute' }); x += g[0] * 17 + 16; });
  return s + ML(940, y + 22, [].concat(total), { a: 'end', z: 19, b: 800, c: hi || 'ink' }); };

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * weight 행렬 W 하나의 한 step 갱신: gradient → momentum → 전처리(방법마다 하나, 점선) → update 크기 → weight decay → W 갱신. 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  grad: [20, 230, 140, 40, 'gradient G'], mom: [190, 230, 150, 40, 'momentum M', [2]],
  vel: [380, 170, 190, 40, 'v (원소별)', [2], 1], kron: [380, 230, 190, 40, 'L · R (행렬)', [3], 1], ns: [380, 290, 190, 40, 'NS 직교화', [4], 1],
  scale: [620, 230, 150, 40, 'update 크기', [4, 5]], wd: [800, 230, 150, 40, 'weight decay', [2, 4]], W: [980, 230, 130, 40, 'W 갱신'],
  clip: [980, 330, 130, 40, 'QK-Clip', [4], 1, 'Wq · Wk만'], lr: [590, 330, 210, 40, '학습률 · 일정 · HP', [5]] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 원소별 적응', '원소별 2차 moment, decay 분리, 행 · 열 근사'], [3, 'PART 3 행렬 전처리', '행 · 열 Kronecker 전처리, 고유기저 Adam'], [4, 'PART 4 직교화', 'NS 직교화, update RMS 맞춤, QK-Clip'], [5, 'PART 5 학습률 스케일링', '폭에 따른 학습률, WSD 일정, 재평가']],
  2: [['Adam', ['mom', 'vel'], '1 · 2차 moment EMA와 bias 보정'], ['AdamW', ['wd'], 'weight decay를 gradient에서 떼어 냄'], ['Adafactor', ['vel', 'mom'], 'v를 행 합 · 열 합으로, momentum 끔']],
  3: [['Shampoo', ['kron'], '행 L · 열 R 전처리기를 따로 둠'], ['SOAP', ['kron'], '고유기저 안에서 Adam을 매 step']],
  4: [['Old Optimizer, New Norm', ['ns'], 'EMA를 끄면 노름별 steepest descent'], ['Muon', ['ns'], 'momentum을 Newton-Schulz로 직교화'], ['Moonlight', ['scale', 'wd'], 'update RMS를 0.2로 맞추고 decay 추가'], ['Kimi K2 MuonClip', ['clip'], 'logit 대신 Wq · Wk를 head별로 줄임'], ['DeepSeek-V4 Muon', ['ns', 'scale'], 'NS 8 + 2회, update RMS 0.18']],
  5: [['μP', ['lr', 'scale'], '폭을 따라 init · 학습률을 줄여 HP 이전'], ['MiniCPM WSD', ['lr'], '상수 구간 어디서든 짧게 decay'], ['Fantastic Optimizers', ['lr'], 'optimizer마다 따로 튜닝해 다시 잼']] };
/* 고정 선: 바깥 상자는 W 하나의 한 step, 가운데 점선 상자는 전처리 자리 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2);
  return B(0, 96, 1250, 320, 'var(--line)', 'var(--soft)', 16) + T(16, 122, 'weight 행렬 W 하나의 한 step 갱신', { a: 'start', z: 16, b: 700, c: 'mute' })
    + B(366, 134, 218, 210, 'var(--mute)', 'none', 12, true) + T(380, 158, '전처리 (방법마다 하나)', { a: 'start', z: 15, b: 700, c: 'mute' })
    + [[160, 189], [340, 365], [584, 619], [770, 799], [950, 979]].map(([a, b]) => ar(a, 250, b, 250)).join('') + ar(1045, 270, 1045, 329) + ar(695, 330, 695, 271); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1290, ny: 330, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음.', '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Optimizer', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'font-size:150px' }, 'Optimizer')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Adam에서 Muon · DeepSeek-V4 · μP까지 · 갈래 4개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['원소별 적응', 'Adam → AdamW · Adafactor', '좌표마다 step을 정규화하고 decay와 상태 크기를 고침'],
    ['행렬 전처리', 'Shampoo → SOAP', '행 · 열 Kronecker 인자로 좌표 사이 상관까지 폄'],
    ['직교화', 'Muon → Moonlight → K2 → DeepSeek-V4', 'momentum 특이값을 모두 1로. RMS 맞춤 · QK-Clip · 2단계 NS를 거쳐 AdamW와 함께 기본값'],
    ['학습률 스케일링 · 재평가', 'μP · WSD → Fantastic', '크기를 폭 · 학습 길이와 묶음. 같은 튜닝이면 1.2B에서 약 1.1배']];
  slides.push({ part: 'p1', sub: '결론', title: '같은 gradient를 어떤 방향과 크기로 옮길지를\n**네 갈래가 P의 종류와 크기 맞춤으로** 답해 왔습니다', short: '결론', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + i * 425, y: 360, w: 405, h: 560, d: .2 + i * .1, cls: i === 2 ? 'gl' : '', head: k[0] },
      inner(28, 96, 350, 23, k[1], 'b8') + hr(300) + inner(28, 324, 350, 21, k[2], i === 2 ? 'b7 g' : 'b5 m'))).join('') });
}
/* 동기 ①: 방향 · 크기 · 상태. 예시 손실 f = ½(x² + 25y²)에서 SGD와 Adam 궤적 */
{
  const fg = (p) => [p[0], 25 * p[1]], N = 14, P0 = [-4, 0.7];
  const sgd = [P0.slice()]; for (let k = 0; k < N; k++) { const p = sgd[k], g = fg(p); sgd.push([p[0] - .076 * g[0], p[1] - .076 * g[1]]); }
  const adam = [P0.slice()]; let m = [0, 0], v = [0, 0];
  for (let k = 1; k <= N; k++) { const p = adam[k - 1], g = fg(p); m = m.map((a, i) => .9 * a + .1 * g[i]); v = v.map((a, i) => .999 * a + .001 * g[i] * g[i]);
    adam.push(p.map((a, i) => a - .3 * (m[i] / (1 - Math.pow(.9, k))) / (Math.sqrt(v[i] / (1 - Math.pow(.999, k))) + 1e-8))); }
  const fl = (p) => .5 * (p[0] * p[0] + 25 * p[1] * p[1]);
  const X = (x) => 520 + x * 112, Y = (y) => 200 - y * 200;
  let s = '';
  [0.5, 2, 4.5, 8].forEach((c) => { const a = Math.sqrt(2 * c), b = Math.sqrt(2 * c / 25); s += '<ellipse cx="' + X(0) + '" cy="' + Y(0) + '" rx="' + (a * 112).toFixed(1) + '" ry="' + (b * 200).toFixed(1) + '" style="fill:none;stroke:var(--line);stroke-width:1.5"/>'; });
  s += dot(X(0), Y(0), 'var(--mute)', 6) + T(X(0) + 12, Y(0) + 26, '최소점', { a: 'start', z: 15, b: 700, c: 'mute' });
  const path = (pts, c) => poly(pts.map((p) => [X(p[0]), Y(p[1])]), c, 3) + pts.map((p) => dot(X(p[0]), Y(p[1]), c, 5)).join('');
  s += path(sgd, SUB) + path(adam, NEW) + dot(X(P0[0]), Y(P0[1]), 'var(--ink)', 8) + T(X(P0[0]) - 12, Y(P0[1]) + 6, '시작', { a: 'end', z: 16, b: 800 })
    + T(20, 400, 'SGD (η = 0.076): 14 step 뒤 f = ' + fl(sgd[N]).toFixed(2), { a: 'start', z: 18, b: 800, c: 'amber' })
    + T(20, 436, 'Adam (α = 0.3): 14 step 뒤 f = ' + fl(adam[N]).toFixed(2), { a: 'start', z: 18, b: 800, c: 'g' });
  const R = [['방향', 'gradient를 어느 쪽으로 돌리나(원소별 · 행렬 · 직교화)'], ['크기', '학습률 η와 update RMS를 무엇에 맞추나'], ['상태', 'step 사이에 무엇을 들고 다니나(m, v, 행 · 열 합, L, R)']];
  slides.push({ part: 'p1', sub: '왜 필요한가 ① optimizer가 정하는 것', short: '동기: 방향 · 크기',
    title: '좌표마다 곡률이 다르면 SGD는 좁은 축에서 튀고\n**좌표별로 step 크기를 맞추면 넓은 축으로** 나아갑니다', cues: [],
    foot: foot('예시: ' + tex(String.raw`f = \tfrac12(x^2 + 25y^2)`) + ', 시작 (−4, 0.7), 14 step. SGD η = 0.076은 y 방향 배율 1 − 25η = −0.9라 부호가 번갈아 바뀜. Adam β = (0.9, 0.999), ε = 1e−8. 궤적은 직접 계산.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '길쭉한 2차 손실에서 같은 gradient로 출발하면' }, svk(40, 76, 1100, 470, 1, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, cls: 'gl', head: 'optimizer가 정하는 세 가지' }, R.map((r, i) => (i ? hr(86 + i * 160 - 22) : '') + inner(30, 96 + i * 160, 415, 22, r[0], 'b8 g') + inner(30, 136 + i * 160, 415, 19, r[1], 'b5')).join('')) });
}
/* 동기 ②: 상태 메모리와 같은 loss에 드는 FLOPs */
{
  const C = { m: 'var(--ink)', v: SUB, r: NEW, l: BLUE };
  const s = ML(0, 16, [tex(String.raw`W \in \mathbb{R}^{4\times 3}`), ' 하나에 붙는 optimizer 상태 (칸 = 숫자 하나)'], { a: 'start', z: 17, b: 800, c: 'mute' })
    + STC(40, 'SGD', [], '0') + STC(112, 'Adam', [[12, 'm', C.m], [12, 'v', C.v]], [tex(String.raw`2mn = 24`)], 'amber')
    + STC(184, 'Adafactor', [[4, '행 합 R', C.r], [3, '열 합 C', C.r]], [tex(String.raw`m + n = 7`)], 'g') + STC(256, 'Shampoo', [[16, 'L', C.l, ['m', 'm']], [9, 'R', C.l, ['n', 'n']]], [tex(String.raw`m^2 + n^2 = 25\ (+M)`)])
    + STC(328, 'Muon', [[12, 'm', C.m]], [tex(String.raw`mn = 12`)], 'g');
  slides.push({ part: 'p1', sub: '왜 필요한가 ② 상태 메모리와 FLOPs', short: '동기: 상태 · FLOPs',
    title: 'Adam은 파라미터마다 상태 2개를 더 들고 다니고\n**같은 loss에 드는 FLOPs도 optimizer마다** 다릅니다', cues: [],
    foot: foot('m = 4, n = 3 예시. Adafactor는 β₁ = 0 기준(β₁ > 0이면 momentum mn 추가). Shampoo는 momentum M(mn)을 함께 쓰는 구현이 많음. arXiv:1804.04235 §1 · §3, arXiv:1802.09568 §1.1. 52%: arXiv:2502.16982 Fig.1a, 1.1배: arXiv:2509.02046 §4.1.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '파라미터 행렬 하나에 상태를 얼마나 붙이나?' }, svk(50, 100, 960, 400, 1.12, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, cls: 'gl', head: '같은 loss에 드는 학습 FLOPs' }, inner(30, 92, 415, 20, 'Moonlight: 399M~1.5B scaling law, AdamW는 grid search', 'b5 m')
        + inner(30, 160, 415, 54, '약 52%', 'b8 g') + inner(30, 236, 415, 20, 'Muon이 AdamW 대비 쓰는 FLOPs', 'b5') + hr(320)
        + inner(30, 344, 415, 20, 'Fantastic: optimizer마다 따로 튜닝하면 1.2B에서', 'b5 m') + inner(30, 400, 415, 40, '약 1.1배', 'b8') + inner(30, 460, 415, 20, 'AdamW 대비 속도 향상(PART 5)', 'b5')) });
}
/* 계보도: 열 = 갈래(원소별 둘, 행렬 하나, 직교화 둘, 스케일링 하나), 줄은 대략 연도순. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 점선 상자는 다른 곳(통념 · 외부 · 새 관찰)에서 온 문제, 회색 화살표와 칩은 "채택"(방법을 그대로 가져다 쓴 관계, 연결 판정에서 뺌). K2 ⇢ V4는 그리지 않는다 */
{
  const X = [0, 282, 564, 846, 1128, 1410], W = 262, H = 40, P = 58, Yr = (r) => 4 + r * P;
  const ST = { el: ['var(--ink)', 'var(--soft)'], mx: [SUB, 'var(--soft)'], or: [NEW, 'var(--gs)'], sc: [BLUE, 'var(--bs)'] };
  const N = {}, node = (id, c, r, name, sub, k) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 18, name, { z: 16.5, b: 800 }) + T(x + W / 2, y + 35, sub, { z: 12.5, b: 500, c: 'mute' }); };
  const tag = (id, c, r, a, b) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, 'var(--mute)', 'none', 10, true) + T(x + W / 2, y + 17, a, { z: 13, b: 800, c: 'mute' }) + T(x + W / 2, y + 34, b, { z: 12.5, b: 600, c: 'mute' }); };
  const chip = (id, c, r, a) => { const x = X[c] + 20, y = Yr(r) + 4; N[id] = { x, y }; return B(x, y, W - 40, 28, 'var(--soft2)', 'var(--soft)', 14) + T(x + (W - 40) / 2, y + 19, a, { z: 13, b: 700, c: 'mute' }); };
  let s = [['AD', 0, 1, 'Adam', '2014 · m, v EMA + bias 보정', 'el'], ['AW', 0, 3, 'AdamW', '2017 · weight decay 분리', 'el'], ['AF', 1, 3, 'Adafactor', '2018 · 행 · 열 합으로 v 근사', 'el'],
    ['SH', 2, 1, 'Shampoo', '2018 · 행 · 열 Kronecker 인자', 'mx'], ['SO', 2, 3, 'SOAP', '2024 · Shampoo 고유기저에서 Adam', 'mx'],
    ['AN', 3, 3, 'Old Optimizer, New Norm', '2024 · 노름별 steepest descent', 'or'], ['MU', 3, 5, 'Muon', '2024 · NS로 momentum 직교화', 'or'], ['MO', 3, 7, 'Moonlight', '2025 · update RMS 0.2 + decay', 'or'],
    ['V4', 3, 9, 'DeepSeek-V4 Muon', '2026 · 2단계 NS · 원문에 동기 없음', 'or'], ['K2', 4, 7, 'Kimi K2 MuonClip', '2025 · head별 QK-Clip', 'or'],
    ['MP', 5, 1, 'μP (Tensor Programs V)', '2022 · 폭에 따른 HP 전이', 'sc'], ['WS', 5, 3, 'MiniCPM WSD', '2024 · warmup-stable-decay', 'sc'], ['FA', 5, 7, 'Fantastic Optimizers', '2025 · 같은 튜닝으로 재평가', 'sc']].map((a) => node.apply(null, a)).join('');
  s += tag('tA', 0, 0, 'AdaGrad · RMSProp (선택)', 'RMSProp은 bias 보정 없어 발산') + tag('tS', 2, 0, 'full-matrix AdaGrad · 대각 근사', 'mn × mn 전처리기 · 대각은 상관 무시')
    + tag('tK', 4, 6, '규모 확대에서 새로 관찰', '9B 활성 MoE: max logit > 1000') + tag('tM', 5, 0, '통념 (관행)', '최적 HP는 폭에 무관') + tag('tW', 4, 3, 'cosine (외부 사정)', 'T = S일 때만 최적')
    + chip('cK', 4, 8, '채택: Moonlight RMS · decay');
  const EL = (x, y, t, a, c) => ML(x, y, [].concat(t), { a: a || 'start', z: 13, b: 700, c: c || 'mute' });
  const ax = (id) => N[id].x + 34, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, mid = (r) => Yr(r) + H / 2 + 5;
  const sl = (c) => 'stroke:' + c + ';stroke-width:2.2';
  const V = (a, b, c, lab, ly) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + (lab ? EL(ax(a) + 10, ly, lab) : '');
  const D = (a, b) => L(ax(a), bot(a), ax(b), N[b].y - 9, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(ax(b), N[b].y - 10, ax(b), N[b].y - 1, 'var(--mute)', 2);
  const GR = 'var(--soft2)';
  const lane = Yr(9) + H + 16;
  const e = D('tA', 'AD') + V('AD', 'AW', 'var(--ink)', ['L2가 ', tex(String.raw`\sqrt{\hat v}`), '로 나뉨 · 일반화 격차'], mid(2))
    + L(N.AD.x + W, cy('AD'), X[1] - 10, cy('AD'), sl('var(--ink)')) + L(X[1] - 10, cy('AD'), X[1] - 10, cy('AF'), sl('var(--ink)')) + AR(X[1] - 10, cy('AF'), N.AF.x - 1, cy('AF'), 'var(--ink)', 2.2) + EL(X[1] + 4, mid(2), '상태 m · v로 메모리 3배')
    + D('tS', 'SH') + V('SH', 'SO', SUB, '하이퍼파라미터 · 연산 부담', mid(2))
    + L(N.SH.x + W, cy('SH'), X[3] - 10, cy('SH'), sl(NEW)) + L(X[3] - 10, cy('SH'), X[3] - 10, cy('MU'), sl(NEW)) + AR(X[3] - 10, cy('AN'), N.AN.x - 1, cy('AN'), NEW, 2.2) + AR(X[3] - 10, cy('MU'), N.MU.x - 1, cy('MU'), NEW, 2.2)
    + EL(X[3] + 4, mid(2), 'Adam · Shampoo: convex · 근사 2차 설계', 'start', 'g') + EL(X[3] - 18, mid(4), '역 4제곱근 비용 · fp32', 'end', 'g')
    + V('AN', 'MU', GR, ['채택: ', tex(String.raw`UV^\top`), ' · NS 반복'], mid(4)) + V('MU', 'MO', NEW, '20B+ · 1T+ token에서 되나', mid(6)) + V('MO', 'V4', GR, '채택: update RMS 맞춤', mid(8))
    + D('tK', 'K2') + AR(N.cK.x + (W - 40) / 2, N.cK.y, N.cK.x + (W - 40) / 2, bot('K2') + 1, GR, 2.2)
    + L(N.MU.x + W, cy('MU'), X[5] + W / 2, cy('MU'), sl(BLUE)) + AR(X[5] + W / 2, cy('MU'), X[5] + W / 2, N.FA.y - 1, BLUE, 2.2) + EL(X[4] + 10, cy('MU') - 10, 'Muon: 2배 주장 · 20B+ 미확인', 'start', 'blue')
    + L(ax('SO'), bot('SO'), ax('SO'), lane, sl(BLUE)) + L(ax('SO'), lane, X[5] + W - 50, lane, sl(BLUE)) + AR(X[5] + W - 50, lane, X[5] + W - 50, bot('FA') + 1, BLUE, 2.2) + EL(X[4] + 10, lane - 10, 'SOAP: 작은 규모에서 1.4배 주장', 'start', 'blue')
    + D('tM', 'MP') + V('MP', 'WS', GR, '채택: μP로 HP 탐색', mid(2)) + L(N.tW.x + W, cy('tW'), N.WS.x - 9, cy('WS'), 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(N.WS.x - 10, cy('WS'), N.WS.x - 1, cy('WS'), 'var(--mute)', 2);
  const LG = [['el', '원소별 적응'], ['mx', '행렬 전처리'], ['or', '직교화'], ['sc', '학습률 스케일링 · 재평가']];
  const ly = Yr(10) + 26;
  const lg = LG.map((g, i) => B(i * 270, ly, 26, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(36 + i * 270, ly + 18, g[1], { a: 'start', z: 16, b: 600 })).join('')
    + B(1090, ly, 26, 22, 'var(--mute)', 'none', 6, true) + T(1126, ly + 18, '점선: 통념 · 외부 · 새 관찰', { a: 'start', z: 16, b: 600 })
    + T(0, ly + 50, '같은 갈래의 선택 논문 · 원소별: LAMB · 8-bit Optimizers · Lion · Sophia · AdEMAMix · MARS\u2003\u2003행렬: Distributed Shampoo · KL-SOAP', { a: 'start', z: 17, b: 500, c: 'mute' })
    + T(0, ly + 76, '직교화: Modular Duality · Scion · Dion · Polar Express · NorMuon · Kimi K3 Per-Head · GLM Muon Split\u2003\u2003스케일링: u-μP · CompleteP · Schedule-Free', { a: 'start', z: 17, b: 500, c: 'mute' })
    + T(0, ly + 102, '회색: 채택(방법을 그대로 가져다 씀, 연결 판정 제외)', { a: 'start', z: 17, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 논문이 남긴 한계(화살표 라벨)를 다음 논문이 풀며\n**원소별 · 행렬 · 직교화 · 스케일링 네 갈래가** 나왔습니다', short: '계보도',
    cues: [cue('K2 ⇢ V4가 없는 이유', 'DeepSeek-V4는 QK-Clip을 쓰지 않고 그 출처를 Moonlight로 인용해 K2와 잇지 않았습니다')],
    body: svg(124, 312, 1680, 724, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const K = [['P = I (SGD)', tex(String.raw`P(M) = M`), M0, S0, 'var(--ink)'], ['원소별 정규화', tex(String.raw`P(M)_{ij} = M_{ij}/\sqrt{M_{ij}^2}`), SIGN0, svs(SIGN0), 'var(--ink)'],
    ['Kronecker 전처리', tex(String.raw`\class{dl_m_m}{L^{-1/4}}\;\; \class{dl_m_n}{M}\;\; \class{dl_n_n}{R^{-1/4}}`), KRON0, svs(KRON0), SUB], ['직교화', tex(String.raw`M = U\Sigma V^\top \to UV^\top`), ORTH0, svs(ORTH0), NEW]];
  slides.push({ part: 'p1', sub: '통일 표기', title: '모든 방법을 ΔW = −η · P(M) 하나로 놓고\n**P가 특이값을 어떻게 바꾸는지로** 읽습니다', short: '통일 표기', cues: [],
    foot: foot('M은 4×3 예시 행렬(특이값 ' + S0.map((v) => v.toFixed(2)).join(', ') + '). 원소별은 EMA를 끈 Adam(β₁ = β₂ = 0)이라 sign(M). Kronecker는 누적 없이 ' + tex(String.raw`L = MM^\top + \epsilon I`) + ', ' + tex(String.raw`R = M^\top M + \epsilon I`) + ', ε = 0.01. 막대는 네 칸 모두 같은 축. 값은 직접 계산.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 190, d: .2, cls: 'gl', head: '행렬 파라미터 하나의 갱신' }, '<div class="abs nw" style="left:60px;top:86px;font-size:34px">' + KT(tex(String.raw`\class{dl_m_n}{G} = \nabla_W \mathcal{L},\quad \class{dl_m_n}{M} \leftarrow \mu M + G,\quad \class{dl_m_n}{\Delta W} = -\eta \cdot \class{g}{P}(M)`)) + '</div>')
      + K.map((k, i) => cardS({ x: 120 + i * 425, y: 562, w: 405, h: 378, d: .35 + i * .08, cls: i === 3 ? 'gl' : '', head: k[0] }, '<div class="abs nw" style="left:24px;top:84px;font-size:21px">' + KT(k[1]) + '</div>'
        + svk(24, 180, 290, 184, 1.05, MXF(0, 16, k[2], { cw: 40, ch: 34, z: 13, max: 2 }) + SVB(150, 26, k[3], { bw: 28, gp: 12, h: 110, max: 4, c: k[4], one: 1 }) + T(150, 178, '특이값', { a: 'start', z: 13, b: 700, c: 'mute' })))).join('') });
}

mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 W 한 step 갱신에서\n**전처리 · update 크기 · 학습률**을 바꿨습니다', '구조 지도');

/* ---------- PART 2 원소별 적응 ---------- */
mapSlide(MAPCFG, 'p2', 2, '원소별 적응 갈래는 **원소마다 2차 moment**로 나누고\n그 상태와 decay를 고칩니다', '원소별 지도');
drv({ part: 'p2', sub: 'Adam: 유도', short: 'Adam 유도', steps: 2,
  title: 'RMSProp은 bias 보정이 없어 β₂가 1에 가까우면 발산해\nAdam은 **두 moment EMA를 보정한 비율로** step을 정합니다',
  head: 'gradient 크기와 무관하게 step 크기를 묶으려면?',
  rows: [[tex(String.raw`m_t = \beta_1 m_{t-1} + (1-\beta_1)\, g_t,\qquad v_t = \beta_2 v_{t-1} + (1-\beta_2)\, g_t^2`), 0, 100],
    [tex(String.raw`\hat m_t = \frac{m_t}{\class{g}{1-\beta_1^t}},\quad \hat v_t = \frac{v_t}{\class{g}{1-\beta_2^t}}\qquad \underbrace{m_0 = v_0 = 0\ \text{편향 제거}}_{\text{bias correction}}`), 1, 140],
    [tex(String.raw`\theta_t = \theta_{t-1} - \alpha\, \frac{\hat m_t}{\sqrt{\hat v_t} + \epsilon}\qquad \underbrace{|\Delta_t| \lessapprox \alpha}_{\text{trust region}}`), 2, 130]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'AdaGrad는 sparse gradient에, RMSProp은 non-stationary 목적함수에 강하지만 둘을 함께 갖춘 방법이 없었음. RMSProp은 bias 보정이 없어 β₂가 1에 가까우면 "not correcting the bias leads to <b class="am">very large stepsizes and often divergence</b>". AdaGrad 자체의 실패 수치는 원문에 없음'],
    ['i', '1차 · 2차 moment EMA의 <b class="g">비율로 step을 정하면</b> gradient 크기와 무관하게 step이 대략 α로 묶이고("establishing a trust region"), 0으로 시작한 EMA의 편향은 ' + tex(String.raw`1-\beta^t`) + '로 나누어 없앰']],
  foot: foot(paper('Adam: A Method for Stochastic Optimization', 2014, '1412.6980') + ' §1, §2.1, §3 식 (1)~(4), §5, Algorithm 1. 기본값 α = 0.001, β₁ = 0.9, β₂ = 0.999, ' + tex(String.raw`\epsilon = 10^{-8}`) + '. 상태는 파라미터당 m, v 두 개.') });
{
  /* 상수 gradient g에서 보정 없는 step / α = (1 − β₁ᵗ) / √(1 − β₂ᵗ) */
  const r = (t, b2) => (1 - Math.pow(.9, t)) / Math.sqrt(1 - Math.pow(b2, t));
  const x0 = 90, y0 = 40, w = 780, h = 330, X = (t) => x0 + Math.log10(t) / 3 * w, Y = (v) => y0 + h - Math.log2(v * 1.0) / Math.log2(24) * h;
  const ts = [...Array(121).keys()].map((k) => Math.pow(10, k / 40));
  let s = axes(x0, y0, w, h, [[1, '1'], [10, '10'], [100, '100'], [1000, '1000']].map((q) => [q[0], q[1]]), [[1, '1α'], [2, '2α'], [4, '4α'], [8, '8α'], [16, '16α']], X, Y, 'step t (로그 축)', '보정 없는 첫 step 크기 (상수 gradient)');
  s += poly(ts.map((t) => [X(t), Y(r(t, .9999))]), SUB, 3.5, true) + poly(ts.map((t) => [X(t), Y(r(t, .999))]), SUB, 3.5) + poly(ts.map((t) => [X(t), Y(1)]), NEW, 4)
    + dot(X(12), Y(r(12, .999)), SUB, 7) + T(X(12), Y(r(12, .999)) - 16, 't = 12: ' + r(12, .999).toFixed(1) + 'α', { z: 18, b: 800, c: 'amber' })
    + dot(X(12), Y(r(12, .9999)), SUB, 7) + T(X(12) + 12, Y(r(12, .9999)) - 10, r(12, .9999).toFixed(1) + 'α (β₂ = 0.9999)', { a: 'start', z: 18, b: 800, c: 'amber' })
    + T(X(150) + 10, Y(r(150, .999)) + 4, 'β₂ = 0.999', { a: 'start', z: 17, b: 800, c: 'amber' }) + T(X(3), Y(1) - 14, '보정 있음: 항상 α', { a: 'start', z: 18, b: 800, c: 'g' });
  const sg = MXF(0, 30, SIGN0, { cw: 50, ch: 38, z: 15, max: 2, lab: '첫 step의 P(M0)' }) + SVB(190, 40, svs(SIGN0), { bw: 32, gp: 14, h: 120, max: 4, c: 'var(--ink)', one: 1 }) + T(190, 196, '특이값', { a: 'start', z: 14, b: 700, c: 'mute' });
  slides.push({ part: 'p2', sub: 'Adam: bias 보정이 막는 것', short: 'Adam 그림',
    title: '보정이 없으면 상수 gradient에서도 초반 step이\n**α의 6.6배(β₂ = 0.999)까지** 커집니다', cues: [],
    foot: foot('예시: 모든 step의 gradient가 같은 값 g일 때 ' + tex(String.raw`m_t = (1-\beta_1^t) g`) + ', ' + tex(String.raw`v_t = (1-\beta_2^t) g^2`) + '이라 보정 없는 step = ' + tex(String.raw`\alpha (1-\beta_1^t)/\sqrt{1-\beta_2^t}`) + ', β₁ = 0.9. 최대는 t = 12. 오른쪽은 t = 1에서 ' + tex(String.raw`\hat m/\sqrt{\hat v} = \mathrm{sign}(g)`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '0에서 시작한 EMA를 그대로 나누면 첫 step들은?' }, svk(60, 80, 940, 450, 1.1, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, head: 'M0에 Adam 첫 step' }, svk(30, 96, 340, 210, 1.2, sg) + inner(30, 400, 415, 19, '원소마다 크기를 1로 맞추지만 <b class="am">특이값은 고르지 않음</b>(2.83, 2.00, 0)', 'b5')) });
}
{
  const B1 = [0, .9], B2 = [.99, .999, .9999];
  let s = ML(0, 20, ['t = 1에서 보정 없는 step 배율 ', tex(String.raw`(1-\beta_1)/\sqrt{1-\beta_2}`)], { a: 'start', z: 17, b: 800, c: 'mute' }) + B2.map((b, j) => T(260 + j * 250 + 110, 66, 'β₂ = ' + b, { z: 18, b: 800 })).join('');
  B1.forEach((a, i) => { const y = 90 + i * 110; s += T(0, y + 46, 'β₁ = ' + a, { a: 'start', z: 18, b: 800 });
    B2.forEach((b, j) => { const v = (1 - a) / Math.sqrt(1 - b), x = 260 + j * 250; s += '<rect x="' + x + '" y="' + y + '" width="220" height="80" rx="8" style="fill:' + (v > 5 ? SUB : 'var(--soft2)') + ';fill-opacity:' + (v > 5 ? .75 : .6) + '"/>' + T(x + 110, y + 50, v.toFixed(1) + '배', { z: 22, b: 800, c: v > 5 ? 'bg' : 'ink' }); }); });
  s += ML(0, 350, ['α는 ', tex(String.raw`10^{-5}, \dots, 10^{-1}`), ' 다섯 값을 모든 칸에서 탐색'], { a: 'start', z: 17, b: 700, c: 'mute' });
  evid({ part: 'p2', sub: 'Adam: 근거', short: 'Adam 근거',
    title: 'VAE의 β₁ · β₂ · α 격자에서 보정을 빼면\n**β₂가 1에 가까울 때 초반 학습이 불안정**합니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '원문 VAE 격자: 칸마다 보정 있음 · 없음을 비교' }, svk(50, 84, 1040, 370, 1.02, s) + src('결과는 원문 Fig.4 그림, 수치 미기재. 칸 안 배율은 이 격자 설정에서 직접 계산한 값', 480)),
    nar: [['e', '통제 비교(bias correction 유무): VAE(hidden 500, latent 50)에서 β₁ ∈ {0, 0.9}, β₂ ∈ {0.99, 0.999, 0.9999}, ' + tex(String.raw`\log_{10}\alpha \in [-5, -1]`) + ' 격자. β₂가 1에 가까우면 보정 없이는 첫 몇 epoch에 <b class="am">불안정</b>, 최선은 작은 1 − β₂ + 보정(그림에만). 나머지 실험도 training cost 곡선만'],
      ['l', '한계 절 없음. 수렴 분석은 non-convex에 적용되지 않고, 2차 moment 추정은 Fisher 정보 행렬의 대각 근사. 후속이 받음: AdamW는 Adam + L2의 일반화 격차를, Adafactor는 "keeps two additional values for each parameter, tripling the memory requirements"를 문제로 씀']],
    foot: foot(paper('Adam', 2014, '1412.6980') + ' §6.4 Fig.4, §6.1~§6.3, §5, §6.2. 후속은 arXiv:1711.05101 §1, arXiv:1804.04235 §1. 배율: β₁ = 0.9, β₂ = 0.999이면 ' + tex(String.raw`0.1/\sqrt{0.001} = 3.2`) + '.') });
}
drv({ part: 'p2', sub: 'AdamW: 유도', short: 'AdamW 유도', steps: 2,
  title: 'Adam에 L2를 넣으면 decay도 적응 분모로 나뉘어 약해져\nAdamW는 **decay를 적응 단계 밖으로** 뺍니다',
  head: 'L2 항 λθ는 Adam의 어디를 지나가나?',
  rows: [[tex(String.raw`\text{Adam + L2}:\ \ g_t = \nabla f_t + \lambda\theta_{t-1},\qquad \theta_t = \theta_{t-1} - \alpha\,\frac{\hat m_t}{\sqrt{\hat v_t}+\epsilon}`), 0, 110],
    [tex(String.raw`\text{decay 몫} \approx \alpha\,\frac{\lambda\theta}{\class{am}{\sqrt{\hat v}}}\qquad \underbrace{\text{gradient가 큰 weight일수록 덜 줄어듦}}_{\text{Prop.2 · 3}}`), 1, 140],
    [tex(String.raw`\text{AdamW}:\ \ \theta_t = \theta_{t-1} - \eta_t\Big(\alpha\,\frac{\hat m_t}{\sqrt{\hat v_t}+\epsilon} + \class{g}{\lambda\,\theta_{t-1}}\Big)\quad \underbrace{\lambda\text{에는 } \eta_t\text{만}}_{\alpha\text{는 곱하지 않음}}`), 2, 130]],
  z: 24, top: 84, cues: [],
  nar: [['p', '적응형 방법은 이미지 분류에서 SGD + momentum보다 일반화가 나쁘고(Wilson 2017), 원문은 주된 원인을 "L2 regularization is not nearly as effective for it as for SGD"로 봄. L2를 쓴 Adam은 "<b class="am">did not benefit from it at all</b>"(λ = 0과 비슷)'],
    ['i', 'L2 gradient도 ' + tex(String.raw`\sqrt{\hat v}`) + '로 나뉘므로 gradient가 큰 weight일수록 덜 정규화됨("regularized by a smaller relative amount"). <b class="g">decay를 적응 단계 밖으로 빼면</b> 모든 weight가 같은 비율로 줄어듦']],
  foot: foot(paper('Decoupled Weight Decay Regularization', 2017, '1711.05101') + ' §1, §2 Prop.2 · 3, §4.2 Fig.2, Algorithm 2 12행. ' + tex(String.raw`\eta_t`) + ': 학습률 schedule 배수.') });
{
  const inv = M0.map((r) => r.map((v) => 1 / Math.abs(v))), one = M0.map((r) => r.map(() => 1));
  const s = MXF(0, 40, M0.map((r) => r.map(Math.abs)), { cw: 70, ch: 46, z: 17, max: 2, lab: ['|M| ≈ ', tex(String.raw`\sqrt{\hat v}`), ' (gradient 크기)'] })
    + MXF(330, 40, inv, { cw: 70, ch: 46, z: 17, max: 10, c: SUB, lab: ['Adam + L2: decay 몫 ∝ ', tex(String.raw`1/\sqrt{\hat v}`)], lc: 'amber' })
    + MXF(660, 40, one, { cw: 70, ch: 46, z: 17, max: 1.6, c: NEW, lab: 'AdamW: decay 몫 = λθ', lc: 'g' })
    + T(0, 260, '같은 θ = 1, λ = 1에서 칸마다 한 step에 줄어드는 몫', { a: 'start', z: 17, b: 700, c: 'mute' })
    + T(330, 296, '최대 ' + (Math.max.apply(null, inv.flat())).toFixed(0) + ' · 최소 ' + Math.min.apply(null, inv.flat()).toFixed(1) + ' → ' + (Math.max.apply(null, inv.flat()) / Math.min.apply(null, inv.flat())).toFixed(0) + '배 차이', { a: 'start', z: 19, b: 800, c: 'amber' })
    + T(660, 296, '모든 칸 같은 비율', { a: 'start', z: 19, b: 800, c: 'g' });
  slides.push({ part: 'p2', sub: 'AdamW: 칸마다 줄어드는 몫', short: 'AdamW 그림',
    title: 'L2의 유효 decay는 gradient 크기에 반비례하고\n**AdamW는 모든 칸을 같은 비율로** 줄입니다', cues: [],
    foot: foot('예시: M0의 칸 크기를 ' + tex(String.raw`\sqrt{\hat v}`) + '로 둠(EMA를 끈 극한). Adam + L2의 decay 몫 = ' + tex(String.raw`\lambda\theta/\sqrt{\hat v}`) + '(α 생략), AdamW는 ' + tex(String.raw`\eta_t \lambda\theta`) + ', ' + tex(String.raw`\eta_t = 1`) + '. 값은 직접 계산.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '같은 weight를 L2와 decoupled decay가 얼마나 줄이나?' }, svk(80, 100, 1000, 330, 1.5, s)) });
}
{
  /* 개념도: (α, λ) 격자에서 좋은 영역의 모양(원문 Fig.2의 정성적 모양만, 수치 아님) */
  const grid = (x0, lab, diag, c) => { let s = T(x0 + 150, 20, lab, { z: 19, b: 800, c: c === NEW ? 'g' : 'amber' });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const good = diag ? Math.abs(i - (5 - j)) <= 0 : (i === 2 && j >= 1 && j <= 4) || (j === 2 && i >= 1 && i <= 4);
      s += '<rect x="' + (x0 + j * 50) + '" y="' + (40 + i * 46) + '" width="46" height="42" rx="4" style="fill:' + (good ? c : 'var(--soft2)') + ';fill-opacity:' + (good ? .8 : .5) + '"/>'; }
    return s + T(x0 + 150, 330, '학습률 α →', { z: 16, b: 700, c: 'mute' }) + T(x0 - 14, 180, 'λ', { a: 'end', z: 18, b: 700, c: 'mute' }); };
  const s = grid(30, 'Adam + L2: 대각선', 1, SUB) + grid(440, 'AdamW: 축 정렬', 0, NEW);
  evid({ part: 'p2', sub: 'AdamW: 통념과 반례', short: 'AdamW 통념',
    title: '통념: L2 정규화와 weight decay는 같습니다\n→ AdamW: **Adam에서는 달라 test error가 상대 15%** 줄어듭니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '(α, λ) 격자에서 좋은 영역의 모양 (개념도)' }, svk(140, 80, 780, 340, 1, s)
      + src('통념(원문 Abstract · §2): "equivalent for standard stochastic gradient descent … not the case for adaptive gradient algorithms", "L2 regularization is very frequently referred to as weight decay, including in popular deep learning libraries"', 440)),
    nar: [['e', '통제 비교: 26 2x64d ResNet, CIFAR-10, batch 128, 100 epoch의 (α, λ) 격자에서 좋은 영역이 Adam은 대각선, AdamW는 축 정렬(그림에만). 2x96d 1800 epoch에서 Adam 대비 test error <b class="g">상대 15% 개선</b>(CIFAR-10, ImageNet32x32). 절대값은 그림에만'],
      ['l', '"must be verified on a wider range of tasks", λ 정규화 식은 "merely one possibility informed by few experiments". 상태는 Adam과 같은 m, v 두 개라 메모리 문제는 그대로']],
    foot: foot(paper('Decoupled Weight Decay Regularization', 2017, '1711.05101') + ' Abstract, §2, §4.1~§4.4 Fig.1 · 2 · 3, §5, 부록 B.1. 왼쪽 격자는 원문 Fig.2의 모양만 옮긴 개념도.') });
}
drv({ part: 'p2', sub: 'Adafactor: 유도', short: 'Adafactor 유도', steps: 3,
  title: 'Adam의 상태 두 벌이 메모리를 3배로 늘려\nAdafactor는 **v를 행 합과 열 합으로만** 근사합니다',
  head: 'm × n 행렬의 2차 moment V를 m + n개 숫자로 들고 다니려면?',
  rows: [[tex(String.raw`V \in \mathbb{R}^{m\times n}:\ \ \class{am}{mn}\text{개}\qquad(\text{Adam의 } v)`), 0, 90],
    [tex(String.raw`\class{dl_m_1}{R} = \class{dl_m_n}{V}\;\class{dl_n_1}{\mathbf{1}_n},\hspace{3.2em} \class{dl_1_n}{C} = \class{dl_1_m}{\mathbf{1}_m^\top}\; \class{dl_m_n}{V},\hspace{3.2em} \class{dl_m_n}{\hat V} = \frac{\class{dl_m_1}{R}\;\class{dl_1_n}{C}}{\mathbf{1}_m^\top R}\qquad \underbrace{\text{rank-1 최적 근사}}_{\text{I-divergence, Lemma 1}}`), 1, 160],
    [tex(String.raw`\class{dl_m_1}{R_t} = \hat\beta_{2t} R_{t-1} + (1-\hat\beta_{2t})\,\class{dl_m_n}{(G_t^{2})}\class{dl_n_1}{\mathbf{1}_n}\qquad \underbrace{\text{합은 선형이라 EMA와 교환}}_{C_t\text{도 같음}}`), 2, 160],
    [tex(String.raw`\text{상태}:\ mn \to \class{g}{m + n},\qquad \beta_1 = 0\ (\text{momentum 없음})`), 3, 90]],
  z: 24, top: 84, x: 84, cues: [],
  nar: [['p', 'Adam은 "keeps two additional values for each parameter, tripling the memory requirements"이고 "memory usage becoming an important constraint on model size". momentum을 끄면(β₁ = 0) warmup 없는 Transformer가 <b class="am">BLEU 0.1</b>로 무너짐(β₁ = 0.9면 23.1)'],
    ['i', 'V의 rank-1 최적 근사(I-divergence)는 <b class="g">행 합과 열 합만으로</b> 표현되고, 합은 선형이라 EMA와 바꿔 쓸 수 있음("the row sums of the moving average equal the moving average of the row sums")']],
  foot: foot(paper('Adafactor: Adaptive Learning Rates with Sublinear Memory Cost', 2018, '1804.04235') + ' Abstract, §1, §3 Lemma 1, Alg.4~6, Table 2 (A) · (B). ' + tex(String.raw`\hat\beta_{2t} = 1 - t^{-0.8}`) + '.') });
{
  /* 원리 장: Adam의 원소별 V 대 Adafactor의 행 · 열 합 복원(예시 M0). 막대는 이 장 비용 카드의 4096 × 4096 상태 메모리 계산 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), at = (s) => '<g transform="translate(24,10)">' + s + '</g>';
  const V = M0.map((r) => r.map((v) => v * v)), R = V.map((r) => r.reduce((a, b) => a + b, 0)), C = V[0].map((_, j) => V.reduce((a, r) => a + r[j], 0)), tot = R.reduce((a, b) => a + b, 0);
  const Vh = R.map((r) => C.map((c) => r * c / tot));
  const B1 = at(MXF(0, 40, V, { cw: 66, ch: 46, z: 17, max: 4, c: SUB, dp: 2, lab: ['V = M0', tex(String.raw`^{\circ 2}`), ' (Adam: 12개)'], lc: 'amber' })) + lt(270, '2차 moment v를 원소마다 저장', 'ink', 20) + lt(302, 'momentum m도 원소마다: 상태 두 벌');
  const A1 = at(MXF(0, 40, R.map((v) => [v]), { cw: 70, ch: 46, z: 17, max: 7, c: NEW, dp: 2, lab: '행 합 R', lc: 'g' }) + MXF(100, 40, [C], { cw: 66, ch: 46, z: 17, max: 7, c: NEW, dp: 2, lab: '열 합 C', lc: 'g' })
      + AR(310, 130, 380, 130, 'var(--mute)', 3) + T(345, 116, '복원', { z: 15, b: 700, c: 'mute' })
      + MXF(400, 40, Vh, { cw: 66, ch: 46, z: 17, max: 4, c: 'var(--ink)', dp: 2, lab: ['복원 ', tex(String.raw`\hat V = RC/\mathbf{1}^\top R`)] }))
    + lt(270, '행 합 4개 · 열 합 3개만 저장, momentum 끔', 'g', 20) + lt(302, '큰 칸은 거의 그대로: 4.00 → 3.87') + lt(334, '작은 칸은 어긋남: 0.25 → 0.01');
  principle({ part: 'p2', sub: 'Adafactor: 행 · 열 합으로 복원한 V', short: 'Adafactor 그림',
    title: 'v 12개 대신 행 합 4개 · 열 합 3개만 두면\n**큰 칸은 거의 그대로, 작은 칸은 어긋나게** 복원됩니다', metric: '상태 메모리 (4096 × 4096)',
    B: { h: 'Adam: v와 m을 원소마다', fig: B1, v: 33.6, t: '33.6M' }, A: { h: 'Adafactor: 행 · 열 합만', fig: A1, v: .008192, t: '8,192' },
    keep: '번역 품질은 비슷합니다: warmup이 있을 때 BLEU Adam 25.4, Adafactor 25.0(Table 2)',
    foot: foot('예시: M0의 원소 제곱을 V로 둠(EMA를 끈 극한). R = 행 합, C = 열 합, ' + tex(String.raw`\mathbf{1}^\top R = 12.74`) + '. 값은 직접 계산. 막대는 W 하나의 상태 원소 수: ' + tex(String.raw`2\cdot 4096^2 \approx 33.6\text{M}`) + ', ' + tex(String.raw`4096 + 4096 = 8192`) + '이고 0에서 시작. 같이 넣은 안정화: update clipping(RMS(U)가 d를 넘으면 잘라 냄), 상대 step(weight RMS에 비례).') });
}
{
  const R = [['설정 (Table 2)', 'momentum · 2차 moment', 'warmup', 'warmup 없음'],
    ['(B) Adam', 'β₁ = 0.9 · 전체', '25.4', '23.1'], ['(A) momentum 끔', 'β₁ = 0 · 전체', '25.6', '0.1'], ['(C) factored', 'β₁ = 0 · 행 · 열 합', '25.4', '0.2'],
    ['(J) + clipping d = 1', 'β₁ = 0 · 행 · 열 합', '25.6', '22.4'], ['(O) Adafactor', '+ ' + tex(String.raw`1 - t^{-0.8}`) + ' · 상대 step', '25.0', '25.5']];
  evid({ part: 'p2', sub: 'Adafactor: 근거', short: 'Adafactor 근거',
    title: 'momentum을 끄고 행 · 열 합만 두면 warmup 없이 0.2이고\n**clipping · 상대 step을 더하면 25.5**입니다',
    body: table(120, 352, [320, 360, 180, 200], R, 72, 20, (i, j) => (i === 5 && j === 3) || (i === 3 && j === 1), .2)
      + cardS({ x: 120, y: 820, w: 1140, h: 120, d: .3 }, inner(40, 36, 1060, 19, 'Transformer WMT\'14 En→De, 100k step, newstest2013 dev BLEU. 본문 §4.1의 "23.6 vs. 23.4"는 표의 (A) · (B) 25.6 / 25.4와 어긋나 표 값을 씀', 'b5 m')),
    nar: [['e', '통제 비교(Table 2, warmup 있음 / 없음): Adam 25.4 / 23.1, momentum을 끄고 행 · 열 합만 두면 25.4 / <b class="am">0.2</b>, clipping d = 1을 더하면 25.6 / 22.4, 상대 step까지 쓴 Adafactor 25.0 / <b class="g">25.5</b>'],
      ['l', '"It is not clear whether relative step size has an affect on stability", 불안정 원인은 "supports our hypothesis … but does not prove it", 실험은 기계번역 한 과제. 원소별 2차 moment만 근사하므로 행 · 열 사이 상관은 여전히 쓰지 않음']],
    foot: foot(paper('Adafactor', 2018, '1804.04235') + ' §9.1 Table 1 · 2, §4.1, §5, §10. 4096 × 4096 상태: ' + tex(String.raw`2 \cdot 4096^2 \approx 33.6\text{M}`) + ', ' + tex(String.raw`4096 + 4096 = 8192`) + '.') });
}

/* ---------- PART 3 행렬 전처리 ---------- */
mapSlide(MAPCFG, 'p3', 3, '행렬 전처리 갈래는 원소별 v 대신\n**행 · 열 전처리기 L · R**을 씁니다', '행렬 지도');
drv({ part: 'p3', sub: 'Shampoo: 유도', short: 'Shampoo 유도', steps: 3,
  title: 'full-matrix AdaGrad는 mn × mn 전처리기라 쓸 수 없어\nShampoo는 **행과 열에 작은 전처리기를 따로** 둡니다',
  head: '좌표 사이 상관까지 쓰되 mn × mn 행렬을 피하려면?',
  rows: [[tex(String.raw`\text{full-matrix AdaGrad}:\ \ H \in \mathbb{R}^{mn\times mn}\quad \underbrace{\text{메모리 } m^2n^2,\ \text{계산 } O(m^3n^3)}_{\class{am}{\text{쓸 수 없음}}}`), 0, 130],
    [tex(String.raw`\class{dl_m_m}{L_t} = L_{t-1} + \class{dl_m_n}{G_t}\class{dl_n_m}{G_t^\top},\qquad \class{dl_n_n}{R_t} = R_{t-1} + \class{dl_n_m}{G_t^\top} \class{dl_m_n}{G_t}`), 1, 100],
    [tex(String.raw`\class{dl_m_n}{W_{t+1}} = W_t - \eta\, \class{dl_m_m}{\class{g}{L_t^{-1/4}}}\, \class{dl_m_n}{G_t}\, \class{dl_n_n}{\class{g}{R_t^{-1/4}}}\qquad \underbrace{= \class{dl_m.n_m.n}{(L^{1/4}\otimes R^{1/4})^{-1}}\class{dl_m.n_1}{\mathrm{vec}(G)}}_{\text{Kronecker 전처리}}`), 2, 165],
    [tex(String.raw`L_0 = \epsilon I_m,\ R_0 = \epsilon I_n,\qquad \text{메모리 } \class{g}{m^2 + n^2}`), 3, 90]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'full-matrix AdaGrad는 mn × mn 전처리기라 메모리 ' + tex(String.raw`m^2n^2`) + ', 계산 ' + tex(String.raw`O(m^3n^3)`) + '이어서 "<b class="am">rarely used in practice</b> due to the prohibitive memory and runtime requirements"이고, 대각 근사(AdaGrad · Adam)는 좌표 사이 상관을 버림'],
    ['i', '파라미터의 행렬 구조를 살려 <b class="g">행과 열에 작은 full 전처리기를 따로</b> 두면, 그 갱신이 Kronecker 전처리와 같아 full-matrix AdaGrad를 ' + tex(String.raw`m^2 + n^2`) + ' 메모리로 근사함']],
  foot: foot(paper('Shampoo: Preconditioned Stochastic Tensor Optimization', 2018, '1802.09568') + ' §1.1, §1.2, Algorithm 1. ⊗: Kronecker 곱.') });
{
  /* 누적 없는 Shampoo: L = MMᵀ, R = MᵀM이면 L^{-1/4} M R^{-1/4} = U Σ^{-1/2} Σ Σ^{-1/2} Vᵀ = UVᵀ */
  const SHs = [S0, S0.map((x) => x / Math.sqrt(x * x + 1)), S0.map((x) => x / Math.sqrt(x * x + .01)), S0.map(() => 1)];
  const lab = ['M0 (SGD)', 'ε = 1', 'ε = 0.01', '누적 없음 (ε → 0)'];
  let s = '';
  SHs.forEach((v, i) => { s += SVB(40 + i * 250, 40, v, { bw: 40, gp: 16, h: 220, max: 4, c: i ? SUB : 'var(--ink)', one: 1, dp: 2 }) + T(40 + i * 250 + 76, 310, lab[i], { z: 18, b: 800, c: i ? 'amber' : 'ink' }); if (i) s += AR(40 + i * 250 - 70, 150, 40 + i * 250 - 22, 150, 'var(--mute)', 2.5); });
  s += ML(40, 350, ['특이값마다 ', tex(String.raw`\sigma \to \sigma/\sqrt{\sigma^2+\epsilon}`), ': ε가 작을수록 모두 1로 평탄'], { a: 'start', z: 18, b: 800, c: 'mute' });
  slides.push({ part: 'p3', sub: 'Shampoo: 특이값 평탄화', short: 'Shampoo 그림',
    title: '한 step만 보면 Shampoo는 큰 특이값을 누르고 작은 값을 키워\n**ε가 작을수록 모든 방향을 같은 크기로** 폅니다', cues: [],
    foot: foot('예시: M0 하나만 누적(' + tex(String.raw`L = MM^\top + \epsilon I`) + ', ' + tex(String.raw`R = M^\top M + \epsilon I`) + ')이면 ' + tex(String.raw`L^{-1/4} M R^{-1/4} = U\,\mathrm{diag}\big(\sigma/\sqrt{\sigma^2+\epsilon}\big)V^\top`) + '. 실제 Shampoo는 step마다 누적해 이 극한에서 멀어짐. 값은 직접 계산.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'M0에 Shampoo 전처리를 걸면 특이값은?' }, svk(40, 90, 1060, 380, 1.05, s))
      + COST(1325, 352, 475, '비용 (W 하나)', [['상태', tex(String.raw`2mn`) + ' (Adam)', tex(String.raw`m^2 + n^2`)], ['추가 계산', '원소별', '역 4제곱근'], ['역근 주기', '', '20~100 step마다']], .4)
      + cardS({ x: 1325, y: 652, w: 475, h: 288, d: .5, head: '실무 처방' }, inner(30, 86, 415, 19, '한 차원이 약 1200을 넘으면 그 차원은 대각 Shampoo', 'b5') + hr(170) + inner(30, 190, 415, 19, '텐서(층) 사이 상관은 무시', 'b5')) });
}
{
  const R = [['step / s (K40, batch 128)', 'SGD', 'Adam', 'AdaGrad', 'Shampoo'], ['CIFAR-10 ResNet-32', '2.184', '2.184', '2.197', '2.151'], ['CIFAR-10 Inception', '3.638', '3.667', '3.682', '3.506'],
    ['CIFAR-100 ResNet-55', '1.210', '1.203', '1.210', '1.249'], ['LM1B Attention', '4.919', '4.871', '4.908', '3.509']];
  evid({ part: 'p3', sub: 'Shampoo: 근거', short: 'Shampoo 근거',
    title: '통제 비교 없이 수렴은 그림으로만 보였고\n**표에 남은 수치는 step 속도뿐**입니다',
    body: table(120, 352, [360, 170, 170, 170, 200], R, 72, 20, (i, j) => j === 4 && i > 0, .2)
      + cardS({ x: 120, y: 760, w: 1150, h: 180, d: .3 }, inner(40, 36, 1070, 19, '실험 조건: 기존 TensorFlow 코드에서 optimizer만 교체, batch 128. CIFAR는 optimizer마다 학습률 10개 탐색, LM1B는 Shampoo만 기본 η = 1.0', 'b5 m')),
    nar: [['e', '<b class="am">통제 비교 없음</b>(수렴 결과가 그림에만 있음). 표 수치는 step 속도(K40)뿐: ResNet-32 SGD · Adam 2.184 대 Shampoo 2.151 step/s, LM1B Adam 4.871 대 3.509'],
      ['l', '역 4제곱근을 "once in every 20–100 steps"만 다시 계산하고, 수렴 보장은 convex뿐. SOAP이 "additional hyperparameters and computational overhead"를, Muon 블로그가 "higher wallclock and FLOP overhead due to the usage of inverse-fourth roots"를 문제로 받음']],
    foot: foot(paper('Shampoo', 2018, '1802.09568') + ' §5, §6 Table 1, Fig.2~4. 후속은 arXiv:2409.11321 Abstract, ' + ref('Muon 블로그', 'https://kellerjordan.github.io/posts/muon/') + ' Shampoo 절.') });
}
drv({ part: 'p3', sub: 'SOAP: 유도', short: 'SOAP 유도', steps: 3,
  title: 'Shampoo의 고유분해를 드물게 하면 성능이 떨어져\nSOAP은 **고유기저 안에서 Adam을 매 step** 돌립니다',
  head: '비싼 기저는 가끔, 싼 2차 moment는 매 step 갱신하려면?',
  rows: [[tex(String.raw`\text{Claim 1}:\ \ \text{Shampoo}_{1/2} = \text{Shampoo 고유기저 } (Q_L, Q_R)\text{에서 돌린 Adafactor}`), 0, 100],
    [tex(String.raw`\class{dl_m_n}{G'} = \class{dl_m_m}{\class{g}{Q_L^\top}}\;\; \class{dl_m_n}{G}\;\; \class{dl_n_n}{\class{g}{Q_R}}\qquad \underbrace{\text{회전}}_{Q:\ L, R\text{의 고유벡터}}`), 1, 150],
    [tex(String.raw`N' = \mathrm{Adam}(G';\ M, V)\ \text{매 step},\qquad \class{dl_m_n}{N} = \class{dl_m_m}{Q_L} \class{dl_m_n}{N'} \class{dl_n_n}{Q_R^\top}\ (\text{역회전})`), 2, 130],
    [tex(String.raw`t \bmod \class{g}{f} = 0\text{일 때만 } Q_L, Q_R \leftarrow \text{power iteration 1회} + \text{QR}`), 3, 100]],
  z: 24, top: 84, x: 84, cues: [],
  nar: [['p', 'Shampoo는 Adam보다 "additional hyperparameters and computational overhead"이고, 비용을 줄이려 고유분해를 덜 자주 하면 "<b class="am">leads to performance degradation that worsens with this frequency</b>". 동기로 AlgoPerf에서 Shampoo가 wall-clock 28%를 줄인 결과를 인용'],
    ['i', '지수 1/2 Shampoo는 Shampoo 고유기저에서 돌리는 Adafactor와 같으므로(Claim 1), <b class="g">기저는 가끔만 갱신하고 2차 moment는 그 기저 안에서 Adam처럼</b> 매 step 갱신하면 됨']],
  foot: foot(paper('SOAP: Improving and Stabilizing Shampoo using Adam', 2024, '2409.11321') + ' Abstract, §1, Claim 1, §4, Alg.3 · 4. 1D 층과 큰 차원(embedding · head)은 회전 없음. 추가 하이퍼파라미터는 f 하나.') });
{
  const g = T(0, 20, 'AdamW 대비 감소 (360m · 660m, batch 2m token, f = 10)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(260, 44, 640, 40, 40, 0, 50, NEW, '반복 수', '40% 이상') + hb(260, 96, 640, 40, 35, 0, 50, NEW, 'wall-clock', '35% 이상')
    + T(0, 190, 'Shampoo 대비 감소', { a: 'start', z: 18, b: 800, c: 'mute' }) + hb(260, 210, 640, 40, 20, 0, 50, 'var(--soft2)', '반복 · wall-clock', '약 20%')
    + T(0, 306, 'batch 256k, f = 80: AdamW 대비', { a: 'start', z: 18, b: 800, c: 'mute' }) + hb(260, 326, 640, 40, 25, 0, 50, 'var(--soft2)', '반복 수', '25% 이상') + hb(260, 378, 640, 40, 15, 0, 50, 'var(--soft2)', 'wall-clock', '15% 이상');
  evid({ part: 'p3', sub: 'SOAP: 근거', short: 'SOAP 근거',
    title: '같은 loss에 닿는 데 AdamW보다 반복이 40% 이상\n**wall-clock이 35% 이상 줄지만** 360m · 660m 결과입니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 최종 loss에 닿는 반복 · 시간' }, svk(60, 80, 980, 440, 1.05, g)),
    nar: [['e', '통제 비교: 360m · 660m, batch 2m token, Chinchilla 20배 token, f = 10에서 AdamW 대비 반복 <b class="g">40% 이상</b> · wall-clock 35% 이상, Shampoo 대비 둘 다 약 20% 감소(짧은 schedule run에 scaling law를 맞춰 산출). batch 256k, f = 80이면 25% · 15% 이상'],
      ['l', '"our study focuses on a relatively small scale compared to recent LLMs … this hypothesis remains to be validated". step당 overhead ' + tex(String.raw`m^3 + n^3 + 2m^2n + 2mn^2`) + '로 Shampoo보다 큼. Fantastic Pretraining Optimizers가 SOAP의 "1.4×" 주장을 문제로 받음']],
    foot: foot(paper('SOAP', 2024, '2409.11321') + ' Abstract, §5~§6.1 Fig.1~3, §7.3, §9. 후속은 arXiv:2509.02046 §2. 막대는 0에서 시작.') });
}

/* ---------- PART 4 직교화 ---------- */
mapSlide(MAPCFG, 'p4', 4, '직교화 갈래는 **momentum을 직교화**하고\nupdate 크기와 logit을 다듬습니다', '직교화 지도');
{
  /* 단위 구 그림: 2차원 gradient g = (2, 0.5)에 대해 L2 구는 −g/|g|, ∞ 구는 −sign(g)(꼭짓점) */
  const g = [2, .5], gn = Math.hypot(g[0], g[1]), cx = 150, cy = 170, r = 110;
  const ball = (x0, sq, c, lab, d) => (sq ? '<rect x="' + (x0 - r) + '" y="' + (cy - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" style="fill:' + c + ';fill-opacity:.1;stroke:' + c + ';stroke-width:2.5"/>'
      : '<circle cx="' + x0 + '" cy="' + cy + '" r="' + r + '" style="fill:' + c + ';fill-opacity:.1;stroke:' + c + ';stroke-width:2.5"/>')
    + AR(x0, cy, x0 + d[0] * r, cy - d[1] * r, c, 3.5) + dot(x0, cy, 'var(--ink)', 5) + T(x0, 330, lab, { z: 18, b: 800, c: c === NEW ? 'g' : 'ink' });
  const s = ball(cx, 0, 'var(--ink)', 'L2 구 → −g / ‖g‖ (SGD)', [-g[0] / gn, -g[1] / gn]) + ball(cx + 310, 1, 'var(--ink)', '∞ 구 → −sign(g) (Adam)', [-1, -1]);
  const m = SVB(0, 40, S0.map((v) => v / F0), { bw: 34, gp: 14, h: 150, max: 1.2, c: 'var(--ink)', one: 1 }) + T(68, 244, 'Frobenius 구', { z: 17, b: 800 })
    + SVB(200, 40, [1, 1, 1], { bw: 34, gp: 14, h: 150, max: 1.2, c: NEW, one: 1 }) + ML(268, 244, ['spectral 구 → ', tex(String.raw`UV^\top`)], { z: 17, b: 800, c: 'g' });
  evid({ part: 'p4', sub: 'Old Optimizer, New Norm: 통념과 반례', short: 'Anthology 통념',
    title: '통념: Adam · Shampoo는 근사 2차 방법입니다\n→ Anthology: **EMA를 끄면 노름별 steepest descent**입니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 gradient가 노름 구마다 어느 방향으로 가나?' }, inner(40, 84, 600, 18, '벡터 g = (2, 0.5)', 'b7 m') + svk(40, 120, 640, 340, .95, s)
      + inner(700, 84, 440, 18, '행렬 M0의 특이값 (step 크기 1로 맞춤)', 'b7 m') + svk(720, 150, 420, 250, 1, m)
      + src('통념(원문 Abstract): "Deep learning optimizers are often motivated through a mix of convex and approximate second-order theory"', 480)),
    nar: [['p', '수치로 든 문제는 없음. 대상은 Adam, Shampoo, Prodigy이고 "past methods do implicitly make decisions about norms, and in a <b class="am">somewhat haphazard manner</b>"라고 설계 근거를 문제로 듦'],
      ['i', 'EMA를 끄면 <b class="g">Adam은 ∞-norm, Shampoo는 spectral norm 아래의 steepest descent</b>("squarely first-order")가 되므로, 설계는 "어느 노름을 고르나"와 "step 크기를 얼마로 하나" 두 문제로 나뉨']],
    foot: foot(paper('Old Optimizer, New Norm: An Anthology', 2024, '2409.20325') + ' Abstract, Prologue, Prop.1 · 2 · 5. 왼쪽 두 구와 M0 특이값은 예시로 직접 그림.') });
}
{
  const R = [[tex(String.raw`\textbf{Prop.2}\quad \arg\min_{\Delta w}\ g^\top\Delta w + \tfrac{\lambda}{2}\|\Delta w\|_\infty^2 = -\tfrac{\|g\|_1}{\lambda}\,\mathrm{sign}(g)\ \ (\beta_1 = \beta_2 = 0\text{인 Adam})`), 100],
    [tex(String.raw`\textbf{Prop.5}\quad \text{spectral norm 아래 해}\ \ \class{dl_m_n}{\Delta W} = -\eta\, \class{g}{UV^\top}`), 100],
    [tex(String.raw`\text{누적 없는 Shampoo}:\ \class{dl_m_m}{(GG^\top)^{-1/4}}\, \class{dl_m_n}{G}\, \class{dl_n_n}{(G^\top G)^{-1/4}} = U\Sigma^{-1/2}\,\Sigma\,\Sigma^{-1/2}V^\top = \class{g}{UV^\top}`), 100],
    [tex(String.raw`\text{부록 A}:\ \class{dl_m_n}{X} \leftarrow 1.5X - 0.5\,\class{dl_m_n}{X}\class{dl_n_m}{X^\top} \class{dl_m_n}{X}\ \ \Rightarrow\ \ \text{특이값마다 } f(x) = 1.5x - 0.5x^3 \to 1`), 100]];
  let y = 84; const body = R.map((r) => { const h = inner(44, y, 1100, 23, KT(r[0]), 'b5 nw'); y += r[1]; return h; }).join('');
  const cu = nsRun(S0.map((v) => v / F0), Array(10).fill([1.5, -.5, 0]));
  evid({ part: 'p4', sub: 'Old Optimizer, New Norm: 근거', short: 'Anthology 근거',
    title: '누적 없는 Shampoo가 spectral norm 아래 최적 step과 같음을\n**실험 없이 명제와 증명으로만** 보였습니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '명제 셋이 잇는 것: sign · ' + tex(String.raw`UV^\top`) + ' · Newton-Schulz' }, body + src('M0의 가장 작은 특이값은 cubic 반복 ' + (cu.findIndex((s) => s[2] > .95)) + '회 뒤에 0.95를 넘음(' + cu.map((s) => s[2].toFixed(2)).slice(0, 8).join(' → ') + ' …)', 496)),
    nar: [['e', '<b class="am">통제 비교 없음</b>. 실험이 없고 명제와 증명(부록 B)만 있음'],
      ['l', '"nailing down the precise role of EMA is perhaps still an open problem", 노름 선택을 과학으로 만드는 일은 "beyond the scope". Muon 블로그가 이 논문을 Shampoo–직교화 연결과 NS 반복의 출처로 인용']],
    foot: foot(paper('Old Optimizer, New Norm', 2024, '2409.20325') + ' Prop.2 ~ 5, 식 (15) · (16), 부록 A 식 (36), 부록 B. 반복 횟수는 M0를 Frobenius 노름으로 나눠 직접 계산.') });
}
drv({ part: 'p4', sub: 'Muon: 유도', short: 'Muon 유도', steps: 3,
  title: '2D update는 거의 low-rank인데 Shampoo로 펴면 비싸서\nMuon은 **momentum을 Newton-Schulz로 직교화**합니다',
  head: '역행렬 없이 momentum 행렬을 ' + tex(String.raw`UV^\top`) + '에 가깝게 만들려면?',
  rows: [[tex(String.raw`M_t = \mu M_{t-1} + G_t,\qquad \text{Nesterov: } \mu M_t + G_t`), 0, 90],
    [tex(String.raw`X_0 = \frac{M}{\|M\|_F}\qquad \underbrace{\text{특이값을 } [0, 1]\text{로}}_{\mathrm{Ortho}(cM) = \mathrm{Ortho}(M)}`), 1, 140],
    [tex(String.raw`\class{dl_m_n}{X_{k+1}} = aX_k + b\,(\class{dl_m_n}{X_k}\class{dl_n_m}{X_k^\top})\class{dl_m_n}{X_k} + c\,(\class{dl_m_n}{X_k}\class{dl_n_m}{X_k^\top})^2\class{dl_m_n}{X_k}\qquad \underbrace{\varphi(\sigma) = a\sigma + b\sigma^3 + c\sigma^5}_{(a, b, c) = (3.4445,\ -4.7750,\ 2.0315)}`), 2, 150],
    [tex(String.raw`\class{dl_m_n}{W} \leftarrow W - \eta\, \class{dl_m_n}{X_5} \approx W - \eta\, \class{g}{UV^\top}\qquad(\text{2D hidden만, bf16})`), 3, 90]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'SGD-momentum과 Adam이 2D 파라미터에 내는 update는 "very high condition number … <b class="am">almost low-rank</b>". Shampoo로 펴면 역 4제곱근 때문에 "higher wallclock and FLOP overhead"가 들고 역근 반복은 float32가 필요. 이론 동기는 "descending from Bernstein & Newhouse (2024)"'],
    ['i', 'momentum 행렬을 <b class="g">직교화하면</b> update를 지배하는 소수 방향에 눌려 있던 "rare directions"가 커짐(블로그 스스로 "We speculate"). 직교화는 역행렬 없이 bf16 Newton-Schulz 몇 번으로 근사됨']],
  foot: foot('Keller Jordan, ' + ref('"Muon: An optimizer for hidden layers in neural networks"', 'https://kellerjordan.github.io/posts/muon/') + ', 블로그, 2024-12-08: Why orthogonalize, Definition, Tuning, Shampoo 절. embedding · head · 스칼라 · 벡터 파라미터는 AdamW.') });
{
  const run = nsRun(S0.map((v) => v / F0), Array(5).fill(NSK)), x0 = 70, gw = 170, h = 260, Y = (v) => 40 + h - v / 1.4 * h;
  let s = '<rect x="' + (x0 - 20) + '" y="' + Y(1.3).toFixed(1) + '" width="' + (gw * 6 - 10) + '" height="' + (Y(.7) - Y(1.3)).toFixed(1) + '" style="fill:' + NEW + ';fill-opacity:.1"/>'
    + T(x0 + gw * 6 - 24, Y(1.3) - 8, '[0.7, 1.3]이면 충분(블로그)', { a: 'end', z: 16, b: 700, c: 'g' });
  run.forEach((sv, k) => { s += SVB(x0 + k * gw, 40, sv, { bw: 30, gp: 12, h, max: 1.4, c: k ? NEW : 'var(--ink)', dp: 2, vz: 13 }) + T(x0 + k * gw + 57, 40 + h + 30, k ? 'NS ' + k + '회' : '시작', { z: 17, b: 800, c: k ? 'g' : 'ink' }); });
  const ph = (x) => phi(x, NSK), X2 = (x) => 30 + x / 1.2 * 340, Y2 = (v) => 220 - v / 1.4 * 190;
  const cv = axes(30, 30, 340, 190, [[0, '0'], [.6, '0.6'], [1.2, '1.2']], [[0, '0'], [1, '1']], X2, Y2, 'x', 'φ(x)') + poly([...Array(61).keys()].map((k) => [X2(k / 50), Y2(Math.max(0, ph(k / 50)))]), NEW, 3) + poly([[X2(0), Y2(0)], [X2(1.2), Y2(1.2)]], 'var(--mute)', 1.5, true);
  slides.push({ part: 'p4', sub: 'Muon: NS 반복이 특이값을 모으는 모습', short: 'Muon 그림',
    title: 'NS 5회면 M0의 특이값 0.98 · 0.17 · 0.06이\n**' + run[5].map((v) => v.toFixed(2)).join(' · ') + '로 [0.7, 1.3] 안에** 모입니다', cues: [],
    foot: foot('예시: M0를 ' + tex(String.raw`\|M_0\|_F = 3.57`) + '로 나눈 특이값에 ' + tex(String.raw`\varphi(x) = 3.4445x - 4.7750x^3 + 2.0315x^5`) + '를 5번 적용(직접 계산). 추가 FLOP ' + tex(String.raw`\le Tm/B`) + ': NanoGPT ' + tex(String.raw`5\cdot 768/524288`) + ', Llama 405B ' + tex(String.raw`5\cdot 16384/16\text{M}`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'NS 반복마다 M0의 특이값은? (시간축 = 반복 횟수)' }, svk(30, 80, 1100, 380, 1.02, s))
      + COST(1325, 352, 475, '비용 (Adam 대비)', [['상태', 'm, v', 'm 하나'], ['추가 FLOP: NanoGPT', '', '0.7%'], ['추가 FLOP: 405B', '', '0.5%']], .4)
      + cardS({ x: 1325, y: 652, w: 475, h: 288, d: .5, head: 'NS 다항식' }, svk(60, 66, 400, 290, .75, cv)) });
}
{
  const g = T(0, 20, '같은 목표에 닿는 시간 (Muon 대 AdamW)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + T(0, 70, '1.5B, GPT-2 XL급 HellaSwag (8xH100-시간)', { a: 'start', z: 18, b: 800 }) + hb(220, 88, 640, 40, 13.3, 0, 15, 'var(--soft2)', 'AdamW', '13.3') + hb(220, 136, 640, 40, 10, 0, 15, NEW, 'Muon', '10')
    + T(0, 236, 'CIFAR-10 94% (A100-초)', { a: 'start', z: 18, b: 800 }) + hb(220, 254, 640, 40, 3.3, 0, 4, 'var(--soft2)', '이전 기록', '3.3') + hb(220, 302, 640, 40, 2.6, 0, 4, NEW, 'Muon', '2.6')
    + T(0, 400, 'NanoGPT speedrun(FineWeb val loss 3.28): 1.35배 (2024-10-15 기록)', { a: 'start', z: 20, b: 800, c: 'g' });
  evid({ part: 'p4', sub: 'Muon: 근거', short: 'Muon 근거',
    title: '1.5B를 GPT-2 XL 수준까지 AdamW 13.3시간 대신\n**8xH100 10시간에** 학습하지만 비교 곡선은 그림뿐입니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '블로그가 보고한 headline' }, svk(60, 84, 980, 440, 1.05, g)),
    nar: [['e', '통제 비교는 그림에만(1.5B Muon 대 AdamW, "Both optimizers have been tuned"). headline: 1.5B HellaSwag 도달 8xH100 <b class="g">10시간</b> 대 AdamW 13.3시간, CIFAR-10 94% 3.3 → 2.6 A100-초, NanoGPT speedrun 1.35배'],
      ['l', '"Will Muon scale to larger trainings? (e.g., 20B+ parameters for 1T+ tokens)", NS를 대규모 클러스터에 어떻게 분산하나, 미세조정 · RL에서도 되나. "<b class="am">I don\'t know the answers</b> to these questions." Moonlight가 첫 질문을 그대로 받음']],
    foot: foot(ref('Muon 블로그', 'https://kellerjordan.github.io/posts/muon/') + '(2024-12-08) Results, Remaining open questions. 후속은 arXiv:2502.16982 Abstract · §1. 막대는 0에서 시작.') });
}
drv({ part: 'p4', sub: 'Moonlight: 유도', short: 'Moonlight 유도', steps: 2,
  title: '규모를 키우면 Muon의 이득이 줄고 weight RMS가 커져\nMoonlight는 **decay를 넣고 update RMS를 AdamW에** 맞춥니다',
  head: '행렬 모양마다 다른 update 크기를 AdamW 하나에 맞추려면?',
  rows: [[tex(String.raw`\class{dl_A_B}{O} = \mathrm{NS}_5(\class{dl_A_B}{M}) \approx UV^\top\ \ \Rightarrow\ \ \mathrm{RMS}(O) = \sqrt{1/\max(A, B)}\qquad \underbrace{\text{행렬 모양마다 다름}}_{\text{Lemma 1}}`), 0, 140],
    [tex(String.raw`\class{dl_A_B}{W_t} = W_{t-1} - \eta_t\big(\class{g}{0.2\cdot \sqrt{\max(A, B)}}\cdot \class{dl_A_B}{O_t} + \class{g}{\lambda W_{t-1}}\big)\qquad \underbrace{\mathrm{RMS} = 0.2}_{\text{AdamW와 같은 } \eta, \lambda}`), 1, 140],
    [tex(String.raw`N = 5,\ \ \mu = 0.95,\ \ \text{embedding · LM head · RMSNorm은 AdamW}`), 2, 90]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'Muon 블로그의 질문 "how to effectively scale … billions of parameters trained with trillions of tokens"을 이어받음. decay가 없으면 "<b class="am">the performance gains diminish</b> when we scale up"이고 weight · 출력 RMS가 bf16 고정밀 범위를 넘음. update RMS가 모양마다 달라 dense MLP는 너무 작고 KV head 행렬은 너무 큼'],
    ['i', 'update RMS가 ' + tex(String.raw`\sqrt{1/\max(A,B)}`) + '이므로 <b class="g">' + tex(String.raw`\sqrt{\max(A,B)}`) + '로 상쇄해 AdamW의 RMS(0.2~0.4)에 맞추면</b> "Muon can directly reuse the learning rate and weight decay tuned for AdamW"']],
  foot: foot(paper('Muon is Scalable for LLM Training', 2025, '2502.16982') + ' §1, §2.2 Lemma 1, 식 (3) · (4). NS 계수는 ' + ref('블로그', 'https://kellerjordan.github.io/posts/muon/') + '와 같음.') });
{
  /* 원리 장: 모양별 직교화 update RMS(Muon) 대 0.2 · √max(A, B)를 곱한 RMS(Moonlight). 막대는 원문의 800M RMS 맞춤 ablation */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const SH = [['MLP', 1024, 4096], ['attention q', 1024, 1024], ['head별 KV', 512, 128]], rms = SH.map((q) => 1 / Math.sqrt(Math.max(q[1], q[2])));
  const rows = (k) => SH.map((q, i) => { const y = 56 + i * 76; return T(180, y + 24, q[0], { a: 'end', z: 18, b: 700 }) + dimsvg(300, y + 25, [String(q[1]), String(q[2])], 22, 'end')
    + (k ? hb(316, y, 400, 34, .2, 0, .25, NEW, '', '0.2') : hb(316, y, 400, 34, rms[i], 0, .25, SUB, '', rms[i].toFixed(4))); }).join('');
  const B2 = lt(30, 'Muon: 직교화 update의 RMS = 1 / √max(A, B)') + rows(0) + lt(300, 'dense MLP는 너무 작고 KV head는 너무 큼', 'ink', 20) + lt(332, '2.812는 Baseline: 모두 × 0.2 · √H, + decay');
  const A2 = lt(30, 'Moonlight: × 0.2 · √max(A, B)') + rows(1) + lt(300, '모두 0.2: AdamW의 학습률 · decay를 그대로 씀', 'g', 20) + lt(332, '+ weight decay λW');
  principle({ part: 'p4', sub: 'Moonlight: 모양마다 다른 update RMS', short: 'Moonlight 그림',
    title: '직교화 update의 RMS는 1 / √max(A, B)로 모양마다 달라\n**0.2 · √max(A, B)를 곱하면 모두 0.2**가 됩니다', metric: '800M val loss',
    B: { h: 'Baseline: 모두 × 0.2 · √H', fig: B2, v: 2.812, t: '2.812' }, A: { h: 'Moonlight: RMS를 AdamW에 맞춤', fig: A2, v: 2.789, t: '2.789' },
    keep: '800M(MLP [H, 4H]) · 4B token 시점, 배율만 바꿨습니다',
    foot: foot('예시 모양(hidden 1024). RMS = 1/√max(A, B): ' + tex(String.raw`1/\sqrt{4096} = 0.0156`) + ', ' + tex(String.raw`1/\sqrt{1024} = 0.0313`) + ', ' + tex(String.raw`1/\sqrt{512} = 0.0442`) + '. M0(4×3)는 √(3/12) = 0.5에서 × 0.2√4로 0.2. 막대는 원문의 800M ablation이고 0에서 시작.') });
}
{
  const R = [['같은 데이터 1.2T token', 'AdamW', 'Muon'], ['MMLU', '60.2', '60.4'], ['HumanEval', '29.3', '37.2'], ['MATH', '16.1', '19.8'], ['BBH', '45.3', '43.2']];
  evid({ part: 'p4', sub: 'Moonlight: 근거', short: 'Moonlight 근거',
    title: '같은 데이터 1.2T token에서 AdamW를 Muon으로 바꾸면\n**HumanEval 29.3 → 37.2**이고 BBH는 45.3 → 43.2입니다',
    body: table(120, 352, [420, 200, 200], R, 70, 21, (i, j) => j === 2 && i > 0 && i < 4, .2)
      + cardS({ x: 120, y: 744, w: 900, h: 196, d: .3 }, inner(40, 36, 820, 19, '800M, MLP ' + dimtag('H', '4H') + ', 4B token val loss: Baseline 2.812 → RMS 맞춤 <b class="g">2.789</b>(Table 1)', 'b5') + hr(100) + inner(40, 120, 820, 19, '399M~1.5B scaling law: Muon ' + tex(String.raw`2.506\,C^{-0.052}`) + ', AdamW ' + tex(String.raw`2.608\,C^{-0.054}`), 'b5'))
      + cardS({ x: 1045, y: 352, w: 255, h: 588, d: .35, cls: 'gl', head: '같은 loss에' }, inner(24, 120, 210, 46, '52%', 'b8 g') + inner(24, 200, 210, 19, 'Muon이 AdamW 대비 드는 학습 FLOPs (AdamW grid search)', 'b5')),
    nar: [['e', '통제 비교: (a) 800M에서 RMS 맞춤만 바꾸면 val loss 2.812 → 2.789. (b) 399M~1.5B scaling law에서 같은 loss에 "<b class="g">about 52% training FLOPs</b>". (c) 같은 데이터 1.2T token 중간 checkpoint(학습률 decay 전)에서 Moonlight-A(AdamW) 대 Muon. decay 유무는 그림에만'],
      ['l', '"the suboptimal performance of models pretrained with AdamW when fine-tuned with Muon, and vice versa"(GSM8K: Muon → Muon SFT 68.0, AdamW → Muon SFT <b class="am">62.1</b>). Muon과 AdamW를 섞어 쓰는 문제도 남김']],
    foot: foot(paper('Muon is Scalable for LLM Training', 2025, '2502.16982') + ' Table 1 · 3 · 4 · 6, Fig.1a · 2, §5. C: 학습 compute.') });
}
drv({ part: 'p4', sub: 'Kimi K2 MuonClip: 유도', short: 'K2 유도', steps: 3,
  title: '규모를 키우자 Muon에서 attention logit이 1000을 넘어\nMuonClip은 **logit 대신 Wq · Wk를 head별로** 줄입니다',
  head: 'logit을 자르지 않고 그 원인인 weight 성장을 누르려면?',
  rows: [[tex(String.raw`S^h_{\max} = \frac{1}{\sqrt d}\max_{i,j} \class{dl_1_d}{Q^h_i} \class{dl_d_1}{K^{h\top}_j}\qquad \underbrace{\text{forward에서 이미 계산}}_{\text{batch 안 head } h\text{의 최대 logit}}`), 0, 140],
    [tex(String.raw`\gamma_h = \min\big(1,\ \tau / S^h_{\max}\big),\qquad \tau = 100`), 1, 90],
    [tex(String.raw`\text{MLA}:\ W^h_{qc}, W^h_{kc} \leftarrow \cdot\,\class{g}{\sqrt{\gamma_h}},\quad W^h_{qr} \leftarrow \cdot\,\class{g}{\gamma_h},\quad \text{공유 } k_R\ \text{그대로}`), 2, 100],
    [tex(String.raw`\text{Muon}\big(0.2\sqrt{\max(n,m)},\ \text{decay}\big)\ \text{뒤에 적용},\ \ \text{현재 step의 forward · backward는 그대로}`), 3, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', '<b class="am">Moonlight의 한계가 아니라 규모를 키우며 새로 관찰</b>: "exploding attention logits, an issue that occurs more frequently with Muon but less with AdamW". 9B 활성 · 53B MoE에서 최대 logit이 "quickly exceed a magnitude of 1000". soft-cap은 cap 전 QK 내적 증가를 못 막고, QK-Norm은 MLA에서 Key가 만들어지지 않아 못 씀'],
    ['i', 'logit 크기는 ' + tex(String.raw`W_qW_k^\top`) + '의 spectral norm이 정하므로, logit을 자르는 대신 <b class="g">update 직후 head별로 ' + tex(String.raw`W_q, W_k`) + '를 다시 스케일</b>해 원인인 weight 성장을 누름']],
  foot: foot(paper('Kimi K2: Open Agentic Intelligence', 2025, '2507.20534') + ' §2.1, Algorithm 1. q_C · k_C: head별 성분, q_R · k_R: 공유 rotary 성분. Moonlight는 효율 근거로만 인용.') });
{
  /* 원문 Fig.2의 모양만 옮긴 개념도(수치 곡선 아님): 왼쪽 vanilla Muon은 중규모 run에서 1000을 넘고, 오른쪽 MuonClip은 100에서 눌림 */
  const x0 = 70, w = 460, h = 260, y0 = 40;
  const A = axes(x0, y0, w, h, [[0, '0'], [7500, '7.5k'], [15000, '15k']], [[0, '0'], [500, '500'], [1000, '1000']], (t) => x0 + t / 15000 * w, (v) => y0 + h - v / 1200 * h, 'step (중규모 run)', 'max logit');
  const van = poly([...Array(31).keys()].map((k) => { const t = k * 500; return [x0 + t / 15000 * w, y0 + h - Math.min(1180, 30 + 1150 * Math.pow(t / 15000, 1.6)) / 1200 * h]; }), SUB, 3.5);
  const x1 = 660, B2 = axes(x1, y0, w, h, [[0, '0'], [70000, '70k'], [200000, '200k']], [[0, '0'], [50, '50'], [100, '100']], (t) => x1 + t / 200000 * w, (v) => y0 + h - v / 120 * h, 'step (Kimi K2 전체)', 'max logit');
  const clip = poly([...Array(41).keys()].map((k) => { const t = k * 5000, v = t < 70000 ? Math.min(100, 20 + 80 * t / 20000) : 100 - 40 * (t - 70000) / 130000; return [x1 + t / 200000 * w, y0 + h - v / 120 * h]; }), NEW, 3.5);
  const s = A + van + T(x0 + 16, y0 + 24, 'vanilla Muon: 1000 초과', { a: 'start', z: 18, b: 800, c: 'amber' }) + B2 + clip + L(x1 + 70000 / 200000 * w, y0, x1 + 70000 / 200000 * w, y0 + h, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5')
    + T(x1 + 70000 / 200000 * w - 8, y0 + 24, 'τ = 100에서 눌림', { a: 'end', z: 17, b: 800, c: 'g' }) + T(x1 + 70000 / 200000 * w + 8, y0 + 24, '70k 뒤 clip 꺼짐', { a: 'start', z: 17, b: 800, c: 'mute' });
  slides.push({ part: 'p4', sub: 'Kimi K2: 학습 step에 따른 max logit', short: 'K2 그림',
    title: 'vanilla Muon의 max logit은 1000을 넘고\n**MuonClip은 τ = 100에서 눌린 뒤 스스로 꺼집니다**', cues: [],
    foot: foot('원문 Fig.2의 모양만 옮긴 개념도(곡선 값은 읽지 않음). 왼쪽은 9B 활성 · 53B MoE 중규모 run, 오른쪽은 Kimi K2 전체 학습. arXiv:2507.20534 §2.1 Fig.2, Self-deactivation 문단.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '학습이 진행하며 head의 최대 logit은? (개념도)' }, svk(30, 84, 1160, 380, .96, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, cls: 'gl', head: 'Muon에서 더 잦은 이유 (가설)' }, inner(30, 92, 415, 20, 'Muon update는 특이값이 모두 같은 full-rank라 weight 특이벡터가 update와 정렬되기 쉬움', 'b5') + hr(250)
        + inner(30, 274, 415, 20, tex(String.raw`q_i \cdot k_j = (x_iW_q)\cdot(x_jW_k)`) + ': "The product ' + tex(String.raw`W_qW_k^\top`) + ' squares the spectral norm"', 'b5') + inner(30, 460, 415, 18, '원문 부록 E: "We give our hypothesis below"', 'b5 m')) });
}
{
  const s = T(0, 20, 'QK-Clip이 걸린 기간 (Kimi K2, 15.5T token)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + '<rect x="0" y="44" width="300" height="56" rx="8" style="fill:' + NEW + ';fill-opacity:.8"/>' + T(150, 80, '처음 70k step', { z: 20, b: 800, c: 'bg' })
    + '<rect x="306" y="44" width="680" height="56" rx="8" style="fill:var(--soft2)"/>' + T(646, 80, '70k step 이후: clip 비활성', { z: 19, b: 700 })
    + T(0, 140, 'head의 12.7%가 한 번 이상 clip', { a: 'start', z: 20, b: 800, c: 'g' })
    + T(0, 230, '작은 규모 통제 비교: 활성 0.5B · 총 3B MoE', { a: 'start', z: 18, b: 600, c: 'mute' })
    + T(0, 276, 'vanilla Muon 대 MuonClip(τ = 30)', { a: 'start', z: 20, b: 600 }) + T(0, 316, 'loss 곡선 차이 "negligible"(그림에만) · downstream 유의한 저하 없음(수치 없음)', { a: 'start', z: 19, b: 700 })
    + T(0, 390, '9B 규모의 QK-Clip 유무 비교: 없음', { a: 'start', z: 19, b: 600, c: 'amber' });
  evid({ part: 'p4', sub: 'Kimi K2 MuonClip: 근거', short: 'K2 근거',
    title: '활성 0.5B MoE에서 τ = 30으로 세게 잘라도 loss가 같고\n**15.5T token 학습에 loss spike가 없었습니다**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'clip이 학습을 해치지 않고 폭발만 막나?' }, svk(60, 90, 1000, 420, 1.04, s)),
    nar: [['e', '통제 비교(작은 규모): 활성 0.5B · 총 3B MoE에서 vanilla Muon 대 MuonClip(τ = 30)은 "negligible effects on the loss curve"(그림에만), downstream "no statistically significant degradation". 9B 유무 비교는 없음. headline: 15.5T token "<b class="g">zero loss spike</b>", 처음 70k step에 head 12.7%가 clip'],
      ['l', 'optimizer 한계 서술은 없고 원인 설명은 "We give our hypothesis below". clip은 logit이 커진 뒤 weight를 줄이는 <b class="am">사후 처방</b>. 후속 DeepSeek-V4는 query · KV RMSNorm으로 QK-Clip 없이 logit 폭발을 막았다고 씀']],
    foot: foot(paper('Kimi K2', 2025, '2507.20534') + ' 부록 D Fig.12, §2.1 Fig.2 · 3, 부록 E. 후속은 arXiv:2606.19348 §2.4.') });
}
{
  const ks = Array(8).fill(NSK).concat([NSB, NSB]), run = nsRun(S0.map((v) => v / F0), ks), x0 = 60, gw = 98, h = 250, Y = (v) => 40 + h - v / 1.4 * h;
  let s = '<rect x="' + (x0 + 8.5 * gw) + '" y="30" width="' + (2.5 * gw) + '" height="' + (h + 20) + '" rx="8" style="fill:' + NEW + ';fill-opacity:.1"/>'
    + T(x0 + 4.5 * gw, 20, '앞 8회: (3.4445, −4.7750, 2.0315)', { z: 17, b: 800, c: 'amber' }) + T(x0 + 9.7 * gw, 20, '뒤 2회: (2, −1.5, 0.5)', { z: 17, b: 800, c: 'g' });
  run.forEach((sv, k) => { s += SVB(x0 + k * gw, 40, sv, { bw: 22, gp: 6, h, max: 1.4, c: k > 8 ? NEW : k ? SUB : 'var(--ink)', nov: 1, one: k === 10 ? 1 : 0 }) + T(x0 + k * gw + 36, 40 + h + 28, k ? String(k) : '시작', { z: 16, b: 800, c: k > 8 ? 'g' : 'mute' }); });
  s += T(x0, 40 + h + 64, '8회 뒤 ' + run[8].map((v) => v.toFixed(2)).join(' · '), { a: 'start', z: 18, b: 800, c: 'amber' }) + T(x0 + 11 * gw, 40 + h + 64, '10회 뒤 ' + run[10].map((v) => v.toFixed(2)).join(' · '), { a: 'end', z: 18, b: 800, c: 'g' });
  slides.push({ part: 'p4', sub: 'DeepSeek-V4 Muon: 막힌 지점과 2단계 NS', short: 'V4 문제',
    title: '원문은 Muon 채택 이유를 빠른 수렴 · 안정성으로만 들고\nV4는 **NS 10회를 빠른 8회 + 정밀 2회로** 나눕니다', cues: [],
    foot: foot('예시: M0 특이값(Frobenius 노름으로 나눔)에 V4의 계수 순서를 그대로 적용(직접 계산). 뒤 2회 계수 (2, −1.5, 0.5)는 ' + ref('Muon 블로그', 'https://kellerjordan.github.io/posts/muon/') + '의 기본 계수와 같음. ' + paper('DeepSeek-V4', 2026, '2606.19348') + ' §2.4 식 (28), Algorithm 1.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'NS 반복마다 M0의 특이값은? (시간축 = 반복 횟수)' }, svk(20, 84, 1140, 380, 1, s))
      + NC(1325, 352, 475, 588, [['p', '<b class="am">원문에 앞 방법의 한계로 든 동기 없음</b>. Muon 채택 이유는 "due to its faster convergence and improved training stability"뿐이고 Jordan 2024와 Liu 2025(Moonlight)를 인용'],
        ['i', '빠른 계수로 특이값을 1 근처로 모은 뒤("drive rapid convergence") <b class="g">정밀 계수로 1에 고정</b>("stabilize the singular values precisely at 1"). logit 폭발은 optimizer 쪽 clip이 아니라 attention 구조(query · KV RMSNorm)로 막음']]) });
}
{
  const R = [['모듈', 'optimizer', '설정'], ['나머지 모든 행렬 (attention · MoE 등)', 'Muon', 'Nesterov, μ = 0.95, decay 0.1, update RMS 0.18'], ['embedding · prediction head', 'AdamW', 'β = (0.9, 0.95), ε = ' + tex(String.raw`10^{-20}`) + ', decay 0.1'],
    ['mHC static bias · gating', 'AdamW', '§2.4에만 명시(§4.2.2 목록에는 없음)'], ['모든 RMSNorm weight', 'AdamW', ''], ['QK-Clip', '쓰지 않음', 'query · KV에 RMSNorm']];
  evid({ part: 'p4', sub: 'DeepSeek-V4 Muon: 근거', short: 'V4 근거',
    title: 'AdamW 대비 · 0.18 · 2단계 NS의 ablation 없이\n**Flash 32T · Pro 33T token을 Muon으로** 학습했습니다',
    body: table(120, 352, [440, 170, 540], R, 74, 19, (i, j) => j === 1 && i === 1, .2)
      + cardS({ x: 120, y: 820, w: 1190, h: 120, d: .3 }, inner(40, 30, 1110, 19, '"we do not employ the QK-Clip technique (Liu et al., 2025)": QK-Clip을 Moonlight로 인용함. QK-Clip은 Kimi K2(원문 참고문헌 Bai et al., 2025a)에서 나옴', 'b5 m')),
    nar: [['e', '<b class="am">통제 비교 없음</b>. AdamW 대비, update RMS 0.18, 2단계 NS의 ablation이 없음. headline: Flash 32T · Pro 33T token 학습(warmup → 상수 → 끝에서 cosine decay)'],
      ['l', 'Muon 자체 한계는 적지 않음. loss spike는 "consistently tied to outliers in the MoE layers", 대응책(Anticipatory Routing, SwiGLU Clamping)은 "their underlying principles remain insufficiently understood". 0.18을 고른 근거는 원문에 없음']],
    foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + ' §2.4, §4.2.2, §4.2.3, §6. 0.18은 "for reutilization of the AdamW learning rate"라고만 씀.') });
}

/* ---------- PART 5 학습률 스케일링 · 재평가 ---------- */
mapSlide(MAPCFG, 'p5', 5, '학습률 스케일링 갈래는 **폭과 일정에 따른 학습률**을\n정하고 비교를 다시 잽니다', '스케일링 지도');
{
  /* 개념도: 폭별 loss–log₂(LR) 곡선. SP는 폭이 커질수록 최소점이 왼쪽으로, μP는 같은 자리(원문 Fig.1 · 3의 모양만) */
  const Wd = [256, 1024, 8192], x0 = 50, w = 430, h = 250, y0 = 40, X = (x) => x0 + (x + 14) / 10 * w, Yl = (v) => y0 + h - (v - .5) / 1.6 * h;
  const panel = (dx, opt, lab, c) => { let s = axes(x0 + dx, y0, w, h, [[-14, '2⁻¹⁴'], [-9, '2⁻⁹'], [-4, '2⁻⁴']].map((q) => [q[0], '']), [], (x) => X(x) + dx, Yl, 'log₂ 학습률 →', 'loss').replace('log₂ 학습률 →', '학습률 (로그 축) →');
    Wd.forEach((wd, i) => { const k = Math.log2(wd / 256), xs = opt(k), base = 1.2 - .18 * k / 5 * 3;
      s += poly([...Array(41).keys()].map((q) => { const x = -14 + q / 4; return [X(x) + dx, Yl(Math.min(2.1, base + .045 * Math.pow(x - xs, 2)))]; }), i === 2 ? c : 'var(--mute)', i === 2 ? 3.5 : 2.5) + dot(X(xs) + dx, Yl(base), i === 2 ? c : 'var(--mute)', 6)
        ; });
    return s + T(x0 + dx + w / 2, 20, lab, { z: 19, b: 800, c: c === NEW ? 'g' : 'amber' }) + T(x0 + dx + w / 2, y0 + h + 84, '회색: 폭 256 · 1024, 색: 폭 8192', { z: 15, b: 700, c: 'mute' }); };
  const s = panel(0, (k) => -7 - .66 * k, 'SP: 폭이 커지면 최적점이 이동', SUB) + panel(540, () => -9.5, 'μP: 최적점이 같은 자리', NEW);
  evid({ part: 'p5', sub: 'μP: 통념과 막힌 지점', short: 'μP 통념',
    title: '통념: 최적 하이퍼파라미터는 폭에 무관합니다\n→ μP: **SP에서 최적 LR은 폭을 따라 약 10배** 움직입니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '폭 256 · 1024 · 8192 모델의 loss–학습률 곡선 (개념도)' }, svk(30, 80, 1100, 350, 1, s)
      + src('통념(원문 §3): "a nontrivial fraction of papers in deep learning fixes all HPs when comparing against baselines, which reflects an assumption that the optimal HPs should be stable"', 470)),
    nar: [['p', '표준 파라미터화(SP)에서 MLP의 최적 학습률은 "<b class="am">shifts by roughly an order of magnitude</b> as the width increases from 256 to 8192". 그런데 많은 논문이 기준선과 같은 HP로 비교함(통념). 큰 모델에서 직접 튜닝하면 비용이 큼'],
      ['i', 'SP에서는 폭이 커질수록 층마다 update 속도가 어긋나(logit은 폭주, embedding은 거의 안 배움) 최적 HP가 움직이고, μP는 <b class="g">"all hidden activations update with the same speed in terms of width"</b>이도록 스케일해 최적 HP가 폭과 무관해짐']],
    foot: foot(paper('Tensor Programs V: Tuning Large Neural Networks via Zero-Shot Hyperparameter Transfer', 2022, '2203.03466') + ' §3 Fig.1 · 3, §5. 곡선은 원문 그림의 모양만 옮긴 개념도.') });
}
drv({ part: 'p5', sub: 'μP: 스케일 규칙', short: 'μP 유도', steps: 3,
  title: 'μP는 폭을 따라 output · hidden 층의 init과 학습률을 줄여\n**작은 proxy에서 찾은 HP를 그대로** 옮깁니다',
  head: 'Adam에서 폭(fan_in)이 커질 때 층마다 무엇을 줄이나? (Table 3)',
  rows: [[tex(String.raw`\text{SP}:\ \ \mathrm{Var}(W_0) \propto 1/\text{fan\_in},\qquad \text{Adam LR} = \eta\ \ (\text{모든 층})`), 0, 100],
    [tex(String.raw`\mu\text{P init}:\ \ \text{input · bias } 1/\text{fan\_in},\ \ \text{output } \class{g}{1/\text{fan\_in}^2},\ \ \text{hidden } 1/\text{fan\_in}`), 1, 100],
    [tex(String.raw`\mu\text{P Adam LR}:\ \ \text{input · bias } \eta,\ \ \text{output } \class{g}{\eta/\text{fan\_in}},\ \ \text{hidden } \class{g}{\eta/\text{fan\_in}},\ \ \text{attention } \class{dl_1_d}{q^\top} \class{dl_d_1}{k}/\class{g}{d}`), 2, 110],
    [tex(String.raw`\text{base width } n_0\text{에서 SP와 같음}\ \Rightarrow\ \text{작은 proxy에서 튜닝} \to \text{HP 복사}`), 3, 100]],
  z: 24, top: 84, cues: [],
  foot: foot(paper('Tensor Programs V', 2022, '2203.03466') + ' Table 3, 식 (3) · (4), Def.4.1, Alg.1. fan_in: 입력 차원(폭). Transformer는 attention을 ' + tex(String.raw`1/\sqrt d`) + ' 대신 1/d로 나눔.') });
{
  const R = [['IWSLT14 De-En (총 compute 1x)', 'HP 탐색', '25%', '50%', '75%', '100%'], ['1x에서 직접 튜닝', '5회', '33.62', '35.00', '35.35', '35.45'], ['0.25x proxy, SP 그대로', '64회', '발산', '', '', ''], ['0.25x proxy, μTransfer', '64회', '35.27', '35.33', '35.45', '35.53']];
  evid({ part: 'p5', sub: 'μP: 근거', short: 'μP 근거',
    title: '같은 총 compute에서 0.25x proxy로 옮긴 HP가\n**직접 튜닝보다 BLEU 중앙값 35.33 대 35.00**입니다',
    body: table(120, 352, [380, 140, 130, 130, 130, 130], R, 70, 20, (i, j) => i === 3 && j > 1, .2)
      + cardS({ x: 120, y: 690, w: 1180, h: 250, d: .3, head: 'GPT-3 6.7B: 약 40M proxy(폭 256)에서 튜닝, 비용 7%' }, inner(40, 84, 540, 20, 'val loss: μTransfer <b class="g">1.98</b> 대 재실행 2.03', 'b5') + inner(600, 84, 540, 20, 'LAMBADA 0-shot: 73.5 대 70.8', 'b5')
        + inner(40, 160, 1100, 19, '교란 요인: μP 모델만 FP32로 학습, 재실행 기준선은 실수로 absolute attention을 씀', 'b5 am')),
    nar: [['e', '통제 비교(IWSLT14, 총 compute 1x, 25 trial의 BLEU 백분위): 직접 튜닝 중앙값 35.00, 0.25x proxy에서 μTransfer <b class="g">35.33</b>, SP 그대로 옮기면 발산. GPT-3 6.7B는 튜닝 비용 7%로 val loss 1.98 대 2.03(교란 요인 있음)'],
      ['l', '"initialization does not transfer well across depth, and depth transfer generally still does not work for post-layernorm Transformers", "the optimal HP still shifts slightly for smaller models", dropout · weight decay는 "Not µTransferable". 학습 길이 전이는 Transformer에서 경험적으로만 확인']],
    foot: foot(paper('Tensor Programs V', 2022, '2203.03466') + ' Table 1 · 4, §7.3 Table 7, §6.1, §11. HP 탐색 횟수는 같은 총 compute 안의 표본 수.') });
}
{
  /* 학습률 곡선 예시: cosine(T = S)는 S마다 다른 곡선, WSD는 하나의 상수 구간에서 40N · 60N · 80N 지점에 10% decay 가지 */
  const x0 = 70, w = 1000, h = 250, y0 = 50, Sx = 80, X = (t) => x0 + t / Sx * w, Y = (v) => y0 + h - v * h;
  const cosC = (S) => poly([...Array(61).keys()].map((k) => { const t = k / 60 * S; return [X(t), Y(.1 + .9 * .5 * (1 + Math.cos(Math.PI * t / S)))]; }), 'var(--mute)', 2.5, true);
  const br = (T0) => poly([...Array(21).keys()].map((k) => { const t = T0 + k / 20 * T0 / 9; return [X(t), Y(Math.pow(.5, (t - T0) / (T0 / 9) * 3.3))]; }), NEW, 3.5);
  let s = axes(x0, y0, w, h, [[0, '0'], [40, '40N'], [60, '60N'], [80, '80N']], [[0, '0'], [1, 'η']], X, Y, '학습 token (N = 모델 파라미터 수)', '학습률');
  s += cosC(40) + cosC(80) + T(X(41), Y(.13), 'cosine(T = S = 40N)', { a: 'start', z: 16, b: 700, c: 'mute' }) + T(X(56), Y(.62), 'cosine(T = S = 80N)', { a: 'start', z: 16, b: 700, c: 'mute' })
    + poly([[X(0), Y(1)], [X(72), Y(1)]], NEW, 4) + br(36) + br(54) + br(72) + T(X(8), Y(1) - 12, 'WSD: 상수 η 하나를 이어 가다', { a: 'start', z: 17, b: 800, c: 'g' }) + T(X(72), Y(1) - 12, '원하는 지점에서 10% decay', { a: 'end', z: 17, b: 800, c: 'g' });
  evid({ part: 'p5', sub: 'MiniCPM WSD: 막힌 지점과 방법', short: 'WSD 문제',
    title: 'cosine은 주기 T가 총 step S와 같아야 최적이라\nWSD는 **상수 구간 어디서든 짧게 decay**합니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '학습 길이를 미리 정하지 않으려면? (모양 예시)' }, '<div class="abs nw" style="left:44px;top:84px;font-size:22px">' + KT(tex(String.raw`\mathrm{WSD}(T; s) = \begin{cases} \tfrac{s}{W}\eta & s < W \\ \eta & W < s < T \\ \class{g}{f(s-T)}\,\eta & T < s < S \end{cases}`)) + '</div>' + svk(20, 236, 1100, 360, .9, s)),
    nar: [['p', 'cosine은 "the lowest loss is always achieved by the Cosine(T) where T = S. Both T < S and T > S are not optimal"이라 학습 길이를 미리 정해야 하고, 모델 m개 × 데이터 m개 scaling law 측정에 <b class="am">' + tex(String.raw`O(m^2)C`) + '</b>가 듦. μP의 한계를 동기로 들지 않음'],
      ['i', 'cosine이 T = S에서 좋은 이유를 "높은 학습률 구간이 길고 decay가 철저해서"로 보고, <b class="g">두 구간을 명시적으로 나누면</b> 어느 stable checkpoint에서 decay를 시작해도 cosine 최적에 닿으므로 길이를 미리 정하지 않아도 됨']],
    foot: foot(paper('MiniCPM: Unveiling the Potential of Small Language Models with Scalable Training Strategies', 2024, '2404.06395') + ' §4.1~§4.2 Fig.4, §4.5, 식 (1). 곡선은 모양 예시. f: 감소 함수(실제 학습은 exponential annealing). HP 탐색은 μP로.') });
}
{
  const g = T(0, 20, '같은 stable checkpoint에서 decay 길이를 바꾸면 (0.036B)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + '<rect x="0" y="44" width="250" height="60" rx="8" style="fill:' + SUB + ';fill-opacity:.8"/>' + T(125, 82, 'token의 2.5%: 부족', { z: 20, b: 700, c: 'bg' })
    + '<rect x="270" y="44" width="420" height="60" rx="8" style="fill:' + NEW + ';fill-opacity:.8"/>' + T(480, 82, 'token의 10%: 충분', { z: 20, b: 700, c: 'bg' })
    + T(0, 150, 'decay 뒤 loss: cosine(T = S)와 같거나 낮음 (그림에만)', { a: 'start', z: 19, b: 600, c: 'g' })
    + T(0, 230, '부산물: compute 최적 데이터 / 모델 비', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(260, 250, 600, 40, 20, 0, 200, 'var(--soft2)', 'Chinchilla', '20') + hb(260, 300, 600, 40, 192, 0, 200, NEW, 'MiniCPM (WSD)', '약 192');
  evid({ part: 'p5', sub: 'MiniCPM WSD: 근거', short: 'WSD 근거',
    title: '0.036B에서 WSD의 decay 뒤 loss는 cosine 최적 이하이고\n**decay는 token의 10%면 충분, 2.5%는 부족**합니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'decay 구간이 얼마나 길어야 하나?' }, svk(60, 86, 980, 380, 1.05, g)),
    nar: [['e', '통제 비교(0.036B): 40N · 60N · 80N에서 시작한 decay 뒤 loss가 "equal to or lower than the Cosine LRS at step T = S", decay 길이는 "<b class="g">10% of the total tokens is sufficient</b> … 2.5% … falls short"(그림에만). 부산물로 ' + tex(String.raw`D_{\text{opt}}/N_{\text{opt}} \approx 192`)],
      ['l', '"this paper does not extend to training an LLM to validate the scaling law. The application of WSD LRS on LLMs has <b class="am">not been fully explored</b>", batch · LR 탐색은 coordinate descent라 "more rigorous methods are welcomed". 후속 Hägele 2024가 constant + cooldown을 cosine과 같은 scaling으로 정리']],
    foot: foot(paper('MiniCPM', 2024, '2404.06395') + ' §4.2 Fig.5 · 6, §4.5, §6.3, 부록 A.2. 후속은 arXiv:2405.18392. 막대는 0에서 시작.') });
}
{
  const ph = [['Phase I', '여러 규모 · 데이터 비', ['좌표 하강 sweep으로', '규모에 민감한 HP 찾기']], ['Phase II', '중간 규모', ['민감한 HP를 다듬고', '유망한 optimizer 선택']], ['Phase III', '1.2B', ['HP scaling law로 외삽', '(실제 최적과 3e-3 이내)']]];
  let s = '';
  ph.forEach((p, i) => { const x = i * 330; s += B(x, 40, 300, 220, i === 2 ? NEW : 'var(--soft2)', i === 2 ? 'var(--gs)' : 'var(--card)', 12) + T(x + 150, 84, p[0], { z: 22, b: 800, c: i === 2 ? 'g' : 'ink' }) + T(x + 150, 118, p[1], { z: 16, b: 700, c: 'mute' }) + T(x + 150, 176, p[2][0], { z: 18, b: 600 }) + T(x + 150, 206, p[2][1], { z: 18, b: 600 }); if (i) s += AR(x - 26, 150, x - 4, 150, 'var(--mute)', 3); });
  evid({ part: 'p5', sub: 'Fantastic Optimizers: 막힌 지점과 방법', short: 'Fantastic 문제',
    title: '대안 optimizer의 1.4~2배 주장은 튜닝이 불균등해서\nFantastic은 **optimizer마다 따로 튜닝해 다시** 잽니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '11개 optimizer × 4 규모 × 1~8배 Chinchilla를 공정하게 재려면?' }, svk(40, 96, 1000, 280, 1.1, s)
      + src('speedup = 같은 loss에 AdamW가 쓴 token / 이 optimizer가 쓴 token. Llama 구조 130M · 300M · 520M · 1.2B, 학습 끝 loss로 비교', 470)),
    nar: [['p', '"despite numerous claims that alternative optimizers offer 1.4 to 2× speedup"(Sophia · MARS · Muon 2배, SOAP 1.4배, Dion 3배), 원인은 "<b class="am">(i) unequal hyperparameter tuning</b> and (ii) limited or misleading evaluation setups". 130M에서 GPT-3 recipe의 학습률 하나만 바꿔도 약 2배(그림에만)'],
      ['i', 'optimizer마다 최적 HP가 다르므로(예: weight decay Lion 약 0.6, AdamW 약 0.1) <b class="g">optimizer마다 따로 튜닝하고</b> 여러 규모 · 데이터 비율에서 학습 끝에 비교해야 공정함']],
    foot: foot(paper('Fantastic Pretraining Optimizers and Where to Find Them', 2025, '2509.02046') + ' Abstract, §1, §2, §3.1~§3.4, Fig.1. optimizer 수는 Abstract "ten", 본문 "eleven"(AdamW 포함).') });
}
{
  const g = T(0, 20, '주장된 speedup (원문 §2 목록)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(250, 44, 560, 34, 2, 0, 3.2, SUB, 'Sophia · MARS · Muon', '2배') + hb(250, 86, 560, 34, 1.4, 0, 3.2, SUB, 'SOAP', '1.4배') + hb(250, 128, 560, 34, 3, 0, 3.2, SUB, 'Dion', '3배')
    + T(0, 214, '같은 튜닝으로 다시 잰 speedup (원문 문장의 값)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(250, 238, 560, 34, 1.4, 0, 3.2, 'var(--soft2)', '상한 (130M)', '1.4배') + hb(250, 280, 560, 34, 1.3, 0, 3.2, 'var(--soft2)', '520M 이하 (행렬 계열)', '약 1.3배') + hb(250, 322, 560, 34, 1.1, 0, 3.2, NEW, '1.2B (NAdamW · Muon · SOAP)', '약 1.1배')
    + T(0, 410, 'scalar 계열 평균 1.2배 미만, Lion · Adam-mini는 최대 5% 느림', { a: 'start', z: 18, b: 700, c: 'mute' });
  evid({ part: 'p5', sub: 'Fantastic Optimizers: 통념과 반례', short: 'Fantastic 통념',
    title: '통념: 대안 optimizer는 AdamW보다 1.4~2배 빠릅니다\n→ Fantastic: **같은 튜닝이면 1.2B에서 약 1.1배**입니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '주장과 재측정 (같은 loss에 드는 token 기준)' }, svk(50, 80, 1000, 430, 1.04, g)),
    nar: [['e', '통제 비교: speedup 상한 1.4배(130M, 행렬 계열), 520M 이하 약 1.3배, 1.2B에서 NAdamW · Muon · SOAP 모두 <b class="g">약 1.1배</b>이고 하류 성능 개선 없음. 학습 중간 checkpoint에서는 순위가 뒤집힐 수 있음. 크기별 배수는 그림에만'],
      ['l', '"we haven\'t scaled to models larger than 1.2B parameters". Moonlight(1.5B까지 같은 loss에 약 52% FLOPs)와 결론이 다르고 원문은 그 원인을 분석하지 않음. 본문 안에서 optimizer 수("ten" · "eleven")와 상한(1.5배 · 1.4배)이 절마다 다름']],
    foot: foot(paper('Fantastic Pretraining Optimizers', 2025, '2509.02046') + ' Abstract, §1, §2, §4.1 Fig.3 · 4 · 5, Table 5, §6. Moonlight는 arXiv:2502.16982 Fig.1a. 막대는 0에서 시작.') });
}

/* ---------- PART 6 정리 ---------- */
{
  const R = [['방법', 'P · 바꾼 것', '상태 (W 하나)', '근거 headline', '같은 갈래 (선택)'],
    ['Adam', '원소별 ' + tex(String.raw`\hat m/\sqrt{\hat v}`) + ' + bias 보정', tex(String.raw`2mn`), 'VAE 격자 (그림에만)', 'Lion · Sophia'],
    ['AdamW', 'decay를 적응 밖으로', tex(String.raw`2mn`), 'test error 상대 15%', 'LAMB · AdEMAMix · MARS'],
    ['Adafactor', 'v를 행 · 열 합으로', tex(String.raw`m + n`), 'warmup 없이 BLEU 25.5', '8-bit Optimizers'],
    ['Shampoo', 'L, R Kronecker 전처리', tex(String.raw`m^2 + n^2\ (+mn)`), '통제 비교 없음', 'Distributed Shampoo'],
    ['SOAP', '고유기저 안에서 Adam', tex(String.raw`m^2 + n^2 + 2mn`), '반복 40% · 시간 35% 감소', 'KL-SOAP']];
  slides.push({ part: 'p6', sub: '요약표 ① 원소별 · 행렬', title: '원소별 갈래는 상태를 줄이고 decay를 고쳤고\n**행렬 갈래는 상태를 늘려 좌표 상관을** 썼습니다', short: '요약표 ①', cues: [],
    foot: foot('상태는 W ∈ m × n 하나 기준, momentum 포함 여부는 구현마다 다름(Adafactor는 β₁ = 0). SOAP 상태 = L, R + 회전 공간의 M, V.'),
    body: table(120, 352, [220, 400, 300, 360, 360], R, 82, 20, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['방법', 'P · 바꾼 것', '근거 headline', '같은 갈래 (선택)'],
    ['Old Optimizer, New Norm', '노름별 steepest descent로 다시 읽음', '통제 비교 없음 (명제만)', 'Modular Duality · Scion'],
    ['Muon', 'NS 5회로 ' + tex(String.raw`UV^\top`), '1.5B 10 대 13.3시간 (그림 비교)', 'Polar Express · Dion'],
    ['Moonlight', 'RMS 0.2 맞춤 + decay', '같은 loss에 FLOPs 약 52%', 'NorMuon'],
    ['Kimi K2 MuonClip', 'head별 ' + tex(String.raw`W_q, W_k`) + ' 재스케일', '15.5T token loss spike 0', 'K3 Per-Head · GLM Muon Split'],
    ['DeepSeek-V4 Muon', 'NS 8 + 2회, RMS 0.18', '통제 비교 없음', ''],
    ['μP', '층별 init · LR을 폭으로 스케일', 'BLEU 중앙값 35.33 대 35.00', 'u-μP · CompleteP'],
    ['MiniCPM WSD', 'warmup-stable-decay', 'decay 10% 충분 (0.036B)', 'Beyond Fixed Durations · Schedule-Free'],
    ['Fantastic', 'optimizer별 튜닝으로 재평가', '1.2B에서 약 1.1배', '']];
  slides.push({ part: 'p6', sub: '요약표 ② 직교화 · 스케일링', title: '직교화 갈래는 특이값을 1로 맞추는 처방을 쌓았고\n**재평가는 그 이득을 1.2B에서 약 1.1배로** 쟀습니다', short: '요약표 ②', cues: [],
    body: table(120, 346, [330, 420, 420, 470], R, 64, 19, (i, j) => j === 1 && i > 0 && i < 6, .2) });
}
{
  const R = [['방법', '상태 (W ∈ m × n 하나)', '추가 FLOP / step', '분산 (ZeRO-1 shard)'],
    ['SGD-momentum', tex(String.raw`mn`), '없음', '원소별이라 shard 안에서 끝남'],
    ['Adam · AdamW', tex(String.raw`2mn`), '원소별 나눗셈', '원소별이라 shard 안에서 끝남'],
    ['Adafactor (β₁ = 0)', tex(String.raw`m + n`), '행 · 열 합', '행 · 열 합을 모아야 함'],
    ['Shampoo', tex(String.raw`m^2 + n^2\ (+mn)`), '역 4제곱근 (20~100 step마다)', '전체 G 필요'],
    ['SOAP', tex(String.raw`m^2 + n^2 + 2mn`), tex(String.raw`m^3 + n^3 + 2m^2n + 2mn^2`), '전체 G 필요'],
    ['Muon 계열', tex(String.raw`mn`), 'NS 5~10회, ' + tex(String.raw`\le Tm/B`) + ' (0.5~0.7%)', '전체 G 필요: shard를 모아 NS']];
  slides.push({ part: 'p6', sub: '비용 격자', title: 'Muon은 상태를 Adam의 절반으로 줄이지만\n**행렬 전체가 있어야 해서 shard를 모아** 계산합니다', short: '비용', cues: [],
    foot: foot('Adafactor의 행 · 열 합 통신은 식에서 따짐. "ZeRO-1 is efficient for AdamW because it calculates updates in an element-wise fashion. However, Muon requires the full gradient matrix": arXiv:2502.16982 §2.3. SOAP overhead: arXiv:2409.11321 §7.3. Muon FLOP(' + ref('블로그', 'https://kellerjordan.github.io/posts/muon/') + ' Runtime 절, T = 5): NanoGPT ' + tex(String.raw`5\cdot 768/524288 \approx 0.7\%`) + ', Llama 405B ' + tex(String.raw`5\cdot 16384/16\text{M} \approx 0.5\%`) + '.'),
    body: table(120, 352, [320, 360, 500, 460], R, 78, 20, (i, j) => j === 1 && i === 6, .2) });
}
{
  const R = [['모델', '행렬 파라미터', '나머지 · 처방', 'schedule'],
    ['DeepSeek-V4', 'Muon, 2단계 NS, RMS 0.18', 'AdamW: embedding · head · RMSNorm · mHC', 'warmup → 상수 → 끝에 cosine'],
    ['Kimi K2', 'MuonClip (QK-Clip τ = 100)', 'Moonlight 방식 RMS 맞춤 + decay', 'WSD'],
    ['Kimi K3', 'Per-Head Muon (Q · K · V head별 NS)', 'K2 weight clipping 유지', 'cosine'],
    ['GLM-4.5', 'Muon (NS 5회, μ = 0.95, RMS 0.2)', 'AdamW: embedding · bias · RMSNorm', 'cosine'],
    ['GLM-5', 'Muon Split (MLA head별 직교화)', 'clip 없이 logit 안정이라고 보고', ''],
    ['DeepSeek-V3 (2024)', 'AdamW (β = 0.9, 0.95)', '', 'warmup → 10T 상수 → cosine']];
  slides.push({ part: 'p6', sub: '2026 채택 현황', title: '2026년 프런티어는 행렬은 Muon, 나머지는 AdamW로 나누고\n**schedule은 WSD와 cosine으로** 갈립니다', short: '2026 채택', cues: [],
    foot: foot('출처: arXiv:2606.19348 §2.4 · §4.2.2, arXiv:2507.20534 §2.5, ' + ref('Kimi K3 기술보고서', 'https://github.com/MoonshotAI/Kimi-K3/blob/main/k3_tech_report.pdf') + ' §2.5(Per-Head Muon) · §3.2(cosine), arXiv:2508.06471 §2.4, arXiv:2602.15763 §2.1(Muon Split), arXiv:2412.19437 §4.2. K3 · GLM-4.5는 WSD보다 cosine이 낫다는 자체 비교를 이유로 듦.'),
    body: table(120, 352, [300, 460, 500, 380], R, 76, 19, (i, j) => j === 1 && i > 0 && i < 6, .2) });
}
{
  const C = [['원소별 적응', 'AdamW는 이미지 분류, Adafactor는 기계번역 한 과제에서만 확인했습니다', '행 · 열 상관은 여전히 쓰지 않습니다'],
    ['행렬 전처리', 'Shampoo는 통제 비교가 없고 SOAP은 660m까지입니다', 'step당 계산과 분산 구현이 남았습니다'],
    ['직교화', 'K2 · V4 모두 9B 이상에서 통제 비교가 없고 V4는 0.18의 근거가 없습니다', 'AdamW ↔ Muon SFT 불일치, MoE outlier spike가 남았습니다'],
    ['스케일링 · 재평가', 'μP는 깊이로 전이되지 않고 WSD는 LLM에서 검증하지 않았습니다', '같은 튜닝이면 1.2B에서 약 1.1배, 그 위는 미확인입니다']];
  slides.push({ part: 'p6', sub: '한계와 다음 계보', title: '네 갈래 모두 작은 규모의 통제 비교에 기대고 있어\n**1.2B 위의 공정 비교가 남은 문제**입니다', short: '한계', cues: [cue('다음 계보', '14 Looped Transformer deck이 이어집니다')],
    body: C.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 440, d: .2 + i * .1, cls: i === 3 ? 'gl' : '', head: c[0] },
      inner(30, 90, 345, 21, c[1], 'b7') + '<div class="abs" style="left:30px;right:30px;top:262px;border-top:1.5px solid var(--line)"></div>' + inner(30, 284, 345, 20, c[2], 'b5 m'))).join('')
 });
}

slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [], body: el({ cls: 'end-t' }, '끝') });
window.DECK = { parts: PARTS, slides };
