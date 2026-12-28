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
const NAR = { p: '막힌 지점', i: '핵심 통찰', e: '근거', l: '남은 한계' };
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
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: 'IO' },
  { id: 'p3', tag: 'PART 3', name: '병렬화' },
  { id: 'p4', tag: 'PART 4', name: '하드웨어' },
  { id: 'p5', tag: 'PART 5', name: '범용화' },
  { id: 'p6', tag: 'PART 6', name: '변형' },
  { id: 'p7', tag: 'PART 7', name: 'linear' },
  { id: 'p8', tag: 'PART 8', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];

/* ---------- 이 deck의 부품 ---------- */
/* 굵기가 바이트를 뜻하는 화살표. 머리 크기는 굵기에 맞춰 키운다 */
const ARw = (x1, y1, x2, y2, c, w) => { const a = Math.atan2(y2 - y1, x2 - x1), hl = Math.max(16, w * 1.7), hw = Math.max(9, w * 1.2), bx = x2 - hl * Math.cos(a), by = y2 - hl * Math.sin(a), px = -Math.sin(a) * hw, py = Math.cos(a) * hw;
  return L(x1, y1, bx, by, 'stroke:' + c + ';stroke-width:' + w) + '<polygon points="' + x2 + ',' + y2 + ' ' + (bx + px).toFixed(1) + ',' + (by + py).toFixed(1) + ' ' + (bx - px).toFixed(1) + ',' + (by - py).toFixed(1) + '" style="fill:' + c + '"/>'; };
/* 메모리 계층 그림: 왼쪽이 느리고 큰 HBM, 오른쪽으로 갈수록 연산 유닛에 가깝다. H100 SXM 공식 값, TMEM은 FA4 논문 값.
 * o.keys 층 순서, o.hi 초록 층, o.lab 층 보조 글 덮어쓰기, o.ar 화살표 [{i: 왼쪽 층 번호, w: 굵기, t: 라벨, c: 색, back: 오른쪽→왼쪽, dy}] */
const LAY = { hbm: ['HBM', '80 GB · 3.35 TB/s'], smem: ['SMEM', '최대 228 KB / SM'], reg: ['register', '64K × 32 bit / SM'], tmem: ['TMEM', '256 KB / SM'], tc: ['tensor core', 'MMA'] };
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
  kv: [110, 150, 140, 44, 'K · V cache', [5, 6]], q: [270, 150, 120, 44, 'Q'], sp: [410, 150, 130, 44, 'S · P (표준)', [2], 1],
  merge: [1000, 150, 130, 44, 'split 합산', [3], 1], out: [1150, 150, 90, 44, 'O · LSE'],
  sel: [110, 320, 140, 48, 'gather · top-k', [6], 1], load: [270, 320, 120, 48, 'tile load', [2, 4]], qk: [410, 320, 130, 48, 'QK 행렬곱', [4, 6, 7]],
  mod: [560, 320, 130, 48, 'mask · score', [5], 1], sm: [710, 320, 140, 48, 'softmax · exp', [2, 4]], pv: [870, 320, 110, 48, 'PV 누적', [2, 7]],
  fin: [1000, 320, 130, 48, '나눗셈 · 쓰기', [3]], cta: [110, 396, 300, 40, 'CTA · warp 배정', [3, 4, 5], 0, '어느 tile을 어느 SM · warp가 맡나'], state: [860, 396, 130, 40, 'chunk 상태', [7], 1] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~7: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 IO', 'S · P 왕복 제거, online softmax'], [3, 'PART 3 병렬화', '나눗셈 위치, CTA 단위, split 합산'], [4, 'PART 4 하드웨어', 'TMA load, MMA · exp, warp 역할'],
    [5, 'PART 5 범용화', 'mask · score 함수, KV 구조 · 배정'], [6, 'PART 6 변형', '공유 latent, gather, KV 압축'], [7, 'PART 7 linear', 'chunk 행렬곱과 상태 전달']],
  2: [['Online softmax', ['sm'], 'max와 합을 한 순회에서 갱신'], ['FlashAttention', ['sp', 'load', 'pv'], 'tile을 SMEM에, S · P는 HBM에 안 씀']],
  3: [['FlashAttention-2', ['fin', 'cta'], '나눗셈은 끝에 한 번, Q tile마다 CTA'], ['Flash-Decoding', ['cta', 'merge'], 'KV를 조각내 CTA를 늘리고 LSE로 합침']],
  4: [['FlashAttention-3', ['load', 'qk', 'cta'], 'TMA load, warp 분리, GEMM–softmax 겹침'], ['FlashAttention-4', ['qk', 'sm', 'cta'], 'TMEM · 2-CTA MMA, exp 일부를 다항식']],
  5: [['FlexAttention', ['mod'], 'score_mod · mask_mod를 함수로 끼움'], ['FlashInfer', ['kv', 'cta'], 'KV를 BSR 하나로, CPU plan 배정']],
  6: [['FlashMLA', ['kv', 'qk'], 'latent 576 공유, head 128개 = Q 행'], ['NSA kernel', ['sel'], 'GQA 그룹 head로 블록을 함께 gather'], ['DSA kernel', ['sel'], 'FP8 indexer로 KV 2,048개 선택'], ['DeepSeek-V4', ['kv'], 'KV를 4:1 · 128:1로 압축']],
  7: [['FlashLinearAttention', ['qk', 'state'], 'chunk 안은 행렬곱, 사이는 상태 S'], ['DeltaNet', ['pv', 'state'], 'WY 표현으로 V 자리를 U − WS로']] };
/* 고정 선: K · V와 Q가 HBM에서 내려와 on-chip 칸을 차례로 지나고, 결과가 HBM으로 올라간다. 표준 구현의 S · P 왕복은 점선 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(-10, 104, 1255, 112, 'var(--line)', 'var(--soft)', 16) + T(45, 170, 'HBM', { z: 20, b: 800, c: 'mute' }) + T(45, 194, '크고 느림', { z: 14, b: 700, c: 'mute' })
    + B(-10, 250, 1255, 222, 'var(--line)', 'var(--soft)', 16) + T(45, 344, 'SM 하나', { z: 18, b: 800, c: 'mute' }) + T(45, 368, 'on-chip', { z: 14, b: 700, c: 'mute' })
    + ar(180, 194, 180, 319) + ar(330, 194, 330, 319) + [[250, 269], [390, 409], [540, 559], [690, 709], [850, 869], [980, 999]].map(([a, b]) => ar(a, 344, b, 344)).join('')
    + ar(1065, 320, 1065, 195) + ar(1130, 172, 1149, 172) + ar(925, 396, 925, 369) + dl(430, 320, 430, 194) + T(442, 238, 'S · P 왕복 (표준 구현)', { a: 'start', z: 14, b: 700, c: 'mute' }); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1270, ny: 300, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 kernel이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음. head 하나의 개념도이고 on-chip 칸은 K · V tile마다 반복.',
    '초록 테두리 = 이 PART의 kernel이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음. head 하나의 개념도이고 on-chip 칸은 K · V tile마다 반복.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Attention Kernel', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Attention<br>Kernel')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'online softmax에서 FlashAttention-4 · FlashMLA · FLA까지 · 갈래 5개') });

/* ---------- PART 1 개요 ---------- */
{
  const K1 = [['IO-aware tiling', 'online softmax → FlashAttention', 'N×N 점수를 SRAM 안에서 끝냄'], ['병렬화 단위', 'FA2 → Flash-Decoding', 'Q tile · KV 조각마다 CTA'], ['하드웨어 세대', 'FA3 (Hopper) → FA4 (Blackwell)', '병목이 softmax · exp · SMEM으로']];
  const K2 = [['범용화', 'FlexAttention · FlashInfer', 'mask · KV 구조를 받아 kernel 생성'], ['모델 변형', 'FlashMLA · NSA · DSA · V4', 'latent 공유 읽기 · gather · 압축'], ['linear', 'FlashLinearAttention · DeltaNet', 'chunk 내부 matmul + 상태 전달']];
  const cd = (k, x, y, w, h, gl, d) => cardS({ x, y, w, h, d, cls: gl ? 'gl' : '', head: k[0] }, inner(30, 90, w - 60, 24, k[1], 'b8') + inner(30, 140, w - 60, 21, k[2], gl ? 'b7 g' : 'b5 m'));
  slides.push({ part: 'p1', sub: '결론', title: 'attention kernel 계보는 연산량이 아니라\n**HBM 왕복을 줄여 온** 역사입니다', short: '결론', cues: [],
    body: inner(120, 348, 1680, 20, '2018~2026 · 같은 attention을 더 적은 왕복과 더 많은 병렬로', 'b8 m') + K1.map((k, i) => cd(k, 120 + i * 570, 390, 540, 200, false, .2 + i * .1)).join('')
      + inner(120, 652, 1680, 20, '2023~2026 · 손으로 짜지 않는 kernel과 모델 구조에 맞춘 kernel', 'b8 g') + K2.map((k, i) => cd(k, 120 + i * 570, 700, 540, 200, true, .5 + i * .1)).join('') });
}
/* 동기 ①: 메모리 계층과 표준 구현의 바이트 */
{
  const sc = 12, x0 = 300, row = (y, lab, sub, parts) => { let x = x0, s = ML(0, y + 26, lab, { a: 'start', z: 20, b: 800 }) + T(0, y + 52, sub, { a: 'start', z: 15, b: 600, c: 'mute' });
    parts.forEach((p) => { const w = p[0] * sc; s += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + (w - 3).toFixed(1) + '" height="50" rx="4" style="fill:' + p[1] + ';fill-opacity:' + (p[1] === SUB ? .8 : .55) + '"/>' + (p[2] ? T(x + w / 2, y + 32, p[2], { z: 16, b: 800, c: p[1] === SUB ? 'bg' : 'ink' }) : ''); x += w; });
    return s; };
  const s = row(0, ['① ', tex(String.raw`S = QK^\top`)], 'Q·K 읽고 S 쓰기', [[2.1, 'var(--mute)', ''], [33.55, SUB, 'S 쓰기 33.6']]) + T(x0 + 35.65 * sc + 14, 32, '35.7 MB', { a: 'start', z: 18, b: 800 })
    + row(72, ['② ', tex(String.raw`P = \mathrm{softmax}(S)`)], 'S 읽고 P 쓰기', [[33.55, SUB, 'S 읽기 33.6'], [33.55, SUB, 'P 쓰기 33.6']]) + T(x0 + 67.1 * sc + 14, 104, '67.1 MB', { a: 'start', z: 18, b: 800 })
    + row(144, ['③ ', tex(String.raw`O = PV`)], 'P·V 읽고 O 쓰기', [[33.55, SUB, 'P 읽기 33.6'], [2.1, 'var(--mute)', '']]) + T(x0 + 35.65 * sc + 14, 176, '35.7 MB', { a: 'start', z: 18, b: 800 })
    + B(x0, 222, 22, 18, SUB, SUB, 4) + dimsvg(x0 + 32, 239, ['N', 'N'], 21, 'start') + T(x0 + 72, 238, '행렬 (S, P)', { a: 'start', z: 16, b: 600 }) + B(x0 + 230, 222, 22, 18, 'var(--mute)', 'var(--mute)', 4) + T(x0 + 262, 238, 'Q · K · V · O', { a: 'start', z: 16, b: 600 });
  slides.push({ part: 'p1', sub: '왜 필요한가 ① 메모리 계층과 바이트', short: '동기: 바이트',
    title: '표준 구현은 N×N 점수 S·P를 HBM에 쓰고 다시 읽어\n**Q·K·V·O의 32배 바이트를** 옮깁니다',
    cues: [],
    foot: foot('예시 head 하나, N = 4096, d = 128, BF16(2 B). N×N 한 장 ' + tex(String.raw`4096^2 \cdot 2 = 33.6\text{ MB}`) + ', Q·K·V·O 한 장 ' + tex(String.raw`4096 \cdot 128 \cdot 2 = 1.05\text{ MB}`) + '. kernel ① · ③ ' + tex(String.raw`2 \cdot 1.05 + 33.6 = 35.7`) + ', ② ' + tex(String.raw`2 \cdot 33.6 = 67.1`) + ' MB, 합 138.4 MB. Q·K·V·O만: ' + tex(String.raw`4 \cdot 1.05 = 4.2`) + ' MB. 32 = ' + tex(String.raw`4N^2 / 4Nd = N/d`) + '. H100 SXM 값은 NVIDIA 제품 페이지 · Hopper tuning guide.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 220, d: .2, head: 'H100 SXM: 멀고 큰 HBM과 가깝고 작은 SMEM' }, sv(150, 92, 1400, 110, mem({ bw: 300, g: 210, ar: [{ i: 0, w: 14, t: 'S · P 왕복', c: SUB, tc: 'amber' }, { i: 1, w: 6, t: '' }] })))
      + cardS({ x: 120, y: 592, w: 1680, h: 348, d: .4, cls: 'gl', head: 'head 하나를 kernel 세 개로 계산하면 HBM을 얼마나 오가나?' }, sv(60, 88, 1540, 250, s)
        + inner(1300, 120, 340, 20, '합 <b class="am">138.4 MB</b>', 'b5') + inner(1300, 220, 340, 20, 'Q·K·V·O만 옮기면<br><b class="g">4.2 MB</b>', 'b5')) });
}
/* 동기 ②: roofline */
{
  const x0 = 110, y0 = 30, w = 900, h = 400, l2 = Math.log2, X = (v) => x0 + (l2(v) + 1) / 13 * w, Y = (v) => y0 + h - v / 1000 * h;
  let s = axes(x0, y0, w, h, [[0.5, '0.5'], [2, '2'], [8, '8'], [32, '32'], [128, '128'], [512, '512'], [2048, '2048']], [[0, '0'], [250, '250'], [500, '500'], [750, '750'], [1000, '1000']], X, Y, '산술 강도 (FLOP / B, 로그 눈금)', '도달 가능 TFLOPS');
  const pts = []; for (let k = 0; k <= 130; k++) { const v = Math.pow(2, -1 + k * .1); pts.push([X(v), Y(Math.min(989, 3.35 * v))]); }
  s += poly(pts, 'var(--ink)', 4) + L(X(295), Y(989), X(295), Y(0), 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5') + T(X(295) + 8, Y(0) - 12, '꺾임점 295', { a: 'start', z: 16, b: 700, c: 'mute' })
    + T(X(4096) - 4, Y(989) - 14, 'BF16 dense 989', { a: 'end', z: 16, b: 700, c: 'mute' }) + T(X(6), Y(3.35 * 40) - 10, '3.35 TB/s × 강도', { a: 'start', z: 16, b: 700, c: 'mute' });
  s += dot(X(1), Y(3.35), SUB, 9) + T(X(1) + 6, Y(3.35) - 22, '② softmax ≈ 1', { a: 'start', z: 18, b: 800, c: 'amber' })
    + dot(X(120.5), Y(404), SUB, 9) + T(X(120.5) - 14, Y(404) - 16, '① S 쓰는 kernel 120', { a: 'end', z: 18, b: 800, c: 'amber' })
    + dot(X(2048), Y(989), NEW, 9) + T(X(2048), Y(989) + 34, '한 kernel 2048', { a: 'middle', z: 18, b: 800, c: 'g' });
  slides.push({ part: 'p1', sub: '왜 필요한가 ② roofline', short: '동기: roofline',
    title: 'S를 HBM에 쓰는 kernel은 꺾임점 295 FLOP/B 아래라\n**연산 8.7 µs 대신 바이트 41 µs가** 시간을 정합니다',
    cues: [],
    foot: foot('H100 SXM: BF16 dense ' + tex(String.raw`1979/2 \approx 989`) + ' TFLOPS(제품 페이지 값은 sparsity 기준), 꺾임점 ' + tex(String.raw`989/3.35 = 295`) + '. ① ' + tex(String.raw`2N^2d / 35.7\text{ MB} = 120`) + ', ② 원소당 연산 몇 번 ÷ 4 B(근삿값), 한 kernel ' + tex(String.raw`4N^2d / 4Nd\cdot 2 = N/2 = 2048`) + '. 연산 ' + tex(String.raw`4N^2d = 8.59`) + ' GFLOP ÷ 989 TFLOPS = 8.7 µs. 바이트 시간 ' + tex(String.raw`138.4\text{ MB}/3.35\text{ TB/s} = 41.3\ \mu s`) + ', ' + tex(String.raw`4.2\text{ MB}/3.35\text{ TB/s} = 1.25\ \mu s`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1140, h: 588, d: .2, head: '각 kernel은 대역폭과 연산 중 어디에 막히나?' }, sv(30, 80, 1080, 500, s))
      + cardS({ x: 1285, y: 352, w: 515, h: 588, d: .4, cls: 'gl', head: '같은 head 하나의 시간' },
        sv(30, 96, 460, 330, hbar(150, 0, 220, 46, 41.3, 41.3, SUB, '표준 바이트', '41.3 µs') + hbar(150, 90, 220, 46, 8.7, 41.3, 'var(--ink)', '연산', '8.7 µs') + hbar(150, 180, 220, 46, 1.25, 41.3, NEW, 'Q·K·V·O만', '1.25 µs'))
        + inner(30, 400, 460, 20, 'N×N을 HBM에 내리지 않으면 <b class="g">연산이 시간을</b> 정합니다', 'b5')) });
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
  s += [['OS', 0, '2018', 'Online softmax', '2018 · max · 합을 한 번에', 'io'], ['FA', 0, '2022', 'FlashAttention', '2022 · tiling + 재계산', 'io'], ['F2', 0, '2023', 'FlashAttention-2', '2023 · Q 외부 루프 · seq 병렬', 'io'],
    ['F3', 0, '2024', 'FlashAttention-3', '2024 · TMA · WGMMA · FP8', 'io'], ['F4', 0, '2026', 'FlashAttention-4', '2026 · TMEM · 2-CTA · exp 근사', 'io'],
    ['FD', 1, '2023', 'Flash-Decoding', '2023 · KV split + LSE 합', 'kv'], ['FI', 1, '2025', 'FlashInfer', '2025 · BSR · plan · persistent', 'kv'], ['FM', 1, "2025'", 'FlashMLA', '2025 · latent 576 공유 decode', 'kv'],
    ['FX', 2, '2024', 'FlexAttention', '2024 · score_mod · block mask', 'gen'], ['FX4', 2, '2026', 'FlexAttention + FA4', '2026 · CuTeDSL backend', 'gen'],
    ['NS', 3, '2025', 'NSA kernel', '2025 · GQA 그룹 gather', 'sp'], ['DS', 3, "2025'", 'DSA kernel', '2025 · FP8 indexer + top-k', 'sp'], ['V4', 3, '2026', 'DeepSeek-V4 CSA/HCA', '2026 · 4:1 · 128:1 압축', 'sp'],
    ['GL', 4, '2023', 'FlashLinearAttention', '2023 · chunkwise kernel', 'lin'], ['DN', 4, '2024', 'DeltaNet 병렬화', '2024 · WY 표현', 'lin']].map((a) => node.apply(null, a)).join('');
  s += tag('tSM', 0, 'src', 'safe softmax (프레임워크 구현)', '원소당 메모리 접근 4번') + tag('tFA', 1, '2018', '통념 (FA 원문 §1)', 'FLOP을 줄이면 빨라진다')
    + tag('tGL', 4, '2022', '통념 (GLA 원문 §1)', '선형 복잡도면 FA보다 빠르다') + tag('tNS', 3, '2024', '통념 (NSA 원문 §2.1)', '계산을 sparse하게 하면 빨라진다');
  const EL = (x, y, t, a, c) => T(x, y, t, { a: a || 'start', z: 14, b: 700, c: c || 'mute' });
  const ax = (id) => N[id].x + 44, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, band = (a) => bot(a) + 19;
  const LW = 'stroke-width:2.2', dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4');
  const V = (a, b, c, lab, ly) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + (lab ? EL(ax(a) + 10, ly || band(a), lab) : '');
  const D = (a, b) => dl(ax(a), bot(a), ax(b), N[b].y - 9) + AR(ax(b), N[b].y - 10, ax(b), N[b].y - 1, 'var(--mute)', 2);
  const k = 'var(--ink)';
  const e = D('tSM', 'OS') + dl(X[1] + 40, bot('tFA'), X[1] + 40, cy('FA')) + dl(X[1] + 40, cy('FA'), X[0] + W + 12, cy('FA')) + AR(X[0] + W + 12, cy('FA'), X[0] + W + 1, cy('FA'), 'var(--mute)', 2)
    + V('OS', 'FA', k, '앞 layer와 fuse하면 왕복이 사라짐 (§7)') + V('FA', 'F2', k, 'A100 활용률 25~40% (FA2가 측정)') + V('F2', 'F3', k, 'H100 기능 미사용 (335 TFLOPs/s)')
    + V('F3', 'F4', k, 'WGMMA는 Hopper 전용', cy('FI') - 4) + EL(ax('F3') + 10, cy('FI') + 16, '외부: Blackwell은 MMA만 2배')
    + AR(X[0] + W, cy('F2'), X[1] - 1, cy('F2'), NEW, 2.2) + EL(X[1] + W / 2, N.FD.y - 9, 'decode는 query 1개라 CTA = batch × head', 'middle')
    + V('FD', 'FI', NEW, '가변 길이 batch 배분은 다루지 않음', cy('F3') + 5)
    + L(X[0] + W, cy('F3'), X[1] - 25, cy('F3'), 'stroke:' + NEW + ';' + LW) + L(X[1] - 25, cy('F3'), X[1] - 25, cy('FM'), 'stroke:' + NEW + ';' + LW) + AR(X[1] - 25, cy('FM'), X[1] - 1, cy('FM'), NEW, 2.2) + EL(X[1] - 35, cy('FM') + 5, '영감: FA 2 · 3', 'end')
    + L(X[0] + W, cy('FA') + 12, ax('FX'), cy('FA') + 12, 'stroke:' + BLUE + ';' + LW) + AR(ax('FX'), cy('FA') + 12, ax('FX'), N.FX.y - 1, BLUE, 2.2) + EL(ax('FX') + 10, cy('F2') + 5, '변형마다 새 CUDA kernel (FA §5)')
    + V('FX', 'FX4', BLUE, 'Triton 경로가 FA3의 약 60%', cy('NS') - 4) + EL(ax('FX') + 10, cy('NS') + 16, '(PyTorch 블로그)')
    + AR(X[0] + W, cy('F4'), X[2] - 1, cy('F4'), BLUE, 2.2) + EL(X[1] + W / 2, cy('F4') - 8, '채택: FA4가 backend', 'middle')
    + D('tNS', 'NS') + V('NS', 'DS', SUB, '채택: KV를 query들이 공유 (V3.2가 인용)') + V('DS', 'V4', SUB, 'indexer는 여전히 O(L²)')
    + D('tGL', 'GL') + V('GL', 'DN', 'var(--mute)', '부품: chunkwise 형식');
  const LG = [['io', 'IO-aware 본류'], ['kv', 'split-KV · decode'], ['gen', '범용화'], ['sp', 'sparse · 압축'], ['lin', 'linear chunkwise']];
  const lg = LG.map((g, i) => B(80 + i * 250, 552, 28, 24, ST[g[0]][0], ST[g[0]][1], 6) + T(118 + i * 250, 571, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + B(1330, 552, 28, 24, 'var(--mute)', 'none', 6, true) + T(1368, 571, '점선: 통념 · 외부 출처', { a: 'start', z: 17, b: 600 })
    + T(80, 606, '실선 라벨 = 앞 논문이 남긴 한계.  "채택 · 부품 · 영감" = 방법을 가져다 쓴 관계', { a: 'start', z: 16, b: 700, c: 'mute' })
    + T(80, 636, '같은 갈래의 선택 논문 · IO-aware 본류: Memory-efficient Attention · SageAttention · BLASST · Fixed-Shift Softmax · VFA · MpFA · FLAMIA', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(80, 660, 'split-KV: FlashDecoding++ · Hydragen · Lean Attention · POD-Attention   ·   범용화: ThunderKittens · TileLang', { a: 'start', z: 16, b: 500, c: 'mute' })
    + T(80, 684, 'sparse: MoBA · FSA · MiniMax Sparse Attention   ·   linear: Mamba-2 SSD · cuDNN FROST · Flash-GDN2', { a: 'start', z: 16, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 kernel이 남긴 한계(화살표 라벨)를 다음 kernel이 풀며\n**decode · 범용화 · sparse · linear 갈래가** 나왔습니다', short: '계보도',
    cues: [],
    body: svg(120, 318, 1680, 714, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const gt = grid({ nr: 3, nc: 4, cw: 74, ch: 50, rl: [tex(String.raw`Q_1`), tex(String.raw`Q_2`), tex(String.raw`Q_3`)], cl: [tex(String.raw`K_1V_1`), tex(String.raw`K_2V_2`), tex(String.raw`K_3V_3`), tex(String.raw`K_4V_4`)], f: (i, j) => ({ c: [NEW, SUB, BLUE][i], o: j < 2 ? .75 : .15, t: j === 1 ? [tex(String.raw`S_{12}`), tex(String.raw`S_{22}`), tex(String.raw`S_{32}`)][i] : '' }) });
  const gn = gantt({ lanes: ['TMA load', 'tensor core', 'softmax'], T: 8, u: 62, rh: 40, lw: 140, segs: [[0, 0, 1, tex(String.raw`K_1`)], [0, 1, 1, tex(String.raw`K_2`)], [0, 2, 1, tex(String.raw`K_3`)], [1, 1, 1, tex(String.raw`QK^\top`), NEW], [2, 2, 1.5, 'exp', SUB], [1, 3.5, 1, 'PV', NEW], [1, 4.5, 1, tex(String.raw`QK^\top`), NEW], [2, 5.5, 1.5, 'exp', SUB]] });
  slides.push({ part: 'p1', sub: '통일 표기', title: '모든 kernel을 메모리 계층 · tile 격자 · 타임라인\n세 그림에 놓고 **바뀐 칸만 칠합니다**', short: '통일 표기',
    cues: [],
    foot: foot(tex(String.raw`B_r, B_c`) + ': Q·K/V tile 행 수, M: SRAM 크기, CTA: thread block, warpgroup: warp 4개. 격자와 타임라인 값은 예시.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 220, d: .2, head: '메모리 계층: 화살표 굵기 = 옮기는 바이트' }, sv(150, 92, 1400, 110, mem({ bw: 300, g: 210, ar: [{ i: 0, w: 12, t: 'tile load (굵을수록 많이)', c: 'var(--mute)' }, { i: 1, w: 5, t: 'fragment' }] })))
      + cardS({ x: 120, y: 592, w: 760, h: 348, d: .35, head: 'tile 격자: 행 = Q tile, 열 = K/V tile, 색 = CTA' }, sv(150, 110, 560, 220, gt) + inner(500, 140, 230, 18, '진한 칸 = 계산한 tile<br>칸 글 = SRAM 안의 S', 'b5 m'))
      + cardS({ x: 905, y: 592, w: 895, h: 348, d: .45, cls: 'gl', head: '타임라인: 줄 = 유닛, 겹친 칸 = 동시에 실행' }, sv(40, 110, 820, 200, gn)) });
}
mapSlide(MAPCFG, 'p1', 0, '이 deck의 kernel은 HBM에서 tile을 읽어\n**on-chip에서 계산하고 쓰는 경로**를 바꿨습니다', '구조 지도');

/* ---------- PART 2 IO-aware tiling ---------- */
mapSlide(MAPCFG, 'p2', 2, 'IO 갈래는 softmax를 한 순회로 줄이고\n**S · P를 HBM에 쓰지 않게** 했습니다', 'IO 지도');
drv({ part: 'p2', sub: 'online softmax: 유도', short: 'online softmax 유도', steps: 2,
  title: 'safe softmax가 3번 훑어 대역폭에 묶이자 online softmax는\n**기준을 옮기는 항 하나로 max와 합을 한 번에** 갱신합니다',
  head: '3번 훑는 safe softmax에서 max와 합의 순회를 합치려면?',
  rows: [[tex(String.raw`m = \max_j x_j,\quad d = \sum_j e^{x_j - m},\quad a_i = \frac{e^{x_i - m}}{d}\qquad(\text{x를 3번 읽음})`), 0, 104],
    [tex(String.raw`d'_i = \sum_{j \le i} e^{x_j - \class{g}{m_i}},\qquad d'_N = d\qquad(m_i = \max_{j\le i} x_j)`), 1, 110],
    [tex(String.raw`d'_i = d'_{i-1}\,\underbrace{\class{g}{e^{m_{i-1} - m_i}}}_{\text{기준 이동}} + e^{x_i - m_i}\ \Rightarrow\ \text{max · 합을 1번에}`), 2, 140]],
  z: 26, top: 92, mini: [['safe softmax', 'max를 다 본 뒤에야 합을 셀 수 있음'], ['online softmax', '(m, d′) 두 값만 들고 한 번 훑음', 1]], cues: [],
  nar: [['p', '주요 프레임워크의 safe softmax는 입력을 세 번 훑어(max, 합, 출력) 원소당 메모리 접근이 4번. softmax는 원소당 연산이 적어 <b class="am">메모리 대역폭</b>에 묶임'],
    ['i', 'max와 정규화 합을 한 순회에서 함께 갱신하고 기준이 바뀔 때만 이전 합에 보정 배수를 곱하면 접근이 4번에서 <b class="g">3번</b>으로 줄고, 대역폭에 묶인 연산이라 그만큼 빨라짐']],
  foot: foot(paper('Online normalizer calculation for softmax', 2018, '1805.02867') + '. 대상은 vocabulary projection 뒤의 softmax.') });
{
  /* 원리 장: 같은 x = (1, 3, 2, 5)를 safe softmax와 online softmax가 몇 번 읽나 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const pass = (y, n, k, f) => T(24, y + 28, n, { a: 'start', z: 20, b: 800, c: k === 'a' ? 'g' : 'amber' }) + [1, 3, 2, 5].map((v, i) => kc(64 + i * 52, y, 46, 40, k, k === 'x' ? '' : String(v))).join('')
    + (f ? AR(276, y + 20, 316, y + 20, 'var(--mute)', 2) + ML(330, y + 28, [f], { a: 'start', z: 19, b: 700 }) : '');
  const B1 = lt(30, '입력 x를 왼쪽부터 읽는 순회 하나 = 한 줄') + pass(50, '①', 'v', tex(String.raw`m = \max_j x_j`)) + pass(110, '②', 'v', tex(String.raw`d = \textstyle\sum_j e^{x_j - m}`))
    + pass(170, '③', 'v', tex(String.raw`a_i = e^{x_i - m} / d`)) + lt(270, 'x를 3번 읽고 a를 1번 씀') + lt(330, '원소당 메모리 접근 4번', 'amber', 21);
  const A1 = lt(30, '입력 x를 왼쪽부터 읽는 순회 하나 = 한 줄') + pass(50, '①', 'a', tex(String.raw`m_i,\ d'_i = d'_{i-1}\,e^{m_{i-1} - m_i} + e^{x_i - m_i}`)) + pass(110, '②', 'v', tex(String.raw`a_i = e^{x_i - m_N} / d'_N`))
    + pass(170, '', 'x') + T(276, 198, '순회 하나가 사라짐', { a: 'start', z: 17, b: 700, c: 'mute' }) + lt(270, 'x를 2번 읽고 a를 1번 씀') + lt(330, '원소당 메모리 접근 3번', 'g', 21);
  principle({ part: 'p2', sub: 'online softmax: 순회 수', short: 'online softmax 원리',
    title: 'max와 합을 한 순회에서 갱신하자\n**원소당 접근이 4번에서 3번으로, V100에서 약 1.3배** 빨라졌습니다', metric: 'safe softmax 대비 속도',
    B: { h: 'safe softmax: x를 3번 훑음', fig: B1, v: 1, t: '1.0 (기준)' }, A: { h: 'online softmax: max · 합을 한 번에', fig: A1, v: 1.3, t: '약 1.3배' },
    keep: '같은 Tesla V100 PCIe · fp32 · batch 4,000 vector에서 결과는 같은 softmax이고, 순회 방식만 바꿨습니다',
    foot: foot('<span style="word-break:keep-all">' + paper('Online normalizer calculation for softmax', 2018, '1805.02867') + '. 칸 값은 다음 장의 예시 x = (1, 3, 2, 5). 접근 수 = x 읽기 횟수 + a 쓰기 1번(유도 장의 원문 값). 막대는 다음 장의 원문 §6 Fig.\u00a01(V = 4,000부터 약 1.3배)이고 0에서 시작.</span>') });
}
{
  const X = [1, 3, 2, 5], M = [1, 3, 3, 5], F = ['—', '0.135', '1', '0.135'], D = ['1', '1.135', '1.503', '1.203'];
  const cw = 200, x0 = 260; let s = T(x0 - 30, 44, 'i', { a: 'end', z: 18, b: 700, c: 'mute' });
  [[X, ['입력 ', tex(String.raw`x_i`)]], [M, ['max\u00a0\u00a0', tex(String.raw`m_i`)]], [F, ['보정 ', tex(String.raw`e^{m_{i-1}-m_i}`)]], [D, ['합 ', tex(String.raw`d'_i`)]]].forEach((r, k) => { s += ML(x0 - 30, 112 + k * 74, r[1], { a: 'end', z: 19, b: 800, c: k === 2 ? 'g' : 'ink' }); });
  const col = (i) => { let c = T(x0 + i * cw + cw / 2, 44, String(i + 1), { z: 20, b: 800, c: 'mute' });
    [X, M, F, D].forEach((r, k) => { const hi = (k === 2 && r[i] !== '—' && r[i] !== '1') || (k === 1 && i > 0 && M[i] !== M[i - 1]);
      c += '<rect x="' + (x0 + i * cw + 8) + '" y="' + (78 + k * 74) + '" width="' + (cw - 16) + '" height="56" rx="6" style="fill:' + (hi ? 'var(--gs)' : 'var(--soft)') + ';stroke:' + (hi ? NEW : 'var(--soft2)') + ';stroke-width:2"/>'
        + T(x0 + i * cw + cw / 2, 114 + k * 74, String(r[i]), { z: 22, b: 800, c: hi ? 'g' : 'ink' }); });
    return c; };
  s += col(0) + Gs(1, col(1)) + Gs(2, col(2)) + Gs(3, col(3) + ML(x0 + 2 * cw, 420, ['확인: ', tex(String.raw`e^{-4} + e^{-2} + e^{-3} + e^{0} = 1.203`)], { z: 19, b: 800, c: 'g' }));
  evid({ part: 'p2', sub: 'online softmax: 예시와 근거', short: 'online softmax 근거', steps: 3,
    title: 'x = (1, 3, 2, 5)를 한 번 훑으며 max가 바뀔 때만 보정 배수를 곱해\n**V100에서 safe softmax보다 약 1.3배** 빠릅니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '왼쪽부터 원소를 하나씩 읽을 때 (m, d′)는 어떻게 바뀌나?' }, svk(60, 80, 1100, 470, 1, '<g transform="translate(-60,0)">' + s + '</g>')),
    nar: [['e', '통제 비교: Tesla V100 PCIe 16GB, fp32, batch 4,000 vector에서 같은 GPU의 safe softmax 대비 V = 4,000부터 약 <b class="g">1.3배</b>(접근 수 감소 4/3과 일치). batch 10에서는 약 1.15배'],
      ['l', '§7: online softmax도 여전히 메모리 대역폭에 묶임. 앞 layer와 fuse하면 메모리 왕복을 없앨 수 있지만 더 어렵다고 남김']],
    foot: foot('예시 값. 보정 배수 ' + tex(String.raw`e^{m_{i-1}-m_i}`) + ': i = 2에서 ' + tex(String.raw`e^{1-3} = 0.135`) + ', i = 4에서 ' + tex(String.raw`e^{3-5}`) + '. ' + tex(String.raw`d'_2 = 1 \cdot 0.135 + 1 = 1.135`) + ', ' + tex(String.raw`d'_3 = 1.135 + e^{2-3} = 1.503`) + ', ' + tex(String.raw`d'_4 = 1.503 \cdot 0.135 + 1 = 1.203`) + '. 근거는 원문 §5 · §6 Fig. 1.') });
}
/* FlashAttention은 원문 §1이 통념을 명시하고 Fig. 2 왼쪽이 통제 비교를 내므로 첫 장을 통념 장으로 둔다 */
{
  const s = T(0, 22, '재계산으로 FLOP은 늘었는데', { a: 'start', z: 18, b: 800, c: 'mute' }) + hbar(220, 40, 640, 48, 66.6, 80, 'var(--mute)', '표준 FLOP', '66.6 G') + hbar(220, 100, 640, 48, 75.2, 80, SUB, 'FA FLOP', '75.2 G')
    + T(0, 202, '시간은 줄었다', { a: 'start', z: 18, b: 800, c: 'mute' }) + hbar(220, 220, 640, 48, 41.7, 41.7, 'var(--mute)', '표준 시간', '41.7 ms') + hbar(220, 280, 640, 48, 7.3, 41.7, NEW, 'FA 시간', '7.3 ms');
  slides.push({ part: 'p2', sub: 'FlashAttention: 통념과 반례', short: 'FA 통념',
    title: '통념: attention을 빠르게 하려면 FLOP을 줄여야 한다\n→ FlashAttention: **FLOP이 13% 늘어도 5.7배** 빠릅니다', cues: [],
    foot: foot(paper('FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness', 2022, '2205.14135') + '. Fig. 2 왼쪽: GPT-2 medium(N = 1024, d = 64, head 16, batch 64), A100, forward + backward. 13% = 75.2 / 66.6 − 1, 5.7 = 41.7 / 7.3. 막대는 0에서 시작.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 attention을 표준 구현과 FlashAttention으로 계산하면' }, sv(60, 90, 1060, 340, s)
        + hr(450) + inner(40, 474, 1100, 18, '통념(원문 §1): 근사 attention 연구는 FLOP 감소에 집중했고(FLOP은 실제 시간과 상관이 없을 수 있음) 메모리 접근 비용을 무시했다', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', '통념: attention을 빠르게 하려면 FLOP을 줄여야 함. 근사 attention 연구는 품질을 내주고 FLOP을 줄였지만 실제 시간은 빨라지지 않아 널리 쓰이지 못함. online softmax(§7)도 앞 layer와 fuse하면 왕복이 사라진다고 남김'],
        ['i', 'GPU는 연산이 메모리보다 빨라졌으므로 attention은 HBM과 SRAM 사이 읽기 · 쓰기를 세는 <b class="g">IO-aware</b> 알고리즘이어야 함. tiling으로 N×N을 SRAM 안에서 끝내면 재계산으로 FLOP이 늘어도 빨라짐']]) });
}
drv({ part: 'p2', sub: 'FlashAttention: 유도', short: 'FA 유도', steps: 2,
  title: 'FlashAttention은 출력 o에도 online softmax의 기준 이동을 적용해\n**softmax와 PV를 한 루프 안에서** 끝냅니다',
  head: 'softmax 가중치를 다 구하기 전에 출력 o를 쌓아 가려면?',
  rows: [[tex(String.raw`o_N = \sum_{j} \frac{e^{x_j - m_N}}{d'_N}\, V_j\qquad(m_N, d'_N\text{을 알아야 함} \Rightarrow 2\text{번 순회})`), 0, 104],
    [tex(String.raw`o'_i = o'_{i-1}\,\frac{d'_{i-1}\,\class{g}{e^{m_{i-1}-m_i}}}{d'_i} + \frac{e^{x_i - m_i}}{d'_i}\, V_i,\qquad o'_N = o_N`), 1, 120],
    [tex(String.raw`O_i \leftarrow \class{dl_B-r_B-r}{\mathrm{diag}(\ell_i^{new})^{-1}}\big(\class{dl_B-r_B-r}{\mathrm{diag}(\ell_i)}\,e^{m_i - m_i^{new}} \class{dl_B-r_d}{O_i} + \class{dl_B-r_B-c}{e^{\class{g}{S_{ij}} - m_i^{new}}} \class{dl_B-c_d}{V_j}\big),\quad \underbrace{S_{ij} = \class{dl_B-r_d}{Q_i} \class{dl_d_B-c}{K_j^\top}}_{\text{SRAM 안에서만}}`), 2, 140]],
  z: 25, top: 92, lw: 1120, fig: at(1260, 110, cardS({ x: 0, y: 0, w: 380, h: 200, d: .3, head: 'HBM에 쓰는 것' }, inner(24, 80, 330, 20, 'O와 행 통계 (m, ℓ)뿐', 'b5'))
    + cardS({ x: 0, y: 226, w: 380, h: 200, d: .4, cls: 'gl', head: 'backward' }, inner(24, 80, 330, 20, 'P를 저장하지 않고 (m, ℓ)로 다시 계산', 'b5'))), cues: [],
  foot: foot(paper('FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness', 2022, '2205.14135') + '. ' + tex(String.raw`\ell`) + ': 행별 합 d′.') });
{
  const cur = (b) => grid({ nr: 4, nc: 4, cw: 96, ch: 70, rl: [tex(String.raw`Q_1`), tex(String.raw`Q_2`), tex(String.raw`Q_3`), tex(String.raw`Q_4`)], cl: [tex(String.raw`K_1V_1`), tex(String.raw`K_2V_2`), tex(String.raw`K_3V_3`), tex(String.raw`K_4V_4`)],
    f: (i, j) => j < b ? { c: 'none' } : j === b ? { c: NEW, o: .7, t: tex(String.raw`S_{ij}`), tc: 'bg' } : {} });
  const cs = 100, col = (j, f) => [0, 1, 2, 3].map((i) => f(j * cs, i * 74)).join('');
  const done = (j) => col(j, (x, y) => '<rect x="' + x + '" y="' + y + '" width="96" height="70" rx="4" style="fill:var(--bg)"/><rect x="' + x + '" y="' + y + '" width="96" height="70" rx="4" style="fill:var(--soft2)"/>');
  const g4 = cur(0) + [1, 2, 3].map((b) => Gs(b, done(b - 1) + col(b, (x, y) => '<rect x="' + x + '" y="' + y + '" width="96" height="70" rx="4" style="fill:' + NEW + ';fill-opacity:.7;stroke:var(--soft2);stroke-width:1"/>' + ML(x + 48, y + 41, [tex(String.raw`S_{ij}`)], { z: 15, b: 700, c: 'bg' })))).join('');
  const sm = [[tex(String.raw`K_j,\ V_j`), '128 × 64 × 2 B × 2 = 32 KB'], [tex(String.raw`Q_i,\ O_i`), '128 × 64 × 2 B × 2 = 32 KB'], [tex(String.raw`S_{ij}`), '128 × 128 × 4 B = 64 KB'], [tex(String.raw`m_i,\ \ell_i`), '128 × 4 B × 2 = 1 KB']];
  const tb = sm.map((r, k) => B(0, k * 66, 520, 56, k === 2 ? NEW : 'var(--soft2)', k === 2 ? 'var(--gs)' : 'var(--card)', 8) + ML(20, k * 66 + 36, [r[0]], { a: 'start', z: 19, b: 800, c: k === 2 ? 'g' : 'ink' }) + T(500, k * 66 + 36, r[1], { a: 'end', z: 17, b: 600, c: 'mute' })).join('')
    + T(0, 296, '합 129 KB ≤ 228 KB / SM', { a: 'start', z: 20, b: 800, c: 'g' });
  slides.push({ part: 'p2', sub: 'FlashAttention: tile 순회', short: 'FA tile 순회', steps: 3,
    title: 'K/V tile 하나를 SMEM에 올려 모든 Q tile과 계산하고\n**S tile은 HBM에 내리지 않습니다**', cues: [],
    foot: foot('예시 N = 512, d = 64, ' + tex(String.raw`B_r = B_c = 128`) + ', Q·K·V BF16, S·통계 FP32. FlashAttention Algorithm 1의 루프 순서(바깥 j = K/V tile, 안쪽 i = Q tile).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: '바깥 루프가 K/V tile을 하나씩 옮길 때 SMEM에는 무엇이 있나?' }, sv(170, 116, 420, 320, g4)
      + inner(120, 470, 520, 18, '초록 열 = 지금 SMEM의 K/V tile, 회색 = 끝난 열', 'b5 m') + sv(760, 96, 560, 120, mem({ keys: ['hbm', 'smem'], bw: 220, g: 120, bh: 80, ar: [{ i: 0, w: 8, t: 'tile 4장 load', c: NEW, tc: 'g' }] }))
      + sv(760, 236, 560, 310, tb)) });
}
{
  /* 원리 장: 같은 head 하나를 kernel 3개(표준)와 kernel 1개(FlashAttention)로 계산할 때 HBM을 오가는 것 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), lab = { hbm: ['HBM', '크고 느림'], smem: ['SMEM', '작고 빠름'] };
  const B1 = '<g transform="translate(24,20)">' + mem({ keys: ['hbm', 'smem'], bw: 250, g: 170, bh: 84, lab, ar: [{ i: 0, w: 14, t: 'S · P 왕복', c: SUB, tc: 'amber' }] }) + '</g>'
    + lt(160, 'kernel 3개가 N × N 행렬 S · P를 HBM에 쓰고 다시 읽음') + ['① S 계산', '② softmax', '③ O = PV'].map((t, i) => kc(24 + i * 256, 180, 240, 44, 'v', t)).join('')
    + ['S 쓰기', 'S 읽기 · P 쓰기', 'P 읽기'].map((t, i) => T(144 + i * 256, 252, t, { z: 16, b: 700, c: 'amber' })).join('')
    + lt(330, 'forward HBM 접근') + ML(240, 330, [tex(String.raw`\Theta(Nd + N^2)`)], { a: 'start', z: 21, b: 800, c: 'amber' });
  const A1 = '<g transform="translate(24,20)">' + mem({ keys: ['hbm', 'smem'], bw: 250, g: 170, bh: 84, lab, hi: ['smem'], ar: [{ i: 0, w: 5, t: 'Q · K · V tile', c: NEW, tc: 'g' }] }) + '</g>'
    + lt(160, 'kernel 1개가 tile마다 S → P → O를 on-chip에서 끝냄') + kc(24, 180, 752, 44, 'a', 'S tile → softmax → O 누적 (SMEM · register)')
    + T(400, 252, 'HBM에는 O와 행 통계 (m, ℓ)만 씀', { z: 16, b: 700, c: 'g' })
    + lt(330, 'forward HBM 접근') + ML(240, 330, [tex(String.raw`\Theta(N^2 d^2 / M)`)], { a: 'start', z: 21, b: 800, c: 'g' });
  principle({ part: 'p2', sub: 'FlashAttention: HBM 왕복', short: 'FA 원리',
    title: 'S · P를 HBM에 쓰지 않고 tile 안에서 끝내자\n**HBM 읽기 · 쓰기가 40.3에서 4.4 GB로** 줄었습니다', metric: 'HBM 읽기 · 쓰기 (GB)',
    B: { h: '표준 구현: kernel 3개, S · P를 HBM에', fig: B1, v: 40.3, t: '40.3 GB' }, A: { h: 'FlashAttention: kernel 1개, tile 안에서', fig: A1, v: 4.4, t: '4.4 GB' },
    keep: '같은 GPT-2 medium(N 1024, d 64, head 16, batch 64) · A100 · forward + backward이고, 출력은 같은 정확한 attention입니다',
    foot: foot('<span style="word-break:keep-all">' + paper('FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness', 2022, '2205.14135') + ' Fig. 2 왼쪽 · Theorem 2. 그림은 개념도이고 화살표 굵기는 바이트에 비례하지 않음. 같은 비교에서 GFLOP 66.6 → 75.2, 시간 41.7 → 7.3 ms. 막대는 근거 장과 같은 값이고 0에서 시작.</span>') });
}
{
  const s = hbar(220, 0, 560, 50, 40.3, 40.3, SUB, '표준 HBM R/W', '40.3 GB') + hbar(220, 66, 560, 50, 4.4, 40.3, NEW, 'FA HBM R/W', '4.4 GB');
  evid({ part: 'p2', sub: 'FlashAttention: 바이트와 근거', short: 'FA 근거',
    title: 'N×N을 SRAM 안에 가두자 HBM 바이트가 **1/9로 줄어**\n늘어난 FLOP 대신 바이트가 시간을 정했습니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 attention의 HBM 읽기 · 쓰기와 접근 복잡도' }, sv(40, 100, 1100, 130, s)
        + hr(260) + inner(40, 284, 520, 20, '표준 구현', 'b8') + at(40, 324, tx(tex(String.raw`\Theta(Nd + N^2)`), 28))
        + inner(600, 284, 540, 20, 'FlashAttention (SRAM 크기 M)', 'b8 g') + at(600, 324, tx(tex(String.raw`\Theta\!\left(\frac{N^2 d^2}{M}\right)`), 28))
        + inner(40, 450, 1100, 20, 'M이 Nd 수준이면 입출력 하한 Θ(Nd)와 같아집니다 (forward HBM 접근)', 'b5 m')),
    nar: [['e', '통제 비교(Fig. 2 왼쪽): GPT-2 medium(N 1024, d 64, head 16, batch 64), A100, forward + backward에서 표준 대비 GFLOP 66.6 → 75.2, HBM R/W 40.3 → <b class="g">4.4 GB</b>, 시간 41.7 → 7.3 ms. end-to-end: GPT-2 small, 8×A100에서 HuggingFace 대비 3.5배, perplexity 같음'],
      ['l', '§5: 변형마다 CUDA kernel을 새로 써야 하고 GPU 아키텍처 사이에 이식되지 않을 수 있음. 활용률은 A100 이론 최대의 25~40%에 머묾(FA2 원문이 측정)']],
    foot: foot(paper('FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness', 2022, '2205.14135') + ' Fig. 2 · Theorem 2 · Table 2. 1/9 ≈ 4.4 / 40.3. 막대는 0에서 시작.') });
}

/* ---------- PART 3 병렬화 ---------- */
mapSlide(MAPCFG, 'p3', 3, '병렬화 갈래는 **나눗셈 위치와 CTA 단위**를 바꾸고\ndecode에는 KV 조각의 split 합산을 더했습니다', '병렬화 지도');
/* SM 132개 격자: n개를 칠한다 */
const smGrid = (n, c) => { let s = ''; for (let k = 0; k < 132; k++) { const x = (k % 12) * 30, y = Math.floor(k / 12) * 30;
  s += '<rect x="' + x + '" y="' + y + '" width="26" height="26" rx="4" style="fill:' + (k < n ? c : 'var(--soft)') + ';fill-opacity:' + (k < n ? .8 : 1) + ';stroke:var(--soft2);stroke-width:1"/>'; } return s; };
drv({ part: 'p3', sub: 'FlashAttention-2: 유도', short: 'FA2 유도', steps: 2,
  title: 'FA가 A100 최대의 25~40%에 머물자 FA2는 나눗셈을\n**끝에서 한 번만** 하고 행 통계를 LSE 하나로 합칩니다',
  head: 'tensor core 밖에서 도는 나눗셈 · rescale을 줄이려면?',
  rows: [[tex(String.raw`O^{(j)} = \class{dl_B-r_B-r}{\mathrm{diag}(\ell^{(j)})^{-1}}\big(\class{dl_B-r_B-r}{\mathrm{diag}(\ell^{(j-1)})}\,e^{m^{(j-1)}-m^{(j)}} \class{dl_B-r_d}{O^{(j-1)}} + \class{dl_B-r_B-c}{e^{S^{(j)} - m^{(j)}}} \class{dl_B-c_d}{V_j}\big)\quad(\text{FA1, 블록마다 나눔})`), 0, 128],
    [tex(String.raw`\class{g}{\tilde O^{(j)}} = \class{dl_B-r_B-r}{\mathrm{diag}\big(e^{m^{(j-1)}-m^{(j)}}\big)}\,\class{dl_B-r_d}{\tilde O^{(j-1)}} + \class{dl_B-r_B-c}{e^{S^{(j)} - m^{(j)}}} \class{dl_B-c_d}{V_j}\qquad(\text{나누지 않은 누적})`), 1, 128],
    [tex(String.raw`O = \class{dl_B-r_B-r}{\mathrm{diag}(\ell^{(T_c)})^{-1}}\,\class{dl_B-r_d}{\tilde O^{(T_c)}},\qquad \underbrace{\class{g}{L = m^{(T_c)} + \log \ell^{(T_c)}}}_{\text{backward용 통계 하나}}`), 2, 150]],
  z: 24, top: 92, mini: [['나눗셈', '블록마다 → 행마다 마지막 한 번'], ['저장 통계', '(m, ℓ) 둘 → L 하나', 1]], cues: [],
  nar: [['p', 'FA2 원문 측정: FlashAttention은 A100 이론 최대 FLOPs/s의 <b class="am">25~40%</b>(최적화 GEMM은 80~90%). batch × head로만 병렬화해 thread block이 약 80개 미만이면 SM 108개를 못 채우고, warp 사이 split-K는 SMEM 쓰기 · 동기화를 부름'],
    ['i', 'A100은 matmul 312, non-matmul FP32 19.5 TFLOPs/s라 non-matmul FLOP 하나가 <b class="g">16배</b> 비쌈. 그래서 non-matmul 연산을 줄이고, 병렬 단위를 sequence 축까지 넓힘']],
  foot: foot(paper('FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning', 2023, '2307.08691') + '. ' + tex(String.raw`T_c`) + ': K/V tile 수. 16 = 312 / 19.5(원문 §3.1의 A100 사양).') });
{
  /* 원리 장: 같은 예시 head 16개를 FA1과 FA2가 CTA · warp로 나누는 방식 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), rt = (y, t, c, z) => T(240, y, t, { a: 'start', z: z || 19, b: 800, c: c || 'ink' });
  const warps = (k) => [0, 1, 2, 3].map((w) => kc(24 + w * 124, 250, 112, 40, k, 'warp ' + (w + 1))).join('');
  const B1 = lt(30, '예시 batch 1, head 16, N = 16384 · SM 132개') + '<g transform="translate(24,50) scale(.5)">' + smGrid(16, 'var(--ink)') + '</g>'
    + rt(90, 'CTA = batch × head') + rt(126, '= 16개', 'amber', 22) + rt(170, '16 / 132 SM이 일함', 'mute', 18) + warps('v') + lt(330, 'split-K: warp마다 K · V의 1/4 → SMEM에서 합산', 'amber', 19);
  const A1 = lt(30, '예시 batch 1, head 16, N = 16384 · SM 132개') + '<g transform="translate(24,50) scale(.5)">' + smGrid(132, NEW) + '</g>'
    + rt(90, 'CTA = batch × head × Q tile') + rt(126, '= 2,048개 (약 15.5 wave)', 'g', 22) + rt(170, '132 / 132 SM이 일함', 'mute', 18) + warps('a') + lt(330, 'split-Q: warp마다 Q 행의 1/4, warp 사이 합산 없음', 'g', 19);
  principle({ part: 'p3', sub: 'FlashAttention-2: CTA와 warp 분할', short: 'FA2 원리',
    title: 'CTA를 Q tile마다 주고 warp가 Q 행을 나누자\n**GPU당 학습 처리량이 175에서 225 TFLOPs/s로** 올랐습니다', metric: 'GPU당 학습 TFLOPs/s',
    B: { h: 'FA1: batch × head마다 CTA, split-K', fig: B1, v: 175, t: '175' }, A: { h: 'FA2: Q tile마다 CTA, split-Q', fig: A1, v: 225, t: '225' },
    keep: '같은 GPT3-2.7B · 8k context · 8×A100 80GB 학습이고, attention kernel만 FA1에서 FA2로 바꿨습니다',
    foot: foot('<span style="word-break:keep-all">' + paper('FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning', 2023, '2307.08691') + ' §4.2 Table 1. 그림은 근거 장과 같은 H100 SXM 예시(' + tex(String.raw`B_r = 128`) + ')이고 막대는 A100 측정이라 GPU가 다름. 각 변경을 따로 뗀 ablation이 없어 막대는 나눗셈 위치(앞 장)까지 포함한 FA2 전체의 효과. FA 없음은 80. 막대는 0에서 시작.</span>') });
}
{
  const wr = (y, lab, k) => { let s = T(0, y + 30, lab, { a: 'start', z: 19, b: 800, c: k ? 'g' : 'amber' });
    for (let w = 0; w < 4; w++) { const x = 170 + w * 125;
      s += B(x, y, 112, 46, k ? NEW : SUB, k ? 'var(--gs)' : 'var(--soft)', 6) + T(x + 56, y + 30, 'warp ' + (w + 1), { z: 16, b: 800 }); }
    return s; };
  const sk = wr(0, 'FA1 split-K', 0) + ML(420, 216, ['각 warp가 ', tex(String.raw`K_j, V_j`), '의 1/4 → 부분 O'], { z: 17, b: 700 })
    + [0, 1, 2, 3].map((w) => AR(226 + w * 125, 50, 420, 140, SUB, 2.5)).join('') + B(320, 142, 200, 44, SUB, 'var(--soft)', 6) + T(420, 170, 'SMEM에 쓰고 합산', { z: 16, b: 800, c: 'amber' });
  const sq = wr(270, 'FA2 split-Q', 1) + ML(420, 350, ['각 warp가 ', tex(String.raw`Q_i`), '의 1/4 행 → 자기 O 행'], { z: 17, b: 700 }) + T(420, 386, 'K/V는 함께 읽고 warp 사이 합산 없음', { z: 17, b: 700, c: 'g' });
  evid({ part: 'p3', sub: 'FlashAttention-2: CTA와 warp', short: 'FA2 근거',
    title: 'Q tile마다 CTA를 주고 warp를 Q 행으로 나눠\n**GPT3-2.7B 학습이 GPU당 175에서 225 TFLOPs/s로** 올랐습니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'CTA 수(왼쪽)와 CTA 안 warp 분할(오른쪽)' }, svk(40, 100, 360, 330, .5, smGrid(16, 'var(--ink)')) + svk(40, 320, 360, 330, .5, smGrid(132, NEW))
        + inner(236, 150, 200, 19, 'FA1: batch × head<br><b>16 / 132 SM</b>', 'b5') + inner(236, 370, 200, 19, 'FA2: × Q tile 128개<br><b class="g">132 / 132 SM</b>', 'b5')
        + svk(440, 100, 720, 400, 1, sk + sq)),
    nar: [['e', '각 변경을 따로 뗀 ablation은 없음. 통제 비교(end-to-end): 같은 GPT3-2.7B, 8k context, 8×A100 80GB에서 GPU당 학습 처리량이 FA 없음 80, FA1 175, FA2 <b class="g">225 TFLOPs/s</b>(MFU 72%)'],
      ['l', 'H100에서 특수 명령 없이 335 TFLOPs/s. 새 기능(TMA, 4세대 tensor core, FP8)을 쓰면 1.5~2배 더 빨라질 것으로 보고 다음 일로 남김(§5). 블록 크기는 손으로 정함']],
    foot: foot('왼쪽은 예시 batch 1, head 16, N = 16384, ' + tex(String.raw`B_r = 128`) + ': FA1 CTA = batch × head = 16, FA2 CTA = ' + tex(String.raw`16 \cdot 16384/128 = 2048`) + '(132 SM에 약 15.5 wave). H100 SXM SM 132개. 근거는 원문 §4.2 Table 1.') });
}
drv({ part: 'p3', sub: 'Flash-Decoding: 유도', short: 'Flash-Decoding 유도', steps: 2,
  title: 'decode는 query 1개라 CTA가 batch × head뿐이어서\nFlash-Decoding은 **KV를 조각내 LSE로 가중해** 합칩니다',
  head: 'query가 1개라 Q tile이 하나뿐일 때 병렬도를 늘리려면?',
  rows: [[tex(String.raw`\text{decode: } q \in \mathbb{R}^{1\times d}\ \Rightarrow\ \text{CTA 수} = \text{batch} \times \text{head}`), 0, 96],
    [tex(String.raw`(o_s,\ L_s) = \mathrm{FA}(q,\ \class{g}{K_s, V_s}),\qquad s = 1..S\ \ (\text{KV를 S조각, 병렬})`), 1, 104],
    [tex(String.raw`L = \log \sum_s e^{L_s},\qquad o = \sum_s \underbrace{\class{g}{e^{L_s - L}}}_{\text{조각의 몫}} o_s`), 2, 140]],
  z: 26, top: 92, mini: [['조각 2개 예시', tex(String.raw`e^{L_1} = 2,\ o_1 = 1;\ \ e^{L_2} = 6,\ o_2 = 3`)], ['합치면', tex(String.raw`o = \tfrac{2}{8}\cdot 1 + \tfrac{6}{8}\cdot 3 = 2.5`) + ' (한 번에 계산해도 같은 값)', 1]], cues: [],
  nar: [['p', 'Flash-Decoding 블로그: FlashAttention은 batch와 query 길이 축으로만 병렬화. decode는 query 길이가 1이라 batch가 SM 수보다 작으면 GPU 일부만 쓰고, batch 1이면 <b class="am">GPU의 1% 미만</b>'],
    ['i', 'KV 길이 축을 새 병렬 축으로 삼아 KV 조각을 병렬로 읽고, 조각별 log-sum-exp로 다시 가중해 합치면 <b class="g">정확한</b> 결과가 나옴']],
  foot: foot('Flash-Decoding, 2023, ' + ref('Stanford CRFM 블로그', 'https://crfm.stanford.edu/2023/10/12/flashdecoding.html') + '(crfm.stanford.edu/2023/10/12/flashdecoding). 예시 값, ' + tex(String.raw`e^{L} = 2 + 6 = 8`) + '.') });
{
  const gn = gantt({ lanes: ['FA2: CTA 16개', 'split 8: CTA 128개'], T: 9, u: 56, rh: 56, g: 30, lw: 220, segs: [[0, 0, 8, 'KV 65,536개를 순서대로', 'var(--ink)'], [1, 0, 1, '8,192', NEW], [1, 1, .5, '합', SUB]] });
  evid({ part: 'p3', sub: 'Flash-Decoding: SM과 근거', short: 'Flash-Decoding 근거',
    title: 'KV를 8조각 내면 바쁜 SM이 16개에서 128개로 늘어\n**CodeLlama-34B decode가 긴 문맥에서 최대 8배** 빨라졌습니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'query 1개를 KV 65,536개와 계산할 때 SM은 얼마나 바쁜가?' }, svk(40, 96, 360, 330, .6, smGrid(16, 'var(--ink)')) + svk(270, 96, 360, 330, .6, smGrid(128, NEW))
        + inner(40, 310, 220, 19, 'FA2: 16 / 132 SM', 'b8') + inner(270, 310, 220, 19, 'split 8: 128 / 132 SM', 'b8 g')
        + inner(540, 150, 580, 20, '조각마다 (o, L)을 HBM에 쓰고, 작은 kernel이 LSE로 합칩니다', 'b5 m') + svk(40, 360, 740, 172, 1.1, gn)),
    nar: [['e', '통제 비교: CodeLlama-34B, batch 1, 길이 512~64k에서 PyTorch · FlashAttention v2 · FasterTransformer 대비 decode가 긴 sequence에서 최대 <b class="g">8배</b>(측정 GPU는 그 절에 미기재). kernel만(A100, f16, batch 1, query head 16, KV head 2, d 128)은 FA보다 최대 50배'],
      ['l', '블로그에 한계 절은 없음. 짧은 prompt에서는 방법 간 차이가 없고 마지막 reduce가 따로 필요. 요청마다 길이가 다른 batch의 배분은 다루지 않음']],
    foot: foot('왼쪽은 예시 batch 1, head 16, 문맥 65,536 token, 조각 8개: CTA ' + tex(String.raw`16 \cdot 8 = 128 \le 132`) + ' SM, 조각당 ' + tex(String.raw`65536/8 = 8192`) + ' token. 막대 길이는 KV 순회 길이에 비례한 근삿값이고 합산 길이는 예시.') });
}

/* ---------- PART 4 하드웨어 세대 ---------- */
mapSlide(MAPCFG, 'p4', 4, '하드웨어 갈래는 Hopper · Blackwell 기능으로\n**load · MMA · exp와 warp 역할**을 바꿨습니다', '하드웨어 지도');
drv({ part: 'p4', sub: 'FlashAttention-3: 유도', short: 'FA3 유도', steps: 2,
  title: 'FA2가 H100에서 활용률 35%에 그쳐 FA3는 load를 넘기고\n**softmax를 앞 블록의 PV GEMM과** 겹칩니다',
  head: 'Hopper의 비동기 TMA · WGMMA로 FA2의 직렬 반복을 풀려면?',
  rows: [[tex(String.raw`S_j = \class{dl_B-r_d}{Q}\class{dl_d_B-c}{K_j^\top}\ \to\ P_j = \mathrm{softmax}(S_j)\ \to\ O \mathrel{+}= \class{dl_B-r_B-c}{P_j} \class{dl_B-c_d}{V_j}\qquad(\text{한 warp가 load까지 직렬})`), 0, 118],
    [tex(String.raw`\underbrace{\class{g}{\text{TMA}}:\ K_{j+1}, V_{j+1} \to \text{SMEM}}_{\text{producer warpgroup}}\ \ \Big\|\ \ \underbrace{\text{WGMMA} + \text{softmax}}_{\text{consumer warpgroup}}`), 1, 130],
    [tex(String.raw`\text{반복 } j:\ \ \underbrace{S_j = \class{dl_B-r_d}{Q}\class{dl_d_B-c}{K_j^\top},\ \ O \mathrel{+}= \class{dl_B-r_B-c}{P_{j-1}}\class{dl_B-c_d}{V_{j-1}}}_{\text{WGMMA 비동기 발행}}\ \ \Big\|\ \ \class{g}{P_j = \mathrm{softmax}(S_j)}`), 2, 150]],
  z: 25, top: 88, mini: [['ping-pong', 'warpgroup 1의 softmax 동안 2가 GEMM'], ['대가', 'S tile 한 장을 register에 더 둠 (' + tex(String.raw`B_r B_c \cdot 4`) + ' B)', 1]], cues: [],
  nar: [['p', 'FA2가 남긴 대로, Ampere 명령과 동기식 모델을 따른 FA2는 비동기(TMA, WGMMA)와 FP8을 쓰지 않아 H100에서 활용률 <b class="am">35%</b>(최적화 GEMM은 80~90%)'],
    ['i', 'H100은 FP16 matmul 989 TFLOPS인데 exp 같은 특수 함수는 3.9 TFLOPS라 d = 128에서 exp가 matmul 시간의 50%. 두 연산은 다른 유닛에서 돌므로 비동기로 겹치면 softmax를 <b class="g">GEMM 아래 숨길</b> 수 있음']],
  foot: foot(paper('FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision', 2024, '2407.08608') + '. 989 · 3.9 TFLOPS는 원문 §3.1의 H100 SXM5 값.') });
{
  const G_ = NEW, S_ = SUB;
  const p0 = gantt({ lanes: ['tensor core', 'softmax'], T: 9, u: 74, rh: 38, lw: 150, segs: [[0, 0, 1, tex(String.raw`QK_1`), G_], [1, 1, 1, tex(String.raw`P_1`), S_], [0, 2, 1, tex(String.raw`PV_1`), G_], [0, 3, 1, tex(String.raw`QK_2`), G_], [1, 4, 1, tex(String.raw`P_2`), S_], [0, 5, 1, tex(String.raw`PV_2`), G_], [0, 6, 1, tex(String.raw`QK_3`), G_], [1, 7, 1, tex(String.raw`P_3`), S_], [0, 8, 1, tex(String.raw`PV_3`), G_]], end: 9 });
  const p1 = gantt({ lanes: ['tensor core', 'softmax'], T: 9, u: 74, rh: 38, lw: 150, segs: [[0, 0, 1, tex(String.raw`QK_1`), G_], [0, 1, 1, tex(String.raw`QK_2`), G_], [1, 1, 1, tex(String.raw`P_1`), S_], [0, 2, 1, tex(String.raw`PV_1`), G_], [1, 2, 1, tex(String.raw`P_2`), S_], [0, 3, 1, tex(String.raw`QK_3`), G_], [0, 4, 1, tex(String.raw`PV_2`), G_], [1, 4, 1, tex(String.raw`P_3`), S_], [0, 5, 1, tex(String.raw`PV_3`), G_]], end: 6 });
  const p2 = gantt({ lanes: ['WG1', 'WG2'], T: 9, u: 74, rh: 38, lw: 150, segs: [[0, 0, 1, 'GEMM', G_], [0, 1, 1, 'softmax', S_], [1, 1, 1, 'GEMM', G_], [1, 2, 1, 'softmax', S_], [0, 2, 1, 'GEMM', G_], [0, 3, 1, 'softmax', S_], [1, 3, 1, 'GEMM', G_], [1, 4, 1, 'softmax', S_]] });
  const s = T(0, 22, '① 직렬: 블록 3개에 9칸', { a: 'start', z: 18, b: 800 }) + '<g transform="translate(0,36)">' + p0 + '</g>'
    + Gs(1, T(0, 182, '② warpgroup 안 2단 pipeline: 6칸', { a: 'start', z: 18, b: 800, c: 'g' }) + '<g transform="translate(0,196)">' + p1 + '</g>')
    + Gs(2, T(0, 342, '③ warpgroup 2개 ping-pong: tensor core가 쉬지 않음', { a: 'start', z: 18, b: 800, c: 'g' }) + '<g transform="translate(0,356)">' + p2 + '</g>');
  const ab = hbar(170, 0, 200, 46, 661, 661, NEW, '전부', '661') + hbar(170, 80, 200, 46, 582, 661, 'var(--mute)', 'overlap 뺌', '582') + hbar(170, 160, 200, 46, 570, 661, 'var(--mute)', 'warp 분리 뺌', '570');
  slides.push({ part: 'p4', sub: 'FlashAttention-3: 타임라인', short: 'FA3 그림', steps: 2,
    title: 'warp 분리와 GEMM–softmax 겹치기 중\n**하나만 빼도 12~14% 느려집니다**', cues: [],
    foot: foot('타임라인 칸 길이는 예시. 오른쪽은 원문 Table 2 ablation(H100, non-causal FP16 forward, batch 4, N = 8448, head 16, d = 128), TFLOPs/s. ' + tex(String.raw`582/661 = 0.88`) + ', ' + tex(String.raw`570/661 = 0.86`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1140, h: 588, d: .2, head: 'GEMM(초록)과 softmax(호박)가 언제 겹치나?' }, sv(40, 86, 1060, 480, s))
      + cardS({ x: 1285, y: 352, w: 515, h: 588, d: .4, cls: 'gl', head: 'ablation (TFLOPs/s)' }, sv(20, 110, 470, 230, ab)) });
}
{
  const q = [4, .5, -.5, .5], qh = [2.25, 1.25, 2.25, 2.25];
  const bars = (x, v, c, lab) => T(x + 150, 0, lab, { z: 18, b: 800, c: c === NEW ? 'g' : 'amber' }) + v.map((a, i) => { const h = Math.abs(a) * 50, y0 = 230;
    return '<rect x="' + (x + i * 76) + '" y="' + (a >= 0 ? y0 - h : y0) + '" width="60" height="' + h + '" rx="4" style="fill:' + c + ';fill-opacity:.8"/>' + T(x + i * 76 + 30, a >= 0 ? y0 - h - 8 : y0 + h + 22, String(a), { z: 16, b: 800 }); }).join('')
    + L(x - 6, 230, x + 300, 230, 'stroke:var(--mute);stroke-width:1.5');
  const s = bars(0, q, SUB, '원래 q (max 4)') + ARw(330, 160, 420, 160, 'var(--mute)', 6) + ML(375, 140, [tex(String.raw`\times H`)], { z: 18, b: 800 }) + bars(450, qh, NEW, 'qH (max 2.25)');
  const rm = T(0, 20, 'RMSE (FP64 기준, 합성 outlier 입력)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hbar(150, 40, 170, 42, 24, 24, 'var(--mute)', 'per-tensor', '2.4e−2') + hbar(150, 94, 170, 42, 9.1, 24, NEW, 'FA3', '9.1e−3')
    + hbar(150, 148, 170, 42, 9.3, 24, NEW, '블록 양자화 뺌', '9.3e−3') + hbar(150, 202, 170, 42, 24, 24, SUB, '회전 뺌', '2.4e−2');
  evid({ part: 'p4', sub: 'FlashAttention-3: FP8과 근거', short: 'FA3 근거',
    title: 'FP8은 outlier에 약해 FA3는 Q · K에 같은 직교 회전을 곱하고\n**합성 outlier 입력에서 RMSE를 2.6배** 줄였습니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'incoherent processing: 같은 회전을 Q와 K에 곱하면?' }, svk(30, 110, 760, 320, .85, s)
        + at(110, 410, tx(tex(String.raw`(\class{dl_N_d}{Q}\class{dl_d_d}{\class{g}{M}})(\class{dl_N_d}{K}\class{dl_d_d}{\class{g}{M}})^\top = \class{dl_N_d}{Q}\class{dl_d_N}{K^\top},\qquad \class{dl_d_d}{M}\class{dl_d_d}{M^\top} = I`), 28))
        + svk(700, 100, 460, 260, 1, rm) + inner(700, 380, 450, 19, '이득은 회전에서 옴: 블록 양자화(tile마다 scale)를 빼도 거의 같음', 'b5 m')),
    nar: [['e', '통제 비교(Table 2, 앞 장): H100, non-causal FP16 forward, batch 4, N 8448, head 16, d 128에서 661, pipeline 뺌 582, warp 분리 뺌 570 TFLOPs/s. FP8(Table 3): 합성 outlier 입력 N(0,1) + N(0,100)·Bernoulli(0.001)에서 per-tensor FP8 대비 RMSE <b class="g">2.6배</b> 감소'],
      ['l', 'WGMMA는 Hopper 전용이라 FA3는 B200에서 실행되지 않음(FA4 원문 benchmark). FP8 persistent kernel과 causal 최적화, 대규모 학습에서 저정밀 attention의 영향은 남김']],
    foot: foot('왼쪽 H: 4 × 4 Hadamard 행렬 ÷ 2(예시, 원문은 무작위 ±1 대각 행렬과 곱함). 노름 보존 ' + tex(String.raw`16.75 = 16.75`) + '. 2.6 ≈ 2.4e−2 / 9.1e−3. 막대는 0에서 시작.') });
}
drv({ part: 'p4', sub: 'FlashAttention-4: 유도', short: 'FA4 유도', steps: 2,
  title: 'MMA만 2배인 Blackwell에서 FA4는 exp 일부를 FMA로 돌리고\n**max가 τ 넘게 커질 때만** 출력을 rescale합니다',
  head: 'Blackwell에서 MMA만 빨라졌을 때 softmax 쪽 연산을 줄이려면?',
  rows: [[tex(String.raw`2^{y} = 2^{\lfloor y \rfloor}\cdot \class{g}{2^{\,y - \lfloor y \rfloor}},\qquad 2^{f} \approx \underbrace{p_3(f)}_{\text{FMA 3번, Horner}}\ \ (f \in [0,1))`), 0, 125],
    [tex(String.raw`\class{dl_B-r_d}{O_j} = e^{m_{j-1}-m_j}\,\class{dl_B-r_d}{O_{j-1}} + \class{dl_B-r_B-c}{e^{S_j - m_j}} \class{dl_B-c_d}{V_j}\qquad(\text{max가 바뀔 때마다 rescale})`), 1, 120],
    [tex(String.raw`\class{dl_B-r_d}{O_j} = \begin{cases} e^{m_{j-1}-m_j}O_{j-1} + e^{S_j - m_j}V_j & m_j - m_{j-1} > \class{g}{\tau} \\ \class{dl_B-r_d}{O_{j-1}} + \class{dl_B-r_B-c}{e^{S_j - m_{j-1}}}\class{dl_B-c_d}{V_j} & \text{그 밖} \end{cases}`), 2, 180]],
  z: 25, top: 84, mini: [['exp 나누기', '행 원소의 10~25%만 다항식, 나머지는 MUFU'], ['정확도', '마지막에 실제 max · 합으로 나눠 결과는 정확', 1]], cues: [],
  nar: [['p', 'FA3는 Hopper 전용 WGMMA에 묶여 B200에서 돌지 않음. Blackwell은 BF16 MMA가 SM당 clock당 8192 op로 Hopper의 2배인데 SMEM(128 B)과 exp(16 op)는 그대로라, SMEM 트래픽과 exp가 MMA보다 <b class="am">25~60%</b> 더 걸림'],
    ['i', 'tensor core가 충분히 빨라졌으니 병목은 SMEM과 exp. 알고리즘(exp 일부를 FMA 다항식으로, 조건부 rescale)과 kernel pipeline(TMEM, 2-CTA)을 <b class="g">함께</b> 바꿔 둘을 줄임']],
  foot: foot(paper('FlashAttention-4: Algorithm and Kernel Pipelining Co-Design for Asymmetric Hardware Scaling', 2026, '2603.05451') + '. MUFU: exp 같은 특수 함수 유닛, FMA: 곱셈-덧셈 유닛. SM당 처리량은 원문 §2.2.') });
{
  const s = T(0, 20, 'forward, tile 128 × 128 × 128', { a: 'start', z: 19, b: 800 }) + hbar(200, 40, 620, 44, 1024, 3328, NEW, 'MMA', '1024') + hbar(200, 94, 620, 44, 768, 3328, 'var(--mute)', 'SMEM', '768') + hbar(200, 148, 620, 44, 1024, 3328, SUB, 'exp', '1024')
    + T(0, 250, 'backward, 1-CTA', { a: 'start', z: 19, b: 800 }) + hbar(200, 270, 620, 44, 2560, 3328, NEW, 'MMA', '2560') + hbar(200, 324, 620, 44, 3328, 3328, SUB, 'SMEM', '3328') + hbar(200, 378, 620, 44, 1024, 3328, 'var(--mute)', 'exp', '1024');
  slides.push({ part: 'p4', sub: 'FlashAttention-4: 병목 이동', short: 'FA4 병목',
    title: 'Blackwell에선 forward exp가 MMA와 같은 1024 cycle이고\n**backward의 SMEM은 MMA보다 30% 깁니다**',
    cues: [],
    foot: foot('FA4 논문 §2.2의 SM당 처리량(Blackwell BF16 MMA 8192 ops/clock, SMEM 읽기 128 B/clock, exp 16 ops/clock, Hopper MMA 4096)으로 계산한 Table 1(forward) · Table 3(backward)의 cycle 수. ' + tex(String.raw`3328/2560 = 1.30`) + '.'),
    body: cardS({ x: 120, y: 352, w: 1140, h: 588, d: .2, head: 'tile 하나를 처리할 때 자원별 cycle 수' }, sv(80, 100, 1000, 440, s))
      + cardS({ x: 1285, y: 352, w: 515, h: 588, d: .4, cls: 'gl', head: 'Hopper → Blackwell (SM당)' }, sv(40, 110, 440, 260, hbar(150, 0, 200, 46, 8192, 8192, NEW, 'MMA', '×2') + hbar(150, 80, 200, 46, 4096, 8192, 'var(--mute)', 'SMEM', '같음') + hbar(150, 160, 200, 46, 4096, 8192, SUB, 'exp', '같음'))
        + inner(30, 400, 460, 20, 'MMA만 두 배라 <b class="g">softmax와 SMEM이</b> 시간을 정합니다', 'b5')) });
}
{
  const st = (x, lab, parts, tot, c) => { let y = 0, s = T(x + 60, -12, lab, { z: 18, b: 800, c }); parts.forEach((p) => { const h = p[0] / 3328 * 330; if (h > 0) s += '<rect x="' + x + '" y="' + (380 - y - h).toFixed(1) + '" width="120" height="' + (h - 2).toFixed(1) + '" rx="3" style="fill:' + p[1] + ';fill-opacity:.8"/>' + (h > 30 ? T(x + 60, 380 - y - h / 2 + 6, String(p[0]), { z: 15, b: 800, c: 'bg' }) : ''); y += h; });
    return s + T(x + 60, 380 - y - 12, String(tot), { z: 19, b: 800, c }); };
  const P = [[2048, 'var(--mute)'], [256, 'var(--ink)'], [0, SUB], [1024, BLUE]], P2 = [[1536, NEW], [256, 'var(--ink)'], [384, SUB], [512, BLUE]];
  const lg = [['MMA operand', 'var(--mute)'], ['dS 쓰기', 'var(--ink)'], ['DSMEM 교환', SUB], ['dQ 쓰기 · 읽기', BLUE]].map((g, i) => '<rect x="' + (i % 2) * 220 + '" y="' + (398 + Math.floor(i / 2) * 30) + '" width="20" height="18" rx="3" style="fill:' + g[1] + ';fill-opacity:.8"/>' + T((i % 2) * 220 + 28, 413 + Math.floor(i / 2) * 30, g[0], { a: 'start', z: 15, b: 600 })).join('');
  evid({ part: 'p4', sub: 'FlashAttention-4: TMEM과 근거', short: 'FA4 근거',
    title: 'TMEM과 2-CTA로 backward SMEM을 2688 cycle로 줄여\n**B200 BF16에서 최대 1613 TFLOPs/s**에 닿았습니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'TMEM이 생긴 메모리 계층(왼쪽)과 backward SMEM cycle(오른쪽)' }, svk(30, 100, 700, 120, .78, mem({ keys: ['smem', 'tmem'], bw: 240, g: 220, bh: 90, hi: ['tmem'], ar: [{ i: 0, w: 6, t: 'MMA 결과 비동기', c: NEW, tc: 'g' }] }))
        + inner(30, 230, 560, 20, 'Hopper: MMA 결과가 register에 쌓여 softmax warp와 register를 나눠 씀', 'b5 m') + inner(30, 330, 560, 20, 'Blackwell: MMA가 <b class="g">TMEM</b>에 써서 softmax warp가 register를 독차지', 'b5')
        + svk(660, 110, 460, 470, .95, st(30, '1-CTA', P, 3328, 'ink') + st(250, '2-CTA', P2, 2688, 'g') + lg)),
    nar: [['e', '<b class="g">기법별 통제 비교 없음</b>(ablation은 결정적 backward 스케줄뿐). 오른쪽 cycle은 논문의 roofline 계산. 측정 headline: B200, BF16, head 차원 64 · 128 · (192, 128), 길이 1k~32k에서 최대 1613 TFLOPs/s(71%), cuDNN 9.13 대비 최대 1.3배, Triton 대비 최대 2.7배. App. A.1은 측정 GPU를 B100으로 적음'],
      ['l', '원문에 한계 절은 없음. TMEM · 2-CTA는 Blackwell 전용이고, 근사 exp의 정확도는 kernel 단위(BF16 1 ULP)로만 보고']],
    foot: foot('FA4 논문 Table 3의 가정. 2-CTA는 S · dP · dV · dK에 ' + tex(String.raw`M = 256,\ N = K = 128`) + ' tile, operand B를 두 CTA가 나눠 적재. TMEM 256 KB / SM은 원문 값. 측정은 §5 Fig. 4.') });
}

/* ---------- PART 5 범용화 ---------- */
mapSlide(MAPCFG, 'p5', 5, '범용화 갈래는 kernel을 새로 짜지 않고\n**mask · score 함수와 KV 구조 · 배정**을 받습니다', '범용화 지도');
drv({ part: 'p5', sub: 'FlexAttention: 유도', short: 'Flex 유도', steps: 2,
  title: '변형마다 kernel을 새로 짜야 해서 FlexAttention은\n**점수 수정과 mask를 사용자 함수로** 받아 끼웁니다',
  head: 'attention 변형마다 kernel을 새로 짜지 않으려면?',
  rows: [[tex(String.raw`S = \class{dl_N_d}{Q}\class{dl_d_N}{K^\top}/\sqrt d,\qquad P = \mathrm{softmax}(S)\qquad(\text{변형마다 손으로 짠 kernel})`), 0, 116],
    [tex(String.raw`S'_{ij} = \class{g}{\mathrm{score\_mod}}(S_{ij},\, b,\, h,\, i,\, j)\qquad \text{예: ALiBi } S_{ij} + (j - i)\cdot \text{slope}_h`), 1, 110],
    [tex(String.raw`S'_{ij} = -\infty\ \ \text{if not } \class{g}{\mathrm{mask\_mod}}(b, h, i, j),\qquad \underbrace{\text{128×128 block 전부 } -\infty \Rightarrow \text{건너뜀}}_{\text{BlockMask}}`), 2, 140]],
  z: 25, top: 92, mini: [['mask_mod 예', 'causal: q_idx ≥ kv_idx'], ['torch.compile', '두 함수를 FA 템플릿 루프 안에 코드로 끼움', 1]], cues: [],
  nar: [['p', 'FA 원문 §5가 남긴 한계: 변형마다 CUDA kernel을 새로 써야 함. FlexAttention 원문은 이를 <b class="am">"software lottery"</b>라 부름. FA가 지원하는 변형만 쓸 수 있고, 변형을 조합하면 kernel 수가 조합 폭발함'],
    ['i', '대부분의 attention 변형은 softmax 전 점수에 원소별 수정을 거는 것으로 표현되므로, 그 수정만 사용자 함수로 받아 <b class="g">손으로 짠 FA 템플릿</b>에 끼우면 됨']],
  foot: foot(paper('Flex Attention: A Programming Model for Generating Optimized Attention Kernels', 2024, '2412.05496') + '. b, h: batch · head 번호, i, j: query · key 위치.') });
{
  const kind = (i, j) => { const da = i < 5, db = j < 5; if (da !== db || j > i) return 0; return j === i ? 2 : 1; };
  const g = grid({ nr: 8, nc: 8, cw: 46, ch: 46, cl: ['0', '1', '2', '3', '4', '5', '6', '7'], rl: ['0', '1', '2', '3', '4', '5', '6', '7'], f: (i, j) => { const k = kind(i, j); return k === 1 ? { c: NEW, o: .75 } : k === 2 ? { c: SUB, o: .75 } : {}; } })
    + L(5 * 50 - 2, -4, 5 * 50 - 2, 8 * 50, 'stroke:var(--ink);stroke-width:2.5;stroke-dasharray:6 4') + L(-4, 5 * 50 - 2, 8 * 50, 5 * 50 - 2, 'stroke:var(--ink);stroke-width:2.5;stroke-dasharray:6 4')
    + T(-40, -40, 'query block ↓  key block →', { a: 'start', z: 15, b: 700, c: 'mute' }) + T(140, 8 * 50 + 30, '문서 A (0~639)', { z: 16, b: 700 }) + T(5 * 50 + 80, 8 * 50 + 30, '문서 B', { z: 16, b: 700 });
  const cnt = hbar(140, 0, 180, 44, 13, 43, NEW, 'full', '13칸') + hbar(140, 64, 180, 44, 8, 43, SUB, 'partial', '8칸') + hbar(140, 128, 180, 44, 43, 43, 'var(--soft2)', '건너뜀', '43칸');
  evid({ part: 'p5', sub: 'FlexAttention: BlockMask와 근거', short: 'Flex 근거',
    title: '문서 2개의 causal mask를 128 block으로 접어 21칸만 계산하고\n**causal에서 손으로 짠 FAv2와 같거나 빠릅니다**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'block마다 계산 · mask 적용 · 건너뜀 중 무엇을 하나?' }, svk(120, 120, 460, 460, .9, g)
        + svk(620, 110, 520, 190, 1, cnt) + inner(620, 320, 520, 19, '<b class="g">full</b>: mask_mod 없이 score_mod만', 'b5') + inner(620, 380, 520, 19, '<b class="am">partial</b>: 원소마다 mask_mod 적용', 'b5')),
    nar: [['e', '통제 비교: H100(650W · 2.4 TB/s 제한), KV 256 MiB, d 64, bf16에서 causal은 FAv2 대비 forward <b class="g">1.00~1.22배</b>, backward 0.86~1.05배. FAv2가 지원하는 변형 전체로는 0.68~1.43배. full · partial block 분리는 causal 같은 패턴에서 약 15% 향상'],
      ['l', '원문에 한계 절은 없음. ' + ref('PyTorch 블로그', 'https://pytorch.org/blog/flexattention-flashattention-4-fast-and-flexible/') + '(2026-03): Hopper에서 FA3 처리량의 약 60%(처음 발표 때 약 80%)이고, warp specialization kernel을 Triton으로 표현할 수 없어 Blackwell에서 격차가 커짐']],
    foot: foot('예시 N = 1024, block 128 → 8 × 8칸, 문서 경계 640. full: 대각 아래 ' + tex(String.raw`10 + 3`) + ', partial: 대각 ' + tex(String.raw`5 + 3`) + ', 계산 ' + tex(String.raw`13 + 8 = 21`) + '. BlockMask 기본 block 128은 원문 값. 근거는 원문 §6.1 · §6.2 Fig. 7.') });
}
/* FlashInfer: 첫 장은 BSR 통일, 마지막 장은 plan · persistent 배정과 부하 균형 ablation */
{
  const own = [[0, 1, 4, 7], [2, 5], [3, 6, 8, 9, 10]], qh = [3, 1, 2], RC = [NEW, SUB, BLUE];
  let y = 0, bs = ''; own.forEach((ps, r) => { const h = qh[r] * 34; bs += T(-14, y + h / 2 + 6, 'req ' + (r + 1), { a: 'end', z: 16, b: 800 });
    for (let p = 0; p < 11; p++) bs += '<rect x="' + p * 40 + '" y="' + y + '" width="36" height="' + (h - 4) + '" rx="3" style="fill:' + (ps.indexOf(p) >= 0 ? RC[r] : 'var(--soft)') + ';fill-opacity:' + (ps.indexOf(p) >= 0 ? .78 : 1) + ';stroke:var(--soft2);stroke-width:1"/>';
    y += h; });
  bs += [...Array(11).keys()].map((p) => T(p * 40 + 18, -10, String(p), { z: 14, b: 700, c: 'mute' })).join('') + T(220, y + 30, '열 = 물리 page, 행 높이 = query 수(ragged)', { z: 15, b: 700, c: 'mute' });
  slides.push({ part: 'p5', sub: 'FlashInfer: BSR 통일', short: 'FlashInfer BSR',
    title: '시스템마다 KV 구조별 kernel을 따로 짜던 것을 FlashInfer는\n**page table · radix tree 모두 BSR 행렬 하나로** 읽습니다', cues: [],
    foot: foot(paper('FlashInfer: Efficient and Customizable Attention Engine for LLM Inference Serving', 2025, '2501.01005') + '. 예시 요청 3개(KV page 4 · 2 · 5개). BSR: block-sparse row.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'page table → BSR: 칠한 칸만 읽는 block-sparse 행렬' }, svk(210, 110, 620, 330, 1.2, bs) + inner(60, 524, 1060, 19, 'radix tree(prefix 공유)도 같은 BSR 행렬로 표현됩니다', 'b5'))
      + NC(1325, 352, 475, 588, [['p', 'Flash-Decoding은 가변 길이 batch의 배분을 다루지 않음. FlashInfer 원문 §1: 서빙 시스템마다 KV 구조(page, radix tree, ragged)의 일부만 다루는 attention을 따로 구현하고, 요청 길이가 제각각이면 단순 구현은 <b class="am">부하 불균형</b>을 겪음'],
        ['i', 'page table과 radix tree는 모두 <b class="g">block-sparse 행렬 하나</b>로 통일되고, grid가 고정된 persistent kernel에 CPU가 미리 작업을 배정하면 부하 균형과 CUDA Graph 캡처를 함께 얻음']]) });
}
{
  const gn = gantt({ lanes: ['CTA 1', 'CTA 2', 'CTA 3'], T: 5, u: 70, rh: 40, lw: 90, segs: [[0, 0, 2, 'req1 ①', NEW], [0, 2, 2, 'req2', SUB], [1, 0, 2, 'req1 ②', NEW], [1, 2, 2, 'req3 ①', BLUE], [2, 0, 2, 'req3 ②', BLUE], [2, 2, 1, '③', BLUE], [2, 3, 1, '합', 'var(--mute)', 1]] });
  const it = hbar(230, 0, 220, 42, 13.89, 13.89, 'var(--mute)', '부하 균형 끔', '13.89 ms') + hbar(230, 54, 220, 42, 11.08, 13.89, SUB, 'Triton backend', '11.08 ms') + hbar(230, 108, 220, 42, 8.63, 13.89, NEW, '부하 균형 켬', '8.63 ms');
  evid({ part: 'p5', sub: 'FlashInfer: plan과 근거', short: 'FlashInfer 근거',
    title: 'CPU plan이 긴 KV를 쪼개 고정 grid에 고르게 나누자\n**같은 서빙에서 ITL이 13.89에서 8.63 ms로** 줄었습니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'plan (CPU) → run (GPU, persistent)과 부하 균형 ablation' }, inner(40, 86, 1100, 19, 'plan: 길이 분포를 보고 조각 · CTA 배정을 계산해 GPU로 복사', 'b5')
        + svk(40, 140, 450, 170, 1.2, gn) + inner(40, 360, 520, 19, 'run: grid 크기가 고정된 persistent kernel이라 <b class="g">CUDA Graph로 캡처</b>됩니다', 'b5')
        + inner(600, 140, 540, 19, 'inter-token latency (낮을수록 좋음)', 'b8 m') + svk(600, 190, 560, 160, 1, it)),
    nar: [['e', '통제 비교: Llama-3.1-8B-Instruct, H100 SXM5, SGLang, 길이 U(4096, 16384)에서 부하 균형만 켜고 끄면 ITL 13.89 → <b class="g">8.63 ms</b>(Triton backend 11.08 ms). end-to-end: SGLang v0.3.4에서 Triton backend 대비 ITL 29~69% 감소'],
      ['l', 'forward만 지원. Hopper TMA가 고정 stride 접근만 지원해 sparse prefill이 dense보다 약 10% 느림']],
    foot: foot('왼쪽은 예시 요청 3개(KV page 4 · 2 · 5개), 조각 크기 2 page, CTA 3개. 오른쪽은 원문 App. G.3 Table 6 · 7. 막대는 0에서 시작.') });
}

/* ---------- PART 6 모델 변형 kernel ---------- */
mapSlide(MAPCFG, 'p6', 6, '변형 갈래는 모델 구조에 맞춰\n**KV 읽기 · gather · 압축**을 바꿨습니다', '변형 지도');
drv({ part: 'p6', sub: 'FlashMLA: 유도', short: 'FlashMLA 유도', steps: 2,
  title: 'MLA latent를 모든 head가 공유하므로 FlashMLA는\n**decode를 128행 행렬곱으로** 바꿉니다',
  head: 'MLA의 공유 latent KV를 decode에서 한 번만 읽으려면?',
  rows: [[tex(String.raw`o_h = \mathrm{softmax}(\class{dl_1_d}{q_h} \class{dl_d_N}{K_h^\top})\,\class{dl_N_d}{V_h},\quad h = 1..128\qquad(\text{MHA: head마다 다른 } K_h, V_h)`), 0, 116],
    [tex(String.raw`K_h \to \class{g}{C} \in \mathbb{R}^{N\times 576},\qquad V_h \to \class{g}{C_{:,\,1:512}}\qquad(\text{모든 head가 공유})`), 1, 104],
    [tex(String.raw`O = \mathrm{softmax}\big(\class{dl_128_576}{\class{g}{Q}}\,\class{dl_576_N}{C^\top}\big)\,\class{dl_N_512}{C_{:,\,1:512}}\qquad(\text{head 128개가 } Q\text{의 행이 됨})`), 2, 150]],
  z: 26, top: 92, mini: [['MQA 꼴', 'KV head 1개, 576 = 512 + RoPE 64'], ['행 수', tex(String.raw`s_q \cdot h_q / h_{kv} = 1 \cdot 128 / 1 = 128`), 1]], cues: [],
  nar: [['p', '<b class="am">원문에 동기 없음.</b> ' + ref('README', 'https://github.com/deepseek-ai/FlashMLA/blob/414a2f3eedeb5ad3c4a6e89d8641e059519cacc9/README.md') + '(2025-02)는 "Hopper GPU용 MLA decoding kernel, 가변 길이 서빙에 최적화"라고만 소개하고, FlashAttention 2 · 3과 CUTLASS에서 영감을 받았다고 적음'],
    ['i', '원문에 서술 없음. README의 제약(h_kv = 1, d_v = 512)대로면 모든 query head가 latent 하나를 K · V로 <b class="g">함께 읽어</b> decode가 행렬곱이 됨(왼쪽 유도, 산술 강도는 다음 장)']],
  foot: foot('FlashMLA, 2025-02, ' + ref('GitHub deepseek-ai/FlashMLA', 'https://github.com/deepseek-ai/FlashMLA') + '. 첫 공개 tests/test_flash_mla.py 구성: ' + tex(String.raw`h_{kv} = 1,\ d = 576,\ d_v = 512,\ h_q \in \{16, 32, 64, 128\}`) + '(TP 8~1). 128은 TP 1. score scale 생략.') });
{
  const x0 = 60, w = 620, l2 = Math.log2, X = (v) => x0 + (l2(v) + 1) / 11 * w;
  let s = L(x0, 60, x0 + w, 60, 'stroke:var(--mute);stroke-width:1.5') + [[0.5, '0.5'], [2, '2'], [8, '8'], [32, '32'], [128, '128'], [512, '512']].map((t) => L(X(t[0]), 54, X(t[0]), 66, 'stroke:var(--mute);stroke-width:1.5') + T(X(t[0]), 92, t[1], { z: 15, b: 600, c: 'mute' })).join('')
    + L(X(295), 10, X(295), 60, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + T(X(295) + 8, 18, 'H100 꺾임점 295', { a: 'start', z: 15, b: 700, c: 'mute' })
    + dot(X(1), 60, SUB, 11) + T(X(1), 36, 'MHA 1', { z: 18, b: 800, c: 'amber' }) + dot(X(241.8), 60, NEW, 11) + T(X(241.8) - 14, 36, 'MLA 242', { a: 'end', z: 18, b: 800, c: 'g' }) + T(x0, 124, '산술 강도 (FLOP / B, 로그 눈금)', { a: 'start', z: 15, b: 700, c: 'mute' });
  const by = hbar(220, 0, 380, 46, 65536, 65536, SUB, 'MHA (가상)', '65,536 B') + hbar(220, 70, 380, 46, 1152, 65536, NEW, 'MLA latent', '1,152 B');
  evid({ part: 'p6', sub: 'FlashMLA: 산술 강도와 근거', short: 'FlashMLA 근거',
    title: '128 head가 latent 한 줄을 함께 읽어 산술 강도가 1에서 242로 오르고\n**H800에서 최대 3000 GB/s · 580 TFLOPS**를 냅니다',
    cues: [cue('왜 오르나', 'MHA decode는 읽은 바이트마다 연산이 1번뿐이지만, MLA는 같은 latent를 128 head가 재사용합니다')],
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'KV token 하나를 읽을 때 바이트와 산술 강도' }, inner(40, 90, 700, 20, '바이트 (token 하나 · 층 하나)', 'b8') + svk(40, 140, 760, 130, .95, by)
        + inner(40, 290, 700, 20, '산술 강도와 H100 꺾임점', 'b8') + svk(20, 330, 720, 140, 1, s)),
    nar: [['e', '<b class="g">통제 비교 없음</b>(README에 비교 대상 없음). headline: H800 SXM5, CUDA 12.6에서 memory-bound 구성 최대 3000 GB/s, compute-bound 구성 최대 580 TFLOPS. 왼쪽 산술 강도는 계산값'],
      ['l', '원문에 한계 서술 없음. 2026-09-30 릴리스에서 Hopper 지원을 빼고 SM100 · SM103 · Ascend 950으로 옮김']],
    foot: foot('token 하나 · 층 하나, BF16. MHA(가상: head 128, d 128): ' + tex(String.raw`2\cdot 128\cdot 128\cdot 2 = 65{,}536`) + ' B, FLOP ' + tex(String.raw`128\cdot 2\cdot 256`) + '. MLA: ' + tex(String.raw`576\cdot 2 = 1{,}152`) + ' B, FLOP ' + tex(String.raw`128\cdot 2\cdot(576+512) = 278{,}528`) + ', ' + tex(String.raw`278528/1152 = 242`) + '. headline은 ' + ref('README', 'https://github.com/deepseek-ai/FlashMLA/blob/414a2f3eedeb5ad3c4a6e89d8641e059519cacc9/README.md') + ' "Benchmark".') });
}
/* NSA는 원문 §2.1이 통념을 명시하므로 마지막 장을 통념과 근거 장으로 둔다 */
{
  const sel = [[2, 7, 13, 19], [4, 7, 15, 21], [1, 10, 13, 22], [5, 11, 17, 20]], gs = [3, 9, 14, 20], nb = 24, cw = 34;
  const row = (y, s1, c) => { let s = ''; for (let b = 0; b < nb; b++) s += '<rect x="' + (b * (cw + 3)) + '" y="' + y + '" width="' + cw + '" height="34" rx="3" style="fill:' + (s1.indexOf(b) >= 0 ? c : 'var(--soft)') + ';fill-opacity:' + (s1.indexOf(b) >= 0 ? .8 : 1) + ';stroke:var(--soft2);stroke-width:1"/>'; return s; };
  let a = T(0, 20, '연속 query 4개로 묶은 Q tile: 서로 다른 블록을 고름 → 14개 읽음', { a: 'start', z: 18, b: 800, c: 'amber' });
  sel.forEach((s1, i) => { a += ML(-12, 62 + i * 42, [[tex(String.raw`q_{t}`), tex(String.raw`q_{t+1}`), tex(String.raw`q_{t+2}`), tex(String.raw`q_{t+3}`)][i]], { a: 'end', z: 16, b: 700 }) + row(40 + i * 42, s1, SUB); });
  let b2 = T(0, 230, 'NSA: GQA 그룹 head 4개(같은 query t)가 같은 블록을 고름 → 4개만 읽음', { a: 'start', z: 18, b: 800, c: 'g' });
  for (let i = 0; i < 4; i++) b2 += ML(-12, 272 + i * 42, ['head ' + (i + 1)], { a: 'end', z: 16, b: 700 }) + row(250 + i * 42, gs, NEW);
  slides.push({ part: 'p6', sub: 'NSA kernel: 그룹 단위 gather', short: 'NSA 그림',
    title: '연속 query로 묶은 Q tile은 블록을 따로 읽어 NSA kernel은\n**GQA 그룹의 head로 묶어 블록을 한 번만** 읽습니다', cues: [],
    foot: foot(paper('Native Sparse Attention: Hardware-Aligned and Natively Trainable Sparse Attention', 2025, '2502.11089') + '. 예시 블록 24개 중 4개 선택, 그룹 head 4개. 원문 선택 분기는 64 token 블록 16개(1,024 token). 14 = 위쪽 4행 선택의 합집합 크기.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Q tile을 무엇으로 묶어야 선택한 KV를 공유하나?' }, svk(110, 100, 900, 420, 1.0, a + b2))
      + NC(1325, 352, 475, 588, [['p', '통념: attention 계산을 sparse하게 하면 빨라짐. 원문 §2.1 "The Illusion of Efficient Inference": 많은 방법이 계산 sparsity를 얻고도 지연을 줄이지 못함. GQA에서는 그룹 head들이 고른 블록의 <b class="am">합집합</b>을 읽어야 해 메모리 접근이 줄지 않음'],
        ['i', 'GQA 그룹의 head는 같은 KV를 공유하므로, query 위치마다 그룹 head 전체를 SRAM에 올려 고른 블록을 한 번만 읽으면 계산 sparsity가 <b class="g">메모리 접근 sparsity</b>가 됨']]) });
}
{
  const g = T(0, 22, 'Triton FlashAttention-2 대비 속도 (64k, 측정)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hbar(200, 40, 560, 46, 9.0, 12, NEW, 'forward', '9.0배') + hbar(200, 100, 560, 46, 6.0, 12, NEW, 'backward', '6.0배')
    + T(0, 200, 'decode: 읽는 token 수로 계산한 기대값', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hbar(200, 218, 560, 46, 65536, 65536, 'var(--mute)', 'full attention', '65,536') + hbar(200, 278, 560, 46, 5632, 65536, SUB, 'NSA', '5,632 (→ 11.6배)');
  evid({ part: 'p6', sub: 'NSA: 통념과 근거', short: 'NSA 근거',
    title: '통념: 계산을 sparse하게 하면 빨라진다\n→ NSA: **그룹이 블록을 함께 읽어야** 64k forward가 9.0배 빠릅니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 64k 문맥에서 full attention 대비' }, sv(60, 90, 1060, 340, g)
        + hr(450) + inner(40, 474, 1100, 18, '통념(원문 §2.1): 많은 sparse attention 방법은 계산 sparsity를 얻고도 추론 지연을 줄이지 못함 ("The Illusion of Efficient Inference")', 'b5 m')),
    nar: [['e', '통제 비교: 8×A100, GQA g = 4, 그룹당 head 16, d_k 192, d_v 128, 선택 블록 64 token × 16개에서 Triton FlashAttention-2 대비 64k forward 최대 <b class="g">9.0배</b>, backward 6.0배. decode 11.6배는 측정이 아니라 메모리 접근량(65,536 대 5,632 token)으로 계산한 기대값'],
      ['l', '원문에 한계 절은 없음. §6.2는 인접 token 사이 의미 관계를 더 조사해야 한다고만 씀']],
    foot: foot(paper('Native Sparse Attention: Hardware-Aligned and Natively Trainable Sparse Attention', 2025, '2502.11089') + ' §5.1 Fig. 6 · §5.2 Table 4. 11.6 ≈ 65,536 / 5,632. 막대는 0에서 시작.') });
}
{
  const bx = (x, w, t1, t2, c) => B(x, 0, w, 96, c || 'var(--soft2)', c === NEW ? 'var(--gs)' : 'var(--card)', 10) + ML(x + w / 2, 40, [].concat(t1), { z: 19, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : 'ink' }) + ML(x + w / 2, 72, [].concat(t2), { z: 15, b: 600, c: 'mute' });
  const fl = bx(0, 250, 'lightning indexer', 'FP8 GEMM, 전 token 점수', SUB) + AR(254, 48, 300, 48) + bx(302, 220, 'top-k', '2,048개 인덱스') + AR(526, 48, 572, 48) + bx(574, 280, 'gather', '', NEW) + T(710, 73, 'latent', { a: 'end', z: 15, b: 600, c: 'mute' }) + dimsvg(718, 74, ['576', '2048'], 21, 'start') + AR(858, 48, 904, 48) + bx(906, 330, 'MQA attention', '짧은 FA (FlashMLA sparse)', NEW);
  const cb = hbar(250, 0, 600, 46, 131072, 131072, SUB, 'indexer가 보는 token', '131,072 (FP8 · head 적음)') + hbar(250, 70, 600, 46, 2048, 131072, NEW, 'core attention', '2,048 (1.6%)');
  slides.push({ part: 'p6', sub: 'DSA kernel: indexer와 gather', short: 'DSA',
    title: 'vanilla attention이 긴 문맥에서 느려 DSA는 2,048개만 골라\n**128K 문맥에서 core attention을 1.6%로** 줄입니다', cues: [],
    foot: foot(paper('DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models', 2025, '2512.02556') + '. 128K = 131,072 token 예시, ' + tex(String.raw`2048/131072 = 1.56\%`) + '. ' + tex(String.raw`H^I`) + ': indexer head 수.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'query 하나의 두 단계 kernel과 단계별로 훑는 token 수' }, svk(40, 96, 1240, 100, .88, fl) + at(40, 210, tx(tex(String.raw`I_{t,s} = \sum_{j=1}^{H^I} w^I_{t,j}\,\mathrm{ReLU}\big(q^I_{t,j}\cdot k^I_s\big)\ \Rightarrow\ \mathrm{top\text{-}k}_s\, I_{t,s}`), 24))
        + hr(330) + svk(80, 370, 1100, 130, .95, cb))
      + NC(1325, 352, 475, 588, [['p', 'V3.2 §1: vanilla attention에 의존하면 긴 sequence에서 효율이 크게 제한됨'],
        ['i', 'head가 적고 FP8로 도는 indexer로 query마다 KV 2,048개를 고르고, KV를 여러 query가 공유해야 효율이 나오므로(NSA 인용) MLA의 <b class="g">MQA 모드</b> 위에 얹음'],
        ['e', '통제 비교: V3.1-Terminus와 같은 128K 데이터 분포로 학습하고 같은 post-training을 쓰면 벤치마크 하락이 없음(AA-LCR은 4점 높음). 비용은 H800 실서비스 측정 곡선'],
        ['l', 'core attention은 O(Lk)가 되지만 indexer 자체는 여전히 <b class="am">O(L²)</b>']]) });
}
{
  const cb = hbar(260, 0, 380, 44, 20, 20, 'var(--mute)', 'dense', '1,048,576') + hbar(260, 64, 380, 44, 18, 20, SUB, 'CSA 4:1 압축', '262,144') + hbar(260, 128, 380, 44, 10, 20, NEW, 'CSA top-k (Pro)', '1,024')
    + hbar(260, 192, 380, 44, 13, 20, BLUE, 'HCA 128:1 (dense)', '8,192');
  const fu = ['Compressor', 'RMSNorm', 'RoPE', 'cache 삽입'].map((t, i) => B(i * 150, 40, 136, 60, NEW, 'var(--gs)', 8) + T(i * 150 + 68, 78, t, { z: 17, b: 800, c: 'g' }) + (i ? AR(i * 150 - 13, 70, i * 150 - 2, 70, NEW, 2.5) : '')).join('')
    + '<rect x="-10" y="20" width="606" height="100" rx="12" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:7 5"/>' + T(293, 10, 'vLLM: kernel 하나로 (unfused 대비 약 1.4~3배)', { z: 17, b: 800 });
  slides.push({ part: 'p6', sub: 'DeepSeek-V4 CSA/HCA: kernel', short: 'V4',
    title: 'indexer가 여전히 O(L²)라 V4는 KV 자체를 압축해\n**1M 문맥의 KV cache를 V3.2의 10%로** 줄였습니다', cues: [],
    foot: foot(paper('DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence', 2026, '2606.19348') + '. 1M = 1,048,576 token 예시, 막대 길이는 개수의 로그. ' + tex(String.raw`2^{20}/4`) + ', ' + tex(String.raw`2^{20}/128`) + '. Flash는 top-k 512. fused kernel은 ' + ref('vLLM 블로그', 'https://vllm.ai/blog/2026-04-24-deepseek-v4') + '(2026-04-24)의 서빙 구현.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '1M token에서 query 하나가 읽는 KV 항목(위)과 vLLM의 압축 경로(아래)' }, svk(30, 90, 700, 240, .95, cb)
        + inner(880, 120, 270, 19, 'cache layout을 압축률에 맞춰 설계: block 크기는 lcm(m, m′)의 배수', 'b5 m')
        + hr(330) + svk(110, 380, 600, 130, 1.25, fu))
      + NC(1325, 352, 475, 588, [['p', 'V3.2 indexer는 여전히 O(L²)이고, 1M 문맥에서 attention이 <b class="am">지배적 병목</b>(V4 §1)'],
      ['i', 'm개 token을 KV 하나로 압축한 뒤 top-k를 거는 CSA(m = 4)와 dense HCA(m′ = 128)를 섞어 <b class="g">읽을 KV 항목</b>을 줄임'],
      ['e', '통제 비교 없음. headline: 1M 문맥에서 V4-Pro는 V3.2 대비 FLOPs 27%, KV cache 10%(Flash 10% · 7%). vLLM 1.4~3배는 조건 미기재'],
      ['l', '§6: 구성 요소가 많아 구조가 복잡하고, 일부 기법의 원리를 충분히 이해하지 못함']]) });
}

/* ---------- PART 7 linear kernel ---------- */
mapSlide(MAPCFG, 'p7', 7, 'linear 갈래는 softmax 대신\n**chunk 안 행렬곱과 chunk 사이 상태 전달**로 계산합니다', 'linear 지도');
drv({ part: 'p7', sub: 'FlashLinearAttention: 유도', short: 'FLA 유도', steps: 2,
  title: 'FA보다 느리던 linear attention을 FLA는 chunk 안은 행렬곱,\n**chunk 사이는 d×d 상태 하나로** 계산합니다',
  head: 'softmax가 없는 linear attention을 IO-aware하게 계산하려면?',
  rows: [[tex(String.raw`S_t = S_{t-1} + \class{dl_d_1}{k_t^\top} \class{dl_1_d}{v_t},\quad o_t = \class{dl_1_d}{q_t} \class{dl_d_d}{S_t}\qquad(\text{순환: 순차, matmul 없음})`), 0, 120],
    [tex(String.raw`O = (\class{dl_N_d}{Q}\class{dl_d_N}{K^\top} \odot M)\,\class{dl_N_d}{V}\qquad(\text{병렬: } N\times N)`), 1, 118],
    [tex(String.raw`O_{[i+1]} = \underbrace{\class{g}{\class{dl_C_d}{Q_{[i+1]}} \class{dl_d_d}{S_{[i]}}}}_{\text{chunk 사이}} + \underbrace{(\class{dl_C_d}{Q_{[i+1]}}\class{dl_d_C}{K_{[i+1]}^\top} \odot M)\,\class{dl_C_d}{V_{[i+1]}}}_{\text{chunk 안, C×C}},\qquad S_{[i+1]} = S_{[i]} + \class{dl_d_C}{K_{[i+1]}^\top} \class{dl_C_d}{V_{[i+1]}}`), 2, 150]],
  z: 23, top: 92, mini: [['상태', 'SRAM에 두고 chunk 순서대로'], ['chunk 안', 'C×C 행렬곱으로 tensor core 사용', 1]], cues: [],
  nar: [['p', '통념: linear attention은 선형 복잡도라 softmax attention보다 빠름. GLA 원문: 기존 linear attention 구현은 I/O-aware하지 않아 실제로는 2K~4K 길이에서 <b class="am">FlashAttention-2보다 느림</b>'],
    ['i', 'chunk 형태는 대부분의 연산을 matmul로 바꿔 <b class="g">tensor core</b>를 쓰게 함. 상태를 SRAM에 두면 HBM 왕복이 줄고, HBM에 쓰면(메모리 10~20% 증가) sequence 병렬성을 얻음']],
  foot: foot(paper('Gated Linear Attention Transformers with Hardware-Efficient Training', 2023, '2312.06635') + '. ' + tex(String.raw`[i]`) + ': 길이 C인 i번째 chunk, M: causal mask. gate는 생략.') });
{
  const cs = 90, g = grid({ nr: 4, nc: 4, cw: cs, ch: cs, g: 4, rl: [tex(String.raw`Q_{[1]}`), tex(String.raw`Q_{[2]}`), tex(String.raw`Q_{[3]}`), tex(String.raw`Q_{[4]}`)], cl: [tex(String.raw`K_{[1]}`), tex(String.raw`K_{[2]}`), tex(String.raw`K_{[3]}`), tex(String.raw`K_{[4]}`)],
    f: (i, j) => j > i ? {} : j === i ? { c: NEW, o: .25, e: NEW } : { c: 'var(--soft2)', o: 1 } });
  const st = (b) => { const x = 4 * (cs + 4) + 70, y = b * (cs + 4);
    return '<rect x="' + x + '" y="' + (y + 10) + '" width="' + (cs - 20) + '" height="' + (cs - 20) + '" rx="6" style="fill:' + SUB + ';fill-opacity:' + (.2 + b * .2).toFixed(2) + ';stroke:' + SUB + ';stroke-width:2.5"/>'
      + ML(x + (cs - 20) / 2, y + cs / 2 + 6, [[tex(String.raw`S_{[0]}`), tex(String.raw`S_{[1]}`), tex(String.raw`S_{[2]}`), tex(String.raw`S_{[3]}`)][b]], { z: 17, b: 800 }) + (b ? AR(x - 6, y + cs / 2, b * (cs + 4) + cs + 8, y + cs / 2, SUB, 2.5) : '')
      + '<rect x="' + (b * (cs + 4)) + '" y="' + (b * (cs + 4)) + '" width="' + cs + '" height="' + cs + '" rx="4" style="fill:' + NEW + ';fill-opacity:.3;stroke:' + NEW + ';stroke-width:2.5"/>' + dimsvg(b * (cs + 4) + cs / 2, b * (cs + 4) + cs / 2 + 9, ['C', 'C'], 26); };
  const s = g + st(0) + Gs(1, st(1)) + Gs(2, st(2)) + Gs(3, st(3)) + T(0, 4 * (cs + 4) + 34, '회색 칸은 계산하지 않고 상태 S가 대신함', { a: 'start', z: 16, b: 700, c: 'mute' });
  slides.push({ part: 'p7', sub: 'FlashLinearAttention: chunk 순회', short: 'FLA 그림', steps: 3,
    title: 'chunk마다 대각 C×C 블록만 계산하고\n**대각 밖은 크기가 같은 상태 S로** 대신합니다', cues: [],
    foot: foot('예시 N = 256, C = 64, d = 64: 상태 ' + tex(String.raw`64\cdot 64\cdot 4\text{ B} = 16\text{ KB}`) + '(FP32). 상태 색이 진해지는 것은 누적을 뜻하고 크기는 고정.'),
    body: cardS({ x: 120, y: 352, w: 1100, h: 588, d: .2, head: 'chunk 4개를 순서대로 처리할 때 무엇을 계산하나?' }, sv(170, 100, 900, 460, s))
      + cardS({ x: 1245, y: 352, w: 555, h: 588, d: .4, cls: 'gl', head: 'HBM 왕복' }, sv(40, 100, 470, 110, mem({ keys: ['hbm', 'smem'], bw: 170, g: 120, bh: 80, hi: ['smem'], ar: [{ i: 0, w: 6, t: 'Q · K · V chunk', c: NEW, tc: 'g' }] }))
        + inner(40, 240, 480, 20, '비실체화: 상태를 SMEM에 두고 HBM에 쓰지 않음', 'b5') + inner(40, 330, 480, 20, '실체화: 모든 ' + tex(String.raw`S_{[i]}`) + '를 HBM에 써서 chunk도 병렬', 'b5 m')) });
}
/* FlashLinearAttention은 원문이 통념을 명시하므로 마지막 장을 통념과 근거 장으로 둔다 */
{
  const F = [['순환', 67.1, 3.44, 'var(--mute)', 'CUDA core'], ['chunk (FLA)', 134.2, 0.43, NEW, 'tensor core'], ['병렬', 4295, 13.8, SUB, 'tensor core']];
  const g = T(0, 22, 'FLOP (M)', { a: 'start', z: 18, b: 800, c: 'mute' }) + F.map((f, i) => hbar(200, 40 + i * 54, 300, 42, f[1], 4295, f[3], f[0], String(f[1]))).join('')
    + T(620, 22, '연산 시간 하한 (µs)', { a: 'start', z: 18, b: 800, c: 'mute' }) + F.map((f, i) => hbar(780, 40 + i * 54, 160, 42, f[2], 13.8, f[3], f[4], String(f[2]))).join('');
  evid({ part: 'p7', sub: 'FlashLinearAttention: 통념과 근거', short: 'FLA 근거',
    title: '통념: 선형 복잡도면 softmax attention보다 빠르다\n→ FLA: **I/O-aware chunk kernel이어야** 1K부터 FA2를 앞섭니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 linear attention을 세 형태로 계산하면 (head 하나)' }, sv(40, 96, 1100, 220, g)
        + inner(40, 330, 1100, 20, 'FLOP이 가장 적은 순환 형태는 원소별 연산이라 tensor core를 못 쓰고, chunk 형태는 FLOP이 2배여도 tensor core에서 돕니다', 'b5')
        + hr(410) + inner(40, 434, 1100, 18, '통념(원문 §1 · §3.2): 기존 linear attention 구현은 I/O-aware하지 않아 실제로는 softmax attention의 최적화 구현보다 느리고, 순환 형태의 적은 총 FLOP은 실제 시간 효율로 이어지지 않음', 'b5 m')),
    nar: [['e', '통제 비교(Fig. 2): 단일 H100, batch 32, head 16, head 차원 64, chunk 64에서 FLA 두 버전(상태 실체화 유무) 모두 FlashAttention-2와 PyTorch chunk 구현보다 빠르고 <b class="g">1K 길이부터</b> FA2를 앞섬. 배수는 로그 축 그림으로만 제시'],
      ['l', '비실체화 버전은 sequence 병렬성이 없고, 실체화 버전은 메모리를 10~20% 더 씀']],
    foot: foot(paper('Gated Linear Attention Transformers with Hardware-Efficient Training', 2023, '2312.06635') + '. 왼쪽은 예시 계산 N = 4096, d = 64, C = 64: 순환 ' + tex(String.raw`4Nd^2`) + ', chunk ' + tex(String.raw`4NCd + 4Nd^2`) + ', 병렬 ' + tex(String.raw`4N^2d`) + '. 시간 하한 = FLOP ÷ A100 처리량(CUDA core FP32 19.5, tensor core 312 TFLOPS, FA2 원문 §3.1), 메모리 이동은 무시.') });
}
drv({ part: 'p7', sub: 'DeltaNet: WY 표현', short: 'DeltaNet WY', steps: 3,
  title: '순차로만 학습되던 DeltaNet을 WY 표현으로 접어\n**FLA chunk kernel의 V 자리만** 바꿉니다',
  head: 'delta rule의 연쇄 행렬곱을 chunk 단위 행렬곱으로 바꾸려면?',
  rows: [[tex(String.raw`S_t = (I - \beta_t \class{dl_d_1}{k_t^\top} \class{dl_1_d}{k_t})\,\class{dl_d_d}{S_{t-1}} + \beta_t\, \class{dl_d_1}{k_t^\top} \class{dl_1_d}{v_t}\qquad(\text{delta rule})`), 0, 92],
    [tex(String.raw`\prod_t (I - \beta_t \class{dl_d_1}{k_t^\top} \class{dl_1_d}{k_t}) = I - \class{g}{\class{dl_d_C}{K^\top} \class{dl_C_d}{W}}\qquad(\text{WY: 곱을 저랭크 하나로})`), 1, 92],
    [tex(String.raw`S_{[t+1]} = S_{[t]} + \class{dl_d_C}{K_{[t]}^\top}\big(\class{g}{U_{[t]} - \class{dl_C_d}{W_{[t]}}\class{dl_d_d}{S_{[t]}}}\big),\quad O_{[t]} = \class{dl_C_d}{Q_{[t]}}\class{dl_d_d}{S_{[t]}} + (\class{dl_C_d}{Q_{[t]}}\class{dl_d_C}{K_{[t]}^\top} \odot M)\big(\class{g}{U_{[t]} - \class{dl_C_d}{W_{[t]}}\class{dl_d_d}{S_{[t]}}}\big)`), 2, 100],
    [tex(String.raw`W = \class{dl_C_C}{T}\class{dl_C_d}{K},\quad U = \class{dl_C_C}{T}\class{dl_C_d}{V},\quad T = \big(I + \mathrm{tril}(\class{dl_C_C}{\mathrm{diag}(\beta)}\class{dl_C_d}{K}\class{dl_d_C}{K^\top}, -1)\class{dl_C_C}{\big)^{-1}}\,\class{dl_C_C}{\mathrm{diag}(\beta)}`), 3, 100]],
  z: 21, top: 84, zr: .9, mini: [['WY', 'd×d 누적 전이 대신 W · U(C×d)만 저장'], ['UT 변환', 'T가 순차 점화식을 행렬곱으로 바꿈', 1]], cues: [],
  nar: [['p', 'DeltaNet 원 학습 알고리즘(Schlag 2021)은 엄격히 <b class="am">순차</b>라 sequence 축으로 병렬화하지 못함'],
    ['i', 'delta rule 갱신은 일반화된 Householder 변환이라 그 곱을 WY 표현으로 접으면 chunk 단위 <b class="g">matmul</b>이 됨'],
    ['e', '통제 비교: d_model 2048, batch × 길이 16,384에서 chunk 형식이 순환 형식(원 CUDA kernel의 2배 속도)보다 빠르고, 길이 · head 차원이 클수록 격차가 커짐. 배수는 그림으로만 제시'],
    ['l', '상태 행끼리 의존해 head 차원을 tile로 못 쪼개 GLA보다 느리고, 명시적 감쇠가 없어 길이 외삽이 약함']],
  foot: foot(paper('Parallelizing Linear Transformers with the Delta Rule over Sequence Length', 2024, '2406.06484') + '. ' + tex(String.raw`\beta`) + ': 쓰기 강도. 근거는 원문 §3.2 Fig. 1, 한계는 Limitations. 식 유도 전체는 Linear Attention / SSM deck.') });

/* ---------- PART 8 정리 ---------- */
{
  const R = [['방법', '병목', '바꾼 것', 'GPU', '대표 수치', '같은 갈래 (선택)'],
    ['Online softmax (2018)', 'softmax 3번 순회', 'max · 합을 한 번에 갱신', 'V100', 'safe 대비 약 1.3배', '—'],
    ['FlashAttention (2022)', 'S · P의 HBM 왕복', 'tiling + 재계산, (m, ℓ) 저장', 'A100', 'HBM 40.3 → 4.4 GB', 'Memory-efficient Attention'],
    ['FlashAttention-2 (2023)', '비matmul · 빈 SM', 'Q 외부 루프, split-Q, LSE', 'A100', '175 → 225 TFLOPs/s', '—'],
    ['Flash-Decoding (2023)', 'decode의 CTA 부족', 'KV split + LSE 합', '—', 'decode 최대 8배', 'FlashDecoding++ · Lean Attention'],
    ['FlashAttention-3 (2024)', '직렬 load · softmax', 'TMA · WGMMA · ping-pong · FP8', 'H100', '최대 740 TFLOPs/s', 'SageAttention'],
    ['FlashAttention-4 (2026)', 'exp · SMEM', 'exp 다항식 · 조건부 rescale · TMEM · 2-CTA · CuTeDSL', 'B200 *', '1613 TFLOPs/s (71%)', 'BLASST · Fixed-Shift Softmax · VFA · MpFA · FLAMIA']];
  slides.push({ part: 'p8', sub: '요약표 ① IO · 병렬 · 하드웨어', title: 'FlashAttention 본류는 세대마다 병목을\n**HBM → 빈 SM → 직렬 실행 → exp · SMEM으로** 옮겼습니다', short: '요약표 ①', cues: [],
    foot: foot('대표 수치는 각 방법 마지막 장의 원문 측정값(FA2는 GPT3-2.7B 학습, Flash-Decoding은 CodeLlama-34B). Flash-Decoding은 측정 GPU를 적지 않음. * FA4 본문은 B200, App. A.1은 B100 180GB SXM6로 표기.'),
    body: table(120, 352, [300, 230, 400, 100, 250, 360], R, 76, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['방법', '바꾼 자리', '핵심', '효과', '같은 갈래 (선택)'],
    ['FlexAttention (2024)', '변형 작성', 'score_mod · mask_mod · BlockMask', 'FAv2 대비 1.00~1.22배', 'ThunderKittens · TileLang'],
    ['FlashInfer (2025)', 'KV 구조 · 배정', 'BSR, CPU plan, persistent', 'ITL 13.89 → 8.63 ms', 'Hydragen · POD-Attention'],
    ['FlashMLA (2025)', 'decode 읽기', '공유 latent 576, head = 행', '3000 GB/s · 580 TFLOPS', '—'],
    ['NSA kernel (2025)', 'Q tile 묶음', 'GQA 그룹 head로 gather', '64k fwd FA2 대비 9.0배', 'FSA · MoBA'],
    ['DSA kernel (2025)', '읽을 token', 'FP8 indexer + top-k 2,048', '128K에서 core 1.6% (계산)', 'MiniMax Sparse Attention'],
    ['V4 CSA / HCA (2026)', 'KV 항목 수', '4:1 · 128:1 압축, vLLM fused 삽입', 'V3.2 대비 KV 10% · FLOPs 27%', '—'],
    ['FLA · DeltaNet (2023 · 24)', 'softmax 제거', 'chunk matmul + 상태, WY', '1K부터 FA2보다 빠름', 'Mamba-2 SSD · cuDNN FROST · Flash-GDN2']];
  slides.push({ part: 'p8', sub: '요약표 ② 범용화 · 변형 · linear', title: '2024년 이후 kernel은 변형을 생성하거나\n**모델 구조에 맞춰 읽을 바이트를** 줄였습니다', short: '요약표 ②', cues: [],
    foot: foot('효과 열은 각 방법 마지막 장의 원문 값(FlexAttention은 causal forward, FlashMLA는 H800). DSA만 계산값 ' + tex(String.raw`2048/131072 = 1.6\%`) + '.'),
    body: table(120, 352, [300, 200, 390, 340, 410], R, 70, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['방법', 'HBM 접근 (forward)', '저장하는 중간값', '병렬 단위', '남은 병목'],
    ['표준 구현', tex(String.raw`\Theta(Nd + N^2)`), 'S, P (' + tex(String.raw`N^2`) + ')', 'kernel마다', 'HBM 대역폭'],
    ['FlashAttention', tex(String.raw`\Theta(N^2d^2/M)`), 'O, m, ℓ', 'batch × head', '비matmul, 빈 SM'],
    ['FlashAttention-2', '같음', 'O, L', '× Q tile', 'Hopper 비동기 미사용'],
    ['Flash-Decoding', '같음 + 조각별 (o, L)', tex(String.raw`o_s,\ L_s`), '× KV 조각', '합산 kernel'],
    ['FA3 · FA4', '같음', 'O, L', 'warp 역할 분리', 'exp, SMEM'],
    ['FlashMLA (decode)', 'token당 1,152 B', '—', 'head = 행, KV split', '꺾임점 근처']];
  slides.push({ part: 'p8', sub: '비용 격자', title: 'HBM 접근은 FlashAttention에서 이미 줄었고\n**이후 세대는 병렬 단위와 남은 병목을** 바꿨습니다', short: '비용', cues: [],
    foot: foot('N: 시퀀스 길이, d: head 차원, M: SRAM 크기. FlashMLA 행은 BF16 latent 576차원.'),
    body: table(120, 352, [330, 360, 300, 320, 330], R, 76, 19, (i, j) => (i === 2 && j === 1) || (i === 3 && j === 3) || (i === 4 && j === 3) || (i === 5 && j === 4), .2) });
}
{
  const R = [['자리', 'kernel', '근거'],
    ['PyTorch FlexAttention', 'FA4 CuTeDSL backend (Hopper · Blackwell), Triton 대비 1.2~3.2배', ref('PyTorch 블로그', 'https://pytorch.org/blog/flexattention-flashattention-4-fast-and-flexible/') + ' 2026-03'],
    ['vLLM DeepSeek-V4', 'FlashMLA · FlashInfer + 압축 · RoPE · cache 삽입 fused kernel', ref('vLLM 블로그', 'https://vllm.ai/blog/2026-04-24-deepseek-v4') + ' 2026-04'],
    ['DeepSeek-V4.1 추론', 'FlashMLA sparse prefill · decode, FP8 · FP4 KV (SM100)', ref('FlashMLA README', 'https://github.com/deepseek-ai/FlashMLA') + ' 2026-09'],
    ['Ascend 950', 'FlashMLA fused norm · RoPE · attention kernel', ref('FlashMLA README', 'https://github.com/deepseek-ai/FlashMLA') + ' 2026-11'],
    ['DeepSeek-V3.2 추론', 'FlashMLA DSA sparse kernel, prefill 640 · decode 410 TFLOPS', ref('FlashMLA README', 'https://github.com/deepseek-ai/FlashMLA') + ' 2025-09'],
    ['DeepSeek MLA decode', 'FlashMLA 첫 공개: Hopper BF16, H800에서 3000 GB/s · 580 TFLOPS', ref('FlashMLA README', 'https://github.com/deepseek-ai/FlashMLA/blob/414a2f3eedeb5ad3c4a6e89d8641e059519cacc9/README.md') + ' 2025-02'],
    ['Blackwell 학습 · 추론', 'FlashAttention-4, cuDNN 9.13 대비 최대 1.3배', 'FA4 논문 2026, arXiv:2603.05451'],
    ['linear attention 계열', ref('fla 라이브러리', 'https://github.com/fla-org/flash-linear-attention') + ' (FlashLinearAttention의 Triton kernel)', 'GLA 논문 2023, arXiv:2312.06635']];
  slides.push({ part: 'p8', sub: '2026 채택 현황', title: '2026년에는 FA4가 PyTorch에, FlashMLA · FlashInfer가\n**vLLM의 V4 서빙에** 들어갔습니다', short: '2026 채택', cues: [],
    body: table(120, 352, [360, 880, 400], R, 62, 19, (i, j) => j === 1 && (i === 1 || i === 2), .2) });
}
{
  const C = [['세대마다 다시 짬', 'FA3는 WGMMA(Hopper), FA4는 TMEM · 2-CTA(Blackwell)에 묶임', 'FA4 원문 benchmark에서 FA3는 B200에서 실행되지 않습니다'],
    ['근사의 학습 영향', 'exp 다항식 · 조건부 rescale · FP8', 'FA3는 대규모 학습 영향을 다음 일로 남겼고, FA4는 kernel 단위 정확도만 보고합니다'],
    ['범용 경로의 격차', 'FlexAttention은 Hopper에서 FA3 처리량의 약 60%(처음 발표 때 약 80%)', 'Blackwell FA4 경로는 block을 256 × 128 단위로만 건너뜁니다']];
  slides.push({ part: 'p8', sub: '한계와 다음 계보', title: '세대마다 다시 짜는 kernel, 근사의 학습 영향,\n**범용 경로의 성능 격차가** 숙제로 남습니다', short: '한계',
    cues: [],
    foot: foot('범용 경로 카드의 두 값은 FlexAttention 논문이 아니라 ' + ref('PyTorch 블로그 "FlexAttention + FlashAttention-4: Fast and Flexible"', 'https://pytorch.org/blog/flexattention-flashattention-4-fast-and-flexible/') + '(2026-03-05)의 값.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 420, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 23, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:236px;border-top:1.5px solid var(--line)"></div>' + inner(34, 258, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, head: '다음으로' }, inner(40, 76, 1600, 23, '같은 decode 대역폭 문제를 token을 여러 개 미리 써서 푸는 <b class="g">speculative decoding</b>은 별도 계보 deck에서 다룹니다', 'b5')) });
}
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [], body: el({ cls: 'end-t' }, '끝') });
window.DECK = { parts: PARTS, slides };
