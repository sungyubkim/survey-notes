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
/* 작은 비용 카드: rows [항목, 이전, 이 방법], 바뀐 칸은 초록 */
const COST = (x, y, w, head, rows, d) => cardS({ x, y, w, h: 96 + rows.length * 46, d: d == null ? .5 : d, head }, rows.map((r, i) => inner(28, 86 + i * 46, w * .42, 18, r[0], 'b7 m') + inner(28 + w * .42, 86 + i * 46, w * .25, 19, r[1], 'b5') + inner(28 + w * .68, 86 + i * 46, w * .3, 19, r[2], 'b5 g')).join(''));

/* 행렬 크기 라벨 색: 같은 크기 기호는 같은 색(tools/deck-common.js 참고) */
const DIMC = { 'V': '#0a84ff', 'H': '#ff9f0a', 'E': '#30d158' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: 'halting · 공유 원조' },
  { id: 'p3', tag: 'PART 3', name: '사전학습 LM의 재귀' },
  { id: 'p4', tag: 'PART 4', name: 'test-time 깊이' },
  { id: 'p5', tag: 'PART 5', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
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
  emb: [20, 250, 150, 40, 'embedding', [2]], pre: [200, 250, 130, 40, 'prelude', [4], 1], core: [370, 250, 170, 40, '공유 블록 θ', [2, 3, 4]],
  halt: [610, 250, 160, 40, 'halting · exit', [2, 3, 4]], coda: [810, 250, 130, 40, 'coda', [4], 1], out: [980, 250, 140, 40, '출력'],
  inject: [200, 170, 150, 40, '입력 재주입', [4], 1], rep: [490, 170, 150, 40, '반복 × R', [4]],
  lora: [370, 350, 170, 40, '반복별 LoRA', [3], 1], kv: [610, 350, 160, 40, 'loop별 KV', [3, 4]] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~4: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 halting · 공유 원조', 'halting, 블록 공유, embedding 분해'], [3, 'PART 3 사전학습 LM의 재귀', '사전학습 층으로 공유 블록, token별 깊이'], [4, 'PART 4 test-time 깊이', 'prelude · core · coda, 반복 수, loop KV']],
  2: [['ACT', ['halt'], '누적 halting 확률로 단계 수를 정함'], ['Universal Transformer', ['core', 'halt'], '공유 블록을 깊이 방향으로, 위치별 ACT'], ['ALBERT', ['emb', 'core'], 'embedding 분해, 층을 모두 공유'], ['PonderNet', ['halt'], '멈출 확률을 정확히 계산하는 모델']],
  3: [['Relaxed Recursive', ['core', 'lora'], '사전학습 층으로 초기화, 반복별 LoRA'], ['Mixture-of-Recursions', ['halt', 'kv'], 'router로 token별 깊이, KV 절약']],
  4: [['Huginn', ['pre', 'inject', 'coda', 'rep'], 'prelude · core · coda, 입력 재주입'], ['Retrofitted Recurrence', ['core'], '사전학습 모델의 층 묶음을 core로'], ['Ouro', ['halt', 'kv'], 'exit 분포 · Q-exit, decode KV는 마지막만'], ['PLT', ['rep', 'kv'], '다른 token의 loop를 한 forward에'], ['GLM-5.4', ['core', 'rep'], '학습된 base의 가운데 28층을 2회']] };
/* 고정 선: 가운데 줄이 forward, 위 고리가 반복(halting · exit에서 공유 블록으로), 아래는 반복마다 붙는 LoRA와 KV */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'),
    dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(0, 96, 1250, 340, 'var(--line)', 'var(--soft)', 16) + T(16, 122, 'looped 모델의 forward 한 번', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [[170, 199], [330, 369], [540, 609], [770, 809], [940, 979]].map(([a, b]) => ar(a, 270, b, 270)).join('')
    + ln(690, 250, 690, 190) + ar(690, 190, 641, 190) + ln(490, 190, 455, 190) + ar(455, 190, 455, 249) + dl(350, 190, 455, 190) + dl(95, 250, 95, 190) + dl(95, 190, 199, 190)
    + ar(455, 350, 455, 291) + ln(520, 290, 520, 315) + ln(520, 315, 690, 315) + ar(690, 315, 690, 349); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1290, ny: 330, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음.', '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Looped Transformer', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'font-size:132px' }, 'Looped Transformer')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'ACT · Universal Transformer에서 Ouro · PLT · GLM-5.4까지 · 갈래 3개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['halting', 'ACT → PonderNet → Ouro', '누가 멈추나: halting 확률을 쌓아 token마다 반복 수를 정하고, 기하 사전에서 균등 사전 exit gate로 옴'],
    ['공유', 'UT · ALBERT → Relaxed Recursive → MoR', '무엇을 공유하나: 전층 공유에서 사전학습 모델을 접고 LoRA로 풀거나, token별 깊이를 router로 배움'],
    ['test-time 깊이', 'Huginn → Retrofitted · Ouro · GLM-5.4', '몇 번 돌리나: 추론 때 반복을 늘리고, 사전학습 모델을 개조해 처음부터 학습하는 비용을 피함. Ouro는 이득이 조작 능력에서 온다고 봄'],
    ['서빙 비용', 'PLT · GLM-5.4', 'KV를 어떻게 두나: 반복은 지연 · KV를 R배로 늘리므로 1회차 KV를 공유하고 window만 새로 둠']];
  slides.push({ part: 'p1', sub: '결론', title: '블록 하나를 여러 번 돌려 파라미터와 깊이를 떼고\n**멈춤 · 공유 · 반복 수 · KV를** 갈래마다 바꿔 왔습니다', short: '결론', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + i * 425, y: 360, w: 405, h: 560, d: .2 + i * .1, cls: i === 3 ? 'gl' : '', head: k[0] },
      inner(28, 96, 350, 23, k[1], 'b8') + hr(300) + inner(28, 324, 350, 21, k[2], i === 3 ? 'b7 g' : 'b5 m'))).join('') });
}
/* 동기 ①: 층마다 고유 가중치(깊이 = 파라미터)와 모든 token이 같은 깊이 */
{
  const TH = [tex(String.raw`\theta_1`), tex(String.raw`\theta_2`), tex(String.raw`\theta_3`), tex(String.raw`\theta_4`), tex(String.raw`\theta_5`), tex(String.raw`\theta_6`)];
  const PC = ['var(--ink)', SUB, BLUE, 'var(--mute)', SUB, BLUE];
  const th = tex(String.raw`\theta`);
  let s = T(110, 30, 'Transformer: 가중치 6벌', { z: 19, b: 800, c: 'amber' }) + T(440, 30, 'loop: 가중치 1벌을 6번', { z: 19, b: 800, c: 'g' })
    + STK(10, 60, 200, 46, TH.map((t, i) => [['층 ' + (i + 1) + '  ', t], PC[i], 'var(--soft)']), null, { gap: 10 })
    + STK(330, 60, 200, 46, TH.map(() => [['같은 블록  ', th], NEW, 'var(--gs)']), [0, 5, '6회', NEW], { gap: 10 })
    + T(110, 410, '깊이 6 = 파라미터 6배', { z: 18, b: 700, c: 'amber' }) + T(430, 410, '깊이 6 = 파라미터 1배', { z: 18, b: 700, c: 'g' });
  s += GRID(740, 110, 6, () => ({ c: SUB, v: .62 }), { lab: '깊이 × token: 칸 = 그 token이 그 층을 지남', lx: 70, rl: '층 ' }) + T(932, 440, '6 token 모두 6층을 똑같이 지남', { z: 18, b: 800, c: 'amber' });
  slides.push({ part: 'p1', sub: '왜 필요한가 ① 깊이가 파라미터와 묶임', short: '동기: 깊이 = 파라미터',
    title: '층마다 가중치가 다르면 깊이를 늘릴 때 파라미터도 늘고\n**모든 token이 같은 깊이를** 지납니다', cues: [],
    foot: foot(paper('Attention Is All You Need', 2017, '1706.03762') + ' §3.1(base N = 6, 층마다 고유 가중치). 인용: Universal Transformer, arXiv:1807.03819 §1. 격자는 예시 문장 token 6개.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '깊이를 늘리려면 무엇을 더 내야 하나?' }, svk(30, 80, 1120, 470, 1, s))
      + LC(1325, 352, 475, 588, [['깊이 = 파라미터', 'N층 Transformer는 가중치가 N벌이라 깊이를 2배로 하면 파라미터도 2배', 150],
        ['모든 token이 같은 깊이', '쉬운 token도 어려운 token도 N층을 똑같이 지나고, 입력에 따라 연산량을 바꿀 수 없음', 170],
        ['UT가 짚은 것', '"the Transformer with its fixed stack of distinct layers <b class="am">foregoes RNNs\' inductive bias</b> towards learning iterative or recursive transformations"', 200, 18]]) });
}
/* 동기 ②: loop R회로 얻는 것과 내는 것 */
{
  const R = 4, rows = [['실효 깊이', R, NEW, '4배'], ['파라미터', 1, NEW, '1배'], ['FLOPs / token', R, SUB, '4배'], ['KV cache', R, SUB, '4배'], ['decode 지연', R, SUB, '4배']];
  const X1 = 280 + 640 / 4.4;
  let s = T(0, 20, 'R = 1(블록을 한 번 통과)을 1로 둔 배수, R = 4 예시', { a: 'start', z: 18, b: 800, c: 'mute' })
    + L(X1, 44, X1, 430, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:5 4') + T(X1, 452, 'R = 1', { z: 15, b: 700, c: 'mute' });
  rows.forEach((r, i) => { s += hb(280, 56 + i * 74, 640, 44, r[1], 0, 4.4, r[2], r[0], r[3]); });
  s += T(0, 448, '얻는 것(초록) · 내는 것(호박)', { a: 'start', z: 17, b: 700, c: 'mute' });
  slides.push({ part: 'p1', sub: '왜 필요한가 ② loop로 얻는 것과 내는 것', short: '동기: 얻는 것 · 내는 것',
    title: 'loop R회는 파라미터를 그대로 두고 깊이를 R배로 늘리지만\n**FLOPs · KV · decode 지연도 R배**가 됩니다', cues: [],
    foot: foot('예시: 블록 하나를 R = 4회 반복하고, 회차마다 KV를 따로 저장하며 회차를 순서대로 계산한다고 가정(배수는 직접 계산). 실측: arXiv:2510.24824 Table 2(Seed-MoE 680M/13B, batch 4), arXiv:2510.25741 Table 14.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 블록을 4번 돌리면 무엇이 몇 배가 되나?' }, svk(60, 84, 1060, 470, 1, s))
      + LC(1325, 352, 475, 588, [['실측: PLT의 vanilla loop-2', 'Seed-MoE 680M/13B, batch 4에서 decode 지연 <b class="am">4.8 → 9.4 ms</b>, KV 280M → 560M', 160],
        ['실측: Ouro 1.4B (T = 4)', '회차마다 KV를 두면 cache 4배(Full). 마지막 회차 것만 두면 1배', 160],
        ['그래서', '같은 파라미터 · 같은 FLOPs · 같은 지연 중 <b class="g">무엇을 맞추고 비교하나</b>가 결론을 바꿈', 160]]) });
}
/* 계보도: 열 = 갈래(halting · 공유 · 공유 · test-time 셋), 줄은 대략 연도순. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 점선 상자는 다른 곳(외부 · 다른 갈래 · 일반명사 · 이름 없는 선행 연구)에서 온 문제, 회색 화살표는 "채택"(연결 판정에서 뺌).
 * UT → Huginn, Ouro → PLT, Retrofitted · PLT → GLM-5.4 실선은 그리지 않는다(인용 없음 · related work만) */
{
  const X = [0, 282, 564, 846, 1128, 1410], W = 262, H = 40, P = 58, Yr = (r) => 4 + r * P;
  const ST = { ha: [SUB, 'var(--soft)'], sh: ['var(--ink)', 'var(--soft)'], pr: [BLUE, 'var(--bs)'], tt: [NEW, 'var(--gs)'], st: ['var(--mute)', 'var(--soft)'] };
  const N = {}, node = (id, c, r, name, sub, k) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 18, name, { z: 16.5, b: 800 }) + T(x + W / 2, y + 35, sub, { z: 12.5, b: 500, c: 'mute' }); };
  const tag = (id, c, r, a, b) => { const x = X[c], y = Yr(r); N[id] = { x, y }; return B(x, y, W, H, 'var(--mute)', 'none', 10, true) + T(x + W / 2, y + 17, a, { z: 13, b: 800, c: 'mute' }) + T(x + W / 2, y + 34, b, { z: 12.5, b: 600, c: 'mute' }); };
  let s = [['TF', 1, 0, 'Transformer', '2017 · 층마다 고유 가중치 (출발점)', 'st'], ['AC', 0, 1, 'ACT', '2016 · 누적 halting + ponder cost', 'ha'],
    ['UT', 1, 2, 'Universal Transformer', '2018 · 공유 블록 반복 + 위치별 ACT', 'sh'], ['AL', 2, 2, 'ALBERT', '2019 · 층 사이 전부 공유', 'sh'],
    ['PN', 0, 4, 'PonderNet', '2021 · halting 확률 모델 + 기하 사전', 'ha'], ['RR', 1, 5, 'Relaxed Recursive', '2024 · 사전학습 모델 접기 + LoRA', 'pr'],
    ['MR', 1, 7, 'Mixture-of-Recursions', '2025 · token별 깊이 router', 'pr'], ['HU', 3, 2, 'Huginn', '2025 · prelude · core · coda', 'tt'],
    ['RE', 3, 5, 'Retrofitted Recurrence', '2025 · 사전학습 층 묶음을 감기', 'tt'], ['OU', 4, 5, 'Ouro', '2025 · 7.7T token + exit gate', 'tt'],
    ['PL', 5, 5, 'Parallel Loop Transformer', '2025 · loop 겹치기 + KV 공유', 'tt'], ['GL', 5, 8, 'GLM-5.4', '2026 · base 28층을 2회', 'tt']].map((a) => node.apply(null, a)).join('');
  s += tag('tR', 0, 0, 'RNN (외부)', '연산량을 실험자가 미리 정함') + tag('tB', 2, 1, 'BERT 확장 (외부)', 'GPU/TPU 메모리 · 통신 한계') + tag('tC', 3, 1, 'CoT (다른 갈래)', '추론을 token 하나로 내려야 함')
    + tag('tV', 5, 4, 'vanilla loop (일반명사)', '지연 · KV가 loop 수에 비례') + tag('tG', 5, 7, '이름 없는 선행 연구', 'from-scratch looped < unshared');
  const EL = (x, y, t, a, c) => ML(x, y, [].concat(t), { a: a || 'start', z: 13, b: 700, c: c || 'mute' });
  const ax = (id) => N[id].x + 34, bot = (id) => N[id].y + H, cy = (id) => N[id].y + H / 2, mid = (r) => Yr(r) + H / 2 + 5;
  const sl = (c, w) => 'stroke:' + c + ';stroke-width:' + (w || 2.2);
  const V = (a, b, c, lab, ly, lc) => AR(ax(a), bot(a), ax(b), N[b].y - 1, c, 2.2) + (lab ? EL(ax(a) + 10, ly, lab, 'start', lc) : '');
  const D = (a, b) => L(ax(a), bot(a), ax(b), N[b].y - 9, 'stroke:var(--mute);stroke-width:2;stroke-dasharray:6 4') + AR(ax(b), N[b].y - 10, ax(b), N[b].y - 1, 'var(--mute)', 2);
  const GR = 'var(--soft2)', lane = Yr(8) + H / 2, ox = N.OU.x + 70;
  const e = D('tR', 'AC') + D('tB', 'AL') + D('tC', 'HU') + D('tV', 'PL') + D('tG', 'GL')
    + V('TF', 'UT', 'var(--ink)', '반복 편향 없음 · 길이 일반화 실패', mid(1), 'ink')
    + L(X[0] + W - 40, bot('AC'), X[0] + W - 40, cy('UT'), sl(GR)) + AR(X[0] + W - 40, cy('UT'), N.UT.x - 1, cy('UT'), GR, 2.2) + EL(X[0] + W - 50, mid(2), '채택: 위치별 halting', 'end')
    + AR(N.UT.x + W, cy('UT'), N.AL.x - 1, cy('UT'), GR, 2.2) + B(N.AL.x + 10, Yr(3) + 6, 196, 28, 'var(--soft2)', 'var(--soft)', 14) + T(N.AL.x + 108, Yr(3) + 25, '채택(UT): 층 사이 공유', { z: 13, b: 700, c: 'mute' }) + AR(N.AL.x + 108, Yr(3) + 6, N.AL.x + 108, bot('AL') + 1, GR, 2.2)
    + V('AC', 'PN', SUB, 'τ에 민감 · ponder cost 불연속', mid(3), 'amber')
    + V('UT', 'RR', BLUE, 'UT · ALBERT: LLM에서 성과 제한 · 처음부터 작은 모델', mid(4), 'blue')
    + L(N.AL.x + W - 30, bot('AL'), N.AL.x + W - 30, cy('RR'), sl(BLUE)) + L(N.AL.x + W - 30, cy('RR'), N.RR.x + W + 8, cy('RR'), sl(BLUE)) + AR(N.RR.x + W + 10, cy('RR'), N.RR.x + W + 1, cy('RR'), BLUE, 2.2)
    + V('RR', 'MR', BLUE, '깊이별 KV 그대로 · 모든 token 같은 깊이', mid(6), 'blue')
    + V('HU', 'RE', NEW, '800B from-scratch 비용 · 학습이 느림', mid(3), 'g')
    + L(N.HU.x + W, cy('HU'), ox, cy('HU'), sl(NEW)) + AR(ox, cy('HU'), ox, N.OU.y - 1, NEW, 2.2) + EL(ox + 10, mid(3), 'proof-of-concept · 작은 규모', 'start', 'g')
    + L(ax('PN'), bot('PN'), ax('PN'), lane, sl(SUB)) + L(ax('PN'), lane, ox, lane, sl(SUB)) + AR(ox, lane, ox, bot('OU') + 1, SUB, 2.2) + EL(ax('PN') + 10, lane - 8, '기하 사전은 이른 종료로 기움 (Ouro가 지적, 약한 연결)', 'start', 'amber');
  const LG = [['ha', 'halting'], ['sh', '공유'], ['pr', '사전학습 LM의 재귀'], ['tt', 'test-time 깊이']];
  const ly = Yr(9) + 22;
  const lg = LG.map((g, i) => B(i * 250, ly, 26, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(36 + i * 250, ly + 18, g[1], { a: 'start', z: 16, b: 600 })).join('')
    + B(1000, ly, 26, 22, 'var(--mute)', 'none', 6, true) + T(1036, ly + 18, '점선: 외부 · 다른 갈래 · 이름 없는 출처', { a: 'start', z: 16, b: 600 })
    + T(0, ly + 50, '같은 방향(인용 없음): GLM-5.4의 base 개조는 Retrofitted와, 1회차 KV 공유 + window는 PLT와 같지만 이름으로 인용한 선행 연구는 UT뿐 · PLT와 Ouro도 서로 인용하지 않음', { a: 'start', z: 17, b: 600, c: 'ink' })
    + T(0, ly + 78, '같은 갈래의 선택 논문 · halting · 공유: Subformer · Takase & Kiyono · Sparse UT · MoEUT · Think-at-Hard · AdaPonderLM\u2003\u2003재귀: Mixture-of-Depths(routing 출처)', { a: 'start', z: 17, b: 500, c: 'mute' })
    + T(0, ly + 104, 'test-time: ETD · Parcae · LoopFormer · Hyperloop · Nanbeige4.2 · LoopCoder-v2\u2003looped MoE: Loopie · SMELT · HySparse2 · LoopTitan\u2003서빙: TALA · LoopVQ · LoopSpec · MixLoop · LoopServe', { a: 'start', z: 17, b: 500, c: 'mute' })
    + T(0, ly + 130, '회색: 채택(방법을 그대로 가져다 씀, 연결 판정 제외)', { a: 'start', z: 17, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 논문이 남긴 한계(화살표 라벨)를 다음 논문이 풀며\n**halting · 공유 · 재귀 · test-time 깊이가** 나왔습니다', short: '계보도', cues: [],
    body: svg(124, 312, 1680, 724, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const th = tex(String.raw`\theta`);
  const m1 = STK(20, 10, 170, 34, [['P', 'var(--mute)'], [['core ', th], NEW, 'var(--gs)'], [['core ', th], NEW, 'var(--gs)'], ['C', 'var(--mute)']], [1, 2, '× R', NEW], { gap: 6, z: 15, lz: 16 });
  const m2 = GRID(60, 30, 4, () => ({ v: .7 }), { cw: 44, ch: 30, tz: 13, rz: 13 });
  const H2 = [2, 4, 1, 3, 1, 4], m3 = GRID(60, 30, 4, (r, j) => (r <= H2[j] ? { v: r === H2[j] ? .85 : .45, c: SUB } : null), { cw: 44, ch: 30, tz: 13, rz: 13 });
  const m4 = KVR(110, 10, 150, [['회차마다', 1, SUB, '× R'], ['마지막만', 1, NEW, '× 1'], ['1회차 + w', .14, NEW, '+ window', .86]], { rh: 26, gp: 12, z: 14 });
  const K = [['무엇을 공유하나', '전층 하나(UT · ALBERT), 묶음 + 반복별 LoRA(Relaxed), 가운데 층만(Huginn · GLM-5.4)', m1, 250],
    ['몇 번 돌리나 (R)', '고정(UT · GLM-5.4), 학습 때 무작위로 뽑음(Huginn 평균 32), 최대 4(Ouro)', m2, 160],
    ['누가 멈추나', 'halting 확률을 쌓음(ACT), 멈출 확률 분포(PonderNet · Ouro), router(MoR)', m3, 160],
    ['KV를 어떻게 두나', '회차마다 저장, 마지막 회차만(Ouro), 1회차 공유 + window(PLT · GLM-5.4)', m4, 300]];
  slides.push({ part: 'p1', sub: '통일 표기', title: '모든 방법을 공유 블록 하나의 반복으로 놓고\n**공유 · 반복 수 · 멈춤 · KV 네 칸만** 바꿔 읽습니다', short: '통일 표기', cues: [],
    foot: foot('P: prelude(앞 층), C: coda(뒤 층), e: 입력 embedding(Huginn처럼 매 반복에 다시 넣는 경우), ' + tex(String.raw`\lambda_r`) + ': r번째 반복에서 멈출 조건부 확률. 격자는 예시 문장 token 6개, 반복 4회. 멈춤 칸(진한 칸)은 예시 값.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 190, d: .2, cls: 'gl', head: '반복 r의 상태' }, '<div class="abs nw" style="left:60px;top:90px;font-size:31px">' + KT(tex(String.raw`h^{(0)} = P(x),\quad h^{(r)} = \class{g}{f_\theta}\big(h^{(r-1)},\, e\big),\ \ r = 1, \dots, R,\quad y = C\big(h^{(R)}\big),\quad p_r = \lambda_r \textstyle\prod_{j<r}(1-\lambda_j)`)) + '</div>')
      + K.map((k, i) => cardS({ x: 120 + i * 425, y: 566, w: 405, h: 374, d: .35 + i * .08, cls: i === 3 ? 'gl' : '', head: k[0] }, inner(24, 80, 357, 18, k[1], 'b5')
        + svk(24, 190, k[3] + 120, 170, 1, k[2]))).join('') });
}

mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 forward 한 번에서\n**공유 블록 · halting · 반복**을 바꿨습니다', '구조 지도');

/* ---------- PART 2 halting · 공유 원조 ---------- */
mapSlide(MAPCFG, 'p2', 2, 'halting · 공유 원조 갈래는 **블록을 공유하고**\n멈출 단계를 배웁니다', '원조 지도');
drv({ part: 'p2', sub: 'ACT: 유도', short: 'ACT 유도', steps: 3,
  title: 'RNN은 입력마다 연산량을 미리 정해야 해서\nACT는 **halting 확률을 쌓아 멈출 때를** 학습합니다',
  head: '단계 수를 sampling 없이 미분 가능하게 정하려면?',
  rows: [[tex(String.raw`h_t^n = \sigma\big(W_h s_t^n + b_h\big),\qquad N(t) = \min\Big\{n' : \textstyle\sum_{n=1}^{n'} h_t^n \ge 1-\epsilon\Big\}\quad \underbrace{\epsilon = 0.01}_{\text{한 번에 멈출 수 있게}}`), 0, 130],
    [tex(String.raw`R(t) = 1 - \textstyle\sum_{n<N(t)} h_t^n,\qquad p_t^n = \begin{cases} \class{g}{R(t)} & n = N(t) \\ h_t^n & n < N(t)\end{cases}`), 1, 130],
    [tex(String.raw`s_t = \class{g}{\textstyle\sum_{n} p_t^n\, s_t^n}\qquad \underbrace{\text{sampling 없이 평균 (mean-field)}}_{\text{출력 } y_t\text{도 같음}}`), 2, 110],
    [tex(String.raw`\hat{\mathcal L} = \mathcal L + \tau\,\textstyle\sum_t \rho_t,\quad \rho_t = \class{am}{N(t)} + R(t)\quad \underbrace{N(t) \le M = 100}_{\text{상한}}`), 3, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'RNN은 "it remains necessary for the experimenter to <b class="am">decide a priori</b> on the amount of computation allocated to a particular input"이고, Self-Delimiting NN은 halting 시간에 대한 기울기가 없으며, 확률적 halting은 "sampling noise will rapidly accumulate"'],
    ['i', '단계마다 halting 확률로 상태와 출력을 <b class="g">평균(mean-field)하면</b> sampling 없이 미분 가능한 "생각 횟수"를 학습할 수 있음("with no need for stochastic gradient estimates")']],
  foot: foot(paper('Adaptive Computation Time for Recurrent Neural Networks', 2016, '1603.08983') + ' §1, §2 식 (5)~(13). τ: time penalty(연산량 대 오차 가중치).') });
{
  /* 예시 halting 확률: token마다 h^n을 1 − ε(0.99)까지 쌓고 마지막 단계에 remainder R을 준다 */
  const HH = [[.995], [.4, .7], [.2, .3, .3, .5], [.6, .5], [.995], [.3, .4, .5]];
  const PP = HH.map((h) => { let c = 0; const p = []; for (let n = 0; n < h.length; n++) { if (c + h[n] >= .99 || n === h.length - 1) { p.push(1 - c); break; } p.push(h[n]); c += h[n]; } return p; });
  const RHO = PP.map((p) => p.length + p[p.length - 1]);
  let s = GRID(90, 70, 4, (r, j) => (r <= PP[j].length ? { c: r === PP[j].length ? NEW : SUB, v: .25 + .6 * PP[j][r - 1], t: PP[j][r - 1].toFixed(2) } : null), { cw: 92, ch: 56, lab: '칸 = 그 단계의 가중치 p (초록: 마지막 단계의 remainder R)' })
    + TOK.map((_, j) => T(90 + j * 92 + 46, 70 + 4 * 56 + 34, RHO[j].toFixed(1), { z: 19, b: 800, c: RHO[j] > 3 ? 'amber' : 'ink' })).join('') + T(80, 70 + 4 * 56 + 34, 'ρ = N + R', { a: 'end', z: 16, b: 800, c: 'mute' });
  /* 오른쪽: 'sat'의 누적 halting 확률(시간축 = 단계 n) */
  const h = HH[2], X = (n) => 70 + (n - .5) * 80, Y = (v) => 40 + 260 - v / 1.4 * 260;
  let c = 0, g = L(40, Y(.99), 400, Y(.99), 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 4') + T(44, Y(.99) - 8, '1 − ε = 0.99', { a: 'start', z: 15, b: 700, c: 'mute' });
  h.forEach((v, i) => { const top = Math.min(1, c + v), last = i === h.length - 1, val = last ? 1 - c : v;
    g += '<rect x="' + (X(i + 1) - 26) + '" y="' + Y(c + val).toFixed(1) + '" width="52" height="' + (Y(c) - Y(c + val)).toFixed(1) + '" rx="3" style="fill:' + (last ? NEW : SUB) + ';fill-opacity:.75"/>'
      + '<rect x="' + (X(i + 1) - 26) + '" y="' + Y(c).toFixed(1) + '" width="52" height="' + (Y(0) - Y(c)).toFixed(1) + '" rx="3" style="fill:var(--soft2);fill-opacity:.6"/>'
      + T(X(i + 1), Y(c + val) - 8, (last ? 'R = ' : '') + val.toFixed(1), { z: 15, b: 800, c: last ? 'g' : 'amber' }) + T(X(i + 1), 330, 'n = ' + (i + 1), { z: 15, b: 700, c: 'mute' }); c = top; });
  g += L(40, Y(0), 400, Y(0), 'stroke:var(--mute);stroke-width:1.5') + T(40, 20, '"sat"의 누적 확률 (시간축 = 단계)', { a: 'start', z: 16, b: 800, c: 'mute' });
  slides.push({ part: 'p2', sub: 'ACT: 누적 halting과 remainder', short: 'ACT 그림',
    title: '누적 halting 확률이 1 − ε을 넘는 단계에서 멈추면\n**token마다 다른 단계 수가 미분 가능하게** 정해집니다', cues: [],
    foot: foot('예시: token마다 halting 값 h를 정해 직접 계산. "sat"은 h = 0.2, 0.3, 0.3, 0.5라 누적 0.8 다음 단계에서 1 − ε을 넘어 N = 4, R = 1 − 0.8 = 0.2, ρ = 4 + 0.2. "The"는 ' + tex(String.raw`h^1 \ge 0.99`) + '라 N = 1, R = 1, ρ = 2.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'token마다 몇 단계를 쓰고, 각 단계의 상태를 얼마로 섞나?' }, svk(70, 90, 760, 380, 1.3, s))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .4, head: '한 token의 단계 진행' }, svk(10, 90, 440, 350, 1, g) + inner(30, 460, 415, 18, 'N은 정수라 기울기가 없어 ACT는 R만 줄이고 불연속은 무시함', 'b5 m')) });
}
{
  const g = T(0, 20, '오류율 (막대 = 원문 본문의 대략값)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + T(0, 66, 'parity 64비트 (무작위 50%)', { a: 'start', z: 18, b: 800 }) + hb(300, 82, 600, 38, 40, 0, 50, SUB, 'ACT 없음', '약 40%') + hb(300, 128, 600, 38, 5, 0, 50, NEW, 'ACT, τ ≤ 0.03', '5% 미만')
    + T(0, 214, 'logic (sequence 오류율)', { a: 'start', z: 18, b: 800 }) + hb(300, 230, 600, 38, 20, 0, 50, SUB, 'ACT 없음', '약 0.2') + hb(300, 276, 600, 38, .4, 0, 50, NEW, 'ACT, τ ≤ 0.01', '거의 0')
    + T(0, 362, 'sort', { a: 'start', z: 18, b: 800 }) + hb(300, 378, 600, 38, 12, 0, 50, SUB, 'ACT 없음', '약 12%') + hb(300, 424, 600, 38, 6, 0, 50, NEW, '최적 τ', '약 6% (연산 약 9배)');
  evid({ part: 'p2', sub: 'ACT: 근거', short: 'ACT 근거',
    title: 'parity에서 ACT 없이는 오류가 약 40%이고\n**τ ≤ 0.03이면 5% 미만으로** 떨어집니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 RNN에 ACT를 붙이면 (τ마다 망 20개 평균)' }, svk(60, 80, 1040, 470, .98, g)),
    nar: [['e', '통제 비교(ACT 유무, τ마다 망 20개): parity 64비트에서 ACT 없이 평균 오류 <b class="am">약 40%</b>(무작위 50%), τ ≤ 0.03에서 <b class="g">5% 미만</b>. logic 약 0.2 → 거의 0, sort 약 12% → 약 6%(연산 약 9배). Wikipedia 문자 예측은 이득이 거의 없음'],
      ['l', '"the behaviour of the network is quite sensitive to its value [τ], and it is not obvious how to choose a good value", "The ponder costs ρt are discontinuous … In practice we simply ignore the discontinuities". PonderNet이 "notably unstable and sensitive to the choice of a hyper-parameter"로 받음']],
    foot: foot(paper('Adaptive Computation Time', 2016, '1603.08983') + ' §3.1 Fig.4, §3.2 Fig.8, §3.4 Fig.17 · 18, §3.5, §2.1, §2.2. 정확값은 그림에만, 막대는 본문의 대략값이고 0에서 시작. 후속은 arXiv:2107.05407 §1.') });
}
drv({ part: 'p2', sub: 'Universal Transformer: 유도', short: 'UT 유도', steps: 3,
  title: '고정 층 스택은 학습보다 긴 입력에서 copy도 못 해\nUT는 **공유 블록 하나를 깊이 방향으로** 반복합니다',
  head: '층을 쌓지 않고 같은 블록을 위치마다 반복하려면?',
  rows: [[tex(String.raw`A^t = \mathrm{LN}\big((H^{t-1} + P^t) + \mathrm{MHSA}(H^{t-1} + P^t)\big)`), 0, 90],
    [tex(String.raw`H^t = \mathrm{LN}\big(A^t + \mathrm{Transition}(A^t)\big)\qquad \underbrace{\text{가중치는 모든 } t\text{에서 }\class{g}{\text{공유}}}_{h^{(r)} = f_\theta(h^{(r-1)})}`), 1, 140],
    [tex(String.raw`P^t_i = \text{위치 } i\text{의 사인 embedding} + \class{g}{\text{단계 } t\text{의 사인 embedding}}`), 2, 100],
    [tex(String.raw`\text{위치마다 ACT}:\ \text{멈춘 위치는 } H^t_i\text{를 다음 단계로 복사}\qquad \underbrace{\text{위치별 반복 수}}_{\text{ACT 채택}}`), 3, 120]],
  z: 24, top: 84, cues: [],
  nar: [['p', '"popular feed-forward sequence models like the Transformer <b class="am">fail to generalize</b> in many simple tasks … e.g. copying strings"(학습보다 긴 입력). 길이 40 학습 → 400 평가에서 Transformer copy seq-acc 0.03. 고정 층 스택은 RNN의 반복 귀납편향을 버림'],
    ['i', '층을 쌓지 않고 <b class="g">공유 블록 하나를 깊이 방향으로 반복하면</b> 병렬성과 전역 수용영역을 지키면서 반복 귀납편향을 얻고("recur … over consecutive revisions of the vector representations of each position"), 위치마다 ACT로 반복 수를 다르게 둠']],
  foot: foot(paper('Universal Transformers', 2018, '1807.03819') + ' Abstract, §1, §2.1 식 (4)~(7), §2.2, Table 4, 부록 B.') });
{
  /* 원리 장: 층 4개 Transformer 대 블록 하나를 4단계 반복하는 UT(위치별 ACT는 예시). 막대는 원문의 같은 파라미터 WMT14 비교(ACT 없음) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const th = tex(String.raw`\theta`), TH = [tex(String.raw`\theta_1`), tex(String.raw`\theta_2`), tex(String.raw`\theta_3`), tex(String.raw`\theta_4`)], PC = ['var(--ink)', SUB, BLUE, 'var(--mute)'], HALT = [2, 4, 3, 2, 1, 4];
  const B1 = lt(30, 'Transformer: 층 4개, 가중치 4벌', 'amber') + STK(24, 50, 220, 50, TH.map((t, i) => [['층 ' + (i + 1) + '  ', t], PC[i]]), null, { gap: 12 }) + lt(330, '모든 위치가 같은 깊이 4', 'ink', 20) + lt(362, '학습보다 긴 입력에서 copy가 무너짐');
  const A1 = lt(30, 'UT: 블록 하나를 4단계, 가중치 1벌', 'g') + STK(24, 50, 220, 50, TH.map((_, i) => [['블록 ', th, ' + 단계 ' + (i + 1)], NEW, 'var(--gs)']), [0, 3, ['최대 4'], NEW], { gap: 12, z: 16 })
    + GRID(420, 100, 4, (r, j) => (r < HALT[j] ? { v: .45 } : r === HALT[j] ? { v: .85, t: '멈춤' } : { c: 'var(--mute)', v: .12, t: '복사' }), { cw: 60, ch: 50, lab: '위치별 ACT (예시)', lx: 60, rl: '단계 ', tz: 14 })
    + lt(330, '위치마다 다른 깊이를 파라미터 1벌로', 'g', 20) + lt(362, '단계 embedding이 지금 몇 번째인지 알림');
  principle({ part: 'p2', sub: 'UT: 공유 블록과 위치별 halting', short: 'UT 그림',
    title: '같은 블록을 단계마다 다시 쓰고 위치마다 멈추게 해\n**위치마다 다른 깊이를 파라미터 1벌로** 냅니다', metric: 'WMT14 En-De BLEU',
    B: { h: 'Transformer base: 층마다 다른 가중치', fig: B1, v: 28.0, t: '28.0' }, A: { h: 'UT base: 블록 하나를 반복', fig: A1, v: 28.9, t: '28.9' },
    keep: '같은 파라미터 수와 WMT14 En-De에서 비교했고, 이 BLEU 비교에는 ACT가 없습니다',
    foot: foot('예시: 위치별 멈춤 단계 2, 4, 3, 2, 1, 4는 가정한 값. 멈춘 위치의 상태는 다음 단계로 복사(§2.2). 단계 embedding ' + tex(String.raw`P^t`) + '. 막대는 원문의 같은 파라미터 비교(ACT 없음)이고 0에서 시작.') });
}
{
  const R = [['결과 (원문 표)', '조건', '앞 방법 · 고정', 'UT · 동적'],
    ['WMT14 En-De BLEU', '같은 파라미터 수, ACT 없음', 'Transformer 28.0', '28.9'],
    ['LAMBADA test ppl', 'UT 고정 단계 대 동적 halting', '6단계 319 · 8단계 202', '142'],
    ['bAbI 10K joint 오류', 'UT 고정 대 동적 halting', '0.47', '0.29'],
    ['copy seq-acc', '길이 40 학습 → 400 평가', 'Transformer 0.03', '0.35'],
    ['addition seq-acc', '같은 길이 일반화', 'Transformer 0.0', '0.02']];
  evid({ part: 'p2', sub: 'Universal Transformer: 근거', short: 'UT 근거',
    title: '같은 파라미터의 WMT14에서 28.9 대 28.0 BLEU이고\n**동적 halting은 LAMBADA ppl을 319에서 142로** 낮춥니다',
    body: table(120, 352, [300, 340, 300, 180], R, 82, 19, (i, j) => j === 3 && i > 0 && i < 5, .2),
    nar: [['e', '통제 비교: WMT14 En-De에서 같은 파라미터 수로 UT base 28.9 대 Transformer base 28.0 BLEU(ACT 없음). ACT ablation: LAMBADA test ppl 고정 6단계 319 · 8단계 202 · 동적 halting <b class="g">142</b>, bAbI 10K joint 오류 0.47 → 0.29. copy seq-acc 0.03 → 0.35'],
      ['l', '한계 절 없음. ACT는 기계번역에서 "marginally degraded results"이고 addition seq-acc는 0.02. 후속 Relaxed Recursive가 UT · ALBERT식 공유를 "<b class="am">limited reported success</b>"로 받음']],
    foot: foot(paper('Universal Transformers', 2018, '1807.03819') + ' Table 1 · 3 · 4 · 7, §1. 후속은 arXiv:2410.20672 §1.') });
}
{
  /* 층 24개: BERT-large는 층마다 고유 가중치, ALBERT-large는 모두 같은 가중치 */
  const bars = (x, c, f, lab) => { let s = ''; for (let i = 0; i < 24; i++) s += '<rect x="' + x + '" y="' + (60 + i * 13) + '" width="150" height="10" rx="2" style="fill:' + (c ? c : ['var(--ink)', SUB, BLUE, 'var(--mute)'][i % 4]) + ';fill-opacity:' + f + '"/>'; return s + T(x + 75, 30, lab, { z: 18, b: 800, c: c === NEW ? 'g' : 'amber' }); };
  const s = bars(0, null, .55, 'BERT-large: 층 24개 고유') + bars(230, NEW, .6, 'ALBERT-large: 24층 공유') + T(75, 400, '334M', { z: 22, b: 800, c: 'amber' }) + T(305, 400, '18M', { z: 22, b: 800, c: 'g' })
    + T(520, 30, 'embedding 분해 (V = 30000, H = 1024)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + B(520, 60, 120, 240, SUB, 'var(--soft)', 6) + dimsvg(580, 328, ['V', 'H'], 24) + T(580, 400, '30.7M', { z: 20, b: 800, c: 'amber' })
    + B(690, 60, 60, 240, NEW, 'var(--gs)', 6) + dimsvg(720, 328, ['V', 'E'], 24) + B(760, 60, 120, 40, NEW, 'var(--gs)', 6) + dimsvg(820, 128, ['E', 'H'], 24)
    + T(790, 400, '3.97M (E = 128)', { z: 20, b: 800, c: 'g' });
  evid({ part: 'p2', sub: 'ALBERT: 막힌 지점과 방법', short: 'ALBERT 문제',
    title: 'BERT를 더 키우기엔 메모리와 통신이 막혀\nALBERT는 **embedding을 분해하고 층을 모두 공유**합니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '깊이와 어휘 크기에서 파라미터를 떼어 내면?' }, svk(70, 90, 900, 420, 1.12, s)),
    nar: [['p', 'BERT를 더 키우는 것은 "harder due to GPU/TPU <b class="am">memory limitations</b> and longer training times"이고 "communication overhead is directly proportional to the number of parameters". UT의 한계를 동기로 들지 않고 결과가 다른 선행 연구로 인용. v1에만 있는 표: BERT-xlarge(1270M)가 RACE 54.3%로 BERT-large 73.9%보다 낮음(최종판에서 빠짐)'],
      ['i', '파라미터 수를 hidden 크기와 깊이에서 떼어 내면 같은 메모리로 더 넓은 모델을 키울 수 있음. 층 사이 공유는 "<b class="g">prevents the parameter from growing with the depth</b> of the network"']],
    foot: foot(paper('ALBERT: A Lite BERT for Self-supervised Learning of Language Representations', 2019, '1909.11942') + ' Abstract, §1, §3.1, Table 1, v1 Table 1. 분해: ' + tex(String.raw`30000 \times 1024 \approx 30.7\text{M}`) + ', ' + tex(String.raw`30000 \times 128 + 128 \times 1024 \approx 3.97\text{M}`) + '(직접 계산).') });
}
{
  const R = [['ALBERT-base 공유 방식', 'E = 768 파라미터', '평균', 'E = 128 파라미터', '평균'],
    ['not-shared', '108M', '82.3', '89M', '81.6'], ['shared-attention', '83M', '81.6', '64M', '81.7'],
    ['shared-FFN', '57M', '79.5', '38M', '80.2'], ['all-shared (기본값)', '31M', '79.8', '12M', '80.1']];
  evid({ part: 'p2', sub: 'ALBERT: 근거', short: 'ALBERT 근거',
    title: 'ALBERT-base에서 층을 모두 공유하면 평균이\n**E = 128에서 −1.5, E = 768에서 −2.5** 떨어집니다',
    body: table(120, 352, [360, 230, 160, 230, 160], R, 84, 20, (i, j) => i === 4 && (j === 2 || j === 4), .2)
      + cardS({ x: 120, y: 820, w: 1180, h: 120, d: .3 }, inner(40, 36, 1100, 19, '평균 = SQuAD1.1 · SQuAD2.0 · MNLI · SST-2 · RACE. 하락은 대부분 FFN 공유에서 오고, attention만 공유하면 E = 128에서 +0.1', 'b5 m')),
    nar: [['e', '통제 비교(Table 4, ALBERT-base): all-shared는 not-shared 대비 E = 128에서 80.1 대 81.6(−1.5), E = 768에서 79.8 대 82.3(<b class="am">−2.5</b>). 파라미터는 89M → 12M, 108M → 31M'],
      ['l', '"While ALBERT-xxlarge has less parameters than BERT-large … it is <b class="am">computationally more expensive</b> due to its larger structure"(약 3배 느림). 공유는 파라미터만 줄이고 연산은 줄이지 않으며 반복 수도 고정. 후속 Relaxed Recursive가 UT와 함께 "limited reported success"로 받고 앞선 연구는 작은 모델을 처음부터 학습했다고 씀']],
    foot: foot(paper('ALBERT', 2019, '1909.11942') + ' §4.5 Table 4, §4.3, §5. 차이 −1.5 = 80.1 − 81.6, −2.5 = 79.8 − 82.3, +0.1 = 81.7 − 81.6(원문 §4.5 본문 값). 후속은 arXiv:2410.20672 §1, arXiv:2510.25741 §2.') });
}
{
  /* 예시 λ로 멈춤 분포 p_n을 계산하고 기하 사전 p_G(λ_p = 0.3)와 나란히 */
  const LAM = [.1, .3, .5, .6], LP = .3; let S = 1; const PN = LAM.map((l) => { const p = l * S; S *= 1 - l; return p; }), PG = LAM.map((_, i) => LP * Math.pow(1 - LP, i));
  const Y = (v) => 330 - v / .4 * 250;
  let g = T(0, 20, '멈춤 분포 (시간축 = 단계 n)', { a: 'start', z: 17, b: 800, c: 'mute' });
  PN.forEach((p, i) => { const x = 60 + i * 140;
    g += '<rect x="' + x + '" y="' + Y(p).toFixed(1) + '" width="50" height="' + (330 - Y(p)).toFixed(1) + '" rx="3" style="fill:' + NEW + ';fill-opacity:.8"/>' + T(x + 25, Y(p) - 8, p.toFixed(2), { z: 15, b: 800, c: 'g' })
      + '<rect x="' + (x + 56) + '" y="' + Y(PG[i]).toFixed(1) + '" width="50" height="' + (330 - Y(PG[i])).toFixed(1) + '" rx="3" style="fill:var(--mute);fill-opacity:.5"/>' + T(x + 81, Y(PG[i]) - 8, PG[i].toFixed(2), { z: 15, b: 700, c: 'mute' })
      + T(x + 53, 356, 'n = ' + (i + 1), { z: 15, b: 700, c: 'mute' }) + T(x + 53, 380, 'λ = ' + LAM[i], { z: 14, b: 600, c: 'mute' }); });
  g += L(40, 330, 640, 330, 'stroke:var(--mute);stroke-width:1.5') + B(380, 40, 22, 18, NEW, NEW, 4) + ML(410, 55, ['모델의 ', tex(String.raw`p_n`)], { a: 'start', z: 15, b: 700 }) + B(500, 40, 22, 18, 'var(--mute)', 'var(--soft2)', 4) + T(530, 55, '기하 사전', { a: 'start', z: 15, b: 700 });
  const fx = '<div class="abs nw" style="left:40px;top:84px;font-size:23px">' + KT(tex(String.raw`P(\Lambda_n = 1 \mid \Lambda_{n-1} = 0) = \lambda_n,\qquad p_n = \class{g}{\lambda_n \textstyle\prod_{j<n} (1-\lambda_j)}`)) + '</div>'
    + '<div class="abs nw" style="left:40px;top:150px;font-size:23px">' + KT(tex(String.raw`\mathcal L = \textstyle\sum_n p_n\, \mathcal L(y, \hat y_n) + \beta\, \mathrm{KL}\big(p_n \,\|\, \class{am}{p_G(\lambda_p)}\big)`)) + '</div>';
  evid({ part: 'p2', sub: 'PonderNet: 막힌 지점과 방법', short: 'PonderNet 문제',
    title: 'ACT는 τ에 민감하고 불안정해\nPonderNet은 **멈출 확률을 정확히 계산하는 모델로** 바꿉니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'n번째 단계에서 멈출 확률을 그대로 쓰면?' }, fx + svk(40, 205, 660, 400, .92, g)
      + inner(730, 250, 410, 19, '기하 사전은 n이 클수록 작아 이른 종료 쪽으로 기움. 계산량은 직접 벌하지 않고 이 KL로 탐색을 유도', 'b5 m')),
    nar: [['p', '"ACT is <b class="am">notably unstable</b> and sensitive to the choice of a hyper-parameter that trades-off accuracy and computation cost", "the gradient for the cost of computation can only back-propagate through the last computational step, leading to a biased estimation"(원문 서술, ACT 식 (14)와 어긋날 수 있음). REINFORCE 방식은 분산이 큼. 수치 없음'],
      ['i', 'halting을 조건부 Bernoulli 확률 모델로 두면 <b class="g">"n에서 멈출 확률"을 정확히 계산</b>해 편향 없는 기울기를 얻음("unbiased gradient estimates (unlike ACT)")']],
    foot: foot(paper('PonderNet: Learning to Ponder', 2021, '2107.05407') + ' §1, §2 식 (1)~(3), §2.3, §2.5. 학습 때 Σp > 1 − ε(ε = 0.05)에서 자르고 평가 때 단계마다 Bernoulli sampling. λ 값과 ' + tex(String.raw`\lambda_p = 0.3`) + '은 예시, p는 직접 계산. ACT 식 (14): arXiv:1603.08983.') });
}
{
  const g = T(0, 20, 'parity 외삽 (1~48 학습, 49~96 평가)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + B(0, 44, 460, 110, SUB, 'var(--soft)', 10) + T(230, 92, 'ACT', { z: 22, b: 800, c: 'amber' }) + T(230, 128, '"remained at chance level"', { z: 18, b: 600, c: 'amber' })
    + B(500, 44, 460, 110, NEW, 'var(--gs)', 10) + T(730, 92, 'PonderNet', { z: 22, b: 800, c: 'g' }) + T(730, 128, '"almost perfect accuracy"', { z: 18, b: 600, c: 'g' })
    + T(0, 194, '정확도 곡선은 원문 Fig.1 · 2 그림, 수치 미기재', { a: 'start', z: 16, b: 600, c: 'mute' })
    + T(0, 260, 'bAbI 10k joint 평균 오류 (5 seed, 20과제 모두 풂)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(320, 284, 560, 44, .29, 0, .35, 'var(--soft2)', 'Universal Transformer', '0.29') + hb(320, 340, 560, 44, .15, 0, .35, NEW, 'Transformer + PonderNet', '0.15')
    + T(0, 430, '20과제를 푸는 데 UT 10161 step, PonderNet 1658 step', { a: 'start', z: 17, b: 700, c: 'mute' });
  evid({ part: 'p2', sub: 'PonderNet: 근거', short: 'PonderNet 근거',
    title: 'parity 외삽에서 ACT는 우연 수준에 머물고\n**PonderNet은 거의 완벽하며 bAbI 오류는 0.15**입니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'ACT와 같은 설정에서 halting만 바꾸면' }, svk(60, 84, 1000, 470, 1.04, g)),
    nar: [['e', '통제 비교: ACT와 같은 parity 설정에서 보간 · 외삽 모두 앞서고, 외삽(1~48 학습, 49~96 평가)에서 "<b class="g">almost perfect accuracy</b> … whereas ACT remained at chance level"(정확도는 그림에만). bAbI 10k joint 오류 UT 0.29 대 Transformer + PonderNet 0.15'],
      ['l', '원문에 한계 서술 없음. 후속 Ouro가 "A geometric prior … <b class="am">softly favor earlier halting</b>, while a uniform prior is depth-unbiased"라며 균등 사전(entropy 정규화)으로 바꿈']],
    foot: foot(paper('PonderNet', 2021, '2107.05407') + ' §3.1 Fig.1 · 2, §3.2 Table 1. 후속은 arXiv:2510.25741 §3.3. 막대는 0에서 시작.') });
}

/* ---------- PART 3 사전학습 LM의 재귀 ---------- */
mapSlide(MAPCFG, 'p3', 3, '재귀 갈래는 **사전학습 층으로 공유 블록**을 만들고\ntoken마다 깊이를 고릅니다', '재귀 지도');
drv({ part: 'p3', sub: 'Relaxed Recursive: 유도', short: 'Relaxed 유도', steps: 3,
  title: '공유 모델은 작은 모델을 처음부터 학습해 왔고\nRelaxed는 **사전학습 층으로 초기화하고 LoRA로** 풉니다',
  head: '사전학습 모델의 L층을 L/B층 블록의 B회 반복으로 바꾸려면?',
  rows: [[tex(String.raw`h_t^\ell = f\big(h_t^{\ell-1};\ \class{g}{\Phi'_{((\ell-1) \bmod L/B)+1}}\big),\ \ \ell = 1, \dots, L\qquad \underbrace{\text{CYCLE: 앞 } L/B\text{층만 저장}}_{\text{Gemma 2B 18층} \to 9\text{층} \times 2}`), 0, 140],
    [tex(String.raw`\text{초기화 (L = 6, B = 2)}:\ \ \text{Stepwise } \{1, 3, 6\},\ \ \text{Average } \Phi'_1 \leftarrow \mathrm{avg}(\Phi_1, \Phi_4),\ \ \text{Lower } \{1, 2, 3\}`), 1, 90],
    [tex(String.raw`h = W'x + \class{g}{\Delta W'_\ell}\, x = W'x + BAx\qquad \underbrace{\text{반복마다 다른 LoRA}}_{\text{Relaxed}}`), 2, 120],
    [tex(String.raw`BA \leftarrow \mathrm{TruncSVD}\big(W_\ell - W';\ r\big) = (U_r\Sigma_r)(V_r^\top)\qquad \underbrace{W' + BA \approx W_\ell}_{\text{원본 층을 근사}}`), 3, 120]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'UT · ALBERT식 공유는 "its application to modern LLMs has yielded <b class="am">limited reported success</b>"이고, 앞선 연구는 "relatively small Transformer models, trained from scratch without leveraging pretrained model weights"였음. 수치 없음'],
    ['i', '사전학습 모델의 층을 묶어 공유 블록으로 <b class="g">초기화하면</b> 처음부터 학습하는 손실을 피하고, 반복마다 붙인 LoRA로 공유 가중치 Φ′와 LoRA ΔΦ′의 합이 원본 Φ를 "approximately recover"하게 해 공유 제약을 풂']],
  foot: foot(paper('Relaxed Recursive Transformers: Effective Parameter Sharing with Layer-wise LoRA', 2024, '2410.20672') + ' Abstract, §1, §2 식 (2) · (3), Fig.2, §4. 전체 파라미터를 SlimPajama 15B · 60B token + KD로 uptraining. 숫자는 원본 층 번호.') });
{
  /* 원리 장: 같은 크기를 처음부터 학습한 축소 모델 대 사전학습 6층을 접은 Recursive · Relaxed. 막대는 원문의 같은 파라미터 · token · KD 비교 */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const TH = [tex(String.raw`\theta_1`), tex(String.raw`\theta_2`), tex(String.raw`\theta_3`), tex(String.raw`\theta_4`), tex(String.raw`\theta_5`), tex(String.raw`\theta_6`)], PC = ['var(--ink)', SUB, BLUE, 'var(--mute)', SUB, BLUE], AV = ['avg(1, 4)', 'avg(2, 5)', 'avg(3, 6)'];
  const B2 = lt(30, '축소 모델: 절반 크기를 처음부터', 'amber') + STK(24, 50, 220, 46, [0, 1, 2].map((i) => [['층 ' + (i + 1) + '  무작위'], SUB, 'var(--soft)']), [0, 2, '× 2', SUB], { gap: 10 })
    + lt(260, '무작위 초기화에서 15B token만 학습', 'ink', 20) + lt(292, '사전학습 지식을 쓰지 않음');
  const A2 = lt(30, '원본 6층을 3층 × 2회로 접음 (Average)') + STK(24, 50, 180, 36, TH.map((t, i) => [['층 ' + (i + 1) + '  ', t], PC[i]]), null, { gap: 6, z: 15 })
    + AR(206, 160, 296, 160, 'var(--mute)', 2)
    + STK(310, 74, 200, 46, AV.map((a) => [a, BLUE, 'var(--bs)']), null, { gap: 10 })
    + [0, 1, 2].map((i) => { const y = 74 + (2 - i) * 56; return B(526, y + 6, 70, 34, NEW, 'var(--gs)', 6) + T(561, y + 29, '1회', { z: 15, b: 800, c: 'g' }) + B(606, y + 6, 70, 34, NEW, 'var(--gs)', 6) + T(641, y + 29, '2회', { z: 15, b: 800, c: 'g' }); }).join('')
    + T(601, 64, 'LoRA', { z: 15, b: 700, c: 'g' }) + lt(320, '사전학습 층으로 공유 블록을 초기화', 'g', 20) + lt(352, '반복마다 LoRA를 붙이면 Relaxed');
  principle({ part: 'p3', sub: 'Relaxed Recursive: 접기와 LoRA', short: 'Relaxed 그림',
    title: '6층을 3층 × 2회로 접고 반복마다 LoRA를 붙이면\n**rank를 키울수록 원본 6층에** 가까워집니다', metric: 'few-shot 정확도',
    B: { h: '처음부터 학습한 축소 모델', fig: B2, v: 38.2, t: '38.2%' }, A: { h: 'Recursive: 사전학습 층으로 접음', fig: A2, v: 51.7, t: '51.7%' },
    keep: '같은 파라미터 · 15B token, KD 없이 학습했습니다(Recursive Gemma 1B, Stepwise)',
    foot: foot('그림은 원문 Fig.2의 Average 초기화 예시(L = 6, B = 2): 원본 층 1 · 4가 공유 층 avg(1, 4) 하나로 묶임. 막대는 Recursive(Stepwise) 대 축소 모델이고 0에서 시작. LoRA를 더한 Relaxed Gemma rank 512는 원본 Gemma 2B(3T token)와 58.4% 대 58.6%. 비용: 저장 층 L/B, 반복마다 LoRA, FLOPs · KV는 L층 그대로.') });
}
{
  const g = T(0, 20, 'few-shot 정확도 평균 (같은 파라미터 · 15B token, KD 없음)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(430, 48, 560, 44, 38.2, 0, 65, SUB, '축소 모델, 처음부터 (15B token)', '38.2%') + hb(430, 104, 560, 44, 51.7, 0, 65, BLUE, 'Recursive Gemma 1B, Stepwise (15B)', '51.7%')
    + T(0, 206, '사전학습 원본과 비교', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(430, 230, 560, 44, 58.4, 0, 65, NEW, 'Relaxed Gemma, rank 512 (60B)', '58.4%') + hb(430, 286, 560, 44, 58.6, 0, 65, 'var(--soft2)', '원본 Gemma 2B (3T token)', '58.6%');
  evid({ part: 'p3', sub: 'Relaxed Recursive: 통념과 반례', short: 'Relaxed 통념',
    title: '통념: 파라미터 공유는 현대 LLM에서 성과가 제한적입니다\n→ Relaxed: **사전학습 모델을 접으면 51.7% 대 38.2%**입니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 크기에서 사전학습 층으로 시작하면' }, svk(50, 84, 1040, 350, 1.04, g)
      + src('통념(원문 §1): "its application to modern LLMs has yielded limited reported success". 축소 모델은 절반 크기를 같은 15B token으로 처음부터 학습(둘 다 KD 없음)', 470)),
    nar: [['e', '통제 비교(같은 파라미터 · 15B token, KD 없음): Recursive Gemma 1B(Stepwise)가 처음부터 학습한 축소 모델보다 few-shot 정확도 <b class="g">51.7% 대 38.2%</b>. Relaxed Gemma rank 512는 원본(3T token)과 58.4% 대 58.6%. 처리량 최대 2.66배는 oracle-exit 시뮬레이션'],
      ['l', 'oracle-exit 가정이라 실제 배포는 "<b class="am">key-value cache computation for exited tokens</b>"를 풀어야 하고, batch 추론에서 "distinct LoRA modules"를 따로 계산해야 함. 7B 이상 확장은 과제. MoR이 깊이별 KV와 고정 깊이를 받음']],
    foot: foot(paper('Relaxed Recursive Transformers', 2024, '2410.20672') + ' §3.2 · §3.3, Fig.4 · 5c, §3.8, §6. 후속은 arXiv:2507.10524 §1. 막대는 0에서 시작.') });
}
drv({ part: 'p3', sub: 'Mixture-of-Recursions: 유도', short: 'MoR 유도', steps: 3,
  title: '재귀 모델에는 깊이별 KV와 고정 깊이가 남아\nMoR은 **token마다 재귀 깊이를 router로** 배웁니다',
  head: '쉬운 token은 일찍 빼고 남은 token만 반복하려면?',
  rows: [[tex(String.raw`g_t^r = \mathcal G\big(\theta_r^\top \mathcal H_t^r\big),\qquad \mathcal H_t^{r+1} = \begin{cases} \class{g}{g_t^r}\, f(\mathcal H_t^r, \Phi') + \mathcal H_t^r & g_t^r > P_\beta(G^r) \\ \mathcal H_t^r & \text{그 밖} \end{cases}`), 0, 140],
    [tex(String.raw`\text{expert-choice: 단계 } r\text{에서 뽑힌 token만 } r+1\text{에서 다시 평가}\quad \underbrace{N_r = 3:\ \tfrac33 \to \tfrac23 \to \tfrac13}_{\text{hierarchical filtering}}`), 1, 130],
    [tex(String.raw`\text{KV}:\ \underbrace{\text{recursion-wise caching}}_{\text{메모리 } \class{g}{(N_r+1)/2N_r}}\quad \text{또는}\quad \underbrace{\text{recursive sharing}}_{\text{메모리 } \class{g}{1/N_r}}`), 2, 120],
    [tex(String.raw`\text{Middle-Cycle 공유},\ \ \text{처음부터 사전학습 (FineWeb-Edu)}`), 3, 80]],
  z: 24, top: 84, cues: [],
  nar: [['p', '"the <b class="am">distinct KV caches</b> are typically used for each depth. This design fails to reduce the cache sizes … most existing recursive models simply apply a fixed recursion depth to all tokens". early-exit은 "require separate training phases that can degrade performance"(Relaxed Recursive 인용). 수치 없음'],
    ['i', '재귀 깊이를 사전학습 중에 <b class="g">token마다 router로 배우면</b> 쉬운 token은 일찍 빠지고, 깊이마다 활성 token의 KV만 저장하면 되므로 KV와 attention FLOPs가 함께 줄어듦']],
  foot: foot(paper('Mixture-of-Recursions: Learning Dynamic Recursive Depths for Adaptive Token-Level Computation', 2025, '2507.10524') + ' §1, §2.2 식 (2.1), Table 2. ' + tex(String.raw`P_\beta(G^r)`) + ': 단계 r 점수의 β-백분위 문턱. token-choice는 처음에 깊이를 정함.') });
{
  /* 원리 장: 모든 token이 모든 재귀를 지나는 고정 깊이 대 router가 깊이를 고르는 MoR(예시 6 token, N_r = 3). 막대는 원문 Table 3의 같은 FLOPs NLL */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' }), DEP = [1, 3, 2, 3, 1, 2];
  const fig = (dep, nn, kv, c) => GRID(84, 70, 3, (r, j) => (r <= dep[j] ? { c: BLUE, v: r === dep[j] ? .8 : .45, t: r === dep[j] ? '종료' : null } : null), { cw: 54, ch: 48, lab: '칸 = 그 재귀를 지남', lx: 60, rl: 'r = ', tz: 14 })
    + nn.map((n, i) => T(84 + 6 * 54 + 12, 70 + i * 48 + 30, n + ' / 6', { a: 'start', z: 17, b: 800, c })).join('')
    + KVR(600, 70, 200, kv.map((v, i) => ['r = ' + (i + 1), v, c === 'blue' ? BLUE : 'var(--mute)']), { rh: 30, gp: 18 }) + T(540, 50, '재귀별 KV (문맥 대비)', { a: 'start', z: 15, b: 800, c: 'mute' });
  const B3 = fig([3, 3, 3, 3, 3, 3], [6, 6, 6], [1, 1, 1], 'mute') + lt(280, '모든 token이 모든 재귀: token × 재귀 18', 'ink', 20) + lt(312, 'KV 문맥 × 3');
  const A3 = fig(DEP, [6, 4, 2], [1, 4 / 6, 2 / 6], 'blue') + lt(280, '쉬운 token은 일찍 나감: token × 재귀 12', 'g', 20) + lt(312, 'KV 문맥 × 2 (recursion-wise caching)');
  principle({ part: 'p3', sub: 'MoR: router 깔때기와 KV', short: 'MoR 그림',
    title: '재귀 3단계에서 token이 6 · 4 · 2개로 줄면\n**깊이별 KV는 2/3만** 남습니다', metric: 'NLL (작을수록 좋음)',
    B: { h: 'Recursive: 고정 깊이', fig: B3, v: 2.8079, t: '2.8079' }, A: { h: 'MoR: router가 token별 깊이', fig: A3, v: 2.7511, t: '2.7511' },
    keep: '같은 16.5e18 FLOPs · 167M 파라미터 · 깊이 2에서 비교했습니다. MoR은 token당 계산이 적어 token을 더 봄(27B 대 20B)',
    foot: foot('예시: token 6개, 재귀 3단계, 깊이는 가정한 값. KV ' + tex(String.raw`(6 + 4 + 2)/(3 \cdot 6) = 2/3`) + '(직접 계산), recursive sharing은 1/3. 막대는 원문 Table 3(깊이 2, Vanilla 315M은 2.7824)이고 0에서 시작.') });
}
{
  const R = [['모델 (Table 3, 같은 16.5e18 FLOPs)', '파라미터', '학습 token', 'NLL ↓', 'few-shot ↑'],
    ['Vanilla', '315M', '20B', '2.7824', '42.3'], ['Recursive (고정 깊이 2)', '167M', '20B', '2.8079', '42.6'], ['MoR (expert-choice, 깊이 2)', '167M', '27B', '2.7511', '43.1']];
  evid({ part: 'p3', sub: 'Mixture-of-Recursions: 근거', short: 'MoR 근거',
    title: '같은 FLOPs에서 파라미터가 절반인 MoR이\n**NLL 2.7511 · 정확도 43.1로 Vanilla를** 앞섭니다',
    body: table(120, 352, [460, 160, 170, 160, 190], R, 84, 20, (i, j) => i === 3 && j > 2, .2)
      + cardS({ x: 120, y: 730, w: 1180, h: 210, d: .3 }, inner(40, 34, 1100, 19, '같은 FLOPs에서 MoR은 token당 계산이 적어 token을 더 봄(27B). 같은 20B token으로 맞추면 학습 FLOPs −25%, 학습 시간 −19%, 최대 메모리 −25%', 'b5')
        + inner(40, 120, 1100, 18, 'FineWeb-Edu 처음부터 학습, NLL은 FineWeb 검증, few-shot은 6과제 평균. 처리량 최대 2.06배는 실측(그림에만)', 'b5 m')),
    nar: [['e', '통제 비교(Table 3, 같은 16.5e18 FLOPs): Vanilla 315M NLL 2.7824 · 정확도 42.3, 고정 깊이 Recursive(167M) 2.8079 · 42.6, MoR(167M) <b class="g">2.7511 · 43.1</b>. 고정 깊이 Recursive도 정확도는 Vanilla보다 높음'],
      ['l', '"our experiments have been limited to models of up to <b class="am">1.7 billion parameters</b>", "router outputs for selected and unselected tokens are almost perfectly separated. This makes it challenging to adjust top-k values after training", 사전학습 모델에서 시작하는 uptraining은 과제']],
    foot: foot(paper('Mixture-of-Recursions', 2025, '2507.10524') + ' §3.1 Table 3, Fig.3 · 4a, §7.1. 깊이 2 = ' + tex(String.raw`N_r = 2`) + ', Middle-Cycle 공유.') });
}

/* ---------- PART 4 test-time 깊이 확장 ---------- */
mapSlide(MAPCFG, 'p4', 4, 'test-time 깊이 갈래는 **반복 수를 추론 때 늘리고**\n그 지연과 KV를 줄입니다', 'test-time 지도');
drv({ part: 'p4', sub: 'Huginn: 유도', short: 'Huginn 유도', steps: 3,
  title: 'CoT는 추론을 매번 token 하나로 내려야 해서\nHuginn은 **입력을 매 반복에 다시 넣는 core를** 돌립니다',
  head: '말로 풀지 않고 깊이 방향으로 계산을 늘리려면?',
  rows: [[tex(String.raw`e = P(x),\qquad s_0 \sim \mathcal N\big(0,\ \sigma^2 I_{n\cdot h}\big)\qquad \underbrace{\text{상태를 무작위로 시작}}_{\text{경로에 무관하게 수렴}}`), 0, 130],
    [tex(String.raw`s_i = R(\class{g}{e},\, s_{i-1}),\ \ i = 1, \dots, r\qquad \underbrace{A:\ [s_{i-1}; e] \in \mathbb R^{2h} \to \mathbb R^{h}}_{\text{입력 재주입 (concat adapter)}}`), 1, 130],
    [tex(String.raw`p = C(s_r)\qquad \underbrace{\text{실효 깊이 } 2 + 4r + 2}_{r = 32\text{이면 } 132\text{층}}`), 2, 120],
    [tex(String.raw`\tau \sim \mathcal N\big(\log \bar r - \tfrac12\sigma^2,\ \sigma\big),\ \ r \sim \mathcal P(e^\tau) + 1,\ \ \bar r = 32,\ \ \text{backprop은 마지막 } \class{g}{k = 8}\text{회만}`), 3, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', '"the constraint that expensive internal reasoning must always be <b class="am">projected down to a single verbalized next token</b> appears wasteful". CoT는 맞춤 학습 데이터와 긴 context가 필요함. UT는 related work에서만 언급하고 그 한계를 동기로 삼지 않음. 수치 없음'],
    ['i', '매 반복에 입력 embedding e를 <b class="g">다시 넣고 상태를 무작위로 시작하면</b> 반복이 안정되고 경로에 무관하게 수렴하므로("If e was provided only at the start … the iterative process would not be stable"), 학습 때 반복 수를 무작위로 뽑으면 추론 때 반복을 늘릴 수 있음']],
  foot: foot(paper('Scaling up Test-Time Compute with Latent Reasoning: A Recurrent Depth Approach', 2025, '2502.05171') + ' §1, §2, §3 식 (1) · (2), §4. 층 (2, 4, 2) = prelude · core · coda, h = 5280. 샘플링의 σ = 1/2.') });
{
  const s = STK(0, 40, 220, 46, [['prelude P (2층)', 'var(--mute)'], ['core R (4층)', NEW, 'var(--gs)'], ['coda C (2층)', 'var(--mute)']], [1, 1, ['× r'], NEW], { gap: 36 })
    + AR(-70, 40 + 82 + 23, -2, 40 + 82 + 23, SUB, 3) + T(-78, 40 + 82 + 29, 'e', { a: 'end', z: 20, b: 800, c: 'amber' }) + T(-36, 40 + 82 + 6, '매 반복', { z: 14, b: 700, c: 'amber' }) + T(110, 26, '8층, 파라미터 3.5B', { z: 18, b: 800 });
  /* 오른쪽: 시간축 = 반복. 학습 샘플 두 개에서 앞 반복은 forward만, 마지막 8회만 기울기 */
  const strip = (y, r, lab) => { let q = T(0, y - 10, lab, { a: 'start', z: 16, b: 800, c: 'mute' });
    for (let i = 0; i < r; i++) q += '<rect x="' + (i * 17) + '" y="' + y + '" width="14" height="34" rx="3" style="fill:' + (i >= r - 8 ? NEW : 'var(--mute)') + ';fill-opacity:' + (i >= r - 8 ? .8 : .3) + '"/>';
    return q + T(r * 17 + 10, y + 24, 'r = ' + r, { a: 'start', z: 16, b: 800 }); };
  const g = strip(40, 32, '학습 샘플 1: r = 32 (평균값)') + strip(140, 12, '학습 샘플 2: r = 12') + strip(240, 4, '학습 샘플 3: r = 4')
    + B(0, 320, 22, 18, NEW, NEW, 4) + T(30, 335, '기울기 (마지막 8회)', { a: 'start', z: 15, b: 700 }) + B(220, 320, 22, 18, 'var(--mute)', 'var(--soft2)', 4) + T(250, 335, 'forward만', { a: 'start', z: 15, b: 700 });
  slides.push({ part: 'p4', sub: 'Huginn: prelude · core · coda와 반복 샘플링', short: 'Huginn 그림',
    title: 'core 4층을 32회 돌려 실효 깊이를 132층으로 늘리고\n**기울기는 마지막 8회로만** 흘립니다', cues: [],
    foot: foot('학습 샘플마다 r을 log-normal Poisson에서 뽑음(평균 32). 샘플 2 · 3의 r은 예시 값. 실효 깊이 2 + 4 × 32 + 2 = 132(원문 §3.2). 파라미터: 비순환 1.5B + core 1.5B + embedding 0.5B. FLOPs 비교는 원문 §5.1 문장.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 8층을 학습 때 몇 번, 어디까지 미분하나?' }, svk(130, 110, 300, 330, 1, s) + svk(470, 96, 700, 360, 1, g))
      + COST(1325, 352, 475, '비용 (3.5B, r = 32)', [['실효 깊이', '8층', '132층'], ['학습 FLOPs', '', '약 32B급'], ['test-time 최대', '', '약 50B급']], .4)
      + cardS({ x: 1325, y: 652, w: 475, h: 288, d: .5, head: '왜 무작위 r인가' }, inner(30, 86, 415, 19, '학습 때 r을 여러 값으로 겪어야 추론 때 r을 늘려도 상태가 안정됨', 'b5')) });
}
{
  const R = [['Table 4 (180B token 시점)', 'ARC-C', 'HellaSwag', 'GSM8K CoT'], ['fixed-depth baseline (core 1회)', '26.96', '37.34', '1.82'], ['recurrent, test r = 1', '23.72', '29.19', '0.00'], ['recurrent, test r = 32', '29.18', '48.80', '9.02']];
  evid({ part: 'p4', sub: 'Huginn: 근거', short: 'Huginn 근거',
    title: '같은 파라미터 · 180B token의 고정 깊이 baseline보다\n**r = 32에서 GSM8K CoT 1.82 → 9.02**입니다',
    body: table(120, 352, [430, 220, 220, 250], R, 84, 20, (i, j) => i === 3 && j > 0, .2)
      + cardS({ x: 120, y: 730, w: 1180, h: 210, d: .3, head: '800B token 본 모델' }, inner(40, 86, 1100, 20, 'GSM8K CoT(strict): test r = 32에서 <b class="g">34.80</b>, 같은 모델 r = 1은 0.00. r = 1 성능은 180B → 800B에서 거의 늘지 않아 이득은 core 반복에 담김', 'b5')),
    nar: [['e', '통제 비교(같은 파라미터 · 데이터 · 설정, <b class="am">FLOPs는 맞추지 않음</b>): core를 1회만 지나는 fixed-depth baseline을 180B token 학습. 180B 시점 baseline 대 r = 32: ARC-C 26.96 → 29.18, HellaSwag 37.34 → 48.80, GSM8K CoT 1.82 → 9.02'],
      ['l', '"The models described in this paper are ultimately still a <b class="am">proof-of-concept</b>", "trained for only 47000 steps on a broadly untested mixture, and the learning rate is never cooled down", 데이터 혼합은 "not able to ablate". Retrofitted가 800B from-scratch 비용을, Ouro가 소규모 검증을 받음']],
    foot: foot(paper('Recurrent Depth (Huginn)', 2025, '2502.05171') + ' §4 학습 일정, Table 2 · 4, §5, §10. 후속은 arXiv:2511.07384 §1, arXiv:2510.25741 §1.') });
}
{
  /* TinyLlama 22층(0부터): 0~3 prelude, 4~9 버림, 10~17 core, 18~21 coda */
  const kind = (i) => (i < 4 ? 'P' : i < 10 ? 'X' : i < 18 ? 'R' : 'C');
  let s = T(0, 20, 'TinyLlama-1.1B 22층 (층 번호는 0부터)', { a: 'start', z: 17, b: 800, c: 'mute' });
  for (let i = 0; i < 22; i++) { const k = kind(i), x = i * 46;
    s += B(x, 40, 40, 60, k === 'R' ? NEW : k === 'X' ? SUB : 'var(--mute)', k === 'R' ? 'var(--gs)' : 'var(--soft)', 5, k === 'X') + T(x + 20, 77, String(i), { z: 14, b: 700, c: k === 'X' ? 'amber' : 'ink' }); }
  s += T(92, 130, 'prelude 4층', { z: 16, b: 800 }) + T(322, 130, '버림 6층', { z: 16, b: 800, c: 'amber' }) + T(644, 130, 'core 8층 (× r)', { z: 16, b: 800, c: 'g' }) + T(920, 130, 'coda 4층', { z: 16, b: 800 })
    + STK(380, 180, 240, 42, [['prelude (층 0~3)', 'var(--mute)'], ['core (층 10~17)', NEW, 'var(--gs)'], ['coda (층 18~21)', 'var(--mute)']], [1, 1, ['× r (평균은 curriculum으로 증가)'], NEW], { gap: 30 })
    + T(500, 400, '(4, 8, 4) 약 700M, 원본의 72.7%', { z: 17, b: 800, c: 'g' });
  evid({ part: 'p4', sub: 'Retrofitted Recurrence: 막힌 지점과 방법', short: 'Retrofitted 문제',
    title: 'Huginn은 800B token을 처음부터 학습해 비싸서\nRetrofitted는 **사전학습 모델의 층 묶음을 core로** 감습니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '학습된 층을 그대로 prelude · core · coda로 쓰면?' }, svk(60, 84, 1020, 410, 1.04, s)),
    nar: [['p', 'Huginn은 "pretrain a depth-recurrent transformer from scratch on <b class="am">800 billion tokens at substantial cost</b> … uses a large number of recurrent iterations during training, which significantly slows down training compared to a fixed depth model with the same parameter count"'],
      ['i', 'residual 연결 덕분에 Transformer 층들은 같은 표현 공간에서 작동하므로("transformer layers operate in a shared representation space") <b class="g">사전학습 모델의 층 묶음을 그대로 고리로 감아</b> 반복시킬 수 있음']],
    foot: foot(paper('Teaching Pretrained Language Models to Think Deeper with Retrofitted Recurrence', 2025, '2511.07384') + ' §1, §3, §4.3.1(약 700M · 원본의 72.7%는 원문 문장). Huginn의 P · R · C, concat adapter, Poisson-lognormal 샘플링, backprop 8회를 이어받고 Muon을 씀. 학습 FLOPs ' + tex(String.raw`(6N_1 + 2N_2)D`) + ', ' + tex(String.raw`N_1`) + ': 기울기를 받는 파라미터.') });
}
{
  const g = T(0, 20, 'GSM8K (2단계 학습, Table 1)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(380, 44, 560, 42, 45.2, 0, 60, 'var(--soft2)', 'TinyLlama static (이어 학습)', '45.2') + hb(380, 96, 560, 42, 26.5, 0, 60, SUB, 'recurrent (4, 8, 4), test r = 1', '26.5') + hb(380, 148, 560, 42, 51.2, 0, 60, NEW, 'recurrent (4, 8, 4), test r = 32', '51.2')
    + T(0, 250, 'MATH (같은 표)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(380, 274, 560, 42, 12.8, 0, 60, 'var(--soft2)', 'TinyLlama static', '12.8') + hb(380, 326, 560, 42, 14.2, 0, 60, NEW, 'recurrent, test r = 32', '14.2');
  evid({ part: 'p4', sub: 'Retrofitted Recurrence: 근거', short: 'Retrofitted 근거',
    title: '같은 학습 FLOPs에서 원본을 이어 학습한 것보다 높고\n**test r = 32에서 GSM8K 51.2 대 45.2**입니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '사전학습 TinyLlama를 개조하면 (train recurrence 4)' }, svk(50, 84, 1040, 400, 1.04, g)
      + src('같은 학습 FLOPs · 데이터 · 순서 비교(TinyLlama GSM8K, OLMo MATH)는 원문 Fig.5 · 6 그림, 수치 미기재', 486)),
    nar: [['e', '통제 비교(같은 학습 FLOPs · 데이터 · 순서): recurrent 개조가 원래 모델을 그대로 이어 학습한 것보다 GSM8K(TinyLlama) · MATH(OLMo)에서 높음(그림에만). 표(2단계, test r = 32 대 static TinyLlama): GSM8K <b class="g">51.2 대 45.2</b>, MATH 14.2 대 12.8. 같은 모델 r = 1은 GSM8K 26.5'],
      ['l', '"investing more FLOPs per parameter makes the training process … more expensive", "our experiments are at the <b class="am">1B parameter and 50B token scales</b>", 학습 때보다 깊이 반복해 더 어려운 문제를 푸는 방법은 열린 질문']],
    foot: foot(paper('Retrofitted Recurrence', 2025, '2511.07384') + ' §5 Fig.5 · 6, Table 1, §6, §7. 막대는 0에서 시작.') });
}
drv({ part: 'p4', sub: 'Ouro: 유도', short: 'Ouro 유도', steps: 3,
  title: 'loop는 작은 규모에서만 검증됐고 CoT는 사후 학습에 기대\nOuro는 **7.7T token 사전학습부터 반복을** 넣습니다',
  head: '반복 수를 token마다 정하는 exit 분포를 어떻게 배우나?',
  rows: [[tex(String.raw`S_t = \textstyle\prod_{j \le t}\big(1-\lambda_j(x)\big),\qquad \tilde p_t(x) = \lambda_t(x)\, S_{t-1}(x),\ \ t \le T_{\max} = 4`), 0, 100],
    [tex(String.raw`\text{1단계}:\ \mathbb E\Big[\textstyle\sum_t p_\phi(t \mid x)\, \ell^{(t)}\Big] - \beta\, \class{g}{H(p_\phi)}\qquad \underbrace{\text{균등 사전 KL과 같음}}_{\text{기하 사전 대신}}`), 1, 140],
    [tex(String.raw`\text{2단계}:\ \text{LM은 얼리고 gate만},\quad I^{(t)} = \max\big(0,\ \mathcal L^{(t-1)} - \mathcal L^{(t)}\big)`), 2, 100],
    [tex(String.raw`\text{Q-exit}:\ t_{\text{exit}} = \min\{m : \mathrm{CDF}(m \mid x) \ge q\},\quad \text{decode KV는 마지막 단계 것만}`), 3, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'CoT는 "defers reasoning to post-training and <b class="am">under-leverages pre-training data</b>". 앞선 연구는 "explored LoopLM at modest scales … from the seminal Universal Transformer"(Geiping 2025 포함)라 frontier 규모의 이득은 "unproven". PonderNet식 기하 사전은 "softly favor earlier halting"'],
    ['i', '공유 층을 반복하면 깊이가 파라미터 수에서 떨어지고, 그 이득은 "not from increased knowledge capacity, but from <b class="g">superior knowledge manipulation</b> capabilities". 사전학습부터 반복을 넣어야 사전학습 데이터로 추론을 배움']],
  foot: foot(paper('Scaling Latent Reasoning via Looped Language Models', 2025, '2510.25741') + ' Abstract, §1, §3.2~§3.4 식 (3)~(5). Q-exit 규칙은 PALBERT에서 가져옴. H: entropy.') });
{
  const LAM = [[.7], [.2, .5], [.1, .2, .3], [.3, .4, .5], [.8], [.2, .3, .6]], q = .6;
  const CD = LAM.map((ls) => { let S = 1; const c = []; ls.forEach((l) => { S *= 1 - l; c.push(1 - S); }); while (c.length < 4) c.push(1); return c; });
  const EX = CD.map((c) => c.findIndex((v) => v >= q - 1e-9) + 1);
  const s = GRID(80, 70, 4, (r, j) => (r <= EX[j] ? { c: NEW, v: r === EX[j] ? .85 : .4, t: CD[j][r - 1].toFixed(2) } : null), { cw: 82, ch: 56, lab: '칸 = 누적 exit 확률 CDF(t), q = 0.6을 넘는 단계에서 나감', lx: 60, rl: 't = ' })
    + TOK.map((_, j) => T(80 + j * 82 + 41, 70 + 4 * 56 + 32, EX[j] + '회', { z: 19, b: 800, c: EX[j] === 4 ? 'amber' : 'g' })).join('') + T(70, 70 + 4 * 56 + 32, '반복', { a: 'end', z: 16, b: 800, c: 'mute' });
  slides.push({ part: 'p4', sub: 'Ouro: exit 분포와 Q-exit', short: 'Ouro 그림',
    title: '누적 exit 확률이 q를 넘는 단계에서 token마다 나가고\n**decode KV는 마지막 단계 것만** 둡니다', cues: [],
    foot: foot('예시: token마다 λ를 정해 ' + tex(String.raw`\mathrm{CDF}(t) = 1 - \prod_{j\le t}(1-\lambda_j)`) + '를 직접 계산(T = 4에서는 1). "sat"은 λ = 0.1, 0.2, 0.3이라 CDF 0.50에서 q에 못 미쳐 4회. q는 원문에서 전역 · 과제별로 고름.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'token마다 몇 번 돌고 나가나?' }, svk(90, 90, 640, 380, 1.3, s))
      + COST(1325, 352, 475, '비용 (최대 4회)', [['반복 수', '항상 4회', '1~4회'], ['decode KV', '4배', '1배 (마지막)'], ['gate 학습', '', '2단계만 따로']], .4)
      + cardS({ x: 1325, y: 652, w: 475, h: 288, d: .5, head: '왜 균등 사전인가' }, inner(30, 86, 415, 19, '기하 사전은 이른 종료 쪽으로 기울어, 입력 난이도가 아닌 전역 선호가 깊이를 정함. entropy 항은 늘 4회로 몰리는 것을 막음', 'b5')) });
}
{
  const T4 = [41.21, 60.43, 66.71, 67.45], X = (t) => 80 + (t - 1) * 150, Y = (v) => 40 + 230 - (v - 30) / 45 * 230;
  let g = axes(80, 40, 450, 230, [[1, 'T = 1'], [2, '2'], [3, '3'], [4, '4']], [[30, '30'], [45, '45'], [60, '60'], [75, '75']], X, Y, '같은 Ouro 1.4B의 반복 수 (시간축)', 'MMLU')
    + poly(T4.map((v, i) => [X(i + 1), Y(v)]), NEW, 3.5) + T4.map((v, i) => dot(X(i + 1), Y(v), NEW, 7) + T(X(i + 1) + (i ? 0 : 34), Y(v) - 14, v.toFixed(2), { z: 16, b: 800, c: 'g' })).join('');
  g += T(640, 20, 'GSM8K, decode KV 전략 (Table 14)', { a: 'start', z: 17, b: 800, c: 'mute' })
    + hb(820, 44, 220, 40, 78.92, 0, 90, 'var(--soft2)', 'Full (4배 KV)', '78.92') + hb(820, 96, 220, 40, 78.85, 0, 90, NEW, 'Last-step (1배)', '78.85') + hb(820, 148, 220, 40, 18.73, 0, 90, SUB, 'First-step (1배)', '18.73');
  evid({ part: 'p4', sub: 'Ouro: 통념과 근거', short: 'Ouro 통념',
    title: '기대: 반복하면 더 많이 압니다\n→ Ouro: **지식 저장은 약 2 bit/파라미터 그대로이고** 조작이 늡니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '반복이 늘리는 것은 저장인가 조작인가?' }, svk(30, 76, 1120, 340, .92, g)
      + inner(40, 412, 1100, 19, '합성 실험(1M~40M, 같은 파라미터): Capo 지식 저장은 loop 유무와 무관하게 <b class="g">약 2 bit/파라미터</b>, Mano 조작 과제는 loop 쪽이 앞섬(원문 그림, 수치 미기재)', 'b5')
      + src('기대(원문 §6.1의 질문): "do LoopLMs achieve better performance by memorizing knowledge when the parameter count is not increased?" 같은 논문 §1은 "LoopLM can improve capacity per parameter"라고도 씀', 482)),
    nar: [['e', '1.4B · 2.6B에는 같은 파라미터 non-loop baseline이 없고, 통제 비교는 합성 실험(1M~40M)뿐: Capo 저장량은 loop와 무관하게 약 2 bit/파라미터, Mano는 loop가 앞섬(그림에만). 같은 1.4B MMLU <b class="g">41.21(T = 1) → 67.45(T = 4)</b>. headline: 1.4B · 2.6B가 4B · 8B dense와 맞먹음'],
      ['l', 'RL은 SFT보다 이득이 없었음: vLLM/SGLang의 고정 실행 경로가 "<b class="am">breaks under LoopLM\'s variable-depth</b> computation". 학습 깊이 4를 넘는 외삽(T = 5~8)에서 성능이 떨어짐. Nanbeige4.2가 Ouro를 upcycling 예로 인용하며 from-scratch가 "significantly better"라고 반박']],
    foot: foot(paper('Ouro (LoopLM)', 2025, '2510.25741') + ' §6.1 Fig.6, Table 10 · 14, §4.5, §5.3. 반박은 arXiv:2607.22083 §2.1. 막대는 0에서 시작.') });
}
drv({ part: 'p4', sub: 'Parallel Loop Transformer: 유도', short: 'PLT 유도', steps: 3,
  title: 'vanilla loop는 지연과 KV가 loop 수에 비례해\nPLT는 **다른 token의 loop를 한 forward에** 겹칩니다',
  head: 'loop L회의 FLOPs는 두고 지연 · KV만 1회 수준으로 줄이려면?',
  rows: [[tex(String.raw`\text{vanilla}:\ \text{token } i\text{의 loop } 1 \to 2 \to \cdots \to L\ \text{순서대로}\qquad \underbrace{\text{지연 } \class{am}{Lt},\ \ \text{KV } \class{am}{O(Lnd)}}_{\text{compute } LC}`), 0, 130],
    [tex(String.raw`\text{CLP}:\ \class{g}{(\text{token } i,\ \text{loop } 1) \parallel (\text{token } i-1,\ \text{loop } 2)}\ \text{을 한 micro-batch로}\qquad \underbrace{\text{지연} \approx t}_{\text{memory-bound}}`), 1, 130],
    [tex(String.raw`\text{loop} \ge 2:\ \text{1회차 KV 공유} + \text{G-SWA}:\ \ \tilde y = g \odot y_{\text{local}} + (1-g) \odot y_{\text{global}},\ \ w = 64`), 2, 100],
    [tex(String.raw`\text{KV}:\ O(Lnd) \to \class{g}{O\big(nd + (L-1)wd\big)},\qquad \text{compute는 그대로 } LC`), 3, 100]],
  z: 24, top: 84, cues: [],
  nar: [['p', 'vanilla loop는 "per-token compute, wall-clock latency, and KV-cache size all <b class="am">scale linearly, O(L)</b>, with the number of loops"이고 "it mainly helps under equal-parameter comparisons". 비교 대상은 일반명사 "vanilla loop"이고 Ouro(하루 차이 공개)는 인용하지 않음'],
    ['i', 'decode는 memory-bound이므로 <b class="g">서로 다른 token의 서로 다른 loop를 한 forward에 겹치면</b> FLOPs는 같아도 지연이 거의 늘지 않고("the extra decoding latency is negligible"), 2회차부터 1회차 KV를 공유하고 작은 window만 두면 KV도 늘지 않음']],
  foot: foot(paper('Parallel Loop Transformer for Efficient Test-Time Computation Scaling', 2025, '2510.24824') + ' Abstract, §1, §2.1, §2.2 Alg.1 · 2 식 (2), Table 1. t: vanilla 1회 지연, C: 1회 compute, n: 문맥 길이, d: 차원.') });
{
  /* 시간축 = forward 슬롯. token 5개, loop 2회 */
  const slot = (x, y, a, c) => B(x, y, 70, 46, c, c === NEW ? 'var(--gs)' : 'var(--soft)', 6) + a.map((t, k) => T(x + 35, y + 20 + k * 18, t, { z: 13, b: 700 })).join('');
  let s = T(0, 20, 'vanilla loop-2: forward 10번', { a: 'start', z: 18, b: 800, c: 'amber' });
  for (let i = 0; i < 10; i++) s += slot(i * 78, 36, [TOK[Math.floor(i / 2)], 'loop ' + (i % 2 + 1)], SUB);
  s += T(0, 132, 'PLT-2 (CLP): forward 6번', { a: 'start', z: 18, b: 800, c: 'g' });
  for (let i = 0; i < 6; i++) { const a = []; if (i < 5) a.push(TOK[i] + ' · 1'); if (i > 0) a.push(TOK[i - 1] + ' · 2'); s += slot(i * 78, 148, a, NEW); }
  s += AR(0, 230, 780, 230, 'var(--mute)', 2) + T(790, 236, '시간 (forward 슬롯)', { a: 'start', z: 15, b: 700, c: 'mute' });
  const k = KVR(170, 270, 420, [['vanilla loop 1', 1, SUB], ['vanilla loop 2', 1, SUB, '8192'], ['PLT loop 1', 1, NEW], ['PLT loop 2 (w)', 64 / 4096, NEW, '4096 + 64 = 4160', 1 - 64 / 4096]], { rh: 24, gp: 8, z: 15 });
  slides.push({ part: 'p4', sub: 'PLT: 시간 × loop 격자와 KV', short: 'PLT 그림',
    title: 'token 5개에 vanilla는 forward 10번, PLT는 6번이고\n**2회차 KV는 window 64칸만** 더합니다', cues: [],
    foot: foot('예시: token 5개, L = 2, 문맥 n = 4096, w = 64(원문 값). KV 칸 수: vanilla ' + tex(String.raw`2 \times 4096 = 8192`) + ', PLT ' + tex(String.raw`4096 + 64 = 4160`) + '(약 1.02배, 직접 계산). 한 슬롯은 memory-bound라 token 둘을 실어도 지연이 거의 같다는 것이 원문 가정.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, head: 'decode에서 loop 2회를 순서대로 돌리면 vs 겹치면' }, svk(80, 84, 1000, 420, 1.15, s + k)) });
}
{
  const M = [['base', 34.7, 4.8, 280], ['loop-2', 39.7, 9.4, 560], ['PLT-2', 39.7, 4.9, 284]], C = ['var(--soft2)', SUB, NEW];
  const panel = (x0, lab, idx, mx, fmt) => T(x0, 20, lab, { a: 'start', z: 18, b: 800, c: 'mute' }) + M.map((m, i) => hb(x0 + 80, 44 + i * 58, 190, 42, m[idx], 0, mx, C[i], i ? '' : '', fmt(m[idx]))).join('');
  let g = M.map((m, i) => T(0, 44 + i * 58 + 28, m[0], { a: 'start', z: 19, b: 800, c: i === 2 ? 'g' : i === 1 ? 'amber' : 'ink' })).join('')
    + panel(100, '평균 점수 ↑', 1, 45, (v) => v.toFixed(1)) + panel(420, 'decode 지연 (ms) ↓', 2, 11, (v) => v.toFixed(1)) + panel(740, 'KV cache ↓', 3, 640, (v) => v + 'M');
  g += T(0, 250, '배치 4 · 8 · 16 · 32 · 64에서 vanilla 대비 지연 (Table 3)', { a: 'start', z: 18, b: 800, c: 'mute' })
    + hb(240, 272, 700, 40, 1.99, 0, 2.2, SUB, 'loop-2', '1.96~1.99배') + hb(240, 322, 700, 40, 1.06, 0, 2.2, NEW, 'PLT-2', '1.02~1.06배');
  evid({ part: 'p4', sub: 'PLT: 통념과 반례', short: 'PLT 통념',
    title: '통념: 같은 파라미터에서 loop를 늘리면 이득입니다\n→ PLT: **같은 지연이면 vanilla loop는 이득이 없습니다**',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '같은 활성 파라미터에서 정확도 · 지연 · KV를 함께 재면 (Table 2)' }, svk(40, 80, 1100, 380, 1.0, g)
      + src('통념(원문 §2.1): "it mainly helps under equal-parameter comparisons; under equal-latency budgets … the vanilla loop transformer offers no inherent advantage and can be worse"', 470)),
    nar: [['e', '통제 ablation(Table 2, Seed-MoE 680M/13B, 150B token, batch 4; 평균 / 지연 ms / KV): base 34.7 / 4.8 / 280M, loop-2 39.7 / 9.4 / 560M, +CLP 39.6 / 5.9 / 560M, PLT-2 <b class="g">39.7 / 4.9 / 284M</b>, PLT-3 40.8 / 5.0 / 287M. 배치별 지연(Table 3): PLT-2 1.02~1.06배, loop-2 1.96~1.99배'],
      ['l', '한계 절 없음. compute는 LC 그대로라 FLOPs는 줄지 않고, KV 공유만 하면 "lowers average accuracy benefit by 3.4 points", 배치 64에서 +CLP는 1.50배. 후속 LoopCoder-v2가 CLP의 "<b class="am">positional mismatch</b> at each loop boundary"를 지적하고 3회 loop가 SWE-bench Verified 27.6%로 떨어진다고 보고']],
    foot: foot(paper('Parallel Loop Transformer', 2025, '2510.24824') + ' §2.1, §3.1.2 Table 2, §3.1.3 Table 3. 후속은 arXiv:2606.18023 Abstract · §1. 막대는 0에서 시작.') });
}
{
  const s = B(0, 300, 260, 104, 'var(--mute)', 'var(--soft)', 8) + T(130, 346, 'Prelude L1~26', { z: 18, b: 800 }) + T(130, 374, '26층', { z: 15, b: 700, c: 'mute' })
    + B(0, 176, 260, 112, NEW, 'var(--gs)', 8) + T(130, 226, 'Loop L27~54', { z: 18, b: 800, c: 'g' }) + T(130, 254, '28층, 같은 가중치로 2회', { z: 15, b: 700, c: 'g' })
    + B(0, 68, 260, 96, 'var(--mute)', 'var(--soft)', 8) + T(130, 110, 'Coda L55~78', { z: 18, b: 800 }) + T(130, 138, '24층', { z: 15, b: 700, c: 'mute' })
    + L(260, 196, 300, 196, 'stroke:' + NEW + ';stroke-width:3') + L(300, 196, 300, 268, 'stroke:' + NEW + ';stroke-width:3') + AR(300, 268, 262, 268, NEW, 3) + T(310, 238, '× 2', { a: 'start', z: 18, b: 800, c: 'g' })
    + ML(130, 30, ['Damp Gate:   ', tex(String.raw`x_r = x_{r-1} + \beta_r (h_r - x_{r-1})`)], { z: 15, b: 700, c: 'g' });
  const k = T(0, 20, 'Loop 층의 KV (문맥 →)', { a: 'start', z: 17, b: 800, c: 'mute' })
    + KVR(130, 44, 280, [['Pass 1', 1, NEW, 'sparse KV (top-k)'], ['Pass 2', 128 / 4096, NEW, '+ 128 token window', 1 - 128 / 4096]], { rh: 34, gp: 26 })
    + AR(270, 80, 270, 104, 'var(--mute)', 2) + T(282, 98, '재사용', { a: 'start', z: 14, b: 700, c: 'mute' });
  evid({ part: 'p4', sub: 'GLM-5.4: 막힌 지점과 방법', short: 'GLM-5.4 문제',
    title: 'from-scratch looped은 같은 compute의 unshared에 뒤처져\nGLM-5.4는 **학습된 base의 가운데 28층을 2회** 돌립니다',
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '이미 학습된 78층 base를 loop 모델로 바꾸면? (구조도 기준)' }, svk(60, 90, 360, 420, 1.1, s) + svk(520, 120, 620, 160, 1.0, k)
      + inner(520, 330, 620, 19, '2회차는 1회차가 고른 sparse KV와 attention index를 그대로 쓰고 자기 KV는 window 안만 둠: "an extra loop only costs one sliding window of KV cache"', 'b5')),
    nar: [['p', '"reasoning-intensive tasks benefit from more effective compute … Stacking parameters and memorizing data cannot solve this." 이름 없는 선행 연구를 근거로 "looped models trained from scratch <b class="am">still lag behind unshared models</b> under the same pre-training compute budget". 이름으로 든 선행 연구는 2018 Universal Transformer뿐'],
      ['i', '이미 학습된 base를 <b class="g">continued training으로 loop 모델로 바꾸면</b> "raise the intelligence ceiling with a relatively small compute overhead"이고, 2회차가 1회차 sparse KV를 재사용해 loop 하나가 window 하나 값만 듦']],
    foot: foot('Z.ai, ' + ref('"GLM-5.4: Toward Generalized Coding with Our First Loop Transformer"', 'https://z.ai/blog/glm-5.4') + ', 블로그, 2026-11-23: The Loop Architecture, From Pre-Trained Base, Architectural Modifications. 층 번호, Damp Gate 이름 · 식, 128 token window는 블로그 구조도 그림 기준(본문 용어는 "independent per-token gates"). 총 파라미터는 "750B scale"로만 적음.') });
}
{
  const R = [['30B, 같은 파라미터 (블로그 표 이미지)', 'Baseline', '+ Loop', '평균 출력 길이'], ['AIME25', '19.17', '30.42', '−2%'], ['GPQA-Diamond', '47.58', '56.26', '−11.7%'], ['MMLU-Pro', '71.65', '75.05', '−14.9%']];
  evid({ part: 'p4', sub: 'GLM-5.4: 근거', short: 'GLM-5.4 근거',
    title: '30B 같은 파라미터 비교에서 loop는 AIME25를\n**19.17에서 30.42로** 올리지만 750B 비교는 없습니다',
    body: table(120, 352, [470, 200, 200, 270], R, 84, 20, (i, j) => j === 2 && i > 0, .2)
      + cardS({ x: 120, y: 730, w: 1180, h: 210, d: .3, head: '비교 대상이 다른 두 문장' }, inner(40, 84, 540, 19, 'GLM-5.4: from-scratch looped은 같은 compute의 <b class="am">unshared</b>보다 뒤처짐 → base 개조', 'b5') + inner(620, 84, 520, 19, 'Nanbeige4.2: looped을 from-scratch로 학습하는 쪽이 <b class="g">upcycling</b>보다 "significantly better"', 'b5')),
    nar: [['e', '통제 비교(30B, 750B base와 같은 구조, 같은 파라미터, 학습 compute 약 10% 추가, 200K long-context SFT 뒤, thinking 모드): AIME25 <b class="g">19.17 → 30.42</b>, GPQA-D 47.58 → 56.26, MMLU-Pro 71.65 → 75.05. 750B의 loop 유무 · index 재사용 ablation 수치는 없음. headline: "comparable to 2T-3T parameter models"'],
      ['l', '"it tends to get caught in overly long <b class="am">\'marathon thinking\' loops</b>", 남은 과제는 "adaptive compute so harder tokens dynamically get more iterations"와 loop 수 · 모델 크기에 따른 이득. 반복 수는 고정 2회. 비교 대상이 다름: GLM-5.4는 from-scratch looped이 같은 compute의 unshared보다 뒤처진다고, Nanbeige4.2는 looped을 from-scratch로 학습하는 쪽이 upcycling보다 "significantly better"라고 씀']],
    foot: foot(ref('Z.ai GLM-5.4 블로그', 'https://z.ai/blog/glm-5.4') + '(2026-11-23) 도입부, Scaling Correctness & Controlled Iso-Parameter Ablations, 비교표 이미지, Looking Ahead. Nanbeige4.2: arXiv:2607.22083 §2.1. 두 문장의 원인은 원문에 없음.') });
}

/* ---------- PART 5 정리 ---------- */
{
  const R = [['방법', '바꾼 칸 (공유 · 반복 수 · 멈춤 · KV)', '근거 headline', '같은 갈래 (선택)'],
    ['ACT', '멈춤: 누적 halting + remainder, ponder cost', 'parity 오류 약 40% → 5% 미만', 'AdaPonderLM'],
    ['Universal Transformer', '공유: 블록 하나를 깊이 방향 반복, 멈춤: 위치별 ACT', 'WMT14 28.9 대 28.0 (같은 파라미터)', 'Subformer · Takase & Kiyono'],
    ['ALBERT', '공유: 층 사이 전부 + embedding 분해', 'all-shared −1.5 ~ −2.5 (Table 4)', 'Sparse UT · MoEUT'],
    ['PonderNet', '멈춤: 멈출 확률 분포 + 기하 사전 KL', 'bAbI 오류 0.15 대 0.29', 'Think-at-Hard']];
  slides.push({ part: 'p5', sub: '요약표 ① halting · 공유 원조', foot: foot('ALBERT −1.5 = 80.1 − 81.6(E = 128), −2.5 = 79.8 − 82.3(E = 768), 원문 §4.5 본문 값.'), title: 'halting 갈래는 멈춤을 확률 모델로 바꿨고\n**공유 갈래는 파라미터만 줄이고 연산은** 그대로 뒀습니다', short: '요약표 ①', cues: [],
    body: table(120, 352, [300, 540, 440, 360], R, 100, 20, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['방법', '바꾼 칸 (공유 · 반복 수 · 멈춤 · KV)', '근거 headline', '같은 갈래 (선택)'],
    ['Relaxed Recursive', '공유: 사전학습 층 접기 + 반복별 LoRA', '51.7% 대 38.2% (같은 크기)', ''],
    ['Mixture-of-Recursions', '멈춤: token별 router, KV: 활성 token만', '같은 FLOPs NLL 2.7511 · 43.1', 'Mixture-of-Depths (routing 출처)'],
    ['Huginn', '반복 수: 학습 때 샘플링, 입력 재주입', 'GSM8K CoT 1.82 → 9.02 (FLOPs 미일치)', 'Parcae · LoopFormer · Hyperloop'],
    ['Retrofitted Recurrence', '공유: 사전학습 층 묶음을 core로', 'GSM8K 51.2 대 45.2', 'ETD'],
    ['Ouro', '멈춤: 균등 사전 exit gate, KV: 마지막 단계', 'MMLU 41.21 → 67.45 (같은 모델)', 'Nanbeige4.2'],
    ['Parallel Loop Transformer', 'KV: 1회차 공유 + window, loop 겹치기', 'loop-2 정확도를 지연 1.02~1.06배로', 'LoopCoder-v2 · LoopSpec'],
    ['GLM-5.4', '공유: base 가운데 28층 2회, KV: 재사용 + window', '30B AIME25 19.17 → 30.42', 'Loopie · SMELT · LoopTitan']];
  slides.push({ part: 'p5', sub: '요약표 ② 재귀 · test-time 깊이', title: '재귀 갈래는 사전학습 모델을 접어 시작했고\n**test-time 갈래는 반복 수와 KV 비용을** 다뤘습니다', short: '요약표 ②', cues: [],
    body: table(120, 346, [320, 520, 440, 360], R, 66, 19, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R = [['방법', '파라미터', '학습 FLOPs', 'KV (decode)', 'decode 지연'],
    ['vanilla loop R회 (UT · ALBERT 등)', 'P (블록 1벌)', 'R · C', 'R · K', 'R · t'],
    ['Relaxed Recursive', 'P + LoRA', 'R · C + LoRA', 'R · K', 'R · t (2.66배는 시뮬레이션)'],
    ['Mixture-of-Recursions', 'P + router', '활성 token만', tex(String.raw`\tfrac{R+1}{2}\,K`) + ' 또는 K', '처리량 최대 2.06배 (실측)'],
    ['Huginn (r = 32)', '3.5B', '약 32B급 (backprop 8회)', 'r · K', 'r · t'],
    ['Ouro (최대 4회)', 'P + gate', '4 · C', 'K (마지막 단계만)', 'token마다 1~4회'],
    ['Parallel Loop Transformer', 'P', 'R · C (그대로)', 'K + (R − 1) w', '약 t (1.02~1.06배)'],
    ['GLM-5.4 (2회)', '28층 공유', '30B에서 약 10% 추가', 'K + window 1개', '원문 수치 없음']];
  slides.push({ part: 'p5', sub: '비용 격자', title: 'loop는 파라미터를 지키는 대신 FLOPs를 R배로 내고\n**MoR · Ouro · PLT는 KV와 지연만** 되찾았습니다', short: '비용', cues: [],
    foot: foot('P: 블록 1벌 파라미터, C: 블록 1회 compute, K: 1회분 KV, t: 1회 decode 지연, w: window 길이. MoR 식은 깊이별 token이 고르게 나뉜다고 둔 recursion-wise caching 값(원문 §2.2.2). Huginn 32B: 원문 §5.1 문장. GLM-5.4 10%: 30B 비교 조건.'),
    body: table(120, 346, [380, 210, 330, 340, 380], R, 68, 19, (i, j) => (i === 3 || i === 5 || i === 6) && j >= 3, .2) });
}
{
  const R = [['모델', '구성', '학습', '공개 · 결과'],
    ['Ouro-1.4B · 2.6B (ByteDance)', '공유 층 최대 4회 + exit gate', '7.7T token, 사전학습부터 반복', 'HF 공개 가중치'],
    ['Nanbeige4.2-3B', '층 스택 2회 통과, 2회차도 KV 저장', '28T token from-scratch', 'HF 공개 가중치'],
    ['LoopCoder-v2 (7B)', 'PLT 구조, 2 loop', '18T token from-scratch', 'SWE-bench V 43.0 → 64.4 (3 loop 27.6)'],
    ['GLM-5.4 (Z.ai)', 'GLM-5 base 28층 2회 + KV 재사용 · window', 'base를 continued training', '상용, 공개 가중치는 예고만']];
  slides.push({ part: 'p5', sub: '2026 채택 현황', title: '2026년 공개 looped 모델은 처음부터 반복을 넣었고\n**GLM-5.4만 학습된 base를 개조**했습니다', short: '2026 채택', cues: [],
    foot: foot('출처: arXiv:2510.25741 Abstract, arXiv:2607.22083 Abstract · §2.1, arXiv:2606.18023 Abstract · §1(HF 링크 원문 1쪽), ' + ref('Z.ai GLM-5.4 블로그', 'https://z.ai/blog/glm-5.4') + ' Open Weights 절. Nanbeige4.2 층 수는 원문에서 찾지 못함.'),
    body: table(120, 352, [390, 460, 370, 420], R, 96, 20, (i, j) => j === 2 && i > 0, .2)
      + cardS({ x: 120, y: 860, w: 1680, h: 80, d: .3 }, inner(40, 24, 1600, 19, 'Nanbeige4.2는 2회차 KV 공유가 KV를 절반으로 줄이지만 "performance gains are consistently lower"라 쓰지 않음', 'b5 m')) });
}
{
  const C = [['적응 깊이', 'GLM-5.4는 반복이 고정 2회이고 "adaptive compute"를 과제로 둡니다', 'MoR은 학습 뒤 top-k를 바꾸기 어렵습니다'],
    ['서빙 · RL', 'Ouro의 RL은 vLLM/SGLang 고정 실행 경로가 가변 깊이를 받지 못해 이득이 없었습니다', 'Relaxed의 2.66배는 시뮬레이션이고 exit token의 KV가 남습니다'],
    ['외삽', 'Ouro는 학습 깊이 4를 넘기면 성능이 떨어집니다', 'LoopCoder-v2는 3 loop에서 SWE-bench V 27.6%로 떨어집니다'],
    ['비교 기준', '같은 파라미터에서는 이득이지만 같은 지연에서는 vanilla loop가 이득이 없습니다(PLT)', 'from-scratch 대 개조는 GLM-5.4와 Nanbeige4.2의 비교 대상이 달라 결론이 엇갈립니다']];
  slides.push({ part: 'p5', sub: '한계와 열린 질문', title: '적응 깊이의 서빙, 학습 깊이 밖의 외삽, 비교 기준이\n**2026년 말에도 남은 문제**입니다', short: '한계', cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 500, d: .2 + i * .1, cls: i === 3 ? 'gl' : '', head: c[0] },
      inner(30, 90, 345, 21, c[1], 'b7') + '<div class="abs" style="left:30px;right:30px;top:290px;border-top:1.5px solid var(--line)"></div>' + inner(30, 312, 345, 20, c[2], 'b5 m'))).join('') });
}

/* @@END */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [], body: el({ cls: 'end-t' }, '끝') });
window.DECK = { parts: PARTS, slides };
