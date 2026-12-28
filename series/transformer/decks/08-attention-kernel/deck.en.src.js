/* Attention Kernel deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 표기: 행벡터 관례(S = QKᵀ, o = qS). N 시퀀스 길이, d head 차원, B_r·B_c Q·K/V tile 행 수, M SRAM 크기.
 * 모든 kernel을 같은 메모리 계층 그림(HBM → SMEM → register/TMEM, 화살표 굵기 = 바이트), tile 격자(행 Q tile, 열 K/V tile, 색 = 처리 단위),
 * 타임라인(가로 = 시간, 줄 = 하드웨어 유닛·warp)으로 그린다. 초록(g)은 바로 앞 방법에서 바뀐 칸, 호박색(am)은 같은 장에서 구별할 두 번째 대상이다.
 * 계보도의 갈래 색: IO-aware 본류 검정, split-KV 초록, 범용화 파랑, sparse·변형 호박색, linear 회색. */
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
/* nar가 있으면(논문 첫 장) 식 카드를 1180 폭으로 줄이고 오른쪽 NC 카드에 막힌 지점·핵심 통찰을 둔다.
 * 이때 식 글자와 줄 높이는 zr배로 줄이고, 오른쪽 미니 그림 대신 mini([머리글, 글, 초록 여부] 목록)를 식 아래 한 줄로 놓는다 */
const drv = (o) => { const nar = !!o.nar, zr = nar ? (o.zr || .85) : 1, lw = nar ? (o.nlw || 1100) : (o.lw || 1060); let y = o.top || 88;
  const body = o.rows.map((r, i) => { const h = (r[2] || 120) * zr, nx = o.rows.map((q) => q[1]).filter((b) => b > r[1]), s = Hs(r[1], inner(44, y, lw, (o.z || 30) * zr, KT(r[0]), 'b5 nw'))
    + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, lw + (nar ? 16 : 40), h - 4)) : ''); y += h; return s; }).join('');
  const mt = Math.max(y + 8, o.mt || 0), mh = 588 - mt - 22, mw = (1180 - 48 - 20 * ((o.mini || []).length - 1)) / Math.max(1, (o.mini || []).length);
  const fig = nar ? (o.mini || []).map((m, k) => at(24 + k * (mw + 20), mt, cardS({ x: 0, y: 0, w: mw, h: mh, d: .3 + k * .1, cls: m[2] ? 'gl' : '', head: m[0] }, inner(24, 72, mw - 48, 20, m[1], 'b5')))).join('') : (o.fig || '');
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps, cues: o.cues, foot: o.foot,
    body: cardS({ x: 120, y: 352, w: nar ? 1180 : (o.w || 1680), h: 588, d: .2, cls: 'gl', head: o.head }, body + fig) + (nar ? NC(1325, 352, 475, 588, o.nar) : '') + (o.extra || '') }); };
/* 논문 서사 부품(Residual / Normalization deck과 같음): 첫 장에 막힌 지점(p)·핵심 통찰(i), 마지막 장에 근거(e)·남은 한계(l)를 화면 본문으로 둔다.
 * 글 높이는 글자 폭 근사(textW)로 줄 수를 어림해 위에서부터 쌓는다. NC는 카드 높이에 맞는 가장 큰 글자(22 → 18px)를 고른다 */
const NAR = { p: 'Where it was stuck', i: 'Key insight', e: 'Evidence', l: 'Remaining limits' };
const hr = (t) => '<div class="abs" style="left:30px;right:30px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
const nH = (h, w, z) => { z = z || 19; return 30 + Math.max(1, Math.ceil(textW(h.replace(/<[^>]+>/g, ''), z) * 1.06 / w)) * z * 1.45; };
const nItem = (x, y, w, it, z) => inner(x, y, w, 17, NAR[it[0]], 'b8 g') + inner(x, y + 30, w, z || 19, it[1], 'b5');
const NC = (x, y, w, h, items, d) => { const need = (z) => items.reduce((a, it) => a + nH(it[1], w - 60, z) + 36, 26);
  const z = [22, 21, 20, 19].find((v) => need(v) <= h - 30) || 18; let t = 26, s = '';
  items.forEach((it, k) => { if (k) { s += hr(t); t += 22; } s += nItem(30, t, w - 60, it, z); t += nH(it[1], w - 60, z) + 14; }); return cardS({ x, y, w, h, d: d == null ? .4 : d, cls: 'gl' }, s); };
/* 근거 장: 왼쪽 그림 카드(1180 폭), 오른쪽 근거·남은 한계 카드 */
const evid = (o) => slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, steps: o.steps, cues: o.cues || [], foot: o.foot,
  body: (o.body || cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: o.head }, o.fig)) + NC(1325, 352, 475, 588, o.nar) });
/* 카드 안 SVG를 k배로 줄여 두는 부품(좌표는 원래 크기 기준) */
const svk = (l, t, w, h, k, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + (w * k).toFixed(0) + '" height="' + (h * k).toFixed(0) + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';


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
const DIMC = { '1': '#8a8a8e', 'd': '#0a84ff', 'N': '#ff9f0a', 'B-r': '#30d158', 'B-c': '#bf5af2', 'C': '#ff375f', '128': '#40c8e0', '576': '#ac8e68', '512': '#30d158', '2048': '#ff375f' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'IO' },
  { id: 'p3', tag: 'PART 3', name: 'Parallel' },
  { id: 'p4', tag: 'PART 4', name: 'GPU' },
  { id: 'p5', tag: 'PART 5', name: 'General' },
  { id: 'p6', tag: 'PART 6', name: 'Variants' },
  { id: 'p7', tag: 'PART 7', name: 'Linear' },
  { id: 'p8', tag: 'PART 8', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];

/* ---------- 이 deck의 부품 ---------- */
/* 굵기가 바이트를 뜻하는 화살표. 머리 크기는 굵기에 맞춰 키운다 */
const ARw = (x1, y1, x2, y2, c, w) => { const a = Math.atan2(y2 - y1, x2 - x1), hl = Math.max(16, w * 1.7), hw = Math.max(9, w * 1.2), bx = x2 - hl * Math.cos(a), by = y2 - hl * Math.sin(a), px = -Math.sin(a) * hw, py = Math.cos(a) * hw;
  return L(x1, y1, bx, by, 'stroke:' + c + ';stroke-width:' + w) + '<polygon points="' + x2 + ',' + y2 + ' ' + (bx + px).toFixed(1) + ',' + (by + py).toFixed(1) + ' ' + (bx - px).toFixed(1) + ',' + (by - py).toFixed(1) + '" style="fill:' + c + '"/>'; };
/* 메모리 계층 그림: 왼쪽이 느리고 큰 HBM, 오른쪽으로 갈수록 연산 유닛에 가깝다. H100 SXM 공식 값, TMEM은 FA4 논문 값.
 * o.keys 층 순서, o.hi 초록 층, o.lab 층 보조 글 덮어쓰기, o.ar 화살표 [{i: 왼쪽 층 번호, w: 굵기, t: 라벨, c: 색, back: 오른쪽→왼쪽, dy}] */
const LAY = { hbm: ['HBM', '80 GB · 3.35 TB/s'], smem: ['SMEM', 'up to 228 KB / SM'], reg: ['register', '64K × 32 bit / SM'], tmem: ['TMEM', '256 KB / SM'], tc: ['tensor core', 'MMA'] };
const mem = (o) => { const ks = o.keys || ['hbm', 'smem', 'reg'], bw = o.bw || 230, bh = o.bh || 100, g = o.g || 200, lab = Object.assign({}, LAY, o.lab || {}); let s = '';
  ks.forEach((k, i) => { const x = i * (bw + g), hi = (o.hi || []).indexOf(k) >= 0;
    s += B(x, 0, bw, bh, hi ? NEW : 'var(--soft2)', hi ? 'var(--gs)' : 'var(--card)', 10) + T(x + bw / 2, bh / 2 - 4, lab[k][0], { z: 23, b: 800, c: hi ? 'g' : 'ink' }) + T(x + bw / 2, bh / 2 + 26, lab[k][1], { z: 16, b: 600, c: 'mute' }); });
  (o.ar || []).forEach((a) => { const x1 = a.i * (bw + g) + bw + 8, x2 = (a.i + 1) * (bw + g) - 8, y = bh / 2 + (a.dy || 0);
    s += (a.back ? ARw(x2, y, x1, y, a.c || 'var(--mute)', a.w) : ARw(x1, y, x2, y, a.c || 'var(--mute)', a.w)) + T((x1 + x2) / 2, y - a.w / 2 - 10, a.t, { z: 16, b: 700, c: a.tc || 'mute' }); });
  return s; };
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

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * head 하나의 attention이 GPU에서 계산되는 경로: 위 띠는 HBM, 아래 띠는 SM 하나의 on-chip 계산(K · V tile마다 반복).
 * 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  kv: [110, 150, 140, 44, 'K · V cache', [5, 6]], q: [270, 150, 120, 44, 'Q'], sp: [410, 150, 130, 44, 'S · P (std)', [2], 1],
  merge: [1000, 150, 130, 44, 'split merge', [3], 1], out: [1150, 150, 90, 44, 'O · LSE'],
  sel: [110, 320, 140, 48, 'gather · top-k', [6], 1], load: [270, 320, 120, 48, 'tile load', [2, 4]], qk: [410, 320, 130, 48, 'QK matmul', [4, 6, 7]],
  mod: [560, 320, 130, 48, 'mask · score', [5], 1], sm: [710, 320, 140, 48, 'softmax · exp', [2, 4]], pv: [870, 320, 110, 48, 'PV accum.', [2, 7]],
  fin: [1000, 320, 130, 48, 'divide · write', [3]], cta: [110, 396, 300, 40, 'CTA · warp assignment', [3, 4, 5], 0, 'which SM · warp takes which tile'], state: [860, 396, 130, 40, 'chunk state', [7], 1] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~7: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 IO', 'No S · P round trip, online softmax'], [3, 'PART 3 Parallel', 'Division point, CTA unit, split merge'], [4, 'PART 4 GPU', 'TMA load, MMA · exp, warp roles'],
    [5, 'PART 5 General', 'mask · score fns, KV layout · plan'], [6, 'PART 6 Variants', 'Shared latent, gather, KV compression'], [7, 'PART 7 Linear', 'Chunk matmul and state passing']],
  2: [['Online softmax', ['sm'], 'Update max and sum in one pass'], ['FlashAttention', ['sp', 'load', 'pv'], 'Tiles in SMEM; S · P never hit HBM']],
  3: [['FlashAttention-2', ['fin', 'cta'], 'Divide once at the end; a CTA per Q tile'], ['Flash-Decoding', ['cta', 'merge'], 'Split KV for more CTAs, merge by LSE']],
  4: [['FlashAttention-3', ['load', 'qk', 'cta'], 'TMA, warp split, GEMM–softmax overlap'], ['FlashAttention-4', ['qk', 'sm', 'cta'], 'TMEM · 2-CTA MMA, polynomial exp']],
  5: [['FlexAttention', ['mod'], 'score_mod · mask_mod as functions'], ['FlashInfer', ['kv', 'cta'], 'KV as one BSR matrix, CPU plan']],
  6: [['FlashMLA', ['kv', 'qk'], 'Shared latent 576; 128 heads = Q rows'], ['NSA kernel', ['sel'], 'Gather blocks per GQA head group'], ['DSA kernel', ['sel'], 'FP8 indexer picks 2,048 KV'], ['DeepSeek-V4', ['kv'], 'Compress KV 4:1 · 128:1']],
  7: [['FlashLinearAttention', ['qk', 'state'], 'Matmul in chunk, state S across'], ['DeltaNet', ['pv', 'state'], 'WY form: V slot becomes U − WS']] };
/* 고정 선: K · V와 Q가 HBM에서 내려와 on-chip 칸을 차례로 지나고, 결과가 HBM으로 올라간다. 표준 구현의 S · P 왕복은 점선 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(-10, 104, 1255, 112, 'var(--line)', 'var(--soft)', 16) + T(45, 170, 'HBM', { z: 20, b: 800, c: 'mute' }) + T(45, 194, 'large, slow', { z: 14, b: 700, c: 'mute' })
    + B(-10, 250, 1255, 222, 'var(--line)', 'var(--soft)', 16) + T(45, 344, 'one SM', { z: 18, b: 800, c: 'mute' }) + T(45, 368, 'on-chip', { z: 14, b: 700, c: 'mute' })
    + ar(180, 194, 180, 319) + ar(330, 194, 330, 319) + [[250, 269], [390, 409], [540, 559], [690, 709], [850, 869], [980, 999]].map(([a, b]) => ar(a, 344, b, 344)).join('')
    + ar(1065, 320, 1065, 195) + ar(1130, 172, 1149, 172) + ar(925, 396, 925, 369) + dl(430, 320, 430, 194) + T(442, 238, 'S · P round trip (standard)', { a: 'start', z: 14, b: 700, c: 'mute' }); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1270, ny: 300, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s kernels, number = PART that changed it. Dashed cells exist only in some methods. Conceptual: one head; on-chip cells repeat per K · V tile.',
    'Green border = cell changed by this PART’s kernels, number = paper on the right, faded text = cell changed in another PART. Dashed cells exist only in some methods. Conceptual: one head; on-chip cells repeat per K · V tile.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Attention Kernel', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Attention<br>Kernel')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From online softmax to FlashAttention-4 · FlashMLA · FLA · 5 branches') });

/* ---------- PART 1 개요 ---------- */
{
  const K1 = [['IO-aware tiling', 'online softmax → FlashAttention', 'N×N scores finished inside SRAM'], ['Unit of parallelism', 'FA2 → Flash-Decoding', 'a CTA per Q tile · KV split'], ['Hardware generations', 'FA3 (Hopper) → FA4 (Blackwell)', 'bottleneck moves to softmax · exp · SMEM']];
  const K2 = [['Generalization', 'FlexAttention · FlashInfer', 'kernels generated from mask · KV layout'], ['Model variants', 'FlashMLA · NSA · DSA · V4', 'shared latent reads · gather · compression'], ['Linear', 'FlashLinearAttention · DeltaNet', 'matmul inside chunks + state passing']];
  const cd = (k, x, y, w, h, gl, d) => cardS({ x, y, w, h, d, cls: gl ? 'gl' : '', head: k[0] }, inner(30, 90, w - 60, 24, k[1], 'b8') + inner(30, 140, w - 60, 21, k[2], gl ? 'b7 g' : 'b5 m'));
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'The attention kernel lineage is a history of cutting\n**HBM round trips**, not compute', short: 'Conclusion', cues: [],
    body: inner(120, 348, 1680, 20, '2018–2026 · the same attention with fewer round trips and more parallelism', 'b8 m') + K1.map((k, i) => cd(k, 120 + i * 570, 390, 540, 200, false, .2 + i * .1)).join('')
      + inner(120, 652, 1680, 20, '2023–2026 · kernels not written by hand and kernels fitted to model structure', 'b8 g') + K2.map((k, i) => cd(k, 120 + i * 570, 700, 540, 200, true, .5 + i * .1)).join('') });
}
/* 동기 ①: 메모리 계층과 표준 구현의 바이트 */
{
  const sc = 12, x0 = 300, row = (y, lab, sub, parts) => { let x = x0, s = ML(0, y + 26, lab, { a: 'start', z: 20, b: 800 }) + T(0, y + 52, sub, { a: 'start', z: 15, b: 600, c: 'mute' });
    parts.forEach((p) => { const w = p[0] * sc; s += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + (w - 3).toFixed(1) + '" height="50" rx="4" style="fill:' + p[1] + ';fill-opacity:' + (p[1] === SUB ? .8 : .55) + '"/>' + (p[2] ? T(x + w / 2, y + 32, p[2], { z: 16, b: 800, c: p[1] === SUB ? 'bg' : 'ink' }) : ''); x += w; });
    return s; };
  const s = row(0, ['① ', tex(String.raw`S = QK^\top`)], 'read Q·K, write S', [[2.1, 'var(--mute)', ''], [33.55, SUB, 'write S 33.6']]) + T(x0 + 35.65 * sc + 14, 32, '35.7 MB', { a: 'start', z: 18, b: 800 })
    + row(72, ['② ', tex(String.raw`P = \mathrm{softmax}(S)`)], 'read S, write P', [[33.55, SUB, 'read S 33.6'], [33.55, SUB, 'write P 33.6']]) + T(x0 + 67.1 * sc + 14, 104, '67.1 MB', { a: 'start', z: 18, b: 800 })
    + row(144, ['③ ', tex(String.raw`O = PV`)], 'read P·V, write O', [[33.55, SUB, 'read P 33.6'], [2.1, 'var(--mute)', '']]) + T(x0 + 35.65 * sc + 14, 176, '35.7 MB', { a: 'start', z: 18, b: 800 })
    + B(x0, 222, 22, 18, SUB, SUB, 4) + dimsvg(x0 + 32, 239, ['N', 'N'], 21, 'start') + T(x0 + 72, 238, 'matrices (S, P)', { a: 'start', z: 16, b: 600 }) + B(x0 + 230, 222, 22, 18, 'var(--mute)', 'var(--mute)', 4) + T(x0 + 262, 238, 'Q · K · V · O', { a: 'start', z: 16, b: 600 });
  slides.push({ part: 'p1', sub: 'Why it matters ① memory hierarchy and bytes', short: 'Motivation: bytes',
    title: 'The standard path writes and rereads N×N S·P in HBM,\n**moving 32× the bytes of Q·K·V·O**',
    cues: [],
    foot: foot('Example: one head, N = 4096, d = 128, BF16 (2 B). One N×N matrix ' + tex(String.raw`4096^2 \cdot 2 = 33.6\text{ MB}`) + ', one of Q·K·V·O ' + tex(String.raw`4096 \cdot 128 \cdot 2 = 1.05\text{ MB}`) + '. kernel ① · ③ ' + tex(String.raw`2 \cdot 1.05 + 33.6 = 35.7`) + ', ② ' + tex(String.raw`2 \cdot 33.6 = 67.1`) + ' MB, total 138.4 MB. Q·K·V·O only: ' + tex(String.raw`4 \cdot 1.05 = 4.2`) + ' MB. 32 = ' + tex(String.raw`4N^2 / 4Nd = N/d`) + '. H100 SXM values from the NVIDIA product page · Hopper tuning guide.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 220, d: .2, head: 'H100 SXM: far, large HBM and near, small SMEM' }, sv(150, 92, 1400, 110, mem({ bw: 300, g: 210, ar: [{ i: 0, w: 14, t: 'S · P round trip', c: SUB, tc: 'amber' }, { i: 1, w: 6, t: '' }] })))
      + cardS({ x: 120, y: 592, w: 1680, h: 348, d: .4, cls: 'gl', head: 'How much HBM traffic when one head is computed with three kernels?' }, sv(60, 88, 1540, 250, s)
        + inner(1300, 120, 340, 20, 'Total <b class="am">138.4 MB</b>', 'b5') + inner(1300, 220, 340, 20, 'Moving only Q·K·V·O<br><b class="g">4.2 MB</b>', 'b5')) });
}
/* 동기 ②: roofline */
{
  const x0 = 110, y0 = 30, w = 900, h = 400, l2 = Math.log2, X = (v) => x0 + (l2(v) + 1) / 13 * w, Y = (v) => y0 + h - v / 1000 * h;
  let s = axes(x0, y0, w, h, [[0.5, '0.5'], [2, '2'], [8, '8'], [32, '32'], [128, '128'], [512, '512'], [2048, '2048']], [[0, '0'], [250, '250'], [500, '500'], [750, '750'], [1000, '1000']], X, Y, 'Arithmetic intensity (FLOP / B, log scale)', 'Attainable TFLOPS');
  const pts = []; for (let k = 0; k <= 130; k++) { const v = Math.pow(2, -1 + k * .1); pts.push([X(v), Y(Math.min(989, 3.35 * v))]); }
  s += poly(pts, 'var(--ink)', 4) + L(X(295), Y(989), X(295), Y(0), 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5') + T(X(295) + 8, Y(0) - 12, 'ridge point 295', { a: 'start', z: 16, b: 700, c: 'mute' })
    + T(X(4096) - 4, Y(989) - 14, 'BF16 dense 989', { a: 'end', z: 16, b: 700, c: 'mute' }) + T(X(6), Y(3.35 * 40) - 10, '3.35 TB/s × intensity', { a: 'start', z: 16, b: 700, c: 'mute' });
  s += dot(X(1), Y(3.35), SUB, 9) + T(X(1) + 6, Y(3.35) - 22, '② softmax ≈ 1', { a: 'start', z: 18, b: 800, c: 'amber' })
    + dot(X(120.5), Y(404), SUB, 9) + T(X(120.5) - 14, Y(404) - 16, '① kernel writing S 120', { a: 'end', z: 18, b: 800, c: 'amber' })
    + dot(X(2048), Y(989), NEW, 9) + T(X(2048), Y(989) + 34, 'single kernel 2048', { a: 'middle', z: 18, b: 800, c: 'g' });
  slides.push({ part: 'p1', sub: 'Why it matters ② roofline', short: 'Motivation: roofline',
    title: 'A kernel that writes S to HBM sits below the 295 FLOP/B ridge,\nso **41 µs of bytes, not 8.7 µs of compute**, sets the time',
    cues: [],
    foot: foot('H100 SXM: BF16 dense ' + tex(String.raw`1979/2 \approx 989`) + ' TFLOPS (the product page value assumes sparsity), ridge point ' + tex(String.raw`989/3.35 = 295`) + '. ① ' + tex(String.raw`2N^2d / 35.7\text{ MB} = 120`) + ', ② a few ops per element ÷ 4 B (approximate), single kernel ' + tex(String.raw`4N^2d / 4Nd\cdot 2 = N/2 = 2048`) + '. Compute ' + tex(String.raw`4N^2d = 8.59`) + ' GFLOP ÷ 989 TFLOPS = 8.7 µs. Byte time ' + tex(String.raw`138.4\text{ MB}/3.35\text{ TB/s} = 41.3\ \mu s`) + ', ' + tex(String.raw`4.2\text{ MB}/3.35\text{ TB/s} = 1.25\ \mu s`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1140, h: 588, d: .2, head: 'Is each kernel bound by bandwidth or by compute?' }, sv(30, 80, 1080, 500, s))
      + cardS({ x: 1285, y: 352, w: 515, h: 588, d: .4, cls: 'gl', head: 'Time for the same single head' },
        sv(30, 96, 460, 330, hbar(150, 0, 220, 46, 41.3, 41.3, SUB, 'standard bytes', '41.3 µs') + hbar(150, 90, 220, 46, 8.7, 41.3, 'var(--ink)', 'compute', '8.7 µs') + hbar(150, 180, 220, 46, 1.25, 41.3, NEW, 'Q·K·V·O only', '1.25 µs'))
        + inner(30, 400, 460, 20, 'If N×N never goes to HBM, <b class="g">compute sets the time</b>', 'b5')) });
}
/* 계보도: 열 = 갈래, 줄 = 연도. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * '채택 · 부품 · 영감' 라벨은 방법을 가져다 쓴 관계라 한계를 잇지 않는다. 통념 · 외부 출처에서 온 문제는 점선 상자에서 점선 화살표로 잇는다 */
{
  const X = [80, 400, 720, 1040, 1360], W = 260, H = 40, P = 68;
  const R = ['src', '2018', '2022', '2023', '2024', '2025', "2025'", '2026'], Y = {}; R.forEach((r, i) => { Y[r] = 4 + i * P; });
  const ST = { io: ['var(--ink)', 'var(--soft)'], kv: [NEW, 'var(--gs)'], gen: [BLUE, 'var(--bs)'], sp: [SUB, 'var(--soft)'], lin: ['var(--mute)', 'var(--card)'] };
  const N = {}, node = (id, c, yr, name, sub, k) => { const x = X[c], y = Y[yr]; N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 18, name, { z: 17, b: 800 }) + T(x + W / 2, y + 35, sub, { z: 13.5, b: 500, c: 'mute' }); };
  const tag = (id, c, yr, src, lim) => { const x = X[c], y = Y[yr]; N[id] = { x, y }; return B(x, y, W, H, 'var(--mute)', 'none', 10, true) + T(x + W / 2, y + 17, src, { z: 14.5, b: 800, c: 'mute' }) + T(x + W / 2, y + 34, lim, { z: 13.5, b: 600, c: 'mute' }); };
  let s = R.filter((r) => r !== 'src' && r.indexOf("'") < 0).map((r) => T(0, Y[r] + 28, r, { a: 'start', z: 16, b: 700, c: 'mute' })).join('');
  s += [['OS', 0, '2018', 'Online softmax', '2018 · max · sum in one pass', 'io'], ['FA', 0, '2022', 'FlashAttention', '2022 · tiling + recompute', 'io'], ['F2', 0, '2023', 'FlashAttention-2', '2023 · Q outer loop · seq parallel', 'io'],
    ['F3', 0, '2024', 'FlashAttention-3', '2024 · TMA · WGMMA · FP8', 'io'], ['F4', 0, '2026', 'FlashAttention-4', '2026 · TMEM · 2-CTA · approx. exp', 'io'],
    ['FD', 1, '2023', 'Flash-Decoding', '2023 · KV split + LSE merge', 'kv'], ['FI', 1, '2025', 'FlashInfer', '2025 · BSR · plan · persistent', 'kv'], ['FM', 1, "2025'", 'FlashMLA', '2025 · shared latent 576 decode', 'kv'],
    ['FX', 2, '2024', 'FlexAttention', '2024 · score_mod · block mask', 'gen'], ['FX4', 2, '2026', 'FlexAttention + FA4', '2026 · CuTeDSL backend', 'gen'],
    ['NS', 3, '2025', 'NSA kernel', '2025 · GQA group gather', 'sp'], ['DS', 3, "2025'", 'DSA kernel', '2025 · FP8 indexer + top-k', 'sp'], ['V4', 3, '2026', 'DeepSeek-V4 CSA/HCA', '2026 · 4:1 · 128:1 compression', 'sp'],
    ['GL', 4, '2023', 'FlashLinearAttention', '2023 · chunkwise kernel', 'lin'], ['DN', 4, '2024', 'DeltaNet parallel', '2024 · WY representation', 'lin']].map((a) => node.apply(null, a)).join('');
  s += tag('tSM', 0, 'src', 'safe softmax (framework impl.)', '4 memory accesses per element') + tag('tFA', 1, '2018', 'belief (FA paper §1)', 'fewer FLOPs means faster')
    + tag('tGL', 4, '2022', 'belief (GLA paper §1)', 'linear complexity beats FA') + tag('tNS', 3, '2024', 'belief (NSA paper §2.1)', 'sparse compute means faster');
  const EL = (x, y, t, a, c) => T(x, y, t, { a: a || 'start', z: 14, b: 700, c: c || 'mute' });
  const ax = (id) => N[id].x + 44, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, band = (a) => bot(a) + 19;
  const LW = 'stroke-width:2.2', dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4');
  const V = (a, b, c, lab, ly) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + (lab ? EL(ax(a) + 10, ly || band(a), lab) : '');
  const D = (a, b) => dl(ax(a), bot(a), ax(b), N[b].y - 9) + AR(ax(b), N[b].y - 10, ax(b), N[b].y - 1, 'var(--mute)', 2);
  const k = 'var(--ink)';
  const e = D('tSM', 'OS') + dl(X[1] + 40, bot('tFA'), X[1] + 40, cy('FA')) + dl(X[1] + 40, cy('FA'), X[0] + W + 12, cy('FA')) + AR(X[0] + W + 12, cy('FA'), X[0] + W + 1, cy('FA'), 'var(--mute)', 2)
    + V('OS', 'FA', k, 'fusing with prior layer removes trips (§7)') + V('FA', 'F2', k, '25–40% of A100 peak (FA2)') + V('F2', 'F3', k, 'H100 features unused (335 TFLOPs/s)')
    + V('F3', 'F4', k, 'WGMMA is Hopper-only', cy('FI') - 4) + EL(ax('F3') + 10, cy('FI') + 16, 'external: Blackwell 2× MMA only')
    + AR(X[0] + W, cy('F2'), X[1] - 1, cy('F2'), NEW, 2.2) + EL(X[1] + W / 2, N.FD.y - 9, 'decode: 1 query, CTA = batch × head', 'middle')
    + V('FD', 'FI', NEW, 'no ragged-batch scheduling', cy('F3') + 5)
    + L(X[0] + W, cy('F3'), X[1] - 25, cy('F3'), 'stroke:' + NEW + ';' + LW) + L(X[1] - 25, cy('F3'), X[1] - 25, cy('FM'), 'stroke:' + NEW + ';' + LW) + AR(X[1] - 25, cy('FM'), X[1] - 1, cy('FM'), NEW, 2.2) + EL(X[1] - 35, cy('FM') + 5, 'inspired by FA 2 · 3', 'end')
    + L(X[0] + W, cy('FA') + 12, ax('FX'), cy('FA') + 12, 'stroke:' + BLUE + ';' + LW) + AR(ax('FX'), cy('FA') + 12, ax('FX'), N.FX.y - 1, BLUE, 2.2) + EL(ax('FX') + 10, cy('F2') + 5, 'a new CUDA kernel per variant (FA §5)')
    + V('FX', 'FX4', BLUE, 'Triton path at about 60% of FA3', cy('NS') - 4) + EL(ax('FX') + 10, cy('NS') + 16, '(PyTorch blog)')
    + AR(X[0] + W, cy('F4'), X[2] - 1, cy('F4'), BLUE, 2.2) + EL(X[1] + W / 2, cy('F4') - 8, 'adopted: FA4 as backend', 'middle')
    + D('tNS', 'NS') + V('NS', 'DS', SUB, 'adopted: queries share KV (cited by V3.2)') + V('DS', 'V4', SUB, 'indexer is still O(L²)')
    + D('tGL', 'GL') + V('GL', 'DN', 'var(--mute)', 'part: chunkwise form');
  const LG = [['io', 'IO-aware main line'], ['kv', 'split-KV · decode'], ['gen', 'generalization'], ['sp', 'sparse · compression'], ['lin', 'linear chunkwise']];
  const lg = LG.map((g, i) => B(80 + i * 250, 552, 28, 24, ST[g[0]][0], ST[g[0]][1], 6) + T(118 + i * 250, 571, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + B(1330, 552, 28, 24, 'var(--mute)', 'none', 6, true) + T(1368, 571, 'dashed: belief · external', { a: 'start', z: 17, b: 600 })
    + T(80, 606, 'Solid labels = limits left by the previous paper.  "adopted · part · inspired" = the method was reused', { a: 'start', z: 16, b: 700, c: 'mute' })
    + T(80, 636, 'Selected papers per branch · IO-aware main line: Memory-efficient Attention · SageAttention · BLASST · Fixed-Shift Softmax · VFA · MpFA · FLAMIA', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(80, 660, 'split-KV: FlashDecoding++ · Hydragen · Lean Attention · POD-Attention   ·   generalization: ThunderKittens · TileLang', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(80, 684, 'sparse: MoBA · FSA · MiniMax Sparse Attention   ·   linear: Mamba-2 SSD · cuDNN FROST · Flash-GDN2', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each kernel solved the limits (arrow labels) left by the last,\nand **decode · general · sparse · linear branches** emerged', short: 'Lineage map',
    cues: [],
    body: svg(120, 318, 1680, 714, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const gt = grid({ nr: 3, nc: 4, cw: 74, ch: 50, rl: [tex(String.raw`Q_1`), tex(String.raw`Q_2`), tex(String.raw`Q_3`)], cl: [tex(String.raw`K_1V_1`), tex(String.raw`K_2V_2`), tex(String.raw`K_3V_3`), tex(String.raw`K_4V_4`)], f: (i, j) => ({ c: [NEW, SUB, BLUE][i], o: j < 2 ? .75 : .15, t: j === 1 ? [tex(String.raw`S_{12}`), tex(String.raw`S_{22}`), tex(String.raw`S_{32}`)][i] : '' }) });
  const gn = gantt({ lanes: ['TMA load', 'tensor core', 'softmax'], T: 8, u: 62, rh: 40, lw: 140, segs: [[0, 0, 1, tex(String.raw`K_1`)], [0, 1, 1, tex(String.raw`K_2`)], [0, 2, 1, tex(String.raw`K_3`)], [1, 1, 1, tex(String.raw`QK^\top`), NEW], [2, 2, 1.5, 'exp', SUB], [1, 3.5, 1, 'PV', NEW], [1, 4.5, 1, tex(String.raw`QK^\top`), NEW], [2, 5.5, 1.5, 'exp', SUB]] });
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'Every kernel is drawn as memory hierarchy · tile grid · timeline,\nand **only the changed cells are colored**', short: 'Unified notation',
    cues: [],
    foot: foot(tex(String.raw`B_r, B_c`) + ': rows per Q·K/V tile, M: SRAM size, CTA: thread block, warpgroup: 4 warps. Grid and timeline values are examples.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 220, d: .2, head: 'Memory hierarchy: arrow width = bytes moved' }, sv(150, 92, 1400, 110, mem({ bw: 300, g: 210, ar: [{ i: 0, w: 12, t: 'tile load (thick = more)', c: 'var(--mute)' }, { i: 1, w: 5, t: 'fragment' }] })))
      + cardS({ x: 120, y: 592, w: 760, h: 348, d: .35, head: 'Tile grid: row = Q, column = K/V tile, color = CTA' }, sv(150, 110, 560, 220, gt) + inner(500, 140, 230, 18, 'dark cell = computed tile<br>cell text = S in SRAM', 'b5 m'))
      + cardS({ x: 905, y: 592, w: 895, h: 348, d: .45, cls: 'gl', head: 'Timeline: row = unit, overlapping cells = run together' }, sv(40, 110, 820, 200, gn)) });
}
mapSlide(MAPCFG, 'p1', 0, 'This deck’s kernels change the GPU path:\n**read tiles from HBM, compute on-chip, write back**', 'Structure map');

/* ---------- PART 2 IO-aware tiling ---------- */
mapSlide(MAPCFG, 'p2', 2, 'The IO branch cuts softmax to one pass\n**and never writes S · P to HBM**', 'IO map');
drv({ part: 'p2', sub: 'online softmax: derivation', short: 'online softmax derivation', steps: 2,
  title: 'Safe softmax took 3 bandwidth-bound passes; online\nsoftmax **rebases to update max and sum in one pass**',
  head: 'How can the max and sum passes of 3-pass safe softmax be merged?',
  rows: [[tex(String.raw`m = \max_j x_j,\quad d = \sum_j e^{x_j - m},\quad a_i = \frac{e^{x_i - m}}{d}\qquad(\text{reads x 3 times})`), 0, 104],
    [tex(String.raw`d'_i = \sum_{j \le i} e^{x_j - \class{g}{m_i}},\qquad d'_N = d\qquad(m_i = \max_{j\le i} x_j)`), 1, 110],
    [tex(String.raw`d'_i = d'_{i-1}\,\underbrace{\class{g}{e^{m_{i-1} - m_i}}}_{\text{rebase}} + e^{x_i - m_i}\ \Rightarrow\ \text{max · sum in 1 pass}`), 2, 140]],
  z: 26, top: 92, mini: [['safe softmax', 'the sum can start only after the full max'], ['online softmax', 'one pass carrying just (m, d′)', 1]], cues: [],
  nar: [['p', 'Safe softmax in major frameworks scans the input three times (max, sum, output): 4 memory accesses per element. Softmax does little compute per element, so it is bound by <b class="am">memory bandwidth</b>'],
    ['i', 'Update the max and the normalizer sum in one pass, multiplying the old sum by a correction factor only when the reference changes: accesses drop from 4 to <b class="g">3</b>, and a bandwidth-bound op gets faster by that much']],
  foot: foot(paper('Online normalizer calculation for softmax', 2018, '1805.02867') + '. The target is the softmax after the vocabulary projection.') });
{
  /* 원리 장: 같은 x = (1, 3, 2, 5)를 safe softmax와 online softmax가 몇 번 읽나 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const pass = (y, n, k, f) => T(24, y + 28, n, { a: 'start', z: 20, b: 800, c: k === 'a' ? 'g' : 'amber' }) + [1, 3, 2, 5].map((v, i) => kc(64 + i * 52, y, 46, 40, k, k === 'x' ? '' : String(v))).join('')
    + (f ? AR(276, y + 20, 316, y + 20, 'var(--mute)', 2) + ML(330, y + 28, [f], { a: 'start', z: 19, b: 700 }) : '');
  const B1 = lt(30, 'One row = one pass reading x from the left') + pass(50, '①', 'v', tex(String.raw`m = \max_j x_j`)) + pass(110, '②', 'v', tex(String.raw`d = \textstyle\sum_j e^{x_j - m}`))
    + pass(170, '③', 'v', tex(String.raw`a_i = e^{x_i - m} / d`)) + lt(270, 'Reads x 3 times, writes a once') + lt(330, '4 memory accesses per element', 'amber', 21);
  const A1 = lt(30, 'One row = one pass reading x from the left') + pass(50, '①', 'a', tex(String.raw`m_i,\ d'_i = d'_{i-1}\,e^{m_{i-1} - m_i} + e^{x_i - m_i}`)) + pass(110, '②', 'v', tex(String.raw`a_i = e^{x_i - m_N} / d'_N`))
    + pass(170, '', 'x') + T(276, 198, 'One pass is gone', { a: 'start', z: 17, b: 700, c: 'mute' }) + lt(270, 'Reads x 2 times, writes a once') + lt(330, '3 memory accesses per element', 'g', 21);
  principle({ part: 'p2', sub: 'online softmax: passes', short: 'online softmax figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Updating max and sum in one pass cuts accesses\n**from 4 to 3 per element, about 1.3× faster on V100**', metric: 'speed vs safe softmax',
    B: { h: 'safe softmax: three passes over x', fig: B1, v: 1, t: '1.0 (base)' }, A: { h: 'online softmax: max · sum at once', fig: A1, v: 1.3, t: 'about 1.3×' },
    keep: 'Same Tesla V100 PCIe · fp32 · batch of 4,000 vectors; the result is the same softmax, only the pass structure changes',
    foot: foot(paper('Online normalizer calculation for softmax', 2018, '1805.02867') + '. Cell values are the next slide’s example x = (1, 3, 2, 5). Accesses = reads of x + 1 write of a (the paper’s count on the derivation slide). Bars: the next slide’s paper §6 Fig.\u00a01 (about 1.3× from V = 4,000). Bars start at 0.') });
}
{
  const X = [1, 3, 2, 5], M = [1, 3, 3, 5], F = ['—', '0.135', '1', '0.135'], D = ['1', '1.135', '1.503', '1.203'];
  const cw = 200, x0 = 260; let s = T(x0 - 30, 44, 'i', { a: 'end', z: 18, b: 700, c: 'mute' });
  [[X, ['input ', tex(String.raw`x_i`)]], [M, ['max\u00a0\u00a0', tex(String.raw`m_i`)]], [F, ['correction ', tex(String.raw`e^{m_{i-1}-m_i}`)]], [D, ['sum\u00a0\u00a0', tex(String.raw`d'_i`)]]].forEach((r, k) => { s += ML(x0 - 30, 112 + k * 74, r[1], { a: 'end', z: 19, b: 800, c: k === 2 ? 'g' : 'ink' }); });
  const col = (i) => { let c = T(x0 + i * cw + cw / 2, 44, String(i + 1), { z: 20, b: 800, c: 'mute' });
    [X, M, F, D].forEach((r, k) => { const hi = (k === 2 && r[i] !== '—' && r[i] !== '1') || (k === 1 && i > 0 && M[i] !== M[i - 1]);
      c += '<rect x="' + (x0 + i * cw + 8) + '" y="' + (78 + k * 74) + '" width="' + (cw - 16) + '" height="56" rx="6" style="fill:' + (hi ? 'var(--gs)' : 'var(--soft)') + ';stroke:' + (hi ? NEW : 'var(--soft2)') + ';stroke-width:2"/>'
        + T(x0 + i * cw + cw / 2, 114 + k * 74, String(r[i]), { z: 22, b: 800, c: hi ? 'g' : 'ink' }); });
    return c; };
  s += col(0) + Gs(1, col(1)) + Gs(2, col(2)) + Gs(3, col(3) + ML(x0 + 2 * cw, 420, ['check: ', tex(String.raw`e^{-4} + e^{-2} + e^{-3} + e^{0} = 1.203`)], { z: 19, b: 800, c: 'g' }));
  evid({ part: 'p2', sub: 'online softmax: example and evidence', short: 'online softmax evidence', steps: 3,
    title: 'One pass over (1,3,2,5) corrects only on a new max and\nis **about 1.3× faster than safe softmax on V100**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'How does (m, d′) change as elements are read left to right?' }, svk(60, 80, 1100, 470, 1, '<g transform="translate(-60,0)">' + s + '</g>')),
    nar: [['e', 'Controlled comparison: Tesla V100 PCIe 16GB, fp32, batch of 4,000 vectors; vs safe softmax on the same GPU, about <b class="g">1.3×</b> from V = 4,000 (matching the 4/3 access reduction). About 1.15× at batch 10'],
      ['l', '§7: online softmax is still bound by memory bandwidth. Fusing with the previous layer could remove the memory round trip, left as harder work']],
    foot: foot('Example values. Correction factor ' + tex(String.raw`e^{m_{i-1}-m_i}`) + ': at i = 2 ' + tex(String.raw`e^{1-3} = 0.135`) + ', at i = 4 ' + tex(String.raw`e^{3-5}`) + '. ' + tex(String.raw`d'_2 = 1 \cdot 0.135 + 1 = 1.135`) + ', ' + tex(String.raw`d'_3 = 1.135 + e^{2-3} = 1.503`) + ', ' + tex(String.raw`d'_4 = 1.503 \cdot 0.135 + 1 = 1.203`) + '. Evidence from the paper §5 · §6 Fig. 1.') });
}
/* FlashAttention은 원문 §1이 통념을 명시하고 Fig. 2 왼쪽이 통제 비교를 내므로 첫 장을 통념 장으로 둔다 */
{
  const s = T(0, 22, 'Recomputation raised FLOPs', { a: 'start', z: 18, b: 800, c: 'mute' }) + hbar(220, 40, 640, 48, 66.6, 80, 'var(--mute)', 'standard FLOP', '66.6 G') + hbar(220, 100, 640, 48, 75.2, 80, SUB, 'FA FLOP', '75.2 G')
    + T(0, 202, 'yet time fell', { a: 'start', z: 18, b: 800, c: 'mute' }) + hbar(220, 220, 640, 48, 41.7, 41.7, 'var(--mute)', 'standard time', '41.7 ms') + hbar(220, 280, 640, 48, 7.3, 41.7, NEW, 'FA time', '7.3 ms');
  slides.push({ part: 'p2', sub: 'FlashAttention: belief and counterexample', short: 'FA belief',
    title: 'Belief: faster attention needs fewer FLOPs\n→ Paper: FlashAttention is **5.7× faster with 13% more FLOPs**', cues: [],
    foot: foot(paper('FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness', 2022, '2205.14135') + '. Fig. 2 left: GPT-2 medium (N = 1024, d = 64, 16 heads, batch 64), A100, forward + backward. 13% = 75.2 / 66.6 − 1, 5.7 = 41.7 / 7.3. Bars start at 0.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'The same attention, standard implementation vs FlashAttention' }, sv(60, 90, 1060, 340, s)
        + hr(450) + inner(40, 474, 1100, 18, 'Belief (paper §1): approximate attention work focused on FLOP reduction (FLOPs may not correlate with wall-clock time) and ignored memory access cost', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'Belief: faster attention needs fewer FLOPs. Approximate attention traded quality for fewer FLOPs but was not faster in wall-clock time, so it saw little use. Online softmax (§7) also noted that fusing with the previous layer removes round trips'],
        ['i', 'GPU compute has outpaced memory, so attention must be an <b class="g">IO-aware</b> algorithm that counts reads · writes between HBM and SRAM. Finishing N×N inside SRAM by tiling is faster even though recomputation adds FLOPs']]) });
}
drv({ part: 'p2', sub: 'FlashAttention: derivation', short: 'FA derivation', steps: 2,
  title: 'FlashAttention also rebases the output o online,\nfinishing **softmax and PV in a single loop**',
  head: 'How can the output o accumulate before all softmax weights are known?',
  rows: [[tex(String.raw`o_N = \sum_{j} \frac{e^{x_j - m_N}}{d'_N}\, V_j\qquad(\text{needs } m_N, d'_N \Rightarrow 2\text{ passes})`), 0, 104],
    [tex(String.raw`o'_i = o'_{i-1}\,\frac{d'_{i-1}\,\class{g}{e^{m_{i-1}-m_i}}}{d'_i} + \frac{e^{x_i - m_i}}{d'_i}\, V_i,\qquad o'_N = o_N`), 1, 120],
    [tex(String.raw`O_i \leftarrow \class{dl_B-r_B-r}{\mathrm{diag}(\ell_i^{new})^{-1}}\big(\class{dl_B-r_B-r}{\mathrm{diag}(\ell_i)}\,e^{m_i - m_i^{new}} \class{dl_B-r_d}{O_i} + \class{dl_B-r_B-c}{e^{\class{g}{S_{ij}} - m_i^{new}}} \class{dl_B-c_d}{V_j}\big),\quad \underbrace{S_{ij} = \class{dl_B-r_d}{Q_i} \class{dl_d_B-c}{K_j^\top}}_{\text{only inside SRAM}}`), 2, 140]],
  z: 25, top: 92, lw: 1120, fig: at(1260, 110, cardS({ x: 0, y: 0, w: 380, h: 200, d: .3, head: 'Written to HBM' }, inner(24, 80, 330, 20, 'only O and row stats (m, ℓ)', 'b5'))
    + cardS({ x: 0, y: 226, w: 380, h: 200, d: .4, cls: 'gl', head: 'backward' }, inner(24, 80, 330, 20, 'P not stored; recomputed from (m, ℓ)', 'b5'))), cues: [],
  foot: foot(paper('FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness', 2022, '2205.14135') + '. ' + tex(String.raw`\ell`) + ': per-row sum d′.') });
{
  const cur = (b) => grid({ nr: 4, nc: 4, cw: 96, ch: 70, rl: [tex(String.raw`Q_1`), tex(String.raw`Q_2`), tex(String.raw`Q_3`), tex(String.raw`Q_4`)], cl: [tex(String.raw`K_1V_1`), tex(String.raw`K_2V_2`), tex(String.raw`K_3V_3`), tex(String.raw`K_4V_4`)],
    f: (i, j) => j < b ? { c: 'none' } : j === b ? { c: NEW, o: .7, t: tex(String.raw`S_{ij}`), tc: 'bg' } : {} });
  const cs = 100, col = (j, f) => [0, 1, 2, 3].map((i) => f(j * cs, i * 74)).join('');
  const done = (j) => col(j, (x, y) => '<rect x="' + x + '" y="' + y + '" width="96" height="70" rx="4" style="fill:var(--bg)"/><rect x="' + x + '" y="' + y + '" width="96" height="70" rx="4" style="fill:var(--soft2)"/>');
  const g4 = cur(0) + [1, 2, 3].map((b) => Gs(b, done(b - 1) + col(b, (x, y) => '<rect x="' + x + '" y="' + y + '" width="96" height="70" rx="4" style="fill:' + NEW + ';fill-opacity:.7;stroke:var(--soft2);stroke-width:1"/>' + ML(x + 48, y + 41, [tex(String.raw`S_{ij}`)], { z: 15, b: 700, c: 'bg' })))).join('');
  const sm = [[tex(String.raw`K_j,\ V_j`), '128 × 64 × 2 B × 2 = 32 KB'], [tex(String.raw`Q_i,\ O_i`), '128 × 64 × 2 B × 2 = 32 KB'], [tex(String.raw`S_{ij}`), '128 × 128 × 4 B = 64 KB'], [tex(String.raw`m_i,\ \ell_i`), '128 × 4 B × 2 = 1 KB']];
  const tb = sm.map((r, k) => B(0, k * 66, 520, 56, k === 2 ? NEW : 'var(--soft2)', k === 2 ? 'var(--gs)' : 'var(--card)', 8) + ML(20, k * 66 + 36, [r[0]], { a: 'start', z: 19, b: 800, c: k === 2 ? 'g' : 'ink' }) + T(500, k * 66 + 36, r[1], { a: 'end', z: 17, b: 600, c: 'mute' })).join('')
    + T(0, 296, 'total 129 KB ≤ 228 KB / SM', { a: 'start', z: 20, b: 800, c: 'g' });
  slides.push({ part: 'p2', sub: 'FlashAttention: tile traversal', short: 'FA tile traversal', steps: 3,
    title: 'A K/V tile in SMEM is computed with every Q tile,\nand **S tiles never go to HBM**', cues: [],
    foot: foot('Example N = 512, d = 64, ' + tex(String.raw`B_r = B_c = 128`) + ', Q·K·V BF16, S·stats FP32. Loop order of FlashAttention Algorithm 1 (outer j = K/V tile, inner i = Q tile).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'What is in SMEM as the outer loop moves one K/V tile at a time?' }, sv(170, 116, 420, 320, g4)
      + inner(120, 470, 520, 18, 'green column = K/V tile now in SMEM, gray = finished', 'b5 m') + sv(760, 96, 560, 120, mem({ keys: ['hbm', 'smem'], bw: 220, g: 120, bh: 80, ar: [{ i: 0, w: 8, t: 'load 4 tiles', c: NEW, tc: 'g' }] }))
      + sv(760, 236, 560, 310, tb)) });
}
{
  /* 원리 장: 같은 head 하나를 kernel 3개(표준)와 kernel 1개(FlashAttention)로 계산할 때 HBM을 오가는 것 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), lab = { hbm: ['HBM', 'large, slow'], smem: ['SMEM', 'small, fast'] };
  const B1 = '<g transform="translate(24,20)">' + mem({ keys: ['hbm', 'smem'], bw: 250, g: 170, bh: 84, lab, ar: [{ i: 0, w: 14, t: 'S · P R/W', c: SUB, tc: 'amber' }] }) + '</g>'
    + lt(160, 'Three kernels write N × N matrices S · P to HBM and read them back') + ['① compute S', '② softmax', '③ O = PV'].map((t, i) => kc(24 + i * 256, 180, 240, 44, 'v', t)).join('')
    + ['write S', 'read S · write P', 'read P'].map((t, i) => T(144 + i * 256, 252, t, { z: 16, b: 700, c: 'amber' })).join('')
    + lt(330, 'forward HBM access') + ML(240, 330, [tex(String.raw`\Theta(Nd + N^2)`)], { a: 'start', z: 21, b: 800, c: 'amber' });
  const A1 = '<g transform="translate(24,20)">' + mem({ keys: ['hbm', 'smem'], bw: 250, g: 170, bh: 84, lab, hi: ['smem'], ar: [{ i: 0, w: 5, t: 'Q · K · V tiles', c: NEW, tc: 'g' }] }) + '</g>'
    + lt(160, 'One kernel finishes S → P → O on-chip, tile by tile') + kc(24, 180, 752, 44, 'a', 'S tile → softmax → accumulate O (SMEM · register)')
    + T(400, 252, 'HBM gets only O and row stats (m, ℓ)', { z: 16, b: 700, c: 'g' })
    + lt(330, 'forward HBM access') + ML(240, 330, [tex(String.raw`\Theta(N^2 d^2 / M)`)], { a: 'start', z: 21, b: 800, c: 'g' });
  principle({ part: 'p2', sub: 'FlashAttention: HBM round trip', short: 'FA figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Finishing S · P inside tiles instead of HBM cuts\n**HBM reads and writes from 40.3 to 4.4 GB**', metric: 'HBM reads · writes (GB)',
    B: { h: 'Standard: 3 kernels, S · P in HBM', fig: B1, v: 40.3, t: '40.3 GB' }, A: { h: 'FlashAttention: 1 kernel, in tiles', fig: A1, v: 4.4, t: '4.4 GB' },
    keep: 'Same GPT-2 medium (N 1024, d 64, 16 heads, batch 64) · A100 · forward + backward; the output is the same exact attention',
    foot: foot(paper('FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness', 2022, '2205.14135') + ' Fig. 2 left · Theorem 2. Conceptual figure; arrow width is not proportional to bytes. In the same comparison GFLOP 66.6 → 75.2, time 41.7 → 7.3 ms. Bars: same values as the evidence slide. Bars start at 0.') });
}
{
  const s = hbar(220, 0, 560, 50, 40.3, 40.3, SUB, 'standard HBM R/W', '40.3 GB') + hbar(220, 66, 560, 50, 4.4, 40.3, NEW, 'FA HBM R/W', '4.4 GB');
  evid({ part: 'p2', sub: 'FlashAttention: bytes and evidence', short: 'FA evidence',
    title: 'Keeping N×N inside SRAM **cut HBM bytes to 1/9**,\nand bytes, not the added FLOPs, set the time',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'HBM reads · writes and access complexity of the same attention' }, sv(40, 100, 1100, 130, s)
        + hr(260) + inner(40, 284, 520, 20, 'Standard implementation', 'b8') + at(40, 324, tx(tex(String.raw`\Theta(Nd + N^2)`), 28))
        + inner(600, 284, 540, 20, 'FlashAttention (SRAM size M)', 'b8 g') + at(600, 324, tx(tex(String.raw`\Theta\!\left(\frac{N^2 d^2}{M}\right)`), 28))
        + inner(40, 450, 1100, 20, 'When M is on the order of Nd, it matches the I/O lower bound Θ(Nd) (forward HBM access)', 'b5 m')),
    nar: [['e', 'Controlled comparison (Fig. 2 left): GPT-2 medium (N 1024, d 64, 16 heads, batch 64), A100, forward + backward; vs standard, GFLOP 66.6 → 75.2, HBM R/W 40.3 → <b class="g">4.4 GB</b>, time 41.7 → 7.3 ms. End-to-end: GPT-2 small on 8×A100, 3.5× vs HuggingFace at equal perplexity'],
      ['l', '§5: each variant needs a new CUDA kernel, which may not port across GPU architectures. Utilization stays at 25–40% of the A100 theoretical peak (measured in the FA2 paper)']],
    foot: foot(paper('FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness', 2022, '2205.14135') + ' Fig. 2 · Theorem 2 · Table 2. 1/9 ≈ 4.4 / 40.3. Bars start at 0.') });
}

/* ---------- PART 3 병렬화 ---------- */
mapSlide(MAPCFG, 'p3', 3, 'Parallelism moves **the division and the CTA unit**\nand adds a split merge of KV pieces for decode', 'Parallel map');
/* SM 132개 격자: n개를 칠한다 */
const smGrid = (n, c) => { let s = ''; for (let k = 0; k < 132; k++) { const x = (k % 12) * 30, y = Math.floor(k / 12) * 30;
  s += '<rect x="' + x + '" y="' + y + '" width="26" height="26" rx="4" style="fill:' + (k < n ? c : 'var(--soft)') + ';fill-opacity:' + (k < n ? .8 : 1) + ';stroke:var(--soft2);stroke-width:1"/>'; } return s; };
drv({ part: 'p3', sub: 'FlashAttention-2: derivation', short: 'FA2 derivation', steps: 2,
  title: 'FA stayed at 25–40% of A100 peak, so FA2 divides\n**only once at the end** and merges row stats into one LSE',
  head: 'How can divisions · rescales outside the tensor cores be reduced?',
  rows: [[tex(String.raw`O^{(j)} = \class{dl_B-r_B-r}{\mathrm{diag}(\ell^{(j)})^{-1}}\big(\class{dl_B-r_B-r}{\mathrm{diag}(\ell^{(j-1)})}\,e^{m^{(j-1)}-m^{(j)}} \class{dl_B-r_d}{O^{(j-1)}} + \class{dl_B-r_B-c}{e^{S^{(j)} - m^{(j)}}} \class{dl_B-c_d}{V_j}\big)\quad(\text{FA1, divides per block})`), 0, 128],
    [tex(String.raw`\class{g}{\tilde O^{(j)}} = \class{dl_B-r_B-r}{\mathrm{diag}\big(e^{m^{(j-1)}-m^{(j)}}\big)}\,\class{dl_B-r_d}{\tilde O^{(j-1)}} + \class{dl_B-r_B-c}{e^{S^{(j)} - m^{(j)}}} \class{dl_B-c_d}{V_j}\qquad(\text{undivided accumulation})`), 1, 128],
    [tex(String.raw`O = \class{dl_B-r_B-r}{\mathrm{diag}(\ell^{(T_c)})^{-1}}\,\class{dl_B-r_d}{\tilde O^{(T_c)}},\qquad \underbrace{\class{g}{L = m^{(T_c)} + \log \ell^{(T_c)}}}_{\text{one stat for backward}}`), 2, 150]],
  z: 24, top: 92, mini: [['Division', 'per block → once per row at the end'], ['Stored stats', 'two (m, ℓ) → one L', 1]], cues: [],
  nar: [['p', 'Measured in the FA2 paper: FlashAttention reaches <b class="am">25–40%</b> of A100 theoretical FLOPs/s (optimized GEMM 80–90%). Parallel only over batch × head, it cannot fill 108 SMs below about 80 thread blocks, and split-K across warps forces SMEM writes · syncs'],
    ['i', 'A100 does 312 TFLOPs/s matmul but 19.5 non-matmul FP32, so a non-matmul FLOP costs <b class="g">16×</b> more. So cut non-matmul ops and extend parallelism to the sequence axis']],
  foot: foot(paper('FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning', 2023, '2307.08691') + '. ' + tex(String.raw`T_c`) + ': number of K/V tiles. 16 = 312 / 19.5 (A100 specs in the paper §3.1).') });
{
  /* 원리 장: 같은 예시 head 16개를 FA1과 FA2가 CTA · warp로 나누는 방식 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), rt = (y, t, c, z) => T(240, y, t, { a: 'start', z: z || 19, b: 800, c: c || 'ink' });
  const warps = (k) => [0, 1, 2, 3].map((w) => kc(24 + w * 124, 250, 112, 40, k, 'warp ' + (w + 1))).join('');
  const B1 = lt(30, 'Example batch 1, 16 heads, N = 16384 · 132 SMs') + '<g transform="translate(24,50) scale(.5)">' + smGrid(16, 'var(--ink)') + '</g>'
    + rt(90, 'CTAs = batch × head') + rt(126, '= 16', 'amber', 22) + rt(170, '16 / 132 SMs busy', 'mute', 18) + warps('v') + lt(330, 'split-K: each warp takes 1/4 of K · V → sum in SMEM', 'amber', 19);
  const A1 = lt(30, 'Example batch 1, 16 heads, N = 16384 · 132 SMs') + '<g transform="translate(24,50) scale(.5)">' + smGrid(132, NEW) + '</g>'
    + rt(90, 'CTAs = batch × head × Q tile') + rt(126, '= 2,048 (about 15.5 waves)', 'g', 22) + rt(170, '132 / 132 SMs busy', 'mute', 18) + warps('a') + lt(330, 'split-Q: each warp takes 1/4 of Q rows, no cross-warp sum', 'g', 19);
  principle({ part: 'p3', sub: 'FlashAttention-2: CTA and warp split', short: 'FA2 figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'A CTA per Q tile and warps split over Q rows\n**raise training throughput from 175 to 225 TFLOPs/s**', metric: 'training TFLOPs/s per GPU',
    B: { h: 'FA1: CTA per batch × head, split-K', fig: B1, v: 175, t: '175' }, A: { h: 'FA2: CTA per Q tile, split-Q', fig: A1, v: 225, t: '225' },
    keep: 'Same GPT3-2.7B · 8k context · 8×A100 80GB training; only the attention kernel changes from FA1 to FA2',
    foot: foot(paper('FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning', 2023, '2307.08691') + ' §4.2 Table 1. Figure: the evidence slide’s H100 SXM example (' + tex(String.raw`B_r = 128`) + '); bars: A100, so the GPUs differ. No per-change ablation, so bars include the division change (previous slide). No FA: 80. Bars start at 0.') });
}
{
  const wr = (y, lab, k) => { let s = T(0, y + 30, lab, { a: 'start', z: 19, b: 800, c: k ? 'g' : 'amber' });
    for (let w = 0; w < 4; w++) { const x = 170 + w * 125;
      s += B(x, y, 112, 46, k ? NEW : SUB, k ? 'var(--gs)' : 'var(--soft)', 6) + T(x + 56, y + 30, 'warp ' + (w + 1), { z: 16, b: 800 }); }
    return s; };
  const sk = wr(0, 'FA1 split-K', 0) + ML(420, 216, ['each warp takes 1/4 of ', tex(String.raw`K_j, V_j`), ' → partial O'], { z: 17, b: 700 })
    + [0, 1, 2, 3].map((w) => AR(226 + w * 125, 50, 420, 140, SUB, 2.5)).join('') + B(320, 142, 200, 44, SUB, 'var(--soft)', 6) + T(420, 170, 'write to SMEM, sum', { z: 16, b: 800, c: 'amber' });
  const sq = wr(270, 'FA2 split-Q', 1) + ML(420, 350, ['each warp takes 1/4 of the rows of ', tex(String.raw`Q_i`), ' → its own O rows'], { z: 17, b: 700 }) + T(420, 386, 'K/V read together, no summing across warps', { z: 17, b: 700, c: 'g' });
  evid({ part: 'p3', sub: 'FlashAttention-2: CTAs and warps', short: 'FA2 evidence',
    title: 'A CTA per Q tile and warps split by Q rows lifted\n**GPT3-2.7B training from 175 to 225 TFLOPs/s per GPU**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Number of CTAs (left) and warp split inside a CTA (right)' }, svk(40, 100, 360, 330, .5, smGrid(16, 'var(--ink)')) + svk(40, 320, 360, 330, .5, smGrid(132, NEW))
        + inner(236, 150, 200, 19, 'FA1: batch × head<br><b>16 / 132 SM</b>', 'b5') + inner(236, 370, 200, 19, 'FA2: × 128 Q tiles<br><b class="g">132 / 132 SM</b>', 'b5')
        + svk(440, 100, 720, 400, 1, sk + sq)),
    nar: [['e', 'No ablation isolating each change. Controlled comparison (end-to-end): same GPT3-2.7B, 8k context, 8×A100 80GB; training throughput per GPU is 80 without FA, 175 with FA1, <b class="g">225 TFLOPs/s</b> with FA2 (72% MFU)'],
      ['l', '335 TFLOPs/s on H100 without special instructions. Expects 1.5–2× more from new features (TMA, 4th-gen tensor cores, FP8), left as future work (§5). Block sizes are hand-tuned']],
    foot: foot('Left: example batch 1, 16 heads, N = 16384, ' + tex(String.raw`B_r = 128`) + ': FA1 CTA = batch × head = 16, FA2 CTA = ' + tex(String.raw`16 \cdot 16384/128 = 2048`) + ' (about 15.5 waves on 132 SMs). H100 SXM has 132 SMs. Evidence from the paper §4.2 Table 1.') });
}
drv({ part: 'p3', sub: 'Flash-Decoding: derivation', short: 'Flash-Decoding derivation', steps: 2,
  title: 'Decode has 1 query, so CTAs are only batch × head;\nFlash-Decoding **splits KV and merges with LSE weights**',
  head: 'How can parallelism grow when one query means only one Q tile?',
  rows: [[tex(String.raw`\text{decode: } q \in \mathbb{R}^{1\times d}\ \Rightarrow\ \text{CTAs} = \text{batch} \times \text{head}`), 0, 96],
    [tex(String.raw`(o_s,\ L_s) = \mathrm{FA}(q,\ \class{g}{K_s, V_s}),\qquad s = 1..S\ \ (\text{KV in S splits, parallel})`), 1, 104],
    [tex(String.raw`L = \log \sum_s e^{L_s},\qquad o = \sum_s \underbrace{\class{g}{e^{L_s - L}}}_{\text{split’s share}} o_s`), 2, 140]],
  z: 26, top: 92, mini: [['Example with 2 splits', tex(String.raw`e^{L_1} = 2,\ o_1 = 1;\ \ e^{L_2} = 6,\ o_2 = 3`)], ['Merged', tex(String.raw`o = \tfrac{2}{8}\cdot 1 + \tfrac{6}{8}\cdot 3 = 2.5`) + ' (same as one pass)', 1]], cues: [],
  nar: [['p', 'Flash-Decoding blog: FlashAttention parallelizes only over batch and query length. Decode has query length 1, so a batch smaller than the SM count uses part of the GPU, and batch 1 uses <b class="am">under 1% of the GPU</b>'],
    ['i', 'Make KV length a new parallel axis: read KV splits in parallel, then reweight by each split’s log-sum-exp and merge for an <b class="g">exact</b> result']],
  foot: foot('Flash-Decoding, 2023, ' + ref('Stanford CRFM blog', 'https://crfm.stanford.edu/2023/10/12/flashdecoding.html') + ' (crfm.stanford.edu/2023/10/12/flashdecoding). Example values, ' + tex(String.raw`e^{L} = 2 + 6 = 8`) + '.') });
{
  const gn = gantt({ lanes: ['FA2: 16 CTAs', 'split 8: 128 CTAs'], T: 9, u: 56, rh: 56, g: 30, lw: 220, segs: [[0, 0, 8, '65,536 KV in sequence', 'var(--ink)'], [1, 0, 1, '8,192', NEW], [1, 1, .5, 'Σ', SUB]] });
  evid({ part: 'p3', sub: 'Flash-Decoding: SMs and evidence', short: 'Flash-Decoding evidence',
    title: 'Splitting KV 8 ways raises busy SMs from 16 to 128, making\n**CodeLlama-34B decode up to 8× faster on long contexts**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'How busy are the SMs when 1 query meets 65,536 KV?' }, svk(40, 96, 360, 330, .6, smGrid(16, 'var(--ink)')) + svk(270, 96, 360, 330, .6, smGrid(128, NEW))
        + inner(40, 310, 220, 19, 'FA2: 16 / 132 SM', 'b8') + inner(270, 310, 220, 19, 'split 8: 128 / 132 SM', 'b8 g')
        + inner(540, 150, 580, 20, 'Each split writes (o, L) to HBM, and a small kernel merges them with LSE', 'b5 m') + svk(40, 360, 740, 172, 1.1, gn)),
    nar: [['e', 'Controlled comparison: CodeLlama-34B, batch 1, length 512–64k; vs PyTorch · FlashAttention v2 · FasterTransformer, decode up to <b class="g">8×</b> on long sequences (GPU not stated there). Kernel only (A100, f16, batch 1, 16 query heads, 2 KV heads, d 128): up to 50× over FA'],
      ['l', 'The blog has no limitations section. No difference between methods on short prompts, and a separate final reduce is needed. Scheduling batches whose requests differ in length is not covered']],
    foot: foot('Left: example batch 1, 16 heads, 65,536-token context, 8 splits: CTAs ' + tex(String.raw`16 \cdot 8 = 128 \le 132`) + ' SMs, per split ' + tex(String.raw`65536/8 = 8192`) + ' tokens. Bar lengths approximate KV traversal length; the merge length is an example.') });
}

/* ---------- PART 4 하드웨어 세대 ---------- */
mapSlide(MAPCFG, 'p4', 4, 'The GPU branch uses Hopper and Blackwell features\n**to change load, MMA, exp, and warp roles**', 'GPU map');
drv({ part: 'p4', sub: 'FlashAttention-3: derivation', short: 'FA3 derivation', steps: 2,
  title: 'FA2 reached only 35% on H100, so FA3 hands off loads\nand **overlaps softmax with the previous block’s PV GEMM**',
  head: 'How can Hopper’s async TMA · WGMMA unroll FA2’s serial loop?',
  rows: [[tex(String.raw`S_j = \class{dl_B-r_d}{Q}\class{dl_d_B-c}{K_j^\top}\ \to\ P_j = \mathrm{softmax}(S_j)\ \to\ O \mathrel{+}= \class{dl_B-r_B-c}{P_j} \class{dl_B-c_d}{V_j}\qquad(\text{one warp serial, loads included})`), 0, 118],
    [tex(String.raw`\underbrace{\class{g}{\text{TMA}}:\ K_{j+1}, V_{j+1} \to \text{SMEM}}_{\text{producer warpgroup}}\ \ \Big\|\ \ \underbrace{\text{WGMMA} + \text{softmax}}_{\text{consumer warpgroup}}`), 1, 130],
    [tex(String.raw`\text{iteration } j:\ \ \underbrace{S_j = \class{dl_B-r_d}{Q}\class{dl_d_B-c}{K_j^\top},\ \ O \mathrel{+}= \class{dl_B-r_B-c}{P_{j-1}}\class{dl_B-c_d}{V_{j-1}}}_{\text{WGMMA issued async}}\ \ \Big\|\ \ \class{g}{P_j = \mathrm{softmax}(S_j)}`), 2, 150]],
  z: 25, top: 88, mini: [['ping-pong', 'warpgroup 2 runs GEMM during warpgroup 1’s softmax'], ['Cost', 'one more S tile kept in registers (' + tex(String.raw`B_r B_c \cdot 4`) + ' B)', 1]], cues: [],
  nar: [['p', 'As FA2 itself noted, FA2 follows Ampere instructions and a synchronous model, uses neither async (TMA, WGMMA) nor FP8, and reaches <b class="am">35%</b> on H100 (optimized GEMM 80–90%)'],
    ['i', 'H100 does 989 TFLOPS FP16 matmul but 3.9 TFLOPS for special functions like exp, so at d = 128 exp takes 50% of matmul time. The two run on different units, so async overlap can <b class="g">hide softmax under GEMM</b>']],
  foot: foot(paper('FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision', 2024, '2407.08608') + '. 989 · 3.9 TFLOPS are H100 SXM5 values from the paper §3.1.') });
{
  const G_ = NEW, S_ = SUB;
  const p0 = gantt({ lanes: ['tensor core', 'softmax'], T: 9, u: 74, rh: 38, lw: 150, segs: [[0, 0, 1, tex(String.raw`QK_1`), G_], [1, 1, 1, tex(String.raw`P_1`), S_], [0, 2, 1, tex(String.raw`PV_1`), G_], [0, 3, 1, tex(String.raw`QK_2`), G_], [1, 4, 1, tex(String.raw`P_2`), S_], [0, 5, 1, tex(String.raw`PV_2`), G_], [0, 6, 1, tex(String.raw`QK_3`), G_], [1, 7, 1, tex(String.raw`P_3`), S_], [0, 8, 1, tex(String.raw`PV_3`), G_]], end: 9 });
  const p1 = gantt({ lanes: ['tensor core', 'softmax'], T: 9, u: 74, rh: 38, lw: 150, segs: [[0, 0, 1, tex(String.raw`QK_1`), G_], [0, 1, 1, tex(String.raw`QK_2`), G_], [1, 1, 1, tex(String.raw`P_1`), S_], [0, 2, 1, tex(String.raw`PV_1`), G_], [1, 2, 1, tex(String.raw`P_2`), S_], [0, 3, 1, tex(String.raw`QK_3`), G_], [0, 4, 1, tex(String.raw`PV_2`), G_], [1, 4, 1, tex(String.raw`P_3`), S_], [0, 5, 1, tex(String.raw`PV_3`), G_]], end: 6 });
  const p2 = gantt({ lanes: ['WG1', 'WG2'], T: 9, u: 74, rh: 38, lw: 150, segs: [[0, 0, 1, 'GEMM', G_], [0, 1, 1, 'softmax', S_], [1, 1, 1, 'GEMM', G_], [1, 2, 1, 'softmax', S_], [0, 2, 1, 'GEMM', G_], [0, 3, 1, 'softmax', S_], [1, 3, 1, 'GEMM', G_], [1, 4, 1, 'softmax', S_]] });
  const s = T(0, 22, '① serial: 9 slots for 3 blocks', { a: 'start', z: 18, b: 800 }) + '<g transform="translate(0,36)">' + p0 + '</g>'
    + Gs(1, T(0, 182, '② 2-stage pipeline in a warpgroup: 6 slots', { a: 'start', z: 18, b: 800, c: 'g' }) + '<g transform="translate(0,196)">' + p1 + '</g>')
    + Gs(2, T(0, 342, '③ ping-pong of 2 warpgroups: tensor cores never idle', { a: 'start', z: 18, b: 800, c: 'g' }) + '<g transform="translate(0,356)">' + p2 + '</g>');
  const ab = hbar(170, 0, 200, 46, 661, 661, NEW, 'all', '661') + hbar(170, 80, 200, 46, 582, 661, 'var(--mute)', 'no overlap', '582') + hbar(170, 160, 200, 46, 570, 661, 'var(--mute)', 'no warp split', '570');
  slides.push({ part: 'p4', sub: 'FlashAttention-3: timeline', short: 'FA3 figure', steps: 2,
    title: 'Of warp specialization and GEMM–softmax overlap,\n**removing either one costs 12–14%**', cues: [],
    foot: foot('Timeline slot lengths are examples. Right: the paper’s Table 2 ablation (H100, non-causal FP16 forward, batch 4, N = 8448, 16 heads, d = 128), TFLOPs/s. ' + tex(String.raw`582/661 = 0.88`) + ', ' + tex(String.raw`570/661 = 0.86`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1140, h: 588, d: .2, head: 'When do GEMM (green) and softmax (amber) overlap?' }, sv(40, 86, 1060, 480, s))
      + cardS({ x: 1285, y: 352, w: 515, h: 588, d: .4, cls: 'gl', head: 'ablation (TFLOPs/s)' }, sv(20, 110, 470, 230, ab)) });
}
{
  const q = [4, .5, -.5, .5], qh = [2.25, 1.25, 2.25, 2.25];
  const bars = (x, v, c, lab) => T(x + 150, 0, lab, { z: 18, b: 800, c: c === NEW ? 'g' : 'amber' }) + v.map((a, i) => { const h = Math.abs(a) * 50, y0 = 230;
    return '<rect x="' + (x + i * 76) + '" y="' + (a >= 0 ? y0 - h : y0) + '" width="60" height="' + h + '" rx="4" style="fill:' + c + ';fill-opacity:.8"/>' + T(x + i * 76 + 30, a >= 0 ? y0 - h - 8 : y0 + h + 22, String(a), { z: 16, b: 800 }); }).join('')
    + L(x - 6, 230, x + 300, 230, 'stroke:var(--mute);stroke-width:1.5');
  const s = bars(0, q, SUB, 'original q (max 4)') + ARw(330, 160, 420, 160, 'var(--mute)', 6) + ML(375, 140, [tex(String.raw`\times H`)], { z: 18, b: 800 }) + bars(450, qh, NEW, 'qH (max 2.25)');
  const rm = T(0, 20, 'RMSE (vs FP64, synthetic outlier input)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hbar(150, 40, 170, 42, 24, 24, 'var(--mute)', 'per-tensor', '2.4e−2') + hbar(150, 94, 170, 42, 9.1, 24, NEW, 'FA3', '9.1e−3')
    + hbar(150, 148, 170, 42, 9.3, 24, NEW, 'no block quant.', '9.3e−3') + hbar(150, 202, 170, 42, 24, 24, SUB, 'no rotation', '2.4e−2');
  evid({ part: 'p4', sub: 'FlashAttention-3: FP8 and evidence', short: 'FA3 evidence',
    title: 'FP8 is fragile to outliers; FA3 rotates Q and K alike,\n**cutting RMSE 2.6× on synthetic outlier input**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Incoherent processing: what if Q and K get the same rotation?' }, svk(30, 110, 760, 320, .85, s)
        + at(110, 410, tx(tex(String.raw`(\class{dl_N_d}{Q}\class{dl_d_d}{\class{g}{M}})(\class{dl_N_d}{K}\class{dl_d_d}{\class{g}{M}})^\top = \class{dl_N_d}{Q}\class{dl_d_N}{K^\top},\qquad \class{dl_d_d}{M}\class{dl_d_d}{M^\top} = I`), 28))
        + svk(700, 100, 460, 260, 1, rm) + inner(700, 380, 450, 19, 'The gain comes from rotation: nearly the same without block quantization (a scale per tile)', 'b5 m')),
    nar: [['e', 'Controlled comparison (Table 2, previous slide): H100, non-causal FP16 forward, batch 4, N 8448, 16 heads, d 128: 661, 582 without pipelining, 570 without warp specialization TFLOPs/s. FP8 (Table 3): on synthetic outlier input N(0,1) + N(0,100)·Bernoulli(0.001), RMSE <b class="g">2.6×</b> lower than per-tensor FP8'],
      ['l', 'WGMMA is Hopper-only, so FA3 does not run on B200 (FA4 paper benchmark). FP8 persistent kernels, causal optimization and the effect of low-precision attention on large-scale training are left open']],
    foot: foot('Left H: 4 × 4 Hadamard matrix ÷ 2 (example; the paper multiplies by a random ±1 diagonal matrix). Norm preserved ' + tex(String.raw`16.75 = 16.75`) + '. 2.6 ≈ 2.4e−2 / 9.1e−3. Bars start at 0.') });
}
drv({ part: 'p4', sub: 'FlashAttention-4: derivation', short: 'FA4 derivation', steps: 2,
  title: 'Blackwell doubled only MMA; FA4 shifts some exp to FMA\nand **rescales only when the max grows by over τ**',
  head: 'With only MMA faster on Blackwell, how can softmax work shrink?',
  rows: [[tex(String.raw`2^{y} = 2^{\lfloor y \rfloor}\cdot \class{g}{2^{\,y - \lfloor y \rfloor}},\qquad 2^{f} \approx \underbrace{p_3(f)}_{\text{3 FMAs, Horner}}\ \ (f \in [0,1))`), 0, 125],
    [tex(String.raw`\class{dl_B-r_d}{O_j} = e^{m_{j-1}-m_j}\,\class{dl_B-r_d}{O_{j-1}} + \class{dl_B-r_B-c}{e^{S_j - m_j}} \class{dl_B-c_d}{V_j}\qquad(\text{rescale whenever the max changes})`), 1, 120],
    [tex(String.raw`\class{dl_B-r_d}{O_j} = \begin{cases} e^{m_{j-1}-m_j}O_{j-1} + e^{S_j - m_j}V_j & m_j - m_{j-1} > \class{g}{\tau} \\ \class{dl_B-r_d}{O_{j-1}} + \class{dl_B-r_B-c}{e^{S_j - m_{j-1}}}\class{dl_B-c_d}{V_j} & \text{otherwise} \end{cases}`), 2, 180]],
  z: 25, top: 84, mini: [['Splitting exp', 'polynomial for 10–25% of a row, MUFU for the rest'], ['Accuracy', 'final division by the true max · sum keeps it exact', 1]], cues: [],
  nar: [['p', 'FA3 is tied to Hopper-only WGMMA and does not run on B200. Blackwell BF16 MMA does 8192 ops per clock per SM, 2× Hopper, while SMEM (128 B) and exp (16 ops) stay the same, so SMEM traffic and exp take <b class="am">25–60%</b> longer than MMA'],
    ['i', 'Tensor cores are now fast enough, so the bottlenecks are SMEM and exp. Change the algorithm (part of exp as an FMA polynomial, conditional rescale) and the kernel pipeline (TMEM, 2-CTA) <b class="g">together</b> to cut both']],
  foot: foot(paper('FlashAttention-4: Algorithm and Kernel Pipelining Co-Design for Asymmetric Hardware Scaling', 2026, '2603.05451') + '. MUFU: special function unit for exp etc., FMA: fused multiply-add unit. Per-SM throughput from the paper §2.2.') });
{
  const s = T(0, 20, 'forward, tile 128 × 128 × 128', { a: 'start', z: 19, b: 800 }) + hbar(200, 40, 620, 44, 1024, 3328, NEW, 'MMA', '1024') + hbar(200, 94, 620, 44, 768, 3328, 'var(--mute)', 'SMEM', '768') + hbar(200, 148, 620, 44, 1024, 3328, SUB, 'exp', '1024')
    + T(0, 250, 'backward, 1-CTA', { a: 'start', z: 19, b: 800 }) + hbar(200, 270, 620, 44, 2560, 3328, NEW, 'MMA', '2560') + hbar(200, 324, 620, 44, 3328, 3328, SUB, 'SMEM', '3328') + hbar(200, 378, 620, 44, 1024, 3328, 'var(--mute)', 'exp', '1024');
  slides.push({ part: 'p4', sub: 'FlashAttention-4: bottleneck shift', short: 'FA4 bottleneck',
    title: 'On Blackwell, forward exp ties MMA at 1024 cycles,\nand **backward SMEM is 30% longer than MMA**',
    cues: [],
    foot: foot('Cycle counts in Table 1 (forward) · Table 3 (backward), computed from the per-SM throughput in FA4 paper §2.2 (Blackwell BF16 MMA 8192 ops/clock, SMEM read 128 B/clock, exp 16 ops/clock, Hopper MMA 4096). ' + tex(String.raw`3328/2560 = 1.30`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1140, h: 588, d: .2, head: 'Cycles per resource to process one tile' }, sv(80, 100, 1000, 440, s))
      + cardS({ x: 1285, y: 352, w: 515, h: 588, d: .4, cls: 'gl', head: 'Hopper → Blackwell (per SM)' }, sv(40, 110, 440, 260, hbar(150, 0, 200, 46, 8192, 8192, NEW, 'MMA', '×2') + hbar(150, 80, 200, 46, 4096, 8192, 'var(--mute)', 'SMEM', 'same') + hbar(150, 160, 200, 46, 4096, 8192, SUB, 'exp', 'same'))
        + inner(30, 400, 460, 20, 'Only MMA doubled, so <b class="g">softmax and SMEM</b> set the time', 'b5')) });
}
{
  const st = (x, lab, parts, tot, c) => { let y = 0, s = T(x + 60, -12, lab, { z: 18, b: 800, c }); parts.forEach((p) => { const h = p[0] / 3328 * 330; if (h > 0) s += '<rect x="' + x + '" y="' + (380 - y - h).toFixed(1) + '" width="120" height="' + (h - 2).toFixed(1) + '" rx="3" style="fill:' + p[1] + ';fill-opacity:.8"/>' + (h > 30 ? T(x + 60, 380 - y - h / 2 + 6, String(p[0]), { z: 15, b: 800, c: 'bg' }) : ''); y += h; });
    return s + T(x + 60, 380 - y - 12, String(tot), { z: 19, b: 800, c }); };
  const P = [[2048, 'var(--mute)'], [256, 'var(--ink)'], [0, SUB], [1024, BLUE]], P2 = [[1536, NEW], [256, 'var(--ink)'], [384, SUB], [512, BLUE]];
  const lg = [['MMA operand', 'var(--mute)'], ['dS write', 'var(--ink)'], ['DSMEM exchange', SUB], ['dQ write · read', BLUE]].map((g, i) => '<rect x="' + (i % 2) * 220 + '" y="' + (398 + Math.floor(i / 2) * 30) + '" width="20" height="18" rx="3" style="fill:' + g[1] + ';fill-opacity:.8"/>' + T((i % 2) * 220 + 28, 413 + Math.floor(i / 2) * 30, g[0], { a: 'start', z: 15, b: 600 })).join('');
  evid({ part: 'p4', sub: 'FlashAttention-4: TMEM and evidence', short: 'FA4 evidence',
    title: 'TMEM and 2-CTA cut backward SMEM to 2688 cycles,\nreaching **up to 1613 TFLOPs/s in BF16 on B200**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Memory hierarchy with TMEM (left) and backward SMEM cycles (right)' }, svk(30, 100, 700, 120, .78, mem({ keys: ['smem', 'tmem'], bw: 240, g: 220, bh: 90, hi: ['tmem'], ar: [{ i: 0, w: 6, t: 'MMA results, async', c: NEW, tc: 'g' }] }))
        + inner(30, 230, 560, 20, 'Hopper: MMA results pile up in registers, shared with softmax warps', 'b5 m') + inner(30, 330, 560, 20, 'Blackwell: MMA writes to <b class="g">TMEM</b>, so softmax warps own the registers', 'b5')
        + svk(660, 110, 460, 470, .95, st(30, '1-CTA', P, 3328, 'ink') + st(250, '2-CTA', P2, 2688, 'g') + lg)),
    nar: [['e', '<b class="g">No controlled comparison per technique</b> (the only ablation is the deterministic backward schedule). Cycles on the right are the paper’s roofline calculation. Measured headline: B200, BF16, head dim 64 · 128 · (192, 128), length 1k–32k: up to 1613 TFLOPs/s (71%), up to 1.3× vs cuDNN 9.13, up to 2.7× vs Triton. App. A.1 lists the GPU as B100'],
      ['l', 'The paper has no limitations section. TMEM · 2-CTA are Blackwell-only, and approximate exp accuracy is reported only at kernel level (BF16 1 ULP)']],
    foot: foot('Assumptions of FA4 paper Table 3. 2-CTA uses ' + tex(String.raw`M = 256,\ N = K = 128`) + ' tiles for S · dP · dV · dK, with operand B loaded half by each CTA. TMEM 256 KB / SM from the paper. Measurements in §5 Fig. 4.') });
}

/* ---------- PART 5 범용화 ---------- */
mapSlide(MAPCFG, 'p5', 5, 'The general branch writes no new kernel and takes\n**mask · score functions and KV layout · plan**', 'General map');
drv({ part: 'p5', sub: 'FlexAttention: derivation', short: 'Flex derivation', steps: 2,
  title: 'Every variant needed a new kernel, so FlexAttention plugs in\n**score modification and masks as user functions**',
  head: 'How to avoid writing a new kernel for every attention variant?',
  rows: [[tex(String.raw`S = \class{dl_N_d}{Q}\class{dl_d_N}{K^\top}/\sqrt d,\qquad P = \mathrm{softmax}(S)\qquad(\text{a hand-written kernel per variant})`), 0, 116],
    [tex(String.raw`S'_{ij} = \class{g}{\mathrm{score\_mod}}(S_{ij},\, b,\, h,\, i,\, j)\qquad \text{e.g. ALiBi } S_{ij} + (j - i)\cdot \text{slope}_h`), 1, 110],
    [tex(String.raw`S'_{ij} = -\infty\ \ \text{if not } \class{g}{\mathrm{mask\_mod}}(b, h, i, j),\qquad \underbrace{\text{whole 128×128 block } -\infty \Rightarrow \text{skip}}_{\text{BlockMask}}`), 2, 140]],
  z: 25, top: 92, mini: [['mask_mod example', 'causal: q_idx ≥ kv_idx'], ['torch.compile', 'inlines both functions as code in the FA template loop', 1]], cues: [],
  nar: [['p', 'Limit left by FA paper §5: each variant needs a new CUDA kernel. The FlexAttention paper calls this the <b class="am">"software lottery"</b>: only variants FA supports are usable, and combining variants explodes the kernel count'],
    ['i', 'Most attention variants can be expressed as an elementwise modification of the pre-softmax scores, so it suffices to take that modification as a user function and plug it into a <b class="g">hand-written FA template</b>']],
  foot: foot(paper('Flex Attention: A Programming Model for Generating Optimized Attention Kernels', 2024, '2412.05496') + '. b, h: batch · head index, i, j: query · key position.') });
{
  const kind = (i, j) => { const da = i < 5, db = j < 5; if (da !== db || j > i) return 0; return j === i ? 2 : 1; };
  const g = grid({ nr: 8, nc: 8, cw: 46, ch: 46, cl: ['0', '1', '2', '3', '4', '5', '6', '7'], rl: ['0', '1', '2', '3', '4', '5', '6', '7'], f: (i, j) => { const k = kind(i, j); return k === 1 ? { c: NEW, o: .75 } : k === 2 ? { c: SUB, o: .75 } : {}; } })
    + L(5 * 50 - 2, -4, 5 * 50 - 2, 8 * 50, 'stroke:var(--ink);stroke-width:2.5;stroke-dasharray:6 4') + L(-4, 5 * 50 - 2, 8 * 50, 5 * 50 - 2, 'stroke:var(--ink);stroke-width:2.5;stroke-dasharray:6 4')
    + T(-40, -40, 'query block ↓  key block →', { a: 'start', z: 15, b: 700, c: 'mute' }) + T(140, 8 * 50 + 30, 'document A (0–639)', { z: 16, b: 700 }) + T(5 * 50 + 80, 8 * 50 + 30, 'document B', { z: 16, b: 700 });
  const cnt = hbar(140, 0, 180, 44, 13, 43, NEW, 'full', '13 blocks') + hbar(140, 64, 180, 44, 8, 43, SUB, 'partial', '8 blocks') + hbar(140, 128, 180, 44, 43, 43, 'var(--soft2)', 'skipped', '43 blocks');
  evid({ part: 'p5', sub: 'FlexAttention: BlockMask and evidence', short: 'Flex evidence',
    title: 'With 128-blocks a 2-doc causal mask computes only 21,\nand **on causal it matches or beats hand-written FAv2**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Does each block compute, apply the mask, or skip?' }, svk(120, 120, 460, 460, .9, g)
        + svk(620, 110, 520, 190, 1, cnt) + inner(620, 320, 520, 19, '<b class="g">full</b>: score_mod only, no mask_mod', 'b5') + inner(620, 380, 520, 19, '<b class="am">partial</b>: mask_mod applied per element', 'b5')),
    nar: [['e', 'Controlled comparison: H100 (capped at 650W · 2.4 TB/s), KV 256 MiB, d 64, bf16; causal vs FAv2 is <b class="g">1.00–1.22×</b> forward, 0.86–1.05× backward. Across all variants FAv2 supports, 0.68–1.43×. Splitting full · partial blocks gives about 15% on patterns like causal'],
      ['l', 'The paper has no limitations section. ' + ref('PyTorch blog', 'https://pytorch.org/blog/flexattention-flashattention-4-fast-and-flexible/') + ' (2026-03): about 60% of FA3 throughput on Hopper (about 80% at first release), and the gap widens on Blackwell because Triton cannot express warp-specialized kernels']],
    foot: foot('Example N = 1024, block 128 → 8 × 8 blocks, document boundary 640. full: below diagonal ' + tex(String.raw`10 + 3`) + ', partial: diagonal ' + tex(String.raw`5 + 3`) + ', computed ' + tex(String.raw`13 + 8 = 21`) + '. The default BlockMask block of 128 is from the paper. Evidence from the paper §6.1 · §6.2 Fig. 7.') });
}
/* FlashInfer: 첫 장은 BSR 통일, 마지막 장은 plan · persistent 배정과 부하 균형 ablation */
{
  const own = [[0, 1, 4, 7], [2, 5], [3, 6, 8, 9, 10]], qh = [3, 1, 2], RC = [NEW, SUB, BLUE];
  let y = 0, bs = ''; own.forEach((ps, r) => { const h = qh[r] * 34; bs += T(-14, y + h / 2 + 6, 'req ' + (r + 1), { a: 'end', z: 16, b: 800 });
    for (let p = 0; p < 11; p++) bs += '<rect x="' + p * 40 + '" y="' + y + '" width="36" height="' + (h - 4) + '" rx="3" style="fill:' + (ps.indexOf(p) >= 0 ? RC[r] : 'var(--soft)') + ';fill-opacity:' + (ps.indexOf(p) >= 0 ? .78 : 1) + ';stroke:var(--soft2);stroke-width:1"/>';
    y += h; });
  bs += [...Array(11).keys()].map((p) => T(p * 40 + 18, -10, String(p), { z: 14, b: 700, c: 'mute' })).join('') + T(220, y + 30, 'column = physical page, row height = query count (ragged)', { z: 15, b: 700, c: 'mute' });
  slides.push({ part: 'p5', sub: 'FlashInfer: unified BSR', short: 'FlashInfer BSR',
    title: 'Systems wrote a kernel per KV layout; FlashInfer reads\n**page tables and radix trees as one BSR matrix**', cues: [],
    foot: foot(paper('FlashInfer: Efficient and Customizable Attention Engine for LLM Inference Serving', 2025, '2501.01005') + '. Example with 3 requests (4 · 2 · 5 KV pages). BSR: block-sparse row.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'page table → BSR: a block-sparse matrix that reads only colored cells' }, svk(210, 110, 620, 330, 1.2, bs) + inner(60, 524, 1060, 19, 'A radix tree (shared prefixes) is expressed as the same BSR matrix', 'b5'))
      + NC(1325, 352, 475, 588, [['p', 'Flash-Decoding does not schedule variable-length batches. FlashInfer paper §1: each serving system implements its own attention covering only part of the KV layouts (page, radix tree, ragged), and naive implementations suffer <b class="am">load imbalance</b> when request lengths vary'],
        ['i', 'Page tables and radix trees unify into <b class="g">one block-sparse matrix</b>, and if the CPU pre-assigns work to a fixed-grid persistent kernel, load balance and CUDA Graph capture come together']]) });
}
{
  const gn = gantt({ lanes: ['CTA 1', 'CTA 2', 'CTA 3'], T: 5, u: 70, rh: 40, lw: 90, segs: [[0, 0, 2, 'req1 ①', NEW], [0, 2, 2, 'req2', SUB], [1, 0, 2, 'req1 ②', NEW], [1, 2, 2, 'req3 ①', BLUE], [2, 0, 2, 'req3 ②', BLUE], [2, 2, 1, '③', BLUE], [2, 3, 1, 'merge', 'var(--mute)', 1]] });
  const it = hbar(230, 0, 220, 42, 13.89, 13.89, 'var(--mute)', 'balancing off', '13.89 ms') + hbar(230, 54, 220, 42, 11.08, 13.89, SUB, 'Triton backend', '11.08 ms') + hbar(230, 108, 220, 42, 8.63, 13.89, NEW, 'balancing on', '8.63 ms');
  evid({ part: 'p5', sub: 'FlashInfer: plan and evidence', short: 'FlashInfer evidence',
    title: 'A CPU plan splits long KV evenly over a fixed grid, and\n**ITL in the same serving setup fell from 13.89 to 8.63 ms**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'plan (CPU) → run (GPU, persistent) and a load-balancing ablation' }, inner(40, 86, 1100, 19, 'plan: computes splits · CTA assignment from the length distribution and copies it to the GPU', 'b5')
        + svk(40, 140, 450, 170, 1.2, gn) + inner(40, 360, 520, 19, 'run: a persistent kernel with a fixed grid, so it is <b class="g">captured by CUDA Graph</b>', 'b5')
        + inner(600, 140, 540, 19, 'inter-token latency (lower is better)', 'b8 m') + svk(600, 190, 560, 160, 1, it)),
    nar: [['e', 'Controlled comparison: Llama-3.1-8B-Instruct, H100 SXM5, SGLang, length U(4096, 16384); toggling only load balancing moves ITL 13.89 → <b class="g">8.63 ms</b> (Triton backend 11.08 ms). End-to-end: in SGLang v0.3.4, ITL 29–69% lower than the Triton backend'],
      ['l', 'Forward only. Hopper TMA supports only fixed-stride access, so sparse prefill is about 10% slower than dense']],
    foot: foot('Left: example with 3 requests (4 · 2 · 5 KV pages), split size 2 pages, 3 CTAs. Right: the paper’s App. G.3 Table 6 · 7. Bars start at 0.') });
}

/* ---------- PART 6 모델 변형 kernel ---------- */
mapSlide(MAPCFG, 'p6', 6, 'Variant kernels follow the model structure\n**in KV reads, gather, and compression**', 'Variant map');
drv({ part: 'p6', sub: 'FlashMLA: derivation', short: 'FlashMLA derivation', steps: 2,
  title: 'Every head shares the MLA latent, so FlashMLA\n**turns decode into a 128-row matmul**',
  head: 'How can decode read MLA’s shared latent KV only once?',
  rows: [[tex(String.raw`o_h = \mathrm{softmax}(\class{dl_1_d}{q_h} \class{dl_d_N}{K_h^\top})\,\class{dl_N_d}{V_h},\quad h = 1..128\qquad(\text{MHA: different } K_h, V_h \text{ per head})`), 0, 116],
    [tex(String.raw`K_h \to \class{g}{C} \in \mathbb{R}^{N\times 576},\qquad V_h \to \class{g}{C_{:,\,1:512}}\qquad(\text{shared by all heads})`), 1, 104],
    [tex(String.raw`O = \mathrm{softmax}\big(\class{dl_128_576}{\class{g}{Q}}\,\class{dl_576_N}{C^\top}\big)\,\class{dl_N_512}{C_{:,\,1:512}}\qquad(\text{128 heads become rows of } Q)`), 2, 150]],
  z: 26, top: 92, mini: [['MQA form', '1 KV head, 576 = 512 + RoPE 64'], ['Rows', tex(String.raw`s_q \cdot h_q / h_{kv} = 1 \cdot 128 / 1 = 128`), 1]], cues: [],
  nar: [['p', '<b class="am">No motivation in the paper.</b> ' + ref('README', 'https://github.com/deepseek-ai/FlashMLA/blob/414a2f3eedeb5ad3c4a6e89d8641e059519cacc9/README.md') + ' (2025-02) only describes it as an "MLA decoding kernel for Hopper GPUs, optimized for variable-length serving" and says it was inspired by FlashAttention 2 · 3 and CUTLASS'],
    ['i', 'Not stated in the paper. Under the README’s constraints (h_kv = 1, d_v = 512), all query heads <b class="g">read one latent together</b> as K · V, so decode becomes a matmul (derivation at left, arithmetic intensity on the next slide)']],
  foot: foot('FlashMLA, 2025-02, ' + ref('GitHub deepseek-ai/FlashMLA', 'https://github.com/deepseek-ai/FlashMLA') + '. Configuration in the first public tests/test_flash_mla.py: ' + tex(String.raw`h_{kv} = 1,\ d = 576,\ d_v = 512,\ h_q \in \{16, 32, 64, 128\}`) + ' (TP 8–1). 128 is TP 1. Score scale omitted.') });
{
  const x0 = 60, w = 620, l2 = Math.log2, X = (v) => x0 + (l2(v) + 1) / 11 * w;
  let s = L(x0, 60, x0 + w, 60, 'stroke:var(--mute);stroke-width:1.5') + [[0.5, '0.5'], [2, '2'], [8, '8'], [32, '32'], [128, '128'], [512, '512']].map((t) => L(X(t[0]), 54, X(t[0]), 66, 'stroke:var(--mute);stroke-width:1.5') + T(X(t[0]), 92, t[1], { z: 15, b: 600, c: 'mute' })).join('')
    + L(X(295), 10, X(295), 60, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + T(X(295) + 8, 18, 'H100 ridge point 295', { a: 'start', z: 15, b: 700, c: 'mute' })
    + dot(X(1), 60, SUB, 11) + T(X(1), 36, 'MHA 1', { z: 18, b: 800, c: 'amber' }) + dot(X(241.8), 60, NEW, 11) + T(X(241.8) - 14, 36, 'MLA 242', { a: 'end', z: 18, b: 800, c: 'g' }) + T(x0, 124, 'Arithmetic intensity (FLOP / B, log scale)', { a: 'start', z: 15, b: 700, c: 'mute' });
  const by = hbar(220, 0, 380, 46, 65536, 65536, SUB, 'MHA (hypothetical)', '65,536 B') + hbar(220, 70, 380, 46, 1152, 65536, NEW, 'MLA latent', '1,152 B');
  evid({ part: 'p6', sub: 'FlashMLA: arithmetic intensity and evidence', short: 'FlashMLA evidence',
    title: '128 heads share a latent read: intensity 1 → 242,\nreaching **up to 3000 GB/s · 580 TFLOPS on H800**',
    cues: [cue('Why it rises', 'MHA decode does only one op per byte read, but in MLA 128 heads reuse the same latent')],
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Bytes and arithmetic intensity to read one KV token' }, inner(40, 90, 700, 20, 'Bytes (one token · one layer)', 'b8') + svk(40, 140, 760, 130, .95, by)
        + inner(40, 290, 700, 20, 'Arithmetic intensity and the H100 ridge point', 'b8') + svk(20, 330, 720, 140, 1, s)),
    nar: [['e', '<b class="g">No controlled comparison</b> (the README has no baseline). Headline: H800 SXM5, CUDA 12.6: up to 3000 GB/s in memory-bound configs, up to 580 TFLOPS in compute-bound configs. Arithmetic intensity at left is calculated'],
      ['l', 'No limitations stated in the paper. The 2026-09-30 release dropped Hopper support and moved to SM100 · SM103 · Ascend 950']],
    foot: foot('One token · one layer, BF16. MHA (hypothetical: 128 heads, d 128): ' + tex(String.raw`2\cdot 128\cdot 128\cdot 2 = 65{,}536`) + ' B, FLOP ' + tex(String.raw`128\cdot 2\cdot 256`) + '. MLA: ' + tex(String.raw`576\cdot 2 = 1{,}152`) + ' B, FLOP ' + tex(String.raw`128\cdot 2\cdot(576+512) = 278{,}528`) + ', ' + tex(String.raw`278528/1152 = 242`) + '. Headline from ' + ref('README', 'https://github.com/deepseek-ai/FlashMLA/blob/414a2f3eedeb5ad3c4a6e89d8641e059519cacc9/README.md') + ' "Benchmark".') });
}
/* NSA는 원문 §2.1이 통념을 명시하므로 마지막 장을 통념과 근거 장으로 둔다 */
{
  const sel = [[2, 7, 13, 19], [4, 7, 15, 21], [1, 10, 13, 22], [5, 11, 17, 20]], gs = [3, 9, 14, 20], nb = 24, cw = 34;
  const row = (y, s1, c) => { let s = ''; for (let b = 0; b < nb; b++) s += '<rect x="' + (b * (cw + 3)) + '" y="' + y + '" width="' + cw + '" height="34" rx="3" style="fill:' + (s1.indexOf(b) >= 0 ? c : 'var(--soft)') + ';fill-opacity:' + (s1.indexOf(b) >= 0 ? .8 : 1) + ';stroke:var(--soft2);stroke-width:1"/>'; return s; };
  let a = T(0, 20, 'Q tile of 4 consecutive queries: each picks different blocks → reads 14', { a: 'start', z: 18, b: 800, c: 'amber' });
  sel.forEach((s1, i) => { a += ML(-12, 62 + i * 42, [[tex(String.raw`q_{t}`), tex(String.raw`q_{t+1}`), tex(String.raw`q_{t+2}`), tex(String.raw`q_{t+3}`)][i]], { a: 'end', z: 16, b: 700 }) + row(40 + i * 42, s1, SUB); });
  let b2 = T(0, 230, 'NSA: 4 GQA group heads (same query t) pick the same blocks → reads only 4', { a: 'start', z: 18, b: 800, c: 'g' });
  for (let i = 0; i < 4; i++) b2 += ML(-12, 272 + i * 42, ['head ' + (i + 1)], { a: 'end', z: 16, b: 700 }) + row(250 + i * 42, gs, NEW);
  slides.push({ part: 'p6', sub: 'NSA kernel: group-wise gather', short: 'NSA figure',
    title: 'Q tiles of consecutive queries read blocks separately, so NSA\n**groups by GQA heads and reads each block once**', cues: [],
    foot: foot(paper('Native Sparse Attention: Hardware-Aligned and Natively Trainable Sparse Attention', 2025, '2502.11089') + '. Example: 4 of 24 blocks selected, 4 heads per group. The paper’s selection branch uses 16 blocks of 64 tokens (1,024 tokens). 14 = size of the union of the top 4 rows’ selections.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'How should a Q tile be grouped so selected KV is shared?' }, svk(110, 100, 900, 420, 1.0, a + b2))
      + NC(1325, 352, 475, 588, [['p', 'Belief: sparse attention compute means faster. Paper §2.1 "The Illusion of Efficient Inference": many methods gain compute sparsity but not lower latency. Under GQA the group must read the <b class="am">union</b> of its heads’ blocks, so memory access does not shrink'],
        ['i', 'Heads in a GQA group share the same KV, so loading all group heads into SRAM per query position and reading the selected blocks once turns compute sparsity into <b class="g">memory access sparsity</b>']]) });
}
{
  const g = T(0, 22, 'Speedup vs Triton FlashAttention-2 (64k, measured)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hbar(200, 40, 560, 46, 9.0, 12, NEW, 'forward', '9.0×') + hbar(200, 100, 560, 46, 6.0, 12, NEW, 'backward', '6.0×')
    + T(0, 200, 'decode: expected value from tokens read', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hbar(200, 218, 560, 46, 65536, 65536, 'var(--mute)', 'full attention', '65,536') + hbar(200, 278, 560, 46, 5632, 65536, SUB, 'NSA', '5,632 (→ 11.6×)');
  evid({ part: 'p6', sub: 'NSA: belief and evidence', short: 'NSA evidence',
    title: 'Belief: sparse compute means faster\n→ Paper: NSA gets 9.0× at 64k forward **by shared group reads**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Against full attention at the same 64k context' }, sv(60, 90, 1060, 340, g)
        + hr(450) + inner(40, 474, 1100, 18, 'Belief (paper §2.1): many sparse attention methods gain compute sparsity but do not reduce inference latency ("The Illusion of Efficient Inference")', 'b5 m')),
    nar: [['e', 'Controlled comparison: 8×A100, GQA g = 4, 16 heads per group, d_k 192, d_v 128, 16 selected blocks of 64 tokens; vs Triton FlashAttention-2, 64k forward up to <b class="g">9.0×</b>, backward 6.0×. Decode 11.6× is not measured but expected from memory access (65,536 vs 5,632 tokens)'],
      ['l', 'The paper has no limitations section. §6.2 only says semantic relations between adjacent tokens need more study']],
    foot: foot(paper('Native Sparse Attention: Hardware-Aligned and Natively Trainable Sparse Attention', 2025, '2502.11089') + ' §5.1 Fig. 6 · §5.2 Table 4. 11.6 ≈ 65,536 / 5,632. Bars start at 0.') });
}
{
  const bx = (x, w, t1, t2, c) => B(x, 0, w, 96, c || 'var(--soft2)', c === NEW ? 'var(--gs)' : 'var(--card)', 10) + ML(x + w / 2, 40, [].concat(t1), { z: 19, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : 'ink' }) + ML(x + w / 2, 72, [].concat(t2), { z: 15, b: 600, c: 'mute' });
  const fl = bx(0, 250, 'lightning indexer', 'FP8 GEMM, all-token scores', SUB) + AR(254, 48, 300, 48) + bx(302, 220, 'top-k', '2,048 indices') + AR(526, 48, 572, 48) + bx(574, 280, 'gather', '', NEW) + T(710, 73, 'latent', { a: 'end', z: 15, b: 600, c: 'mute' }) + dimsvg(718, 74, ['576', '2048'], 21, 'start') + AR(858, 48, 904, 48) + bx(906, 330, 'MQA attention', 'short FA (FlashMLA sparse)', NEW);
  const cb = hbar(250, 0, 600, 46, 131072, 131072, SUB, 'tokens the indexer sees', '131,072 (FP8 · few heads)') + hbar(250, 70, 600, 46, 2048, 131072, NEW, 'core attention', '2,048 (1.6%)');
  slides.push({ part: 'p6', sub: 'DSA kernel: indexer and gather', short: 'DSA',
    title: 'Vanilla attention slows on long context; DSA keeps 2,048,\n**cutting core attention to 1.6% at 128K context**', cues: [],
    foot: foot(paper('DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models', 2025, '2512.02556') + '. Example 128K = 131,072 tokens, ' + tex(String.raw`2048/131072 = 1.56\%`) + '. ' + tex(String.raw`H^I`) + ': number of indexer heads.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Two-stage kernel for one query and tokens scanned per stage' }, svk(40, 96, 1240, 100, .88, fl) + at(40, 210, tx(tex(String.raw`I_{t,s} = \sum_{j=1}^{H^I} w^I_{t,j}\,\mathrm{ReLU}\big(q^I_{t,j}\cdot k^I_s\big)\ \Rightarrow\ \mathrm{top\text{-}k}_s\, I_{t,s}`), 24))
        + hr(330) + svk(80, 370, 1100, 130, .95, cb))
      + NC(1325, 352, 475, 588, [['p', 'V3.2 §1: relying on vanilla attention severely limits long-sequence efficiency'],
        ['i', 'A few-head FP8 indexer picks 2,048 KV per query; since KV must be shared across queries (per NSA), it sits on MLA’s <b class="g">MQA mode</b>'],
        ['e', 'Controlled comparison: same 128K data distribution and post-training as V3.1-Terminus, no benchmark drop (AA-LCR +4 points). Cost: measured curve from H800 serving'],
        ['l', 'Core attention is O(Lk); the indexer stays <b class="am">O(L²)</b>']]) });
}
{
  const cb = hbar(260, 0, 380, 44, 20, 20, 'var(--mute)', 'dense', '1,048,576') + hbar(260, 64, 380, 44, 18, 20, SUB, 'CSA 4:1 compression', '262,144') + hbar(260, 128, 380, 44, 10, 20, NEW, 'CSA top-k (Pro)', '1,024')
    + hbar(260, 192, 380, 44, 13, 20, BLUE, 'HCA 128:1 (dense)', '8,192');
  const fu = ['Compressor', 'RMSNorm', 'RoPE', 'cache insert'].map((t, i) => B(i * 150, 40, 136, 60, NEW, 'var(--gs)', 8) + T(i * 150 + 68, 78, t, { z: 17, b: 800, c: 'g' }) + (i ? AR(i * 150 - 13, 70, i * 150 - 2, 70, NEW, 2.5) : '')).join('')
    + '<rect x="-10" y="20" width="606" height="100" rx="12" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:7 5"/>' + T(293, 10, 'vLLM: one kernel (about 1.4–3× vs unfused)', { z: 17, b: 800 });
  slides.push({ part: 'p6', sub: 'DeepSeek-V4 CSA/HCA: kernel', short: 'V4',
    title: 'The indexer was still O(L²), so V4 compresses KV itself,\ncutting **1M-context KV cache to 10% of V3.2**', cues: [],
    foot: foot(paper('DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence', 2026, '2606.19348') + '. Example 1M = 1,048,576 tokens; bar length is the log of the count. ' + tex(String.raw`2^{20}/4`) + ', ' + tex(String.raw`2^{20}/128`) + '. Flash uses top-k 512. The fused kernel is ' + ref('vLLM blog', 'https://vllm.ai/blog/2026-04-24-deepseek-v4') + ' (2026-04-24) serving implementation.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'KV entries per query at 1M tokens (top) · vLLM compression (bottom)' }, svk(30, 90, 700, 240, .95, cb)
        + inner(880, 120, 270, 19, 'cache layout designed for the compression ratios: block size a multiple of lcm(m, m′)', 'b5 m')
        + hr(330) + svk(110, 380, 600, 130, 1.25, fu))
      + NC(1325, 352, 475, 588, [['p', 'The V3.2 indexer is still O(L²); at 1M context attention is the <b class="am">dominant bottleneck</b> (V4 §1)'],
      ['i', 'CSA (m = 4) compresses m tokens into one KV entry, then top-k; mixed with dense HCA (m′ = 128) to cut <b class="g">KV entries read</b>'],
      ['e', 'No controlled comparison. Headline at 1M: V4-Pro uses 27% of V3.2’s FLOPs, 10% of its KV cache (Flash 10% · 7%). vLLM 1.4–3×: conditions not stated'],
      ['l', '§6: many components make it complex; some techniques are not fully understood']]) });
}

/* ---------- PART 7 linear kernel ---------- */
mapSlide(MAPCFG, 'p7', 7, 'The linear branch drops softmax for\n**chunk-internal matmul and cross-chunk state**', 'Linear map');
drv({ part: 'p7', sub: 'FlashLinearAttention: derivation', short: 'FLA derivation', steps: 2,
  title: 'Linear attention lagged FA; FLA does matmuls in chunks\nand **one d×d state across chunks**',
  head: 'How can softmax-free linear attention be computed IO-aware?',
  rows: [[tex(String.raw`S_t = S_{t-1} + \class{dl_d_1}{k_t^\top} \class{dl_1_d}{v_t},\quad o_t = \class{dl_1_d}{q_t} \class{dl_d_d}{S_t}\qquad(\text{recurrent: sequential, no matmul})`), 0, 120],
    [tex(String.raw`O = (\class{dl_N_d}{Q}\class{dl_d_N}{K^\top} \odot M)\,\class{dl_N_d}{V}\qquad(\text{parallel: } N\times N)`), 1, 118],
    [tex(String.raw`O_{[i+1]} = \underbrace{\class{g}{\class{dl_C_d}{Q_{[i+1]}} \class{dl_d_d}{S_{[i]}}}}_{\text{across chunks}} + \underbrace{(\class{dl_C_d}{Q_{[i+1]}}\class{dl_d_C}{K_{[i+1]}^\top} \odot M)\,\class{dl_C_d}{V_{[i+1]}}}_{\text{within chunk, C×C}},\qquad S_{[i+1]} = S_{[i]} + \class{dl_d_C}{K_{[i+1]}^\top} \class{dl_C_d}{V_{[i+1]}}`), 2, 150]],
  z: 23, top: 92, mini: [['State', 'kept in SRAM, chunk by chunk'], ['Within chunk', 'C×C matmuls use tensor cores', 1]], cues: [],
  nar: [['p', 'Belief: linear attention has linear complexity, so it beats softmax attention. GLA paper: existing linear attention implementations are not I/O-aware and are in practice <b class="am">slower than FlashAttention-2</b> at 2K–4K length'],
    ['i', 'The chunk form turns most ops into matmuls that use <b class="g">tensor cores</b>. Keeping the state in SRAM cuts HBM round trips; writing it to HBM (10–20% more memory) gains sequence parallelism']],
  foot: foot(paper('Gated Linear Attention Transformers with Hardware-Efficient Training', 2023, '2312.06635') + '. ' + tex(String.raw`[i]`) + ': i-th chunk of length C, M: causal mask. Gates omitted.') });
{
  const cs = 90, g = grid({ nr: 4, nc: 4, cw: cs, ch: cs, g: 4, rl: [tex(String.raw`Q_{[1]}`), tex(String.raw`Q_{[2]}`), tex(String.raw`Q_{[3]}`), tex(String.raw`Q_{[4]}`)], cl: [tex(String.raw`K_{[1]}`), tex(String.raw`K_{[2]}`), tex(String.raw`K_{[3]}`), tex(String.raw`K_{[4]}`)],
    f: (i, j) => j > i ? {} : j === i ? { c: NEW, o: .25, e: NEW } : { c: 'var(--soft2)', o: 1 } });
  const st = (b) => { const x = 4 * (cs + 4) + 70, y = b * (cs + 4);
    return '<rect x="' + x + '" y="' + (y + 10) + '" width="' + (cs - 20) + '" height="' + (cs - 20) + '" rx="6" style="fill:' + SUB + ';fill-opacity:' + (.2 + b * .2).toFixed(2) + ';stroke:' + SUB + ';stroke-width:2.5"/>'
      + ML(x + (cs - 20) / 2, y + cs / 2 + 6, [[tex(String.raw`S_{[0]}`), tex(String.raw`S_{[1]}`), tex(String.raw`S_{[2]}`), tex(String.raw`S_{[3]}`)][b]], { z: 17, b: 800 }) + (b ? AR(x - 6, y + cs / 2, b * (cs + 4) + cs + 8, y + cs / 2, SUB, 2.5) : '')
      + '<rect x="' + (b * (cs + 4)) + '" y="' + (b * (cs + 4)) + '" width="' + cs + '" height="' + cs + '" rx="4" style="fill:' + NEW + ';fill-opacity:.3;stroke:' + NEW + ';stroke-width:2.5"/>' + dimsvg(b * (cs + 4) + cs / 2, b * (cs + 4) + cs / 2 + 9, ['C', 'C'], 26); };
  const s = g + st(0) + Gs(1, st(1)) + Gs(2, st(2)) + Gs(3, st(3)) + T(0, 4 * (cs + 4) + 34, 'gray cells are not computed; the state S stands in', { a: 'start', z: 16, b: 700, c: 'mute' });
  slides.push({ part: 'p7', sub: 'FlashLinearAttention: chunk traversal', short: 'FLA figure', steps: 3,
    title: 'Each chunk computes only its diagonal C×C block,\nand **a fixed-size state S replaces everything off the diagonal**', cues: [],
    foot: foot('Example N = 256, C = 64, d = 64: state ' + tex(String.raw`64\cdot 64\cdot 4\text{ B} = 16\text{ KB}`) + ' (FP32). The darkening state color means accumulation; the size stays fixed.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: 588, d: .2, head: 'What is computed when 4 chunks are processed in order?' }, sv(170, 100, 900, 460, s))
      + cardS({ x: 1245, y: 352, w: 555, h: 588, d: .4, cls: 'gl', head: 'HBM round trips' }, sv(40, 100, 470, 110, mem({ keys: ['hbm', 'smem'], bw: 170, g: 120, bh: 80, hi: ['smem'], ar: [{ i: 0, w: 6, t: 'Q · K · V chunk', c: NEW, tc: 'g' }] }))
        + inner(40, 240, 480, 20, 'Non-materialized: state stays in SMEM, never written to HBM', 'b5') + inner(40, 330, 480, 20, 'Materialized: every ' + tex(String.raw`S_{[i]}`) + ' written to HBM, so chunks run in parallel too', 'b5 m')) });
}
/* FlashLinearAttention은 원문이 통념을 명시하므로 마지막 장을 통념과 근거 장으로 둔다 */
{
  const F = [['recurrent', 67.1, 3.44, 'var(--mute)', 'CUDA core'], ['chunk (FLA)', 134.2, 0.43, NEW, 'tensor core'], ['parallel', 4295, 13.8, SUB, 'tensor core']];
  const g = T(0, 22, 'FLOP (M)', { a: 'start', z: 18, b: 800, c: 'mute' }) + F.map((f, i) => hbar(200, 40 + i * 54, 300, 42, f[1], 4295, f[3], f[0], String(f[1]))).join('')
    + T(620, 22, 'Compute time lower bound (µs)', { a: 'start', z: 18, b: 800, c: 'mute' }) + F.map((f, i) => hbar(780, 40 + i * 54, 160, 42, f[2], 13.8, f[3], f[4], String(f[2]))).join('');
  evid({ part: 'p7', sub: 'FlashLinearAttention: belief and evidence', short: 'FLA evidence',
    title: 'Belief: linear complexity beats softmax attention\n→ Paper: **only an I/O-aware chunk kernel** beats FA2 from 1K',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'The same linear attention computed in three forms (one head)' }, sv(40, 96, 1100, 220, g)
        + inner(40, 330, 1100, 20, 'The recurrent form has the fewest FLOPs but is elementwise and cannot use tensor cores; the chunk form runs on tensor cores despite 2× the FLOPs', 'b5')
        + hr(410) + inner(40, 434, 1100, 18, 'Belief (paper §1 · §3.2): existing linear attention implementations are not I/O-aware and are in practice slower than optimized softmax attention, and the recurrent form’s lower total FLOPs do not translate into wall-clock efficiency', 'b5 m')),
    nar: [['e', 'Controlled comparison (Fig. 2): single H100, batch 32, 16 heads, head dim 64, chunk 64; both FLA versions (with and without state materialization) are faster than FlashAttention-2 and a PyTorch chunk implementation, beating FA2 <b class="g">from 1K length</b>. Ratios shown only in a log-axis figure'],
      ['l', 'The non-materialized version lacks sequence parallelism, and the materialized version uses 10–20% more memory']],
    foot: foot(paper('Gated Linear Attention Transformers with Hardware-Efficient Training', 2023, '2312.06635') + '. Left: example calculation N = 4096, d = 64, C = 64: recurrent ' + tex(String.raw`4Nd^2`) + ', chunk ' + tex(String.raw`4NCd + 4Nd^2`) + ', parallel ' + tex(String.raw`4N^2d`) + '. Time lower bound = FLOP ÷ A100 throughput (CUDA core FP32 19.5, tensor core 312 TFLOPS, FA2 paper §3.1), memory movement ignored.') });
}
drv({ part: 'p7', sub: 'DeltaNet: WY representation', short: 'DeltaNet WY', steps: 3,
  title: 'DeltaNet, once trainable only sequentially, is folded via WY\nso **only the V slot of the FLA chunk kernel** changes',
  head: 'How can the delta rule’s chained products become chunk-wise matmuls?',
  rows: [[tex(String.raw`S_t = (I - \beta_t \class{dl_d_1}{k_t^\top} \class{dl_1_d}{k_t})\,\class{dl_d_d}{S_{t-1}} + \beta_t\, \class{dl_d_1}{k_t^\top} \class{dl_1_d}{v_t}\qquad(\text{delta rule})`), 0, 92],
    [tex(String.raw`\prod_t (I - \beta_t \class{dl_d_1}{k_t^\top} \class{dl_1_d}{k_t}) = I - \class{g}{\class{dl_d_C}{K^\top} \class{dl_C_d}{W}}\qquad(\text{WY: the product as one low-rank term})`), 1, 92],
    [tex(String.raw`S_{[t+1]} = S_{[t]} + \class{dl_d_C}{K_{[t]}^\top}\big(\class{g}{U_{[t]} - \class{dl_C_d}{W_{[t]}}\class{dl_d_d}{S_{[t]}}}\big),\quad O_{[t]} = \class{dl_C_d}{Q_{[t]}}\class{dl_d_d}{S_{[t]}} + (\class{dl_C_d}{Q_{[t]}}\class{dl_d_C}{K_{[t]}^\top} \odot M)\big(\class{g}{U_{[t]} - \class{dl_C_d}{W_{[t]}}\class{dl_d_d}{S_{[t]}}}\big)`), 2, 100],
    [tex(String.raw`W = \class{dl_C_C}{T}\class{dl_C_d}{K},\quad U = \class{dl_C_C}{T}\class{dl_C_d}{V},\quad T = \big(I + \mathrm{tril}(\class{dl_C_C}{\mathrm{diag}(\beta)}\class{dl_C_d}{K}\class{dl_d_C}{K^\top}, -1)\class{dl_C_C}{\big)^{-1}}\,\class{dl_C_C}{\mathrm{diag}(\beta)}`), 3, 100]],
  z: 21, top: 84, zr: .9, mini: [['WY', 'stores W · U (C×d), not d×d transitions'], ['UT transform', 'T turns the sequential recurrence into matmuls', 1]], cues: [],
  nar: [['p', 'Original DeltaNet training (Schlag 2021) is strictly <b class="am">sequential</b>'],
    ['i', 'Delta rule updates are generalized Householder transforms; folding their product into WY form gives chunk-wise <b class="g">matmuls</b>'],
    ['e', 'Controlled comparison: d_model 2048, batch × length 16,384; chunk beats recurrent (2× the original CUDA kernel), gap grows with length · head dim; figure only'],
    ['l', 'Coupled state rows block head-dim tiling (slower than GLA); no explicit decay, weak extrapolation']],
  foot: foot(paper('Parallelizing Linear Transformers with the Delta Rule over Sequence Length', 2024, '2406.06484') + '. ' + tex(String.raw`\beta`) + ': write strength. Evidence from the paper §3.2 Fig. 1, limits from Limitations. Full derivation in the Linear Attention / SSM deck.') });

/* ---------- PART 8 정리 ---------- */
{
  const R = [['Method', 'Bottleneck', 'What changed', 'GPU', 'Key number', 'Same branch (selected)'],
    ['Online softmax (2018)', '3 softmax passes', 'max · sum updated in one pass', 'V100', 'about 1.3× vs safe', '—'],
    ['FlashAttention (2022)', 'S · P round trips', 'tiling + recompute, store (m, ℓ)', 'A100', 'HBM 40.3 → 4.4 GB', 'Memory-efficient Attention'],
    ['FlashAttention-2 (2023)', 'non-matmul · idle SMs', 'Q outer loop, split-Q, LSE', 'A100', '175 → 225 TFLOPs/s', '—'],
    ['Flash-Decoding (2023)', 'too few CTAs in decode', 'KV split + LSE merge', '—', 'decode up to 8×', 'FlashDecoding++ · Lean Attention'],
    ['FlashAttention-3 (2024)', 'serial load · softmax', 'TMA · WGMMA · ping-pong · FP8', 'H100', 'up to 740 TFLOPs/s', 'SageAttention'],
    ['FlashAttention-4 (2026)', 'exp · SMEM', 'exp polynomial · conditional rescale · TMEM · 2-CTA · CuTeDSL', 'B200 *', '1613 TFLOPs/s (71%)', 'BLASST · Fixed-Shift Softmax · VFA · MpFA · FLAMIA']];
  slides.push({ part: 'p8', sub: 'Summary ① IO · parallelism · hardware', title: 'Each FlashAttention generation moved the bottleneck:\n**HBM → idle SMs → serial execution → exp · SMEM**', short: 'Summary ①', cues: [],
    foot: foot('Key numbers are the paper measurements from each method’s last slide (FA2: GPT3-2.7B training, Flash-Decoding: CodeLlama-34B). Flash-Decoding does not state its GPU. * The FA4 main text says B200; App. A.1 says B100 180GB SXM6.'),
    body: table(120, 352, [300, 230, 400, 100, 250, 360], R, 76, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Method', 'What it changed', 'Core idea', 'Effect', 'Same branch (selected)'],
    ['FlexAttention (2024)', 'writing variants', 'score_mod · mask_mod · BlockMask', '1.00–1.22× vs FAv2', 'ThunderKittens · TileLang'],
    ['FlashInfer (2025)', 'KV layout · scheduling', 'BSR, CPU plan, persistent', 'ITL 13.89 → 8.63 ms', 'Hydragen · POD-Attention'],
    ['FlashMLA (2025)', 'decode reads', 'shared latent 576, head = row', '3000 GB/s · 580 TFLOPS', '—'],
    ['NSA kernel (2025)', 'Q tile grouping', 'gather by GQA group heads', '64k fwd 9.0× vs FA2', 'FSA · MoBA'],
    ['DSA kernel (2025)', 'tokens read', 'FP8 indexer + top-k 2,048', 'core 1.6% at 128K (calc.)', 'MiniMax Sparse Attention'],
    ['V4 CSA / HCA (2026)', 'number of KV entries', '4:1 · 128:1 compression, vLLM fused insert', 'KV 10% · FLOPs 27% of V3.2', '—'],
    ['FLA · DeltaNet (2023 · 24)', 'softmax removed', 'chunk matmul + state, WY', 'faster than FA2 from 1K', 'Mamba-2 SSD · cuDNN FROST · Flash-GDN2']];
  slides.push({ part: 'p8', sub: 'Summary ② generalization · variants · linear', title: 'Since 2024, kernels either generate variants\nor **cut bytes read to fit the model structure**', short: 'Summary ②', cues: [],
    foot: foot('The Effect column uses paper values from each method’s last slide (FlexAttention: causal forward, FlashMLA: H800). Only DSA is a calculated value ' + tex(String.raw`2048/131072 = 1.6\%`) + '.'),
    body: table(120, 352, [300, 200, 390, 340, 410], R, 70, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Method', 'HBM access (forward)', 'Stored intermediates', 'Unit of parallelism', 'Remaining bottleneck'],
    ['Standard', tex(String.raw`\Theta(Nd + N^2)`), 'S, P (' + tex(String.raw`N^2`) + ')', 'per kernel', 'HBM bandwidth'],
    ['FlashAttention', tex(String.raw`\Theta(N^2d^2/M)`), 'O, m, ℓ', 'batch × head', 'non-matmul, idle SMs'],
    ['FlashAttention-2', 'same', 'O, L', '× Q tile', 'Hopper async unused'],
    ['Flash-Decoding', 'same + per-split (o, L)', tex(String.raw`o_s,\ L_s`), '× KV split', 'merge kernel'],
    ['FA3 · FA4', 'same', 'O, L', 'warp specialization', 'exp, SMEM'],
    ['FlashMLA (decode)', '1,152 B per token', '—', 'head = row, KV split', 'near the ridge point']];
  slides.push({ part: 'p8', sub: 'Cost grid', title: 'FlashAttention already cut HBM access;\n**later generations changed parallelism and bottleneck**', short: 'Cost', cues: [],
    foot: foot('N: sequence length, d: head dim, M: SRAM size. The FlashMLA row assumes a 576-dim BF16 latent.'),
    body: table(120, 352, [330, 360, 300, 320, 330], R, 76, 19, (i, j) => (i === 2 && j === 1) || (i === 3 && j === 3) || (i === 4 && j === 3) || (i === 5 && j === 4), .2) });
}
{
  const R = [['Where', 'kernel', 'Evidence'],
    ['PyTorch FlexAttention', 'FA4 CuTeDSL backend (Hopper · Blackwell), 1.2–3.2× vs Triton', ref('PyTorch blog', 'https://pytorch.org/blog/flexattention-flashattention-4-fast-and-flexible/') + ' 2026-03'],
    ['vLLM DeepSeek-V4', 'FlashMLA · FlashInfer + fused compression · RoPE · cache insert kernel', ref('vLLM blog', 'https://vllm.ai/blog/2026-04-24-deepseek-v4') + ' 2026-04'],
    ['DeepSeek-V4.1 inference', 'FlashMLA sparse prefill · decode, FP8 · FP4 KV (SM100)', ref('FlashMLA README', 'https://github.com/deepseek-ai/FlashMLA') + ' 2026-09'],
    ['Ascend 950', 'FlashMLA fused norm · RoPE · attention kernel', ref('FlashMLA README', 'https://github.com/deepseek-ai/FlashMLA') + ' 2026-11'],
    ['DeepSeek-V3.2 inference', 'FlashMLA DSA sparse kernel, prefill 640 · decode 410 TFLOPS', ref('FlashMLA README', 'https://github.com/deepseek-ai/FlashMLA') + ' 2025-09'],
    ['DeepSeek MLA decode', 'first FlashMLA release: Hopper BF16, 3000 GB/s · 580 TFLOPS on H800', ref('FlashMLA README', 'https://github.com/deepseek-ai/FlashMLA/blob/414a2f3eedeb5ad3c4a6e89d8641e059519cacc9/README.md') + ' 2025-02'],
    ['Blackwell training · inference', 'FlashAttention-4, up to 1.3× vs cuDNN 9.13', 'FA4 paper 2026, arXiv:2603.05451'],
    ['linear attention family', ref('fla library', 'https://github.com/fla-org/flash-linear-attention') + ' (Triton kernels of FlashLinearAttention)', 'GLA paper 2023, arXiv:2312.06635']];
  slides.push({ part: 'p8', sub: 'Adoption in 2026', title: 'In 2026 FA4 went into PyTorch, and FlashMLA · FlashInfer\nwent into **vLLM’s V4 serving**', short: '2026 adoption', cues: [],
    body: table(120, 352, [360, 880, 400], R, 62, 19, (i, j) => j === 1 && (i === 1 || i === 2), .2) });
}
{
  const C = [['Rewritten each generation', 'FA3 is tied to WGMMA (Hopper), FA4 to TMEM · 2-CTA (Blackwell)', 'In the FA4 paper’s benchmark, FA3 does not run on B200'],
    ['Training impact of approximation', 'exp polynomial · conditional rescale · FP8', 'FA3 left large-scale training impact as future work, and FA4 reports only kernel-level accuracy'],
    ['Gap of the general path', 'FlexAttention reaches about 60% of FA3 throughput on Hopper (about 80% at first release)', 'The Blackwell FA4 path skips blocks only in 256 × 128 units']];
  slides.push({ part: 'p8', sub: 'Limits and the next lineage', title: 'Rewrites per generation, approximation’s training impact\nand **the general path’s performance gap** remain open', short: 'Limits',
    cues: [],
    foot: foot('The two values in the general-path card come not from the FlexAttention paper but from ' + ref('PyTorch blog "FlexAttention + FlashAttention-4: Fast and Flexible"', 'https://pytorch.org/blog/flexattention-flashattention-4-fast-and-flexible/') + ' (2026-03-05).'),
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 420, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 23, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:236px;border-top:1.5px solid var(--line)"></div>' + inner(34, 258, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, head: 'Next' }, inner(40, 76, 1600, 23, '<b class="g">Speculative decoding</b>, which drafts several tokens to attack the same decode bandwidth problem, has its own lineage deck', 'b5')) });
}
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [], body: el({ cls: 'end-t' }, 'End') });
window.DECK = { parts: PARTS, slides };
