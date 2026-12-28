/* Looped Transformer deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 표기: h^{(r)} = f_θ(h^{(r−1)}, e), r = 1..R. prelude P · core f_θ · coda C, halting 확률 λ_r · p_r.
 * 모든 방법 장은 같은 "깊이 × token 격자"(세로 반복 r, 가로 예시 token 6개, 칸 색 = 그 token이 그 반복을 지나는가)와
 * 같은 "블록 스택 그림"(고유 가중치 블록 대 같은 색 블록 + 되돌이 화살표)을 쓰고, KV는 "회차 × 문맥" 막대로 그린다.
 * 그림의 초록(g)은 바로 앞 방법에 없던 칸이고, 호박색(am)은 막힌 지점(비용 · 실패)이다.
 * 계보도의 갈래 색: halting 호박색, 공유 검정, 사전학습 LM의 재귀 파랑, test-time 깊이 초록. */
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
/* 작은 비용 카드: rows [항목, 이전, 이 방법], 바뀐 칸은 초록 */
const COST = (x, y, w, head, rows, d) => cardS({ x, y, w, h: 96 + rows.length * 46, d: d == null ? .5 : d, head }, rows.map((r, i) => inner(28, 86 + i * 46, w * .42, 18, r[0], 'b7 m') + inner(28 + w * .42, 86 + i * 46, w * .25, 19, r[1], 'b5') + inner(28 + w * .68, 86 + i * 46, w * .3, 19, r[2], 'b5 g')).join(''));

/* 행렬 크기 라벨 색: 같은 크기 기호는 같은 색(tools/deck-common.js 참고) */
const DIMC = { 'V': '#0a84ff', 'H': '#ff9f0a', 'E': '#30d158' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Origins' },
  { id: 'p3', tag: 'PART 3', name: 'Recursion' },
  { id: 'p4', tag: 'PART 4', name: 'Test-time' },
  { id: 'p5', tag: 'PART 5', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];

/* ---------- 이 deck의 부품 ---------- */
const CC = (c) => (c === NEW ? 'g' : c === SUB ? 'amber' : c === BLUE ? 'blue' : 'ink');
/* 예시 문장 token 6개 */
const TOK = ['The', 'cat', 'sat', 'on', 'the', 'mat'];
/* 깊이 × token 격자: 세로 = 반복 r(위에서 아래로 1..R), 가로 = token.
 * on(r, j)가 null이면 그 token은 그 반복을 지나지 않는다(점선 빈 칸), 객체면 {c 색, v 농도, t 칸 글자} */
const GRID = (x0, y0, R, on, o) => { o = o || {}; const cw = o.cw || 64, ch = o.ch || 44, toks = o.toks || TOK; let s = '';
  if (o.lab) s += ML(x0 - (o.lx || 0), y0 - 44, [].concat(o.lab), { a: 'start', z: o.lz || 17, b: 800, c: o.lc || 'mute' });
  toks.forEach((t, j) => { s += T(x0 + j * cw + cw / 2, y0 - 12, t, { z: o.tz || 16, b: 700, c: 'mute' }); });
  for (let r = 1; r <= R; r++) { const y = y0 + (r - 1) * ch;
    s += T(x0 - 10, y + ch / 2 + 5, (o.rl == null ? 'r = ' : o.rl) + r, { a: 'end', z: o.rz || 15, b: 700, c: 'mute' });
    toks.forEach((_, j) => { const q = on(r, j), x = x0 + j * cw;
      s += q ? cell(x, y, cw, ch, q.v == null ? .7 : q.v, q.t == null ? null : q.t, q.c || NEW)
        : '<rect x="' + x + '" y="' + y + '" width="' + (cw - 2) + '" height="' + (ch - 2) + '" rx="3" style="fill:none;stroke:var(--soft2);stroke-width:1.5;stroke-dasharray:4 3"/>'; }); }
  return s; };
/* 블록 스택 그림: bl[0]이 맨 아래. 블록 = [라벨(글자 · TeX 배열), 테두리 색, 채움].
 * loop = [아래 블록, 위 블록, 라벨, 색]이면 오른쪽에 위 블록 출력 → 아래 블록 입력의 되돌이 화살표 */
const STK = (x, y, w, bh, bl, loop, o) => { o = o || {}; const gap = o.gap == null ? 8 : o.gap, n = bl.length, Yb = (i) => y + (n - 1 - i) * (bh + gap); let s = '';
  bl.forEach((b, i) => { s += B(x, Yb(i), w, bh, b[1] || 'var(--soft2)', b[2] || 'var(--soft)', 8) + ML(x + w / 2, Yb(i) + bh / 2 + 6, [].concat(b[0]), { z: o.z || 17, b: 700 }); });
  if (loop) { const c = loop[3] || NEW, ty = Yb(loop[1]) + bh * .3, by = Yb(loop[0]) + bh * .7, rx = x + w + 28;
    s += L(x + w, ty, rx, ty, 'stroke:' + c + ';stroke-width:3') + L(rx, ty, rx, by, 'stroke:' + c + ';stroke-width:3') + AR(rx, by, x + w + 2, by, c, 3)
      + ML(rx + 10, (ty + by) / 2 + 7, [].concat(loop[2]), { a: 'start', z: o.lz || 18, b: 800, c: CC(c) }); }
  return s; };
/* KV 막대: rows = [라벨, 저장 길이(문맥 대비 비율), 색, 오른쪽 글자, 시작 위치 비율]. 가로 = 문맥 위치 */
const KVR = (x, y, w, rows, o) => { o = o || {}; const rh = o.rh || 34, gp = o.gp || 12; let s = '';
  rows.forEach((r, i) => { const yy = y + i * (rh + gp);
    s += T(x - 12, yy + rh / 2 + 6, r[0], { a: 'end', z: o.z || 16, b: 700, c: 'mute' })
      + '<rect x="' + x + '" y="' + yy + '" width="' + w + '" height="' + rh + '" rx="4" style="fill:none;stroke:var(--soft2);stroke-width:1.5;stroke-dasharray:4 3"/>'
      + (r[1] > 0 ? '<rect x="' + (x + w * (r[4] || 0)).toFixed(1) + '" y="' + yy + '" width="' + Math.max(5, w * r[1]).toFixed(1) + '" height="' + rh + '" rx="4" style="fill:' + r[2] + ';fill-opacity:.75"/>' : '')
      + (r[3] ? T(x + w + 14, yy + rh / 2 + 6, r[3], { a: 'start', z: o.z || 16, b: 800, c: CC(r[2]) }) : ''); });
  return s; };
/* 설명 카드: 머리글 없이 [소제목, 본문] 묶음을 가로줄로 나눠 쌓는다 */
const LC = (x, y, w, h, items, d, head) => cardS({ x, y, w, h, d: d == null ? .4 : d, cls: 'gl', head }, items.map((it, i) => { const t = (head ? 84 : 26) + i * it[2];
  return (i ? hr(t - 18) : '') + inner(30, t, w - 60, 17, it[0], 'b8 g') + inner(30, t + 30, w - 60, it[3] || 19, it[1], 'b5'); }).join(''));

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * looped 모델의 forward 한 번: embedding → prelude(점선) → 공유 블록 → halting · exit → coda(점선) → 출력, 위의 고리가 반복. 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  emb: [20, 250, 150, 40, 'embedding', [2]], pre: [200, 250, 130, 40, 'prelude', [4], 1], core: [370, 250, 170, 40, 'shared block θ', [2, 3, 4]],
  halt: [610, 250, 160, 40, 'halting · exit', [2, 3, 4]], coda: [810, 250, 130, 40, 'coda', [4], 1], out: [980, 250, 140, 40, 'output'],
  inject: [200, 170, 150, 40, 'input re-inject', [4], 1], rep: [490, 170, 150, 40, 'repeat × R', [4]],
  lora: [370, 350, 170, 40, 'per-loop LoRA', [3], 1], kv: [610, 350, 160, 40, 'per-loop KV', [3, 4]] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~4: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Halting · sharing', 'halting, shared block, split embedding'], [3, 'PART 3 Recursion in LMs', 'pretrained shared block, per-token depth'], [4, 'PART 4 Test-time depth', 'prelude · core · coda, loop count, loop KV']],
  2: [['ACT', ['halt'], 'cumulative halting prob. sets steps'], ['Universal Transformer', ['core', 'halt'], 'shared block over depth, per-position ACT'], ['ALBERT', ['emb', 'core'], 'factorized embedding, all layers shared'], ['PonderNet', ['halt'], 'models the exact halting probability']],
  3: [['Relaxed Recursive', ['core', 'lora'], 'pretrained init, per-loop LoRA'], ['Mixture-of-Recursions', ['halt', 'kv'], 'router picks per-token depth, saves KV']],
  4: [['Huginn', ['pre', 'inject', 'coda', 'rep'], 'prelude · core · coda, input re-injection'], ['Retrofitted Recurrence', ['core'], 'a pretrained layer group becomes the core'], ['Ouro', ['halt', 'kv'], 'exit distribution · Q-exit, last-step KV'], ['PLT', ['rep', 'kv'], 'overlap other tokens’ loops in one forward'], ['GLM-5.4', ['core', 'rep'], 'run the middle 28 layers of a base twice']] };
/* 고정 선: 가운데 줄이 forward, 위 고리가 반복(halting · exit에서 공유 블록으로), 아래는 반복마다 붙는 LoRA와 KV */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'),
    dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(0, 96, 1250, 340, 'var(--line)', 'var(--soft)', 16) + T(16, 122, 'one forward pass of a looped model', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [[170, 199], [330, 369], [540, 609], [770, 809], [940, 979]].map(([a, b]) => ar(a, 270, b, 270)).join('')
    + ln(690, 250, 690, 190) + ar(690, 190, 641, 190) + ln(490, 190, 455, 190) + ar(455, 190, 455, 249) + dl(350, 190, 455, 190) + dl(95, 250, 95, 190) + dl(95, 190, 199, 190)
    + ar(455, 350, 455, 291) + ln(520, 290, 520, 315) + ln(520, 315, 690, 315) + ar(690, 315, 690, 349); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1290, ny: 330, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s papers, number = PART that changed it. Dashed cells exist only in some methods.', 'Green border = cell changed by this PART’s papers, number = paper on the right, faded text = cell changed in another PART. Dashed cells exist only in some methods.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Looped Transformer', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'font-size:132px' }, 'Looped Transformer')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From ACT · Universal Transformer to Ouro · PLT · GLM-5.4 · 3 branches') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Halting', 'ACT → PonderNet → Ouro', 'Who stops: accumulated halting probability sets steps per token, moving from a geometric prior to a uniform-prior exit gate'],
    ['Sharing', 'UT · ALBERT → Relaxed Recursive → MoR', 'What is shared: from full sharing to folding a pretrained model and relaxing with LoRA, or learning per-token depth with a router'],
    ['Test-time depth', 'Huginn → Retrofitted · Ouro · GLM-5.4', 'How many loops: add loops at inference, and retrofit pretrained models to avoid training from scratch. Ouro attributes the gain to manipulation skill'],
    ['Serving cost', 'PLT · GLM-5.4', 'How KV is kept: loops multiply latency · KV by R, so the first loop’s KV is shared and only a window is new']];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Looping one block decouples parameters from depth;\neach branch changed **halting · sharing · loops · KV**', short: 'Conclusion', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + i * 425, y: 360, w: 405, h: 560, d: .2 + i * .1, cls: i === 3 ? 'gl' : '', head: k[0] },
      inner(28, 96, 350, 23, k[1], 'b8') + hr(300) + inner(28, 324, 350, 21, k[2], i === 3 ? 'b7 g' : 'b5 m'))).join('') });
}
/* 동기 ①: 층마다 고유 가중치(깊이 = 파라미터)와 모든 token이 같은 깊이 */
{
  const TH = [tex(String.raw`\theta_1`), tex(String.raw`\theta_2`), tex(String.raw`\theta_3`), tex(String.raw`\theta_4`), tex(String.raw`\theta_5`), tex(String.raw`\theta_6`)];
  const PC = ['var(--ink)', SUB, BLUE, 'var(--mute)', SUB, BLUE];
  const th = tex(String.raw`\theta`);
  let s = T(110, 30, 'Transformer: 6 weight sets', { z: 19, b: 800, c: 'amber' }) + T(440, 30, 'loop: 1 weight set, 6 times', { z: 19, b: 800, c: 'g' })
    + STK(10, 60, 200, 46, TH.map((t, i) => [['layer ' + (i + 1) + '  ', t], PC[i], 'var(--soft)']), null, { gap: 10 })
    + STK(330, 60, 200, 46, TH.map(() => [['same block  ', th], NEW, 'var(--gs)']), [0, 5, '×6', NEW], { gap: 10 })
    + T(110, 410, 'depth 6 = 6× parameters', { z: 18, b: 700, c: 'amber' }) + T(430, 410, 'depth 6 = 1× parameters', { z: 18, b: 700, c: 'g' });
  s += GRID(740, 110, 6, () => ({ c: SUB, v: .62 }), { lab: 'depth × token: cell = that token passes that layer', lx: 70, rl: 'L' }) + T(932, 440, 'all 6 tokens pass all 6 layers', { z: 18, b: 800, c: 'amber' });
  slides.push({ part: 'p1', sub: 'Why it matters ① depth is tied to parameters', short: 'Motivation: depth = params',
    title: 'With distinct weights per layer, more depth means more\nparameters, and **every token goes equally deep**', cues: [],
    foot: foot(paper('Attention Is All You Need', 2017, '1706.03762') + ' §3.1 (base N = 6, distinct weights per layer). Quote: Universal Transformer, arXiv:1807.03819 §1. The grid uses 6 tokens of an example sentence.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'What does more depth cost?' }, svk(30, 80, 1120, 470, 1, s))
      + LC(1325, 352, 475, 588, [['depth = parameters', 'An N-layer Transformer has N weight sets, so doubling depth doubles parameters', 150],
        ['Same depth for all tokens', 'Easy and hard tokens alike pass all N layers; compute cannot adapt to the input', 170],
        ['What UT pointed out', '"the Transformer with its fixed stack of distinct layers <b class="am">foregoes RNNs\' inductive bias</b> towards learning iterative or recursive transformations"', 200, 18]]) });
}
/* 동기 ②: loop R회로 얻는 것과 내는 것 */
{
  const R = 4, rows = [['effective depth', R, NEW, '4×'], ['parameters', 1, NEW, '1×'], ['FLOPs / token', R, SUB, '4×'], ['KV cache', R, SUB, '4×'], ['decode latency', R, SUB, '4×']];
  const X1 = 280 + 640 / 4.4;
  let s = T(0, 20, 'multiples relative to R = 1 (one pass), example R = 4', { a: 'start', z: 18, b: 800, c: 'mute' })
    + L(X1, 44, X1, 430, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:5 4') + T(X1, 452, 'R = 1', { z: 15, b: 700, c: 'mute' });
  rows.forEach((r, i) => { s += hb(280, 56 + i * 74, 640, 44, r[1], 0, 4.4, r[2], r[0], r[3]); });
  s += T(0, 448, 'gain (green) · cost (amber)', { a: 'start', z: 17, b: 700, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Why it matters ② what a loop gains and costs', short: 'Motivation: gains · costs',
    title: 'R loops multiply depth by R at fixed parameters, but\n**FLOPs · KV · decode latency also grow R×**', cues: [],
    foot: foot('Example: one block looped R = 4 times, KV stored separately per loop, loops computed in order (multiples computed by hand). Measured: arXiv:2510.24824 Table 2 (Seed-MoE 680M/13B, batch 4), arXiv:2510.25741 Table 14.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Looping the same block 4 times multiplies what, by how much?' }, svk(60, 84, 1060, 470, 1, s))
      + LC(1325, 352, 475, 588, [['Measured: PLT’s vanilla loop-2', 'Seed-MoE 680M/13B, batch 4: decode latency <b class="am">4.8 → 9.4 ms</b>, KV 280M → 560M', 160],
        ['Measured: Ouro 1.4B (T = 4)', 'KV per loop makes the cache 4× (Full); keeping only the last loop’s gives 1×', 160],
        ['So', '<b class="g">What is held equal</b> (parameters · FLOPs · latency) changes the conclusion', 160]]) });
}
/* 계보도: 열 = 갈래(halting · 공유 · 공유 · test-time 셋), 줄은 대략 연도순. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 점선 상자는 다른 곳(외부 · 다른 갈래 · 일반명사 · 이름 없는 선행 연구)에서 온 문제, 회색 화살표는 "채택"(연결 판정에서 뺌).
 * UT → Huginn, Ouro → PLT, Retrofitted · PLT → GLM-5.4 실선은 그리지 않는다(인용 없음 · related work만) */
{
  const X = [0, 282, 564, 846, 1128, 1410], W = 262, H = 40, P = 58, Yr = (r) => 4 + r * P;
  const ST = { ha: [SUB, 'var(--soft)'], sh: ['var(--ink)', 'var(--soft)'], pr: [BLUE, 'var(--bs)'], tt: [NEW, 'var(--gs)'], st: ['var(--mute)', 'var(--soft)'] };
  const N = {}, node = (id, c, r, name, sub, k) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 18, name, { z: 16.5, b: 800 }) + T(x + W / 2, y + 35, sub, { z: 12.5, b: 500, c: 'mute' }); };
  const tag = (id, c, r, a, b) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, 'var(--mute)', 'none', 10, true) + T(x + W / 2, y + 17, a, { z: 13, b: 800, c: 'mute' }) + T(x + W / 2, y + 34, b, { z: 12.5, b: 600, c: 'mute' }); };
  let s = [['TF', 1, 0, 'Transformer', '2017 · distinct layers (origin)', 'st'], ['AC', 0, 1, 'ACT', '2016 · cum. halting + ponder cost', 'ha'],
    ['UT', 1, 2, 'Universal Transformer', '2018 · shared block + per-pos. ACT', 'sh'], ['AL', 2, 2, 'ALBERT', '2019 · all layers shared', 'sh'],
    ['PN', 0, 4, 'PonderNet', '2021 · halt prob. + geometric prior', 'ha'], ['RR', 1, 5, 'Relaxed Recursive', '2024 · fold pretrained model + LoRA', 'pr'],
    ['MR', 1, 7, 'Mixture-of-Recursions', '2025 · per-token depth router', 'pr'], ['HU', 3, 2, 'Huginn', '2025 · prelude · core · coda', 'tt'],
    ['RE', 3, 5, 'Retrofitted Recurrence', '2025 · loop a pretrained layer group', 'tt'], ['OU', 4, 5, 'Ouro', '2025 · 7.7T token + exit gate', 'tt'],
    ['PL', 5, 5, 'Parallel Loop Transformer', '2025 · overlapped loops + KV sharing', 'tt'], ['GL', 5, 8, 'GLM-5.4', '2026 · base 28 layers, twice', 'tt']].map((a) => node.apply(null, a)).join('');
  s += tag('tR', 0, 0, 'RNN (external)', 'compute fixed in advance') + tag('tB', 2, 1, 'scaling BERT (external)', 'GPU/TPU memory · comm limits') + tag('tC', 3, 1, 'CoT (other branch)', 'reasoning must be put into tokens')
    + tag('tV', 5, 4, 'vanilla loop (generic)', 'latency · KV scale with loops') + tag('tG', 5, 7, 'unnamed prior work', 'from-scratch looped < unshared');
  const EL = (x, y, t, a, c) => ML(x, y, [].concat(t), { a: a || 'start', z: 13, b: 700, c: c || 'mute' });
  const ax = (id) => N[id].x + 34, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, mid = (r) => Yr(r) + H / 2 + 5;
  const sl = (c, w) => 'stroke:' + c + ';stroke-width:' + (w || 2.2);
  const V = (a, b, c, lab, ly, lc) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + (lab ? EL(ax(a) + 10, ly, lab, 'start', lc) : '');
  const D = (a, b) => L(ax(a), bot(a), ax(b), N[b].y - 9, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(ax(b), N[b].y - 10, ax(b), N[b].y - 1, 'var(--mute)', 2);
  const GR = 'var(--soft2)', lane = Yr(8) + H / 2, ox = N.OU.x + 70;
  const e = D('tR', 'AC') + D('tB', 'AL') + D('tC', 'HU') + D('tV', 'PL') + D('tG', 'GL')
    + V('TF', 'UT', 'var(--ink)', 'no loop bias · no length gen.', mid(1), 'ink')
    + L(X[0] + W - 40, bot('AC'), X[0] + W - 40, cy('UT'), sl(GR)) + AR(X[0] + W - 40, cy('UT'), N.UT.x - 1, cy('UT'), GR, 2.2) + EL(X[0] + W - 50, mid(2), 'adopted: per-position halting', 'end')
    + AR(N.UT.x + W, cy('UT'), N.AL.x - 1, cy('UT'), GR, 2.2) + B(N.AL.x + 10, Yr(3) + 6, 196, 28, 'var(--soft2)', 'var(--soft)', 14) + T(N.AL.x + 108, Yr(3) + 25, 'adopted (UT): layer sharing', { z: 13, b: 700, c: 'mute' }) + AR(N.AL.x + 108, Yr(3) + 6, N.AL.x + 108, bot('AL') + 1, GR, 2.2)
    + V('AC', 'PN', SUB, 'sensitive to τ · discontinuous ponder cost', mid(3), 'amber')
    + V('UT', 'RR', BLUE, 'UT · ALBERT: limited in LLMs · small, from scratch', mid(4), 'blue')
    + L(N.AL.x + W - 30, bot('AL'), N.AL.x + W - 30, cy('RR'), sl(BLUE)) + L(N.AL.x + W - 30, cy('RR'), N.RR.x + W + 8, cy('RR'), sl(BLUE)) + AR(N.RR.x + W + 10, cy('RR'), N.RR.x + W + 1, cy('RR'), BLUE, 2.2)
    + V('RR', 'MR', BLUE, 'per-depth KV kept · same depth for all tokens', mid(6), 'blue')
    + V('HU', 'RE', NEW, '800B from-scratch cost · slow training', mid(3), 'g')
    + L(N.HU.x + W, cy('HU'), ox, cy('HU'), sl(NEW)) + AR(ox, cy('HU'), ox, N.OU.y - 1, NEW, 2.2) + EL(ox + 10, mid(3), 'proof-of-concept · small scale', 'start', 'g')
    + L(ax('PN'), bot('PN'), ax('PN'), lane, sl(SUB)) + L(ax('PN'), lane, ox, lane, sl(SUB)) + AR(ox, lane, ox, bot('OU') + 1, SUB, 2.2) + EL(ax('PN') + 10, lane - 8, 'geometric prior biases to early exit (per Ouro, weak link)', 'start', 'amber');
  const LG = [['ha', 'halting'], ['sh', 'sharing'], ['pr', 'pretrained recursion'], ['tt', 'test-time depth']];
  const ly = Yr(9) + 22;
  const lg = LG.map((g, i) => B(i * 250, ly, 26, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(36 + i * 250, ly + 18, g[1], { a: 'start', z: 16, b: 600 })).join('')
    + B(1000, ly, 26, 22, 'var(--mute)', 'none', 6, true) + T(1036, ly + 18, 'dashed: external · other branch · unnamed', { a: 'start', z: 16, b: 600 })
    + T(0, ly + 50, 'Same direction (no citation): GLM-5.4’s base retrofit matches Retrofitted and its first-loop KV sharing + window matches PLT, but it cites only UT by name · PLT and Ouro do not cite each other', { a: 'start', z: 17, b: 600, c: 'ink' })
    + T(0, ly + 78, 'Selected papers in the same branch · halting · sharing: Subformer · Takase & Kiyono · Sparse UT · MoEUT · Think-at-Hard · AdaPonderLM\u2003\u2003recursion: Mixture-of-Depths (routing source)', { a: 'start', z: 17, b: 500, c: 'mute' })
    + T(0, ly + 104, 'test-time: ETD · Parcae · LoopFormer · Hyperloop · Nanbeige4.2 · LoopCoder-v2\u2003looped MoE: Loopie · SMELT · HySparse2 · LoopTitan\u2003serving: TALA · LoopVQ · LoopSpec · MixLoop · LoopServe', { a: 'start', z: 17, b: 500, c: 'mute' })
    + T(0, ly + 130, 'gray: adopted (method used as is; not counted as a link)', { a: 'start', z: 17, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each paper solves the limit left by the last (arrow labels):\n**halting · sharing · recursion · test-time depth**', short: 'Lineage map', cues: [],
    body: svg(124, 312, 1680, 724, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const th = tex(String.raw`\theta`);
  const m1 = STK(20, 10, 170, 34, [['P', 'var(--mute)'], [['core ', th], NEW, 'var(--gs)'], [['core ', th], NEW, 'var(--gs)'], ['C', 'var(--mute)']], [1, 2, '× R', NEW], { gap: 6, z: 15, lz: 16 });
  const m2 = GRID(60, 30, 4, () => ({ v: .7 }), { cw: 44, ch: 30, tz: 13, rz: 13 });
  const H2 = [2, 4, 1, 3, 1, 4], m3 = GRID(60, 30, 4, (r, j) => (r <= H2[j] ? { v: r === H2[j] ? .85 : .45, c: SUB } : null), { cw: 44, ch: 30, tz: 13, rz: 13 });
  const m4 = KVR(110, 10, 150, [['per loop', 1, SUB, '× R'], ['last only', 1, NEW, '× 1'], ['loop 1 + w', .14, NEW, '+ window', .86]], { rh: 26, gp: 12, z: 14 });
  const K = [['What is shared', 'one block for all (UT · ALBERT), group + per-loop LoRA (Relaxed), middle layers only (Huginn · GLM-5.4)', m1, 250],
    ['How many loops (R)', 'fixed (UT · GLM-5.4), sampled in training (Huginn mean 32), up to 4 (Ouro)', m2, 160],
    ['Who stops', 'accumulate halting probability (ACT), stopping distribution (PonderNet · Ouro), router (MoR)', m3, 160],
    ['How KV is kept', 'per loop, last loop only (Ouro), first loop shared + window (PLT · GLM-5.4)', m4, 300]];
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'Every method is one shared block looped, read by\n**four slots: sharing · loop count · halting · KV**', short: 'Unified notation', cues: [],
    foot: foot('P: prelude (early layers), C: coda (late layers), e: input embedding (when re-injected every loop, as in Huginn), ' + tex(String.raw`\lambda_r`) + ': conditional probability of stopping at loop r. The grid uses 6 example tokens and 4 loops. Halt cells (dark) are example values.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 190, d: .2, cls: 'gl', head: 'State at loop r' }, '<div class="abs nw" style="left:60px;top:90px;font-size:31px">' + KT(tex(String.raw`h^{(0)} = P(x),\quad h^{(r)} = \class{g}{f_\theta}\big(h^{(r-1)},\, e\big),\ \ r = 1, \dots, R,\quad y = C\big(h^{(R)}\big),\quad p_r = \lambda_r \textstyle\prod_{j<r}(1-\lambda_j)`)) + '</div>')
      + K.map((k, i) => cardS({ x: 120 + i * 425, y: 566, w: 405, h: 374, d: .35 + i * .08, cls: i === 3 ? 'gl' : '', head: k[0] }, inner(24, 80, 357, 18, k[1], 'b5')
        + svk(24, 190, k[3] + 120, 170, 1, k[2]))).join('') });
}

mapSlide(MAPCFG, 'p1', 0, 'This deck’s papers change, in one forward pass,\n**the shared block, halting and repetition**', 'Structure map');

/* ---------- PART 2 halting · 공유 원조 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'The halting · sharing branch **shares the block**\nand learns when to stop', 'Origins map');
drv({ part: 'p2', sub: 'ACT: derivation', short: 'ACT derivation', steps: 3,
  title: 'RNNs fix compute per input in advance, so ACT\n**learns when to stop by accumulating halting probability**',
  head: 'How to set the number of steps differentiably, without sampling?',
  rows: [[tex(String.raw`h_t^n = \sigma\big(W_h s_t^n + b_h\big),\qquad N(t) = \min\Big\{n' : \textstyle\sum_{n=1}^{n'} h_t^n \ge 1-\epsilon\Big\}\quad \underbrace{\epsilon = 0.01}_{\text{allows stopping in one step}}`), 0, 130],
    [tex(String.raw`R(t) = 1 - \textstyle\sum_{n<N(t)} h_t^n,\qquad p_t^n = \begin{cases} \class{g}{R(t)} & n = N(t) \\ h_t^n & n < N(t)\end{cases}`), 1, 130],
    [tex(String.raw`s_t = \class{g}{\textstyle\sum_{n} p_t^n\, s_t^n}\qquad \underbrace{\text{average without sampling (mean-field)}}_{\text{same for output } y_t}`), 2, 110],
    [tex(String.raw`\hat{\mathcal L} = \mathcal L + \tau\,\textstyle\sum_t \rho_t,\quad \rho_t = \class{am}{N(t)} + R(t)\quad \underbrace{N(t) \le M = 100}_{\text{cap}}`), 3, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'With RNNs "it remains necessary for the experimenter to <b class="am">decide a priori</b> on the amount of computation allocated to a particular input"; Self-Delimiting NNs have no gradient w.r.t. halting time; with stochastic halting "sampling noise will rapidly accumulate"'],
    ['i', '<b class="g">Averaging (mean-field)</b> states and outputs by per-step halting probability learns a differentiable "number of thoughts" without sampling ("with no need for stochastic gradient estimates")']],
  foot: foot(paper('Adaptive Computation Time for Recurrent Neural Networks', 2016, '1603.08983') + ' §1, §2 eqs. (5)–(13). τ: time penalty (weight of compute vs error).') });
{
  /* 예시 halting 확률: token마다 h^n을 1 − ε(0.99)까지 쌓고 마지막 단계에 remainder R을 준다 */
  const HH = [[.995], [.4, .7], [.2, .3, .3, .5], [.6, .5], [.995], [.3, .4, .5]];
  const PP = HH.map((h) => { let c = 0; const p = []; for (let n = 0; n < h.length; n++) { if (c + h[n] >= .99 || n === h.length - 1) { p.push(1 - c); break; } p.push(h[n]); c += h[n]; } return p; });
  const RHO = PP.map((p) => p.length + p[p.length - 1]);
  let s = GRID(90, 70, 4, (r, j) => (r <= PP[j].length ? { c: r === PP[j].length ? NEW : SUB, v: .25 + .6 * PP[j][r - 1], t: PP[j][r - 1].toFixed(2) } : null), { cw: 92, ch: 56, lab: 'cell = weight p of that step (green: remainder R of the last step)' })
    + TOK.map((_, j) => T(90 + j * 92 + 46, 70 + 4 * 56 + 34, RHO[j].toFixed(1), { z: 19, b: 800, c: RHO[j] > 3 ? 'amber' : 'ink' })).join('') + T(80, 70 + 4 * 56 + 34, 'ρ = N + R', { a: 'end', z: 16, b: 800, c: 'mute' });
  /* 오른쪽: 'sat'의 누적 halting 확률(시간축 = 단계 n) */
  const h = HH[2], X = (n) => 70 + (n - .5) * 80, Y = (v) => 40 + 260 - v / 1.4 * 260;
  let c = 0, g = L(40, Y(.99), 400, Y(.99), 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 4') + T(44, Y(.99) - 8, '1 − ε = 0.99', { a: 'start', z: 15, b: 700, c: 'mute' });
  h.forEach((v, i) => { const top = Math.min(1, c + v), last = i === h.length - 1, val = last ? 1 - c : v;
    g += '<rect x="' + (X(i + 1) - 26) + '" y="' + Y(c + val).toFixed(1) + '" width="52" height="' + (Y(c) - Y(c + val)).toFixed(1) + '" rx="3" style="fill:' + (last ? NEW : SUB) + ';fill-opacity:.75"/>'
      + '<rect x="' + (X(i + 1) - 26) + '" y="' + Y(c).toFixed(1) + '" width="52" height="' + (Y(0) - Y(c)).toFixed(1) + '" rx="3" style="fill:var(--soft2);fill-opacity:.6"/>'
      + T(X(i + 1), Y(c + val) - 8, (last ? 'R = ' : '') + val.toFixed(1), { z: 15, b: 800, c: last ? 'g' : 'amber' }) + T(X(i + 1), 330, 'n = ' + (i + 1), { z: 15, b: 700, c: 'mute' }); c = top; });
  g += L(40, Y(0), 400, Y(0), 'stroke:var(--mute);stroke-width:1.5') + T(40, 20, 'cumulative probability of "sat" (axis = step)', { a: 'start', z: 16, b: 800, c: 'mute' });
  slides.push({ part: 'p2', sub: 'ACT: cumulative halting and remainder', short: 'ACT figure',
    title: 'Stopping when cumulative halting passes 1 − ε\n**sets a different, differentiable step count per token**', cues: [],
    foot: foot('Example: halting values h chosen per token and computed by hand. "sat" has h = 0.2, 0.3, 0.3, 0.5; after cumulative 0.8 the next step passes 1 − ε, so N = 4, R = 1 − 0.8 = 0.2, ρ = 4 + 0.2. "The" has ' + tex(String.raw`h^1 \ge 0.99`) + ', so N = 1, R = 1, ρ = 2.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'How many steps per token, and how are step states mixed?' }, svk(70, 90, 760, 380, 1.3, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, head: 'One token, step by step' }, svk(10, 90, 440, 350, 1, g) + inner(30, 460, 415, 18, 'N is an integer with no gradient, so ACT reduces only R and ignores the discontinuity', 'b5 m')) });
}
{
  const g = T(0, 20, 'error rate (bars = approximate values from the text)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + T(0, 66, 'parity 64 bits (random 50%)', { a: 'start', z: 18, b: 800 }) + hb(300, 82, 600, 38, 40, 0, 50, SUB, 'no ACT', 'about 40%') + hb(300, 128, 600, 38, 5, 0, 50, NEW, 'ACT, τ ≤ 0.03', 'under 5%')
    + T(0, 214, 'logic (sequence error rate)', { a: 'start', z: 18, b: 800 }) + hb(300, 230, 600, 38, 20, 0, 50, SUB, 'no ACT', 'about 0.2') + hb(300, 276, 600, 38, .4, 0, 50, NEW, 'ACT, τ ≤ 0.01', 'near 0')
    + T(0, 362, 'sort', { a: 'start', z: 18, b: 800 }) + hb(300, 378, 600, 38, 12, 0, 50, SUB, 'no ACT', 'about 12%') + hb(300, 424, 600, 38, 6, 0, 50, NEW, 'best τ', 'about 6% (about 9× compute)');
  evid({ part: 'p2', sub: 'ACT: evidence', short: 'ACT evidence',
    title: 'On parity, error is about 40% without ACT\nand **falls below 5% at τ ≤ 0.03**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Adding ACT to the same RNN (mean of 20 nets per τ)' }, svk(60, 80, 1040, 470, .98, g)),
    nar: [['e', 'Controlled comparison (ACT on/off, 20 nets per τ): parity 64 bits mean error <b class="am">about 40%</b> without ACT (random 50%), <b class="g">under 5%</b> at τ ≤ 0.03. logic about 0.2 → near 0, sort about 12% → about 6% (about 9× compute). Little gain on Wikipedia character prediction'],
      ['l', '"the behaviour of the network is quite sensitive to its value [τ], and it is not obvious how to choose a good value", "The ponder costs ρt are discontinuous … In practice we simply ignore the discontinuities". PonderNet picks this up as "notably unstable and sensitive to the choice of a hyper-parameter"']],
    foot: foot(paper('Adaptive Computation Time', 2016, '1603.08983') + ' §3.1 Fig.4, §3.2 Fig.8, §3.4 Fig.17 · 18, §3.5, §2.1, §2.2. Exact values appear only in figures; bars are approximate values from the text and start at 0. Follow-up: arXiv:2107.05407 §1.') });
}
drv({ part: 'p2', sub: 'Universal Transformer: derivation', short: 'UT derivation', steps: 3,
  title: 'A fixed stack fails to copy inputs longer than training,\nso UT **loops one shared block along depth**',
  head: 'How to repeat the same block per position instead of stacking layers?',
  rows: [[tex(String.raw`A^t = \mathrm{LN}\big((H^{t-1} + P^t) + \mathrm{MHSA}(H^{t-1} + P^t)\big)`), 0, 90],
    [tex(String.raw`H^t = \mathrm{LN}\big(A^t + \mathrm{Transition}(A^t)\big)\qquad \underbrace{\text{weights }\class{g}{\text{shared}}\text{ across all } t}_{h^{(r)} = f_\theta(h^{(r-1)})}`), 1, 140],
    [tex(String.raw`P^t_i = \text{sinusoidal embedding of position } i + \class{g}{\text{sinusoidal embedding of step } t}`), 2, 100],
    [tex(String.raw`\text{ACT per position}:\ \text{halted positions copy } H^t_i \text{ to the next step}\qquad \underbrace{\text{loops per position}}_{\text{ACT adopted}}`), 3, 120]],
  z: 24, top: 84, cues: [],
  nar: [['p', '"popular feed-forward sequence models like the Transformer <b class="am">fail to generalize</b> in many simple tasks … e.g. copying strings" (inputs longer than training). Trained on length 40, evaluated on 400: Transformer copy seq-acc 0.03. A fixed layer stack drops the RNN’s recurrent inductive bias'],
    ['i', '<b class="g">Looping one shared block along depth</b> instead of stacking layers keeps parallelism and global receptive field while gaining a recurrent bias ("recur … over consecutive revisions of the vector representations of each position"); per-position ACT varies the loop count']],
  foot: foot(paper('Universal Transformers', 2018, '1807.03819') + ' Abstract, §1, §2.1 eqs. (4)–(7), §2.2, Table 4, Appendix B.') });
{
  /* 원리 장: 층 4개 Transformer 대 블록 하나를 4단계 반복하는 UT(위치별 ACT는 예시). 막대는 원문의 같은 파라미터 WMT14 비교(ACT 없음) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const th = tex(String.raw`\theta`), TH = [tex(String.raw`\theta_1`), tex(String.raw`\theta_2`), tex(String.raw`\theta_3`), tex(String.raw`\theta_4`)], PC = ['var(--ink)', SUB, BLUE, 'var(--mute)'], HALT = [2, 4, 3, 2, 1, 4];
  const B1 = lt(30, 'Transformer: 4 layers, 4 weight sets', 'amber') + STK(24, 50, 220, 50, TH.map((t, i) => [['layer ' + (i + 1) + '  ', t], PC[i]]), null, { gap: 12 }) + lt(330, 'every position gets depth 4', 'ink', 20) + lt(362, 'copy fails on inputs longer than training');
  const A1 = lt(30, 'UT: one block for 4 steps, one weight set', 'g') + STK(24, 50, 220, 50, TH.map((_, i) => [['block ', th, ' + step ' + (i + 1)], NEW, 'var(--gs)']), [0, 3, ['up to 4'], NEW], { gap: 12, z: 16 })
    + GRID(420, 100, 4, (r, j) => (r < HALT[j] ? { v: .45 } : r === HALT[j] ? { v: .85, t: 'halt' } : { c: 'var(--mute)', v: .12, t: 'copy' }), { cw: 60, ch: 50, lab: 'per-position ACT (example)', lx: 60, rl: 'step ', tz: 14 })
    + lt(330, 'different depth per position, one weight set', 'g', 20) + lt(362, 'a step embedding tells the step index');
  principle({ part: 'p2', sub: 'UT: shared block and per-position halting', short: 'UT figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Reusing one block each step and halting per position gives\n**per-position depth with one set of weights**', metric: 'WMT14 En-De BLEU',
    B: { h: 'Transformer base: weights per layer', fig: B1, v: 28.0, t: '28.0' }, A: { h: 'UT base: one block repeated', fig: A1, v: 28.9, t: '28.9' },
    keep: 'Same parameter count and WMT14 En-De; this BLEU comparison has no ACT',
    foot: foot('Example: per-position halting steps 2, 4, 3, 2, 1, 4 are assumed. Halted positions are copied to the next step (§2.2). Step embedding ' + tex(String.raw`P^t`) + '. Bars: the paper’s equal-parameter comparison (no ACT); bars start at 0.') });
}
{
  const R = [['Result (paper table)', 'Condition', 'Prior · fixed', 'UT · dynamic'],
    ['WMT14 En-De BLEU', 'same parameters, no ACT', 'Transformer 28.0', '28.9'],
    ['LAMBADA test ppl', 'UT fixed steps vs dynamic halting', '6 steps 319 · 8 steps 202', '142'],
    ['bAbI 10K joint error', 'UT fixed vs dynamic halting', '0.47', '0.29'],
    ['copy seq-acc', 'train len 40 → eval 400', 'Transformer 0.03', '0.35'],
    ['addition seq-acc', 'same length generalization', 'Transformer 0.0', '0.02']];
  evid({ part: 'p2', sub: 'Universal Transformer: evidence', short: 'UT evidence',
    title: 'At equal parameters, WMT14 BLEU is 28.9 vs 28.0;\n**dynamic halting cuts LAMBADA ppl from 319 to 142**',
    body: table(120, 352, [300, 340, 300, 180], R, 82, 19, (i, j) => j === 3 && i > 0 && i < 5, .2),
    nar: [['e', 'Controlled comparison: WMT14 En-De at equal parameters, UT base 28.9 vs Transformer base 28.0 BLEU (no ACT). ACT ablation: LAMBADA test ppl fixed 6 steps 319 · 8 steps 202 · dynamic halting <b class="g">142</b>; bAbI 10K joint error 0.47 → 0.29. copy seq-acc 0.03 → 0.35'],
      ['l', 'No limitations section. ACT gives "marginally degraded results" in machine translation, and addition seq-acc is 0.02. The later Relaxed Recursive calls UT · ALBERT-style sharing "<b class="am">limited reported success</b>"']],
    foot: foot(paper('Universal Transformers', 2018, '1807.03819') + ' Tables 1 · 3 · 4 · 7, §1. Follow-up: arXiv:2410.20672 §1.') });
}
{
  /* 층 24개: BERT-large는 층마다 고유 가중치, ALBERT-large는 모두 같은 가중치 */
  const bars = (x, c, f, lab) => { let s = ''; for (let i = 0; i < 24; i++) s += '<rect x="' + x + '" y="' + (60 + i * 13) + '" width="150" height="10" rx="2" style="fill:' + (c ? c : ['var(--ink)', SUB, BLUE, 'var(--mute)'][i % 4]) + ';fill-opacity:' + f + '"/>'; return s + T(x + 75, 30, lab, { z: 18, b: 800, c: c === NEW ? 'g' : 'amber' }); };
  const s = bars(0, null, .55, 'BERT-L: 24 distinct') + bars(230, NEW, .6, 'ALBERT-L: 24 shared') + T(75, 400, '334M', { z: 22, b: 800, c: 'amber' }) + T(305, 400, '18M', { z: 22, b: 800, c: 'g' })
    + T(520, 30, 'embedding factorization (V = 30000, H = 1024)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + B(520, 60, 120, 240, SUB, 'var(--soft)', 6) + dimsvg(580, 328, ['V', 'H'], 24) + T(580, 400, '30.7M', { z: 20, b: 800, c: 'amber' })
    + B(690, 60, 60, 240, NEW, 'var(--gs)', 6) + dimsvg(720, 328, ['V', 'E'], 24) + B(760, 60, 120, 40, NEW, 'var(--gs)', 6) + dimsvg(820, 128, ['E', 'H'], 24)
    + T(790, 400, '3.97M (E = 128)', { z: 20, b: 800, c: 'g' });
  evid({ part: 'p2', sub: 'ALBERT: where it was stuck and method', short: 'ALBERT problem',
    title: 'Memory and communication block scaling BERT further,\nso ALBERT **factorizes embeddings and shares all layers**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'What if parameters are decoupled from depth and vocab size?' }, svk(70, 90, 900, 420, 1.12, s)),
    nar: [['p', 'Scaling BERT further is "harder due to GPU/TPU <b class="am">memory limitations</b> and longer training times", and "communication overhead is directly proportional to the number of parameters". It cites UT as prior work with different results, not as motivation. A v1-only table: BERT-xlarge (1270M) scores RACE 54.3%, below BERT-large 73.9% (dropped in the final version)'],
      ['i', 'Decoupling parameter count from hidden size and depth allows wider models in the same memory. Cross-layer sharing "<b class="g">prevents the parameter from growing with the depth</b> of the network"']],
    foot: foot(paper('ALBERT: A Lite BERT for Self-supervised Learning of Language Representations', 2019, '1909.11942') + ' Abstract, §1, §3.1, Table 1, v1 Table 1. Factorization: ' + tex(String.raw`30000 \times 1024 \approx 30.7\text{M}`) + ', ' + tex(String.raw`30000 \times 128 + 128 \times 1024 \approx 3.97\text{M}`) + ' (computed by hand).') });
}
{
  const R = [['ALBERT-base sharing', 'E = 768 params', 'Avg', 'E = 128 params', 'Avg'],
    ['not-shared', '108M', '82.3', '89M', '81.6'], ['shared-attention', '83M', '81.6', '64M', '81.7'],
    ['shared-FFN', '57M', '79.5', '38M', '80.2'], ['all-shared (default)', '31M', '79.8', '12M', '80.1']];
  evid({ part: 'p2', sub: 'ALBERT: evidence', short: 'ALBERT evidence',
    title: 'Sharing all layers in ALBERT-base lowers the average\n**by 1.5 at E = 128 and 2.5 at E = 768**',
    body: table(120, 352, [360, 230, 160, 230, 160], R, 84, 20, (i, j) => i === 4 && (j === 2 || j === 4), .2)
      + cardS({ x: 120, y: 820, w: 1180, h: 120, d: .3 }, inner(40, 36, 1100, 19, 'Avg = SQuAD1.1 · SQuAD2.0 · MNLI · SST-2 · RACE. Most of the drop comes from sharing the FFN; sharing only attention gives +0.1 at E = 128', 'b5 m')),
    nar: [['e', 'Controlled comparison (Table 4, ALBERT-base): all-shared vs not-shared is 80.1 vs 81.6 (−1.5) at E = 128 and 79.8 vs 82.3 (<b class="am">−2.5</b>) at E = 768. Parameters 89M → 12M, 108M → 31M'],
      ['l', '"While ALBERT-xxlarge has less parameters than BERT-large … it is <b class="am">computationally more expensive</b> due to its larger structure" (about 3× slower). Sharing cuts parameters, not compute, and the loop count is fixed. The later Relaxed Recursive groups it with UT as "limited reported success" and notes prior work trained small models from scratch']],
    foot: foot(paper('ALBERT', 2019, '1909.11942') + ' §4.5 Table 4, §4.3, §5. Differences −1.5 = 80.1 − 81.6, −2.5 = 79.8 − 82.3, +0.1 = 81.7 − 81.6 (values from the §4.5 text). Follow-ups: arXiv:2410.20672 §1, arXiv:2510.25741 §2.') });
}
{
  /* 예시 λ로 멈춤 분포 p_n을 계산하고 기하 사전 p_G(λ_p = 0.3)와 나란히 */
  const LAM = [.1, .3, .5, .6], LP = .3; let S = 1; const PN = LAM.map((l) => { const p = l * S; S *= 1 - l; return p; }), PG = LAM.map((_, i) => LP * Math.pow(1 - LP, i));
  const Y = (v) => 330 - v / .4 * 250;
  let g = T(0, 20, 'halting distribution (axis = step n)', { a: 'start', z: 17, b: 800, c: 'mute' });
  PN.forEach((p, i) => { const x = 60 + i * 140;
    g += '<rect x="' + x + '" y="' + Y(p).toFixed(1) + '" width="50" height="' + (330 - Y(p)).toFixed(1) + '" rx="3" style="fill:' + NEW + ';fill-opacity:.8"/>' + T(x + 25, Y(p) - 8, p.toFixed(2), { z: 15, b: 800, c: 'g' })
      + '<rect x="' + (x + 56) + '" y="' + Y(PG[i]).toFixed(1) + '" width="50" height="' + (330 - Y(PG[i])).toFixed(1) + '" rx="3" style="fill:var(--mute);fill-opacity:.5"/>' + T(x + 81, Y(PG[i]) - 8, PG[i].toFixed(2), { z: 15, b: 700, c: 'mute' })
      + T(x + 53, 356, 'n = ' + (i + 1), { z: 15, b: 700, c: 'mute' }) + T(x + 53, 380, 'λ = ' + LAM[i], { z: 14, b: 600, c: 'mute' }); });
  g += L(40, 330, 640, 330, 'stroke:var(--mute);stroke-width:1.5') + B(380, 40, 22, 18, NEW, NEW, 4) + ML(410, 55, ['model ', tex(String.raw`p_n`)], { a: 'start', z: 15, b: 700 }) + B(500, 40, 22, 18, 'var(--mute)', 'var(--soft2)', 4) + T(530, 55, 'geometric prior', { a: 'start', z: 15, b: 700 });
  const fx = '<div class="abs nw" style="left:40px;top:84px;font-size:23px">' + KT(tex(String.raw`P(\Lambda_n = 1 \mid \Lambda_{n-1} = 0) = \lambda_n,\qquad p_n = \class{g}{\lambda_n \textstyle\prod_{j<n} (1-\lambda_j)}`)) + '</div>'
    + '<div class="abs nw" style="left:40px;top:150px;font-size:23px">' + KT(tex(String.raw`\mathcal L = \textstyle\sum_n p_n\, \mathcal L(y, \hat y_n) + \beta\, \mathrm{KL}\big(p_n \,\|\, \class{am}{p_G(\lambda_p)}\big)`)) + '</div>';
  evid({ part: 'p2', sub: 'PonderNet: where it was stuck and method', short: 'PonderNet problem',
    title: 'ACT is unstable and sensitive to τ, so PonderNet\n**switches to a model that computes halting exactly**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'What if the probability of halting at step n is used directly?' }, fx + svk(40, 205, 660, 400, .92, g)
      + inner(730, 250, 410, 19, 'The geometric prior shrinks with n, favoring early exit. Compute is not penalized directly; this KL steers exploration', 'b5 m')),
    nar: [['p', '"ACT is <b class="am">notably unstable</b> and sensitive to the choice of a hyper-parameter that trades-off accuracy and computation cost", "the gradient for the cost of computation can only back-propagate through the last computational step, leading to a biased estimation" (the paper’s wording; may conflict with ACT eq. (14)). REINFORCE-style methods have high variance. No numbers'],
      ['i', 'Modeling halting as conditional Bernoulli <b class="g">computes "probability of halting at n" exactly</b>, giving unbiased gradients ("unbiased gradient estimates (unlike ACT)")']],
    foot: foot(paper('PonderNet: Learning to Ponder', 2021, '2107.05407') + ' §1, §2 eqs. (1)–(3), §2.3, §2.5. Training truncates at Σp > 1 − ε (ε = 0.05); evaluation samples Bernoulli per step. λ values and ' + tex(String.raw`\lambda_p = 0.3`) + ' are examples; p computed by hand. ACT eq. (14): arXiv:1603.08983.') });
}
{
  const g = T(0, 20, 'parity extrapolation (train 1–48, eval 49–96)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + B(0, 44, 460, 110, SUB, 'var(--soft)', 10) + T(230, 92, 'ACT', { z: 22, b: 800, c: 'amber' }) + T(230, 128, '"remained at chance level"', { z: 18, b: 600, c: 'amber' })
    + B(500, 44, 460, 110, NEW, 'var(--gs)', 10) + T(730, 92, 'PonderNet', { z: 22, b: 800, c: 'g' }) + T(730, 128, '"almost perfect accuracy"', { z: 18, b: 600, c: 'g' })
    + T(0, 194, 'accuracy curves only in Fig.1 · 2, no numbers given', { a: 'start', z: 16, b: 600, c: 'mute' })
    + T(0, 260, 'bAbI 10k joint mean error (5 seeds, all 20 tasks solved)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(320, 284, 560, 44, .29, 0, .35, 'var(--soft2)', 'Universal Transformer', '0.29') + hb(320, 340, 560, 44, .15, 0, .35, NEW, 'Transformer + PonderNet', '0.15')
    + T(0, 430, 'steps to solve 20 tasks: UT 10161, PonderNet 1658', { a: 'start', z: 17, b: 700, c: 'mute' });
  evid({ part: 'p2', sub: 'PonderNet: evidence', short: 'PonderNet evidence',
    title: 'On parity extrapolation ACT stays at chance, while\n**PonderNet is near perfect, with bAbI error 0.15**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Same setup as ACT, changing only halting' }, svk(60, 84, 1000, 470, 1.04, g)),
    nar: [['e', 'Controlled comparison: in ACT’s parity setup it leads in both interpolation · extrapolation; in extrapolation (train 1–48, eval 49–96) "<b class="g">almost perfect accuracy</b> … whereas ACT remained at chance level" (accuracy only in figures). bAbI 10k joint error UT 0.29 vs Transformer + PonderNet 0.15'],
      ['l', 'No limitations stated. The later Ouro switches to a uniform prior (entropy regularization): "A geometric prior … <b class="am">softly favor earlier halting</b>, while a uniform prior is depth-unbiased"']],
    foot: foot(paper('PonderNet', 2021, '2107.05407') + ' §3.1 Fig.1 · 2, §3.2 Table 1. Follow-up: arXiv:2510.25741 §3.3. Bars start at 0.') });
}

/* ---------- PART 3 사전학습 LM의 재귀 ---------- */
mapSlide(MAPCFG, 'p3', 3, 'The recursion branch **folds pretrained layers**\ninto a shared block and picks depth per token', 'Recursion map');
drv({ part: 'p3', sub: 'Relaxed Recursive: derivation', short: 'Relaxed derivation', steps: 3,
  title: 'Shared models were small and trained from scratch;\nRelaxed **starts from pretrained layers, relaxed with LoRA**',
  head: 'How to turn L pretrained layers into B loops of an L/B-layer block?',
  rows: [[tex(String.raw`h_t^\ell = f\big(h_t^{\ell-1};\ \class{g}{\Phi'_{((\ell-1) \bmod L/B)+1}}\big),\ \ \ell = 1, \dots, L\qquad \underbrace{\text{CYCLE: store only the first } L/B \text{ layers}}_{\text{Gemma 2B 18 layers} \to 9 \text{ layers} \times 2}`), 0, 140],
    [tex(String.raw`\text{init (L = 6, B = 2)}:\ \ \text{Stepwise } \{1, 3, 6\},\ \ \text{Average } \Phi'_1 \leftarrow \mathrm{avg}(\Phi_1, \Phi_4),\ \ \text{Lower } \{1, 2, 3\}`), 1, 90],
    [tex(String.raw`h = W'x + \class{g}{\Delta W'_\ell}\, x = W'x + BAx\qquad \underbrace{\text{a different LoRA per loop}}_{\text{Relaxed}}`), 2, 120],
    [tex(String.raw`BA \leftarrow \mathrm{TruncSVD}\big(W_\ell - W';\ r\big) = (U_r\Sigma_r)(V_r^\top)\qquad \underbrace{W' + BA \approx W_\ell}_{\text{approximates the original layer}}`), 3, 120]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'UT · ALBERT-style sharing: "its application to modern LLMs has yielded <b class="am">limited reported success</b>"; prior work used "relatively small Transformer models, trained from scratch without leveraging pretrained model weights". No numbers'],
    ['i', '<b class="g">Initializing</b> the shared block from grouped pretrained layers avoids the cost of training from scratch, and per-loop LoRA lets shared Φ′ plus LoRA ΔΦ′ "approximately recover" the original Φ, relaxing the sharing constraint']],
  foot: foot(paper('Relaxed Recursive Transformers: Effective Parameter Sharing with Layer-wise LoRA', 2024, '2410.20672') + ' Abstract, §1, §2 eqs. (2) · (3), Fig.2, §4. All parameters uptrained on SlimPajama 15B · 60B tokens + KD. Numbers are original layer indices.') });
{
  /* 원리 장: 같은 크기를 처음부터 학습한 축소 모델 대 사전학습 6층을 접은 Recursive · Relaxed. 막대는 원문의 같은 파라미터 · token · KD 비교 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const TH = [tex(String.raw`\theta_1`), tex(String.raw`\theta_2`), tex(String.raw`\theta_3`), tex(String.raw`\theta_4`), tex(String.raw`\theta_5`), tex(String.raw`\theta_6`)], PC = ['var(--ink)', SUB, BLUE, 'var(--mute)', SUB, BLUE], AV = ['avg(1, 4)', 'avg(2, 5)', 'avg(3, 6)'];
  const B2 = lt(30, 'smaller model: half size, trained from scratch', 'amber') + STK(24, 50, 220, 46, [0, 1, 2].map((i) => [['layer ' + (i + 1) + '  random'], SUB, 'var(--soft)']), [0, 2, '× 2', SUB], { gap: 10 })
    + lt(260, 'random init, only 15B tokens', 'ink', 20) + lt(292, 'uses no pretrained knowledge');
  const A2 = lt(30, 'fold 6 pretrained layers into 3 × 2 (Average)') + STK(24, 50, 180, 36, TH.map((t, i) => [['layer ' + (i + 1) + '  ', t], PC[i]]), null, { gap: 6, z: 15 })
    + AR(206, 160, 296, 160, 'var(--mute)', 2)
    + STK(310, 74, 200, 46, AV.map((a) => [a, BLUE, 'var(--bs)']), null, { gap: 10 })
    + [0, 1, 2].map((i) => { const y = 74 + (2 - i) * 56; return B(526, y + 6, 70, 34, NEW, 'var(--gs)', 6) + T(561, y + 29, '1st', { z: 15, b: 800, c: 'g' }) + B(606, y + 6, 70, 34, NEW, 'var(--gs)', 6) + T(641, y + 29, '2nd', { z: 15, b: 800, c: 'g' }); }).join('')
    + T(601, 64, 'LoRA', { z: 15, b: 700, c: 'g' }) + lt(320, 'shared block initialized from pretrained layers', 'g', 20) + lt(352, 'adding per-loop LoRA gives Relaxed');
  principle({ part: 'p3', sub: 'Relaxed Recursive: folding and LoRA', short: 'Relaxed figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Folding 6 layers into 3 × 2 with per-loop LoRA\n**approaches the original 6 layers as rank grows**', metric: 'few-shot accuracy',
    B: { h: 'smaller model from scratch', fig: B2, v: 38.2, t: '38.2%' }, A: { h: 'Recursive: folded from pretrained layers', fig: A2, v: 51.7, t: '51.7%' },
    keep: 'Same parameters and 15B tokens, trained without KD (Recursive Gemma 1B, Stepwise)',
    foot: foot('Figure: the paper’s Fig.2 Average init (L = 6, B = 2): original layers 1 · 4 merge into one shared layer avg(1, 4). Bars: Recursive (Stepwise) vs the smaller model; bars start at 0. With LoRA, Relaxed Gemma rank 512 vs original Gemma 2B (3T tokens): 58.4% vs 58.6%. Cost: L/B stored layers, LoRA per loop, FLOPs · KV still L layers.') });
}
{
  const g = T(0, 20, 'mean few-shot accuracy (same parameters · 15B tokens, no KD)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(430, 48, 560, 44, 38.2, 0, 65, SUB, 'smaller model, from scratch (15B tokens)', '38.2%') + hb(430, 104, 560, 44, 51.7, 0, 65, BLUE, 'Recursive Gemma 1B, Stepwise (15B)', '51.7%')
    + T(0, 206, 'vs the pretrained original', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(430, 230, 560, 44, 58.4, 0, 65, NEW, 'Relaxed Gemma, rank 512 (60B)', '58.4%') + hb(430, 286, 560, 44, 58.6, 0, 65, 'var(--soft2)', 'original Gemma 2B (3T tokens)', '58.6%');
  evid({ part: 'p3', sub: 'Relaxed Recursive: belief and counterexample', short: 'Relaxed belief',
    title: 'Belief: parameter sharing does little for modern LLMs\n→ Relaxed: **folding a pretrained model gives 51.7% vs 38.2%**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Starting from pretrained layers at the same size' }, svk(50, 84, 1040, 350, 1.04, g)
      + src('Belief (paper §1): "its application to modern LLMs has yielded limited reported success". The smaller model is half size, trained from scratch on the same 15B tokens (no KD on either side)', 470)),
    nar: [['e', 'Controlled comparison (same parameters · 15B tokens, no KD): Recursive Gemma 1B (Stepwise) vs a smaller model trained from scratch, few-shot accuracy <b class="g">51.7% vs 38.2%</b>. Relaxed Gemma rank 512 vs the original (3T tokens): 58.4% vs 58.6%. The up-to-2.66× throughput is an oracle-exit simulation'],
      ['l', 'It assumes oracle exit, so real deployment must solve "<b class="am">key-value cache computation for exited tokens</b>", and batch inference must compute "distinct LoRA modules" separately. Scaling beyond 7B is open. MoR takes up per-depth KV and fixed depth']],
    foot: foot(paper('Relaxed Recursive Transformers', 2024, '2410.20672') + ' §3.2 · §3.3, Fig.4 · 5c, §3.8, §6. Follow-up: arXiv:2507.10524 §1. Bars start at 0.') });
}
drv({ part: 'p3', sub: 'Mixture-of-Recursions: derivation', short: 'MoR derivation', steps: 3,
  title: 'Recursive models keep per-depth KV and fixed depth,\nso MoR **learns per-token recursion depth with a router**',
  head: 'How to exit easy tokens early and loop only the rest?',
  rows: [[tex(String.raw`g_t^r = \mathcal G\big(\theta_r^\top \mathcal H_t^r\big),\qquad \mathcal H_t^{r+1} = \begin{cases} \class{g}{g_t^r}\, f(\mathcal H_t^r, \Phi') + \mathcal H_t^r & g_t^r > P_\beta(G^r) \\ \mathcal H_t^r & \text{otherwise} \end{cases}`), 0, 140],
    [tex(String.raw`\text{expert-choice: only tokens chosen at step } r \text{ are scored again at } r+1\quad \underbrace{N_r = 3:\ \tfrac33 \to \tfrac23 \to \tfrac13}_{\text{hierarchical filtering}}`), 1, 130],
    [tex(String.raw`\text{KV}:\ \underbrace{\text{recursion-wise caching}}_{\text{memory } \class{g}{(N_r+1)/2N_r}}\quad \text{or}\quad \underbrace{\text{recursive sharing}}_{\text{memory } \class{g}{1/N_r}}`), 2, 120],
    [tex(String.raw`\text{Middle-Cycle sharing},\ \ \text{pretrained from scratch (FineWeb-Edu)}`), 3, 80]],
  z: 24, top: 84, cues: [],
  nar: [['p', '"the <b class="am">distinct KV caches</b> are typically used for each depth. This design fails to reduce the cache sizes … most existing recursive models simply apply a fixed recursion depth to all tokens". early-exit methods "require separate training phases that can degrade performance" (citing Relaxed Recursive). No numbers'],
    ['i', '<b class="g">Learning recursion depth per token with a router</b> during pretraining lets easy tokens exit early, and since each depth stores KV only for active tokens, KV and attention FLOPs both shrink']],
  foot: foot(paper('Mixture-of-Recursions: Learning Dynamic Recursive Depths for Adaptive Token-Level Computation', 2025, '2507.10524') + ' §1, §2.2 eq. (2.1), Table 2. ' + tex(String.raw`P_\beta(G^r)`) + ': β-percentile threshold of step-r scores. Token-choice fixes depth up front.') });
{
  /* 원리 장: 모든 token이 모든 재귀를 지나는 고정 깊이 대 router가 깊이를 고르는 MoR(예시 6 token, N_r = 3). 막대는 원문 Table 3의 같은 FLOPs NLL */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), DEP = [1, 3, 2, 3, 1, 2];
  const fig = (dep, nn, kv, c) => GRID(84, 70, 3, (r, j) => (r <= dep[j] ? { c: BLUE, v: r === dep[j] ? .8 : .45, t: r === dep[j] ? 'exit' : null } : null), { cw: 54, ch: 48, lab: 'cell = passes that recursion', lx: 60, rl: 'r = ', tz: 14 })
    + nn.map((n, i) => T(84 + 6 * 54 + 12, 70 + i * 48 + 30, n + ' / 6', { a: 'start', z: 17, b: 800, c })).join('')
    + KVR(600, 70, 200, kv.map((v, i) => ['r = ' + (i + 1), v, c === 'blue' ? BLUE : 'var(--mute)']), { rh: 30, gp: 18 }) + T(540, 50, 'KV per recursion (vs context)', { a: 'start', z: 15, b: 800, c: 'mute' });
  const B3 = fig([3, 3, 3, 3, 3, 3], [6, 6, 6], [1, 1, 1], 'mute') + lt(280, 'every token, every recursion: 18 token-steps', 'ink', 20) + lt(312, 'KV = context × 3');
  const A3 = fig(DEP, [6, 4, 2], [1, 4 / 6, 2 / 6], 'blue') + lt(280, 'easy tokens exit early: 12 token-steps', 'g', 20) + lt(312, 'KV = context × 2 (recursion-wise caching)');
  principle({ part: 'p3', sub: 'MoR: router funnel and KV', short: 'MoR figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'When tokens drop 6 · 4 · 2 over three recursions,\n**per-depth KV shrinks to 2/3**', metric: 'NLL (lower is better)',
    B: { h: 'Recursive: fixed depth', fig: B3, v: 2.8079, t: '2.8079' }, A: { h: 'MoR: router sets per-token depth', fig: A3, v: 2.7511, t: '2.7511' },
    keep: 'Same 16.5e18 FLOPs, 167M parameters and depth 2. MoR computes less per token, so it sees more tokens (27B vs 20B)',
    foot: foot('Example: 6 tokens, 3 recursions, assumed depths. KV ' + tex(String.raw`(6 + 4 + 2)/(3 \cdot 6) = 2/3`) + ' (computed); recursive sharing gives 1/3. Bars: the paper’s Table 3 (depth 2; Vanilla 315M is 2.7824); bars start at 0.') });
}
{
  const R = [['Model (Table 3, same 16.5e18 FLOPs)', 'Params', 'Train tokens', 'NLL ↓', 'few-shot ↑'],
    ['Vanilla', '315M', '20B', '2.7824', '42.3'], ['Recursive (fixed depth 2)', '167M', '20B', '2.8079', '42.6'], ['MoR (expert-choice, depth 2)', '167M', '27B', '2.7511', '43.1']];
  evid({ part: 'p3', sub: 'Mixture-of-Recursions: evidence', short: 'MoR evidence',
    title: 'At equal FLOPs, MoR with half the parameters\n**beats Vanilla with NLL 2.7511 · accuracy 43.1**',
    body: table(120, 352, [460, 160, 170, 160, 190], R, 84, 20, (i, j) => i === 3 && j > 2, .2)
      + cardS({ x: 120, y: 730, w: 1180, h: 210, d: .3 }, inner(40, 34, 1100, 19, 'At equal FLOPs MoR uses less compute per token, so it sees more tokens (27B). At an equal 20B tokens: training FLOPs −25%, training time −19%, peak memory −25%', 'b5')
        + inner(40, 120, 1100, 18, 'Trained from scratch on FineWeb-Edu; NLL on FineWeb validation; few-shot = mean of 6 tasks. Up-to-2.06× throughput is measured (figure only)', 'b5 m')),
    nar: [['e', 'Controlled comparison (Table 3, same 16.5e18 FLOPs): Vanilla 315M NLL 2.7824 · accuracy 42.3, fixed-depth Recursive (167M) 2.8079 · 42.6, MoR (167M) <b class="g">2.7511 · 43.1</b>. Fixed-depth Recursive also beats Vanilla on accuracy'],
      ['l', '"our experiments have been limited to models of up to <b class="am">1.7 billion parameters</b>", "router outputs for selected and unselected tokens are almost perfectly separated. This makes it challenging to adjust top-k values after training"; uptraining from pretrained models remains open']],
    foot: foot(paper('Mixture-of-Recursions', 2025, '2507.10524') + ' §3.1 Table 3, Fig.3 · 4a, §7.1. Depth 2 = ' + tex(String.raw`N_r = 2`) + ', Middle-Cycle sharing.') });
}

/* ---------- PART 4 test-time 깊이 확장 ---------- */
mapSlide(MAPCFG, 'p4', 4, 'The test-time branch **raises the loop count at inference**\nand trims its latency and KV', 'Test-time map');
drv({ part: 'p4', sub: 'Huginn: derivation', short: 'Huginn derivation', steps: 3,
  title: 'CoT must project reasoning down to one token each time,\nso Huginn **loops a core that re-injects the input**',
  head: 'How to add compute along depth instead of in words?',
  rows: [[tex(String.raw`e = P(x),\qquad s_0 \sim \mathcal N\big(0,\ \sigma^2 I_{n\cdot h}\big)\qquad \underbrace{\text{random initial state}}_{\text{path-independent convergence}}`), 0, 130],
    [tex(String.raw`s_i = R(\class{g}{e},\, s_{i-1}),\ \ i = 1, \dots, r\qquad \underbrace{A:\ [s_{i-1}; e] \in \mathbb R^{2h} \to \mathbb R^{h}}_{\text{input re-injection (concat adapter)}}`), 1, 130],
    [tex(String.raw`p = C(s_r)\qquad \underbrace{\text{effective depth } 2 + 4r + 2}_{132 \text{ layers at } r = 32}`), 2, 120],
    [tex(String.raw`\tau \sim \mathcal N\big(\log \bar r - \tfrac12\sigma^2,\ \sigma\big),\ \ r \sim \mathcal P(e^\tau) + 1,\ \ \bar r = 32,\ \ \text{backprop only through the last } \class{g}{k = 8}`), 3, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', '"the constraint that expensive internal reasoning must always be <b class="am">projected down to a single verbalized next token</b> appears wasteful". CoT needs bespoke training data and long context. UT is mentioned only in related work, not as motivation. No numbers'],
    ['i', '<b class="g">Re-injecting the input embedding e every loop and starting from a random state</b> keeps iteration stable and path-independent ("If e was provided only at the start … the iterative process would not be stable"), so sampling the loop count in training allows more loops at inference']],
  foot: foot(paper('Scaling up Test-Time Compute with Latent Reasoning: A Recurrent Depth Approach', 2025, '2502.05171') + ' §1, §2, §3 eqs. (1) · (2), §4. Layers (2, 4, 2) = prelude · core · coda, h = 5280. Sampling σ = 1/2.') });
{
  const s = STK(0, 40, 220, 46, [['prelude P (2 layers)', 'var(--mute)'], ['core R (4 layers)', NEW, 'var(--gs)'], ['coda C (2 layers)', 'var(--mute)']], [1, 1, ['× r'], NEW], { gap: 36 })
    + AR(-70, 40 + 82 + 23, -2, 40 + 82 + 23, SUB, 3) + T(-78, 40 + 82 + 29, 'e', { a: 'end', z: 20, b: 800, c: 'amber' }) + T(-36, 40 + 82 + 6, 'each loop', { z: 14, b: 700, c: 'amber' }) + T(110, 26, '8 layers, 3.5B parameters', { z: 18, b: 800 });
  /* 오른쪽: 시간축 = 반복. 학습 샘플 두 개에서 앞 반복은 forward만, 마지막 8회만 기울기 */
  const strip = (y, r, lab) => { let q = T(0, y - 10, lab, { a: 'start', z: 16, b: 800, c: 'mute' });
    for (let i = 0; i < r; i++) q += '<rect x="' + (i * 17) + '" y="' + y + '" width="14" height="34" rx="3" style="fill:' + (i >= r - 8 ? NEW : 'var(--mute)') + ';fill-opacity:' + (i >= r - 8 ? .8 : .3) + '"/>';
    return q + T(r * 17 + 10, y + 24, 'r = ' + r, { a: 'start', z: 16, b: 800 }); };
  const g = strip(40, 32, 'training sample 1: r = 32 (mean)') + strip(140, 12, 'training sample 2: r = 12') + strip(240, 4, 'training sample 3: r = 4')
    + B(0, 320, 22, 18, NEW, NEW, 4) + T(30, 335, 'gradient (last 8)', { a: 'start', z: 15, b: 700 }) + B(220, 320, 22, 18, 'var(--mute)', 'var(--soft2)', 4) + T(250, 335, 'forward only', { a: 'start', z: 15, b: 700 });
  slides.push({ part: 'p4', sub: 'Huginn: prelude · core · coda and loop sampling', short: 'Huginn figure',
    title: 'Looping the 4-layer core 32 times gives depth 132,\nwith **gradients flowing only through the last 8**', cues: [],
    foot: foot('r is drawn per training sample from a log-normal Poisson (mean 32). r for samples 2 · 3 are examples. Effective depth 2 + 4 × 32 + 2 = 132 (paper §3.2). Parameters: non-recurrent 1.5B + core 1.5B + embedding 0.5B. FLOPs comparison from a §5.1 sentence.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'How many loops of the same 8 layers, and how far is backprop?' }, svk(130, 110, 300, 330, 1, s) + svk(470, 96, 700, 360, 1, g))
      + COST(1325, 352, 475, 'Cost (3.5B, r = 32)', [['effective depth', '8', '132'], ['training FLOPs', '', '~32B-class'], ['test-time max', '', '~50B-class']], .4)
      + cardS({ x: 1325, y: 652, w: 475, h: 288, d: .5, head: 'Why a random r' }, inner(30, 86, 415, 19, 'Seeing many r values in training keeps the state stable when r grows at inference', 'b5')) });
}
{
  const R = [['Table 4 (at 180B tokens)', 'ARC-C', 'HellaSwag', 'GSM8K CoT'], ['fixed-depth baseline (core once)', '26.96', '37.34', '1.82'], ['recurrent, test r = 1', '23.72', '29.19', '0.00'], ['recurrent, test r = 32', '29.18', '48.80', '9.02']];
  evid({ part: 'p4', sub: 'Huginn: evidence', short: 'Huginn evidence',
    title: 'Against a fixed-depth baseline (same params, 180B tokens),\n**GSM8K CoT goes 1.82 → 9.02 at r = 32**',
    body: table(120, 352, [430, 220, 220, 250], R, 84, 20, (i, j) => i === 3 && j > 0, .2)
      + cardS({ x: 120, y: 730, w: 1180, h: 210, d: .3, head: 'Main model at 800B tokens' }, inner(40, 86, 1100, 20, 'GSM8K CoT (strict): <b class="g">34.80</b> at test r = 32, 0.00 for the same model at r = 1. r = 1 barely improves from 180B → 800B, so the gain lives in core loops', 'b5')),
    nar: [['e', 'Controlled comparison (same params · data · setup, <b class="am">FLOPs not matched</b>): a fixed-depth baseline passing the core once, trained on 180B tokens. Baseline vs r = 32 at 180B: ARC-C 26.96 → 29.18, HellaSwag 37.34 → 48.80, GSM8K CoT 1.82 → 9.02'],
      ['l', '"The models described in this paper are ultimately still a <b class="am">proof-of-concept</b>", "trained for only 47000 steps on a broadly untested mixture, and the learning rate is never cooled down", the data mixture was "not able to ablate". Retrofitted takes up the 800B from-scratch cost, Ouro the small-scale validation']],
    foot: foot(paper('Recurrent Depth (Huginn)', 2025, '2502.05171') + ' §4 training schedule, Tables 2 · 4, §5, §10. Follow-ups: arXiv:2511.07384 §1, arXiv:2510.25741 §1.') });
}
{
  /* TinyLlama 22층(0부터): 0~3 prelude, 4~9 버림, 10~17 core, 18~21 coda */
  const kind = (i) => (i < 4 ? 'P' : i < 10 ? 'X' : i < 18 ? 'R' : 'C');
  let s = T(0, 20, 'TinyLlama-1.1B, 22 layers (indexed from 0)', { a: 'start', z: 17, b: 800, c: 'mute' });
  for (let i = 0; i < 22; i++) { const k = kind(i), x = i * 46;
    s += B(x, 40, 40, 60, k === 'R' ? NEW : k === 'X' ? SUB : 'var(--mute)', k === 'R' ? 'var(--gs)' : 'var(--soft)', 5, k === 'X') + T(x + 20, 77, String(i), { z: 14, b: 700, c: k === 'X' ? 'amber' : 'ink' }); }
  s += T(92, 130, 'prelude 4', { z: 16, b: 800 }) + T(322, 130, 'dropped 6', { z: 16, b: 800, c: 'amber' }) + T(644, 130, 'core 8 (× r)', { z: 16, b: 800, c: 'g' }) + T(920, 130, 'coda 4', { z: 16, b: 800 })
    + STK(380, 180, 240, 42, [['prelude (layers 0–3)', 'var(--mute)'], ['core (layers 10–17)', NEW, 'var(--gs)'], ['coda (layers 18–21)', 'var(--mute)']], [1, 1, ['× r (mean grows by curriculum)'], NEW], { gap: 30 })
    + T(500, 400, '(4, 8, 4) about 700M, 72.7% of the original', { z: 17, b: 800, c: 'g' });
  evid({ part: 'p4', sub: 'Retrofitted Recurrence: where it was stuck and method', short: 'Retrofitted problem',
    title: 'Huginn trains 800B tokens from scratch at high cost,\nso Retrofitted **loops a pretrained layer group as the core**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'What if trained layers serve directly as prelude · core · coda?' }, svk(60, 84, 1020, 410, 1.04, s)),
    nar: [['p', 'Huginn: "pretrain a depth-recurrent transformer from scratch on <b class="am">800 billion tokens at substantial cost</b> … uses a large number of recurrent iterations during training, which significantly slows down training compared to a fixed depth model with the same parameter count"'],
      ['i', 'Thanks to residual connections, Transformer layers share a representation space ("transformer layers operate in a shared representation space"), so <b class="g">a group of pretrained layers can be looped as is</b>']],
    foot: foot(paper('Teaching Pretrained Language Models to Think Deeper with Retrofitted Recurrence', 2025, '2511.07384') + ' §1, §3, §4.3.1 (about 700M · 72.7% of the original are the paper’s words). Inherits Huginn’s P · R · C, concat adapter, Poisson-lognormal sampling and 8-step backprop, and uses Muon. Training FLOPs ' + tex(String.raw`(6N_1 + 2N_2)D`) + ', ' + tex(String.raw`N_1`) + ': parameters receiving gradients.') });
}
{
  const g = T(0, 20, 'GSM8K (two-stage training, Table 1)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(380, 44, 560, 42, 45.2, 0, 60, 'var(--soft2)', 'TinyLlama static (continued)', '45.2') + hb(380, 96, 560, 42, 26.5, 0, 60, SUB, 'recurrent (4, 8, 4), test r = 1', '26.5') + hb(380, 148, 560, 42, 51.2, 0, 60, NEW, 'recurrent (4, 8, 4), test r = 32', '51.2')
    + T(0, 250, 'MATH (same table)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(380, 274, 560, 42, 12.8, 0, 60, 'var(--soft2)', 'TinyLlama static', '12.8') + hb(380, 326, 560, 42, 14.2, 0, 60, NEW, 'recurrent, test r = 32', '14.2');
  evid({ part: 'p4', sub: 'Retrofitted Recurrence: evidence', short: 'Retrofitted evidence',
    title: 'At equal training FLOPs it beats continuing the original;\n**GSM8K 51.2 vs 45.2 at test r = 32**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Retrofitting pretrained TinyLlama (train recurrence 4)' }, svk(50, 84, 1040, 400, 1.04, g)
      + src('The equal training FLOPs · data · order comparison (TinyLlama GSM8K, OLMo MATH) is only in Fig.5 · 6, no numbers given', 486)),
    nar: [['e', 'Controlled comparison (same training FLOPs · data · order): the recurrent retrofit beats simply continuing the original on GSM8K (TinyLlama) · MATH (OLMo) (figures only). Table (two-stage, test r = 32 vs static TinyLlama): GSM8K <b class="g">51.2 vs 45.2</b>, MATH 14.2 vs 12.8. The same model at r = 1: GSM8K 26.5'],
      ['l', '"investing more FLOPs per parameter makes the training process … more expensive", "our experiments are at the <b class="am">1B parameter and 50B token scales</b>"; how to solve harder problems by looping deeper than in training is open']],
    foot: foot(paper('Retrofitted Recurrence', 2025, '2511.07384') + ' §5 Fig.5 · 6, Table 1, §6, §7. Bars start at 0.') });
}
drv({ part: 'p4', sub: 'Ouro: derivation', short: 'Ouro derivation', steps: 3,
  title: 'Loops were small-scale and CoT relies on post-training,\nso Ouro **builds loops in from 7.7T-token pretraining**',
  head: 'How to learn the exit distribution that sets loops per token?',
  rows: [[tex(String.raw`S_t = \textstyle\prod_{j \le t}\big(1-\lambda_j(x)\big),\qquad \tilde p_t(x) = \lambda_t(x)\, S_{t-1}(x),\ \ t \le T_{\max} = 4`), 0, 100],
    [tex(String.raw`\text{stage 1}:\ \mathbb E\Big[\textstyle\sum_t p_\phi(t \mid x)\, \ell^{(t)}\Big] - \beta\, \class{g}{H(p_\phi)}\qquad \underbrace{\text{equals KL to a uniform prior}}_{\text{instead of geometric}}`), 1, 140],
    [tex(String.raw`\text{stage 2}:\ \text{freeze the LM, train the gate},\quad I^{(t)} = \max\big(0,\ \mathcal L^{(t-1)} - \mathcal L^{(t)}\big)`), 2, 100],
    [tex(String.raw`\text{Q-exit}:\ t_{\text{exit}} = \min\{m : \mathrm{CDF}(m \mid x) \ge q\},\quad \text{decode KV from the last step only}`), 3, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'CoT "defers reasoning to post-training and <b class="am">under-leverages pre-training data</b>". Prior work "explored LoopLM at modest scales … from the seminal Universal Transformer"(including Geiping 2025), so gains at frontier scale are "unproven". A PonderNet-style geometric prior "softly favor earlier halting"'],
    ['i', 'Looping shared layers decouples depth from parameter count, and the gain comes "not from increased knowledge capacity, but from <b class="g">superior knowledge manipulation</b> capabilities". Loops must be in from pretraining to learn reasoning from pretraining data']],
  foot: foot(paper('Scaling Latent Reasoning via Looped Language Models', 2025, '2510.25741') + ' Abstract, §1, §3.2–§3.4 eqs. (3)–(5). The Q-exit rule comes from PALBERT. H: entropy.') });
{
  const LAM = [[.7], [.2, .5], [.1, .2, .3], [.3, .4, .5], [.8], [.2, .3, .6]], q = .6;
  const CD = LAM.map((ls) => { let S = 1; const c = []; ls.forEach((l) => { S *= 1 - l; c.push(1 - S); }); while (c.length < 4) c.push(1); return c; });
  const EX = CD.map((c) => c.findIndex((v) => v >= q - 1e-9) + 1);
  const s = GRID(80, 70, 4, (r, j) => (r <= EX[j] ? { c: NEW, v: r === EX[j] ? .85 : .4, t: CD[j][r - 1].toFixed(2) } : null), { cw: 82, ch: 56, lab: 'cell = cumulative exit prob. CDF(t); exits where it passes q = 0.6', lx: 60, rl: 't = ' })
    + TOK.map((_, j) => T(80 + j * 82 + 41, 70 + 4 * 56 + 32, '×' + EX[j], { z: 19, b: 800, c: EX[j] === 4 ? 'amber' : 'g' })).join('') + T(70, 70 + 4 * 56 + 32, 'loops', { a: 'end', z: 16, b: 800, c: 'mute' });
  slides.push({ part: 'p4', sub: 'Ouro: exit distribution and Q-exit', short: 'Ouro figure',
    title: 'Each token exits where cumulative exit probability passes q,\nand **decode keeps only the last step’s KV**', cues: [],
    foot: foot('Example: λ chosen per token, ' + tex(String.raw`\mathrm{CDF}(t) = 1 - \prod_{j\le t}(1-\lambda_j)`) + ' computed by hand (1 at T = 4). "sat" has λ = 0.1, 0.2, 0.3, so CDF 0.50 stays below q: 4 loops. The paper picks q globally · per task.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'How many loops before each token exits?' }, svk(90, 90, 640, 380, 1.3, s))
      + COST(1325, 352, 475, 'Cost (up to 4 loops)', [['loops', 'always 4', '1–4'], ['decode KV', '4×', '1× (last)'], ['gate training', '', 'stage 2']], .4)
      + cardS({ x: 1325, y: 652, w: 475, h: 288, d: .5, head: 'Why a uniform prior' }, inner(30, 86, 415, 19, 'A geometric prior leans toward early exit, so a global preference, not input difficulty, sets depth. The entropy term stops collapse to always 4 loops', 'b5')) });
}
{
  const T4 = [41.21, 60.43, 66.71, 67.45], X = (t) => 80 + (t - 1) * 150, Y = (v) => 40 + 230 - (v - 30) / 45 * 230;
  let g = axes(80, 40, 450, 230, [[1, 'T = 1'], [2, '2'], [3, '3'], [4, '4']], [[30, '30'], [45, '45'], [60, '60'], [75, '75']], X, Y, 'loops of the same Ouro 1.4B (axis)', 'MMLU')
    + poly(T4.map((v, i) => [X(i + 1), Y(v)]), NEW, 3.5) + T4.map((v, i) => dot(X(i + 1), Y(v), NEW, 7) + T(X(i + 1) + (i ? 0 : 34), Y(v) - 14, v.toFixed(2), { z: 16, b: 800, c: 'g' })).join('');
  g += T(640, 20, 'GSM8K, decode KV strategy (Table 14)', { a: 'start', z: 17, b: 800, c: 'mute' })
    + hb(820, 44, 220, 40, 78.92, 0, 90, 'var(--soft2)', 'Full (4× KV)', '78.92') + hb(820, 96, 220, 40, 78.85, 0, 90, NEW, 'Last-step (1×)', '78.85') + hb(820, 148, 220, 40, 18.73, 0, 90, SUB, 'First-step (1×)', '18.73');
  evid({ part: 'p4', sub: 'Ouro: belief and evidence', short: 'Ouro belief',
    title: 'Expectation: looping makes a model know more\n→ Ouro: **storage stays ~2 bit/param**; manipulation improves',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Does looping add storage or manipulation?' }, svk(30, 76, 1120, 340, .92, g)
      + inner(40, 412, 1100, 19, 'Synthetic tests (1M–40M, same parameters): Capo knowledge storage is <b class="g">about 2 bit/param</b> with or without loops; loops lead on Mano manipulation (figure only, no numbers)', 'b5')
      + src('Expectation (question in paper §6.1): "do LoopLMs achieve better performance by memorizing knowledge when the parameter count is not increased?" The same paper’s §1 also says "LoopLM can improve capacity per parameter"', 482)),
    nar: [['e', '1.4B · 2.6B have no same-parameter non-loop baseline; the only controlled comparison is synthetic (1M–40M): Capo storage about 2 bit/param regardless of loops, loops lead on Mano (figures only). Same 1.4B MMLU <b class="g">41.21 (T = 1) → 67.45 (T = 4)</b>. Headline: 1.4B · 2.6B match 4B · 8B dense'],
      ['l', 'RL gave no gain over SFT: vLLM/SGLang’s fixed execution path "<b class="am">breaks under LoopLM\'s variable-depth</b> computation". Performance drops when extrapolating beyond training depth 4 (T = 5–8). Nanbeige4.2 cites Ouro as an upcycling example and counters that from-scratch is "significantly better"']],
    foot: foot(paper('Ouro (LoopLM)', 2025, '2510.25741') + ' §6.1 Fig.6, Tables 10 · 14, §4.5, §5.3. Counterpoint: arXiv:2607.22083 §2.1. Bars start at 0.') });
}
drv({ part: 'p4', sub: 'Parallel Loop Transformer: derivation', short: 'PLT derivation', steps: 3,
  title: 'Vanilla loop latency and KV scale with loop count,\nso PLT **overlaps loops of different tokens in one forward**',
  head: 'How to keep L loops of FLOPs but cut latency · KV to one loop’s level?',
  rows: [[tex(String.raw`\text{vanilla}:\ \text{loops } 1 \to 2 \to \cdots \to L \text{ of token } i \text{ in order}\qquad \underbrace{\text{latency } \class{am}{Lt},\ \ \text{KV } \class{am}{O(Lnd)}}_{\text{compute } LC}`), 0, 130],
    [tex(String.raw`\text{CLP}:\ \class{g}{(\text{token } i,\ \text{loop } 1) \parallel (\text{token } i-1,\ \text{loop } 2)}\ \text{in one micro-batch}\qquad \underbrace{\text{latency} \approx t}_{\text{memory-bound}}`), 1, 130],
    [tex(String.raw`\text{loop} \ge 2:\ \text{share loop-1 KV} + \text{G-SWA}:\ \ \tilde y = g \odot y_{\text{local}} + (1-g) \odot y_{\text{global}},\ \ w = 64`), 2, 100],
    [tex(String.raw`\text{KV}:\ O(Lnd) \to \class{g}{O\big(nd + (L-1)wd\big)},\qquad \text{compute stays } LC`), 3, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'In a vanilla loop "per-token compute, wall-clock latency, and KV-cache size all <b class="am">scale linearly, O(L)</b>, with the number of loops" and "it mainly helps under equal-parameter comparisons". The comparison target is the generic "vanilla loop"; Ouro (released one day apart) is not cited'],
    ['i', 'Decode is memory-bound, so <b class="g">overlapping different loops of different tokens in one forward</b> keeps FLOPs but barely adds latency ("the extra decoding latency is negligible"), and sharing loop-1 KV from loop 2 with a small window keeps KV flat']],
  foot: foot(paper('Parallel Loop Transformer for Efficient Test-Time Computation Scaling', 2025, '2510.24824') + ' Abstract, §1, §2.1, §2.2 Alg.1 · 2 eq. (2), Table 1. t: vanilla one-loop latency, C: one-loop compute, n: context length, d: dimension.') });
{
  /* 시간축 = forward 슬롯. token 5개, loop 2회 */
  const slot = (x, y, a, c) => B(x, y, 70, 46, c, c === NEW ? 'var(--gs)' : 'var(--soft)', 6) + a.map((t, k) => T(x + 35, y + 20 + k * 18, t, { z: 13, b: 700 })).join('');
  let s = T(0, 20, 'vanilla loop-2: 10 forwards', { a: 'start', z: 18, b: 800, c: 'amber' });
  for (let i = 0; i < 10; i++) s += slot(i * 78, 36, [TOK[Math.floor(i / 2)], 'loop ' + (i % 2 + 1)], SUB);
  s += T(0, 132, 'PLT-2 (CLP): 6 forwards', { a: 'start', z: 18, b: 800, c: 'g' });
  for (let i = 0; i < 6; i++) { const a = []; if (i < 5) a.push(TOK[i] + ' · 1'); if (i > 0) a.push(TOK[i - 1] + ' · 2'); s += slot(i * 78, 148, a, NEW); }
  s += AR(0, 230, 780, 230, 'var(--mute)', 2) + T(790, 236, 'time (forward slots)', { a: 'start', z: 15, b: 700, c: 'mute' });
  const k = KVR(170, 270, 420, [['vanilla loop 1', 1, SUB], ['vanilla loop 2', 1, SUB, '8192'], ['PLT loop 1', 1, NEW], ['PLT loop 2 (w)', 64 / 4096, NEW, '4096 + 64 = 4160', 1 - 64 / 4096]], { rh: 24, gp: 8, z: 15 });
  slides.push({ part: 'p4', sub: 'PLT: time × loop grid and KV', short: 'PLT figure',
    title: 'For 5 tokens vanilla takes 10 forwards and PLT 6,\nand **loop 2 adds only a 64-slot KV window**', cues: [],
    foot: foot('Example: 5 tokens, L = 2, context n = 4096, w = 64 (paper values). KV slots: vanilla ' + tex(String.raw`2 \times 4096 = 8192`) + ', PLT ' + tex(String.raw`4096 + 64 = 4160`) + ' (about 1.02×, computed by hand). The paper assumes a slot is memory-bound, so carrying two tokens barely changes latency.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'Two decode loops in order vs overlapped' }, svk(80, 84, 1000, 420, 1.15, s + k)) });
}
{
  const M = [['base', 34.7, 4.8, 280], ['loop-2', 39.7, 9.4, 560], ['PLT-2', 39.7, 4.9, 284]], C = ['var(--soft2)', SUB, NEW];
  const panel = (x0, lab, idx, mx, fmt) => T(x0, 20, lab, { a: 'start', z: 18, b: 800, c: 'mute' }) + M.map((m, i) => hb(x0 + 80, 44 + i * 58, 190, 42, m[idx], 0, mx, C[i], i ? '' : '', fmt(m[idx]))).join('');
  let g = M.map((m, i) => T(0, 44 + i * 58 + 28, m[0], { a: 'start', z: 19, b: 800, c: i === 2 ? 'g' : i === 1 ? 'amber' : 'ink' })).join('')
    + panel(100, 'avg score ↑', 1, 45, (v) => v.toFixed(1)) + panel(420, 'decode latency (ms) ↓', 2, 11, (v) => v.toFixed(1)) + panel(740, 'KV cache ↓', 3, 640, (v) => v + 'M');
  g += T(0, 250, 'latency vs vanilla at batch 4 · 8 · 16 · 32 · 64 (Table 3)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(240, 272, 700, 40, 1.99, 0, 2.2, SUB, 'loop-2', '1.96–1.99×') + hb(240, 322, 700, 40, 1.06, 0, 2.2, NEW, 'PLT-2', '1.02–1.06×');
  evid({ part: 'p4', sub: 'PLT: belief and counterexample', short: 'PLT belief',
    title: 'Belief: more loops at equal parameters is a gain\n→ PLT: **at equal latency, vanilla loops gain nothing**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Accuracy · latency · KV at equal active parameters (Table 2)' }, svk(40, 80, 1100, 380, 1.0, g)
      + src('Belief (paper §2.1): "it mainly helps under equal-parameter comparisons; under equal-latency budgets … the vanilla loop transformer offers no inherent advantage and can be worse"', 470)),
    nar: [['e', 'Controlled ablation (Table 2, Seed-MoE 680M/13B, 150B tokens, batch 4; avg / latency ms / KV): base 34.7 / 4.8 / 280M, loop-2 39.7 / 9.4 / 560M, +CLP 39.6 / 5.9 / 560M, PLT-2 <b class="g">39.7 / 4.9 / 284M</b>, PLT-3 40.8 / 5.0 / 287M. Latency by batch (Table 3): PLT-2 1.02–1.06×, loop-2 1.96–1.99×'],
      ['l', 'No limitations section. Compute stays LC, so FLOPs do not drop; KV sharing alone "lowers average accuracy benefit by 3.4 points"; +CLP is 1.50× at batch 64. The later LoopCoder-v2 points to CLP’s "<b class="am">positional mismatch</b> at each loop boundary" and reports 3 loops falling to SWE-bench Verified 27.6%']],
    foot: foot(paper('Parallel Loop Transformer', 2025, '2510.24824') + ' §2.1, §3.1.2 Table 2, §3.1.3 Table 3. Follow-up: arXiv:2606.18023 Abstract · §1. Bars start at 0.') });
}
{
  const s = B(0, 300, 260, 104, 'var(--mute)', 'var(--soft)', 8) + T(130, 346, 'Prelude L1~26', { z: 18, b: 800 }) + T(130, 374, '26 layers', { z: 15, b: 700, c: 'mute' })
    + B(0, 176, 260, 112, NEW, 'var(--gs)', 8) + T(130, 226, 'Loop L27~54', { z: 18, b: 800, c: 'g' }) + T(130, 254, '28 layers, same weights, twice', { z: 15, b: 700, c: 'g' })
    + B(0, 68, 260, 96, 'var(--mute)', 'var(--soft)', 8) + T(130, 110, 'Coda L55~78', { z: 18, b: 800 }) + T(130, 138, '24 layers', { z: 15, b: 700, c: 'mute' })
    + L(260, 196, 300, 196, 'stroke:' + NEW + ';stroke-width:3') + L(300, 196, 300, 268, 'stroke:' + NEW + ';stroke-width:3') + AR(300, 268, 262, 268, NEW, 3) + T(310, 238, '× 2', { a: 'start', z: 18, b: 800, c: 'g' })
    + ML(130, 30, ['Damp Gate:   ', tex(String.raw`x_r = x_{r-1} + \beta_r (h_r - x_{r-1})`)], { z: 15, b: 700, c: 'g' });
  const k = T(0, 20, 'KV of loop layers (context →)', { a: 'start', z: 17, b: 800, c: 'mute' })
    + KVR(130, 44, 280, [['Pass 1', 1, NEW, 'sparse KV (top-k)'], ['Pass 2', 128 / 4096, NEW, '+ 128 token window', 1 - 128 / 4096]], { rh: 34, gp: 26 })
    + AR(270, 80, 270, 104, 'var(--mute)', 2) + T(282, 98, 'reuse', { a: 'start', z: 14, b: 700, c: 'mute' });
  evid({ part: 'p4', sub: 'GLM-5.4: where it was stuck and method', short: 'GLM-5.4 problem',
    title: 'Looped-from-scratch trails unshared at equal compute,\nso GLM-5.4 **loops a trained base’s middle 28 layers twice**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Turning a trained 78-layer base into a loop model (per the diagram)' }, svk(60, 90, 360, 420, 1.1, s) + svk(520, 120, 620, 160, 1.0, k)
      + inner(520, 330, 620, 19, 'Loop 2 reuses the sparse KV and attention indices chosen in loop 1 and keeps its own KV only within a window: "an extra loop only costs one sliding window of KV cache"', 'b5')),
    nar: [['p', '"reasoning-intensive tasks benefit from more effective compute … Stacking parameters and memorizing data cannot solve this." Citing unnamed prior work: "looped models trained from scratch <b class="am">still lag behind unshared models</b> under the same pre-training compute budget". The only prior work named is the 2018 Universal Transformer'],
      ['i', '<b class="g">Converting a trained base into a loop model by continued training</b> can "raise the intelligence ceiling with a relatively small compute overhead", and loop 2 reuses loop 1’s sparse KV, so a loop costs only one window']],
    foot: foot('Z.ai, ' + ref('"GLM-5.4: Toward Generalized Coding with Our First Loop Transformer"', 'https://z.ai/blog/glm-5.4') + ', blog, 2026-11-23: The Loop Architecture, From Pre-Trained Base, Architectural Modifications. Layer numbers, the Damp Gate name · formula and the 128-token window come from the blog’s architecture diagram (the text says "independent per-token gates"). Total parameters are given only as "750B scale".') });
}
{
  const R = [['30B, same params (blog table image)', 'Baseline', '+ Loop', 'Avg output length'], ['AIME25', '19.17', '30.42', '−2%'], ['GPQA-Diamond', '47.58', '56.26', '−11.7%'], ['MMLU-Pro', '71.65', '75.05', '−14.9%']];
  evid({ part: 'p4', sub: 'GLM-5.4: evidence', short: 'GLM-5.4 evidence',
    title: 'In a 30B equal-parameter comparison loops lift AIME25\n**from 19.17 to 30.42**, but there is no 750B comparison',
    body: table(120, 352, [470, 200, 200, 270], R, 84, 20, (i, j) => j === 2 && i > 0, .2)
      + cardS({ x: 120, y: 730, w: 1180, h: 210, d: .3, head: 'Two statements with different baselines' }, inner(40, 84, 540, 19, 'GLM-5.4: from-scratch looped lags <b class="am">unshared</b> at equal compute → retrofit a base', 'b5') + inner(620, 84, 520, 19, 'Nanbeige4.2: training looped from scratch is "significantly better" than <b class="g">upcycling</b>', 'b5')),
    nar: [['e', 'Controlled comparison (30B, same architecture as the 750B base, same params, about 10% more training compute, after 200K long-context SFT, thinking mode): AIME25 <b class="g">19.17 → 30.42</b>, GPQA-D 47.58 → 56.26, MMLU-Pro 71.65 → 75.05. No 750B loop on/off · index-reuse ablation numbers. Headline: "comparable to 2T-3T parameter models"'],
      ['l', '"it tends to get caught in overly long <b class="am">\'marathon thinking\' loops</b>"; open: "adaptive compute so harder tokens dynamically get more iterations" and gains vs loop count · model size. Loops fixed at 2. Baselines differ: GLM-5.4 says from-scratch looped lags unshared at equal compute; Nanbeige4.2 says training looped from scratch is "significantly better" than upcycling']],
    foot: foot(ref('Z.ai GLM-5.4 blog', 'https://z.ai/blog/glm-5.4') + ' (2026-11-23) intro, Scaling Correctness & Controlled Iso-Parameter Ablations, comparison table image, Looking Ahead. Nanbeige4.2: arXiv:2607.22083 §2.1. Neither source explains the discrepancy.') });
}

/* ---------- PART 5 정리 ---------- */
{
  const R = [['Method', 'Changed slot (share · loops · halt · KV)', 'Evidence headline', 'Same branch (selected)'],
    ['ACT', 'halt: cumulative halting + remainder, ponder cost', 'parity error ~40% → under 5%', 'AdaPonderLM'],
    ['Universal Transformer', 'share: one block looped in depth; halt: per-position ACT', 'WMT14 28.9 vs 28.0 (same params)', 'Subformer · Takase & Kiyono'],
    ['ALBERT', 'share: all layers + embedding factorization', 'all-shared −1.5 ~ −2.5 (Table 4)', 'Sparse UT · MoEUT'],
    ['PonderNet', 'halt: halting distribution + geometric prior KL', 'bAbI error 0.15 vs 0.29', 'Think-at-Hard']];
  slides.push({ part: 'p5', sub: 'Summary ① halting · sharing origins', foot: foot('ALBERT −1.5 = 80.1 − 81.6 (E = 128), −2.5 = 79.8 − 82.3 (E = 768), values from the §4.5 text.'), title: 'The halting branch made halting a probability model;\n**the sharing branch cut parameters but not compute**', short: 'Summary ①', cues: [],
    body: table(120, 352, [300, 540, 440, 360], R, 100, 20, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Method', 'Changed slot (share · loops · halt · KV)', 'Evidence headline', 'Same branch (selected)'],
    ['Relaxed Recursive', 'share: fold pretrained layers + per-loop LoRA', '51.7% vs 38.2% (same size)', ''],
    ['Mixture-of-Recursions', 'halt: per-token router; KV: active tokens only', 'equal FLOPs: NLL 2.7511 · 43.1', 'Mixture-of-Depths (routing)'],
    ['Huginn', 'loops: sampled in training, input re-injected', 'GSM8K CoT 1.82 → 9.02 (FLOPs unmatched)', 'Parcae · LoopFormer · Hyperloop'],
    ['Retrofitted Recurrence', 'share: pretrained layer group as the core', 'GSM8K 51.2 vs 45.2', 'ETD'],
    ['Ouro', 'halt: uniform-prior exit gate; KV: last step', 'MMLU 41.21 → 67.45 (same model)', 'Nanbeige4.2'],
    ['Parallel Loop Transformer', 'KV: loop-1 shared + window; overlapped loops', 'loop-2 accuracy at 1.02–1.06× latency', 'LoopCoder-v2 · LoopSpec'],
    ['GLM-5.4', 'share: middle 28 layers ×2; KV: reuse + window', '30B AIME25 19.17 → 30.42', 'Loopie · SMELT · LoopTitan']];
  slides.push({ part: 'p5', sub: 'Summary ② recursion · test-time depth', title: 'The recursion branch started by folding pretrained models;\n**the test-time branch tackled loop count and KV cost**', short: 'Summary ②', cues: [],
    body: table(120, 346, [320, 520, 440, 360], R, 66, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['Method', 'Params', 'Training FLOPs', 'KV (decode)', 'Decode latency'],
    ['vanilla loop ×R (UT · ALBERT etc.)', 'P (one block)', 'R · C', 'R · K', 'R · t'],
    ['Relaxed Recursive', 'P + LoRA', 'R · C + LoRA', 'R · K', 'R · t (2.66× simulated)'],
    ['Mixture-of-Recursions', 'P + router', 'active tokens only', tex(String.raw`\tfrac{R+1}{2}\,K`) + ' or K', 'up to 2.06× throughput'],
    ['Huginn (r = 32)', '3.5B', '~32B-class (8 backprop)', 'r · K', 'r · t'],
    ['Ouro (up to 4 loops)', 'P + gate', '4 · C', 'K (last step only)', '1–4 loops per token'],
    ['Parallel Loop Transformer', 'P', 'R · C (unchanged)', 'K + (R − 1) w', '~t (1.02–1.06×)'],
    ['GLM-5.4 (2 loops)', '28 layers shared', '~10% more at 30B', 'K + one window', 'no figures given']];
  slides.push({ part: 'p5', sub: 'Cost grid', title: 'Loops keep parameters but pay R× FLOPs;\n**MoR · Ouro · PLT win back only KV and latency**', short: 'Cost', cues: [],
    foot: foot('P: parameters of one block, C: one-loop compute, K: one loop’s KV, t: one-loop decode latency, w: window length. The MoR formula is recursion-wise caching assuming tokens split evenly by depth (paper §2.2.2). Huginn 32B: a §5.1 sentence. GLM-5.4 10%: condition of the 30B comparison.'),
    body: table(120, 346, [380, 210, 330, 340, 380], R, 68, 19, (i, j) => (i === 3 || i === 5 || i === 6) && j >= 3, .2) });
}
{
  const R = [['Model', 'Setup', 'Training', 'Release · result'],
    ['Ouro-1.4B · 2.6B (ByteDance)', 'shared layers up to 4× + exit gate', '7.7T tokens, loops from pretraining', 'open weights on HF'],
    ['Nanbeige4.2-3B', 'layer stack passed twice, loop 2 stores KV too', '28T tokens from scratch', 'open weights on HF'],
    ['LoopCoder-v2 (7B)', 'PLT design, 2 loops', '18T tokens from scratch', 'SWE-bench V 43.0 → 64.4 (3 loop 27.6)'],
    ['GLM-5.4 (Z.ai)', 'GLM-5 base, 28 layers ×2 + KV reuse · window', 'continued training of the base', 'commercial; open weights only announced']];
  slides.push({ part: 'p5', sub: 'Adoption in 2026', title: 'Open looped models of 2026 built loops in from the start;\n**only GLM-5.4 retrofitted a trained base**', short: 'Adoption 2026', cues: [],
    foot: foot('Sources: arXiv:2510.25741 Abstract, arXiv:2607.22083 Abstract · §2.1, arXiv:2606.18023 Abstract · §1 (HF link on page 1), ' + ref('Z.ai GLM-5.4 blog', 'https://z.ai/blog/glm-5.4') + ' Open Weights section. Nanbeige4.2’s layer count was not found in the paper.'),
    body: table(120, 352, [390, 460, 370, 420], R, 96, 20, (i, j) => j === 2 && i > 0, .2)
      + cardS({ x: 120, y: 860, w: 1680, h: 80, d: .3 }, inner(40, 24, 1600, 19, 'Nanbeige4.2 does not use loop-2 KV sharing: it halves KV, but "performance gains are consistently lower"', 'b5 m')) });
}
{
  const C = [['Adaptive depth', 'GLM-5.4 loops a fixed 2 times and leaves "adaptive compute" as future work', 'MoR’s top-k is hard to change after training'],
    ['Serving · RL', 'Ouro’s RL gained nothing because vLLM/SGLang’s fixed execution path cannot handle variable depth', 'Relaxed’s 2.66× is simulated, and KV of exited tokens remains open'],
    ['Extrapolation', 'Ouro degrades beyond training depth 4', 'LoopCoder-v2 drops to SWE-bench V 27.6% at 3 loops'],
    ['Baseline', 'Vanilla loops gain at equal parameters but not at equal latency (PLT)', 'On from-scratch vs retrofit, GLM-5.4 and Nanbeige4.2 compare different baselines and disagree']];
  slides.push({ part: 'p5', sub: 'Limits and open questions', title: 'Serving adaptive depth, extrapolating past training depth\nand baselines **remain open at the end of 2026**', short: 'Limits', cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 500, d: .2 + i * .1, cls: i === 3 ? 'gl' : '', head: c[0] },
      inner(30, 90, 345, 21, c[1], 'b7') + '<div class="abs" style="left:30px;right:30px;top:290px;border-top:1.5px solid var(--line)"></div>' + inner(30, 312, 345, 20, c[2], 'b5 m'))).join('') });
}

/* @@END */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [], body: el({ cls: 'end-t' }, 'End') });
window.DECK = { parts: PARTS, slides };
