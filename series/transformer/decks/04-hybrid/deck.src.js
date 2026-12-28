/* Hybrid Architecture deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 모든 모델을 같은 층 스택(아래가 layer 1)과 같은 메모리 식으로 그리고, 설계를 비율 r · global 위치 G · global 종류 A 세 손잡이로 읽는다.
 * 층 색: 초록 = 고정 크기 상태 층(Mamba·GDN·KDA·Lightning), 호박색 = local window 층, 검정 = global attention 층, 파랑 = sparse global 층.
 * 계보도의 갈래 색: softmax local/global 호박색, 순환 + attention 초록, linear + softmax 파랑. */
const NEW = 'var(--g)', SUB = 'var(--amber)';
/* 사용자 승인 예외(2026-12-19): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

const DIMC = { '1': '#8a8a8e', 'd': '#0a84ff' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: 'local/global' },
  { id: 'p3', tag: 'PART 3', name: '순환 + attention' },
  { id: 'p4', tag: 'PART 4', name: 'linear + softmax' },
  { id: 'p5', tag: 'PART 5', name: '비율·위치' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];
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
const AR = (x1, y1, x2, y2, c, w, dash) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (t, r) => (x2 - r * Math.cos(a + t)).toFixed(1) + ',' + (y2 - r * Math.sin(a + t)).toFixed(1); return L(x1, y1, x2 - 8 * Math.cos(a), y2 - 8 * Math.sin(a), 'stroke:' + (c || 'var(--mute)') + ';stroke-width:' + (w || 3) + (dash ? ';stroke-dasharray:7 5' : '')) + '<polygon points="' + x2 + ',' + y2 + ' ' + q(.45, 15) + ' ' + q(-.45, 15) + '" style="fill:' + (c || 'var(--mute)') + '"/>'; };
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
/* 앞 방법과 이번 방법의 식을 위아래로 둔 카드 */
const eqCard = (y, rows, d) => cardS({ x: 120, y, w: 1680, h: 34 + rows.length * 66, d: d || .2 },
  rows.map((r, i) => inner(34, 30 + i * 66, 290, 22, r[0], i === rows.length - 1 ? 'b8' : 'b7 m') + inner(330, 20 + i * 66, 1320, 31, KT(r[1]), i === rows.length - 1 ? 'b5 nw' : 'b5 m nw')).join(''));
const paper = (name, year, id, extra) => name + ', ' + year + ', arXiv:' + id + (extra ? '. ' + extra : '');

/* 단계(steps) 부품: b번째 → 에서 나타난다 */
const Gs = (b, s, d) => '<g data-b="' + b + '" class="fade" style="--d:' + (d || 0).toFixed(2) + 's">' + s + '</g>';
const Hs = (b, html) => '<div data-b="' + b + '" class="fade">' + html + '</div>';
/* 카드 안에 SVG를 두는 부품. svk는 좌표를 원래 크기로 두고 k배로 줄여 그린다 */
const sv = (l, t, w, h, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
const svk = (l, t, w, h, k, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + (w * k).toFixed(0) + '" height="' + (h * k).toFixed(0) + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 표: cols는 열 너비, rows[0]은 머리글. hl(i,j)가 참이면 초록 */
const table = (x, y, cols, rows, rh, size, hl, d) => {
  const W = cols.reduce((a, b) => a + b, 0);
  return cardS({ x, y, w: W + 40, h: rows.length * rh + 24, d }, rows.map((r, i) => {
    let cx = 20; const top = 12 + i * rh;
    return (i ? '<div class="abs" style="left:20px;right:20px;top:' + top + 'px;border-top:1.5px solid var(--line)"></div>' : '<div class="abs" style="left:0;right:0;top:0;height:' + (rh + 12) + 'px;background:var(--soft)"></div>')
      + r.map((c, j) => { const h = inner(cx + 8, top + (rh - size * 1.45) / 2, cols[j] - 16, i ? size : size - 1, c, i === 0 ? 'b8 m' : (hl && hl(i, j) ? 'b7 g' : (j === 0 ? 'b8' : 'b5'))); cx += cols[j]; return h; }).join('');
  }).join(''));
};

/* 유도 장: 큰 식 한 줄이 단계마다 바뀌고, 설명은 식 안의 \underbrace·\boxed 라벨이 맡는다.
 * 엔진의 data-b는 나타나기만 지원하므로 앞 단계 식은 다음 단계에서 배경색 반투명 판을 덮어 흐리게 남기고, 새 식은 그 아래 같은 x에 둔다.
 * rows: [식, 단계, 줄 높이]. MathJax는 \text 안 한글을 serif로 그리므로 본문 글꼴로 바꾸고, 가장 바깥 svg만 잘라 내지 않게 한다.
 * nar가 있으면(논문 첫 장) 오른쪽 NC 카드에 막힌 지점·핵심 통찰을 두고, 식 카드를 1180 폭으로 줄인다.
 * 이때 식 글자는 zr배, 오른쪽 미니 그림(1110px 자리, 폭 530)은 fk배로 줄여 식 오른쪽에 붙인다 */
const KT = (s) => s.replace(/font-size="884px" font-family="serif"/g, 'font-size="1000px" font-family="inherit"').replace('<svg ', '<svg overflow="visible" ');
const veil = (l, t, w, h) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + h + 'px;background:var(--bg);opacity:.62;border-radius:10px"></div>';
const drv = (o) => { const nar = !!o.nar, fk = o.fk || .72, zr = nar ? (o.zr || .8) : 1, lw = nar ? (o.nlw || 790) : (o.lw || 1060);
  let y = o.top || 88;
  const body = o.rows.map((r) => { const h = r[2] || 120, nx = o.rows.map((q) => q[1]).filter((b) => b > r[1]), s = Hs(r[1], inner(44, y, lw, (o.z || 30) * zr, KT(r[0]), 'b5 nw'))
    + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, lw + (nar ? 16 : 40), h - 4)) : ''); y += h; return s; }).join('');
  let fig = o.fig || '';
  if (nar && fig) fig = fig.replace(/^<div class="abs" style="left:\d+px;top:\d+px">/, '<div class="abs" style="left:' + (1180 - 530 * fk - 20).toFixed(0) + 'px;top:' + (84 + 490 * (1 - fk) / 2).toFixed(0) + 'px;transform:scale(' + fk + ');transform-origin:0 0">');
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps, cues: o.cues, foot: o.foot,
    body: cardS({ x: 120, y: 352, w: nar ? 1180 : (o.w || 1680), h: 588, d: .2, cls: 'gl', head: o.head }, body + fig) + (nar ? NC(1325, 352, 475, 588, o.nar) : '') + (o.extra || '') }); };
/* 논문 서사 부품(Speculative Decoding deck과 같음): 첫 장에 막힌 지점(p)·핵심 통찰(i), 마지막 장에 근거(e)·남은 한계(l)를 화면 본문으로 둔다.
 * 라벨 키가 NAR에 없으면 그 글자를 라벨로 쓴다(한 장에 두 논문이 있을 때 논문 이름을 붙인다).
 * NC는 세로 카드, NS는 무대 아래(y = 940)에 붙는 가로 띠(ws = 칸 너비), N4는 한 장만 받는 논문의 2×2 띠. NS · N4는 top을 돌려주어 위 그림 카드의 높이를 정한다 */
const NAR = { p: '막힌 지점', i: '핵심 통찰', e: '근거', l: '남은 한계' };
const hr = (t) => '<div class="abs" style="left:30px;right:30px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
const nH = (h, w, z) => { z = z || 19; return 30 + Math.max(1, Math.ceil(textW(h.replace(/<[^>]+>/g, ''), z) * 1.06 / w)) * z * 1.45; };
const nItem = (x, y, w, it, z) => inner(x, y, w, 17, NAR[it[0]] || it[0], 'b8 g') + inner(x, y + 30, w, z || 19, it[1], 'b5');
const NC = (x, y, w, h, items, d) => { const need = (z) => items.reduce((a, it) => a + nH(it[1], w - 60, z) + 36, 26);
  const z = [22, 21, 20].find((v) => need(v) <= h - 30) || 19; let t = 26, s = '';
  items.forEach((it, k) => { if (k) { s += hr(t); t += 22; } s += nItem(30, t, w - 60, it, z); t += nH(it[1], w - 60, z) + 14; }); return cardS({ x, y, w, h, d: d == null ? .4 : d, cls: 'gl' }, s); };
const NS = (items, ws, d) => { const h = 44 + Math.max.apply(null, items.map((it, k) => nH(it[1], ws[k] - 60))), top = 940 - h; let x = 0, s = '';
  items.forEach((it, k) => { if (k) s += '<div class="abs" style="left:' + x + 'px;top:18px;bottom:18px;border-left:1.5px solid var(--line)"></div>'; s += nItem(x + 30, 22, ws[k] - 60, it); x += ws[k]; });
  return { top, html: cardS({ x: 120, y: top, w: 1680, h, d: d == null ? .5 : d, cls: 'gl' }, s) }; };
const N4 = (items, d) => { const w = 780, a = Math.max(nH(items[0][1], w), nH(items[2][1], w)), b = Math.max(nH(items[1][1], w), nH(items[3][1], w)), h = 22 + a + 34 + b + 16, top = 940 - h;
  const s = '<div class="abs" style="left:840px;top:18px;bottom:18px;border-left:1.5px solid var(--line)"></div>' + hr(22 + a + 14)
    + nItem(30, 22, w, items[0]) + nItem(30, 22 + a + 34, w, items[1]) + nItem(870, 22, w, items[2]) + nItem(870, 22 + a + 34, w, items[3]);
  return { top, html: cardS({ x: 120, y: top, w: 1680, h, d: d == null ? .5 : d, cls: 'gl' }, s) }; };
/* 근거 장: 왼쪽 그림 카드(1180 폭), 오른쪽 근거·남은 한계 카드 */
const evid = (o) => slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, cues: o.cues || [], foot: o.foot,
  body: (o.body || cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: o.head }, o.fig)) + NC(1325, 352, 475, 588, o.nar) });
/* 한 장만 받는 논문: 위 그림 카드 + 아래 N4 띠 */
const solo = (o) => { const n = N4(o.nar); slides.push({ part: o.part, sub: o.sub, short: o.short, title: o.title, cues: o.cues || [], foot: o.foot,
  body: cardS({ x: 120, y: 352, w: 1680, h: n.top - 372, d: .2, head: o.head }, o.fig(n.top - 372)) + n.html }); };

/* ---------- 층 스택 ---------- */
/* types의 i번째 글자가 layer i+1의 종류다. r 고정 상태 층, l local window 층, f FFN·MoE 층(Nemotron은 따로 센다), 그리고 global 층 종류:
 * a full(검정), s gated(검정 + 초록 테두리), n NoPE(회색), m gated + NoPE(회색 + 초록 테두리), q sparse(파랑). 아래가 layer 1 */
const LC = { r: [NEW, .38], l: [SUB, .75], a: ['var(--ink)', .82], s: ['var(--ink)', .82, NEW], n: ['var(--mute)', .9], m: ['var(--mute)', .9, NEW], q: [BLUE, .9], f: ['var(--soft2)', 1] };
const lst = (c, sw) => 'fill:' + c[0] + ';fill-opacity:' + c[1] + (c[2] ? ';stroke:' + c[2] + ';stroke-width:' + (sw || 2.5) : '');
const LN = { r: '고정 상태 층', l: 'local window 층', a: 'full global 층', s: 'gated global 층', n: 'NoPE global 층', m: 'gated + NoPE global 층', q: 'sparse global 층', f: 'FFN·MoE 층' };
const stack = (x, y, w, H, types, o) => { o = o || {}; const n = types.length, gap = n > 40 ? 1 : 2, ch = (H - gap * (n - 1)) / n; let s = '';
  for (let i = 0; i < n; i++) { const c = LC[types[i]], yy = y + H - (i + 1) * ch - i * gap;
    s += '<rect x="' + x + '" y="' + yy.toFixed(1) + '" width="' + w + '" height="' + Math.max(1, ch).toFixed(1) + '" rx="' + (ch > 8 ? 3 : 1) + '" style="' + lst(c, ch > 8 ? 2.5 : 1) + '"/>';
    if (o.tag && o.tag(i)) s += T(x + w + 10, yy + ch / 2 + 6, o.tag(i), { a: 'start', z: 16, b: 700, c: types[i] === 'l' ? 'amber' : types[i] === 'r' ? 'g' : 'ink' }); }
  if (o.lab) s += T(x + w / 2, y - 34, o.lab, { z: 19, b: 800, c: o.labC || 'ink' });
  if (o.sub) s += T(x + w / 2, y - 12, o.sub, { z: 15, b: 600, c: 'mute' });
  return s; };
/* 가로 층 스택: 왼쪽이 layer 1. 층이 많은 모델(88 · 93층)을 한 줄로 보인다 */
const hstack = (x, y, W, h, types, lab, sub, ends) => { const n = types.length, gap = 1, cw = (W - gap * (n - 1)) / n; let s = '';
  for (let i = 0; i < n; i++) s += '<rect x="' + (x + i * (cw + gap)).toFixed(1) + '" y="' + y + '" width="' + cw.toFixed(1) + '" height="' + h + '" rx="1" style="' + lst(LC[types[i]], 1) + '"/>';
  return s + T(x - 16, y + h / 2 - 2, lab, { a: 'end', z: 19, b: 800 }) + (sub ? T(x - 16, y + h / 2 + 20, sub, { a: 'end', z: 15, b: 600, c: 'mute' }) : '') + (ends ? T(x, y + h + 22, 'layer 1', { a: 'start', z: 15, b: 600, c: 'mute' }) + T(x + W, y + h + 22, 'layer ' + n, { a: 'end', z: 15, b: 600, c: 'mute' }) : ''); };
const legend = (x, y, keys, dy) => keys.map((k, i) => '<rect x="' + x + '" y="' + (y + i * (dy || 30)) + '" width="22" height="18" rx="3" style="' + lst(LC[k]) + '"/>' + T(x + 32, y + i * (dy || 30) + 16, LN[k], { a: 'start', z: 17, b: 600 })).join('');
const legendH = (x, y, keys) => { let cx = x; return keys.map((k) => { const s = '<rect x="' + cx + '" y="' + y + '" width="22" height="18" rx="3" style="' + lst(LC[k]) + '"/>' + T(cx + 32, y + 16, LN[k], { a: 'start', z: 17, b: 600 }); cx += 64 + textW(LN[k], 17); return s; }).join(''); };
/* 위치 집합(1부터)만 global인 n층 */
const at = (n, pos, g) => [...Array(n).keys()].map((i) => pos.indexOf(i + 1) >= 0 ? (g || 'a') : 'r').join('');
/* 가로 막대 하나: 라벨, 길이 비율, 값 글자 */
const hbar = (x, y, lw, bw, lab, v, txt, c, hi) => T(x, y + 27, lab, { a: 'start', z: 19, b: 700 }) + '<rect x="' + (x + lw) + '" y="' + y + '" width="' + Math.max(4, bw * v).toFixed(1) + '" height="38" rx="5" style="fill:' + c + '"/>'
  + T(x + lw + Math.max(4, bw * v) + 12, y + 27, txt, { a: 'start', z: 20, b: hi ? 800 : 600, c: hi ? 'g' : 'ink' });
/* 두 값 비교 막대(앞 방법 회색, 이번 방법 초록) */
const pair = (y, lab, a, b, ta, tb, mx, bw, la, lb) => T(0, y, lab, { a: 'start', z: 19, b: 800 })
  + T(0, y + 40, la || 'baseline', { a: 'start', z: 16, b: 600, c: 'mute' }) + '<rect x="150" y="' + (y + 14) + '" width="' + (bw * a / mx).toFixed(1) + '" height="34" rx="5" style="fill:var(--soft2)"/>' + T(162 + bw * a / mx, y + 40, ta, { a: 'start', z: 19, b: 600 })
  + T(0, y + 84, lb || '이 방법', { a: 'start', z: 16, b: 700, c: 'g' }) + '<rect x="150" y="' + (y + 58) + '" width="' + (bw * b / mx).toFixed(1) + '" height="34" rx="5" style="fill:var(--g)"/>' + T(162 + bw * b / mx, y + 84, tb, { a: 'start', z: 19, b: 800, c: 'g' });

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 층 ℓ 하나: hidden이 층 배치(ℓ ∈ G?)에서 갈라져 R 층(local window 또는 고정 상태) 또는 global 층(위치 인코딩 → attention 읽기 ← KV cache → 출력 게이트)을 지나 residual에 더해지고 FFN · MoE로 간다.
 * 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  layout: [100, 270, 160, 50, '층 배치', [2, 3, 4, 5], 0, '비율 r : 1 · 위치 G'],
  local: [340, 140, 170, 44, 'local window', [2], 1], state: [340, 210, 170, 44, '고정 상태', [3, 4, 5], 1],
  pos: [340, 290, 170, 44, '위치 인코딩', [2, 3, 4]], sel: [560, 290, 170, 44, 'attention 읽기', [4]], gate: [780, 290, 150, 44, '출력 게이트', [4], 1],
  kv: [560, 400, 170, 40, 'KV cache', [4]], ffn: [1020, 290, 120, 44, 'FFN · MoE', [3]] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 local/global', 'window · 비율, RoPE는 local로'], [3, 'PART 3 순환 + attention', 'Mamba 상태, NoPE global, MoE'], [4, 'PART 4 linear + softmax', 'linear 상태, 게이트 · NoPE · QSA'],
    [5, 'PART 5 비율 · 위치', '비율 · 위치 · 순서의 통제 비교']],
  2: [['Gemma 2 → 3', ['layout', 'local', 'pos'], '5:1 · W 1024, θ 10k / 1M'], ['Rope to NoPE', ['layout', 'local', 'pos'], 'RoPE는 local에만, global은 NoPE']],
  3: [['Jamba', ['layout', 'state', 'pos', 'ffn'], 'Mamba 7:1, MoE, 위치 인코딩 없음'], ['Nemotron-H', ['layout', 'state', 'pos'], 'Mamba-2, attention 4/52층 · NoPE'], ['Nemotron 3', ['ffn'], 'FFN을 LatentMoE로']],
  4: [['MiniMax-01', ['layout', 'state', 'pos'], 'Lightning 7:1, RoPE는 1/2만'], ['MiniMax-M2', ['layout'], '전 층 full attention으로 회귀'], ['Gated Attention', ['gate'], 'SDPA 출력에 sigmoid 게이트'],
    ['Qwen3-Next', ['layout', 'state', 'pos', 'gate'], 'GDN 3:1, gated, RoPE 1/4'], ['Qwen3.5 → 3.8', ['layout', 'kv'], '층 60 → 92, KV head 2 → 4'], ['Qwen3.8-Flash-Next', ['sel'], 'global 층을 QSA로'],
    ['Kimi Linear', ['layout', 'state', 'pos'], 'KDA 3:1, MLA는 NoPE'], ['Kimi K3', ['layout', 'state', 'gate'], '마지막 global, 감쇠 하한, Gated MLA']],
  5: [['Systematic Analysis', ['layout', 'state'], 'linear 6종 × 비율 24:1 ~ 3:1'], ['Meta Hybrid', ['layout'], 'attention 1층의 위치, 1 : 12'], ['Layer Ordering', ['layout'], '층 순서는 과제 구조가 정함']] };
/* 고정 선: 왼쪽 hidden이 층 배치에서 R 갈래(위)와 global 갈래(가운데)로 나뉘고, 둘 중 하나가 residual(아래)과 (+)에서 더해져 FFN · MoE로 간다 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'), lb = (x, y, s) => T(x, y, s, { a: 'start', z: 15, b: 700, c: 'mute' });
  return B(70, 100, 1150, 410, 'var(--line)', 'var(--soft)', 20) + T(90, 128, '층 ℓ 하나 (ℓ = 1 … L) · 토큰 t', { a: 'start', z: 17, b: 700, c: 'mute' })
    + T(34, 301, 'hidden', { z: 16, b: 700, c: 'mute' }) + ar(62, 295, 99, 295) + ln(260, 295, 300, 295) + ln(300, 162, 300, 312) + ar(300, 162, 339, 162) + ar(300, 232, 339, 232) + ar(300, 312, 339, 312)
    + ln(510, 162, 545, 162) + ln(510, 232, 545, 232) + ln(545, 162, 545, 232) + ln(545, 197, 980, 197) + ar(980, 197, 980, 295) + lb(600, 187, 'ℓ ∉ G: R 층 하나')
    + ar(510, 312, 559, 312) + ar(730, 312, 779, 312) + ar(930, 312, 963, 312) + ar(645, 400, 645, 335) + lb(340, 362, 'ℓ ∈ G: global 층')
    + '<circle cx="980" cy="312" r="16" style="fill:var(--soft);stroke:var(--mute);stroke-width:2"/>' + T(980, 320, '+', { z: 22, b: 800, c: 'mute' })
    + ln(82, 295, 82, 480) + ln(82, 480, 980, 480) + ar(980, 480, 980, 329) + lb(760, 472, 'residual')
    + ar(996, 312, 1019, 312) + ar(1140, 312, 1170, 312) + T(1194, 318, 'ℓ+1', { z: 15, b: 700, c: 'mute' }); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 300, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음. G는 global 층 번호 집합(통일 표기). norm과 FFN 쪽 residual은 생략한 개념도.',
    '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음. G는 global 층 번호 집합. norm과 FFN 쪽 residual은 생략한 개념도.'] };
/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Hybrid Architecture', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Hybrid<br>Architecture')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Jamba에서 Kimi K3 · Qwen3.8-Flash-Next까지 · 필수 묶음 9개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['비율', tex(String.raw`r = (L - |\mathcal{G}|) : |\mathcal{G}|`), [['Jamba · MiniMax-01', '7 : 1'], ['Gemma 3', '5 : 1'], ['Qwen · Kimi', '3 : 1']]],
    ['global 위치', tex(String.raw`\mathcal{G} \subset \{1, \dots, L\}`), [['Gemma 3', '첫 층 local'], ['Kimi', '마지막 층 global'], ['Meta 통제 실험', '맨 앞 1~2층만 피함']]],
    ['global 종류', tex(String.raw`A \in \{\text{full},\ \text{gated},\ \text{NoPE},\ \text{sparse}\}`), [['Qwen3-Next · 3.5 · 3.8', 'gated'], ['Kimi · Nemotron', 'NoPE'], ['Qwen3.8-Flash-Next', 'QSA (sparse)']]]];
  slides.push({ part: 'p1', sub: '결론', title: 'hybrid는 대부분의 층을 고정 상태로 두고\n**소수 global 층에 검색을** 맡깁니다', short: '결론', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 356, w: 540, h: 384, d: .2 + i * .12, cls: i === 2 ? 'gl' : '', head: k[0] },
      '<div class="abs nw" style="left:30px;top:96px;font-size:25px">' + k[1] + '</div>'
      + '<div class="abs" style="left:30px;right:30px;top:160px;border-top:1.5px solid var(--line)"></div>'
      + k[2].map((m, j) => inner(30, 182 + j * 56, 270, 21, m[0], 'b7') + inner(300, 182 + j * 56, 210, 21, m[1], 'b7 g')).join(''))).join('')
      + cardS({ x: 120, y: 766, w: 1680, h: 174, d: .6, cls: 'gl', head: '2026년' },
        inner(40, 84, 1600, 24, 'Qwen3.5/3.8 · Kimi K3 · Nemotron 3는 GDN · KDA · Mamba-2 위주에 <b class="g">gated · NoPE global 층</b>을 섞었고, MiniMax-M2는 <b class="am">전 층 full attention</b>으로 돌아갔습니다', 'b5')) });
}
/* 동기 ① Zoology: 통념을 뒤집은 논문이라 제목에 통념과 반례를 쓴다 */
{
  const SEQ = [['A', 'k'], ['4', 'v'], ['B', 'k'], ['3', 'v'], ['C', 'k'], ['6', 'v'], ['E', 'k'], ['2', 'v'], ['…', 'n'], ['A', 'q'], ['?', 'n'], ['C', 'q'], ['?', 'n'], ['E', 'q'], ['?', 'n']];
  const cx = (i) => 20 + i * 54;
  let s = SEQ.map((t, i) => { const k = t[1], c = k === 'k' ? NEW : k === 'v' ? SUB : k === 'q' ? 'var(--ink)' : 'var(--soft2)';
    return B(cx(i), 150, 46, 50, c, k === 'n' ? 'var(--soft)' : 'var(--card)', 6) + T(cx(i) + 23, 183, t[0], { z: 22, b: 800, c: k === 'k' ? 'g' : k === 'v' ? 'amber' : 'ink' }); }).join('');
  [[9, 0], [11, 4], [13, 6]].forEach((p, j) => { const x1 = cx(p[0]) + 23, x0 = cx(p[1]) + 23, h = 40 + j * 28;
    s += '<path d="M' + x1 + ' 148 C ' + x1 + ' ' + (148 - h) + ', ' + x0 + ' ' + (148 - h) + ', ' + x0 + ' 156" style="fill:none;stroke:var(--mute);stroke-width:2.5"/><polygon points="' + x0 + ',150 ' + (x0 - 7) + ',137 ' + (x0 + 7) + ',137" style="fill:var(--mute)"/>'; });
  s += T(20, 276, '정답: A → 4, C → 6, E → 2', { a: 'start', z: 20, b: 800, c: 'g' });
  const cmp = (y, name, txt, c) => B(20, y, 790, 74, c, 'var(--soft)', 8) + T(40, y + 32, name, { a: 'start', z: 20, b: 800 }) + T(40, y + 60, txt, { a: 'start', z: 18, b: 500, c: 'mute' });
  s += cmp(330, 'attention', '쌍마다 KV를 따로 남겨, 모델 차원이 문맥 길이와 무관해도 풉니다', 'var(--ink)')
    + cmp(424, 'gated convolution (2층)', '풀려면 모델 차원이 문맥 길이에 적어도 비례해야 합니다', SUB);
  slides.push({ part: 'p1', sub: '왜 섞나 ① 회상: 통념과 반례', short: '동기: 회상',
    title: '통념: gated convolution은 attention과 품질이 같다\n→ Zoology: **격차의 평균 82%가 회상에서** 나옵니다',
    cues: [cue('범위', 'gated convolution 계열에 한정한 결론이고 linear attention 전반으로 넓히지 않습니다')],
    foot: foot(paper('Zoology: Measuring and Improving Recall in Efficient Language Models', 2023, '2312.04927') + '. 82%는 70M~360M gated convolution 모델(Pile 10B 토큰)의 평균. 왼쪽 토큰열은 MQAR 예시, 아래 두 줄은 Claim 1(2층 모델).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'MQAR: 흩어진 키-값 쌍을 다시 꺼낼 수 있나?' }, sv(180, 40, 820, 520, s))
      + NC(1325, 352, 475, 588, [['p', '선행 연구(H3 · Hyena · RWKV · RetNet)는 gated convolution이 attention과 언어 모델링 품질이 같고 합성 연상 회상 과제도 완벽히 푼다고 보고함. 그런데 Pile에서 perplexity가 최대 2.1 높음'],
        ['i', '격차의 <b class="g">평균 82%</b>(모델별 40.1~100%)가 앞 문맥의 bigram을 다시 맞히는 토큰(전체의 6.4%)에서 나옴. 2층 gated convolution은 모델 차원이 문맥 길이에 비례해야 회상하지만 attention은 일정해도 됨']]) });
}
{
  const s = T(0, 22, 'AR 구간 격차 중 메운 비율 (360M BaseConv + 입력 의존 sparse attention)', { a: 'start', z: 19, b: 800 })
    + hbar(0, 52, 290, 640, 'programmatic 선택', .85, '85%', NEW, 1) + hbar(0, 122, 290, 640, 'learned 선택 (k = 256)', .72, '72%', NEW, 1)
    + L(0, 210, 1080, 210) + T(0, 262, 'BaseConv + full attention 3층 hybrid 대 attention-only', { a: 'start', z: 19, b: 800 })
    + T(0, 340, 'perplexity', { a: 'start', z: 20, b: 600, c: 'mute' }) + T(130, 344, '0.85 낮음', { a: 'start', z: 40, b: 800, c: 'g' })
    + T(520, 340, 'FLOP', { a: 'start', z: 20, b: 600, c: 'mute' }) + T(590, 344, '18% 적음', { a: 'start', z: 40, b: 800, c: 'g' });
  evid({ part: 'p1', sub: '왜 섞나 ① 회상: 근거', short: 'Zoology 근거',
    title: 'attention 3층만 섞은 hybrid가\n**attention-only보다 ppl 0.85 낮았습니다**',
    foot: foot(paper('Zoology', 2023, '2312.04927') + ' §5, Table 2.'),
    head: 'BaseConv에 무엇을 섞으면 회상 격차가 닫히나?', fig: sv(40, 110, 1100, 420, s),
    nar: [['e', '통제 비교(360M, Pile): BaseConv에 입력 의존 sparse attention을 섞으면 AR 구간 격차를 programmatic 선택이 85%, learned 선택이 72% 메움. full attention 3층 hybrid는 attention-only보다 ppl <b class="g">0.85</b> 낮고 FLOP는 18% 적음'],
      ['l', '입력 의존 선택은 causality를 맞추기 어렵고, AR Hit는 정확히 같은 bigram만 셈. 주 실험은 360M 이하임']] });
}
/* 동기 ② 메모리: Qwen3.5-397B-A17B config. full 층 토큰당 KV = 2(K,V) × 2 head × 256 × 2 B = 2,048 B */
{
  const NS_ = [['32K', 32768], ['128K', 131072], ['262K', 262144]];
  const gib = (n, l) => n * 2048 * l / 2 ** 30;
  const BW = 740;
  let s = B(0, 0, 24, 20, 'var(--soft2)', 'var(--soft2)', 4) + T(34, 17, '전 층 full (60층, 가상)', { a: 'start', z: 18, b: 600 })
    + B(300, 0, 24, 20, NEW, NEW, 4) + T(334, 17, '3:1 hybrid (full 15층)', { a: 'start', z: 18, b: 700, c: 'g' });
  NS_.forEach((r, i) => { const y = 60 + i * 132, f = gib(r[1], 60), h = gib(r[1], 15);
    s += T(0, y + 50, r[0], { a: 'start', z: 22, b: 800 })
      + '<rect x="90" y="' + y + '" width="' + (BW * f / 30).toFixed(1) + '" height="38" rx="5" style="fill:var(--soft2)"/>' + T(90 + BW * f / 30 + 12, y + 27, f.toFixed(2).replace(/\.?0+$/, '') + ' GiB', { a: 'start', z: 20, b: 600 })
      + '<rect x="90" y="' + (y + 46) + '" width="' + (BW * h / 30).toFixed(1) + '" height="38" rx="5" style="fill:var(--g)"/>' + T(90 + BW * h / 30 + 12, y + 73, h.toFixed(2).replace(/\.?0+$/, '') + ' GiB', { a: 'start', z: 20, b: 800, c: 'g' }); });
  const q35 = stack(40, 60, 64, 400, 'rrrs'.repeat(15), { lab: 'Qwen3.5', sub: '60층' });
  const R = [['KV (global 15층)', '30,720 B / 토큰', '문맥에 비례'], ['GDN 상태 (45층)', '약 90 MiB', '문맥과 무관']];
  const rt = R.map((r, i) => T(160, 120 + i * 170, r[0], { a: 'start', z: 20, b: 800, c: i ? 'g' : 'ink' }) + T(160, 160 + i * 170, r[1], { a: 'start', z: 28, b: 800 }) + T(160, 194 + i * 170, r[2], { a: 'start', z: 18, b: 500, c: 'mute' })).join('');
  slides.push({ part: 'p1', sub: '왜 섞나 ② 메모리', short: '동기: 메모리',
    title: '262K 문맥 KV는 전 층 full이면 30 GiB,\n**3:1 hybrid면 7.5 GiB**입니다',
    cues: [cue('남는 질문', '상태 층만 두면 메모리는 상수지만 회상을 잃어, global 층의 수·위치·종류가 설계 문제가 됩니다')],
    foot: foot('Qwen3.5-397B-A17B 공개 config(60층 중 full 15층, KV head 2, head_dim 256, BF16) 기준 계산. full 층 토큰당 KV ' + tex(String.raw`2 \cdot 2 \cdot 256 \cdot 2 = 2{,}048`) + ' B. 262K: ' + tex(String.raw`262{,}144 \times 2{,}048 \times 15\ \text{B} = 7.5\ \text{GiB}`) + '. GDN 상태 ' + tex(String.raw`64 \times 128 \times 128`) + ' 원소 × 45층, BF16 저장은 가정.'),
    body: cardS({ x: 120, y: 352, w: 1010, h: 588, d: .2, head: '문맥이 길어지면 KV는 얼마나 커지나?' }, sv(40, 96, 930, 460, s))
      + cardS({ x: 1155, y: 352, w: 645, h: 588, d: .4, cls: 'gl', head: '3:1 hybrid의 메모리는 어디에 있나?' }, sv(30, 92, 590, 480, q35 + rt + legend(160, 410, ['r', 's']))) });
}
/* 계보도: 열 = 갈래, 줄 = 연도. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점),
 * 점선 = 뒤 논문의 출발점이 앞 논문의 한계가 아닌 연결(라벨이 출처). 원문에서 관계를 찾지 못한 연결(Jamba → MiniMax-01, MiniMax-01 → Qwen3-Next, Qwen3-Next → Kimi Linear)은 그리지 않는다 */
{
  const X = (c) => 70 + c * 268, W = 228, H = 50;
  const Y = { 2024: 64, 2025: 168, '2025b': 272, 2026: 376, '2026b': 480, res: 568 };
  const ST = { lg: [SUB, 'var(--soft)'], sa: [NEW, 'var(--gs)'], ls: [BLUE, 'var(--bs)'], rs: ['var(--ink)', 'var(--soft)'], neg: [BLUE, 'none'] };
  const N = {}, node = (id, c, yr, name, sub, k) => { const x = X(c), y = Y[yr]; N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10, k === 'neg') + T(x + W / 2, y + 22, name, { z: name.length > 17 ? 17 : 19, b: 800 }) + T(x + W / 2, y + 43, sub, { z: 15, b: 500, c: 'mute' }); };
  let s = B(70, 0, 1590, 44, 'var(--soft2)', 'var(--soft)', 10) + T(865, 29, 'Zoology(2023): gated convolution은 회상에 문맥 길이만큼 큰 차원이 필요 → attention 몇 층을 섞은 hybrid가 격차를 메움', { z: 18, b: 700 });
  s += [[2024, '2024'], [2025, '2025'], [2026, '2026']].map((y) => T(0, Y[y[0]] + 32, y[1], { a: 'start', z: 19, b: 700, c: 'mute' })).join('') + T(0, Y.res + 32, '연구', { a: 'start', z: 19, b: 700, c: 'mute' });
  s += [['GM2', 0, 2024, 'Gemma 2', 'SWA : global 1:1', 'lg'], ['GM3', 0, 2025, 'Gemma 3', '5:1, 첫 층 local', 'lg'], ['RN', 1, 2025, 'Rope to NoPE', 'local RoPE + global NoPE', 'lg'],
    ['J', 2, 2024, 'Jamba', 'Mamba : attn 7:1', 'sa'], ['NH', 2, 2025, 'Nemotron-H', 'attn 4/52층, NoPE', 'sa'], ['N3', 2, 2026, 'Nemotron 3', 'Mamba-2 + LatentMoE', 'sa'],
    ['MM1', 3, 2025, 'MiniMax-01', 'Lightning 7:1', 'ls'], ['MM2', 3, 2026, 'MiniMax-M2', '전 층 full로 회귀', 'neg'],
    ['GA', 4, 2025, 'Gated Attention', '출력 sigmoid 게이트', 'ls'], ['QN', 4, '2025b', 'Qwen3-Next', 'GDN 3:1 + gated', 'ls'], ['Q35', 4, 2026, 'Qwen3.5 → 3.8', '3:1, 397B → 2.4T', 'ls'], ['QF', 4, '2026b', 'Qwen3.8-Flash-Next', 'global → QSA', 'ls'],
    ['KL', 5, '2025b', 'Kimi Linear', 'KDA : MLA 3:1', 'ls'], ['K3', 5, 2026, 'Kimi K3', '69 KDA + 24 MLA', 'ls'],
    ['SA', 0, 'res', 'Systematic Analysis', '비율 24:1 ~ 3:1', 'rs'], ['MH', 2, 'res', 'Meta Hybrid', '위치: 맨 앞만 나쁨', 'rs'], ['LO', 4, 'res', 'Layer Ordering', '순서는 과제마다', 'rs']].map((a) => node.apply(null, a)).join('');
  const EL = (x, y, t) => T(x, y, t, { a: 'start', z: 15, b: 700, c: 'mute' });
  /* 세로 화살표: 노드 왼쪽 40px 자리로 내리고, 라벨(한두 줄)은 화살표 오른쪽 틈에 쓴다 */
  const V = (a, b, c, lab, dash) => { const x = N[a].x + 40, y0 = N[a].y + H, y1 = N[b].y - 1, m = (y0 + y1) / 2;
    return AR(x, y0, x, y1, c, 2.4, dash) + lab.map((t, i) => EL(x + 12, m + 5 + (i - (lab.length - 1) / 2) * 18, t)).join(''); };
  const e = V('GM2', 'GM3', SUB, ['1:1 · W 4096은 128K에서 KV 폭증'])
    + L(N.GM2.x + W, N.GM2.y + 25, N.RN.x + 40, N.GM2.y + 25, 'stroke:' + SUB + ';stroke-width:2.4;stroke-dasharray:7 5') + AR(N.RN.x + 40, N.GM2.y + 25, N.RN.x + 40, N.RN.y - 1, SUB, 2.4, true)
    + EL(N.RN.x + 52, N.GM2.y + 62, 'SWA 선행 사례로만 인용') + EL(N.RN.x + 52, N.GM2.y + 80, '출처: RoPE · NoPE 긴 문맥 한계')
    + V('J', 'NH', NEW, ['출처: 추론 시 attention 비용', '(Jamba는 근거로만 인용)'], true)
    + V('NH', 'N3', NEW, ['원문 이유 없음', '(FFN → LatentMoE)'], true)
    + V('MM1', 'MM2', BLUE, ['큰 규모 multi-hop 결손,', '대리 지표로 못 잡음'])
    + V('QN', 'Q35', BLUE, ['원문 이유 없음 (규모 확대)'], true)
    + V('Q35', 'QF', BLUE, ['global 층 KV 접근 비용(블로그)'])
    + V('KL', 'K3', BLUE, ['감쇠 하한 없음 · tile 병목'])
    + AR(N.MH.x + W, N.MH.y + 25, N.LO.x - 1, N.LO.y + 25, 'var(--ink)', 2.4) + EL(N.MH.x + W + 14, N.MH.y + 16, '설계 공간의 좁은 조각');
  const LG = [['lg', 'softmax local/global'], ['sa', '순환 + attention'], ['ls', 'linear + softmax'], ['neg', '회귀(반증)'], ['rs', '비율·위치 연구']];
  const lg = LG.map((g, i) => B(70 + i * 262, 640, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'neg') + T(108 + i * 262, 659, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + L(1380, 652, 1420, 652, 'stroke:var(--mute);stroke-width:2.4;stroke-dasharray:7 5') + T(1430, 659, '점선: 앞 논문 한계가 아닌 출발', { a: 'start', z: 17, b: 600 })
    + T(70, 696, '같은 갈래의 선택 논문 · local/global: gpt-oss · Llama 4 iRoPE · Gemma 4 · MiMo-V2 · Arcee Trinity\u2003\u2003순환 + attention: H3 · Griffin · Zamba · Samba · Hymba · Falcon-H1 · Granite 4.0-H · Hunyuan-TurboS', { a: 'start', z: 15, b: 500, c: 'mute' })
    + T(70, 720, 'linear + softmax: Ring-linear 2.0 · Olmo Hybrid\u2003\u2003비율 · 위치 연구: MAD\u2003\u2003사후 전환: Jet-Nemotron · KL-guided layer selection', { a: 'start', z: 15, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '세 갈래 중 linear + softmax 갈래가\n**2026년 가장 큰 hybrid로** 이어졌습니다', short: '계보도',
    cues: [cue('읽는 법', '실선 라벨은 뒤 논문 첫 장의 막힌 지점입니다. 화살표가 없으면 원문에서 앞 논문과의 관계를 찾지 못했습니다')],
    body: svg(120, 312, 1680, 730, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const rat = [['1 : 1', 'ra'.repeat(8)], ['3 : 1', 'rrra'.repeat(4)], ['7 : 1', 'rrrrrrra'.repeat(2)]].map((p, i) => stack(40 + i * 150, 60, 60, 200, p[1], { lab: p[0], labC: i === 1 ? 'g' : 'ink' })).join('');
  const pos = [['앞', at(16, [1, 2])], ['중간', at(16, [8, 9])], ['끝', at(16, [15, 16])]].map((p, i) => stack(40 + i * 150, 60, 60, 200, p[1], { lab: p[0], labC: i === 1 ? 'g' : 'ink' })).join('');
  const TY = [['full', tex(String.raw`\mathrm{softmax}(q^\top R_{t-s} k)`), 'a', 'R'], ['gated', tex(String.raw`\odot\, \sigma(x W_\theta)`), 's', 'σ'], ['NoPE', tex(String.raw`\mathrm{softmax}(q^\top k)`), 'n', '∅'], ['sparse', tex(String.raw`s \in \mathrm{TopK}`), 'q', 'k']];
  const ty = TY.map((t, i) => '<rect x="20" y="' + (4 + i * 64) + '" width="54" height="46" rx="5" style="' + lst(LC[t[2]]) + '"/>' + T(47, 37 + i * 64, t[3], { z: 22, b: 800, c: 'bg' }) + T(96, 34 + i * 64, t[0], { a: 'start', z: 21, b: 800 }) + ML(200, 36 + i * 64, [t[1]], { a: 'start', z: 20 })).join('');
  slides.push({ part: 'p1', sub: '통일 표기', title: '모든 모델을 층 스택 하나와\n**비율·위치·종류 세 손잡이로** 읽습니다', short: '통일 표기',
    cues: [cue('앞 deck', 'GDN·KDA·Mamba-2의 식은 Linear Attention / SSM deck에 있습니다')],
    foot: foot(tex(String.raw`A`) + ': global 층, ' + tex(String.raw`R`) + ': 고정 상태 층 또는 local window 층, ' + tex(String.raw`\mathcal{G}`) + ': global 층 번호 집합(1부터), ' + tex(String.raw`b_{\text{KV}}`) + ': global 층 하나의 토큰당 KV 바이트, ' + tex(String.raw`s_R`) + ': R 층 하나의 상태 바이트(local window면 W 토큰분). 스택은 16층 예시.'),
    body: eqCard(352, [['층 식', tex(String.raw`h^{(\ell)} = h^{(\ell-1)} + M_\ell\big(h^{(\ell-1)}\big),\qquad M_\ell = A\ \ (\ell \in \mathcal{G}),\quad M_\ell = R\ \ (\ell \notin \mathcal{G})`)],
      ['메모리', tex(String.raw`\mathrm{Mem}(N) = \class{g}{|\mathcal{G}|} \cdot N \cdot b_{\text{KV}} \;+\; \big(L - \class{g}{|\mathcal{G}|}\big) \cdot s_R`)]])
      + cardS({ x: 120, y: 540, w: 540, h: 360, d: .35, head: '① 비율: global 층을 몇 개?' }, sv(40, 70, 460, 330, rat))
      + cardS({ x: 690, y: 540, w: 540, h: 360, d: .45, head: '② 위치: 어느 층에?' }, sv(40, 70, 460, 330, pos))
      + cardS({ x: 1260, y: 540, w: 540, h: 360, d: .55, head: '③ 종류: global 층은 무엇?' }, sv(20, 90, 500, 260, ty))
      + svg(120, 914, 1680, 24, legendH(0, 2, ['r'])) });
}
mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 층마다 R 또는 global을 두고\n**층 배치 · R 층 · global 층 안을** 바꿨습니다', '구조 지도');

/* ---------- PART 2 softmax local/global ---------- */
mapSlide(MAPCFG, 'p2', 2, 'local/global 갈래는 local 층에 window를 씌우고\n**global 층의 위치 인코딩을** 바꿨습니다', 'local/global 지도');
/* Gemma 2는 원문에 동기가 없어 Gemma 3 첫 장 아래 띠에 출발점으로 둔다. 128K에서 전 층 global 대비 KV: (G·N + L_local·W) / (L·N) */
{
  const N = 131072, g2 = .5 + .5 * 4096 / N, g3 = 1 / 6 + 5 / 6 * 1024 / N;
  const tg = (i) => i % 6 === 5 ? 'global · θ 1M' : i === 0 ? 'local · W 1024 · θ 10k' : '';
  const st = stack(40, 60, 70, 280, 'lalalalalala', { lab: 'Gemma 2', sub: '1 : 1, W 4096' }) + stack(250, 60, 70, 280, 'llllla'.repeat(2), { lab: 'Gemma 3', sub: '5 : 1, W 1024', labC: 'g', tag: tg }) + legendH(10, 372, ['l', 'a']);
  const bars = T(0, 20, '128K에서 KV는 전 층 global의 몇 %?', { a: 'start', z: 20, b: 800 }) + hbar(0, 60, 220, 380, '전 층 global', 1, '100%', 'var(--soft2)') + hbar(0, 170, 220, 380, 'Gemma 2 구성', g2, (g2 * 100).toFixed(1) + '%', SUB) + hbar(0, 280, 220, 380, 'Gemma 3 구성', g3, (g3 * 100).toFixed(1) + '%', NEW, 1);
  const ns = NS([['Gemma 2 · 막힌 지점', '<b>원문에 동기 없음</b>. Gemma 1 대비 더 깊은 망과 알려진 수정 몇 가지로만 설명'], ['Gemma 2 · 핵심 통찰', '<b>원문에 없음</b>. local/global 교대는 선행 연구 인용만'],
    ['Gemma 2 · 근거', '교대 자체의 <b>통제 비교 없음</b>. 9B에서 추론 window만 4096 → 1024로 줄이면 ppl 1.63 → 1.64'], ['Gemma 2 · 남은 한계', '문맥 8192라 긴 문맥을 다루지 않음. Gemma 3가 이 구성을 128K KV 폭증의 기준으로 씀']], [380, 340, 520, 440]);
  const h = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'Gemma 2 → 3', short: 'Gemma',
    title: 'Gemma 2 구성은 128K에서 KV가 폭증해\n**Gemma 3는 5:1 · W 1024로** 바꿨습니다',
    cues: [cue('앞 deck', 'SWA mask와 window·비율 ablation 그림은 Sparse Attention deck에 있습니다')],
    foot: foot(paper('Gemma 2', 2024, '2408.00118') + ' · ' + paper('Gemma 3', 2025, '2503.19786') + '. 스택은 12층만 그림, θ는 Gemma 3 값. KV 비율은 이 deck 계산 ' + tex(String.raw`(G N + L_{\text{local}} W) / (L N)`) + ', ' + tex(String.raw`N = 131{,}072`) + '. Gemma 2(문맥 8192)의 128K는 가상 구성.'),
    body: cardS({ x: 120, y: 352, w: 1180, h, d: .2, head: '층 스택: global 층이 6층마다 하나로' }, svk(30, 76, 560, 400, Math.min(1, (h - 90) / 400), st) + svk(600, 80, 640, 330, Math.min(.86, (h - 90) / 330), bars))
      + NC(1325, 352, 475, h, [['Gemma 3 · 막힌 지점', '문맥을 128K로 늘리면 추론 KV가 폭증함. 원문은 Gemma 2의 1:1 · sw 4096을 기준으로 둠'],
        ['Gemma 3 · 핵심 통찰', 'global 층만 긴 문맥을 보고 local span을 줄이면 KV가 줄고, local 비율과 window를 키워도 ppl은 거의 그대로']]) + ns.html });
}
{
  const s = T(0, 20, '2B · 32K 추론에서 KV가 모델 메모리 대비 차지하는 몫', { a: 'start', z: 19, b: 800 })
    + hbar(0, 50, 330, 560, 'global only', .6, '60%', 'var(--soft2)') + hbar(0, 120, 330, 560, 'local 3 : global 1, sw 1024', .15, '15% 미만', NEW, 1)
    + L(0, 210, 1080, 210) + T(0, 256, '같은 조건에서 손잡이만 바꾼 ablation(validation ppl)', { a: 'start', z: 19, b: 800 })
    + T(0, 306, '비율 local : global 1:1 → 7:1', { a: 'start', z: 19, b: 600 }) + T(520, 306, '2B · 9B 모두 영향 미미', { a: 'start', z: 19, b: 800, c: 'g' })
    + T(0, 350, 'window 4096 → 512', { a: 'start', z: 19, b: 600 }) + T(520, 350, '2B 두 모델 모두 거의 그대로', { a: 'start', z: 19, b: 800, c: 'g' });
  evid({ part: 'p2', sub: 'Gemma 3: 근거', short: 'Gemma 근거',
    title: 'local 비율을 7:1까지 올려도 ppl 영향은 작고\n**KV 몫은 60%에서 15% 미만으로** 줄었습니다',
    foot: foot(paper('Gemma 3', 2025, '2503.19786') + ' §5.2 Fig. 3~5(ablation은 text-only 모델), §5.3 Table 15. 그림의 차이는 원문 문장으로만 옮김.'),
    head: '비율·window를 바꾸면 품질과 메모리는?', fig: sv(40, 110, 1100, 400, s),
    nar: [['e', '통제 비교(text-only 2B · 9B): local : global을 1:1에서 7:1까지 바꿔도 ppl 영향이 미미함. 2B 두 모델에서 window를 크게 줄여도 ppl이 거의 그대로. 2B · 32K에서 KV 몫은 global only 60%, 3:1 · sw 1024 <b class="g">15% 미만</b>'],
      ['l', '128K까지는 일반화하지만 그 너머로 늘리면 빠르게 나빠짐. RULER는 32K → 128K에서 12B PT 90.6 → 80.7, 27B PT 85.9 → 72.9']] });
}
{
  const fig = sv(1110, 96, 530, 470, stack(60, 50, 90, 380, 'llln'.repeat(2), { lab: 'RNoPE-SWA', sub: '8층 예시', labC: 'g', tag: (i) => i === 3 ? 'global · NoPE · 전체 문맥' : i === 0 ? 'local · RoPE · W 4096' : '' }));
  drv({ part: 'p2', sub: 'Rope to NoPE: 유도', short: 'RNoPE 유도', steps: 3,
    title: 'RoPE · NoPE · QK-Norm 모두 긴 문맥에 약해\n**RoPE는 local, NoPE는 global에** 뒀습니다',
    head: 'local/global 교대에서 global 층의 RoPE를 빼면?',
    rows: [[tex(String.raw`a_{ts} \propto \exp\!\big(q_t^\top R_{t-s}\, k_s\big)\qquad (\text{모든 층, RoPE})`), 0, 100],
      [tex(String.raw`\text{local: } t - W < s \le t,\ \ q_t^\top R_{t-s} k_s \qquad \text{global: } q_t^\top\, \class{g}{k_s}\ \ (\text{NoPE})`), 1, 100],
      [tex(String.raw`\text{local : global} = \class{g}{3 : 1},\quad W = 4096\ \ (\text{최종 모델, global은 묶음 끝})`), 2, 100],
      [tex(String.raw`\underbrace{\text{RoPE 층}}_{\text{최근 토큰 쪽으로 쏠림}} \;+\; \underbrace{\text{NoPE 층}}_{\text{내용 유사도로 검색}}`), 3, 140]],
    z: 26, top: 90, fig, cues: [],
    nar: [['p', 'RoPE는 문맥을 늘리면 성능이 떨어지고, NoPE는 ppl과 표준 벤치마크에서 뒤짐. 널리 쓰는 QK-Norm은 attention이 흩어져(128K entropy 14.14, RoPE 7.62) 긴 문맥 능력을 해침'],
      ['i', 'RoPE 층은 가까운 정보를 모으고 NoPE 층은 먼 거리 검색을 맡음. 그래서 RoPE 층만 window로 묶고 NoPE 층만 전체 문맥을 봄']],
    foot: foot(paper('Rope to Nope and Back Again: A New Hybrid Attention Strategy', 2025, '2501.18795') + '. ' + tex(String.raw`R_{t-s}`) + ': RoPE 회전, ' + tex(String.raw`W`) + ': window. full : SWA 1:1 · 1:3 · 1:7 중 1:3(= local : global 3 : 1)을 고름. 비용 카드의 75% = 3/4.') });
}
{
  /* 4층 × 16토큰 예시: 마지막 토큰 t가 층마다 보는 범위. 위가 layer 4(global), W = 4토큰은 예시 */
  const cl = (k, x, y) => k === 'b' ? '<rect x="' + x + '" y="' + y + '" width="32" height="32" rx="3" style="fill:' + SUB + ';fill-opacity:.35;stroke:' + SUB + ';stroke-width:1.2"/>' : kc(x, y, 32, 32, k);
  const fig = (rows, l1, l2, lc) => T(24, 30, '마지막 토큰 t가 층마다 보는 토큰 (16토큰 예시)', { a: 'start', z: 18, b: 600, c: 'mute' })
    + rows.map((r, i) => T(84, 80 + i * 44, 'layer ' + (4 - i), { a: 'end', z: 15, b: 700, c: 'mute' }) + Array.from({ length: 16 }, (_, j) => cl(r[0](j), 96 + j * 36, 56 + i * 44)).join('')
      + T(682, 80 + i * 44, r[1], { a: 'start', z: 16, b: 800, c: r[2] })).join('')
    + T(112, 248, '1', { z: 15, b: 700, c: 'mute' }) + T(652, 248, 't', { z: 15, b: 700, c: 'mute' })
    + T(24, 296, l1, { a: 'start', z: 21, b: 800, c: lc }) + T(24, 334, l2, { a: 'start', z: 18, b: 600, c: 'mute' });
  const near = (j) => j >= 12, ropeAll = [(j) => near(j) ? 'v' : 'b', 'RoPE', 'amber'];
  principle({ part: 'p2', sub: 'Rope to NoPE: 위치 인코딩 비교', short: 'RNoPE 비교',
    title: 'RoPE는 local 층에만, global 층은 NoPE로 두면\n**128K needles가 7.40에서 9.56으로** 오릅니다', metric: '128K needles (높을수록 좋음)',
    B: { h: 'RoPE: 모든 층이 전체 문맥에 RoPE', fig: fig([ropeAll, ropeAll, ropeAll, ropeAll], '모든 층 · 모든 거리에 RoPE 회전이 걸림', '먼 토큰 검색도 최근 토큰 쪽으로 쏠리는 RoPE 층이 맡음', 'amber'), v: 7.40, t: '7.40' },
    A: { h: 'RNoPE-SWA: local RoPE + W, global NoPE', fig: fig([[() => 'a', 'NoPE', 'g'], [(j) => near(j) ? 'a' : 'x', 'RoPE · W', 'g'], [(j) => near(j) ? 'a' : 'x', 'RoPE · W', 'g'], [(j) => near(j) ? 'a' : 'x', 'RoPE · W', 'g']],
      'RoPE 층은 window 안만, NoPE 층이 전체 문맥', 'NoPE 층이 내용 유사도로 먼 거리 검색을 맡음', 'g'), v: 9.56, t: '9.56' },
    keep: '탐색 모델(8B · 750B 토큰)과 128K needles 평가는 같고, 층별 위치 인코딩과 RoPE 층 window만 바꿨습니다',
    foot: foot('<span style="word-break:keep-all">' + paper('Rope to Nope and Back Again', 2025, '2501.18795') + ' Table 3(§2.1). 그림은 4층 · 16토큰 예시이고 W = 4토큰(실험은 W 8192). 막대는 같은 표의 128K needles이고 0에서 시작. 같은 표에서 window 없는 RoPE/NoPE 교대는 8.04.</span>') });
}
{
  const NE = [['RoPE (전 층)', 7.40], ['RoPE/NoPE 교대', 8.04], ['+ RoPE 층 SWA', 9.56]];
  const ne = T(0, 20, '탐색 모델(8B · 750B 토큰): 128K needles', { a: 'start', z: 20, b: 800 }) + NE.map((n, i) => hbar(0, 60 + i * 90, 230, 260, n[0], n[1] / 10, n[1].toFixed(2), i === 2 ? NEW : 'var(--soft2)', i === 2)).join('')
    + T(0, 360, 'RoPE 층 θ를 키우면 오히려 나빠짐(2M에서 7.02)', { a: 'start', z: 18, b: 600, c: 'mute' });
  const R = [['64K', 89.1, 92.0], ['128K', 83.0, 90.0], ['256K', 57.1, 74.8]];
  let s = T(0, 20, '최종 모델(5T 토큰 · W 4096): RULER retrieval', { a: 'start', z: 20, b: 800 });
  R.forEach((r, i) => { const y = 50 + i * 96;
    s += T(0, y + 44, r[0], { a: 'start', z: 20, b: 800 }) + '<rect x="80" y="' + y + '" width="' + (r[1] * 3.6).toFixed(1) + '" height="34" rx="5" style="fill:var(--soft2)"/>' + T(92 + r[1] * 3.6, y + 25, r[1].toFixed(1), { a: 'start', z: 19, b: 600 })
      + '<rect x="80" y="' + (y + 40) + '" width="' + (r[2] * 3.6).toFixed(1) + '" height="34" rx="5" style="fill:var(--g)"/>' + T(92 + r[2] * 3.6, y + 65, r[2].toFixed(1), { a: 'start', z: 19, b: 800, c: 'g' }); });
  s += T(0, 360, '회색: θ를 키운 full-RoPE, 초록: RNoPE-SWA', { a: 'start', z: 18, b: 600, c: 'mute' });
  evid({ part: 'p2', sub: 'Rope to NoPE: 근거', short: 'RNoPE',
    title: 'RoPE 층에 window를 씌운 교대가\n**RULER 256K를 57.1에서 74.8로** 올렸습니다',
    foot: foot(paper('Rope to Nope and Back Again', 2025, '2501.18795') + '. 왼쪽 Table 3(탐색 모델, W 8192), 오른쪽 Table 6. baseline θ는 32K 1M · 128K 8M. 최종 모델 크기는 원문에 없음.'),
    head: '탐색 모델과 최종 모델에서 무엇이 올랐나?', fig: sv(40, 110, 520, 380, ne) + sv(600, 110, 540, 380, s),
    nar: [['e', '통제 비교(8B · 750B 토큰, 128K needles): RoPE 7.40, RoPE/NoPE 교대 8.04, RoPE 층 SWA(W 8192) <b class="g">9.56</b>. 최종 모델(5T 토큰)은 θ를 키운 full-RoPE 대비 RULER 256K 57.1 → 74.8, 짧은 문맥 MMLU(SFT) 57.5 → 59.5'],
      ['l', 'hybrid가 full attention을 앞서는 이유는 아직 거의 밝혀지지 않았고, NIAH 계열은 기본 긴 문맥 능력만 봄. 비율을 더 높이는 방안은 열린 과제']] });
}

/* ---------- PART 3 순환 + attention ---------- */
const NH8 = 'M-M-M-M*-M-M-M-M-M*-M-M-M-M-M*-M-M-M-M-M*-M-M-M-M-M-'.replace(/M/g, 'r').replace(/-/g, 'f').replace(/\*/g, 'n');
const N3S = 'MEMEMEM*EMEMEMEM*EMEMEMEM*EMEMEMEMEM*EMEMEMEMEM*EMEMEMEMEM*EMEMEMEMEM*EMEMEMEM*EMEMEMEME'.replace(/M/g, 'r').replace(/E/g, 'f').replace(/\*/g, 'n');
mapSlide(MAPCFG, 'p3', 3, '순환 + attention 갈래는 R 층을 Mamba로 두고\n**attention을 1/8 이하로** 줄였습니다', '순환 지도');
{
  const fig = sv(1110, 96, 530, 480, stack(150, 50, 90, 370, 'rrrrnrrr'.repeat(4), { lab: 'Jamba', sub: '32층' }) + legend(300, 200, ['r', 'n']));
  drv({ part: 'p3', sub: 'Jamba: 유도', short: 'Jamba 유도', steps: 2,
    title: 'Transformer는 KV가, Mamba는 품질이 막혀\n**8층 중 attention 1층만** 남겼습니다',
    head: 'Transformer의 층 대부분을 Mamba로 바꾸면?',
    rows: [[tex(String.raw`M_\ell = \mathrm{Attn}\qquad (\text{모든 } \ell)`), 0, 110],
      [tex(String.raw`\text{Jamba: } M_\ell = \mathrm{Attn}\ \ (\ell \bmod 8 = 5),\ \ \class{g}{\text{Mamba}}\ \ (\text{그 밖})`), 1, 120],
      [tex(String.raw`\mathrm{FFN}_\ell = \mathrm{MoE}\ (\ell\ \text{짝수}),\ \ L = 32 = 4 \times 8,\ \ \text{위치 인코딩 없음}`), 2, 120]],
    z: 27, top: 96, fig, cues: [],
    nar: [['p', '긴 문맥에서 Transformer는 KV cache 크기가 한계가 되고 토큰마다 전체 문맥을 계산해 처리량이 낮음. Mamba는 같은 크기 Transformer보다 품질이 뒤짐. 앞선 hybrid는 작은 규모였음'],
      ['i', 'attention이 8층 중 1층만 있어도 in-context learning(induction 형태의 복사)이 생기고, 나머지를 Mamba로 두면 KV와 처리량 비용이 줄어듦']],
    foot: foot(paper('Jamba', 2024, '2403.19887') + '. 층 번호는 1부터(config attn_layer_offset 4 · period 8, expert_layer_period 2). 비용 카드의 KV 층 1/8 = 4/32.') });
}
{
  /* 8층 예시 스택(아래가 layer 1). After는 Jamba 구성(attention 1 : Mamba 7, ℓ mod 8 = 5) */
  const fig = (types, kv, l1, l2, lc) => T(24, 30, '8층 묶음 하나 (아래가 layer 1)', { a: 'start', z: 18, b: 600, c: 'mute' })
    + stack(60, 50, 90, 220, types, { tag: (i) => types[i] === 'n' ? 'attention 1층' : i === 0 ? 'Mamba' : '' })
    + T(400, 110, 'KV를 남기는 층', { a: 'start', z: 18, b: 600, c: 'mute' }) + T(400, 160, kv, { a: 'start', z: 40, b: 800, c: lc })
    + T(400, 200, '나머지 층은 고정 크기 상태', { a: 'start', z: 17, b: 600, c: 'mute' })
    + T(24, 312, l1, { a: 'start', z: 21, b: 800, c: lc }) + T(24, 350, l2, { a: 'start', z: 18, b: 600, c: 'mute' });
  principle({ part: 'p3', sub: 'Jamba: 순수 Mamba 비교', short: 'Jamba 비교',
    title: '순수 Mamba에 attention 층을 섞으면\n**IMDB in-context learning이 48.8에서 90.9로** 오릅니다', metric: 'IMDB ICL (높을수록 좋음)',
    B: { h: '순수 Mamba: 모든 층이 고정 상태', fig: fig('rrrrrrrr', '0 / 8', 'KV가 없어 앞 문맥의 쌍을 다시 꺼낼 길이 없음', '답 형식(Positive/Negative)을 따르지 못함', 'amber'), v: 48.8, t: '48.8' },
    A: { h: 'Jamba hybrid: 8층 중 1층 attention', fig: fig('rrrrnrrr', '1 / 8', 'attention 1층이 induction 형태의 복사를 맡음', '나머지 7층은 Mamba라 KV와 처리량 비용이 작음', 'g'), v: 90.9, t: '90.9' },
    keep: '1.3B · 250B 토큰 학습과 IMDB 평가는 같고, Mamba 층 일부만 attention으로 바꿨습니다',
    foot: foot('<span style="word-break:keep-all">' + paper('Jamba', 2024, '2403.19887') + ' Table 6(1.3B · 250B 토큰). 스택은 Jamba 구성(1 : 7, 위치 인코딩 없는 attention)으로 그린 예시. 막대는 같은 표의 IMDB이고 0에서 시작. 같은 표에서 attention만 쓴 모델은 84.1.</span>') });
}
{
  const im = T(0, 20, 'IMDB in-context learning (1.3B)', { a: 'start', z: 20, b: 800 }) + [['Attention', 84.1], ['Mamba', 48.8], ['Jamba hybrid', 90.9]].map((r, i) => hbar(0, 50 + i * 86, 170, 290, r[0], r[1] / 100, r[1].toFixed(1), i === 2 ? NEW : 'var(--soft2)', i === 2)).join('');
  const kv = T(0, 20, '256K 문맥의 KV cache (16비트)', { a: 'start', z: 20, b: 800 }) + [['LLAMA-2 6.7B', 128], ['Mixtral 8x7B', 32], ['Jamba', 4]].map((r, i) => hbar(0, 50 + i * 86, 190, 290, r[0], r[1] / 128, r[1] + ' GB', i === 2 ? NEW : 'var(--soft2)', i === 2)).join('');
  evid({ part: 'p3', sub: 'Jamba: 근거', short: 'Jamba',
    title: '1:3과 1:7의 품질이 같아 1:7을 골랐고\n**256K KV는 Mixtral의 1/8**입니다',
    foot: foot(paper('Jamba', 2024, '2403.19887') + '. 왼쪽 Table 6, 오른쪽 Table 1, 비율 비교 Table 4. 1/8 = 4 GB / 32 GB.'),
    head: 'attention이 1/8이어도 ICL이 되고 KV는 얼마나 주나?', fig: sv(40, 120, 520, 330, im) + sv(600, 120, 540, 330, kv),
    nar: [['e', '통제 비교(1.3B · 250B 토큰): 평균 점수는 Attn 36.4, Mamba 36.1, 1:3과 1:7 모두 37.2라 효율이 높은 1:7을 고름. IMDB ICL은 Mamba 48.8, hybrid <b class="g">90.9</b>이고 pure Mamba는 답 형식을 따르지 못함'],
      ['l', '큰 규모에서 ICL이 어떻게 생기는지는 future work로 남겼고, ablation은 1.3B · 250B 토큰과 7B · 50B 토큰까지임']] });
}
{
  const fig = sv(1110, 96, 530, 480, stack(150, 50, 90, 370, NH8, { lab: 'Nemotron-H', sub: '8B, 52층' }) + legend(290, 170, ['r', 'n', 'f']));
  drv({ part: 'p3', sub: 'Nemotron-H: 유도', short: 'NH 유도', steps: 2,
    title: '추론 시간 확장에서 attention 비용이 막혀\n**attention을 8%만 남겨** 흩었습니다',
    head: 'attention 층을 얼마나 남기고 어디에 두나?',
    rows: [[tex(String.raw`M_\ell = \mathrm{Attn}\qquad (\text{모든 } \ell)`), 0, 110],
      [tex(String.raw`\text{8B: } |\mathcal{G}| = \class{g}{4}\ \text{of}\ 52\ \ (\text{Mamba-2 } 24,\ \mathrm{FFN}\ 24),\ \ \text{11층 간격}`), 1, 120],
      [tex(String.raw`\text{56B: } |\mathcal{G}| = \class{g}{10}\ \text{of}\ 118,\quad A = \class{g}{\text{NoPE}}\ \ (\text{위치 인코딩 없음})`), 2, 120]],
    z: 27, top: 96, fig, cues: [cue('층 세는 법', 'Nemotron은 FFN도 한 층으로 셉니다')],
    nar: [['p', 'inference-time scaling에서는 생성 토큰마다 self-attention의 계산과 KV가 선형으로 늘어 attention 층이 모델 지능의 한계가 됨. Jamba는 hybrid가 경쟁력 있다는 근거로만 인용함'],
      ['i', 'attention을 약 8%만 남겨 고르게 흩으면 같은 정확도에서 추론 비용이 줄어듦. 수와 위치는 ablation 없이 Waleffe et al. 2024를 따름']],
    foot: foot(paper('Nemotron-H', 2025, '2504.03624') + '. 층 위치는 HF config(hybrid_override_pattern). 비용 카드의 4/52는 KV를 갖는 층 비율.') });
}
{
  const R = [['지표', 'Nemotron-T-8B (Transformer)', 'Nemotron-H-8B'], ['MMLU-Pro', '41.4', '44.0'], ['MMLU', '73.2', '72.8'], ['15개 과제', '기준', '7개 앞섬, 4개는 1점 이내']];
  const tp = T(0, 20, '처리량 (입력 65,536 · 출력 1,024, H100)', { a: 'start', z: 20, b: 800 }) + hbar(0, 50, 230, 600, 'Llama-3.1-8B 대비', 1, '3배', NEW, 1) + hbar(0, 110, 230, 600, 'Qwen-2.5-7B 대비', .6, '1.8배', NEW, 1);
  slides.push({ part: 'p3', sub: 'Nemotron-H: 근거', short: 'NH 근거',
    title: '같은 데이터의 Transformer와 견줘\n**15개 과제 중 7개에서 앞섰습니다**', cues: [],
    foot: foot(paper('Nemotron-H', 2025, '2504.03624') + ' §2.5 Table 5, §2.6 Fig. 7. 막대 길이는 배수 비례.'),
    body: table(120, 352, [300, 420, 400], R, 78, 20, (i, j) => j === 2 && i > 0 && i !== 2, .2)
      + cardS({ x: 120, y: 708, w: 1160, h: 232, d: .3, cls: 'gl' }, sv(30, 30, 1100, 180, tp))
      + NC(1325, 352, 475, 588, [['e', '통제 비교(같은 데이터, Nemotron-T-8B는 32층 Transformer · RoPE): 15개 과제 중 7개에서 앞서고 4개에서 1점 이내. 처리량 비교 모델은 vLLM으로 돌려 프레임워크가 다름'],
        ['l', '원문에 한계 절이 없고, attention 수와 위치를 ablation하지 않음']]) });
}
{
  const fig = (h) => sv(40, 74, 1600, h - 84, hstack(330, 6, 1240, 30, NH8, 'Nemotron-H-8B', '52층, attn 4') + hstack(330, 60, 1240, 30, N3S, 'Nemotron 3 Super', '88층, attn 8', 1)
    + legendH(330, 116, ['r', 'n', 'f']));
  solo({ part: 'p3', sub: 'Nemotron 3', short: 'Nemotron 3',
    title: 'Nemotron 3는 attention 배치를 그대로 두고\n**FFN을 LatentMoE로** 바꿨습니다',
    foot: foot(paper('Nemotron 3 Super', 2026, '2604.12374') + ' · Nemotron 3 white paper arXiv:2512.20856 · Nano arXiv:2512.20848 · Ultra arXiv:2606.15007. Super는 120.6B(활성 12.7B), Mamba-2 40 · LatentMoE 40 · attention 8(GQA), MTP 2개.'),
    head: '층 스택(왼쪽이 layer 1)', fig,
    nar: [['p', '<b class="am">원문에 동기 없음</b>: Nemotron-H에서 막힌 지점을 쓰지 않음. FFN을 MoE로 바꾼 이유는 더 적은 활성 파라미터로 더 높은 정확도이고, LatentMoE가 지목한 병목은 표준 MoE의 expert 대역폭과 all-to-all'],
      ['i', 'LatentMoE는 hidden d를 ℓ = 1024로 줄여 아낀 비용을 expert 수(512)와 top-K(22)에 다시 씀. attention은 위치 인코딩 없이(NoPE) 유지하고 NVFP4로 사전학습'],
      ['e', '통제 비교(LatentMoE 대 표준 MoE, 활성 약 8B · 전체 약 73B · 1T 토큰): MMLU-Pro 48.30 → <b class="g">52.87</b>. attention 수와 위치는 통제 비교 없음. 처리량(B200, 입력 8K · 출력 64K, 모델마다 정밀도 다름)은 GPT-OSS-120B의 최대 2.2배'],
      ['l', 'NVFP4에서 expert 층 zero gradient가 파라미터의 7%까지 늘고, Ultra는 사전학습 중 두 번 발산했으며, prefill 비중이 큰 부하에서는 Qwen3.5-397B보다 처리량이 낮음']] });
}

/* ---------- PART 4 linear + softmax ---------- */
mapSlide(MAPCFG, 'p4', 4, 'linear + softmax 갈래는 R 층을 linear로 두고\n**global 층에 게이트 · NoPE · sparse를** 더했습니다', 'linear 지도');
{
  const fig = sv(1110, 96, 530, 480, stack(150, 50, 90, 370, 'rrrrrrra'.repeat(10), { lab: 'MiniMax-01', sub: '80층' }) + legend(290, 200, ['r', 'a']));
  drv({ part: 'p4', sub: 'MiniMax-01: 유도', short: 'MiniMax 유도', steps: 2,
    title: 'Lightning 단독은 retrieval이 약해\n**8층마다 softmax 1층으로** 메웠습니다',
    head: 'Lightning attention 단독의 retrieval 약점을 어떻게 메우나?',
    rows: [[tex(String.raw`M_\ell = \text{Lightning}\qquad (\text{모든 } \ell)`), 0, 110],
      [tex(String.raw`\text{MiniMax-01: } \mathcal{G} = \{8, 16, \dots, 80\},\ \ R = \class{g}{\text{Lightning}},\ \ L = 80`), 1, 120],
      [tex(String.raw`A = \text{GQA},\ \ \text{RoPE는 head 차원의 } \class{g}{1/2}\text{에만},\ \ \text{학습 문맥 1M}`), 2, 120]],
    z: 27, top: 96, fig, cues: [],
    nar: [['p', 'softmax는 연산이 길이의 제곱으로 늘어 하드웨어 성장보다 빠르게 비용이 커짐. Lightning 단독은 retrieval 능력이 제한되어 LLM에 부적합함'],
      ['i', 'Lightning은 언어 모델링 능력이 softmax와 비슷하고 retrieval만 약하므로, 8층마다 softmax 한 층을 두어 retrieval을 메움']],
    foot: foot(paper('MiniMax-01', 2025, '2501.08313') + '. 층 번호는 1부터(원문 "transnormer 7블록마다 softmax 1블록"). 456B(활성 45.9B). 4M 문맥은 vanilla NIAH 외삽.') });
}
{
  const nb = (y, lab, w, wt, l) => T(0, y, lab, { a: 'start', z: 19, b: 800 })
    + T(0, y + 40, 'hybrid-window', { a: 'start', z: 16, b: 600, c: 'mute' }) + '<rect x="170" y="' + (y + 14) + '" width="' + (w * 3.8).toFixed(1) + '" height="34" rx="5" style="fill:var(--soft2)"/>' + T(182 + w * 3.8, y + 40, wt, { a: 'start', z: 19, b: 600 })
    + T(0, y + 84, 'hybrid-lightning', { a: 'start', z: 16, b: 700, c: 'g' }) + '<rect x="170" y="' + (y + 58) + '" width="' + (l * 3.8).toFixed(1) + '" height="34" rx="5" style="fill:var(--g)"/>' + T(182 + l * 3.8, y + 84, l.toFixed(1), { a: 'start', z: 19, b: 800, c: 'g' });
  const a = T(0, 20, 'NIAH: 같은 속도 조건의 SWA hybrid 대비', { a: 'start', z: 20, b: 800 }) + nb(70, '1B', 53.9, '25.7~53.9', 95.7) + nb(200, '3B', 57.9, '40.9~57.9', 98.0);
  const b = T(0, 20, 'NIAH (1B): 섞는 linear 종류만 바꾸면', { a: 'start', z: 20, b: 800 }) + [['cosformer2', 43.6], ['HGRN2', 91.8], ['Lightning', 95.7]].map((r, i) => hbar(0, 60 + i * 86, 150, 300, r[0], r[1] / 100, r[1].toFixed(1), i === 2 ? NEW : 'var(--soft2)', i === 2)).join('');
  evid({ part: 'p4', sub: 'MiniMax-01: 근거', short: 'MiniMax 근거',
    title: '같은 속도의 SWA hybrid는 NIAH 25.7~53.9,\n**Lightning hybrid는 95.7**이었습니다',
    foot: foot(paper('MiniMax-01', 2025, '2501.08313') + '. 왼쪽 Table 4(window 256~1024의 범위, 막대는 최댓값), 오른쪽 Table 3.'),
    head: 'softmax 1/8과 짝지을 층은 무엇이어야 하나?', fig: sv(40, 110, 560, 380, a) + sv(640, 110, 500, 380, b),
    nar: [['e', '통제 비교(같은 속도 조건, SWA window 256~1024): NIAH가 1B에서 hybrid-window 25.7~53.9 대 hybrid-lightning <b class="g">95.7</b>, 3B에서 40.9~57.9 대 98.0. 7:1 비율 비교는 작은 모델에서 했다고만 쓰고 수치를 공개하지 않음'],
      ['l', '모델은 여전히 1/8의 softmax 층을 남겼고, 긴 문맥 평가가 인공 과제에 치우쳤다고 원문이 밝힘']] });
}
/* MiniMax-M2: 통념을 뒤집은 논문이라 단독 통념 장을 둔다. 통념은 일반 통념이 아니라 MiniMax-01 자신의 판단이다 */
{
  const hl700 = (t) => '<div class="abs" style="left:30px;width:700px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
  const blk = (y, lab, c, txt) => inner(30, y, 700, 18, lab, 'b8 ' + c) + inner(30, y + 30, 700, 19, txt, 'b5');
  const left = blk(80, '통념의 출처: MiniMax-01 자신의 판단', 'am', '01 §7은 최신 LLM이 전통 attention 위에 지어야 한다는 통념에 도전한다고 썼고, M2 §2.2.2는 01의 hybrid가 MMLU · BBH · MATH · LongBench에서 full과 같아 보였다고 회고함')
    + hl700(222) + blk(242, '반례: 큰 규모에서 드러난 결손', 'g', '"큰 규모에서 복잡한 multi-hop 추론 결손이 뚜렷이 드러났다."')
    + hl700(384) + blk(404, '수치로 통제 비교한 대상: 연속 사전학습한 hybrid SWA', 'g', 'linear hybrid의 결손은 관찰로만 서술하고 수치가 없음. SWA와 full의 수치는 다음 장');
  const st = stack(40, 60, 70, 340, 'rrrrrrra'.repeat(10), { lab: 'MiniMax-01', sub: '80층' }) + stack(220, 60, 70, 340, 'a'.repeat(62), { lab: 'MiniMax-M2', sub: '62층', labC: 'amber' }) + legend(20, 420, ['r', 'a'], 28);
  slides.push({ part: 'p4', sub: 'MiniMax-M2: 통념과 반례', short: 'M2 통념',
    title: '통념: 벤치마크에서 full과 같으면 hybrid로 충분\n→ M2: **큰 규모에서 multi-hop 결손이** 드러났습니다', cues: [],
    foot: foot(paper('The MiniMax-M2 Series', 2026, '2605.26494') + ' §2.2.2 · ' + paper('MiniMax-01', 2025, '2501.08313') + ' §7. M2는 229.9B(활성 9.8B), GQA(query 48 · KV 8).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '누구의 판단이 무엇으로 뒤집혔나?' }, left + sv(800, 90, 360, 500, st))
      + NC(1325, 352, 475, 588, [['p', '01의 hybrid는 표준 벤치마크에서 full과 같아 보였지만 큰 규모에서 multi-hop 추론 결손이 드러났고, 대리 지표로는 이를 미리 잡지 못함. 원문은 품질 손실을 믿을 만하게 재는 것이 핵심 난제라고 씀'],
        ['i', '생산 환경에서 full attention 품질을 안정적으로 맞추는 효율 attention 변형을 찾지 못함. 품질 손실을 잴 수 없는 한 <b class="am">62층 전 층 full attention</b>을 택함']]) });
}
{
  const R = [['RULER 32K CWE', 99.0, 99.0], ['RULER 128K CWE', 90.0, 72.0], ['RULER 128K MQ', 99.0, 93.0]];
  let s = B(0, 0, 24, 20, 'var(--ink)', 'var(--ink)', 4) + T(34, 17, 'full attention', { a: 'start', z: 18, b: 700 }) + B(220, 0, 24, 20, SUB, SUB, 4) + T(254, 17, 'hybrid SWA', { a: 'start', z: 18, b: 700, c: 'amber' });
  R.forEach((r, i) => { const y = 64 + i * 130;
    s += T(0, y - 10, r[0], { a: 'start', z: 20, b: 800 })
      + '<rect x="0" y="' + y + '" width="' + (r[1] * 5).toFixed(1) + '" height="38" rx="5" style="fill:var(--ink);fill-opacity:.82"/>' + T(r[1] * 5 + 12, y + 27, r[1].toFixed(1), { a: 'start', z: 20, b: 600 })
      + '<rect x="0" y="' + (y + 46) + '" width="' + (r[2] * 5).toFixed(1) + '" height="38" rx="5" style="fill:var(--amber)"/>' + T(r[2] * 5 + 12, y + 73, r[2].toFixed(1), { a: 'start', z: 20, b: 800, c: r[2] < r[1] ? 'amber' : 'ink' }); });
  const infra = inner(660, 90, 480, 18, '별도 이유: SWA 실험과 무관', 'b8 m') + inner(660, 124, 480, 19, 'linear · sparse attention 인프라가 덜 자람. 학습 중에도 memory-bound이고, 저정밀 저장에 민감하며, native prefix caching이 없고, speculative decoding 통합이 불명확함', 'b5');
  evid({ part: 'p4', sub: 'MiniMax-M2: 근거', short: 'M2',
    title: '연속 사전학습한 hybrid SWA는 128K CWE가\n**90.0에서 72.0으로** 떨어졌습니다',
    foot: foot(paper('The MiniMax-M2 Series', 2026, '2605.26494') + ' §2.2.2, Table 2(사전학습) · Table 3(SFT 뒤).'),
    head: '사전학습 단계: 문맥이 길어지면?', fig: sv(40, 110, 580, 420, s) + '<div class="abs" style="left:630px;top:90px;bottom:40px;border-left:1.5px solid var(--line)"></div>' + infra,
    nar: [['e', '통제 비교(M2 attention 층에서 수천억~수조 토큰 연속 사전학습, SWA 구성 미공개): RULER 32K CWE 99.0 대 99.0, 128K CWE 90.0 대 <b class="am">72.0</b>, MMLU 85.5 대 85.6. SFT 뒤 32K 초과 과제에서 SWA가 크게 뒤짐'],
      ['l', '원문은 문맥이 길어지고 GPU 연산 성장이 느려지면 sub-quadratic attention이 다시 중요해진다고 보고, 긴 문맥 데이터 · 평가 · 인프라에 투자하겠다고 씀']] });
}
{
  const fl = [[tex(String.raw`x_t`), 0], ['SDPA', 0], [tex(String.raw`\odot\ \sigma(x_t W_\theta)`), 1], [tex(String.raw`W_O \to o_t`), 0]];
  const flow = fl.map((p, i) => { const y = 20 + i * 100, g = p[1];
    return B(60, y, 300, 56, g ? NEW : 'var(--soft2)', g ? 'var(--gs)' : 'var(--soft)', 8) + ML(210, y + 36, [p[0]], { z: 21, c: g ? 'g' : 'ink' }) + (i < fl.length - 1 ? AR(210, y + 56, 210, y + 100, 'var(--mute)', 2.5) : ''); }).join('')
    + L(60, 48, 30, 48, 'stroke:var(--g);stroke-width:2.5') + L(30, 48, 30, 248, 'stroke:var(--g);stroke-width:2.5') + AR(30, 248, 60, 248, NEW, 2.5) + T(20, 154, 'query', { z: 16, b: 700, c: 'g', a: 'end' });
  drv({ part: 'p4', sub: 'Gated Attention: 유도', short: 'Gated 유도', steps: 2,
    title: 'softmax 출력은 저랭크이고 첫 토큰에 쏠려\n**SDPA 출력에 sigmoid 게이트를** 곱했습니다',
    head: 'softmax attention 출력에 게이트를 곱하면?',
    rows: [[tex(String.raw`o_t = \Big(\textstyle\sum_s \mathrm{softmax}_s\big(\class{dl_1_d}{q_t^\top} \class{dl_d_1}{k_s} / \sqrt{d}\big)\, v_s\Big)\, W_O`), 0, 110],
      [tex(String.raw`o_t = \Big(\underbrace{\textstyle\sum_s \mathrm{softmax}_s(\cdot)\, v_s}_{\text{SDPA 출력}} \;\odot\; \class{g}{\sigma(x_t W_\theta)}\Big)\, W_O`), 1, 160],
      [tex(String.raw`\class{g}{\sigma(x_t W_\theta)} \in (0, 1):\ \ \underbrace{\text{query 의존 · head별}}_{\text{평균 0.116, 대부분 0에 가까움}}`), 2, 150]],
    z: 27, top: 96, fig: sv(1160, 120, 440, 420, flow), nlw: 680, cues: [],
    nar: [['p', tex(String.raw`W_V`) + '와 ' + tex(String.raw`W_O`) + '는 하나의 저랭크 선형 사상으로 합쳐짐(GQA는 더 약함). baseline은 첫 토큰에 층 평균 46.7%의 attention을 주고 massive activation이 1053까지 커짐'],
      ['i', 'SDPA 출력에 sigmoid 게이트를 곱하면 ' + tex(String.raw`W_V`) + '와 ' + tex(String.raw`W_O`) + ' 사이에 비선형성이 생겨 표현력이 오르고, query 의존 희소 게이트가 무관한 문맥을 걸러 sink가 사라짐']],
    foot: foot(paper('Gated Attention for Large Language Models', 2025, '2505.06708') + '. ' + tex(String.raw`x_t`) + ': 정규화한 입력 hidden state, 0.116은 Table 4의 평균 게이트 점수.') });
}
{
  /* 위: 출력 쪽 계산 순서(같은 좌표, Before는 게이트 자리가 비어 있음). 가운데: sink와 M-Act 막대(Table 4, 같은 축척) */
  const flow = (on) => B(24, 46, 200, 52, 'var(--soft2)', 'var(--card)', 8) + T(124, 79, 'SDPA 출력', { z: 19, b: 700 }) + AR(224, 72, 259, 72, 'var(--mute)', 2)
    + (on ? B(260, 46, 220, 52, NEW, 'var(--gs)', 8) + ML(370, 80, [tex(String.raw`\odot\ \sigma(x_t W_\theta)`)], { z: 19, c: 'g' }) : kc(260, 46, 220, 52, 'x') + T(370, 79, '게이트 없음', { z: 17, b: 600, c: 'mute' }))
    + AR(480, 72, 519, 72, 'var(--mute)', 2) + B(520, 46, 120, 52, 'var(--soft2)', 'var(--card)', 8) + ML(580, 80, [tex(String.raw`W_O`)], { z: 19 }) + AR(640, 72, 679, 72, 'var(--mute)', 2) + ML(706, 80, [tex(String.raw`o_t`)], { z: 19 });
  const mb = (y, lab, v, mx, t, c) => T(24, y, lab, { a: 'start', z: 17, b: 600, c: 'mute' }) + '<rect x="24" y="' + (y + 12) + '" width="' + Math.max(4, v / mx * 520).toFixed(1) + '" height="26" rx="4" style="fill:' + c + '"/>'
    + T(36 + Math.max(4, v / mx * 520), y + 32, t, { a: 'start', z: 20, b: 800 });
  const fig = (on, l1, l2, lc) => flow(on) + mb(146, '첫 토큰이 받는 attention (층 평균)', on ? 4.8 : 46.7, 50, on ? '4.8%' : '46.7%', on ? NEW : SUB)
    + mb(218, '최대 hidden 활성값 (M-Act)', on ? 94 : 1053, 1100, on ? '94' : '1053', on ? NEW : SUB)
    + ML(24, 316, l1, { a: 'start', z: 21, b: 800, c: lc }) + ML(24, 354, l2, { a: 'start', z: 18, b: 600, c: 'mute' });
  principle({ part: 'p4', sub: 'Gated Attention: 게이트 비교', short: 'Gated 비교',
    title: 'SDPA 출력에 sigmoid 게이트를 곱하면\n**평균 PPL이 6.026에서 5.761로** 내려갑니다', metric: '평균 PPL (낮을수록 좋음)',
    B: { h: 'baseline: SDPA 출력이 바로 ' + tex(String.raw`W_O`) + '로', fig: fig(0, ['첫 토큰이 attention을 끌어모으는 sink'], [tex(String.raw`W_V`), '와 ', tex(String.raw`W_O`), '가 저랭크 선형 사상 하나로 합쳐짐'], 'amber'), v: 6.026, t: '6.026' },
    A: { h: 'Gated Attention: SDPA 출력에 ' + tex(String.raw`\sigma(x_t W_\theta)`), fig: fig(1, ['query 의존 희소 게이트가 무관한 문맥을 거름'], [tex(String.raw`W_V`), '와 ', tex(String.raw`W_O`), ' 사이에 비선형성, 평균 게이트 0.116'], 'g'), v: 5.761, t: '5.761' },
    keep: '15A2B MoE · 400B 토큰 · 문맥 4096에서 SDPA 출력 게이트만 더했고, 나머지 구조와 학습 설정은 같습니다',
    foot: foot('<span style="word-break:keep-all">' + paper('Gated Attention for Large Language Models', 2025, '2505.06708') + '. 아래 PPL 막대는 Table 1(15A2B MoE, 400B 토큰)이고 0에서 시작. 그림의 sink · M-Act 막대와 평균 게이트 0.116은 Table 4. 같은 Table 1에서 value 뒤 게이트 5.820, expert 4개를 더한 대조군(+400M) 5.964.</span>') });
}
{
  const sink = pair(20, '첫 토큰이 받는 attention (층 평균)', 46.7, 4.8, '46.7%', '4.8%', 50, 330, 'baseline', '게이트') + pair(200, '최대 hidden 활성값 (M-Act)', 1053, 94, '1053', '94', 1100, 330, 'baseline', '게이트');
  const P = [['baseline', 6.026], ['SDPA 출력 게이트', 5.761], ['value 뒤 게이트', 5.820], ['expert 4개 추가 (+400M)', 5.964]];
  const ppl = T(0, 20, '평균 PPL (낮을수록 좋음, 축은 5.6에서 자름)', { a: 'start', z: 19, b: 800 }) + P.map((p, i) => hbar(0, 50 + i * 76, 250, 260, p[0], (p[1] - 5.6) / .45, p[1].toFixed(3), i === 1 ? NEW : 'var(--soft2)', i === 1)).join('');
  evid({ part: 'p4', sub: 'Gated Attention: 근거', short: 'Gated',
    title: '게이트 위치 다섯 곳 중 SDPA 출력이\n**PPL 6.026을 5.761로** 가장 낮췄습니다',
    foot: foot(paper('Gated Attention for Large Language Models', 2025, '2505.06708') + '. 왼쪽 Table 4, 오른쪽 Table 1(15A2B MoE, 400B 토큰), RULER는 Table 5.'),
    head: 'sink와 PPL은 게이트로 얼마나 바뀌나?', fig: sv(40, 110, 520, 400, sink) + sv(600, 110, 540, 400, ppl),
    nar: [['e', '통제 비교(15A2B MoE, 400B 토큰, 문맥 4096): PPL baseline 6.026, SDPA 출력 게이트 <b class="g">5.761</b>, 파라미터를 400M 늘린 대조군 5.964. MMLU 58.79 → 60.82. RULER 128K 31.65 → 58.82는 3.5T 토큰 모델을 32K로 연속 학습한 뒤 YaRN으로 늘린 조건이고, 32K 안에서는 79.50 → 79.77'],
      ['l', '비선형성이 attention 동역학에 주는 영향은 덜 밝혀졌고, sink가 길이 일반화에 주는 영향의 이론 설명이 없음. 원문은 hybrid를 다루지 않음']] });
}
{
  const fig = sv(1110, 96, 530, 480, stack(150, 50, 90, 370, 'rrrs'.repeat(12), { lab: 'Qwen3-Next', sub: '48층' }) + legend(290, 200, ['r', 's']));
  drv({ part: 'p4', sub: 'Qwen3-Next: 유도', short: 'QN 유도', steps: 2,
    title: '문맥과 파라미터를 함께 키우며 효율을 지키려\n**GDN 3층마다 gated attention을** 뒀습니다',
    head: 'GDN 3층마다 gated attention 1층을 두면?',
    rows: [[tex(String.raw`M_\ell = \mathrm{Attn}\qquad (\text{모든 } \ell)`), 0, 110],
      [tex(String.raw`R = \class{g}{\text{GDN}},\ \ r = \class{g}{3},\ \ A = \class{g}{\text{Gated Attn}}\ \ (\text{RoPE는 차원의 } 1/4)`), 1, 120],
      [tex(String.raw`L = 48 = 12 \times (3\ \text{GDN} + 1\ \text{Gated Attn}),\ \ \text{80B-A3B}`), 2, 120]],
    z: 27, top: 96, fig, cues: [],
    nar: [['p', '문맥 길이와 전체 파라미터가 함께 커져도 학습 · 추론 효율을 지켜야 함. linear attention은 빠르지만 recall이 약하고 표준 attention은 비싸고 추론이 느림. 앞 hybrid를 문제로 지목하지 않음'],
      ['i', 'GDN은 SWA · Mamba-2보다 in-context learning이 강하고, GDN과 표준 attention을 3:1로 섞으면 단일 구조보다 낫다고 주장함(통제 조건 미공개)']],
    foot: foot(ref('Qwen3-Next 블로그', 'https://qwen.ai/blog?id=4074cca80393150c248e508aa62983f9cb7d27cd') + ' · HF model card Qwen3-Next-80B-A3B(arXiv 보고서 없음). 비용 카드의 KV 층 1/4 = 12/48.') });
}
{
  const s = T(0, 20, '학습 GPU hours', { a: 'start', z: 20, b: 800 }) + hbar(0, 50, 260, 700, 'Qwen3-32B', 1, '100%', 'var(--soft2)') + hbar(0, 110, 260, 700, 'Qwen3-Next-80B-A3B', .093, '9.3%', NEW, 1)
    + L(0, 200, 1080, 200) + T(0, 246, '추론 처리량 (Qwen3-32B 대비)', { a: 'start', z: 20, b: 800 }) + T(0, 296, '문맥 32K 초과', { a: 'start', z: 19, b: 600 }) + T(260, 300, 'prefill · decode 모두 10배 이상', { a: 'start', z: 30, b: 800, c: 'g' })
    + T(0, 350, '하드웨어 · 배치 조건은 공개하지 않음', { a: 'start', z: 18, b: 600, c: 'mute' });
  evid({ part: 'p4', sub: 'Qwen3-Next: 근거', short: 'QN 근거',
    title: '통제 비교 없이 학습 GPU 시간은\n**Qwen3-32B의 9.3%**라고 보고했습니다',
    foot: foot(ref('Qwen3-Next 블로그', 'https://qwen.ai/blog?id=4074cca80393150c248e508aa62983f9cb7d27cd') + '(Training cost · Inference 절), HF model card Qwen3-Next-80B-A3B. 15T 토큰.'),
    head: '블로그가 보고한 headline', fig: sv(40, 110, 1100, 380, s),
    nar: [['e', '<b class="am">통제 비교 없음</b>. "GDN이 SWA · Mamba-2보다 낫다", "3:1이 단일 구조보다 낫다"는 체계적 실험이라고만 쓰고 크기 · 토큰 · 수치가 없음. headline은 학습 GPU hours 9.3%와 32K 초과 처리량 10배 이상'],
      ['l', '블로그에 한계 문장이 없음. HF card는 정적 YaRN이 짧은 텍스트 성능에 영향을 줄 수 있다고만 씀']] });
}
{
  const R = [['모델', '구성', 'global 층', '토큰당 KV', '262K KV'],
    ['Qwen3-Next-80B-A3B', '12 × (3 GDN + 1)', 'gated 12, KV head 2', '24,576 B', '6.0 GiB'],
    ['Qwen3.5-397B-A17B', '15 × (3 GDN + 1)', 'gated 15, KV head 2', '30,720 B', '7.5 GiB'],
    ['Qwen3.8-2.4T-A95B', '23 × (3 GDN + 1)', 'gated 23, KV head 4', '94,208 B', '23.0 GiB']];
  const bar = (r, i) => i ? r.slice(0, 4).concat('<span style="display:inline-block;vertical-align:-5px;width:' + (parseFloat(r[4]) / 23 * 230).toFixed(0) + 'px;height:24px;border-radius:4px;background:' + NEW + '"></span>&nbsp;&nbsp;' + r[4]) : r;
  const n = N4([['p', '<b class="am">원문에 동기 없음</b>: 두 model card 모두 앞 세대에서 무엇이 막혀 바꿨는지 쓰지 않음. Qwen3.8 card는 Qwen3.5 구조를 기반으로 한다는 말뿐'],
    ['i', '<b class="am">원문에 동기 없음</b>: card의 "GDN과 sparse MoE가 높은 처리량을 낸다"는 홍보 문장임'],
    ['e', '<b class="am">통제 비교 없음</b>. 학습 토큰도 공개하지 않음. 층 수(60 → 92) · KV head(2 → 4)에 더해 hidden · Q head · GDN V head · expert 차원이 2배가 되고 vision encoder가 빠짐'],
    ['l', 'Flash-Next 논문이 Qwen3.5 구조의 학습 불안정(최적 LR 4배에서 10k step당 spike 183회)을 지적함. 블로그는 Qwen3.5 계열 global 층의 KV 메모리 접근 비용이 크게 는다고 씀']]);
  slides.push({ part: 'p4', sub: 'Qwen3.5 → 3.8', short: 'Qwen3.5',
    title: 'Qwen3.5 · 3.8은 이유를 밝히지 않고\n**같은 3:1 구성을 2.4T까지** 키웠습니다', cues: [],
    foot: foot('HF model card Qwen3.5-397B-A17B · Qwen3.8-2.4T-A95B(arXiv 보고서 없음). 이 deck 계산(head_dim 256, BF16): 토큰당 KV ' + tex(String.raw`= 2 \cdot n_{\text{kv}} \cdot 256 \cdot 2\ \text{B} \times |\mathcal{G}|`) + ', 262K KV ' + tex(String.raw`= 262{,}144 \times`) + ' 토큰당 KV.'),
    body: table(120, 352, [380, 290, 340, 240, 390], R.map(bar), Math.floor((n.top - 372 - 24) / 4), 20, (i, j) => j === 4 && i > 0, .2) + n.html });
}
{
  const fig = sv(1110, 96, 530, 480, stack(150, 50, 90, 370, 'rrrq'.repeat(12), { lab: '3.8-Flash-Next', sub: '48층', labC: 'blue' }) + legend(290, 200, ['r', 'q']));
  drv({ part: 'p4', sub: 'Qwen3.8-Flash-Next: 유도', short: 'QF 유도', steps: 2,
    title: 'global 층 KV 읽기와 indexer 비용이 막혀\n**global 층을 QSA로** 바꿨습니다',
    head: 'GDN hybrid의 global 층까지 sparse로 바꾸면?',
    rows: [[tex(String.raw`\text{Qwen3.5: } A = \text{Gated Attn (full)},\ \ r = 3`), 0, 110],
      [tex(String.raw`A = \class{g}{\text{QSA}}:\ \text{4토큰 micro-block 중 } 512\ \text{block}\ (2{,}048\ \text{토큰})\text{만 읽음}`), 1, 120],
      [tex(String.raw`\text{indexer: } O(n^2) \to \class{g}{O(n^2 / r)},\ \ L = 48 = 12 \times 4,\ \ \text{연속 사전학습 중 교체}`), 2, 120]],
    z: 27, top: 96, fig, cues: [cue('앞 deck', 'QSA의 indexer와 micro-block 선택은 Sparse Attention deck에 있습니다')],
    nar: [['p', 'full attention은 연산이 제곱, KV가 선형으로 늘고, SWA는 window 밖 정보를 깊이를 거쳐 간접으로만 전하며, DSA는 O(n²) indexer 비용이 남음. 블로그는 Qwen3.5 계열 global 층의 KV 메모리 접근 비용이 크게 는다고 씀'],
      ['i', '4토큰 micro-block 단위로 압축한 indexer가 점수를 매기면 attention과 indexer 비용이 함께 줄고, 층마다 독립이라 GDN hybrid에 맞음']],
    foot: foot(paper('On the Design of Qwen3.8-Next Architecture', 2026, '2608.30320') + '. 층 수 · KV head는 HF model card Qwen3.8-Flash-Next, 125B-A6B. ' + tex(String.raw`r`) + ': indexer 압축률.') });
}
{
  const a = T(0, 20, 'global 층만 full 대 QSA (Flash-Next)', { a: 'start', z: 20, b: 800 }) + pair(60, 'RULER 512K~1M', 90.08, 93.00, '90.08', '93.00', 100, 300, 'full', 'QSA') + pair(220, 'MRCR 1M', 20.71, 26.44, '20.71', '26.44', 100, 300, 'full', 'QSA');
  const b = T(0, 20, '평균 점수: 무엇을 3:1로 섞나 (25B-A3B)', { a: 'start', z: 20, b: 800 }) + [['전 층 full', 49.87], ['SWA 3:1', 51.15], ['GDN 3:1', 53.81]].map((r, i) => hbar(0, 60 + i * 86, 150, 260, r[0], (r[1] - 45) / 10, r[1].toFixed(2), i === 2 ? NEW : 'var(--soft2)', i === 2)).join('')
    + T(0, 340, '축은 45에서 자름', { a: 'start', z: 16, b: 500, c: 'mute' });
  evid({ part: 'p4', sub: 'Qwen3.8-Flash-Next: 근거', short: 'QF',
    title: '같은 모델에서 global 층만 QSA로 바꿔도\n**1M MRCR이 20.71에서 26.44로** 올랐습니다',
    foot: foot(paper('On the Design of Qwen3.8-Next Architecture', 2026, '2608.30320') + '. 왼쪽 Table 2 · 3, 오른쪽 Table 1(4K 400B + 32K 80B 토큰).'),
    head: 'global 층을 sparse로 바꾸면 긴 문맥 품질은?', fig: sv(40, 110, 560, 400, a) + sv(640, 110, 500, 400, b),
    nar: [['e', '통제 비교(같은 Flash-Next, global 층만 full 대 QSA): 짧은 문맥 평균 75.9 → 76.8, RULER 512K~1M 90.08 → 93.00. full 쪽이 같은 CPT 토큰을 받았는지는 원문에 없음. 1M에서 attention 모듈 prefill 7.6배 · decode 4.9배 빠름(커널 측정)'],
      ['l', 'QSA 구조 ablation은 35B-A3B에서만 했고, NoPE는 post-training 뒤 끝없이 생성하는 비율이 높았으며, 상위 설정 차이는 평가 잡음 안일 수 있음. 다음 병목은 평가 처리량']] });
}
{
  const fig = sv(1110, 96, 530, 480, stack(150, 50, 90, 370, at(27, [4, 8, 12, 16, 20, 24, 27], 'n'), { lab: 'Kimi Linear', sub: '48B-A3B, 27층' }) + legend(290, 200, ['r', 'n']));
  drv({ part: 'p4', sub: 'Kimi Linear: 유도', short: 'Kimi 유도', steps: 2,
    title: 'linear 층은 표현력이 부족해 뒤져 왔고\n**KDA 3층마다 NoPE MLA를** 뒀습니다',
    head: 'KDA 3층마다 MLA 1층을 두고 MLA의 RoPE를 빼면?',
    rows: [[tex(String.raw`M_\ell = \text{MLA (RoPE)}\qquad (\text{모든 } \ell)`), 0, 110],
      [tex(String.raw`\text{Kimi Linear: } R = \class{g}{\text{KDA}},\ \ A = \class{g}{\text{MLA, NoPE}},\ \ r = 3`), 1, 120],
      [tex(String.raw`\text{config: } \mathcal{G} = \{4, 8, \dots, 24, \class{g}{27}\},\ \ L = 27\ \ (\text{KDA } 20 : \text{MLA } 7)`), 2, 120]],
    z: 27, top: 96, fig, cues: [],
    nar: [['p', 'linear attention은 표현력이 부족해 짧은 문맥에서도 softmax보다 언어 모델링이 뒤져 왔고, 앞선 hybrid는 작은 규모였거나 평가가 충분하지 않았음. 특정 hybrid를 지목하지 않음'],
      ['i', 'KDA의 누적 전이는 RoPE 회전의 누적곱과 같은 꼴이라 KDA가 학습되는 위치 인코딩을 맡음. 그래서 MLA는 NoPE로 두고 RoPE base 조정 없이 문맥을 늘림']],
    foot: foot(paper('Kimi Linear', 2025, '2510.26692') + '. 위치는 HF config(full_attn_layers). 마지막 층 global은 원문 문장 없이 config에만 있음. 비용 카드 75%는 48B-A3B의 1M 값.') });
}
{
  const PR = [['0 : 1', 5.77], ['1 : 1', 5.66], ['3 : 1', 5.65], ['7 : 1', 5.70], ['15 : 1', 5.82]];
  const pr = PR.map((p, i) => { const h = (p[1] - 5.6) * 1400, x = 20 + i * 140, on = i === 2;
    return '<rect x="' + x + '" y="' + (320 - h).toFixed(1) + '" width="90" height="' + h.toFixed(1) + '" rx="5" style="fill:' + (on ? 'var(--g)' : 'var(--soft2)') + '"/>' + T(x + 45, 308 - h, p[1].toFixed(2), { z: 20, b: on ? 800 : 600, c: on ? 'g' : 'ink' }) + T(x + 45, 352, p[0], { z: 20, b: 700, c: on ? 'g' : 'ink' }); }).join('')
    + L(10, 321, 720, 321, 'stroke:var(--line);stroke-width:1.5') + T(20, 400, 'KDA : MLA 비율별 valid PPL (축은 5.6에서 자름)', { a: 'start', z: 17, b: 500, c: 'mute' });
  const rp = [['RoPE', 78.8], ['NoPE', 84.3]].map((p, i) => { const h = (p[1] - 60) * 16, x = 60 + i * 200, on = i === 1;
    return '<rect x="' + x + '" y="' + (400 - h).toFixed(1) + '" width="130" height="' + h.toFixed(1) + '" rx="5" style="fill:' + (on ? 'var(--g)' : 'var(--soft2)') + '"/>' + T(x + 65, 388 - h, p[1].toFixed(1), { z: 22, b: on ? 800 : 600, c: on ? 'g' : 'ink' }) + T(x + 65, 434, p[0], { z: 20, b: 700, c: on ? 'g' : 'ink' }); }).join('')
    + L(20, 401, 440, 401, 'stroke:var(--line);stroke-width:1.5') + T(20, 474, 'MLA 위치 인코딩별 RULER 128K (축은 60에서 자름)', { a: 'start', z: 17, b: 500, c: 'mute' });
  evid({ part: 'p4', sub: 'Kimi Linear: 통념과 반례', short: 'Kimi',
    title: '통념: linear는 짧은 문맥에서도 softmax에 진다\n→ Kimi Linear: **3:1 hybrid가 MLA를** 앞섭니다',
    cues: [cue('앞 deck', '같은 표로 세운 통념 장이 Linear Attention / SSM deck에 있습니다')],
    foot: foot(paper('Kimi Linear', 2025, '2510.26692') + '. 왼쪽 Table 1(valid 셋은 학습과 분포가 다름), 오른쪽 Table 5, MMLU-Pro는 Table 2.'),
    head: '비율과 MLA 위치 인코딩을 바꾸면?', fig: svk(30, 110, 740, 480, .8, pr) + svk(640, 90, 480, 490, .95, rp),
    nar: [['e', '통제 비교: 비율(16층, 활성 653M, 38.8B 토큰, 같은 FLOPs) valid PPL 3:1 <b class="g">5.65</b>, 0:1 5.77, 15:1 5.82. 48B-A3B · 1.4T 토큰 · 같은 recipe에서 MMLU-Pro 51.0 대 MLA 47.2, RULER 128K NoPE 84.3 대 RoPE 78.8 · MLA 81.3'],
      ['l', '원문에 한계 절이 없고 linear와 sparse를 섞는 hybrid를 다음 과제로 듦. K3는 하한 없는 감쇠가 유한 정밀도에서 overflow하고 diagonal tile이 chunk 안 병목이라고 지목함']] });
}
{
  const fig = (h) => sv(40, 74, 1600, h - 84, hstack(330, 6, 1240, 30, at(27, [4, 8, 12, 16, 20, 24, 27], 'n'), 'Kimi Linear', '27층') + hstack(330, 60, 1240, 30, 'rrrm'.repeat(23) + 'm', 'Kimi K3', '93층', 1)
    + legendH(330, 116, ['r', 'n', 'm']));
  solo({ part: 'p4', sub: 'Kimi K3', short: 'K3',
    title: 'K3는 Kimi Linear의 3:1을 다시 재지 않고\n**감쇠 하한과 마지막 global 층을** 더했습니다',
    foot: foot(paper('Kimi K3: Open Frontier Intelligence', 2026, '2607.24653') + '. 2.78T(활성 104.2B), 1M 문맥, 전 MLA 층 NoPE.'),
    head: '층 스택(왼쪽이 layer 1)', fig,
    nar: [['p', 'K2(전 층 MLA)의 문제는 쓰지 않고 1M 문맥 agentic 작업과 규모 확장을 동기로 듦. Kimi Linear에서 지목한 문제는 커널 쪽으로, 하한 없는 감쇠의 BF16 overflow와 diagonal tile 병목'],
      ['i', 'KDA가 긴 시퀀스 섞기를, 주기적인 Gated MLA가 전역 상호작용을 맡고, 마지막 층이 항상 global attention이 되도록 끝에 MLA 1층을 더함. KDA 감쇠 하한 ' + tex(String.raw`g_{\min} = -5`)],
      ['e', '<b class="am">통제 비교 없음</b>: K2 대비 attention만 바꾼 ablation이 없고 3:1도 Kimi Linear 설계를 따름. headline은 K2 대비 scaling efficiency 약 2.5배(KDA · AttnRes · Stable LatentMoE · 데이터 · recipe의 합산)'],
      ['l', 'KDA 상태의 직렬 의존이 GPU의 넓은 병렬과 맞지 않고, speculative decoding에서 상태를 쉽게 되돌릴 수 없음. 그래서 KDA 상태를 MLA KV와 같은 paged pool에 넣음']] });
}

/* ---------- PART 5 비율·위치 연구 ---------- */
mapSlide(MAPCFG, 'p5', 5, '비율 · 위치 연구는 모델을 새로 내지 않고\n**층 배치를 바꿔 가며** 비교했습니다', '비율 · 위치 지도');
{
  const st = [['24 : 1', at(25, [25])], ['12 : 1', at(26, [13, 26])], ['6 : 1', at(28, [7, 14, 21, 28])], ['3 : 1', 'rrra'.repeat(7)]].map((p, i) => stack(40 + i * 200, 60, 70, 300, p[1], { lab: p[0], labC: i === 3 ? 'g' : 'ink' })).join('') + legendH(40, 380, ['r', 'a']);
  const txt = inner(30, 500, 1100, 20, '선형 층 6종 × 비율(24 : 1 · 12 : 1 · 6 : 1 · 3 : 1 · pure) × 340M(20B 토큰) · 1.3B(100B 토큰), 모두 72개 모델', 'b5 m');
  evid({ part: 'p5', sub: '비율: Systematic Analysis', short: 'SA 첫',
    title: '기존 hybrid는 linear 층을 임의로 골라\n**비율만 단문 loss로** 정했습니다',
    foot: foot(paper('A Systematic Analysis of Hybrid Linear Attention', 2025, '2507.06457') + '. fineweb-edu, 평가 문맥 4096. 스택은 비율 예시.'),
    head: '선형 층 종류와 비율을 함께 바꿔 보면?', fig: sv(150, 80, 900, 460, st) + txt,
    nar: [['p', '기존 hybrid(Jamba · Hymba · MiniMax-01 · StripedHyena)는 비율만 ablation했고 linear 층 종류는 비교적 임의로 골랐음. 단독 성능이 좋은 linear 층이 hybrid에서도 좋다고 암묵적으로 가정했고, 비율도 단문 loss로 골라 recall을 놓침'],
      ['i', 'hybrid 품질은 linear 층의 단독 성능으로 예측되지 않고, 비율이 주로 바꾸는 것은 언어 모델링 정확도가 아니라 recall임']] });
}
{
  const RC = [['순수 linear', .256], ['24 : 1', .338], ['12 : 1', .340], ['6 : 1', .390], ['3 : 1', .397]];
  const yv = (v) => 360 - (v - .2) * 1400;
  const rc = RC.map((r, i) => { const x = 30 + i * 150, on = i > 2, h = 360 - yv(r[1]);
    return '<rect x="' + x + '" y="' + yv(r[1]).toFixed(1) + '" width="100" height="' + h.toFixed(1) + '" rx="5" style="fill:' + (on ? 'var(--g)' : 'var(--soft2)') + '"/>' + T(x + 50, yv(r[1]) - 12, r[1].toFixed(3), { z: 20, b: on ? 800 : 600, c: on ? 'g' : 'ink' }) + T(x + 50, 392, r[0], { z: 19, b: 700 }); }).join('')
    + L(20, yv(.42), 790, yv(.42), 'stroke:var(--ink);stroke-width:2;stroke-dasharray:8 6') + T(30, yv(.42) - 10, 'full attention ≈ 0.42', { a: 'start', z: 17, b: 700 })
    + L(20, 361, 790, 361, 'stroke:var(--line);stroke-width:1.5') + T(30, 440, 'linear : full 비율 (축은 0.2에서 자름)', { a: 'start', z: 16, b: 500, c: 'mute' });
  evid({ part: 'p5', sub: '비율: 근거', short: '비율',
    title: 'recall은 full 층 비중이 늘수록 오르고\n**3:1에서 0.397로** full의 0.42에 다가섭니다',
    foot: foot(paper('A Systematic Analysis of Hybrid Linear Attention', 2025, '2507.06457') + ' Table 7(DeltaNet · GatedDeltaNet · GLA · HGRN2 평균 RULER recall, 모델 규모는 표에 없음). full 0.42는 본문 근삿값. LM 정확도는 Table 6(6종 · 두 규모 평균).'),
    head: 'linear : full 비율에 따른 recall', fig: sv(180, 90, 820, 470, rc),
    nar: [['e', '통제 비교(비율만 바꿈): recall은 pure 0.256, 24:1 0.338, 6:1 0.390, 3:1 <b class="g">0.397</b>. LM 정확도는 3:1~24:1에서 0.476~0.480으로 거의 같음. GLA는 어느 비율에서도 Transformer recall에 닿지 않고, 340M 단독 1위(GatedDeltaNet)와 hybrid 1위(HGRN2 6:1)가 다름'],
      ['l', '1.3B 이하, 문맥 4096, block 단위 혼합만 다뤘고 10B 이상 · 128K · instruction tuning은 열린 문제. recall을 좌우한다는 세 성질은 관찰이고 ablation이 없음']] });
}
{
  const P = [[1, 2.771], [2, 2.754], [3, 2.748], [4, 2.742], [7, 2.741], [9, 2.740], [11, 2.741], [12, 2.746]];
  const xp = (p) => 60 + (p - 1) * 66;
  const fig = (h) => { const ah = h - 160, yp = (v) => 24 + (2.775 - v) * ah / .037, ax = ah + 44; let s = L(50, yp(2.758), 900, yp(2.758), 'stroke:var(--amber);stroke-width:2;stroke-dasharray:8 6') + T(1120, yp(2.758) - 8, '순수 Mamba 2.758', { a: 'end', z: 17, b: 700, c: 'amber' })
      + L(50, yp(2.750), 900, yp(2.750), 'stroke:var(--ink);stroke-width:2;stroke-dasharray:3 5') + T(1120, yp(2.750) + 22, '순수 Transformer 2.750', { a: 'end', z: 17, b: 700 });
    s += '<polyline points="' + P.map((p) => xp(p[0]) + ',' + yp(p[1]).toFixed(1)).join(' ') + '" style="fill:none;stroke:var(--mute);stroke-width:2"/>';
    s += P.map((p) => { const bad = p[0] <= 2, on = p[0] >= 4; return '<circle cx="' + xp(p[0]) + '" cy="' + yp(p[1]).toFixed(1) + '" r="9" style="fill:' + (bad ? 'var(--amber)' : on ? 'var(--g)' : 'var(--ink)') + '"/>'
      + (bad ? T(xp(p[0]) + 16, yp(p[1]) + 6, p[1].toFixed(3), { a: 'start', z: 18, b: 800, c: 'amber' }) : ''); }).join('')
      + T(xp(13) + 20, yp(2.740) + 6, '{4}~{12}: 2.740~2.746', { a: 'start', z: 18, b: 800, c: 'g' });
    s += [1, 4, 7, 10, 13].map((p) => T(xp(p), ax + 22, String(p), { z: 17, b: 600, c: 'mute' })).join('') + L(50, ax, 900, ax);
    return sv(60, 74, 1500, ax + 26, s); };
  solo({ part: 'p5', sub: '위치: Meta Hybrid', short: '위치',
    title: 'attention을 맨 앞 1~2층에 두면 나빠지고\n**4층 이후는 NLL 차이가 0.006 이내**입니다',
    foot: foot(paper('Hybrid Architectures for Language Models: Systematic Analysis and Design Insights', 2025, '2510.04800') + ' Table 17(App. N.2). 0.006 = 2.746 − 2.740.'),
    head: 'attention 1층의 위치(가로, 1이 입력 쪽)별 DCLM NLL(세로, 위가 좋음) · 1B, 1 : 12', fig,
    nar: [['p', '비율은 몇 가지만 봤고, Jamba · SambaY · Nemotron Nano 2는 attention을 중간에 두지만 배치 연구는 특정 설정에 한정되어 포괄적 연구가 없었음'],
      ['i', '성질이 다른 두 primitive를 섞으면 품질이 오르고, 맨 앞 attention은 균일하게 퍼져 Mamba의 local 편향과 충돌한다는 가설'],
      ['e', '통제 비교(1B, 13층, 1:12, DCLM 60B 토큰): {1} 2.771, {2} 2.754만 순수 모델보다 나쁨. 원문은 앞쪽 배치가 비율과 무관하게 나쁘다고 쓰지만, 1:1 Front는 2.733으로 순수 Transformer 2.750보다 나음'],
      ['l', '3B · 60B 토큰까지이고 기본 Transformer와 Mamba만 씀(GDN · KDA · gated attention 미포함). Layer Ordering은 이 연구가 설계 공간의 좁은 조각만 봤다고 인용함']] });
}
{
  const R = [['TS 포함 11개', 1.0], ['TTTT', .871], ['STTT', .706], ['SSTT', .516], ['SSST', .345], ['SSSS', .125]];
  const fig = (h) => sv(60, 70, 1560, h - 80, T(0, 20, '4층 hybrid의 segmented retrieval 정확도 (T: Transformer, S: Mamba, 왼쪽이 입력 쪽)', { a: 'start', z: 19, b: 800 })
    + R.map((r, i) => { const x = i * 250, bh = r[1] * (h - 210); return '<rect x="' + (x + 40) + '" y="' + (h - 140 - bh).toFixed(1) + '" width="150" height="' + bh.toFixed(1) + '" rx="5" style="fill:' + (i ? 'var(--soft2)' : 'var(--g)') + '"/>'
      + T(x + 115, h - 150 - bh, r[1].toFixed(3), { z: 19, b: i ? 600 : 800, c: i ? 'ink' : 'g' }) + T(x + 115, h - 112, r[0], { z: 19, b: 700, c: i ? 'ink' : 'g' }); }).join('') + L(20, h - 139, 1540, h - 139));
  solo({ part: 'p5', sub: '위치: Layer Ordering', short: '순서',
    title: '최적 층 순서는 과제 구조가 정하고\n**TS를 포함한 4층만 1.0**에 닿았습니다',
    foot: foot(paper('The Effect of Layer Ordering in Hybrid Architectures', 2026, '2610.18104') + ' Table 1(TS 포함 구성은 seed 중 최저, 아닌 구성은 최고), §3.1 Fig. 2, §1.'),
    head: 'TS(attention 다음 Mamba)를 포함하나?', fig,
    nar: [['p', '층 종류와 순서의 조합이 많아 다 실험할 수 없는데 이론이 없었음. 프런티어 모델은 attention 위치를 고정하고 비율만 조정했고, 배치 통제 실험은 Meta 하나뿐이었음'],
      ['i', '가장 좋은 hybrid 구성은 과제마다 다르고, 과제의 구조가 최적 순서를 정함'],
      ['e', '이론: 어떤 구성이든 그 구성만 같은 자원으로 푸는 과제가 존재함(구성한 과제). 실험(2층, 같은 메모리, 길이 약 150): TS만 한 설정에서 1.0, 다른 순서는 0.5 미만. 8층 1위는 TTSSSSSS로 Meta와 달리 attention이 앞'],
      ['l', '이론은 구성한 과제와 표현력이 큰 추상화에 기대고, 최적 구성이 실제 층 종류로 구현된다는 보장이 없으며, 자연어 설정은 남은 과제']] });
}

/* ---------- PART 6 정리 ---------- */
{
  const R = [['묶음', '고정 상태 · local 층', '비율', 'global 위치', 'global 종류'],
    ['Gemma 2 → 3', 'SWA', '1 : 1 → 5 : 1', '첫 층 local', 'full, θ 1M (Gemma 3)'],
    ['Rope to NoPE', 'SWA + RoPE', '3 : 1', '묶음 끝', 'NoPE'],
    ['Jamba', 'Mamba', '7 : 1', '블록 5번째', 'full, 위치 인코딩 없음'],
    ['Nemotron-H → 3', 'Mamba-2', '6 : 1 → 5 : 1 (Super)', '11층 간격 → 9~11층', 'NoPE'],
    ['MiniMax-01 → M2', 'Lightning → 없음', '7 : 1 → 0 : 1', '8층마다 → 전 층', 'GQA, RoPE 1/2'],
    ['Gated Attention', '—', '—', '—', '출력 sigmoid 게이트'],
    ['Qwen3-Next → 3.8', 'GDN', '3 : 1', '4층마다', 'gated, RoPE 1/4'],
    ['Qwen3.8-Flash-Next', 'GDN', '3 : 1', '4층마다', 'QSA'],
    ['Kimi Linear → K3', 'KDA', '3 : 1', '4층마다 + 마지막', 'MLA(K3는 gated), NoPE']];
  slides.push({ part: 'p6', sub: '요약표', title: '아홉 묶음은 비율을 7:1에서 3:1로 낮추고\n**global 층에 게이트·NoPE를** 더했습니다', short: '요약표', cues: [],
    foot: foot('비율 · 위치 연구 묶음(Systematic Analysis, Meta Hybrid, Layer Ordering)은 PART 5. Nemotron 비율은 Mamba 층 : attention 층(8B 24 : 4, Super 40 : 8), 3 Nano는 23 : 6, Ultra는 48 : 12.'),
    body: table(120, 350, [330, 300, 300, 330, 380], R, 56, 19, (i, j) => j === 4 && i > 5, .2) });
}
{
  const M = [['Gemma 2 → 3', 'd', 'd', 'd', '0'], ['Rope to NoPE', 'd', 'd', 'd', '0'], ['Jamba · Nemotron', 'd', 'd', 'd', 'u'], ['MiniMax-01', 'd', 'd', 'd', 'u'], ['MiniMax-M2', '=', '=', '=', '0'],
    ['Gated Attention', '=', '=', '=', 'u'], ['Qwen3-Next → 3.8', 'd', 'd', 'd', 'u'], ['Qwen3.8-Flash-Next', 'd', 'd', 'd', 'u'], ['Kimi Linear → K3', 'd', 'd', 'd', 'u']];
  const H = ['prefill 연산', 'decode KV 읽기', 'KV 저장', '추가 비용'];
  const ST = { d: [NEW, 'var(--gs)', '줄임', 'g'], '=': ['var(--soft2)', 'var(--soft)', '그대로', 'mute'], u: [SUB, 'var(--soft)', '추가', 'amber'], 0: ['var(--soft2)', 'none', '없음', 'mute'] };
  const ADD = { 'Jamba · Nemotron': '고정 상태', 'MiniMax-01': '고정 상태', 'Gated Attention': '게이트', 'Qwen3-Next → 3.8': '상태 + 게이트', 'Qwen3.8-Flash-Next': '상태 + indexer key', 'Kimi Linear → K3': '고정 상태' };
  let s = H.map((h, j) => T(420 + j * 300 + 130, 20, h, { z: 18, b: 800 })).join('');
  M.forEach((r, i) => { const y = 40 + i * 54; s += T(0, y + 30, r[0], { a: 'start', z: 19, b: 700 });
    r.slice(1).forEach((v, j) => { const c = ST[v], lab = j === 3 && v === 'u' ? ADD[r[0]] : c[2]; s += B(420 + j * 300, y + 4, 260, 38, c[0], c[1], 6, v === '0') + T(420 + j * 300 + 130, y + 30, lab, { z: 18, b: v === 'd' || v === 'u' ? 800 : 500, c: c[3] }); }); });
  slides.push({ part: 'p6', sub: '방법별 비용', title: 'hybrid는 KV 저장까지 줄이는 대신\n**고정 상태라는 비용을** 새로 얹습니다', short: '방법별 비용',
    cues: [],
    foot: foot('전 층 full attention 대비. 게이트 지연은 2% 미만. Flash-Next의 QSA는 global 층 KV를 그대로 저장하고 압축 indexer key(dim 128)를 더 저장하며, 읽기를 2,048토큰으로 묶음.'),
    body: svg(120, 352, 1680, 560, s) });
}
{
  const R = [['모델', '구성', 'global 층', '문맥'],
    ['Qwen3.5-397B-A17B', 'GDN 45 + Gated Attn 15', '4층마다, RoPE 1/4', '262K (1M 확장)'],
    ['Qwen3.8-2.4T-A95B', 'GDN 69 + Gated Attn 23', '4층마다', '262K (1M 확장)'],
    ['Qwen3.8-Flash-Next 125B-A6B', 'GDN 36 + QSA 12', '4층마다, sparse', '262K (1M 확장)'],
    ['Kimi K3 2.8T-A104B', 'KDA 69 + Gated MLA 24', 'NoPE, 마지막 층', '1M'],
    ['Nemotron 3 Super 120B-A12B', 'Mamba-2 40 + attention 8', 'NoPE, 8곳', '1M'],
    ['MiniMax-M2 229.9B-A9.8B', 'attention 62 (full)', '전 층', '192K']];
  slides.push({ part: 'p6', sub: '2026 채택', title: '2026 프런티어 hybrid는 3:1 안팎에\n**gated · NoPE global 층으로** 모였습니다', short: '2026 채택',
    cues: [cue('같은 계열', 'Nemotron 3 Ultra(550B-A55B)도 Mamba-2 hybrid입니다')],
    foot: foot('Qwen은 HF model card, Kimi K3는 arXiv:2607.24653, Nemotron 3 Super는 arXiv:2604.12374와 공개 config(120.6B, 활성 12.7B를 반올림), MiniMax-M2는 arXiv:2605.26494.'),
    body: table(120, 352, [470, 420, 380, 300], R, 76, 20, (i, j) => j === 2 && i > 0 && i < 6, .2) });
}
{
  const C = [['회상 부담', '고정 상태가 담지 못한 키-값 쌍은 소수 global 층이 혼자 떠안습니다', '비율 연구도 3:1에서야 full baseline에 다가섰습니다'],
    ['사후 전환', 'M2는 연속 사전학습으로 만든 hybrid SWA 변형이 모두 retrieval에서 떨어졌습니다', '처음부터 hybrid로 학습해야 한다는 해석은 통제 실험으로 확인되지 않았습니다'],
    ['인프라', 'prefix caching · speculative decoding · 저정밀 저장이 full attention만큼 성숙하지 않았습니다', 'Kimi K3는 KDA 상태와 MLA KV를 한 paged pool에서 관리했습니다']];
  slides.push({ part: 'p6', sub: '한계와 다음 계보', title: 'hybrid는 KV를 줄였지만\n**회상·사후 전환·인프라가 숙제로** 남았습니다', short: '한계',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 420, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 24, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:236px;border-top:1.5px solid var(--line)"></div>' + inner(34, 258, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, head: '다음으로' }, inner(40, 76, 1600, 23, 'global 층을 sparse로 바꾸는 흐름(QSA · MSA)은 <b class="g">Sparse Attention deck</b>과 이어집니다', 'b5')) });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 방법 장의 비용 카드: 전 층 full(또는 앞 방법) 대비 바뀐 칸(2×2: prefill 연산 · decode 읽기 / KV 저장 · 추가 비용). 초록은 줄임, 호박색은 추가 */
{
  const mini = (dn, up) => '<div class="abs" style="left:20px;top:30px"><svg width="62" height="62">' + [0, 1, 2, 3].map((k) => '<rect x="' + (k % 2 * 30) + '" y="' + (Math.floor(k / 2) * 30) + '" width="26" height="26" rx="3" style="fill:' + (dn.indexOf(k) >= 0 ? 'var(--g)' : up.indexOf(k) >= 0 ? 'var(--amber)' : 'var(--soft2)') + '"/>').join('') + '</svg></div>';
  const costCard = (dn, up, head, txt) => cardS({ x: 1440, y: 186, w: 360, h: 146, d: .6 }, mini(dn, up) + inner(100, 14, 240, 18, head, 'b7 g') + inner(100, 68, 240, 18, txt, 'b5'));
  const CC = {
    'Gemma': [[0, 1, 2], [], '전 층 global 대비', '128K KV 17.3%'],
    'RNoPE 유도': [[0, 1, 2], [], 'full-RoPE 대비', '층 75%가 window'],
    'Jamba 유도': [[0, 1, 2], [3], 'Transformer 대비', 'KV 층 1/8, 상태 추가'],
    'NH 유도': [[0, 1, 2], [3], 'Transformer 대비', 'KV 층 4/52, 상태 추가'],
    'MiniMax 유도': [[0, 1, 2], [3], 'softmax 대비', 'KV 층 10/80'],
    'Gated 유도': [[], [3], 'softmax 대비', '지연 2% 미만 추가'],
    'QN 유도': [[0, 1, 2], [3], '전 층 full 대비', 'KV 층 1/4'],
    'QF 유도': [[0, 1], [3], 'full global 층 대비', '읽기 2,048토큰, indexer 추가'],
    'Kimi 유도': [[0, 1, 2], [3], 'MLA 대비', '1M에서 KV 최대 75% ↓']};
  slides.forEach((sl) => { const c = CC[sl.short]; if (c) sl.body += costCard(c[0], c[1], c[2], c[3]); });
}

window.DECK = { parts: PARTS, slides };
