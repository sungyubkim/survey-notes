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
const NAR = { p: 'Where it was stuck', i: 'Key insight', e: 'Evidence', l: 'Remaining limits' };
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
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Adaptive' },
  { id: 'p3', tag: 'PART 3', name: 'Precond' },
  { id: 'p4', tag: 'PART 4', name: 'Orthogonal' },
  { id: 'p5', tag: 'PART 5', name: 'Scaling' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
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
  vel: [380, 170, 190, 40, 'v (per element)', [2], 1], kron: [380, 230, 190, 40, 'L · R (matrix)', [3], 1], ns: [380, 290, 190, 40, 'NS orthogonalize', [4], 1],
  scale: [620, 230, 150, 40, 'update size', [4, 5]], wd: [800, 230, 150, 40, 'weight decay', [2, 4]], W: [980, 230, 130, 40, 'update W'],
  clip: [980, 330, 130, 40, 'QK-Clip', [4], 1, 'Wq · Wk only'], lr: [590, 330, 210, 40, 'LR · schedule · HP', [5]] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Per-element', 'per-element v, decoupled decay, row · col'], [3, 'PART 3 Matrix precond.', 'row · col Kronecker, Adam in eigenbasis'], [4, 'PART 4 Orthogonalize', 'NS orthogonalization, RMS match, QK-Clip'], [5, 'PART 5 LR scaling', 'width-aware LR, WSD, re-evaluation']],
  2: [['Adam', ['mom', 'vel'], '1st · 2nd moment EMA, bias correction'], ['AdamW', ['wd'], 'decouple weight decay from the gradient'], ['Adafactor', ['vel', 'mom'], 'v from row · col sums, no momentum']],
  3: [['Shampoo', ['kron'], 'row L and column R preconditioners'], ['SOAP', ['kron'], 'Adam in the eigenbasis every step']],
  4: [['Old Optimizer, New Norm', ['ns'], 'without EMA: steepest descent per norm'], ['Muon', ['ns'], 'orthogonalize momentum via Newton-Schulz'], ['Moonlight', ['scale', 'wd'], 'match update RMS to 0.2, add decay'], ['Kimi K2 MuonClip', ['clip'], 'shrink Wq · Wk per head, not logits'], ['DeepSeek-V4 Muon', ['ns', 'scale'], 'NS 8 + 2 steps, update RMS 0.18']],
  5: [['μP', ['lr', 'scale'], 'scale init · LR with width to transfer HP'], ['MiniCPM WSD', ['lr'], 'short decay from any constant-LR point'], ['Fantastic Optimizers', ['lr'], 're-measure with per-optimizer tuning']] };
/* 고정 선: 바깥 상자는 W 하나의 한 step, 가운데 점선 상자는 전처리 자리 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2);
  return B(0, 96, 1250, 320, 'var(--line)', 'var(--soft)', 16) + T(16, 122, 'one update step of one weight matrix W', { a: 'start', z: 16, b: 700, c: 'mute' })
    + B(366, 134, 218, 210, 'var(--mute)', 'none', 12, true) + T(380, 158, 'preconditioner (one per method)', { a: 'start', z: 15, b: 700, c: 'mute' })
    + [[160, 189], [340, 365], [584, 619], [770, 799], [950, 979]].map(([a, b]) => ar(a, 250, b, 250)).join('') + ar(1045, 270, 1045, 329) + ar(695, 330, 695, 271); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1290, ny: 330, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s papers, number = PART that changed it. Dashed cells exist only in some methods.', 'Green border = cell changed by this PART’s papers, number = paper on the right, faded text = cell changed in another PART. Dashed cells exist only in some methods.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Optimizer', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'font-size:150px' }, 'Optimizer')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From Adam to Muon · DeepSeek-V4 · μP · 4 branches') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Element-wise adaptation', 'Adam → AdamW · Adafactor', 'normalizes the step per coordinate and fixes decay and state size'],
    ['Matrix preconditioning', 'Shampoo → SOAP', 'row · column Kronecker factors also flatten correlations between coordinates'],
    ['Orthogonalization', 'Muon → Moonlight → K2 → DeepSeek-V4', 'all momentum singular values set to 1. Via RMS matching · QK-Clip · two-stage NS, a default alongside AdamW'],
    ['LR scaling · re-evaluation', 'μP · WSD → Fantastic', 'ties the step size to width · training length. With equal tuning, about 1.1× at 1.2B']];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Which direction and size to move a gradient by:\n**four branches answered via P and size matching**', short: 'Conclusion', cues: [],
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
  s += dot(X(0), Y(0), 'var(--mute)', 6) + T(X(0) + 12, Y(0) + 26, 'minimum', { a: 'start', z: 15, b: 700, c: 'mute' });
  const path = (pts, c) => poly(pts.map((p) => [X(p[0]), Y(p[1])]), c, 3) + pts.map((p) => dot(X(p[0]), Y(p[1]), c, 5)).join('');
  s += path(sgd, SUB) + path(adam, NEW) + dot(X(P0[0]), Y(P0[1]), 'var(--ink)', 8) + T(X(P0[0]) - 12, Y(P0[1]) + 6, 'start', { a: 'end', z: 16, b: 800 })
    + T(20, 400, 'SGD (η = 0.076): after 14 steps f = ' + fl(sgd[N]).toFixed(2), { a: 'start', z: 18, b: 800, c: 'amber' })
    + T(20, 436, 'Adam (α = 0.3): after 14 steps f = ' + fl(adam[N]).toFixed(2), { a: 'start', z: 18, b: 800, c: 'g' });
  const R = [['Direction', 'which way the gradient is turned (element-wise · matrix · orthogonalization)'], ['Size', 'what the learning rate η and update RMS are matched to'], ['State', 'what is carried between steps (m, v, row · column sums, L, R)']];
  slides.push({ part: 'p1', sub: 'Why it matters ① what an optimizer decides', short: 'Motivation: direction · size',
    title: 'With uneven curvature SGD bounces on the narrow axis;\n**per-coordinate steps advance on the wide axis**', cues: [],
    foot: foot('Example: ' + tex(String.raw`f = \tfrac12(x^2 + 25y^2)`) + ', start (−4, 0.7), 14 steps. SGD η = 0.076 has a y-direction factor 1 − 25η = −0.9, so the sign alternates. Adam β = (0.9, 0.999), ε = 1e−8. Trajectories computed directly.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Starting from the same gradient on an elongated quadratic loss' }, svk(40, 76, 1100, 470, 1, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, cls: 'gl', head: 'An optimizer’s three choices' }, R.map((r, i) => (i ? hr(86 + i * 160 - 22) : '') + inner(30, 96 + i * 160, 415, 22, r[0], 'b8 g') + inner(30, 136 + i * 160, 415, 19, r[1], 'b5')).join('')) });
}
/* 동기 ②: 상태 메모리와 같은 loss에 드는 FLOPs */
{
  const C = { m: 'var(--ink)', v: SUB, r: NEW, l: BLUE };
  const s = ML(0, 16, [tex(String.raw`W \in \mathbb{R}^{4\times 3}`), ': optimizer state attached (cell = one number)'], { a: 'start', z: 17, b: 800, c: 'mute' })
    + STC(40, 'SGD', [], '0') + STC(112, 'Adam', [[12, 'm', C.m], [12, 'v', C.v]], [tex(String.raw`2mn = 24`)], 'amber')
    + STC(184, 'Adafactor', [[4, 'row sum R', C.r], [3, 'col sum C', C.r]], [tex(String.raw`m + n = 7`)], 'g') + STC(256, 'Shampoo', [[16, 'L', C.l, ['m', 'm']], [9, 'R', C.l, ['n', 'n']]], [tex(String.raw`m^2 + n^2 = 25\ (+M)`)])
    + STC(328, 'Muon', [[12, 'm', C.m]], [tex(String.raw`mn = 12`)], 'g');
  slides.push({ part: 'p1', sub: 'Why it matters ② state memory and FLOPs', short: 'Motivation: state · FLOPs',
    title: 'Adam carries 2 extra states per parameter, and\n**the FLOPs to reach a given loss differ by optimizer**', cues: [],
    foot: foot('Example m = 4, n = 3. Adafactor assumes β₁ = 0 (β₁ > 0 adds momentum mn). Many Shampoo implementations also keep momentum M (mn). arXiv:1804.04235 §1 · §3, arXiv:1802.09568 §1.1. 52%: arXiv:2502.16982 Fig.1a, 1.1×: arXiv:2509.02046 §4.1.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'How much state is attached to one parameter matrix?' }, svk(50, 100, 960, 400, 1.12, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, cls: 'gl', head: 'Training FLOPs for equal loss' }, inner(30, 92, 415, 20, 'Moonlight: 399M–1.5B scaling law, AdamW grid-searched', 'b5 m')
        + inner(30, 160, 415, 54, 'about 52%', 'b8 g') + inner(30, 236, 415, 20, 'FLOPs Muon uses relative to AdamW', 'b5') + hr(320)
        + inner(30, 344, 415, 20, 'Fantastic: tuning each optimizer separately, at 1.2B', 'b5 m') + inner(30, 400, 415, 40, 'about 1.1×', 'b8') + inner(30, 460, 415, 20, 'speedup over AdamW (PART 5)', 'b5')) });
}
/* 계보도: 열 = 갈래(원소별 둘, 행렬 하나, 직교화 둘, 스케일링 하나), 줄은 대략 연도순. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 점선 상자는 다른 곳(통념 · 외부 · 새 관찰)에서 온 문제, 회색 화살표와 칩은 "채택"(방법을 그대로 가져다 쓴 관계, 연결 판정에서 뺌). K2 ⇢ V4는 그리지 않는다 */
{
  const X = [0, 282, 564, 846, 1128, 1410], W = 262, H = 40, P = 58, Yr = (r) => 4 + r * P;
  const ST = { el: ['var(--ink)', 'var(--soft)'], mx: [SUB, 'var(--soft)'], or: [NEW, 'var(--gs)'], sc: [BLUE, 'var(--bs)'] };
  const N = {}, node = (id, c, r, name, sub, k) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 18, name, { z: 16.5, b: 800 }) + T(x + W / 2, y + 35, sub, { z: 12.5, b: 500, c: 'mute' }); };
  const tag = (id, c, r, a, b) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, 'var(--mute)', 'none', 10, true) + T(x + W / 2, y + 17, a, { z: 13, b: 800, c: 'mute' }) + T(x + W / 2, y + 34, b, { z: 12.5, b: 600, c: 'mute' }); };
  const chip = (id, c, r, a) => { const x = X[c] + 20, y = Yr(r) + 4; N[id] = { x, y }; return B(x, y, W - 40, 28, 'var(--soft2)', 'var(--soft)', 14) + T(x + (W - 40) / 2, y + 19, a, { z: 13, b: 700, c: 'mute' }); };
  let s = [['AD', 0, 1, 'Adam', '2014 · m, v EMA + bias correction', 'el'], ['AW', 0, 3, 'AdamW', '2017 · decoupled weight decay', 'el'], ['AF', 1, 3, 'Adafactor', '2018 · v from row · column sums', 'el'],
    ['SH', 2, 1, 'Shampoo', '2018 · row · column Kronecker factors', 'mx'], ['SO', 2, 3, 'SOAP', '2024 · Adam in Shampoo’s eigenbasis', 'mx'],
    ['AN', 3, 3, 'Old Optimizer, New Norm', '2024 · steepest descent per norm', 'or'], ['MU', 3, 5, 'Muon', '2024 · momentum orthogonalized by NS', 'or'], ['MO', 3, 7, 'Moonlight', '2025 · update RMS 0.2 + decay', 'or'],
    ['V4', 3, 9, 'DeepSeek-V4 Muon', '2026 · 2-stage NS · no motivation', 'or'], ['K2', 4, 7, 'Kimi K2 MuonClip', '2025 · per-head QK-Clip', 'or'],
    ['MP', 5, 1, 'μP (Tensor Programs V)', '2022 · HP transfer across width', 'sc'], ['WS', 5, 3, 'MiniCPM WSD', '2024 · warmup-stable-decay', 'sc'], ['FA', 5, 7, 'Fantastic Optimizers', '2025 · re-evaluated with equal tuning', 'sc']].map((a) => node.apply(null, a)).join('');
  s += tag('tA', 0, 0, 'AdaGrad · RMSProp (selected)', 'RMSProp diverges w/o bias correction') + tag('tS', 2, 0, 'full-matrix AdaGrad · diagonal', 'mn × mn preconditioner · diag drops corr.')
    + tag('tK', 4, 6, 'newly observed at scale', '9B-active MoE: max logit > 1000') + tag('tM', 5, 0, 'belief (common practice)', 'optimal HPs independent of width') + tag('tW', 4, 3, 'cosine (external)', 'optimal only when T = S')
    + chip('cK', 4, 8, 'adopted: Moonlight RMS · decay');
  const EL = (x, y, t, a, c) => ML(x, y, [].concat(t), { a: a || 'start', z: 13, b: 700, c: c || 'mute' });
  const ax = (id) => N[id].x + 34, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, mid = (r) => Yr(r) + H / 2 + 5;
  const sl = (c) => 'stroke:' + c + ';stroke-width:2.2';
  const V = (a, b, c, lab, ly) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + (lab ? EL(ax(a) + 10, ly, lab) : '');
  const D = (a, b) => L(ax(a), bot(a), ax(b), N[b].y - 9, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(ax(b), N[b].y - 10, ax(b), N[b].y - 1, 'var(--mute)', 2);
  const GR = 'var(--soft2)';
  const lane = Yr(9) + H + 16;
  const e = D('tA', 'AD') + V('AD', 'AW', 'var(--ink)', ['L2 ÷ ', tex(String.raw`\sqrt{\hat v}`), ' · gen. gap'], mid(2))
    + L(N.AD.x + W, cy('AD'), X[1] - 10, cy('AD'), sl('var(--ink)')) + L(X[1] - 10, cy('AD'), X[1] - 10, cy('AF'), sl('var(--ink)')) + AR(X[1] - 10, cy('AF'), N.AF.x - 1, cy('AF'), 'var(--ink)', 2.2) + EL(X[1] + 4, mid(2), 'states m · v triple memory')
    + D('tS', 'SH') + V('SH', 'SO', SUB, 'HP · compute burden', mid(2))
    + L(N.SH.x + W, cy('SH'), X[3] - 10, cy('SH'), sl(NEW)) + L(X[3] - 10, cy('SH'), X[3] - 10, cy('MU'), sl(NEW)) + AR(X[3] - 10, cy('AN'), N.AN.x - 1, cy('AN'), NEW, 2.2) + AR(X[3] - 10, cy('MU'), N.MU.x - 1, cy('MU'), NEW, 2.2)
    + EL(X[3] + 4, mid(2), 'Adam · Shampoo: convex · approx. 2nd-order', 'start', 'g') + EL(X[3] - 18, mid(4), 'inverse 4th-root cost · fp32', 'end', 'g')
    + V('AN', 'MU', GR, ['adopted: ', tex(String.raw`UV^\top`), ' · NS iteration'], mid(4)) + V('MU', 'MO', NEW, 'works at 20B+ · 1T+ tokens?', mid(6)) + V('MO', 'V4', GR, 'adopted: update RMS matching', mid(8))
    + D('tK', 'K2') + AR(N.cK.x + (W - 40) / 2, N.cK.y, N.cK.x + (W - 40) / 2, bot('K2') + 1, GR, 2.2)
    + L(N.MU.x + W, cy('MU'), X[5] + W / 2, cy('MU'), sl(BLUE)) + AR(X[5] + W / 2, cy('MU'), X[5] + W / 2, N.FA.y - 1, BLUE, 2.2) + EL(X[4] + 10, cy('MU') - 10, 'Muon: 2× claimed · 20B+ unverified', 'start', 'blue')
    + L(ax('SO'), bot('SO'), ax('SO'), lane, sl(BLUE)) + L(ax('SO'), lane, X[5] + W - 50, lane, sl(BLUE)) + AR(X[5] + W - 50, lane, X[5] + W - 50, bot('FA') + 1, BLUE, 2.2) + EL(X[4] + 10, lane - 10, 'SOAP: 1.4× claimed at small scale', 'start', 'blue')
    + D('tM', 'MP') + V('MP', 'WS', GR, 'adopted: HP search with μP', mid(2)) + L(N.tW.x + W, cy('tW'), N.WS.x - 9, cy('WS'), 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(N.WS.x - 10, cy('WS'), N.WS.x - 1, cy('WS'), 'var(--mute)', 2);
  const LG = [['el', 'element-wise adaptation'], ['mx', 'matrix preconditioning'], ['or', 'orthogonalization'], ['sc', 'LR scaling · re-evaluation']];
  const ly = Yr(10) + 26;
  const lg = LG.map((g, i) => B(i * 270, ly, 26, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(36 + i * 270, ly + 18, g[1], { a: 'start', z: 16, b: 600 })).join('')
    + B(1090, ly, 26, 22, 'var(--mute)', 'none', 6, true) + T(1126, ly + 18, 'dashed: belief · external · new', { a: 'start', z: 16, b: 600 })
    + T(0, ly + 50, 'Selected papers per branch · element-wise: LAMB · 8-bit Optimizers · Lion · Sophia · AdEMAMix · MARS\u2003\u2003matrix: Distributed Shampoo · KL-SOAP', { a: 'start', z: 17, b: 500, c: 'mute' })
    + T(0, ly + 76, 'orthogonalization: Modular Duality · Scion · Dion · Polar Express · NorMuon · Kimi K3 Per-Head · GLM Muon Split\u2003\u2003scaling: u-μP · CompleteP · Schedule-Free', { a: 'start', z: 17, b: 500, c: 'mute' })
    + T(0, ly + 102, 'Gray: adopted (method reused as is, excluded from the link check)', { a: 'start', z: 17, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each paper solved the limits (arrow labels) left by the last,\nyielding **element-wise · matrix · orthogonal · scaling**', short: 'Lineage map',
    cues: [cue('Why there is no K2 ⇢ V4', 'DeepSeek-V4 does not use QK-Clip and cites Moonlight as its source, so it is not linked to K2')],
    body: svg(124, 312, 1680, 724, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const K = [['P = I (SGD)', tex(String.raw`P(M) = M`), M0, S0, 'var(--ink)'], ['Element-wise', tex(String.raw`P(M)_{ij} = M_{ij}/\sqrt{M_{ij}^2}`), SIGN0, svs(SIGN0), 'var(--ink)'],
    ['Kronecker', tex(String.raw`\class{dl_m_m}{L^{-1/4}}\;\; \class{dl_m_n}{M}\;\; \class{dl_n_n}{R^{-1/4}}`), KRON0, svs(KRON0), SUB], ['Orthogonalization', tex(String.raw`M = U\Sigma V^\top \to UV^\top`), ORTH0, svs(ORTH0), NEW]];
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'Every method is written as ΔW = −η · P(M) and\nread by **how P changes the singular values**', short: 'Unified notation', cues: [],
    foot: foot('M is a 4×3 example matrix (singular values ' + S0.map((v) => v.toFixed(2)).join(', ') + '). Element-wise is Adam with EMA off (β₁ = β₂ = 0), i.e. sign(M). Kronecker without accumulation: ' + tex(String.raw`L = MM^\top + \epsilon I`) + ', ' + tex(String.raw`R = M^\top M + \epsilon I`) + ', ε = 0.01. All four bar charts share one axis. Values computed directly.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 190, d: .2, cls: 'gl', head: 'Update of one matrix parameter' }, '<div class="abs nw" style="left:60px;top:86px;font-size:34px">' + KT(tex(String.raw`\class{dl_m_n}{G} = \nabla_W \mathcal{L},\quad \class{dl_m_n}{M} \leftarrow \mu M + G,\quad \class{dl_m_n}{\Delta W} = -\eta \cdot \class{g}{P}(M)`)) + '</div>')
      + K.map((k, i) => cardS({ x: 120 + i * 425, y: 562, w: 405, h: 378, d: .35 + i * .08, cls: i === 3 ? 'gl' : '', head: k[0] }, '<div class="abs nw" style="left:24px;top:84px;font-size:21px">' + KT(k[1]) + '</div>'
        + svk(24, 180, 290, 184, 1.05, MXF(0, 16, k[2], { cw: 40, ch: 34, z: 13, max: 2 }) + SVB(150, 26, k[3], { bw: 28, gp: 12, h: 110, max: 4, c: k[4], one: 1 }) + T(150, 178, 'singular values', { a: 'start', z: 13, b: 700, c: 'mute' })))).join('') });
}

mapSlide(MAPCFG, 'p1', 0, 'This deck’s papers change, in one W update step,\n**the preconditioner, update size and learning rate**', 'Structure map');

/* ---------- PART 2 원소별 적응 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'The per-element branch divides by **a per-element 2nd moment**\nand fixes its state and decay', 'Per-element map');
drv({ part: 'p2', sub: 'Adam: derivation', short: 'Adam derivation', steps: 2,
  title: 'RMSProp lacks bias correction and diverges as β₂ → 1, so\nAdam sets the step by **a corrected ratio of two EMAs**',
  head: 'How can the step size be bounded regardless of gradient scale?',
  rows: [[tex(String.raw`m_t = \beta_1 m_{t-1} + (1-\beta_1)\, g_t,\qquad v_t = \beta_2 v_{t-1} + (1-\beta_2)\, g_t^2`), 0, 100],
    [tex(String.raw`\hat m_t = \frac{m_t}{\class{g}{1-\beta_1^t}},\quad \hat v_t = \frac{v_t}{\class{g}{1-\beta_2^t}}\qquad \underbrace{m_0 = v_0 = 0\ \text{bias removed}}_{\text{bias correction}}`), 1, 140],
    [tex(String.raw`\theta_t = \theta_{t-1} - \alpha\, \frac{\hat m_t}{\sqrt{\hat v_t} + \epsilon}\qquad \underbrace{|\Delta_t| \lessapprox \alpha}_{\text{trust region}}`), 2, 130]],
  z: 25, top: 84, cues: [],
  nar: [['p', 'AdaGrad handles sparse gradients and RMSProp non-stationary objectives, but no method had both. RMSProp has no bias correction, and as β₂ → 1 "not correcting the bias leads to <b class="am">very large stepsizes and often divergence</b>". The paper gives no failure numbers for AdaGrad itself'],
    ['i', '<b class="g">Setting the step by the ratio</b> of 1st · 2nd moment EMAs bounds it at roughly α regardless of gradient scale ("establishing a trust region"), and dividing by ' + tex(String.raw`1-\beta^t`) + ' removes the bias of EMAs started at 0']],
  foot: foot(paper('Adam: A Method for Stochastic Optimization', 2014, '1412.6980') + ' §1, §2.1, §3 eq. (1)–(4), §5, Algorithm 1. Defaults α = 0.001, β₁ = 0.9, β₂ = 0.999, ' + tex(String.raw`\epsilon = 10^{-8}`) + '. State: two values m, v per parameter.') });
{
  /* 상수 gradient g에서 보정 없는 step / α = (1 − β₁ᵗ) / √(1 − β₂ᵗ) */
  const r = (t, b2) => (1 - Math.pow(.9, t)) / Math.sqrt(1 - Math.pow(b2, t));
  const x0 = 90, y0 = 40, w = 780, h = 330, X = (t) => x0 + Math.log10(t) / 3 * w, Y = (v) => y0 + h - Math.log2(v * 1.0) / Math.log2(24) * h;
  const ts = [...Array(121).keys()].map((k) => Math.pow(10, k / 40));
  let s = axes(x0, y0, w, h, [[1, '1'], [10, '10'], [100, '100'], [1000, '1000']].map((q) => [q[0], q[1]]), [[1, '1α'], [2, '2α'], [4, '4α'], [8, '8α'], [16, '16α']], X, Y, 'step t (log axis)', 'early step size without correction (constant gradient)');
  s += poly(ts.map((t) => [X(t), Y(r(t, .9999))]), SUB, 3.5, true) + poly(ts.map((t) => [X(t), Y(r(t, .999))]), SUB, 3.5) + poly(ts.map((t) => [X(t), Y(1)]), NEW, 4)
    + dot(X(12), Y(r(12, .999)), SUB, 7) + T(X(12), Y(r(12, .999)) - 16, 't = 12: ' + r(12, .999).toFixed(1) + 'α', { z: 18, b: 800, c: 'amber' })
    + dot(X(12), Y(r(12, .9999)), SUB, 7) + T(X(12) + 12, Y(r(12, .9999)) - 10, r(12, .9999).toFixed(1) + 'α (β₂ = 0.9999)', { a: 'start', z: 18, b: 800, c: 'amber' })
    + T(X(150) + 10, Y(r(150, .999)) + 4, 'β₂ = 0.999', { a: 'start', z: 17, b: 800, c: 'amber' }) + T(X(3), Y(1) - 14, 'with correction: always α', { a: 'start', z: 18, b: 800, c: 'g' });
  const sg = MXF(0, 30, SIGN0, { cw: 50, ch: 38, z: 15, max: 2, lab: 'P(M0) at the first step' }) + SVB(190, 40, svs(SIGN0), { bw: 32, gp: 14, h: 120, max: 4, c: 'var(--ink)', one: 1 }) + T(190, 196, 'singular values', { a: 'start', z: 14, b: 700, c: 'mute' });
  slides.push({ part: 'p2', sub: 'Adam: what bias correction prevents', short: 'Adam figure',
    title: 'Without correction, even a constant gradient makes early\nsteps grow **up to 6.6× α (β₂ = 0.999)**', cues: [],
    foot: foot('Example: if every step’s gradient is the same value g, ' + tex(String.raw`m_t = (1-\beta_1^t) g`) + ', ' + tex(String.raw`v_t = (1-\beta_2^t) g^2`) + ', so the uncorrected step = ' + tex(String.raw`\alpha (1-\beta_1^t)/\sqrt{1-\beta_2^t}`) + ', β₁ = 0.9. The maximum is at t = 12. Right: at t = 1, ' + tex(String.raw`\hat m/\sqrt{\hat v} = \mathrm{sign}(g)`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'What are the first steps if EMAs started at 0 are divided as is?' }, svk(60, 80, 940, 450, 1.1, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, head: 'Adam’s first step on M0' }, svk(30, 96, 340, 210, 1.2, sg) + inner(30, 400, 415, 19, 'Every element gets magnitude 1, but <b class="am">singular values stay uneven</b> (2.83, 2.00, 0)', 'b5')) });
}
{
  const B1 = [0, .9], B2 = [.99, .999, .9999];
  let s = ML(0, 20, ['uncorrected step factor at t = 1: ', tex(String.raw`(1-\beta_1)/\sqrt{1-\beta_2}`)], { a: 'start', z: 17, b: 800, c: 'mute' }) + B2.map((b, j) => T(260 + j * 250 + 110, 66, 'β₂ = ' + b, { z: 18, b: 800 })).join('');
  B1.forEach((a, i) => { const y = 90 + i * 110; s += T(0, y + 46, 'β₁ = ' + a, { a: 'start', z: 18, b: 800 });
    B2.forEach((b, j) => { const v = (1 - a) / Math.sqrt(1 - b), x = 260 + j * 250; s += '<rect x="' + x + '" y="' + y + '" width="220" height="80" rx="8" style="fill:' + (v > 5 ? SUB : 'var(--soft2)') + ';fill-opacity:' + (v > 5 ? .75 : .6) + '"/>' + T(x + 110, y + 50, v.toFixed(1) + '×', { z: 22, b: 800, c: v > 5 ? 'bg' : 'ink' }); }); });
  s += ML(0, 350, ['α searched over five values ', tex(String.raw`10^{-5}, \dots, 10^{-1}`), ' in every cell'], { a: 'start', z: 17, b: 700, c: 'mute' });
  evid({ part: 'p2', sub: 'Adam: evidence', short: 'Adam evidence',
    title: 'Removing correction in a VAE β₁ · β₂ · α grid makes\n**early training unstable when β₂ is near 1**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'The paper’s VAE grid: with vs without correction per cell' }, svk(50, 84, 1040, 370, 1.02, s) + src('Results are in the paper’s Fig.4 figure, no numbers given. Factors in cells are computed directly from this grid setting', 480)),
    nar: [['e', 'Controlled comparison (with/without bias correction): VAE (hidden 500, latent 50), grid β₁ ∈ {0, 0.9}, β₂ ∈ {0.99, 0.999, 0.9999}, ' + tex(String.raw`\log_{10}\alpha \in [-5, -1]`) + '. Near β₂ = 1, no correction is <b class="am">unstable</b> in the first epochs; best is small 1 − β₂ + correction (figure only). Other experiments give only training-cost curves'],
      ['l', 'No limitations section. The convergence analysis does not cover non-convex cases, and the 2nd-moment estimate is a diagonal approximation of the Fisher matrix. Taken up later: AdamW the generalization gap of Adam + L2, Adafactor "keeps two additional values for each parameter, tripling the memory requirements"']],
    foot: foot(paper('Adam', 2014, '1412.6980') + ' §6.4 Fig.4, §6.1–§6.3, §5, §6.2. Follow-ups: arXiv:1711.05101 §1, arXiv:1804.04235 §1. Factor: with β₁ = 0.9, β₂ = 0.999, ' + tex(String.raw`0.1/\sqrt{0.001} = 3.2`) + '.') });
}
drv({ part: 'p2', sub: 'AdamW: derivation', short: 'AdamW derivation', steps: 2,
  title: 'L2 in Adam is divided by the adaptive denominator too,\nso AdamW **moves decay outside the adaptive step**',
  head: 'Where does the L2 term λθ pass through Adam?',
  rows: [[tex(String.raw`\text{Adam + L2}:\ \ g_t = \nabla f_t + \lambda\theta_{t-1},\qquad \theta_t = \theta_{t-1} - \alpha\,\frac{\hat m_t}{\sqrt{\hat v_t}+\epsilon}`), 0, 110],
    [tex(String.raw`\text{decay share} \approx \alpha\,\frac{\lambda\theta}{\class{am}{\sqrt{\hat v}}}\qquad \underbrace{\text{weights with larger gradients shrink less}}_{\text{Prop.2 · 3}}`), 1, 140],
    [tex(String.raw`\text{AdamW}:\ \ \theta_t = \theta_{t-1} - \eta_t\Big(\alpha\,\frac{\hat m_t}{\sqrt{\hat v_t}+\epsilon} + \class{g}{\lambda\,\theta_{t-1}}\Big)\quad \underbrace{\text{only } \eta_t \text{ on } \lambda}_{\text{not multiplied by } \alpha}`), 2, 130]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'Adaptive methods generalize worse than SGD + momentum in image classification (Wilson 2017); the paper sees the main cause as "L2 regularization is not nearly as effective for it as for SGD". Adam with L2 "<b class="am">did not benefit from it at all</b>" (similar to λ = 0)'],
    ['i', 'The L2 gradient is also divided by ' + tex(String.raw`\sqrt{\hat v}`) + ', so weights with larger gradients are regularized less ("regularized by a smaller relative amount"). <b class="g">Moving decay outside the adaptive step</b> shrinks all weights at the same rate']],
  foot: foot(paper('Decoupled Weight Decay Regularization', 2017, '1711.05101') + ' §1, §2 Prop.2 · 3, §4.2 Fig.2, Algorithm 2 line 12. ' + tex(String.raw`\eta_t`) + ': learning-rate schedule multiplier.') });
{
  const inv = M0.map((r) => r.map((v) => 1 / Math.abs(v))), one = M0.map((r) => r.map(() => 1));
  const s = MXF(0, 40, M0.map((r) => r.map(Math.abs)), { cw: 70, ch: 46, z: 17, max: 2, lab: ['|M| ≈ ', tex(String.raw`\sqrt{\hat v}`), ' (gradient size)'] })
    + MXF(330, 40, inv, { cw: 70, ch: 46, z: 17, max: 10, c: SUB, lab: ['Adam + L2: decay share ∝ ', tex(String.raw`1/\sqrt{\hat v}`)], lc: 'amber' })
    + MXF(660, 40, one, { cw: 70, ch: 46, z: 17, max: 1.6, c: NEW, lab: 'AdamW: decay share = λθ', lc: 'g' })
    + T(0, 260, 'Share each cell shrinks in one step at θ = 1, λ = 1', { a: 'start', z: 17, b: 700, c: 'mute' })
    + T(330, 296, 'max ' + (Math.max.apply(null, inv.flat())).toFixed(0) + ' · min ' + Math.min.apply(null, inv.flat()).toFixed(1) + ' → ' + (Math.max.apply(null, inv.flat()) / Math.min.apply(null, inv.flat())).toFixed(0) + '× apart', { a: 'start', z: 19, b: 800, c: 'amber' })
    + T(660, 296, 'same rate in every cell', { a: 'start', z: 19, b: 800, c: 'g' });
  slides.push({ part: 'p2', sub: 'AdamW: the share each cell shrinks', short: 'AdamW figure',
    title: 'L2’s effective decay is inversely proportional to gradient\nsize, while **AdamW shrinks every cell at the same rate**', cues: [],
    foot: foot('Example: cell magnitudes of M0 taken as ' + tex(String.raw`\sqrt{\hat v}`) + ' (the limit with EMA off). Decay share of Adam + L2 = ' + tex(String.raw`\lambda\theta/\sqrt{\hat v}`) + ' (α omitted), AdamW ' + tex(String.raw`\eta_t \lambda\theta`) + ', ' + tex(String.raw`\eta_t = 1`) + '. Values computed directly.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'How much do L2 and decoupled decay shrink the same weights?' }, svk(80, 100, 1000, 330, 1.5, s)) });
}
{
  /* 개념도: (α, λ) 격자에서 좋은 영역의 모양(원문 Fig.2의 정성적 모양만, 수치 아님) */
  const grid = (x0, lab, diag, c) => { let s = T(x0 + 150, 20, lab, { z: 19, b: 800, c: c === NEW ? 'g' : 'amber' });
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const good = diag ? Math.abs(i - (5 - j)) <= 0 : (i === 2 && j >= 1 && j <= 4) || (j === 2 && i >= 1 && i <= 4);
      s += '<rect x="' + (x0 + j * 50) + '" y="' + (40 + i * 46) + '" width="46" height="42" rx="4" style="fill:' + (good ? c : 'var(--soft2)') + ';fill-opacity:' + (good ? .8 : .5) + '"/>'; }
    return s + T(x0 + 150, 330, 'learning rate α →', { z: 16, b: 700, c: 'mute' }) + T(x0 - 14, 180, 'λ', { a: 'end', z: 18, b: 700, c: 'mute' }); };
  const s = grid(30, 'Adam + L2: diagonal', 1, SUB) + grid(440, 'AdamW: axis-aligned', 0, NEW);
  evid({ part: 'p2', sub: 'AdamW: belief and counterexample', short: 'AdamW belief',
    title: 'Belief: L2 regularization equals weight decay\n→ Paper: not in Adam; **test error drops 15% relative**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Shape of the good region in the (α, λ) grid (schematic)' }, svk(140, 80, 780, 340, 1, s)
      + src('Belief (paper Abstract · §2): "equivalent for standard stochastic gradient descent … not the case for adaptive gradient algorithms", "L2 regularization is very frequently referred to as weight decay, including in popular deep learning libraries"', 440)),
    nar: [['e', 'Controlled comparison: in the (α, λ) grid of a 26 2x64d ResNet, CIFAR-10, batch 128, 100 epochs, the good region is diagonal for Adam and axis-aligned for AdamW (figure only). At 2x96d, 1800 epochs, test error <b class="g">improves 15% relative</b> to Adam (CIFAR-10, ImageNet32x32). Absolute values figure only'],
      ['l', '"must be verified on a wider range of tasks"; the λ normalization formula is "merely one possibility informed by few experiments". State is the same two values m, v as Adam, so the memory problem remains']],
    foot: foot(paper('Decoupled Weight Decay Regularization', 2017, '1711.05101') + ' Abstract, §2, §4.1–§4.4 Fig.1 · 2 · 3, §5, App. B.1. The left grid is a schematic copying only the shape of the paper’s Fig.2.') });
}
drv({ part: 'p2', sub: 'Adafactor: derivation', short: 'Adafactor derivation', steps: 3,
  title: 'Adam’s two state copies triple memory, so Adafactor\n**approximates v by row and column sums only**',
  head: 'How can the 2nd moment V of an m × n matrix be kept in m + n numbers?',
  rows: [[tex(String.raw`V \in \mathbb{R}^{m\times n}:\ \ \class{am}{mn}\text{ values}\qquad(\text{Adam’s } v)`), 0, 90],
    [tex(String.raw`\class{dl_m_1}{R} = \class{dl_m_n}{V}\;\class{dl_n_1}{\mathbf{1}_n},\hspace{3.2em} \class{dl_1_n}{C} = \class{dl_1_m}{\mathbf{1}_m^\top}\; \class{dl_m_n}{V},\hspace{3.2em} \class{dl_m_n}{\hat V} = \frac{\class{dl_m_1}{R}\;\class{dl_1_n}{C}}{\mathbf{1}_m^\top R}\qquad \underbrace{\text{best rank-1 approx.}}_{\text{I-divergence, Lemma 1}}`), 1, 160],
    [tex(String.raw`\class{dl_m_1}{R_t} = \hat\beta_{2t} R_{t-1} + (1-\hat\beta_{2t})\,\class{dl_m_n}{(G_t^{2})}\class{dl_n_1}{\mathbf{1}_n}\qquad \underbrace{\text{sums are linear, so they commute with EMA}}_{\text{same for } C_t}`), 2, 160],
    [tex(String.raw`\text{state}:\ mn \to \class{g}{m + n},\qquad \beta_1 = 0\ (\text{no momentum})`), 3, 90]],
  z: 24, top: 84, x: 84, cues: [],
  nar: [['p', 'Adam "keeps two additional values for each parameter, tripling the memory requirements", with "memory usage becoming an important constraint on model size". With momentum off (β₁ = 0), a Transformer without warmup collapses to <b class="am">BLEU 0.1</b> (23.1 with β₁ = 0.9)'],
    ['i', 'The best rank-1 approximation of V (I-divergence) is expressed by <b class="g">row and column sums alone</b>, and sums are linear, so they commute with EMA ("the row sums of the moving average equal the moving average of the row sums")']],
  foot: foot(paper('Adafactor: Adaptive Learning Rates with Sublinear Memory Cost', 2018, '1804.04235') + ' Abstract, §1, §3 Lemma 1, Alg.4–6, Table 2 (A) · (B). ' + tex(String.raw`\hat\beta_{2t} = 1 - t^{-0.8}`) + '.') });
{
  /* 원리 장: Adam의 원소별 V 대 Adafactor의 행 · 열 합 복원(예시 M0). 막대는 이 장 비용 카드의 4096 × 4096 상태 메모리 계산 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), at = (s) => '<g transform="translate(24,10)">' + s + '</g>';
  const V = M0.map((r) => r.map((v) => v * v)), R = V.map((r) => r.reduce((a, b) => a + b, 0)), C = V[0].map((_, j) => V.reduce((a, r) => a + r[j], 0)), tot = R.reduce((a, b) => a + b, 0);
  const Vh = R.map((r) => C.map((c) => r * c / tot));
  const B1 = at(MXF(0, 40, V, { cw: 66, ch: 46, z: 17, max: 4, c: SUB, dp: 2, lab: ['V = M0', tex(String.raw`^{\circ 2}`), ' (Adam: 12 values)'], lc: 'amber' })) + lt(270, 'stores the 2nd moment v per element', 'ink', 20) + lt(302, 'momentum m per element too: two states');
  const A1 = at(MXF(0, 40, R.map((v) => [v]), { cw: 70, ch: 46, z: 17, max: 7, c: NEW, dp: 2, lab: 'row sums R', lc: 'g' }) + MXF(100, 40, [C], { cw: 66, ch: 46, z: 17, max: 7, c: NEW, dp: 2, lab: 'column sums C', lc: 'g' })
      + AR(310, 130, 380, 130, 'var(--mute)', 3) + T(345, 116, 'rebuild', { z: 15, b: 700, c: 'mute' })
      + MXF(400, 40, Vh, { cw: 66, ch: 46, z: 17, max: 4, c: 'var(--ink)', dp: 2, lab: ['rebuild ', tex(String.raw`\hat V = RC/\mathbf{1}^\top R`)] }))
    + lt(270, 'stores only 4 row and 3 column sums, no momentum', 'g', 20) + lt(302, 'large cells survive: 4.00 → 3.87') + lt(334, 'small cells drift: 0.25 → 0.01');
  principle({ part: 'p2', sub: 'Adafactor: V rebuilt from row · column sums', short: 'Adafactor figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Keeping 4 row and 3 column sums instead of 12 values\nrebuilds **large cells closely, small cells loosely**', metric: 'state memory (4096 × 4096)',
    B: { h: 'Adam: v and m per element', fig: B1, v: 33.6, t: '33.6M' }, A: { h: 'Adafactor: row · column sums only', fig: A1, v: .008192, t: '8,192' },
    keep: 'Translation quality is similar: with warmup, BLEU 25.4 for Adam vs 25.0 for Adafactor (Table 2)',
    foot: foot('Example: V is M0 squared elementwise (EMA-off limit). R = row sums, C = column sums, ' + tex(String.raw`\mathbf{1}^\top R = 12.74`) + '. Values computed by hand. Bars: state elements for one W: ' + tex(String.raw`2\cdot 4096^2 \approx 33.6\text{M}`) + ', ' + tex(String.raw`4096 + 4096 = 8192`) + '; bars start at 0. Added stabilizers: update clipping (cut when RMS(U) exceeds d) and relative step (proportional to weight RMS).') });
}
{
  const R = [['Setting (Table 2)', 'momentum · 2nd moment', 'warmup', 'no warmup'],
    ['(B) Adam', 'β₁ = 0.9 · full', '25.4', '23.1'], ['(A) momentum off', 'β₁ = 0 · full', '25.6', '0.1'], ['(C) factored', 'β₁ = 0 · row · col sums', '25.4', '0.2'],
    ['(J) + clipping d = 1', 'β₁ = 0 · row · col sums', '25.6', '22.4'], ['(O) Adafactor', '+ ' + tex(String.raw`1 - t^{-0.8}`) + ' · relative step', '25.0', '25.5']];
  evid({ part: 'p2', sub: 'Adafactor: evidence', short: 'Adafactor evidence',
    title: 'Momentum off with only row · column sums gives 0.2\nwithout warmup; **adding clipping · relative step gives 25.5**',
    body: table(120, 352, [320, 360, 180, 200], R, 72, 20, (i, j) => (i === 5 && j === 3) || (i === 3 && j === 1), .2)
      + cardS({ x: 120, y: 820, w: 1140, h: 120, d: .3 }, inner(40, 36, 1060, 19, 'Transformer WMT\'14 En→De, 100k steps, newstest2013 dev BLEU. The text’s §4.1 "23.6 vs. 23.4" conflicts with (A) · (B) 25.6 / 25.4 in the table, so table values are used', 'b5 m')),
    nar: [['e', 'Controlled comparison (Table 2, with / without warmup): Adam 25.4 / 23.1; momentum off with only row · column sums 25.4 / <b class="am">0.2</b>; adding clipping d = 1 25.6 / 22.4; Adafactor with relative step too 25.0 / <b class="g">25.5</b>'],
      ['l', '"It is not clear whether relative step size has an affect on stability"; on the cause of instability, "supports our hypothesis … but does not prove it"; experiments cover one machine translation task. Only the element-wise 2nd moment is approximated, so row · column correlations are still unused']],
    foot: foot(paper('Adafactor', 2018, '1804.04235') + ' §9.1 Table 1 · 2, §4.1, §5, §10. 4096 × 4096 state: ' + tex(String.raw`2 \cdot 4096^2 \approx 33.6\text{M}`) + ', ' + tex(String.raw`4096 + 4096 = 8192`) + '.') });
}

/* ---------- PART 3 행렬 전처리 ---------- */
mapSlide(MAPCFG, 'p3', 3, 'The matrix branch replaces per-element v\nwith **row and column preconditioners L · R**', 'Matrix map');
drv({ part: 'p3', sub: 'Shampoo: derivation', short: 'Shampoo derivation', steps: 3,
  title: 'Full-matrix AdaGrad needs an unusable mn × mn matrix,\nso Shampoo **uses small row and column preconditioners**',
  head: 'How to use coordinate correlations without an mn × mn matrix?',
  rows: [[tex(String.raw`\text{full-matrix AdaGrad}:\ \ H \in \mathbb{R}^{mn\times mn}\quad \underbrace{\text{memory } m^2n^2,\ \text{compute } O(m^3n^3)}_{\class{am}{\text{unusable}}}`), 0, 130],
    [tex(String.raw`\class{dl_m_m}{L_t} = L_{t-1} + \class{dl_m_n}{G_t}\class{dl_n_m}{G_t^\top},\qquad \class{dl_n_n}{R_t} = R_{t-1} + \class{dl_n_m}{G_t^\top} \class{dl_m_n}{G_t}`), 1, 100],
    [tex(String.raw`\class{dl_m_n}{W_{t+1}} = W_t - \eta\, \class{dl_m_m}{\class{g}{L_t^{-1/4}}}\, \class{dl_m_n}{G_t}\, \class{dl_n_n}{\class{g}{R_t^{-1/4}}}\qquad \underbrace{= \class{dl_m.n_m.n}{(L^{1/4}\otimes R^{1/4})^{-1}}\class{dl_m.n_1}{\mathrm{vec}(G)}}_{\text{Kronecker preconditioning}}`), 2, 165],
    [tex(String.raw`L_0 = \epsilon I_m,\ R_0 = \epsilon I_n,\qquad \text{memory } \class{g}{m^2 + n^2}`), 3, 90]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'Full-matrix AdaGrad is an mn × mn preconditioner with memory ' + tex(String.raw`m^2n^2`) + ' and compute ' + tex(String.raw`O(m^3n^3)`) + ', so it is "<b class="am">rarely used in practice</b> due to the prohibitive memory and runtime requirements", and diagonal approximations (AdaGrad · Adam) drop correlations between coordinates'],
    ['i', 'Keeping the matrix structure and placing <b class="g">small full preconditioners on rows and columns separately</b> makes the update a Kronecker preconditioning, approximating full-matrix AdaGrad with ' + tex(String.raw`m^2 + n^2`) + ' memory']],
  foot: foot(paper('Shampoo: Preconditioned Stochastic Tensor Optimization', 2018, '1802.09568') + ' §1.1, §1.2, Algorithm 1. ⊗: Kronecker product.') });
{
  /* 누적 없는 Shampoo: L = MMᵀ, R = MᵀM이면 L^{-1/4} M R^{-1/4} = U Σ^{-1/2} Σ Σ^{-1/2} Vᵀ = UVᵀ */
  const SHs = [S0, S0.map((x) => x / Math.sqrt(x * x + 1)), S0.map((x) => x / Math.sqrt(x * x + .01)), S0.map(() => 1)];
  const lab = ['M0 (SGD)', 'ε = 1', 'ε = 0.01', 'no accum. (ε → 0)'];
  let s = '';
  SHs.forEach((v, i) => { s += SVB(40 + i * 250, 40, v, { bw: 40, gp: 16, h: 220, max: 4, c: i ? SUB : 'var(--ink)', one: 1, dp: 2 }) + T(40 + i * 250 + 76, 310, lab[i], { z: 18, b: 800, c: i ? 'amber' : 'ink' }); if (i) s += AR(40 + i * 250 - 70, 150, 40 + i * 250 - 22, 150, 'var(--mute)', 2.5); });
  s += ML(40, 350, ['per singular value ', tex(String.raw`\sigma \to \sigma/\sqrt{\sigma^2+\epsilon}`), ': smaller ε flattens all toward 1'], { a: 'start', z: 18, b: 800, c: 'mute' });
  slides.push({ part: 'p3', sub: 'Shampoo: flattening singular values', short: 'Shampoo figure',
    title: 'In one step Shampoo shrinks large singular values and\nlifts small ones; **smaller ε evens out all directions**', cues: [],
    foot: foot('Example: accumulating M0 alone (' + tex(String.raw`L = MM^\top + \epsilon I`) + ', ' + tex(String.raw`R = M^\top M + \epsilon I`) + ') gives ' + tex(String.raw`L^{-1/4} M R^{-1/4} = U\,\mathrm{diag}\big(\sigma/\sqrt{\sigma^2+\epsilon}\big)V^\top`) + '. Real Shampoo accumulates every step and departs from this limit. Values computed directly.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Singular values after Shampoo preconditioning of M0?' }, svk(40, 90, 1060, 380, 1.05, s))
      + COST(1325, 352, 475, 'Cost (one W)', [['State (Adam → this)', tex(String.raw`2mn`), tex(String.raw`m^2 + n^2`)], ['Extra compute', 'per elem.', 'inv. 4th root'], ['Root every (steps)', '', '20–100']], .4)
      + cardS({ x: 1325, y: 652, w: 475, h: 288, d: .5, head: 'Practical fixes' }, inner(30, 86, 415, 19, 'a dimension above about 1200 gets diagonal Shampoo', 'b5') + hr(170) + inner(30, 190, 415, 19, 'correlations between tensors (layers) ignored', 'b5')) });
}
{
  const R = [['step / s (K40, batch 128)', 'SGD', 'Adam', 'AdaGrad', 'Shampoo'], ['CIFAR-10 ResNet-32', '2.184', '2.184', '2.197', '2.151'], ['CIFAR-10 Inception', '3.638', '3.667', '3.682', '3.506'],
    ['CIFAR-100 ResNet-55', '1.210', '1.203', '1.210', '1.249'], ['LM1B Attention', '4.919', '4.871', '4.908', '3.509']];
  evid({ part: 'p3', sub: 'Shampoo: evidence', short: 'Shampoo evidence',
    title: 'With no controlled comparison, convergence is shown only\nin figures; **the only table numbers are step speeds**',
    body: table(120, 352, [360, 170, 170, 170, 200], R, 72, 20, (i, j) => j === 4 && i > 0, .2)
      + cardS({ x: 120, y: 760, w: 1150, h: 180, d: .3 }, inner(40, 36, 1070, 19, 'Setup: only the optimizer swapped in existing TensorFlow code, batch 128. CIFAR: 10 learning rates searched per optimizer; LM1B: Shampoo only, default η = 1.0', 'b5 m')),
    nar: [['e', '<b class="am">No controlled comparison</b> (convergence results only in figures). Table numbers are step speed only (K40): ResNet-32 SGD · Adam 2.184 vs Shampoo 2.151 step/s, LM1B Adam 4.871 vs 3.509'],
      ['l', 'Inverse 4th roots are recomputed only "once in every 20–100 steps", and the convergence guarantee is convex only. SOAP takes up "additional hyperparameters and computational overhead", the Muon blog "higher wallclock and FLOP overhead due to the usage of inverse-fourth roots"']],
    foot: foot(paper('Shampoo', 2018, '1802.09568') + ' §5, §6 Table 1, Fig.2–4. Follow-ups: arXiv:2409.11321 Abstract, ' + ref('Muon blog', 'https://kellerjordan.github.io/posts/muon/') + ' Shampoo section.') });
}
drv({ part: 'p3', sub: 'SOAP: derivation', short: 'SOAP derivation', steps: 3,
  title: 'Rarer eigendecompositions hurt Shampoo, so SOAP\n**runs Adam in the eigenbasis every step**',
  head: 'How to update the costly basis rarely but the cheap 2nd moment every step?',
  rows: [[tex(String.raw`\text{Claim 1}:\ \ \text{Shampoo}_{1/2} = \text{Adafactor run in Shampoo’s eigenbasis } (Q_L, Q_R)`), 0, 100],
    [tex(String.raw`\class{dl_m_n}{G'} = \class{dl_m_m}{\class{g}{Q_L^\top}}\;\; \class{dl_m_n}{G}\;\; \class{dl_n_n}{\class{g}{Q_R}}\qquad \underbrace{\text{rotate}}_{Q:\ \text{eigenvectors of } L, R}`), 1, 150],
    [tex(String.raw`N' = \mathrm{Adam}(G';\ M, V)\ \text{every step},\qquad \class{dl_m_n}{N} = \class{dl_m_m}{Q_L} \class{dl_m_n}{N'} \class{dl_n_n}{Q_R^\top}\ (\text{rotate back})`), 2, 130],
    [tex(String.raw`\text{only when } t \bmod \class{g}{f} = 0:\ Q_L, Q_R \leftarrow \text{1 power iteration} + \text{QR}`), 3, 100]],
  z: 24, top: 84, x: 84, cues: [],
  nar: [['p', 'Shampoo has "additional hyperparameters and computational overhead" over Adam, and doing eigendecompositions less often to save cost "<b class="am">leads to performance degradation that worsens with this frequency</b>". As motivation it cites Shampoo cutting wall-clock by 28% in AlgoPerf'],
    ['i', 'Shampoo with exponent 1/2 equals Adafactor run in Shampoo’s eigenbasis (Claim 1), so <b class="g">update the basis only occasionally and the 2nd moment Adam-style inside it</b> every step']],
  foot: foot(paper('SOAP: Improving and Stabilizing Shampoo using Adam', 2024, '2409.11321') + ' Abstract, §1, Claim 1, §4, Alg.3 · 4. No rotation for 1D layers and large dimensions (embedding · head). One extra hyperparameter, f.') });
{
  const g = T(0, 20, 'Reduction vs AdamW (360m · 660m, batch 2m tokens, f = 10)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(260, 44, 640, 40, 40, 0, 50, NEW, 'iterations', '40%+') + hb(260, 96, 640, 40, 35, 0, 50, NEW, 'wall-clock', '35%+')
    + T(0, 190, 'Reduction vs Shampoo', { a: 'start', z: 18, b: 800, c: 'mute' }) + hb(260, 210, 640, 40, 20, 0, 50, 'var(--soft2)', 'iter. · wall-clock', 'about 20%')
    + T(0, 306, 'batch 256k, f = 80: vs AdamW', { a: 'start', z: 18, b: 800, c: 'mute' }) + hb(260, 326, 640, 40, 25, 0, 50, 'var(--soft2)', 'iterations', '25%+') + hb(260, 378, 640, 40, 15, 0, 50, 'var(--soft2)', 'wall-clock', '15%+');
  evid({ part: 'p3', sub: 'SOAP: evidence', short: 'SOAP evidence',
    title: 'To reach the same loss, iterations drop 40%+ and\n**wall-clock 35%+ vs AdamW**, but only at 360m · 660m',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Iterations · time to reach the same final loss' }, svk(60, 80, 980, 440, 1.05, g)),
    nar: [['e', 'Controlled comparison: 360m · 660m, batch 2m tokens, 20× Chinchilla tokens, f = 10: vs AdamW, iterations <b class="g">40%+</b> · wall-clock 35%+ lower; vs Shampoo both about 20% lower (from scaling laws fit on short-schedule runs). At batch 256k, f = 80: 25%+ · 15%+'],
      ['l', '"our study focuses on a relatively small scale compared to recent LLMs … this hypothesis remains to be validated". Per-step overhead ' + tex(String.raw`m^3 + n^3 + 2m^2n + 2mn^2`) + ' exceeds Shampoo’s. Fantastic Pretraining Optimizers takes up SOAP’s "1.4×" claim']],
    foot: foot(paper('SOAP', 2024, '2409.11321') + ' Abstract, §5–§6.1 Fig.1–3, §7.3, §9. Follow-up: arXiv:2509.02046 §2. Bars start at 0.') });
}

/* ---------- PART 4 직교화 ---------- */
mapSlide(MAPCFG, 'p4', 4, 'The orthogonalization branch **orthogonalizes momentum**\nand tunes update size and logits', 'Orthogonal map');
{
  /* 단위 구 그림: 2차원 gradient g = (2, 0.5)에 대해 L2 구는 −g/|g|, ∞ 구는 −sign(g)(꼭짓점) */
  const g = [2, .5], gn = Math.hypot(g[0], g[1]), cx = 150, cy = 170, r = 110;
  const ball = (x0, sq, c, lab, d) => (sq ? '<rect x="' + (x0 - r) + '" y="' + (cy - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" style="fill:' + c + ';fill-opacity:.1;stroke:' + c + ';stroke-width:2.5"/>'
      : '<circle cx="' + x0 + '" cy="' + cy + '" r="' + r + '" style="fill:' + c + ';fill-opacity:.1;stroke:' + c + ';stroke-width:2.5"/>')
    + AR(x0, cy, x0 + d[0] * r, cy - d[1] * r, c, 3.5) + dot(x0, cy, 'var(--ink)', 5) + T(x0, 330, lab, { z: 18, b: 800, c: c === NEW ? 'g' : 'ink' });
  const s = ball(cx, 0, 'var(--ink)', 'L2 ball → −g / ‖g‖ (SGD)', [-g[0] / gn, -g[1] / gn]) + ball(cx + 310, 1, 'var(--ink)', '∞ ball → −sign(g) (Adam)', [-1, -1]);
  const m = SVB(0, 40, S0.map((v) => v / F0), { bw: 34, gp: 14, h: 150, max: 1.2, c: 'var(--ink)', one: 1 }) + T(68, 244, 'Frobenius ball', { z: 17, b: 800 })
    + SVB(200, 40, [1, 1, 1], { bw: 34, gp: 14, h: 150, max: 1.2, c: NEW, one: 1 }) + ML(268, 244, ['spectral ball → ', tex(String.raw`UV^\top`)], { z: 17, b: 800, c: 'g' });
  evid({ part: 'p4', sub: 'Old Optimizer, New Norm: belief and counterexample', short: 'Anthology belief',
    title: 'Belief: Adam · Shampoo are approximate 2nd-order methods\n→ Paper: **with EMA off, steepest descent per norm**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Which way does the same gradient go in each norm ball?' }, inner(40, 84, 600, 18, 'vector g = (2, 0.5)', 'b7 m') + svk(40, 120, 640, 340, .95, s)
      + inner(700, 84, 440, 18, 'singular values of matrix M0 (step size set to 1)', 'b7 m') + svk(720, 150, 420, 250, 1, m)
      + src('Belief (paper Abstract): "Deep learning optimizers are often motivated through a mix of convex and approximate second-order theory"', 480)),
    nar: [['p', 'No numerical problem is given. The targets are Adam, Shampoo, Prodigy, and the design rationale is the problem: "past methods do implicitly make decisions about norms, and in a <b class="am">somewhat haphazard manner</b>"'],
      ['i', 'With EMA off, <b class="g">Adam is steepest descent under the ∞-norm and Shampoo under the spectral norm</b> ("squarely first-order"), so design splits into two questions: which norm, and what step size']],
    foot: foot(paper('Old Optimizer, New Norm: An Anthology', 2024, '2409.20325') + ' Abstract, Prologue, Prop.1 · 2 · 5. The two balls and M0 singular values are drawn directly as examples.') });
}
{
  const R = [[tex(String.raw`\textbf{Prop.2}\quad \arg\min_{\Delta w}\ g^\top\Delta w + \tfrac{\lambda}{2}\|\Delta w\|_\infty^2 = -\tfrac{\|g\|_1}{\lambda}\,\mathrm{sign}(g)\ \ (\text{Adam with } \beta_1 = \beta_2 = 0)`), 100],
    [tex(String.raw`\textbf{Prop.5}\quad \text{solution under the spectral norm}\ \ \class{dl_m_n}{\Delta W} = -\eta\, \class{g}{UV^\top}`), 100],
    [tex(String.raw`\text{Shampoo w/o accumulation}:\ \class{dl_m_m}{(GG^\top)^{-1/4}}\, \class{dl_m_n}{G}\, \class{dl_n_n}{(G^\top G)^{-1/4}} = U\Sigma^{-1/2}\,\Sigma\,\Sigma^{-1/2}V^\top = \class{g}{UV^\top}`), 100],
    [tex(String.raw`\text{App. A}:\ \class{dl_m_n}{X} \leftarrow 1.5X - 0.5\,\class{dl_m_n}{X}\class{dl_n_m}{X^\top} \class{dl_m_n}{X}\ \ \Rightarrow\ \ \text{per singular value } f(x) = 1.5x - 0.5x^3 \to 1`), 100]];
  let y = 84; const body = R.map((r) => { const h = inner(44, y, 1100, 23, KT(r[0]), 'b5 nw'); y += r[1]; return h; }).join('');
  const cu = nsRun(S0.map((v) => v / F0), Array(10).fill([1.5, -.5, 0]));
  evid({ part: 'p4', sub: 'Old Optimizer, New Norm: evidence', short: 'Anthology evidence',
    title: 'Shampoo without accumulation equals the optimal step\nunder the spectral norm, **shown by proofs, no experiments**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'What three propositions connect: sign · ' + tex(String.raw`UV^\top`) + ' · Newton-Schulz' }, body + src('The smallest singular value of M0 passes 0.95 after ' + (cu.findIndex((s) => s[2] > .95)) + ' cubic iterations (' + cu.map((s) => s[2].toFixed(2)).slice(0, 8).join(' → ') + ' …)', 496)),
    nar: [['e', '<b class="am">No controlled comparison</b>. No experiments, only propositions and proofs (App. B)'],
      ['l', '"nailing down the precise role of EMA is perhaps still an open problem"; making norm choice a science is "beyond the scope". The Muon blog cites this paper as the source of the Shampoo–orthogonalization link and the NS iteration']],
    foot: foot(paper('Old Optimizer, New Norm', 2024, '2409.20325') + ' Prop.2–5, eq. (15) · (16), App. A eq. (36), App. B. Iteration count computed directly with M0 divided by its Frobenius norm.') });
}
drv({ part: 'p4', sub: 'Muon: derivation', short: 'Muon derivation', steps: 3,
  title: '2D updates are nearly low-rank and Shampoo is costly,\nso Muon **orthogonalizes momentum by Newton-Schulz**',
  head: 'How to bring the momentum matrix close to ' + tex(String.raw`UV^\top`) + ' without inverses?',
  rows: [[tex(String.raw`M_t = \mu M_{t-1} + G_t,\qquad \text{Nesterov: } \mu M_t + G_t`), 0, 90],
    [tex(String.raw`X_0 = \frac{M}{\|M\|_F}\qquad \underbrace{\text{singular values into } [0, 1]}_{\mathrm{Ortho}(cM) = \mathrm{Ortho}(M)}`), 1, 140],
    [tex(String.raw`\class{dl_m_n}{X_{k+1}} = aX_k + b\,(\class{dl_m_n}{X_k}\class{dl_n_m}{X_k^\top})\class{dl_m_n}{X_k} + c\,(\class{dl_m_n}{X_k}\class{dl_n_m}{X_k^\top})^2\class{dl_m_n}{X_k}\qquad \underbrace{\varphi(\sigma) = a\sigma + b\sigma^3 + c\sigma^5}_{(a, b, c) = (3.4445,\ -4.7750,\ 2.0315)}`), 2, 150],
    [tex(String.raw`\class{dl_m_n}{W} \leftarrow W - \eta\, \class{dl_m_n}{X_5} \approx W - \eta\, \class{g}{UV^\top}\qquad(\text{2D hidden only, bf16})`), 3, 90]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'Updates from SGD-momentum and Adam on 2D parameters have "very high condition number … <b class="am">almost low-rank</b>". Flattening with Shampoo costs "higher wallclock and FLOP overhead" from inverse 4th roots, which need float32. Theory: "descending from Bernstein & Newhouse (2024)"'],
    ['i', '<b class="g">Orthogonalizing</b> the momentum matrix boosts "rare directions" suppressed by the few dominant ones (the blog itself says "We speculate"). Orthogonalization is approximated without inverses by a few bf16 Newton-Schulz steps']],
  foot: foot('Keller Jordan, ' + ref('"Muon: An optimizer for hidden layers in neural networks"', 'https://kellerjordan.github.io/posts/muon/') + ', blog, 2024-12-08: Why orthogonalize, Definition, Tuning, Shampoo sections. Embedding · head · scalar · vector parameters use AdamW.') });
{
  const run = nsRun(S0.map((v) => v / F0), Array(5).fill(NSK)), x0 = 70, gw = 170, h = 260, Y = (v) => 40 + h - v / 1.4 * h;
  let s = '<rect x="' + (x0 - 20) + '" y="' + Y(1.3).toFixed(1) + '" width="' + (gw * 6 - 10) + '" height="' + (Y(.7) - Y(1.3)).toFixed(1) + '" style="fill:' + NEW + ';fill-opacity:.1"/>'
    + T(x0 + gw * 6 - 24, Y(1.3) - 8, '[0.7, 1.3] is enough (blog)', { a: 'end', z: 16, b: 700, c: 'g' });
  run.forEach((sv, k) => { s += SVB(x0 + k * gw, 40, sv, { bw: 30, gp: 12, h, max: 1.4, c: k ? NEW : 'var(--ink)', dp: 2, vz: 13 }) + T(x0 + k * gw + 57, 40 + h + 30, k ? 'NS ×' + k : 'start', { z: 17, b: 800, c: k ? 'g' : 'ink' }); });
  const ph = (x) => phi(x, NSK), X2 = (x) => 30 + x / 1.2 * 340, Y2 = (v) => 220 - v / 1.4 * 190;
  const cv = axes(30, 30, 340, 190, [[0, '0'], [.6, '0.6'], [1.2, '1.2']], [[0, '0'], [1, '1']], X2, Y2, 'x', 'φ(x)') + poly([...Array(61).keys()].map((k) => [X2(k / 50), Y2(Math.max(0, ph(k / 50)))]), NEW, 3) + poly([[X2(0), Y2(0)], [X2(1.2), Y2(1.2)]], 'var(--mute)', 1.5, true);
  slides.push({ part: 'p4', sub: 'Muon: NS iterations gathering singular values', short: 'Muon figure',
    title: 'After 5 NS steps, M0’s singular values 0.98 · 0.17 · 0.06\n**gather to ' + run[5].map((v) => v.toFixed(2)).join(' · ') + ' within [0.7, 1.3]**', cues: [],
    foot: foot('Example: ' + tex(String.raw`\varphi(x) = 3.4445x - 4.7750x^3 + 2.0315x^5`) + ' applied 5 times to the singular values of M0 divided by ' + tex(String.raw`\|M_0\|_F = 3.57`) + ' (computed directly). Extra FLOPs ' + tex(String.raw`\le Tm/B`) + ': NanoGPT ' + tex(String.raw`5\cdot 768/524288`) + ', Llama 405B ' + tex(String.raw`5\cdot 16384/16\text{M}`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'M0’s singular values per NS iteration (time axis = iterations)' }, svk(30, 80, 1100, 380, 1.02, s))
      + COST(1325, 352, 475, 'Cost (vs Adam)', [['State', 'm, v', 'm only'], ['+FLOPs NanoGPT', '', '0.7%'], ['+FLOPs 405B', '', '0.5%']], .4)
      + cardS({ x: 1325, y: 652, w: 475, h: 288, d: .5, head: 'NS polynomial' }, svk(60, 66, 400, 290, .75, cv)) });
}
{
  const g = T(0, 20, 'Time to reach the same target (Muon vs AdamW)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + T(0, 70, '1.5B, GPT-2 XL-level HellaSwag (8xH100-hours)', { a: 'start', z: 18, b: 800 }) + hb(220, 88, 640, 40, 13.3, 0, 15, 'var(--soft2)', 'AdamW', '13.3') + hb(220, 136, 640, 40, 10, 0, 15, NEW, 'Muon', '10')
    + T(0, 236, 'CIFAR-10 94% (A100-seconds)', { a: 'start', z: 18, b: 800 }) + hb(220, 254, 640, 40, 3.3, 0, 4, 'var(--soft2)', 'previous record', '3.3') + hb(220, 302, 640, 40, 2.6, 0, 4, NEW, 'Muon', '2.6')
    + T(0, 400, 'NanoGPT speedrun (FineWeb val loss 3.28): 1.35× (2024-10-15 record)', { a: 'start', z: 20, b: 800, c: 'g' });
  evid({ part: 'p4', sub: 'Muon: evidence', short: 'Muon evidence',
    title: '1.5B reaches GPT-2 XL level in **10 hours on 8xH100**\ninstead of AdamW’s 13.3, but curves are figure only',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Headlines reported in the blog' }, svk(60, 84, 980, 440, 1.05, g)),
    nar: [['e', 'Controlled comparison only in a figure (1.5B Muon vs AdamW, "Both optimizers have been tuned"). Headline: 1.5B reaches HellaSwag target in <b class="g">10 hours</b> on 8xH100 vs AdamW 13.3, CIFAR-10 94% 3.3 → 2.6 A100-seconds, NanoGPT speedrun 1.35×'],
      ['l', '"Will Muon scale to larger trainings? (e.g., 20B+ parameters for 1T+ tokens)", how to distribute NS over large clusters, does it work for fine-tuning · RL. "<b class="am">I don\'t know the answers</b> to these questions." Moonlight takes up the first question directly']],
    foot: foot(ref('Muon blog', 'https://kellerjordan.github.io/posts/muon/') + ' (2024-12-08) Results, Remaining open questions. Follow-up: arXiv:2502.16982 Abstract · §1. Bars start at 0.') });
}
drv({ part: 'p4', sub: 'Moonlight: derivation', short: 'Moonlight derivation', steps: 2,
  title: 'At scale Muon’s gains fade and weight RMS grows, so\nMoonlight **adds decay and matches update RMS to AdamW**',
  head: 'How to match update sizes that vary by matrix shape to one AdamW?',
  rows: [[tex(String.raw`\class{dl_A_B}{O} = \mathrm{NS}_5(\class{dl_A_B}{M}) \approx UV^\top\ \ \Rightarrow\ \ \mathrm{RMS}(O) = \sqrt{1/\max(A, B)}\qquad \underbrace{\text{differs by matrix shape}}_{\text{Lemma 1}}`), 0, 140],
    [tex(String.raw`\class{dl_A_B}{W_t} = W_{t-1} - \eta_t\big(\class{g}{0.2\cdot \sqrt{\max(A, B)}}\cdot \class{dl_A_B}{O_t} + \class{g}{\lambda W_{t-1}}\big)\qquad \underbrace{\mathrm{RMS} = 0.2}_{\text{same } \eta, \lambda \text{ as AdamW}}`), 1, 140],
    [tex(String.raw`N = 5,\ \ \mu = 0.95,\ \ \text{embedding · LM head · RMSNorm use AdamW}`), 2, 90]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'Takes up the Muon blog’s question "how to effectively scale … billions of parameters trained with trillions of tokens". Without decay "<b class="am">the performance gains diminish</b> when we scale up", and weight · output RMS leave bf16’s high-precision range. Update RMS varies by shape: too small for dense MLPs, too large for KV head matrices'],
    ['i', 'Update RMS is ' + tex(String.raw`\sqrt{1/\max(A,B)}`) + ', so <b class="g">cancelling it with ' + tex(String.raw`\sqrt{\max(A,B)}`) + ' to match AdamW’s RMS (0.2–0.4)</b> means "Muon can directly reuse the learning rate and weight decay tuned for AdamW"']],
  foot: foot(paper('Muon is Scalable for LLM Training', 2025, '2502.16982') + ' §1, §2.2 Lemma 1, eq. (3) · (4). NS coefficients same as the ' + ref('blog', 'https://kellerjordan.github.io/posts/muon/') + '.') });
{
  /* 원리 장: 모양별 직교화 update RMS(Muon) 대 0.2 · √max(A, B)를 곱한 RMS(Moonlight). 막대는 원문의 800M RMS 맞춤 ablation */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const SH = [['MLP', 1024, 4096], ['attention q', 1024, 1024], ['per-head KV', 512, 128]], rms = SH.map((q) => 1 / Math.sqrt(Math.max(q[1], q[2])));
  const rows = (k) => SH.map((q, i) => { const y = 56 + i * 76; return T(180, y + 24, q[0], { a: 'end', z: 18, b: 700 }) + dimsvg(300, y + 25, [String(q[1]), String(q[2])], 22, 'end')
    + (k ? hb(316, y, 400, 34, .2, 0, .25, NEW, '', '0.2') : hb(316, y, 400, 34, rms[i], 0, .25, SUB, '', rms[i].toFixed(4))); }).join('');
  const B2 = lt(30, 'Muon: orthogonalized update RMS = 1 / √max(A, B)') + rows(0) + lt(300, 'dense MLP too small, KV heads too large', 'ink', 20) + lt(332, '2.812 is Baseline: all × 0.2 · √H, + decay');
  const A2 = lt(30, 'Moonlight: × 0.2 · √max(A, B)') + rows(1) + lt(300, 'all 0.2: reuse AdamW’s LR and decay', 'g', 20) + lt(332, '+ weight decay λW');
  principle({ part: 'p4', sub: 'Moonlight: update RMS by shape', short: 'Moonlight figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Orthogonalized update RMS is 1 / √max(A, B) and varies;\n**multiplying by 0.2 · √max(A, B) makes it 0.2**', metric: '800M val loss',
    B: { h: 'Baseline: all × 0.2 · √H', fig: B2, v: 2.812, t: '2.812' }, A: { h: 'Moonlight: RMS matched to AdamW', fig: A2, v: 2.789, t: '2.789' },
    keep: '800M (MLP [H, 4H]) at 4B tokens; only the scaling changes',
    foot: foot('Example shapes (hidden 1024). RMS = 1/√max(A, B): ' + tex(String.raw`1/\sqrt{4096} = 0.0156`) + ', ' + tex(String.raw`1/\sqrt{1024} = 0.0313`) + ', ' + tex(String.raw`1/\sqrt{512} = 0.0442`) + '. M0 (4×3) goes from √(3/12) = 0.5 to 0.2 with × 0.2√4. Bars: the paper’s 800M ablation; bars start at 0.') });
}
{
  const R = [['Same data, 1.2T tokens', 'AdamW', 'Muon'], ['MMLU', '60.2', '60.4'], ['HumanEval', '29.3', '37.2'], ['MATH', '16.1', '19.8'], ['BBH', '45.3', '43.2']];
  evid({ part: 'p4', sub: 'Moonlight: evidence', short: 'Moonlight evidence',
    title: 'Swapping AdamW for Muon on the same 1.2T tokens gives\n**HumanEval 29.3 → 37.2**, while BBH goes 45.3 → 43.2',
    body: table(120, 352, [420, 200, 200], R, 70, 21, (i, j) => j === 2 && i > 0 && i < 4, .2)
      + cardS({ x: 120, y: 744, w: 900, h: 196, d: .3 }, inner(40, 36, 820, 19, '800M, MLP ' + dimtag('H', '4H') + ', 4B-token val loss: Baseline 2.812 → RMS matching <b class="g">2.789</b> (Table 1)', 'b5') + hr(100) + inner(40, 120, 820, 19, '399M–1.5B scaling law: Muon ' + tex(String.raw`2.506\,C^{-0.052}`) + ', AdamW ' + tex(String.raw`2.608\,C^{-0.054}`), 'b5'))
      + cardS({ x: 1045, y: 352, w: 255, h: 588, d: .35, cls: 'gl', head: 'Same loss' }, inner(24, 120, 210, 46, '52%', 'b8 g') + inner(24, 200, 210, 19, 'training FLOPs Muon needs vs AdamW (AdamW grid search)', 'b5')),
    nar: [['e', 'Controlled comparison: (a) at 800M, changing only RMS matching moves val loss 2.812 → 2.789. (b) 399M–1.5B scaling law: same loss with "<b class="g">about 52% training FLOPs</b>". (c) same data, 1.2T-token intermediate checkpoint (before LR decay): Moonlight-A (AdamW) vs Muon. With/without decay figure only'],
      ['l', '"the suboptimal performance of models pretrained with AdamW when fine-tuned with Muon, and vice versa" (GSM8K: Muon → Muon SFT 68.0, AdamW → Muon SFT <b class="am">62.1</b>). Mixing Muon and AdamW is also left open']],
    foot: foot(paper('Muon is Scalable for LLM Training', 2025, '2502.16982') + ' Table 1 · 3 · 4 · 6, Fig.1a · 2, §5. C: training compute.') });
}
drv({ part: 'p4', sub: 'Kimi K2 MuonClip: derivation', short: 'K2 derivation', steps: 3,
  title: 'At scale, Muon’s attention logits exceed 1000, so\nMuonClip **shrinks Wq · Wk per head instead of logits**',
  head: 'How to suppress the weight growth behind logits instead of clipping them?',
  rows: [[tex(String.raw`S^h_{\max} = \frac{1}{\sqrt d}\max_{i,j} \class{dl_1_d}{Q^h_i} \class{dl_d_1}{K^{h\top}_j}\qquad \underbrace{\text{already computed in forward}}_{\text{max logit of head } h \text{ in the batch}}`), 0, 140],
    [tex(String.raw`\gamma_h = \min\big(1,\ \tau / S^h_{\max}\big),\qquad \tau = 100`), 1, 90],
    [tex(String.raw`\text{MLA}:\ W^h_{qc}, W^h_{kc} \leftarrow \cdot\,\class{g}{\sqrt{\gamma_h}},\quad W^h_{qr} \leftarrow \cdot\,\class{g}{\gamma_h},\quad \text{shared } k_R\ \text{unchanged}`), 2, 100],
    [tex(String.raw`\text{Muon}\big(0.2\sqrt{\max(n,m)},\ \text{decay}\big)\ \text{then applied},\ \ \text{this step’s fwd · bwd unchanged}`), 3, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', '<b class="am">Not a Moonlight limit but newly observed at scale</b>: "exploding attention logits, an issue that occurs more frequently with Muon but less with AdamW". In a 9B-active · 53B MoE the max logit would "quickly exceed a magnitude of 1000". Soft-capping does not stop QK products growing before the cap, and QK-Norm is unusable in MLA since keys are not materialized'],
    ['i', 'Logit size is set by the spectral norm of ' + tex(String.raw`W_qW_k^\top`) + ', so instead of clipping logits, <b class="g">rescale ' + tex(String.raw`W_q, W_k`) + ' per head right after the update</b>, suppressing the weight growth behind it']],
  foot: foot(paper('Kimi K2: Open Agentic Intelligence', 2025, '2507.20534') + ' §2.1, Algorithm 1. q_C · k_C: per-head components, q_R · k_R: shared rotary components. Moonlight cited only for efficiency.') });
{
  /* 원문 Fig.2의 모양만 옮긴 개념도(수치 곡선 아님): 왼쪽 vanilla Muon은 중규모 run에서 1000을 넘고, 오른쪽 MuonClip은 100에서 눌림 */
  const x0 = 70, w = 460, h = 260, y0 = 40;
  const A = axes(x0, y0, w, h, [[0, '0'], [7500, '7.5k'], [15000, '15k']], [[0, '0'], [500, '500'], [1000, '1000']], (t) => x0 + t / 15000 * w, (v) => y0 + h - v / 1200 * h, 'step (mid-scale run)', 'max logit');
  const van = poly([...Array(31).keys()].map((k) => { const t = k * 500; return [x0 + t / 15000 * w, y0 + h - Math.min(1180, 30 + 1150 * Math.pow(t / 15000, 1.6)) / 1200 * h]; }), SUB, 3.5);
  const x1 = 660, B2 = axes(x1, y0, w, h, [[0, '0'], [70000, '70k'], [200000, '200k']], [[0, '0'], [50, '50'], [100, '100']], (t) => x1 + t / 200000 * w, (v) => y0 + h - v / 120 * h, 'step (all of Kimi K2)', 'max logit');
  const clip = poly([...Array(41).keys()].map((k) => { const t = k * 5000, v = t < 70000 ? Math.min(100, 20 + 80 * t / 20000) : 100 - 40 * (t - 70000) / 130000; return [x1 + t / 200000 * w, y0 + h - v / 120 * h]; }), NEW, 3.5);
  const s = A + van + T(x0 + 16, y0 + 24, 'vanilla Muon: above 1000', { a: 'start', z: 18, b: 800, c: 'amber' }) + B2 + clip + L(x1 + 70000 / 200000 * w, y0, x1 + 70000 / 200000 * w, y0 + h, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5')
    + T(x1 + 70000 / 200000 * w - 8, y0 + 24, 'held at τ = 100', { a: 'end', z: 17, b: 800, c: 'g' }) + T(x1 + 70000 / 200000 * w + 8, y0 + 24, 'clip off after 70k', { a: 'start', z: 17, b: 800, c: 'mute' });
  slides.push({ part: 'p4', sub: 'Kimi K2: max logit over training steps', short: 'K2 figure',
    title: 'Vanilla Muon’s max logit exceeds 1000, while\n**MuonClip holds it at τ = 100, then switches itself off**', cues: [],
    foot: foot('Schematic copying only the shape of the paper’s Fig.2 (curve values not read). Left: 9B-active · 53B MoE mid-scale run; right: full Kimi K2 training. arXiv:2507.20534 §2.1 Fig.2, Self-deactivation paragraph.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'A head’s max logit as training proceeds (schematic)' }, svk(30, 84, 1160, 380, .96, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, cls: 'gl', head: 'More with Muon: hypothesis' }, inner(30, 92, 415, 20, 'Muon updates are full-rank with equal singular values, so weight singular vectors align easily with updates', 'b5') + hr(250)
        + inner(30, 274, 415, 20, tex(String.raw`q_i \cdot k_j = (x_iW_q)\cdot(x_jW_k)`) + ': "The product ' + tex(String.raw`W_qW_k^\top`) + ' squares the spectral norm"', 'b5') + inner(30, 460, 415, 18, 'Paper App. E: "We give our hypothesis below"', 'b5 m')) });
}
{
  const s = T(0, 20, 'When QK-Clip was active (Kimi K2, 15.5T tokens)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + '<rect x="0" y="44" width="300" height="56" rx="8" style="fill:' + NEW + ';fill-opacity:.8"/>' + T(150, 80, 'first 70k steps', { z: 20, b: 800, c: 'bg' })
    + '<rect x="306" y="44" width="680" height="56" rx="8" style="fill:var(--soft2)"/>' + T(646, 80, 'after 70k steps: clip inactive', { z: 19, b: 700 })
    + T(0, 140, '12.7% of heads clipped at least once', { a: 'start', z: 20, b: 800, c: 'g' })
    + T(0, 230, 'Small-scale controlled comparison: 0.5B active · 3B total MoE', { a: 'start', z: 18, b: 600, c: 'mute' })
    + T(0, 276, 'vanilla Muon vs MuonClip (τ = 30)', { a: 'start', z: 20, b: 600 }) + T(0, 316, 'loss curve difference "negligible" (figure only) · no significant downstream drop (no numbers)', { a: 'start', z: 19, b: 700 })
    + T(0, 390, 'With/without QK-Clip comparison at 9B: none', { a: 'start', z: 19, b: 600, c: 'amber' });
  evid({ part: 'p4', sub: 'Kimi K2 MuonClip: evidence', short: 'K2 evidence',
    title: 'In a 0.5B-active MoE, harsh clipping at τ = 30 keeps\nloss the same; **15.5T tokens trained with no loss spike**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Does clipping stop explosions without hurting training?' }, svk(60, 90, 1000, 420, 1.04, s)),
    nar: [['e', 'Controlled comparison (small scale): 0.5B active · 3B total MoE, vanilla Muon vs MuonClip (τ = 30): "negligible effects on the loss curve" (figure only), downstream "no statistically significant degradation". No with/without comparison at 9B. Headline: 15.5T tokens "<b class="g">zero loss spike</b>", 12.7% of heads clipped in the first 70k steps'],
      ['l', 'No optimizer limits stated; the cause is explained as "We give our hypothesis below". Clipping is a <b class="am">post-hoc fix</b> that shrinks weights after logits grow. Later, DeepSeek-V4 reports preventing logit explosion without QK-Clip via query · KV RMSNorm']],
    foot: foot(paper('Kimi K2', 2025, '2507.20534') + ' App. D Fig.12, §2.1 Fig.2 · 3, App. E. Follow-up: arXiv:2606.19348 §2.4.') });
}
{
  const ks = Array(8).fill(NSK).concat([NSB, NSB]), run = nsRun(S0.map((v) => v / F0), ks), x0 = 60, gw = 98, h = 250, Y = (v) => 40 + h - v / 1.4 * h;
  let s = '<rect x="' + (x0 + 8.5 * gw) + '" y="30" width="' + (2.5 * gw) + '" height="' + (h + 20) + '" rx="8" style="fill:' + NEW + ';fill-opacity:.1"/>'
    + T(x0 + 4.5 * gw, 20, 'first 8: (3.4445, −4.7750, 2.0315)', { z: 17, b: 800, c: 'amber' }) + T(x0 + 9.7 * gw, 20, 'last 2: (2, −1.5, 0.5)', { z: 17, b: 800, c: 'g' });
  run.forEach((sv, k) => { s += SVB(x0 + k * gw, 40, sv, { bw: 22, gp: 6, h, max: 1.4, c: k > 8 ? NEW : k ? SUB : 'var(--ink)', nov: 1, one: k === 10 ? 1 : 0 }) + T(x0 + k * gw + 36, 40 + h + 28, k ? String(k) : 'start', { z: 16, b: 800, c: k > 8 ? 'g' : 'mute' }); });
  s += T(x0, 40 + h + 64, 'after 8: ' + run[8].map((v) => v.toFixed(2)).join(' · '), { a: 'start', z: 18, b: 800, c: 'amber' }) + T(x0 + 11 * gw, 40 + h + 64, 'after 10: ' + run[10].map((v) => v.toFixed(2)).join(' · '), { a: 'end', z: 18, b: 800, c: 'g' });
  slides.push({ part: 'p4', sub: 'DeepSeek-V4 Muon: where it was stuck and 2-stage NS', short: 'V4 problem',
    title: 'The paper cites only fast convergence · stability for Muon;\nV4 **splits 10 NS steps into 8 fast + 2 precise**', cues: [],
    foot: foot('Example: V4’s coefficient sequence applied as is to M0’s singular values (divided by the Frobenius norm; computed directly). The last-2 coefficients (2, −1.5, 0.5) match the default in the ' + ref('Muon blog', 'https://kellerjordan.github.io/posts/muon/') + '. ' + paper('DeepSeek-V4', 2026, '2606.19348') + ' §2.4 eq. (28), Algorithm 1.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'M0’s singular values per NS iteration (time axis = iterations)' }, svk(20, 84, 1140, 380, 1, s))
      + NC(1325, 352, 475, 588, [['p', '<b class="am">The paper gives no motivation from a prior method’s limit</b>. The only reason for Muon is "due to its faster convergence and improved training stability", citing Jordan 2024 and Liu 2025 (Moonlight)'],
        ['i', 'Fast coefficients gather singular values near 1 ("drive rapid convergence"), then <b class="g">precise coefficients pin them at 1</b> ("stabilize the singular values precisely at 1"). Logit explosion is prevented by attention structure (query · KV RMSNorm), not optimizer-side clipping']]) });
}
{
  const R = [['Module', 'optimizer', 'Setting'], ['All other matrices (attention · MoE etc.)', 'Muon', 'Nesterov, μ = 0.95, decay 0.1, update RMS 0.18'], ['embedding · prediction head', 'AdamW', 'β = (0.9, 0.95), ε = ' + tex(String.raw`10^{-20}`) + ', decay 0.1'],
    ['mHC static bias · gating', 'AdamW', 'only in §2.4 (not in the §4.2.2 list)'], ['All RMSNorm weights', 'AdamW', ''], ['QK-Clip', 'not used', 'RMSNorm on query · KV']];
  evid({ part: 'p4', sub: 'DeepSeek-V4 Muon: evidence', short: 'V4 evidence',
    title: 'With no ablation vs AdamW, of 0.18 or 2-stage NS,\n**Flash 32T · Pro 33T tokens were trained with Muon**',
    body: table(120, 352, [440, 170, 540], R, 74, 19, (i, j) => j === 1 && i === 1, .2)
      + cardS({ x: 120, y: 820, w: 1190, h: 120, d: .3 }, inner(40, 30, 1110, 19, '"we do not employ the QK-Clip technique (Liu et al., 2025)": QK-Clip is cited to Moonlight. QK-Clip comes from Kimi K2 (Bai et al., 2025a in the paper’s references)', 'b5 m')),
    nar: [['e', '<b class="am">No controlled comparison</b>. No ablation vs AdamW, of update RMS 0.18, or of 2-stage NS. Headline: Flash 32T · Pro 33T tokens trained (warmup → constant → cosine decay at the end)'],
      ['l', 'No limits of Muon itself are stated. Loss spikes are "consistently tied to outliers in the MoE layers", and of the fixes (Anticipatory Routing, SwiGLU Clamping) "their underlying principles remain insufficiently understood". No reason is given for choosing 0.18']],
    foot: foot(paper('DeepSeek-V4', 2026, '2606.19348') + ' §2.4, §4.2.2, §4.2.3, §6. 0.18 is only described as "for reutilization of the AdamW learning rate".') });
}

/* ---------- PART 5 학습률 스케일링 · 재평가 ---------- */
mapSlide(MAPCFG, 'p5', 5, 'The LR scaling branch sets **LR by width and schedule**\nand re-measures comparisons', 'Scaling map');
{
  /* 개념도: 폭별 loss–log₂(LR) 곡선. SP는 폭이 커질수록 최소점이 왼쪽으로, μP는 같은 자리(원문 Fig.1 · 3의 모양만) */
  const Wd = [256, 1024, 8192], x0 = 50, w = 430, h = 250, y0 = 40, X = (x) => x0 + (x + 14) / 10 * w, Yl = (v) => y0 + h - (v - .5) / 1.6 * h;
  const panel = (dx, opt, lab, c) => { let s = axes(x0 + dx, y0, w, h, [[-14, '2⁻¹⁴'], [-9, '2⁻⁹'], [-4, '2⁻⁴']].map((q) => [q[0], '']), [], (x) => X(x) + dx, Yl, 'log₂ LR →', 'loss').replace('log₂ LR →', 'learning rate (log axis) →');
    Wd.forEach((wd, i) => { const k = Math.log2(wd / 256), xs = opt(k), base = 1.2 - .18 * k / 5 * 3;
      s += poly([...Array(41).keys()].map((q) => { const x = -14 + q / 4; return [X(x) + dx, Yl(Math.min(2.1, base + .045 * Math.pow(x - xs, 2)))]; }), i === 2 ? c : 'var(--mute)', i === 2 ? 3.5 : 2.5) + dot(X(xs) + dx, Yl(base), i === 2 ? c : 'var(--mute)', 6)
        ; });
    return s + T(x0 + dx + w / 2, 20, lab, { z: 19, b: 800, c: c === NEW ? 'g' : 'amber' }) + T(x0 + dx + w / 2, y0 + h + 84, 'gray: width 256 · 1024, color: width 8192', { z: 15, b: 700, c: 'mute' }); };
  const s = panel(0, (k) => -7 - .66 * k, 'SP: optimum moves with width', SUB) + panel(540, () => -9.5, 'μP: optimum stays put', NEW);
  evid({ part: 'p5', sub: 'μP: belief and where it was stuck', short: 'μP belief',
    title: 'Belief: optimal hyperparameters do not depend on width\n→ Paper: **under SP the optimal LR moves about 10×**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Loss–learning-rate curves for widths 256 · 1024 · 8192 (schematic)' }, svk(30, 80, 1100, 350, 1, s)
      + src('Belief (paper §3): "a nontrivial fraction of papers in deep learning fixes all HPs when comparing against baselines, which reflects an assumption that the optimal HPs should be stable"', 470)),
    nar: [['p', 'Under standard parametrization (SP), an MLP’s optimal learning rate "<b class="am">shifts by roughly an order of magnitude</b> as the width increases from 256 to 8192". Yet many papers compare with the baseline’s HPs (the belief). Tuning large models directly is costly'],
      ['i', 'Under SP, per-layer update speeds diverge as width grows (logits blow up, embeddings barely learn), so optimal HPs move; μP scales so that <b class="g">"all hidden activations update with the same speed in terms of width"</b>, making optimal HPs width-independent']],
    foot: foot(paper('Tensor Programs V: Tuning Large Neural Networks via Zero-Shot Hyperparameter Transfer', 2022, '2203.03466') + ' §3 Fig.1 · 3, §5. Curves are a schematic copying only the shape of the paper’s figures.') });
}
drv({ part: 'p5', sub: 'μP: scaling rules', short: 'μP derivation', steps: 3,
  title: 'μP shrinks output · hidden init and LR with width,\nso **HPs found on a small proxy transfer as is**',
  head: 'With Adam, what shrinks per layer as width (fan_in) grows? (Table 3)',
  rows: [[tex(String.raw`\text{SP}:\ \ \mathrm{Var}(W_0) \propto 1/\text{fan\_in},\qquad \text{Adam LR} = \eta\ \ (\text{all layers})`), 0, 100],
    [tex(String.raw`\mu\text{P init}:\ \ \text{input · bias } 1/\text{fan\_in},\ \ \text{output } \class{g}{1/\text{fan\_in}^2},\ \ \text{hidden } 1/\text{fan\_in}`), 1, 100],
    [tex(String.raw`\mu\text{P Adam LR}:\ \ \text{input · bias } \eta,\ \ \text{output } \class{g}{\eta/\text{fan\_in}},\ \ \text{hidden } \class{g}{\eta/\text{fan\_in}},\ \ \text{attention } \class{dl_1_d}{q^\top} \class{dl_d_1}{k}/\class{g}{d}`), 2, 110],
    [tex(String.raw`\text{same as SP at base width } n_0\ \Rightarrow\ \text{tune on a small proxy} \to \text{copy HPs}`), 3, 100]],
  z: 24, top: 84, cues: [],
  foot: foot(paper('Tensor Programs V', 2022, '2203.03466') + ' Table 3, eq. (3) · (4), Def.4.1, Alg.1. fan_in: input dimension (width). Transformers divide attention by 1/d instead of ' + tex(String.raw`1/\sqrt d`) + '.') });
{
  const R = [['IWSLT14 De-En (total compute 1x)', 'HP samples', '25%', '50%', '75%', '100%'], ['tuned directly at 1x', '5', '33.62', '35.00', '35.35', '35.45'], ['0.25x proxy, SP as is', '64', 'diverges', '', '', ''], ['0.25x proxy, μTransfer', '64', '35.27', '35.33', '35.45', '35.53']];
  evid({ part: 'p5', sub: 'μP: evidence', short: 'μP evidence',
    title: 'At equal total compute, HPs moved from a 0.25x proxy beat\ndirect tuning: **median BLEU 35.33 vs 35.00**',
    body: table(120, 352, [380, 140, 130, 130, 130, 130], R, 70, 20, (i, j) => i === 3 && j > 1, .2)
      + cardS({ x: 120, y: 690, w: 1180, h: 250, d: .3, head: 'GPT-3 6.7B: tuned on a ~40M proxy (width 256), 7% of the cost' }, inner(40, 84, 540, 20, 'val loss: μTransfer <b class="g">1.98</b> vs rerun 2.03', 'b5') + inner(600, 84, 540, 20, 'LAMBADA 0-shot: 73.5 vs 70.8', 'b5')
        + inner(40, 160, 1100, 19, 'Confounders: only the μP model trained in FP32; the rerun baseline mistakenly used absolute attention', 'b5 am')),
    nar: [['e', 'Controlled comparison (IWSLT14, total compute 1x, BLEU percentiles over 25 trials): direct tuning median 35.00, μTransfer from a 0.25x proxy <b class="g">35.33</b>, SP moved as is diverges. GPT-3 6.7B: 7% tuning cost, val loss 1.98 vs 2.03 (with confounders)'],
      ['l', '"initialization does not transfer well across depth, and depth transfer generally still does not work for post-layernorm Transformers", "the optimal HP still shifts slightly for smaller models", dropout · weight decay are "Not µTransferable". Transfer across training length only checked empirically on Transformers']],
    foot: foot(paper('Tensor Programs V', 2022, '2203.03466') + ' Table 1 · 4, §7.3 Table 7, §6.1, §11. HP samples = number of samples within the same total compute.') });
}
{
  /* 학습률 곡선 예시: cosine(T = S)는 S마다 다른 곡선, WSD는 하나의 상수 구간에서 40N · 60N · 80N 지점에 10% decay 가지 */
  const x0 = 70, w = 1000, h = 250, y0 = 50, Sx = 80, X = (t) => x0 + t / Sx * w, Y = (v) => y0 + h - v * h;
  const cosC = (S) => poly([...Array(61).keys()].map((k) => { const t = k / 60 * S; return [X(t), Y(.1 + .9 * .5 * (1 + Math.cos(Math.PI * t / S)))]; }), 'var(--mute)', 2.5, true);
  const br = (T0) => poly([...Array(21).keys()].map((k) => { const t = T0 + k / 20 * T0 / 9; return [X(t), Y(Math.pow(.5, (t - T0) / (T0 / 9) * 3.3))]; }), NEW, 3.5);
  let s = axes(x0, y0, w, h, [[0, '0'], [40, '40N'], [60, '60N'], [80, '80N']], [[0, '0'], [1, 'η']], X, Y, 'training tokens (N = model parameters)', 'learning rate');
  s += cosC(40) + cosC(80) + T(X(41), Y(.13), 'cosine(T = S = 40N)', { a: 'start', z: 16, b: 700, c: 'mute' }) + T(X(56), Y(.62), 'cosine(T = S = 80N)', { a: 'start', z: 16, b: 700, c: 'mute' })
    + poly([[X(0), Y(1)], [X(72), Y(1)]], NEW, 4) + br(36) + br(54) + br(72) + T(X(8), Y(1) - 12, 'WSD: keep one constant η', { a: 'start', z: 17, b: 800, c: 'g' }) + T(X(72), Y(1) - 12, '10% decay wherever wanted', { a: 'end', z: 17, b: 800, c: 'g' });
  evid({ part: 'p5', sub: 'MiniCPM WSD: where it was stuck and method', short: 'WSD problem',
    title: 'Cosine is optimal only if its period T equals total steps S,\nso WSD **decays briefly from anywhere in a constant phase**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'How to avoid fixing training length in advance? (shape example)' }, '<div class="abs nw" style="left:44px;top:84px;font-size:22px">' + KT(tex(String.raw`\mathrm{WSD}(T; s) = \begin{cases} \tfrac{s}{W}\eta & s < W \\ \eta & W < s < T \\ \class{g}{f(s-T)}\,\eta & T < s < S \end{cases}`)) + '</div>' + svk(20, 236, 1100, 360, .9, s)),
    nar: [['p', 'For cosine, "the lowest loss is always achieved by the Cosine(T) where T = S. Both T < S and T > S are not optimal", so training length must be fixed in advance, and measuring scaling laws over m models × m data sizes costs <b class="am">' + tex(String.raw`O(m^2)C`) + '</b>. μP’s limits are not cited as motivation'],
      ['i', 'Cosine at T = S works because "the high-LR phase is long and the decay thorough"; <b class="g">splitting the two phases explicitly</b> reaches the cosine optimum from any stable checkpoint, so length need not be fixed in advance']],
    foot: foot(paper('MiniCPM: Unveiling the Potential of Small Language Models with Scalable Training Strategies', 2024, '2404.06395') + ' §4.1–§4.2 Fig.4, §4.5, eq. (1). Curves are shape examples. f: decreasing function (exponential annealing in actual training). HP search with μP.') });
}
{
  const g = T(0, 20, 'Varying decay length from the same stable checkpoint (0.036B)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + '<rect x="0" y="44" width="250" height="60" rx="8" style="fill:' + SUB + ';fill-opacity:.8"/>' + T(125, 82, '2.5% of tokens: short', { z: 20, b: 700, c: 'bg' })
    + '<rect x="270" y="44" width="420" height="60" rx="8" style="fill:' + NEW + ';fill-opacity:.8"/>' + T(480, 82, '10% of tokens: enough', { z: 20, b: 700, c: 'bg' })
    + T(0, 150, 'loss after decay: equal to or below cosine (T = S) (figure only)', { a: 'start', z: 19, b: 600, c: 'g' })
    + T(0, 230, 'By-product: compute-optimal data / model ratio', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(260, 250, 600, 40, 20, 0, 200, 'var(--soft2)', 'Chinchilla', '20') + hb(260, 300, 600, 40, 192, 0, 200, NEW, 'MiniCPM (WSD)', 'about 192');
  evid({ part: 'p5', sub: 'MiniCPM WSD: evidence', short: 'WSD evidence',
    title: 'At 0.036B, WSD’s loss after decay is at or below the cosine\noptimum; **10% of tokens for decay suffices, 2.5% does not**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'How long must the decay phase be?' }, svk(60, 86, 980, 380, 1.05, g)),
    nar: [['e', 'Controlled comparison (0.036B): loss after decays started at 40N · 60N · 80N is "equal to or lower than the Cosine LRS at step T = S"; on decay length, "<b class="g">10% of the total tokens is sufficient</b> … 2.5% … falls short" (figure only). By-product: ' + tex(String.raw`D_{\text{opt}}/N_{\text{opt}} \approx 192`)],
      ['l', '"this paper does not extend to training an LLM to validate the scaling law. The application of WSD LRS on LLMs has <b class="am">not been fully explored</b>"; batch · LR search is coordinate descent, so "more rigorous methods are welcomed". Later, Hägele 2024 showed constant + cooldown scales like cosine']],
    foot: foot(paper('MiniCPM', 2024, '2404.06395') + ' §4.2 Fig.5 · 6, §4.5, §6.3, App. A.2. Follow-up: arXiv:2405.18392. Bars start at 0.') });
}
{
  const ph = [['Phase I', 'several scales · data ratios', ['coordinate-descent sweeps', 'find scale-sensitive HPs']], ['Phase II', 'mid scale', ['refine sensitive HPs,', 'pick promising optimizers']], ['Phase III', '1.2B', ['extrapolate by HP law', '(within 3e-3 of true opt.)']]];
  let s = '';
  ph.forEach((p, i) => { const x = i * 330; s += B(x, 40, 300, 220, i === 2 ? NEW : 'var(--soft2)', i === 2 ? 'var(--gs)' : 'var(--card)', 12) + T(x + 150, 84, p[0], { z: 22, b: 800, c: i === 2 ? 'g' : 'ink' }) + T(x + 150, 118, p[1], { z: 16, b: 700, c: 'mute' }) + T(x + 150, 176, p[2][0], { z: 18, b: 600 }) + T(x + 150, 206, p[2][1], { z: 18, b: 600 }); if (i) s += AR(x - 26, 150, x - 4, 150, 'var(--mute)', 3); });
  evid({ part: 'p5', sub: 'Fantastic Optimizers: where it was stuck and method', short: 'Fantastic problem',
    title: 'Claims of 1.4–2× for alternatives rest on unequal tuning,\nso Fantastic **re-measures with each optimizer tuned**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'How to fairly measure 11 optimizers × 4 scales × 1–8× Chinchilla?' }, svk(40, 96, 1000, 280, 1.1, s)
      + src('speedup = tokens AdamW used / tokens this optimizer used for the same loss. Llama architecture 130M · 300M · 520M · 1.2B, compared by end-of-training loss', 470)),
    nar: [['p', '"despite numerous claims that alternative optimizers offer 1.4 to 2× speedup" (Sophia · MARS · Muon 2×, SOAP 1.4×, Dion 3×), the causes are "<b class="am">(i) unequal hyperparameter tuning</b> and (ii) limited or misleading evaluation setups". At 130M, changing only the GPT-3 recipe’s learning rate gives about 2× (figure only)'],
      ['i', 'Optimal HPs differ by optimizer (e.g. weight decay about 0.6 for Lion, 0.1 for AdamW), so a fair test <b class="g">tunes each optimizer separately</b> and compares at end of training across scales · data ratios']],
    foot: foot(paper('Fantastic Pretraining Optimizers and Where to Find Them', 2025, '2509.02046') + ' Abstract, §1, §2, §3.1–§3.4, Fig.1. Optimizer count: "ten" in the Abstract, "eleven" in the text (AdamW included).') });
}
{
  const g = T(0, 20, 'Claimed speedups (list in paper §2)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(250, 44, 560, 34, 2, 0, 3.2, SUB, 'Sophia · MARS · Muon', '2×') + hb(250, 86, 560, 34, 1.4, 0, 3.2, SUB, 'SOAP', '1.4×') + hb(250, 128, 560, 34, 3, 0, 3.2, SUB, 'Dion', '3×')
    + T(0, 214, 'Speedups re-measured with equal tuning (values in the text)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(250, 238, 560, 34, 1.4, 0, 3.2, 'var(--soft2)', 'upper bound (130M)', '1.4×') + hb(250, 280, 560, 34, 1.3, 0, 3.2, 'var(--soft2)', '≤ 520M (matrix family)', 'about 1.3×') + hb(250, 322, 560, 34, 1.1, 0, 3.2, NEW, '1.2B (NAdamW · Muon · SOAP)', 'about 1.1×')
    + T(0, 410, 'scalar family averages under 1.2×; Lion · Adam-mini up to 5% slower', { a: 'start', z: 18, b: 700, c: 'mute' });
  evid({ part: 'p5', sub: 'Fantastic Optimizers: belief and counterexample', short: 'Fantastic belief',
    title: 'Belief: alternative optimizers are 1.4–2× faster than AdamW\n→ Paper: **with equal tuning, about 1.1× at 1.2B**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Claims vs re-measurement (tokens to reach the same loss)' }, svk(50, 80, 1000, 430, 1.04, g)),
    nar: [['e', 'Controlled comparison: speedup upper bound 1.4× (130M, matrix family), about 1.3× up to 520M; at 1.2B NAdamW · Muon · SOAP are all <b class="g">about 1.1×</b>, with no downstream gain. Rankings can flip at intermediate checkpoints. Per-size ratios figure only'],
      ['l', '"we haven\'t scaled to models larger than 1.2B parameters". The conclusion differs from Moonlight (about 52% FLOPs for the same loss up to 1.5B), and the paper does not analyze why. Within the text the optimizer count ("ten" · "eleven") and upper bound (1.5× · 1.4×) vary by section']],
    foot: foot(paper('Fantastic Pretraining Optimizers', 2025, '2509.02046') + ' Abstract, §1, §2, §4.1 Fig.3 · 4 · 5, Table 5, §6. Moonlight: arXiv:2502.16982 Fig.1a. Bars start at 0.') });
}

/* ---------- PART 6 정리 ---------- */
{
  const R = [['Method', 'P · what changed', 'State (one W)', 'Evidence headline', 'Same branch (selected)'],
    ['Adam', 'per element ' + tex(String.raw`\hat m/\sqrt{\hat v}`) + ' + bias corr.', tex(String.raw`2mn`), 'VAE grid (figure only)', 'Lion · Sophia'],
    ['AdamW', 'decay outside adaptation', tex(String.raw`2mn`), 'test error 15% relative', 'LAMB · AdEMAMix · MARS'],
    ['Adafactor', 'v as row · column sums', tex(String.raw`m + n`), 'BLEU 25.5, no warmup', '8-bit Optimizers'],
    ['Shampoo', 'L, R Kronecker precond.', tex(String.raw`m^2 + n^2\ (+mn)`), 'no controlled comparison', 'Distributed Shampoo'],
    ['SOAP', 'Adam in the eigenbasis', tex(String.raw`m^2 + n^2 + 2mn`), 'iter. −40% · time −35%', 'KL-SOAP']];
  slides.push({ part: 'p6', sub: 'Summary ① element-wise · matrix', title: 'The element-wise branch cut state and fixed decay;\n**the matrix branch added state to use correlations**', short: 'Summary ①', cues: [],
    foot: foot('State is per W ∈ m × n; whether momentum is included varies by implementation (Adafactor with β₁ = 0). SOAP state = L, R + M, V in the rotated space.'),
    body: table(120, 352, [220, 400, 300, 360, 360], R, 82, 20, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Method', 'P · what changed', 'Evidence headline', 'Same branch (selected)'],
    ['Old Optimizer, New Norm', 'reread as per-norm steepest descent', 'no controlled comp. (proofs only)', 'Modular Duality · Scion'],
    ['Muon', tex(String.raw`UV^\top`) + ' by 5 NS steps', '1.5B 10 vs 13.3 h (figure comp.)', 'Polar Express · Dion'],
    ['Moonlight', 'RMS 0.2 matching + decay', 'about 52% FLOPs, same loss', 'NorMuon'],
    ['Kimi K2 MuonClip', 'per-head ' + tex(String.raw`W_q, W_k`) + ' rescaling', '15.5T tokens, 0 loss spikes', 'K3 Per-Head · GLM Muon Split'],
    ['DeepSeek-V4 Muon', 'NS 8 + 2 steps, RMS 0.18', 'no controlled comparison', ''],
    ['μP', 'per-layer init · LR scaled by width', 'median BLEU 35.33 vs 35.00', 'u-μP · CompleteP'],
    ['MiniCPM WSD', 'warmup-stable-decay', '10% decay enough (0.036B)', 'Beyond Fixed Durations · Sched.-Free'],
    ['Fantastic', 're-evaluated, each optimizer tuned', 'about 1.1× at 1.2B', '']];
  slides.push({ part: 'p6', sub: 'Summary ② orthogonalization · scaling', title: 'The orthogonal branch stacked fixes setting singular\nvalues to 1; **re-evaluation measured ~1.1× at 1.2B**', short: 'Summary ②', cues: [],
    body: table(120, 346, [330, 420, 420, 470], R, 64, 19, (i, j) => j === 1 && i > 0 && i < 6, .2) });
}
{
  const R = [['Method', 'State (one W ∈ m × n)', 'Extra FLOPs / step', 'Distributed (ZeRO-1 shard)'],
    ['SGD-momentum', tex(String.raw`mn`), 'none', 'element-wise: done within shard'],
    ['Adam · AdamW', tex(String.raw`2mn`), 'element-wise division', 'element-wise: done within shard'],
    ['Adafactor (β₁ = 0)', tex(String.raw`m + n`), 'row · column sums', 'must gather row · col sums'],
    ['Shampoo', tex(String.raw`m^2 + n^2\ (+mn)`), 'inv. 4th root (every 20–100 steps)', 'needs full G'],
    ['SOAP', tex(String.raw`m^2 + n^2 + 2mn`), tex(String.raw`m^3 + n^3 + 2m^2n + 2mn^2`), 'needs full G'],
    ['Muon family', tex(String.raw`mn`), 'NS 5–10 steps, ' + tex(String.raw`\le Tm/B`) + ' (0.5–0.7%)', 'needs full G: gather shards, NS']];
  slides.push({ part: 'p6', sub: 'Cost grid', title: 'Muon halves Adam’s state, but it needs the full matrix,\n**so shards must be gathered** before computing', short: 'Cost', cues: [],
    foot: foot('Adafactor’s row · column sum communication is inferred from the formula. "ZeRO-1 is efficient for AdamW because it calculates updates in an element-wise fashion. However, Muon requires the full gradient matrix": arXiv:2502.16982 §2.3. SOAP overhead: arXiv:2409.11321 §7.3. Muon FLOPs (' + ref('blog', 'https://kellerjordan.github.io/posts/muon/') + ' Runtime section, T = 5): NanoGPT ' + tex(String.raw`5\cdot 768/524288 \approx 0.7\%`) + ', Llama 405B ' + tex(String.raw`5\cdot 16384/16\text{M} \approx 0.5\%`) + '.'),
    body: table(120, 352, [320, 360, 500, 460], R, 78, 20, (i, j) => j === 1 && i === 6, .2) });
}
{
  const R = [['Model', 'Matrix parameters', 'Rest · fixes', 'schedule'],
    ['DeepSeek-V4', 'Muon, 2-stage NS, RMS 0.18', 'AdamW: embedding · head · RMSNorm · mHC', 'warmup → const → cosine at end'],
    ['Kimi K2', 'MuonClip (QK-Clip τ = 100)', 'Moonlight-style RMS matching + decay', 'WSD'],
    ['Kimi K3', 'Per-Head Muon (per-head NS on Q·K·V)', 'keeps K2 weight clipping', 'cosine'],
    ['GLM-4.5', 'Muon (5 NS steps, μ = 0.95, RMS 0.2)', 'AdamW: embedding · bias · RMSNorm', 'cosine'],
    ['GLM-5', 'Muon Split (per-MLA-head orthog.)', 'reports stable logits without clip', ''],
    ['DeepSeek-V3 (2024)', 'AdamW (β = 0.9, 0.95)', '', 'warmup → 10T const → cosine']];
  slides.push({ part: 'p6', sub: 'Adoption in 2026', title: 'Frontier models in 2026 use Muon for matrices, AdamW\nfor the rest, and **split between WSD and cosine**', short: '2026 adoption', cues: [],
    foot: foot('Sources: arXiv:2606.19348 §2.4 · §4.2.2, arXiv:2507.20534 §2.5, ' + ref('Kimi K3 technical report', 'https://github.com/MoonshotAI/Kimi-K3/blob/main/k3_tech_report.pdf') + ' §2.5 (Per-Head Muon) · §3.2 (cosine), arXiv:2508.06471 §2.4, arXiv:2602.15763 §2.1 (Muon Split), arXiv:2412.19437 §4.2. K3 · GLM-4.5 cite their own comparisons finding cosine better than WSD.'),
    body: table(120, 352, [300, 460, 500, 380], R, 76, 19, (i, j) => j === 1 && i > 0 && i < 6, .2) });
}
{
  const C = [['Element-wise', 'AdamW was checked only on image classification, Adafactor on one machine translation task', 'Row · column correlations are still unused'],
    ['Matrix preconditioning', 'Shampoo has no controlled comparison, and SOAP goes only up to 660m', 'Per-step compute and distributed implementation remain'],
    ['Orthogonalization', 'Neither K2 nor V4 has a controlled comparison at 9B+, and V4 gives no reason for 0.18', 'AdamW ↔ Muon SFT mismatch and MoE outlier spikes remain'],
    ['Scaling · re-evaluation', 'μP does not transfer across depth, and WSD was not validated on LLMs', 'With equal tuning about 1.1× at 1.2B; beyond that unverified']];
  slides.push({ part: 'p6', sub: 'Limits and the next lineage', title: 'All four branches rely on small-scale comparisons;\n**fair comparison above 1.2B is the open problem**', short: 'Limits', cues: [cue('Next lineage', 'The 14 Looped Transformer deck follows')],
    body: C.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 440, d: .2 + i * .1, cls: i === 3 ? 'gl' : '', head: c[0] },
      inner(30, 90, 345, 21, c[1], 'b7') + '<div class="abs" style="left:30px;right:30px;top:262px;border-top:1.5px solid var(--line)"></div>' + inner(30, 284, 345, 20, c[2], 'b5 m'))).join('')
 });
}

slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [], body: el({ cls: 'end-t' }, 'End') });
window.DECK = { parts: PARTS, slides };
