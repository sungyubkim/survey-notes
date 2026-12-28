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
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Local/global' },
  { id: 'p3', tag: 'PART 3', name: 'Recurrent' },
  { id: 'p4', tag: 'PART 4', name: 'Linear' },
  { id: 'p5', tag: 'PART 5', name: 'Ratio·position' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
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
const NAR = { p: 'Where it was stuck', i: 'Key insight', e: 'Evidence', l: 'Remaining limits' };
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
const LN = { r: 'fixed-state layer', l: 'local window layer', a: 'full global layer', s: 'gated global layer', n: 'NoPE global layer', m: 'gated + NoPE global layer', q: 'sparse global layer', f: 'FFN·MoE layer' };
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
  + T(0, y + 84, lb || 'this method', { a: 'start', z: 16, b: 700, c: 'g' }) + '<rect x="150" y="' + (y + 58) + '" width="' + (bw * b / mx).toFixed(1) + '" height="34" rx="5" style="fill:var(--g)"/>' + T(162 + bw * b / mx, y + 84, tb, { a: 'start', z: 19, b: 800, c: 'g' });

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 층 ℓ 하나: hidden이 층 배치(ℓ ∈ G?)에서 갈라져 R 층(local window 또는 고정 상태) 또는 global 층(위치 인코딩 → attention 읽기 ← KV cache → 출력 게이트)을 지나 residual에 더해지고 FFN · MoE로 간다.
 * 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  layout: [100, 270, 160, 50, 'layer layout', [2, 3, 4, 5], 0, 'ratio r : 1 · position G'],
  local: [340, 140, 170, 44, 'local window', [2], 1], state: [340, 210, 170, 44, 'fixed state', [3, 4, 5], 1],
  pos: [340, 290, 170, 44, 'position enc.', [2, 3, 4]], sel: [560, 290, 170, 44, 'attention read', [4]], gate: [780, 290, 150, 44, 'output gate', [4], 1],
  kv: [560, 400, 170, 40, 'KV cache', [4]], ffn: [1020, 290, 120, 44, 'FFN · MoE', [3]] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Local/global', 'window · ratio, RoPE only in local'], [3, 'PART 3 Recurrent + attn', 'Mamba state, NoPE global, MoE'], [4, 'PART 4 Linear + softmax', 'linear state, gate · NoPE · QSA'],
    [5, 'PART 5 Ratio · position', 'controlled ratio, position, order']],
  2: [['Gemma 2 → 3', ['layout', 'local', 'pos'], '5:1 · W 1024, θ 10k / 1M'], ['Rope to NoPE', ['layout', 'local', 'pos'], 'RoPE only in local, global NoPE']],
  3: [['Jamba', ['layout', 'state', 'pos', 'ffn'], 'Mamba 7:1, MoE, no pos. encoding'], ['Nemotron-H', ['layout', 'state', 'pos'], 'Mamba-2, attention 4/52 · NoPE'], ['Nemotron 3', ['ffn'], 'FFN becomes LatentMoE']],
  4: [['MiniMax-01', ['layout', 'state', 'pos'], 'Lightning 7:1, RoPE on 1/2 only'], ['MiniMax-M2', ['layout'], 'back to full attention everywhere'], ['Gated Attention', ['gate'], 'sigmoid gate on SDPA output'],
    ['Qwen3-Next', ['layout', 'state', 'pos', 'gate'], 'GDN 3:1, gated, RoPE 1/4'], ['Qwen3.5 → 3.8', ['layout', 'kv'], 'layers 60 → 92, KV heads 2 → 4'], ['Qwen3.8-Flash-Next', ['sel'], 'global layers become QSA'],
    ['Kimi Linear', ['layout', 'state', 'pos'], 'KDA 3:1, MLA with NoPE'], ['Kimi K3', ['layout', 'state', 'gate'], 'last global, decay floor, Gated MLA']],
  5: [['Systematic Analysis', ['layout', 'state'], '6 linear types × ratio 24:1 to 3:1'], ['Meta Hybrid', ['layout'], 'position of one attention, 1 : 12'], ['Layer Ordering', ['layout'], 'task structure sets the order']] };
/* 고정 선: 왼쪽 hidden이 층 배치에서 R 갈래(위)와 global 갈래(가운데)로 나뉘고, 둘 중 하나가 residual(아래)과 (+)에서 더해져 FFN · MoE로 간다 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2'), lb = (x, y, s) => T(x, y, s, { a: 'start', z: 15, b: 700, c: 'mute' });
  return B(70, 100, 1150, 410, 'var(--line)', 'var(--soft)', 20) + T(90, 128, 'one layer ℓ (ℓ = 1 … L) · token t', { a: 'start', z: 17, b: 700, c: 'mute' })
    + T(34, 301, 'hidden', { z: 16, b: 700, c: 'mute' }) + ar(62, 295, 99, 295) + ln(260, 295, 300, 295) + ln(300, 162, 300, 312) + ar(300, 162, 339, 162) + ar(300, 232, 339, 232) + ar(300, 312, 339, 312)
    + ln(510, 162, 545, 162) + ln(510, 232, 545, 232) + ln(545, 162, 545, 232) + ln(545, 197, 980, 197) + ar(980, 197, 980, 295) + lb(600, 187, 'ℓ ∉ G: one R layer')
    + ar(510, 312, 559, 312) + ar(730, 312, 779, 312) + ar(930, 312, 963, 312) + ar(645, 400, 645, 335) + lb(340, 362, 'ℓ ∈ G: global layer')
    + '<circle cx="980" cy="312" r="16" style="fill:var(--soft);stroke:var(--mute);stroke-width:2"/>' + T(980, 320, '+', { z: 22, b: 800, c: 'mute' })
    + ln(82, 295, 82, 480) + ln(82, 480, 980, 480) + ar(980, 480, 980, 329) + lb(760, 472, 'residual')
    + ar(996, 312, 1019, 312) + ar(1140, 312, 1170, 312) + T(1194, 318, 'ℓ+1', { z: 15, b: 700, c: 'mute' }); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1264, ny: 300, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s papers, number = PART that changed it. Dashed cells exist only in some methods. G is the set of global layer indices (unified notation). Conceptual: norms and the FFN residual omitted.',
    'Green border = cell changed by this PART’s papers, number = paper on the right, faded text = changed in another PART. Dashed cells exist only in some methods. G is the set of global layer indices. Conceptual: norms and the FFN residual omitted.'] };
/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Hybrid Architecture', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:136px;line-height:1.15' }, 'Hybrid<br>Architecture')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From Jamba to Kimi K3 · Qwen3.8-Flash-Next · 9 core bundles') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Ratio', tex(String.raw`r = (L - |\mathcal{G}|) : |\mathcal{G}|`), [['Jamba · MiniMax-01', '7 : 1'], ['Gemma 3', '5 : 1'], ['Qwen · Kimi', '3 : 1']]],
    ['Global position', tex(String.raw`\mathcal{G} \subset \{1, \dots, L\}`), [['Gemma 3', 'first layer local'], ['Kimi', 'last layer global'], ['Meta controlled study', 'avoid only layers 1–2']]],
    ['Global type', tex(String.raw`A \in \{\text{full},\ \text{gated},\ \text{NoPE},\ \text{sparse}\}`), [['Qwen3-Next · 3.5 · 3.8', 'gated'], ['Kimi · Nemotron', 'NoPE'], ['Qwen3.8-Flash-Next', 'QSA (sparse)']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'A hybrid keeps most layers as fixed state and\n**leaves retrieval to a few global layers**', short: 'Conclusion', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 356, w: 540, h: 384, d: .2 + i * .12, cls: i === 2 ? 'gl' : '', head: k[0] },
      '<div class="abs nw" style="left:30px;top:96px;font-size:25px">' + k[1] + '</div>'
      + '<div class="abs" style="left:30px;right:30px;top:160px;border-top:1.5px solid var(--line)"></div>'
      + k[2].map((m, j) => inner(30, 182 + j * 56, 270, 21, m[0], 'b7') + inner(300, 182 + j * 56, 210, 21, m[1], 'b7 g')).join(''))).join('')
      + cardS({ x: 120, y: 766, w: 1680, h: 174, d: .6, cls: 'gl', head: 'In 2026' },
        inner(40, 84, 1600, 24, 'Qwen3.5/3.8 · Kimi K3 · Nemotron 3 mix <b class="g">gated · NoPE global layers</b> into mostly GDN · KDA · Mamba-2 stacks, while MiniMax-M2 went back to <b class="am">full attention in every layer</b>', 'b5')) });
}
/* 동기 ① Zoology: 통념을 뒤집은 논문이라 제목에 통념과 반례를 쓴다 */
{
  const SEQ = [['A', 'k'], ['4', 'v'], ['B', 'k'], ['3', 'v'], ['C', 'k'], ['6', 'v'], ['E', 'k'], ['2', 'v'], ['…', 'n'], ['A', 'q'], ['?', 'n'], ['C', 'q'], ['?', 'n'], ['E', 'q'], ['?', 'n']];
  const cx = (i) => 20 + i * 54;
  let s = SEQ.map((t, i) => { const k = t[1], c = k === 'k' ? NEW : k === 'v' ? SUB : k === 'q' ? 'var(--ink)' : 'var(--soft2)';
    return B(cx(i), 150, 46, 50, c, k === 'n' ? 'var(--soft)' : 'var(--card)', 6) + T(cx(i) + 23, 183, t[0], { z: 22, b: 800, c: k === 'k' ? 'g' : k === 'v' ? 'amber' : 'ink' }); }).join('');
  [[9, 0], [11, 4], [13, 6]].forEach((p, j) => { const x1 = cx(p[0]) + 23, x0 = cx(p[1]) + 23, h = 40 + j * 28;
    s += '<path d="M' + x1 + ' 148 C ' + x1 + ' ' + (148 - h) + ', ' + x0 + ' ' + (148 - h) + ', ' + x0 + ' 156" style="fill:none;stroke:var(--mute);stroke-width:2.5"/><polygon points="' + x0 + ',150 ' + (x0 - 7) + ',137 ' + (x0 + 7) + ',137" style="fill:var(--mute)"/>'; });
  s += T(20, 276, 'Answer: A → 4, C → 6, E → 2', { a: 'start', z: 20, b: 800, c: 'g' });
  const cmp = (y, name, txt, c) => B(20, y, 790, 74, c, 'var(--soft)', 8) + T(40, y + 32, name, { a: 'start', z: 20, b: 800 }) + T(40, y + 60, txt, { a: 'start', z: 18, b: 500, c: 'mute' });
  s += cmp(330, 'attention', 'keeps KV per pair, so model dim need not grow with context length', 'var(--ink)')
    + cmp(424, 'gated convolution (2 layers)', 'to solve it, model dim must grow at least linearly with context length', SUB);
  slides.push({ part: 'p1', sub: 'Why mix ① recall: belief and counterexample', short: 'Motivation: recall',
    title: 'Belief: gated convolutions match attention in quality\n→ Paper: **on average 82% of the gap comes from recall**',
    cues: [cue('Scope', 'The conclusion is limited to gated convolutions and does not extend to linear attention in general')],
    foot: foot(paper('Zoology: Measuring and Improving Recall in Efficient Language Models', 2023, '2312.04927') + '. 82% is the average over 70M–360M gated convolution models (Pile, 10B tokens). The token row on the left is an MQAR example; the two rows below are Claim 1 (2-layer models).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'MQAR: can the model retrieve scattered key-value pairs?' }, sv(180, 40, 820, 520, s))
      + NC(1325, 352, 475, 588, [['p', 'Prior work (H3 · Hyena · RWKV · RetNet) reported that gated convolutions match attention in language modeling and solve synthetic associative recall perfectly. Yet on the Pile their perplexity is up to 2.1 higher'],
        ['i', '<b class="g">On average 82%</b> of the gap (40.1–100% per model) comes from tokens that repeat a bigram seen earlier (6.4% of all tokens). A 2-layer gated convolution needs model dim proportional to context length to recall; attention needs only a constant']]) });
}
{
  const s = T(0, 22, 'Share of the AR-slice gap closed (360M BaseConv + input-dependent sparse attention)', { a: 'start', z: 19, b: 800 })
    + hbar(0, 52, 290, 640, 'programmatic selection', .85, '85%', NEW, 1) + hbar(0, 122, 290, 640, 'learned selection (k = 256)', .72, '72%', NEW, 1)
    + L(0, 210, 1080, 210) + T(0, 262, 'BaseConv + 3 full attention layers (hybrid) vs attention-only', { a: 'start', z: 19, b: 800 })
    + T(0, 340, 'perplexity', { a: 'start', z: 20, b: 600, c: 'mute' }) + T(130, 344, '0.85 lower', { a: 'start', z: 40, b: 800, c: 'g' })
    + T(520, 340, 'FLOP', { a: 'start', z: 20, b: 600, c: 'mute' }) + T(590, 344, '18% fewer', { a: 'start', z: 40, b: 800, c: 'g' });
  evid({ part: 'p1', sub: 'Why mix ① recall: evidence', short: 'Zoology evidence',
    title: 'A hybrid with only 3 attention layers had\n**0.85 lower ppl than attention-only**',
    foot: foot(paper('Zoology', 2023, '2312.04927') + ' §5, Table 2.'),
    head: 'What must be mixed into BaseConv to close the recall gap?', fig: sv(40, 110, 1100, 420, s),
    nar: [['e', 'Controlled comparison (360M, Pile): mixing input-dependent sparse attention into BaseConv closes 85% of the AR-slice gap with programmatic selection and 72% with learned selection. The hybrid with 3 full attention layers has <b class="g">0.85</b> lower ppl than attention-only with 18% fewer FLOPs'],
      ['l', 'Input-dependent selection is hard to make causal, and AR Hit counts only exact bigram repeats. Main experiments are at 360M or below']] });
}
/* 동기 ② 메모리: Qwen3.5-397B-A17B config. full 층 토큰당 KV = 2(K,V) × 2 head × 256 × 2 B = 2,048 B */
{
  const NS_ = [['32K', 32768], ['128K', 131072], ['262K', 262144]];
  const gib = (n, l) => n * 2048 * l / 2 ** 30;
  const BW = 740;
  let s = B(0, 0, 24, 20, 'var(--soft2)', 'var(--soft2)', 4) + T(34, 17, 'all full (60, hypothetical)', { a: 'start', z: 18, b: 600 })
    + B(300, 0, 24, 20, NEW, NEW, 4) + T(334, 17, '3:1 hybrid (15 full layers)', { a: 'start', z: 18, b: 700, c: 'g' });
  NS_.forEach((r, i) => { const y = 60 + i * 132, f = gib(r[1], 60), h = gib(r[1], 15);
    s += T(0, y + 50, r[0], { a: 'start', z: 22, b: 800 })
      + '<rect x="90" y="' + y + '" width="' + (BW * f / 30).toFixed(1) + '" height="38" rx="5" style="fill:var(--soft2)"/>' + T(90 + BW * f / 30 + 12, y + 27, f.toFixed(2).replace(/\.?0+$/, '') + ' GiB', { a: 'start', z: 20, b: 600 })
      + '<rect x="90" y="' + (y + 46) + '" width="' + (BW * h / 30).toFixed(1) + '" height="38" rx="5" style="fill:var(--g)"/>' + T(90 + BW * h / 30 + 12, y + 73, h.toFixed(2).replace(/\.?0+$/, '') + ' GiB', { a: 'start', z: 20, b: 800, c: 'g' }); });
  const q35 = stack(40, 60, 64, 400, 'rrrs'.repeat(15), { lab: 'Qwen3.5', sub: '60 layers' });
  const R = [['KV (15 global layers)', '30,720 B / token', 'grows with context'], ['GDN state (45 layers)', 'about 90 MiB', 'independent of context']];
  const rt = R.map((r, i) => T(160, 120 + i * 170, r[0], { a: 'start', z: 20, b: 800, c: i ? 'g' : 'ink' }) + T(160, 160 + i * 170, r[1], { a: 'start', z: 28, b: 800 }) + T(160, 194 + i * 170, r[2], { a: 'start', z: 18, b: 500, c: 'mute' })).join('');
  slides.push({ part: 'p1', sub: 'Why mix ② memory', short: 'Motivation: memory',
    title: 'KV at 262K context is 30 GiB with full attention everywhere\nand **7.5 GiB with a 3:1 hybrid**',
    cues: [cue('Open question', 'With only state layers memory is constant but recall is lost, so the number, position and type of global layers become the design problem')],
    foot: foot('Computed from the public Qwen3.5-397B-A17B config (15 full layers out of 60, 2 KV heads, head_dim 256, BF16). KV per token per full layer ' + tex(String.raw`2 \cdot 2 \cdot 256 \cdot 2 = 2{,}048`) + ' B. 262K: ' + tex(String.raw`262{,}144 \times 2{,}048 \times 15\ \text{B} = 7.5\ \text{GiB}`) + '. GDN state ' + tex(String.raw`64 \times 128 \times 128`) + ' elements × 45 layers; BF16 storage is assumed.'),
    body: cardS({ x: 120, y: 352, w: 1010, h: 588, d: .2, head: 'How large does KV get as context grows?' }, sv(40, 96, 930, 460, s))
      + cardS({ x: 1155, y: 352, w: 645, h: 588, d: .4, cls: 'gl', head: 'Where does a 3:1 hybrid’s memory go?' }, sv(30, 92, 590, 480, q35 + rt + legend(160, 410, ['r', 's']))) });
}
/* 계보도: 열 = 갈래, 줄 = 연도. 실선 화살표 라벨 = 앞 논문이 남긴 한계(뒤 논문 첫 장의 막힌 지점),
 * 점선 = 뒤 논문의 출발점이 앞 논문의 한계가 아닌 연결(라벨이 출처). 원문에서 관계를 찾지 못한 연결(Jamba → MiniMax-01, MiniMax-01 → Qwen3-Next, Qwen3-Next → Kimi Linear)은 그리지 않는다 */
{
  const X = (c) => 70 + c * 268, W = 228, H = 50;
  const Y = { 2024: 64, 2025: 168, '2025b': 272, 2026: 376, '2026b': 480, res: 568 };
  const ST = { lg: [SUB, 'var(--soft)'], sa: [NEW, 'var(--gs)'], ls: [BLUE, 'var(--bs)'], rs: ['var(--ink)', 'var(--soft)'], neg: [BLUE, 'none'] };
  const N = {}, node = (id, c, yr, name, sub, k) => { const x = X(c), y = Y[yr]; N[id] = { x, y }; return B(x, y, W, H, ST[k][0], ST[k][1], 10, k === 'neg') + T(x + W / 2, y + 22, name, { z: name.length > 17 ? 17 : 19, b: 800 }) + T(x + W / 2, y + 43, sub, { z: 15, b: 500, c: 'mute' }); };
  let s = B(70, 0, 1590, 44, 'var(--soft2)', 'var(--soft)', 10) + T(865, 29, 'Zoology (2023): gated convolutions need dimension as large as the context to recall → a hybrid with a few attention layers closes the gap', { z: 18, b: 700 });
  s += [[2024, '2024'], [2025, '2025'], [2026, '2026']].map((y) => T(0, Y[y[0]] + 32, y[1], { a: 'start', z: 19, b: 700, c: 'mute' })).join('') + T(0, Y.res + 32, 'Study', { a: 'start', z: 19, b: 700, c: 'mute' });
  s += [['GM2', 0, 2024, 'Gemma 2', 'SWA : global 1:1', 'lg'], ['GM3', 0, 2025, 'Gemma 3', '5:1, first layer local', 'lg'], ['RN', 1, 2025, 'Rope to NoPE', 'local RoPE + global NoPE', 'lg'],
    ['J', 2, 2024, 'Jamba', 'Mamba : attn 7:1', 'sa'], ['NH', 2, 2025, 'Nemotron-H', 'attn 4/52 layers, NoPE', 'sa'], ['N3', 2, 2026, 'Nemotron 3', 'Mamba-2 + LatentMoE', 'sa'],
    ['MM1', 3, 2025, 'MiniMax-01', 'Lightning 7:1', 'ls'], ['MM2', 3, 2026, 'MiniMax-M2', 'back to full everywhere', 'neg'],
    ['GA', 4, 2025, 'Gated Attention', 'output sigmoid gate', 'ls'], ['QN', 4, '2025b', 'Qwen3-Next', 'GDN 3:1 + gated', 'ls'], ['Q35', 4, 2026, 'Qwen3.5 → 3.8', '3:1, 397B → 2.4T', 'ls'], ['QF', 4, '2026b', 'Qwen3.8-Flash-Next', 'global → QSA', 'ls'],
    ['KL', 5, '2025b', 'Kimi Linear', 'KDA : MLA 3:1', 'ls'], ['K3', 5, 2026, 'Kimi K3', '69 KDA + 24 MLA', 'ls'],
    ['SA', 0, 'res', 'Systematic Analysis', 'ratio 24:1 to 3:1', 'rs'], ['MH', 2, 'res', 'Meta Hybrid', 'position: only front is bad', 'rs'], ['LO', 4, 'res', 'Layer Ordering', 'order depends on task', 'rs']].map((a) => node.apply(null, a)).join('');
  const EL = (x, y, t) => T(x, y, t, { a: 'start', z: 15, b: 700, c: 'mute' });
  /* 세로 화살표: 노드 왼쪽 40px 자리로 내리고, 라벨(한두 줄)은 화살표 오른쪽 틈에 쓴다 */
  const V = (a, b, c, lab, dash) => { const x = N[a].x + 40, y0 = N[a].y + H, y1 = N[b].y - 1, m = (y0 + y1) / 2;
    return AR(x, y0, x, y1, c, 2.4, dash) + lab.map((t, i) => EL(x + 12, m + 5 + (i - (lab.length - 1) / 2) * 18, t)).join(''); };
  const e = V('GM2', 'GM3', SUB, ['1:1 · W 4096:', 'KV blows up at 128K'])
    + L(N.GM2.x + W, N.GM2.y + 25, N.RN.x + 40, N.GM2.y + 25, 'stroke:' + SUB + ';stroke-width:2.4;stroke-dasharray:7 5') + AR(N.RN.x + 40, N.GM2.y + 25, N.RN.x + 40, N.RN.y - 1, SUB, 2.4, true)
    + EL(N.RN.x + 52, N.GM2.y + 62, 'cited only as SWA prior work') + EL(N.RN.x + 52, N.GM2.y + 80, 'source: long-context limits')
    + V('J', 'NH', NEW, ['source: attention cost at inference', '(Jamba cited only as support)'], true)
    + V('NH', 'N3', NEW, ['no reason given', '(FFN → LatentMoE)'], true)
    + V('MM1', 'MM2', BLUE, ['multi-hop deficit at scale,', 'missed by proxy metrics'])
    + V('QN', 'Q35', BLUE, ['no reason given (scale-up)'], true)
    + V('Q35', 'QF', BLUE, ['global-layer KV access cost (blog)'])
    + V('KL', 'K3', BLUE, ['no decay floor · tile bottleneck'])
    + AR(N.MH.x + W, N.MH.y + 25, N.LO.x - 1, N.LO.y + 25, 'var(--ink)', 2.4) + EL(N.MH.x + W + 14, N.MH.y + 16, 'a narrow slice of the design space');
  const LG = [['lg', 'softmax local/global'], ['sa', 'recurrent + attention'], ['ls', 'linear + softmax'], ['neg', 'reversal (counter)'], ['rs', 'ratio·position studies']];
  const lg = LG.map((g, i) => B(70 + i * 262, 640, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'neg') + T(108 + i * 262, 659, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + L(1380, 652, 1420, 652, 'stroke:var(--mute);stroke-width:2.4;stroke-dasharray:7 5') + T(1430, 659, 'dashed: start not from prior limit', { a: 'start', z: 17, b: 600 })
    + T(70, 696, 'Selected papers in the same branches · local/global: gpt-oss · Llama 4 iRoPE · Gemma 4 · MiMo-V2 · Arcee Trinity\u2003\u2003recurrent + attention: H3 · Griffin · Zamba · Samba · Hymba · Falcon-H1 · Granite 4.0-H · Hunyuan-TurboS', { a: 'start', z: 15, b: 500, c: 'mute' })
    + T(70, 720, 'linear + softmax: Ring-linear 2.0 · Olmo Hybrid\u2003\u2003ratio · position studies: MAD\u2003\u2003post-hoc conversion: Jet-Nemotron · KL-guided layer selection', { a: 'start', z: 15, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Of the three branches, linear + softmax led to\n**the largest hybrids of 2026**', short: 'Lineage map',
    cues: [cue('How to read', 'A solid-arrow label is the “where it was stuck” of the later paper’s first slide. No arrow means no relation to the earlier paper was found in the paper')],
    body: svg(120, 312, 1680, 730, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const rat = [['1 : 1', 'ra'.repeat(8)], ['3 : 1', 'rrra'.repeat(4)], ['7 : 1', 'rrrrrrra'.repeat(2)]].map((p, i) => stack(40 + i * 150, 60, 60, 200, p[1], { lab: p[0], labC: i === 1 ? 'g' : 'ink' })).join('');
  const pos = [['front', at(16, [1, 2])], ['middle', at(16, [8, 9])], ['end', at(16, [15, 16])]].map((p, i) => stack(40 + i * 150, 60, 60, 200, p[1], { lab: p[0], labC: i === 1 ? 'g' : 'ink' })).join('');
  const TY = [['full', tex(String.raw`\mathrm{softmax}(q^\top R_{t-s} k)`), 'a', 'R'], ['gated', tex(String.raw`\odot\, \sigma(x W_\theta)`), 's', 'σ'], ['NoPE', tex(String.raw`\mathrm{softmax}(q^\top k)`), 'n', '∅'], ['sparse', tex(String.raw`s \in \mathrm{TopK}`), 'q', 'k']];
  const ty = TY.map((t, i) => '<rect x="20" y="' + (4 + i * 64) + '" width="54" height="46" rx="5" style="' + lst(LC[t[2]]) + '"/>' + T(47, 37 + i * 64, t[3], { z: 22, b: 800, c: 'bg' }) + T(96, 34 + i * 64, t[0], { a: 'start', z: 21, b: 800 }) + ML(200, 36 + i * 64, [t[1]], { a: 'start', z: 20 })).join('');
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'We read every model as one layer stack\nwith **three knobs: ratio, position and type**', short: 'Unified notation',
    cues: [cue('Earlier deck', 'The equations for GDN·KDA·Mamba-2 are in the Linear Attention / SSM deck')],
    foot: foot(tex(String.raw`A`) + ': global layer, ' + tex(String.raw`R`) + ': fixed-state or local window layer, ' + tex(String.raw`\mathcal{G}`) + ': set of global layer indices (from 1), ' + tex(String.raw`b_{\text{KV}}`) + ': KV bytes per token of one global layer, ' + tex(String.raw`s_R`) + ': state bytes of one R layer (W tokens’ worth for a local window). Stacks are 16-layer examples.'),
    body: eqCard(352, [['Layer', tex(String.raw`h^{(\ell)} = h^{(\ell-1)} + M_\ell\big(h^{(\ell-1)}\big),\qquad M_\ell = A\ \ (\ell \in \mathcal{G}),\quad M_\ell = R\ \ (\ell \notin \mathcal{G})`)],
      ['Memory', tex(String.raw`\mathrm{Mem}(N) = \class{g}{|\mathcal{G}|} \cdot N \cdot b_{\text{KV}} \;+\; \big(L - \class{g}{|\mathcal{G}|}\big) \cdot s_R`)]])
      + cardS({ x: 120, y: 540, w: 540, h: 360, d: .35, head: '① Ratio: how many global layers?' }, sv(40, 70, 460, 330, rat))
      + cardS({ x: 690, y: 540, w: 540, h: 360, d: .45, head: '② Position: which layers?' }, sv(40, 70, 460, 330, pos))
      + cardS({ x: 1260, y: 540, w: 540, h: 360, d: .55, head: '③ Type: what is the global layer?' }, sv(20, 90, 500, 260, ty))
      + svg(120, 914, 1680, 24, legendH(0, 2, ['r'])) });
}
mapSlide(MAPCFG, 'p1', 0, 'This deck’s papers put R or global in each layer\nand changed **the layout, R layer and global layer**', 'Structure map');

/* ---------- PART 2 softmax local/global ---------- */
mapSlide(MAPCFG, 'p2', 2, 'Local/global models windowed the local layers\nand changed **the global layer’s position encoding**', 'Local/global map');
/* Gemma 2는 원문에 동기가 없어 Gemma 3 첫 장 아래 띠에 출발점으로 둔다. 128K에서 전 층 global 대비 KV: (G·N + L_local·W) / (L·N) */
{
  const N = 131072, g2 = .5 + .5 * 4096 / N, g3 = 1 / 6 + 5 / 6 * 1024 / N;
  const tg = (i) => i % 6 === 5 ? 'global · θ 1M' : i === 0 ? 'local · W 1024 · θ 10k' : '';
  const st = stack(40, 60, 70, 280, 'lalalalalala', { lab: 'Gemma 2', sub: '1 : 1, W 4096' }) + stack(250, 60, 70, 280, 'llllla'.repeat(2), { lab: 'Gemma 3', sub: '5 : 1, W 1024', labC: 'g', tag: tg }) + legendH(10, 372, ['l', 'a']);
  const bars = T(0, 20, 'KV at 128K as % of all-global', { a: 'start', z: 20, b: 800 }) + hbar(0, 60, 220, 380, 'all global', 1, '100%', 'var(--soft2)') + hbar(0, 170, 220, 380, 'Gemma 2 config', g2, (g2 * 100).toFixed(1) + '%', SUB) + hbar(0, 280, 220, 380, 'Gemma 3 config', g3, (g3 * 100).toFixed(1) + '%', NEW, 1);
  const ns = NS([['Gemma 2 · Where it was stuck', '<b>No motivation in the paper</b>. Explained only as a deeper network than Gemma 1 plus a few known tweaks'], ['Gemma 2 · Key insight', '<b>Not in the paper</b>. Local/global alternation only cites prior work'],
    ['Gemma 2 · Evidence', '<b>No controlled comparison</b> of alternation itself. Cutting only the inference window 4096 → 1024 at 9B: ppl 1.63 → 1.64'], ['Gemma 2 · Remaining limits', 'Context is 8192, so long context is not covered. Gemma 3 uses this setup as the baseline for the 128K KV blow-up']], [380, 340, 520, 440]);
  const h = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'Gemma 2 → 3', short: 'Gemma',
    title: 'The Gemma 2 setup blows up KV at 128K,\nso **Gemma 3 switched to 5:1 · W 1024**',
    cues: [cue('Earlier deck', 'The SWA mask and the window/ratio ablation figures are in the Sparse Attention deck')],
    foot: foot(paper('Gemma 2', 2024, '2408.00118') + ' · ' + paper('Gemma 3', 2025, '2503.19786') + '. Stacks show 12 layers only; θ are Gemma 3 values. KV ratio computed in this deck as ' + tex(String.raw`(G N + L_{\text{local}} W) / (L N)`) + ', ' + tex(String.raw`N = 131{,}072`) + '. 128K for Gemma 2 (context 8192) is a hypothetical setup.'),
    body: cardS({ x: 120, y: 352, w: 1180, h, d: .2, head: 'Layer stack: one global layer every 6 layers' }, svk(30, 76, 560, 400, Math.min(1, (h - 90) / 400), st) + svk(600, 80, 640, 330, Math.min(.86, (h - 90) / 330), bars))
      + NC(1325, 352, 475, h, [['Gemma 3 · Where it was stuck', 'Extending context to 128K blows up inference KV. The paper takes Gemma 2’s 1:1 · sw 4096 as the baseline'],
        ['Gemma 3 · Key insight', 'If only global layers see long context and the local span shrinks, KV drops; raising the local ratio and window leaves ppl almost unchanged']]) + ns.html });
}
{
  const s = T(0, 20, 'KV as a share of model memory, 2B · 32K inference', { a: 'start', z: 19, b: 800 })
    + hbar(0, 50, 330, 560, 'global only', .6, '60%', 'var(--soft2)') + hbar(0, 120, 330, 560, 'local 3 : global 1, sw 1024', .15, 'under 15%', NEW, 1)
    + L(0, 210, 1080, 210) + T(0, 256, 'Ablations changing only one knob (validation ppl)', { a: 'start', z: 19, b: 800 })
    + T(0, 306, 'ratio local : global 1:1 → 7:1', { a: 'start', z: 19, b: 600 }) + T(520, 306, 'small effect at both 2B and 9B', { a: 'start', z: 19, b: 800, c: 'g' })
    + T(0, 350, 'window 4096 → 512', { a: 'start', z: 19, b: 600 }) + T(520, 350, 'almost unchanged for both 2B models', { a: 'start', z: 19, b: 800, c: 'g' });
  evid({ part: 'p2', sub: 'Gemma 3: evidence', short: 'Gemma evidence',
    title: 'Raising the local ratio to 7:1 barely moved ppl,\nand **the KV share fell from 60% to under 15%**',
    foot: foot(paper('Gemma 3', 2025, '2503.19786') + ' §5.2 Fig. 3–5 (ablations on text-only models), §5.3 Table 15. Differences in the figures are given only as the paper’s wording.'),
    head: 'What do ratio and window do to quality and memory?', fig: sv(40, 110, 1100, 400, s),
    nar: [['e', 'Controlled comparison (text-only 2B · 9B): changing local : global from 1:1 to 7:1 has a minor effect on ppl. For two 2B models, shrinking the window a lot leaves ppl almost unchanged. At 2B · 32K the KV share is 60% for global only and <b class="g">under 15%</b> for 3:1 · sw 1024'],
      ['l', 'Generalizes up to 128K but degrades quickly beyond. RULER 32K → 128K: 12B PT 90.6 → 80.7, 27B PT 85.9 → 72.9']] });
}
{
  const fig = sv(1110, 96, 530, 470, stack(60, 50, 90, 380, 'llln'.repeat(2), { lab: 'RNoPE-SWA', sub: '8-layer example', labC: 'g', tag: (i) => i === 3 ? 'global · NoPE · full context' : i === 0 ? 'local · RoPE · W 4096' : '' }));
  drv({ part: 'p2', sub: 'Rope to NoPE: derivation', short: 'RNoPE derivation', steps: 3,
    title: 'Long context hurts RoPE, NoPE and QK-Norm,\nso **RoPE went local and NoPE went global**',
    head: 'What if global layers drop RoPE in local/global alternation?',
    rows: [[tex(String.raw`a_{ts} \propto \exp\!\big(q_t^\top R_{t-s}\, k_s\big)\qquad (\text{all layers, RoPE})`), 0, 100],
      [tex(String.raw`\text{local: } t - W < s \le t,\ \ q_t^\top R_{t-s} k_s \qquad \text{global: } q_t^\top\, \class{g}{k_s}\ \ (\text{NoPE})`), 1, 100],
      [tex(String.raw`\text{local : global} = \class{g}{3 : 1},\quad W = 4096\ \ (\text{final model, global last in group})`), 2, 100],
      [tex(String.raw`\underbrace{\text{RoPE layers}}_{\text{biased to recent tokens}} \;+\; \underbrace{\text{NoPE layers}}_{\text{retrieve by content}}`), 3, 140]],
    z: 26, top: 90, fig, cues: [],
    nar: [['p', 'RoPE degrades when context is extended, and NoPE lags on ppl and standard benchmarks. The widely used QK-Norm disperses attention (128K entropy 14.14 vs RoPE 7.62), hurting long-context ability'],
      ['i', 'RoPE layers gather nearby information and NoPE layers handle long-range retrieval. So only RoPE layers get a window and only NoPE layers see the full context']],
    foot: foot(paper('Rope to Nope and Back Again: A New Hybrid Attention Strategy', 2025, '2501.18795') + '. ' + tex(String.raw`R_{t-s}`) + ': RoPE rotation, ' + tex(String.raw`W`) + ': window. Of full : SWA 1:1 · 1:3 · 1:7, 1:3 (= local : global 3 : 1) was chosen. 75% on the cost card = 3/4.') });
}
{
  /* 4층 × 16토큰 예시: 마지막 토큰 t가 층마다 보는 범위. 위가 layer 4(global), W = 4토큰은 예시 */
  const cl = (k, x, y) => k === 'b' ? '<rect x="' + x + '" y="' + y + '" width="32" height="32" rx="3" style="fill:' + SUB + ';fill-opacity:.35;stroke:' + SUB + ';stroke-width:1.2"/>' : kc(x, y, 32, 32, k);
  const fig = (rows, l1, l2, lc) => T(24, 30, 'tokens the last token t sees per layer (16-token example)', { a: 'start', z: 18, b: 600, c: 'mute' })
    + rows.map((r, i) => T(84, 80 + i * 44, 'layer ' + (4 - i), { a: 'end', z: 15, b: 700, c: 'mute' }) + Array.from({ length: 16 }, (_, j) => cl(r[0](j), 96 + j * 36, 56 + i * 44)).join('')
      + T(682, 80 + i * 44, r[1], { a: 'start', z: 16, b: 800, c: r[2] })).join('')
    + T(112, 248, '1', { z: 15, b: 700, c: 'mute' }) + T(652, 248, 't', { z: 15, b: 700, c: 'mute' })
    + T(24, 296, l1, { a: 'start', z: 21, b: 800, c: lc }) + T(24, 334, l2, { a: 'start', z: 18, b: 600, c: 'mute' });
  const near = (j) => j >= 12, ropeAll = [(j) => near(j) ? 'v' : 'b', 'RoPE', 'amber'];
  principle({ part: 'p2', sub: 'Rope to NoPE: position encoding compared', short: 'RNoPE compare', labs: ['Before', 'After', 'Unchanged'],
    title: 'With RoPE only in local layers and NoPE in global ones,\n**128K needles rise from 7.40 to 9.56**', metric: '128K needles (higher is better)',
    B: { h: 'RoPE: every layer, whole context', fig: fig([ropeAll, ropeAll, ropeAll, ropeAll], 'RoPE rotation at every layer and distance', 'far retrieval also falls to RoPE layers biased to recent tokens', 'amber'), v: 7.40, t: '7.40' },
    A: { h: 'RNoPE-SWA: local RoPE + W, global NoPE', fig: fig([[() => 'a', 'NoPE', 'g'], [(j) => near(j) ? 'a' : 'x', 'RoPE · W', 'g'], [(j) => near(j) ? 'a' : 'x', 'RoPE · W', 'g'], [(j) => near(j) ? 'a' : 'x', 'RoPE · W', 'g']],
      'RoPE layers see the window, NoPE the whole context', 'NoPE layers handle far retrieval by content similarity', 'g'), v: 9.56, t: '9.56' },
    keep: 'Same exploration model (8B · 750B tokens) and 128K needles eval; only per-layer position encoding and the RoPE window changed',
    foot: foot(paper('Rope to Nope and Back Again', 2025, '2501.18795') + ' Table 3 (§2.1). The figure is an illustrative 4-layer, 16-token example with W = 4 tokens (the run used W 8192). Bars: 128K needles from the same table. Bars start at 0. In the same table, RoPE/NoPE interleaving without a window scores 8.04.') });
}
{
  const NE = [['RoPE (all layers)', 7.40], ['RoPE/NoPE alternate', 8.04], ['+ SWA on RoPE layers', 9.56]];
  const ne = T(0, 20, 'Exploration model (8B · 750B tokens): 128K needles', { a: 'start', z: 20, b: 800 }) + NE.map((n, i) => hbar(0, 60 + i * 90, 230, 260, n[0], n[1] / 10, n[1].toFixed(2), i === 2 ? NEW : 'var(--soft2)', i === 2)).join('')
    + T(0, 360, 'Raising θ of RoPE layers makes it worse (7.02 at 2M)', { a: 'start', z: 18, b: 600, c: 'mute' });
  const R = [['64K', 89.1, 92.0], ['128K', 83.0, 90.0], ['256K', 57.1, 74.8]];
  let s = T(0, 20, 'Final model (5T tokens · W 4096): RULER retrieval', { a: 'start', z: 20, b: 800 });
  R.forEach((r, i) => { const y = 50 + i * 96;
    s += T(0, y + 44, r[0], { a: 'start', z: 20, b: 800 }) + '<rect x="80" y="' + y + '" width="' + (r[1] * 3.6).toFixed(1) + '" height="34" rx="5" style="fill:var(--soft2)"/>' + T(92 + r[1] * 3.6, y + 25, r[1].toFixed(1), { a: 'start', z: 19, b: 600 })
      + '<rect x="80" y="' + (y + 40) + '" width="' + (r[2] * 3.6).toFixed(1) + '" height="34" rx="5" style="fill:var(--g)"/>' + T(92 + r[2] * 3.6, y + 65, r[2].toFixed(1), { a: 'start', z: 19, b: 800, c: 'g' }); });
  s += T(0, 360, 'gray: full-RoPE with larger θ, green: RNoPE-SWA', { a: 'start', z: 18, b: 600, c: 'mute' });
  evid({ part: 'p2', sub: 'Rope to NoPE: evidence', short: 'RNoPE',
    title: 'Alternation with windowed RoPE layers lifted\n**RULER 256K from 57.1 to 74.8**',
    foot: foot(paper('Rope to Nope and Back Again', 2025, '2501.18795') + '. Left Table 3 (exploration model, W 8192), right Table 6. Baseline θ is 1M at 32K · 8M at 128K. The final model size is not given in the paper.'),
    head: 'What improved in the exploration and final models?', fig: sv(40, 110, 520, 380, ne) + sv(600, 110, 540, 380, s),
    nar: [['e', 'Controlled comparison (8B · 750B tokens, 128K needles): RoPE 7.40, RoPE/NoPE alternation 8.04, SWA on RoPE layers (W 8192) <b class="g">9.56</b>. The final model (5T tokens) vs full-RoPE with larger θ: RULER 256K 57.1 → 74.8, short-context MMLU (SFT) 57.5 → 59.5'],
      ['l', 'Why the hybrid beats full attention is still largely unexplained, and NIAH-style tasks test only basic long-context ability. Pushing the ratio higher is an open problem']] });
}

/* ---------- PART 3 순환 + attention ---------- */
const NH8 = 'M-M-M-M*-M-M-M-M-M*-M-M-M-M-M*-M-M-M-M-M*-M-M-M-M-M-'.replace(/M/g, 'r').replace(/-/g, 'f').replace(/\*/g, 'n');
const N3S = 'MEMEMEM*EMEMEMEM*EMEMEMEM*EMEMEMEMEM*EMEMEMEMEM*EMEMEMEMEM*EMEMEMEMEM*EMEMEMEM*EMEMEMEME'.replace(/M/g, 'r').replace(/E/g, 'f').replace(/\*/g, 'n');
mapSlide(MAPCFG, 'p3', 3, 'The recurrent branch made R layers Mamba\nand cut **attention to 1/8 of layers or less**', 'Recurrent map');
{
  const fig = sv(1110, 96, 530, 480, stack(150, 50, 90, 370, 'rrrrnrrr'.repeat(4), { lab: 'Jamba', sub: '32 layers' }) + legend(300, 200, ['r', 'n']));
  drv({ part: 'p3', sub: 'Jamba: derivation', short: 'Jamba derivation', steps: 2,
    title: 'Transformers stuck on KV, Mamba on quality,\nso **only 1 in 8 layers stayed attention**',
    head: 'What if most Transformer layers become Mamba?',
    rows: [[tex(String.raw`M_\ell = \mathrm{Attn}\qquad (\text{all } \ell)`), 0, 110],
      [tex(String.raw`\text{Jamba: } M_\ell = \mathrm{Attn}\ \ (\ell \bmod 8 = 5),\ \ \class{g}{\text{Mamba}}\ \ (\text{otherwise})`), 1, 120],
      [tex(String.raw`\mathrm{FFN}_\ell = \mathrm{MoE}\ (\ell\ \text{even}),\ \ L = 32 = 4 \times 8,\ \ \text{no positional encoding}`), 2, 120]],
    z: 27, top: 96, fig, cues: [],
    nar: [['p', 'At long context a Transformer is limited by KV cache size and computes over the full context per token, so throughput is low. Mamba trails a same-size Transformer in quality. Earlier hybrids were small'],
      ['i', 'Attention in just 1 of 8 layers is enough for in-context learning (induction-style copying), and making the rest Mamba cuts KV and throughput costs']],
    foot: foot(paper('Jamba', 2024, '2403.19887') + '. Layer indices start at 1 (config attn_layer_offset 4 · period 8, expert_layer_period 2). KV layers 1/8 on the cost card = 4/32.') });
}
{
  /* 8층 예시 스택(아래가 layer 1). After는 Jamba 구성(attention 1 : Mamba 7, ℓ mod 8 = 5) */
  const fig = (types, kv, l1, l2, lc) => T(24, 30, 'one 8-layer block (layer 1 at the bottom)', { a: 'start', z: 18, b: 600, c: 'mute' })
    + stack(60, 50, 90, 220, types, { tag: (i) => types[i] === 'n' ? '1 attention layer' : i === 0 ? 'Mamba' : '' })
    + T(400, 110, 'layers that keep KV', { a: 'start', z: 18, b: 600, c: 'mute' }) + T(400, 160, kv, { a: 'start', z: 40, b: 800, c: lc })
    + T(400, 200, 'the rest hold a fixed-size state', { a: 'start', z: 17, b: 600, c: 'mute' })
    + T(24, 312, l1, { a: 'start', z: 21, b: 800, c: lc }) + T(24, 350, l2, { a: 'start', z: 18, b: 600, c: 'mute' });
  principle({ part: 'p3', sub: 'Jamba: pure Mamba compared', short: 'Jamba compare', labs: ['Before', 'After', 'Unchanged'],
    title: 'Mixing attention layers into pure Mamba\n**lifts IMDB in-context learning from 48.8 to 90.9**', metric: 'IMDB ICL (higher is better)',
    B: { h: 'Pure Mamba: every layer a fixed state', fig: fig('rrrrrrrr', '0 / 8', 'no KV, so no way to fetch earlier pairs again', 'fails to follow the answer format (Positive/Negative)', 'amber'), v: 48.8, t: '48.8' },
    A: { h: 'Jamba hybrid: 1 attention layer in 8', fig: fig('rrrrnrrr', '1 / 8', 'one attention layer does induction-style copying', 'the other 7 are Mamba, so KV and throughput costs stay low', 'g'), v: 90.9, t: '90.9' },
    keep: 'Same 1.3B · 250B-token training and IMDB eval; only some Mamba layers became attention',
    foot: foot(paper('Jamba', 2024, '2403.19887') + ' Table 6 (1.3B · 250B tokens). The stack is drawn with the Jamba layout (1 : 7, attention without position encoding) as an illustration. Bars: IMDB from the same table. Bars start at 0. The attention-only model in the same table scores 84.1.') });
}
{
  const im = T(0, 20, 'IMDB in-context learning (1.3B)', { a: 'start', z: 20, b: 800 }) + [['Attention', 84.1], ['Mamba', 48.8], ['Jamba hybrid', 90.9]].map((r, i) => hbar(0, 50 + i * 86, 170, 290, r[0], r[1] / 100, r[1].toFixed(1), i === 2 ? NEW : 'var(--soft2)', i === 2)).join('');
  const kv = T(0, 20, 'KV cache at 256K context (16-bit)', { a: 'start', z: 20, b: 800 }) + [['LLAMA-2 6.7B', 128], ['Mixtral 8x7B', 32], ['Jamba', 4]].map((r, i) => hbar(0, 50 + i * 86, 190, 290, r[0], r[1] / 128, r[1] + ' GB', i === 2 ? NEW : 'var(--soft2)', i === 2)).join('');
  evid({ part: 'p3', sub: 'Jamba: evidence', short: 'Jamba',
    title: '1:3 and 1:7 matched in quality, so 1:7 was chosen,\nand **256K KV is 1/8 of Mixtral’s**',
    foot: foot(paper('Jamba', 2024, '2403.19887') + '. Left Table 6, right Table 1, ratio comparison Table 4. 1/8 = 4 GB / 32 GB.'),
    head: 'Does ICL work with 1/8 attention, and how much KV is saved?', fig: sv(40, 120, 520, 330, im) + sv(600, 120, 540, 330, kv),
    nar: [['e', 'Controlled comparison (1.3B · 250B tokens): average score Attn 36.4, Mamba 36.1, both 1:3 and 1:7 at 37.2, so the more efficient 1:7 was chosen. IMDB ICL: Mamba 48.8, hybrid <b class="g">90.9</b>; pure Mamba fails to follow the answer format'],
      ['l', 'How ICL emerges at large scale is left as future work, and ablations go up to 1.3B · 250B tokens and 7B · 50B tokens']] });
}
{
  const fig = sv(1110, 96, 530, 480, stack(150, 50, 90, 370, NH8, { lab: 'Nemotron-H', sub: '8B, 52 layers' }) + legend(290, 170, ['r', 'n', 'f']));
  drv({ part: 'p3', sub: 'Nemotron-H: derivation', short: 'NH derivation', steps: 2,
    title: 'Inference-time scaling hit attention cost,\nso **only 8% stayed attention**, spread out',
    head: 'How many attention layers to keep, and where?',
    rows: [[tex(String.raw`M_\ell = \mathrm{Attn}\qquad (\text{all } \ell)`), 0, 110],
      [tex(String.raw`\text{8B: } |\mathcal{G}| = \class{g}{4}\ \text{of}\ 52\ \ (\text{Mamba-2 } 24,\ \mathrm{FFN}\ 24),\ \ \text{11 layers apart}`), 1, 120],
      [tex(String.raw`\text{56B: } |\mathcal{G}| = \class{g}{10}\ \text{of}\ 118,\quad A = \class{g}{\text{NoPE}}\ \ (\text{no positional encoding})`), 2, 120]],
    z: 27, top: 96, fig, cues: [cue('Layer count', 'Nemotron counts the FFN as a layer too')],
    nar: [['p', 'Under inference-time scaling, self-attention compute and KV grow linearly with each generated token, so attention layers cap model intelligence. Jamba is cited only as evidence that hybrids are competitive'],
      ['i', 'Keeping only about 8% attention, evenly spread, cuts inference cost at equal accuracy. Count and position follow Waleffe et al. 2024 without ablation']],
    foot: foot(paper('Nemotron-H', 2025, '2504.03624') + '. Layer positions from the HF config (hybrid_override_pattern). 4/52 on the cost card is the share of layers that hold KV.') });
}
{
  const R = [['Metric', 'Nemotron-T-8B (Transformer)', 'Nemotron-H-8B'], ['MMLU-Pro', '41.4', '44.0'], ['MMLU', '73.2', '72.8'], ['15 tasks', 'baseline', 'ahead on 7, within 1 pt on 4']];
  const tp = T(0, 20, 'Throughput (input 65,536 · output 1,024, H100)', { a: 'start', z: 20, b: 800 }) + hbar(0, 50, 230, 600, 'vs Llama-3.1-8B', 1, '3×', NEW, 1) + hbar(0, 110, 230, 600, 'vs Qwen-2.5-7B', .6, '1.8×', NEW, 1);
  slides.push({ part: 'p3', sub: 'Nemotron-H: evidence', short: 'NH evidence',
    title: 'Against a Transformer on the same data, it was\n**ahead on 7 of 15 tasks**', cues: [],
    foot: foot(paper('Nemotron-H', 2025, '2504.03624') + ' §2.5 Table 5, §2.6 Fig. 7. Bar length is proportional to the multiple.'),
    body: table(120, 352, [300, 420, 400], R, 78, 20, (i, j) => j === 2 && i > 0 && i !== 2, .2)
      + cardS({ x: 120, y: 708, w: 1160, h: 232, d: .3, cls: 'gl' }, sv(30, 30, 1100, 180, tp))
      + NC(1325, 352, 475, 588, [['e', 'Controlled comparison (same data; Nemotron-T-8B is a 32-layer Transformer · RoPE): ahead on 7 of 15 tasks and within 1 point on 4. Throughput baselines ran on vLLM, a different framework'],
        ['l', 'The paper has no limitations section and does not ablate attention count or position']]) });
}
{
  const fig = (h) => sv(40, 74, 1600, h - 84, hstack(330, 6, 1240, 30, NH8, 'Nemotron-H-8B', '52 layers, attn 4') + hstack(330, 60, 1240, 30, N3S, 'Nemotron 3 Super', '88 layers, attn 8', 1)
    + legendH(330, 116, ['r', 'n', 'f']));
  solo({ part: 'p3', sub: 'Nemotron 3', short: 'Nemotron 3',
    title: 'Nemotron 3 kept the attention layout\nand **swapped the FFN for LatentMoE**',
    foot: foot(paper('Nemotron 3 Super', 2026, '2604.12374') + ' · Nemotron 3 white paper arXiv:2512.20856 · Nano arXiv:2512.20848 · Ultra arXiv:2606.15007. Super is 120.6B (12.7B active), Mamba-2 40 · LatentMoE 40 · attention 8 (GQA), 2 MTP heads.'),
    head: 'Layer stack (layer 1 on the left)', fig,
    nar: [['p', '<b class="am">No motivation in the paper</b>: it skips where Nemotron-H was stuck. MoE replaced the FFN for higher accuracy with fewer active parameters; LatentMoE targets expert bandwidth and all-to-all in standard MoE'],
      ['i', 'LatentMoE shrinks hidden d to ℓ = 1024 and spends the savings on more experts (512) and top-K (22). Attention stays without positional encoding (NoPE); pretraining uses NVFP4'],
      ['e', 'Controlled comparison (LatentMoE vs standard MoE, ~8B active, ~73B total, 1T tokens): MMLU-Pro 48.30 → <b class="g">52.87</b>; none for attention layout. Throughput up to 2.2× GPT-OSS-120B (B200, 8K in, 64K out, precisions differ)'],
      ['l', 'Under NVFP4, zero gradients in expert layers rise to 7% of parameters; Ultra diverged twice in pretraining; on prefill-heavy loads throughput is below Qwen3.5-397B']] });
}

/* ---------- PART 4 linear + softmax ---------- */
mapSlide(MAPCFG, 'p4', 4, 'The linear branch made R layers linear\nand gave global layers **a gate, NoPE or sparsity**', 'Linear map');
{
  const fig = sv(1110, 96, 530, 480, stack(150, 50, 90, 370, 'rrrrrrra'.repeat(10), { lab: 'MiniMax-01', sub: '80 layers' }) + legend(290, 200, ['r', 'a']));
  drv({ part: 'p4', sub: 'MiniMax-01: derivation', short: 'MiniMax derivation', steps: 2,
    title: 'Lightning alone is weak at retrieval,\nso **every 8th layer is softmax**',
    head: 'How to fix the retrieval weakness of Lightning attention alone?',
    rows: [[tex(String.raw`M_\ell = \text{Lightning}\qquad (\text{all } \ell)`), 0, 110],
      [tex(String.raw`\text{MiniMax-01: } \mathcal{G} = \{8, 16, \dots, 80\},\ \ R = \class{g}{\text{Lightning}},\ \ L = 80`), 1, 120],
      [tex(String.raw`A = \text{GQA},\ \ \text{RoPE on only } \class{g}{1/2}\text{ of head dim},\ \ \text{training context 1M}`), 2, 120]],
    z: 27, top: 96, fig, cues: [],
    nar: [['p', 'Softmax compute grows with the square of length, so cost outpaces hardware growth. Lightning alone has limited retrieval and is unfit for LLMs'],
      ['i', 'Lightning matches softmax in language modeling and is weak only at retrieval, so one softmax layer every 8 layers restores retrieval']],
    foot: foot(paper('MiniMax-01', 2025, '2501.08313') + '. Layer indices start at 1 (the paper: "one softmax block after every 7 transnormer blocks"). 456B (45.9B active). 4M context is vanilla NIAH extrapolation.') });
}
{
  const nb = (y, lab, w, wt, l) => T(0, y, lab, { a: 'start', z: 19, b: 800 })
    + T(0, y + 40, 'hybrid-window', { a: 'start', z: 16, b: 600, c: 'mute' }) + '<rect x="170" y="' + (y + 14) + '" width="' + (w * 3.8).toFixed(1) + '" height="34" rx="5" style="fill:var(--soft2)"/>' + T(182 + w * 3.8, y + 40, wt, { a: 'start', z: 19, b: 600 })
    + T(0, y + 84, 'hybrid-lightning', { a: 'start', z: 16, b: 700, c: 'g' }) + '<rect x="170" y="' + (y + 58) + '" width="' + (l * 3.8).toFixed(1) + '" height="34" rx="5" style="fill:var(--g)"/>' + T(182 + l * 3.8, y + 84, l.toFixed(1), { a: 'start', z: 19, b: 800, c: 'g' });
  const a = T(0, 20, 'NIAH: vs SWA hybrid at the same speed', { a: 'start', z: 20, b: 800 }) + nb(70, '1B', 53.9, '25.7~53.9', 95.7) + nb(200, '3B', 57.9, '40.9~57.9', 98.0);
  const b = T(0, 20, 'NIAH (1B): changing only the linear type', { a: 'start', z: 20, b: 800 }) + [['cosformer2', 43.6], ['HGRN2', 91.8], ['Lightning', 95.7]].map((r, i) => hbar(0, 60 + i * 86, 150, 300, r[0], r[1] / 100, r[1].toFixed(1), i === 2 ? NEW : 'var(--soft2)', i === 2)).join('');
  evid({ part: 'p4', sub: 'MiniMax-01: evidence', short: 'MiniMax evidence',
    title: 'At equal speed the SWA hybrid scored NIAH 25.7–53.9\nand **the Lightning hybrid 95.7**',
    foot: foot(paper('MiniMax-01', 2025, '2501.08313') + '. Left Table 4 (range over windows 256–1024; bars show the maximum), right Table 3.'),
    head: 'What should be paired with 1/8 softmax?', fig: sv(40, 110, 560, 380, a) + sv(640, 110, 500, 380, b),
    nar: [['e', 'Controlled comparison (same speed, SWA window 256–1024): NIAH at 1B is hybrid-window 25.7–53.9 vs hybrid-lightning <b class="g">95.7</b>, at 3B 40.9–57.9 vs 98.0. The 7:1 ratio comparison is said to be on small models, with no numbers'],
      ['l', 'The model still keeps 1/8 softmax layers, and the paper notes its long-context evaluation leans on synthetic tasks']] });
}
/* MiniMax-M2: 통념을 뒤집은 논문이라 단독 통념 장을 둔다. 통념은 일반 통념이 아니라 MiniMax-01 자신의 판단이다 */
{
  const hl700 = (t) => '<div class="abs" style="left:30px;width:700px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
  const blk = (y, lab, c, txt) => inner(30, y, 700, 18, lab, 'b8 ' + c) + inner(30, y + 30, 700, 19, txt, 'b5');
  const left = blk(80, 'Source of the belief: MiniMax-01’s own judgment', 'am', '01 §7 says it challenges the belief that modern LLMs must be built on traditional attention; M2 §2.2.2 recalls that 01’s hybrid looked equal to full on MMLU · BBH · MATH · LongBench')
    + hl700(222) + blk(242, 'Counterexample: a deficit that showed up at scale', 'g', '"At larger scale, clear deficits in complex multi-hop reasoning emerged."')
    + hl700(384) + blk(404, 'What was compared with numbers: a continually pretrained hybrid SWA', 'g', 'The linear hybrid’s deficit is described only as an observation, with no numbers. SWA vs full numbers are on the next slide');
  const st = stack(40, 60, 70, 340, 'rrrrrrra'.repeat(10), { lab: 'MiniMax-01', sub: '80 layers' }) + stack(220, 60, 70, 340, 'a'.repeat(62), { lab: 'MiniMax-M2', sub: '62 layers', labC: 'amber' }) + legend(20, 420, ['r', 'a'], 28);
  slides.push({ part: 'p4', sub: 'MiniMax-M2: belief and counterexample', short: 'M2 belief',
    title: 'Belief: if it matches full on benchmarks, a hybrid is enough\n→ Paper: **a multi-hop deficit appeared at scale**', cues: [],
    foot: foot(paper('The MiniMax-M2 Series', 2026, '2605.26494') + ' §2.2.2 · ' + paper('MiniMax-01', 2025, '2501.08313') + ' §7. M2 is 229.9B (9.8B active), GQA (48 query · 8 KV).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'Whose judgment was overturned, and by what?' }, left + sv(800, 90, 360, 500, st))
      + NC(1325, 352, 475, 588, [['p', '01’s hybrid looked equal to full on standard benchmarks, but a multi-hop reasoning deficit appeared at scale that proxy metrics failed to catch in advance. The paper calls reliably measuring quality loss the core difficulty'],
        ['i', 'No efficient attention variant reliably matched full attention quality in production. As long as quality loss cannot be measured, it chooses <b class="am">full attention in all 62 layers</b>']]) });
}
{
  const R = [['RULER 32K CWE', 99.0, 99.0], ['RULER 128K CWE', 90.0, 72.0], ['RULER 128K MQ', 99.0, 93.0]];
  let s = B(0, 0, 24, 20, 'var(--ink)', 'var(--ink)', 4) + T(34, 17, 'full attention', { a: 'start', z: 18, b: 700 }) + B(220, 0, 24, 20, SUB, SUB, 4) + T(254, 17, 'hybrid SWA', { a: 'start', z: 18, b: 700, c: 'amber' });
  R.forEach((r, i) => { const y = 64 + i * 130;
    s += T(0, y - 10, r[0], { a: 'start', z: 20, b: 800 })
      + '<rect x="0" y="' + y + '" width="' + (r[1] * 5).toFixed(1) + '" height="38" rx="5" style="fill:var(--ink);fill-opacity:.82"/>' + T(r[1] * 5 + 12, y + 27, r[1].toFixed(1), { a: 'start', z: 20, b: 600 })
      + '<rect x="0" y="' + (y + 46) + '" width="' + (r[2] * 5).toFixed(1) + '" height="38" rx="5" style="fill:var(--amber)"/>' + T(r[2] * 5 + 12, y + 73, r[2].toFixed(1), { a: 'start', z: 20, b: 800, c: r[2] < r[1] ? 'amber' : 'ink' }); });
  const infra = inner(660, 90, 480, 18, 'A separate reason, unrelated to the SWA test', 'b8 m') + inner(660, 124, 480, 19, 'Linear · sparse attention infrastructure is immature: memory-bound even in training, sensitive to low-precision storage, no native prefix caching, and unclear speculative decoding integration', 'b5');
  evid({ part: 'p4', sub: 'MiniMax-M2: evidence', short: 'M2',
    title: 'The continually pretrained hybrid SWA dropped\n**128K CWE from 90.0 to 72.0**',
    foot: foot(paper('The MiniMax-M2 Series', 2026, '2605.26494') + ' §2.2.2, Table 2 (pretraining) · Table 3 (after SFT).'),
    head: 'Pretraining stage: what happens as context grows?', fig: sv(40, 110, 580, 420, s) + '<div class="abs" style="left:630px;top:90px;bottom:40px;border-left:1.5px solid var(--line)"></div>' + infra,
    nar: [['e', 'Controlled comparison (continued pretraining from M2 attention layers over hundreds of billions to trillions of tokens; SWA setup undisclosed): RULER 32K CWE 99.0 vs 99.0, 128K CWE 90.0 vs <b class="am">72.0</b>, MMLU 85.5 vs 85.6. After SFT, SWA falls far behind on tasks beyond 32K'],
      ['l', 'The paper expects sub-quadratic attention to matter again as context grows and GPU compute growth slows, and says it will invest in long-context data · evaluation · infrastructure']] });
}
{
  const fl = [[tex(String.raw`x_t`), 0], ['SDPA', 0], [tex(String.raw`\odot\ \sigma(x_t W_\theta)`), 1], [tex(String.raw`W_O \to o_t`), 0]];
  const flow = fl.map((p, i) => { const y = 20 + i * 100, g = p[1];
    return B(60, y, 300, 56, g ? NEW : 'var(--soft2)', g ? 'var(--gs)' : 'var(--soft)', 8) + ML(210, y + 36, [p[0]], { z: 21, c: g ? 'g' : 'ink' }) + (i < fl.length - 1 ? AR(210, y + 56, 210, y + 100, 'var(--mute)', 2.5) : ''); }).join('')
    + L(60, 48, 30, 48, 'stroke:var(--g);stroke-width:2.5') + L(30, 48, 30, 248, 'stroke:var(--g);stroke-width:2.5') + AR(30, 248, 60, 248, NEW, 2.5) + T(20, 154, 'query', { z: 16, b: 700, c: 'g', a: 'end' });
  drv({ part: 'p4', sub: 'Gated Attention: derivation', short: 'Gated derivation', steps: 2,
    title: 'Softmax output is low-rank and sink-heavy,\nso **the SDPA output gets a sigmoid gate**',
    head: 'What if the softmax attention output is gated?',
    rows: [[tex(String.raw`o_t = \Big(\textstyle\sum_s \mathrm{softmax}_s\big(\class{dl_1_d}{q_t^\top} \class{dl_d_1}{k_s} / \sqrt{d}\big)\, v_s\Big)\, W_O`), 0, 110],
      [tex(String.raw`o_t = \Big(\underbrace{\textstyle\sum_s \mathrm{softmax}_s(\cdot)\, v_s}_{\text{SDPA output}} \;\odot\; \class{g}{\sigma(x_t W_\theta)}\Big)\, W_O`), 1, 160],
      [tex(String.raw`\class{g}{\sigma(x_t W_\theta)} \in (0, 1):\ \ \underbrace{\text{query-dependent · per head}}_{\text{mean 0.116, mostly near 0}}`), 2, 150]],
    z: 27, top: 96, fig: sv(1160, 120, 440, 420, flow), nlw: 680, cues: [],
    nar: [['p', tex(String.raw`W_V`) + ' and ' + tex(String.raw`W_O`) + ' collapse into one low-rank linear map (weaker still with GQA). The baseline gives the first token 46.7% of attention on layer average, and massive activations reach 1053'],
      ['i', 'Gating the SDPA output with a sigmoid adds nonlinearity between ' + tex(String.raw`W_V`) + ' and ' + tex(String.raw`W_O`) + ', raising expressiveness, and the query-dependent sparse gate filters irrelevant context so the sink disappears']],
    foot: foot(paper('Gated Attention for Large Language Models', 2025, '2505.06708') + '. ' + tex(String.raw`x_t`) + ': normalized input hidden state; 0.116 is the mean gate score in Table 4.') });
}
{
  /* 위: 출력 쪽 계산 순서(같은 좌표, Before는 게이트 자리가 비어 있음). 가운데: sink와 M-Act 막대(Table 4, 같은 축척) */
  const flow = (on) => B(24, 46, 200, 52, 'var(--soft2)', 'var(--card)', 8) + T(124, 79, 'SDPA output', { z: 19, b: 700 }) + AR(224, 72, 259, 72, 'var(--mute)', 2)
    + (on ? B(260, 46, 220, 52, NEW, 'var(--gs)', 8) + ML(370, 80, [tex(String.raw`\odot\ \sigma(x_t W_\theta)`)], { z: 19, c: 'g' }) : kc(260, 46, 220, 52, 'x') + T(370, 79, 'no gate', { z: 17, b: 600, c: 'mute' }))
    + AR(480, 72, 519, 72, 'var(--mute)', 2) + B(520, 46, 120, 52, 'var(--soft2)', 'var(--card)', 8) + ML(580, 80, [tex(String.raw`W_O`)], { z: 19 }) + AR(640, 72, 679, 72, 'var(--mute)', 2) + ML(706, 80, [tex(String.raw`o_t`)], { z: 19 });
  const mb = (y, lab, v, mx, t, c) => T(24, y, lab, { a: 'start', z: 17, b: 600, c: 'mute' }) + '<rect x="24" y="' + (y + 12) + '" width="' + Math.max(4, v / mx * 520).toFixed(1) + '" height="26" rx="4" style="fill:' + c + '"/>'
    + T(36 + Math.max(4, v / mx * 520), y + 32, t, { a: 'start', z: 20, b: 800 });
  const fig = (on, l1, l2, lc) => flow(on) + mb(146, 'attention on the first token (layer mean)', on ? 4.8 : 46.7, 50, on ? '4.8%' : '46.7%', on ? NEW : SUB)
    + mb(218, 'max hidden activation (M-Act)', on ? 94 : 1053, 1100, on ? '94' : '1053', on ? NEW : SUB)
    + ML(24, 316, l1, { a: 'start', z: 21, b: 800, c: lc }) + ML(24, 354, l2, { a: 'start', z: 18, b: 600, c: 'mute' });
  principle({ part: 'p4', sub: 'Gated Attention: gate compared', short: 'Gated compare', labs: ['Before', 'After', 'Unchanged'],
    title: 'Multiplying the SDPA output by a sigmoid gate\n**lowers mean PPL from 6.026 to 5.761**', metric: 'mean PPL (lower is better)',
    B: { h: 'baseline: SDPA output goes straight to ' + tex(String.raw`W_O`), fig: fig(0, ['the first token pulls in attention as a sink'], [tex(String.raw`W_V`), ' and ', tex(String.raw`W_O`), ' collapse into one low-rank linear map'], 'amber'), v: 6.026, t: '6.026' },
    A: { h: 'Gated Attention: SDPA output × ' + tex(String.raw`\sigma(x_t W_\theta)`), fig: fig(1, ['a sparse query-dependent gate filters irrelevant context'], ['nonlinearity between ', tex(String.raw`W_V`), ' and ', tex(String.raw`W_O`), ', mean gate 0.116'], 'g'), v: 5.761, t: '5.761' },
    keep: '15A2B MoE · 400B tokens · context 4096; only the SDPA output gate was added, all else the same',
    foot: foot(paper('Gated Attention for Large Language Models', 2025, '2505.06708') + '. Bars: PPL from Table 1 (15A2B MoE, 400B tokens). Bars start at 0. The sink and M-Act bars in the figure and the mean gate 0.116 are from Table 4. In Table 1, a gate after the value scores 5.820 and the control with 4 more experts (+400M) 5.964.') });
}
{
  const sink = pair(20, 'Attention on the first token (layer avg)', 46.7, 4.8, '46.7%', '4.8%', 50, 330, 'baseline', 'gate') + pair(200, 'Max hidden activation (M-Act)', 1053, 94, '1053', '94', 1100, 330, 'baseline', 'gate');
  const P = [['baseline', 6.026], ['gate on SDPA output', 5.761], ['gate after value', 5.820], ['4 more experts (+400M)', 5.964]];
  const ppl = T(0, 20, 'Average PPL (lower is better, bars start at 5.6)', { a: 'start', z: 19, b: 800 }) + P.map((p, i) => hbar(0, 50 + i * 76, 250, 260, p[0], (p[1] - 5.6) / .45, p[1].toFixed(3), i === 1 ? NEW : 'var(--soft2)', i === 1)).join('');
  evid({ part: 'p4', sub: 'Gated Attention: evidence', short: 'Gated',
    title: 'Of five gate positions, the SDPA output\n**cut PPL the most, from 6.026 to 5.761**',
    foot: foot(paper('Gated Attention for Large Language Models', 2025, '2505.06708') + '. Left Table 4, right Table 1 (15A2B MoE, 400B tokens), RULER from Table 5.'),
    head: 'How much does the gate change sink and PPL?', fig: sv(40, 110, 520, 400, sink) + sv(600, 110, 540, 400, ppl),
    nar: [['e', 'Controlled comparison (15A2B MoE, 400B tokens, context 4096): PPL baseline 6.026, SDPA output gate <b class="g">5.761</b>, a control with 400M more parameters 5.964. MMLU 58.79 → 60.82. RULER 128K 31.65 → 58.82 is for a 3.5T-token model continually trained at 32K and extended with YaRN; within 32K it is 79.50 → 79.77'],
      ['l', 'How nonlinearity affects attention dynamics is less understood, and there is no theory of how sinks affect length generalization. The paper does not cover hybrids']] });
}
{
  const fig = sv(1110, 96, 530, 480, stack(150, 50, 90, 370, 'rrrs'.repeat(12), { lab: 'Qwen3-Next', sub: '48 layers' }) + legend(290, 200, ['r', 's']));
  drv({ part: 'p4', sub: 'Qwen3-Next: derivation', short: 'QN derivation', steps: 2,
    title: 'Scaling context and parameters efficiently:\n**gated attention after every 3 GDN layers**',
    head: 'What if one gated attention layer follows every 3 GDN layers?',
    rows: [[tex(String.raw`M_\ell = \mathrm{Attn}\qquad (\text{all } \ell)`), 0, 110],
      [tex(String.raw`R = \class{g}{\text{GDN}},\ \ r = \class{g}{3},\ \ A = \class{g}{\text{Gated Attn}}\ \ (\text{RoPE on } 1/4 \text{ of dims})`), 1, 120],
      [tex(String.raw`L = 48 = 12 \times (3\ \text{GDN} + 1\ \text{Gated Attn}),\ \ \text{80B-A3B}`), 2, 120]],
    z: 27, top: 96, fig, cues: [],
    nar: [['p', 'Training and inference must stay efficient as context length and total parameters grow together. Linear attention is fast but weak at recall; standard attention is costly and slow at inference. No earlier hybrid is named as the problem'],
      ['i', 'Claims GDN beats SWA · Mamba-2 at in-context learning, and mixing GDN and standard attention 3:1 beats any single architecture (controlled setup undisclosed)']],
    foot: foot(ref('Qwen3-Next blog', 'https://qwen.ai/blog?id=4074cca80393150c248e508aa62983f9cb7d27cd') + ' · HF model card Qwen3-Next-80B-A3B (no arXiv report). KV layers 1/4 on the cost card = 12/48.') });
}
{
  const s = T(0, 20, 'Training GPU hours', { a: 'start', z: 20, b: 800 }) + hbar(0, 50, 260, 700, 'Qwen3-32B', 1, '100%', 'var(--soft2)') + hbar(0, 110, 260, 700, 'Qwen3-Next-80B-A3B', .093, '9.3%', NEW, 1)
    + L(0, 200, 1080, 200) + T(0, 246, 'Inference throughput (vs Qwen3-32B)', { a: 'start', z: 20, b: 800 }) + T(0, 296, 'context over 32K', { a: 'start', z: 19, b: 600 }) + T(260, 300, 'prefill · decode both 10×+', { a: 'start', z: 30, b: 800, c: 'g' })
    + T(0, 350, 'Hardware and batch settings not disclosed', { a: 'start', z: 18, b: 600, c: 'mute' });
  evid({ part: 'p4', sub: 'Qwen3-Next: evidence', short: 'QN evidence',
    title: 'Without a controlled comparison, it reported\n**training GPU time at 9.3% of Qwen3-32B**',
    foot: foot(ref('Qwen3-Next blog', 'https://qwen.ai/blog?id=4074cca80393150c248e508aa62983f9cb7d27cd') + ' (Training cost · Inference sections), HF model card Qwen3-Next-80B-A3B. 15T tokens.'),
    head: 'Headline numbers from the blog', fig: sv(40, 110, 1100, 380, s),
    nar: [['e', '<b class="am">No controlled comparison</b>. "GDN beats SWA · Mamba-2" and "3:1 beats a single architecture" are said to come from systematic experiments, with no size · tokens · numbers. Headlines: 9.3% training GPU hours and 10×+ throughput beyond 32K'],
      ['l', 'The blog states no limits. The HF card only says static YaRN may affect short-text performance']] });
}
{
  const R = [['Model', 'Layout', 'Global layers', 'KV per token', '262K KV'],
    ['Qwen3-Next-80B-A3B', '12 × (3 GDN + 1)', 'gated 12, KV head 2', '24,576 B', '6.0 GiB'],
    ['Qwen3.5-397B-A17B', '15 × (3 GDN + 1)', 'gated 15, KV head 2', '30,720 B', '7.5 GiB'],
    ['Qwen3.8-2.4T-A95B', '23 × (3 GDN + 1)', 'gated 23, KV head 4', '94,208 B', '23.0 GiB']];
  const bar = (r, i) => i ? r.slice(0, 4).concat('<span style="display:inline-block;vertical-align:-5px;width:' + (parseFloat(r[4]) / 23 * 230).toFixed(0) + 'px;height:24px;border-radius:4px;background:' + NEW + '"></span>&nbsp;&nbsp;' + r[4]) : r;
  const n = N4([['p', '<b class="am">No motivation in the source</b>: neither model card says what blocked the previous generation. The Qwen3.8 card only says it builds on the Qwen3.5 architecture'],
    ['i', '<b class="am">No motivation in the source</b>: the card’s "GDN and sparse MoE deliver high throughput" is a promotional line'],
    ['e', '<b class="am">No controlled comparison</b>. Tokens undisclosed. Beyond layers (60 → 92) and KV heads (2 → 4), hidden, Q heads, GDN V heads and expert width doubled; vision dropped'],
    ['l', 'The Flash-Next paper points out training instability in the Qwen3.5 architecture (183 spikes per 10k steps at 4× the optimal LR). The blog says KV memory access in Qwen3.5-family global layers grows a lot']]);
  slides.push({ part: 'p4', sub: 'Qwen3.5 → 3.8', short: 'Qwen3.5',
    title: 'Qwen3.5 · 3.8 gave no reason and scaled\n**the same 3:1 layout up to 2.4T**', cues: [],
    foot: foot('HF model cards Qwen3.5-397B-A17B · Qwen3.8-2.4T-A95B (no arXiv report). Computed in this deck (head_dim 256, BF16): KV per token ' + tex(String.raw`= 2 \cdot n_{\text{kv}} \cdot 256 \cdot 2\ \text{B} \times |\mathcal{G}|`) + ', 262K KV ' + tex(String.raw`= 262{,}144 \times`) + ' KV per token.'),
    body: table(120, 352, [380, 290, 340, 240, 390], R.map(bar), Math.floor((n.top - 372 - 24) / 4), 20, (i, j) => j === 4 && i > 0, .2) + n.html });
}
{
  const fig = sv(1110, 96, 530, 480, stack(150, 50, 90, 370, 'rrrq'.repeat(12), { lab: '3.8-Flash-Next', sub: '48 layers', labC: 'blue' }) + legend(290, 200, ['r', 'q']));
  drv({ part: 'p4', sub: 'Qwen3.8-Flash-Next: derivation', short: 'QF derivation', steps: 2,
    title: 'Stuck on global KV reads and indexer cost,\nso **the global layers became QSA**',
    head: 'What if the GDN hybrid’s global layers go sparse too?',
    rows: [[tex(String.raw`\text{Qwen3.5: } A = \text{Gated Attn (full)},\ \ r = 3`), 0, 110],
      [tex(String.raw`A = \class{g}{\text{QSA}}:\ \text{reads only } 512\ \text{4-token micro-blocks}\ (2{,}048\ \text{tokens})`), 1, 120],
      [tex(String.raw`\text{indexer: } O(n^2) \to \class{g}{O(n^2 / r)},\ \ L = 48 = 12 \times 4,\ \ \text{swapped in CPT}`), 2, 120]],
    z: 27, top: 96, fig, cues: [cue('Earlier deck', 'The QSA indexer and micro-block selection are in the Sparse Attention deck')],
    nar: [['p', 'Full attention grows quadratically in compute and linearly in KV; SWA passes out-of-window information only indirectly through depth; DSA keeps an O(n²) indexer cost. The blog says KV memory access in Qwen3.5-family global layers grows a lot'],
      ['i', 'Scoring with an indexer compressed into 4-token micro-blocks cuts both attention and indexer cost, and since it is independent per layer it fits a GDN hybrid']],
    foot: foot(paper('On the Design of Qwen3.8-Next Architecture', 2026, '2608.30320') + '. Layer count · KV heads from the HF model card Qwen3.8-Flash-Next, 125B-A6B. ' + tex(String.raw`r`) + ': indexer compression ratio.') });
}
{
  const a = T(0, 20, 'Global layers only: full vs QSA (Flash-Next)', { a: 'start', z: 20, b: 800 }) + pair(60, 'RULER 512K~1M', 90.08, 93.00, '90.08', '93.00', 100, 300, 'full', 'QSA') + pair(220, 'MRCR 1M', 20.71, 26.44, '20.71', '26.44', 100, 300, 'full', 'QSA');
  const b = T(0, 20, 'Average score: what to mix 3:1 (25B-A3B)', { a: 'start', z: 20, b: 800 }) + [['full everywhere', 49.87], ['SWA 3:1', 51.15], ['GDN 3:1', 53.81]].map((r, i) => hbar(0, 60 + i * 86, 150, 260, r[0], (r[1] - 45) / 10, r[1].toFixed(2), i === 2 ? NEW : 'var(--soft2)', i === 2)).join('')
    + T(0, 340, 'Bars start at 45', { a: 'start', z: 16, b: 500, c: 'mute' });
  evid({ part: 'p4', sub: 'Qwen3.8-Flash-Next: evidence', short: 'QF',
    title: 'Swapping only the global layers to QSA in the same model\nraised **1M MRCR from 20.71 to 26.44**',
    foot: foot(paper('On the Design of Qwen3.8-Next Architecture', 2026, '2608.30320') + '. Left Table 2 · 3, right Table 1 (4K 400B + 32K 80B tokens).'),
    head: 'Long-context quality when global layers go sparse?', fig: sv(40, 110, 560, 400, a) + sv(640, 110, 500, 400, b),
    nar: [['e', 'Controlled comparison (same Flash-Next, global layers only, full vs QSA): short-context average 75.9 → 76.8, RULER 512K–1M 90.08 → 93.00. The paper does not say whether full got the same CPT tokens. At 1M the attention module is 7.6× faster in prefill · 4.9× in decode (kernel measurement)'],
      ['l', 'QSA ablations were run only at 35B-A3B; NoPE had a high rate of endless generation after post-training; gaps among top settings may be within eval noise. The next bottleneck is evaluation throughput']] });
}
{
  const fig = sv(1110, 96, 530, 480, stack(150, 50, 90, 370, at(27, [4, 8, 12, 16, 20, 24, 27], 'n'), { lab: 'Kimi Linear', sub: '48B-A3B, 27 layers' }) + legend(290, 200, ['r', 'n']));
  drv({ part: 'p4', sub: 'Kimi Linear: derivation', short: 'Kimi derivation', steps: 2,
    title: 'Linear layers lagged on expressiveness,\nso **a NoPE MLA follows every 3 KDA layers**',
    head: 'What if one MLA follows every 3 KDA layers and MLA drops RoPE?',
    rows: [[tex(String.raw`M_\ell = \text{MLA (RoPE)}\qquad (\text{all } \ell)`), 0, 110],
      [tex(String.raw`\text{Kimi Linear: } R = \class{g}{\text{KDA}},\ \ A = \class{g}{\text{MLA, NoPE}},\ \ r = 3`), 1, 120],
      [tex(String.raw`\text{config: } \mathcal{G} = \{4, 8, \dots, 24, \class{g}{27}\},\ \ L = 27\ \ (\text{KDA } 20 : \text{MLA } 7)`), 2, 120]],
    z: 27, top: 96, fig, cues: [],
    nar: [['p', 'Linear attention lacks expressiveness and has trailed softmax in language modeling even at short context; earlier hybrids were small or under-evaluated. No specific hybrid is named'],
      ['i', 'KDA’s cumulative transition has the same form as RoPE’s cumulative rotation product, so KDA acts as a learned positional encoding. MLA is therefore NoPE, and context is extended without tuning the RoPE base']],
    foot: foot(paper('Kimi Linear', 2025, '2510.26692') + '. Positions from the HF config (full_attn_layers). The global last layer is only in the config, not stated in the paper. 75% on the cost card is the 1M value for 48B-A3B.') });
}
{
  const PR = [['0 : 1', 5.77], ['1 : 1', 5.66], ['3 : 1', 5.65], ['7 : 1', 5.70], ['15 : 1', 5.82]];
  const pr = PR.map((p, i) => { const h = (p[1] - 5.6) * 1400, x = 20 + i * 140, on = i === 2;
    return '<rect x="' + x + '" y="' + (320 - h).toFixed(1) + '" width="90" height="' + h.toFixed(1) + '" rx="5" style="fill:' + (on ? 'var(--g)' : 'var(--soft2)') + '"/>' + T(x + 45, 308 - h, p[1].toFixed(2), { z: 20, b: on ? 800 : 600, c: on ? 'g' : 'ink' }) + T(x + 45, 352, p[0], { z: 20, b: 700, c: on ? 'g' : 'ink' }); }).join('')
    + L(10, 321, 720, 321, 'stroke:var(--line);stroke-width:1.5') + T(20, 400, 'Valid PPL by KDA : MLA ratio (bars start at 5.6)', { a: 'start', z: 17, b: 500, c: 'mute' });
  const rp = [['RoPE', 78.8], ['NoPE', 84.3]].map((p, i) => { const h = (p[1] - 60) * 16, x = 60 + i * 200, on = i === 1;
    return '<rect x="' + x + '" y="' + (400 - h).toFixed(1) + '" width="130" height="' + h.toFixed(1) + '" rx="5" style="fill:' + (on ? 'var(--g)' : 'var(--soft2)') + '"/>' + T(x + 65, 388 - h, p[1].toFixed(1), { z: 22, b: on ? 800 : 600, c: on ? 'g' : 'ink' }) + T(x + 65, 434, p[0], { z: 20, b: 700, c: on ? 'g' : 'ink' }); }).join('')
    + L(20, 401, 440, 401, 'stroke:var(--line);stroke-width:1.5') + T(20, 474, 'RULER 128K by MLA position encoding (bars start at 60)', { a: 'start', z: 17, b: 500, c: 'mute' });
  evid({ part: 'p4', sub: 'Kimi Linear: belief and counterexample', short: 'Kimi',
    title: 'Belief: linear loses to softmax even at short context\n→ Paper: **a 3:1 hybrid beats MLA**',
    cues: [cue('Earlier deck', 'A belief slide built on the same table is in the Linear Attention / SSM deck')],
    foot: foot(paper('Kimi Linear', 2025, '2510.26692') + '. Left Table 1 (the valid set differs in distribution from training), right Table 5, MMLU-Pro from Table 2.'),
    head: 'What if the ratio and MLA position encoding change?', fig: svk(30, 110, 740, 480, .8, pr) + svk(640, 90, 480, 490, .95, rp),
    nar: [['e', 'Controlled comparison: ratio (16 layers, 653M active, 38.8B tokens, equal FLOPs) valid PPL 3:1 <b class="g">5.65</b>, 0:1 5.77, 15:1 5.82. At 48B-A3B · 1.4T tokens · same recipe: MMLU-Pro 51.0 vs MLA 47.2; RULER 128K NoPE 84.3 vs RoPE 78.8 · MLA 81.3'],
      ['l', 'No limitations section; a linear + sparse hybrid is named as future work. K3 points out that unbounded decay overflows in finite precision and that the diagonal tile is the in-chunk bottleneck']] });
}
{
  const fig = (h) => sv(40, 74, 1600, h - 84, hstack(330, 6, 1240, 30, at(27, [4, 8, 12, 16, 20, 24, 27], 'n'), 'Kimi Linear', '27 layers') + hstack(330, 60, 1240, 30, 'rrrm'.repeat(23) + 'm', 'Kimi K3', '93 layers', 1)
    + legendH(330, 116, ['r', 'n', 'm']));
  solo({ part: 'p4', sub: 'Kimi K3', short: 'K3',
    title: 'K3 kept Kimi Linear’s 3:1 without re-measuring\nand **added a decay floor and a global last layer**',
    foot: foot(paper('Kimi K3: Open Frontier Intelligence', 2026, '2607.24653') + '. 2.78T (104.2B active), 1M context, NoPE in every MLA layer.'),
    head: 'Layer stack (layer 1 on the left)', fig,
    nar: [['p', 'No problem with K2 (MLA in all layers) is stated; 1M-context agentic work and scale are the motivation. Issues named in Kimi Linear are kernel-side: BF16 overflow from unbounded decay, diagonal tile bottleneck'],
      ['i', 'KDA mixes long sequences, periodic Gated MLA handles global interaction, and a final MLA layer makes the last layer global. KDA decay floor ' + tex(String.raw`g_{\min} = -5`)],
      ['e', '<b class="am">No controlled comparison</b>: no attention-only ablation vs K2; 3:1 follows Kimi Linear. Headline: ~2.5× scaling efficiency over K2 (KDA · AttnRes · Stable LatentMoE · data · recipe combined)'],
      ['l', 'KDA state’s serial dependency clashes with wide GPU parallelism and resists rollback in speculative decoding, so it joins MLA KV’s paged pool']] });
}

/* ---------- PART 5 비율·위치 연구 ---------- */
mapSlide(MAPCFG, 'p5', 5, 'Ratio and position studies released no model;\nthey **varied the layer layout** and compared', 'Ratio · position map');
{
  const st = [['24 : 1', at(25, [25])], ['12 : 1', at(26, [13, 26])], ['6 : 1', at(28, [7, 14, 21, 28])], ['3 : 1', 'rrra'.repeat(7)]].map((p, i) => stack(40 + i * 200, 60, 70, 300, p[1], { lab: p[0], labC: i === 3 ? 'g' : 'ink' })).join('') + legendH(40, 380, ['r', 'a']);
  const txt = inner(30, 500, 1100, 20, '6 linear layer types × ratios (24 : 1 · 12 : 1 · 6 : 1 · 3 : 1 · pure) × 340M (20B tokens) · 1.3B (100B tokens), 72 models in total', 'b5 m');
  evid({ part: 'p5', sub: 'Ratio: Systematic Analysis', short: 'SA first',
    title: 'Existing hybrids picked linear layers arbitrarily\nand **set only the ratio, by short-text loss**',
    foot: foot(paper('A Systematic Analysis of Hybrid Linear Attention', 2025, '2507.06457') + '. fineweb-edu, evaluation context 4096. Stacks are ratio examples.'),
    head: 'What if linear layer type and ratio vary together?', fig: sv(150, 80, 900, 460, st) + txt,
    nar: [['p', 'Existing hybrids (Jamba · Hymba · MiniMax-01 · StripedHyena) ablated only the ratio and picked the linear layer fairly arbitrarily, implicitly assuming a layer strong alone is strong in a hybrid; the ratio, chosen by short-text loss, missed recall'],
      ['i', 'Hybrid quality is not predicted by the linear layer’s standalone performance, and the ratio mainly changes recall, not language modeling accuracy']] });
}
{
  const RC = [['pure linear', .256], ['24 : 1', .338], ['12 : 1', .340], ['6 : 1', .390], ['3 : 1', .397]];
  const yv = (v) => 360 - (v - .2) * 1400;
  const rc = RC.map((r, i) => { const x = 30 + i * 150, on = i > 2, h = 360 - yv(r[1]);
    return '<rect x="' + x + '" y="' + yv(r[1]).toFixed(1) + '" width="100" height="' + h.toFixed(1) + '" rx="5" style="fill:' + (on ? 'var(--g)' : 'var(--soft2)') + '"/>' + T(x + 50, yv(r[1]) - 12, r[1].toFixed(3), { z: 20, b: on ? 800 : 600, c: on ? 'g' : 'ink' }) + T(x + 50, 392, r[0], { z: 19, b: 700 }); }).join('')
    + L(20, yv(.42), 790, yv(.42), 'stroke:var(--ink);stroke-width:2;stroke-dasharray:8 6') + T(30, yv(.42) - 10, 'full attention ≈ 0.42', { a: 'start', z: 17, b: 700 })
    + L(20, 361, 790, 361, 'stroke:var(--line);stroke-width:1.5') + T(30, 440, 'linear : full ratio (bars start at 0.2)', { a: 'start', z: 16, b: 500, c: 'mute' });
  evid({ part: 'p5', sub: 'Ratio: evidence', short: 'Ratio',
    title: 'Recall rises with the share of full layers and\n**reaches 0.397 at 3:1**, close to full’s 0.42',
    foot: foot(paper('A Systematic Analysis of Hybrid Linear Attention', 2025, '2507.06457') + ' Table 7 (RULER recall averaged over DeltaNet · GatedDeltaNet · GLA · HGRN2; model size not given in the table). Full 0.42 is an approximate value from the text. LM accuracy from Table 6 (average of 6 types · two sizes).'),
    head: 'Recall by linear : full ratio', fig: sv(180, 90, 820, 470, rc),
    nar: [['e', 'Controlled comparison (ratio only): recall pure 0.256, 24:1 0.338, 6:1 0.390, 3:1 <b class="g">0.397</b>. LM accuracy is nearly flat at 0.476–0.480 across 3:1–24:1. GLA never reaches Transformer recall at any ratio, and the best standalone at 340M (GatedDeltaNet) differs from the best hybrid (HGRN2 6:1)'],
      ['l', 'Covers only ≤1.3B, context 4096 and block-level mixing; 10B+ · 128K · instruction tuning remain open. The three properties said to drive recall are observations without ablation']] });
}
{
  const P = [[1, 2.771], [2, 2.754], [3, 2.748], [4, 2.742], [7, 2.741], [9, 2.740], [11, 2.741], [12, 2.746]];
  const xp = (p) => 60 + (p - 1) * 66;
  const fig = (h) => { const ah = h - 160, yp = (v) => 24 + (2.775 - v) * ah / .037, ax = ah + 44; let s = L(50, yp(2.758), 900, yp(2.758), 'stroke:var(--amber);stroke-width:2;stroke-dasharray:8 6') + T(1120, yp(2.758) - 8, 'pure Mamba 2.758', { a: 'end', z: 17, b: 700, c: 'amber' })
      + L(50, yp(2.750), 900, yp(2.750), 'stroke:var(--ink);stroke-width:2;stroke-dasharray:3 5') + T(1120, yp(2.750) + 22, 'pure Transformer 2.750', { a: 'end', z: 17, b: 700 });
    s += '<polyline points="' + P.map((p) => xp(p[0]) + ',' + yp(p[1]).toFixed(1)).join(' ') + '" style="fill:none;stroke:var(--mute);stroke-width:2"/>';
    s += P.map((p) => { const bad = p[0] <= 2, on = p[0] >= 4; return '<circle cx="' + xp(p[0]) + '" cy="' + yp(p[1]).toFixed(1) + '" r="9" style="fill:' + (bad ? 'var(--amber)' : on ? 'var(--g)' : 'var(--ink)') + '"/>'
      + (bad ? T(xp(p[0]) + 16, yp(p[1]) + 6, p[1].toFixed(3), { a: 'start', z: 18, b: 800, c: 'amber' }) : ''); }).join('')
      + T(xp(13) + 20, yp(2.740) + 6, '{4}~{12}: 2.740~2.746', { a: 'start', z: 18, b: 800, c: 'g' });
    s += [1, 4, 7, 10, 13].map((p) => T(xp(p), ax + 22, String(p), { z: 17, b: 600, c: 'mute' })).join('') + L(50, ax, 900, ax);
    return sv(60, 74, 1500, ax + 26, s); };
  solo({ part: 'p5', sub: 'Position: Meta Hybrid', short: 'Position',
    title: 'Attention in the first 1–2 layers hurts, and\n**from layer 4 on NLL differs by at most 0.006**',
    foot: foot(paper('Hybrid Architectures for Language Models: Systematic Analysis and Design Insights', 2025, '2510.04800') + ' Table 17(App. N.2). 0.006 = 2.746 − 2.740.'),
    head: 'DCLM NLL (vertical, higher is better) by position of one attention layer (horizontal, 1 = input side) · 1B, 1 : 12', fig,
    nar: [['p', 'Only a few ratios had been studied, and Jamba · SambaY · Nemotron Nano 2 place attention in the middle, but placement had been studied only in narrow settings, never comprehensively'],
      ['i', 'Mixing two different primitives improves quality; hypothesis: front-most attention spreads uniformly and clashes with Mamba’s local bias'],
      ['e', 'Controlled comparison (1B, 13 layers, 1:12, DCLM 60B tokens): only {1} 2.771 and {2} 2.754 trail the pure models. The paper calls front placement bad at any ratio, yet 1:1 Front 2.733 beats pure Transformer 2.750'],
      ['l', 'Up to 3B · 60B tokens; only plain Transformer and Mamba (no GDN · KDA · gated attention). Layer Ordering calls it a narrow design-space slice']] });
}
{
  const R = [['11 with TS', 1.0], ['TTTT', .871], ['STTT', .706], ['SSTT', .516], ['SSST', .345], ['SSSS', .125]];
  const fig = (h) => sv(60, 70, 1560, h - 80, T(0, 20, 'Segmented retrieval accuracy of 4-layer hybrids (T: Transformer, S: Mamba, left = input side)', { a: 'start', z: 19, b: 800 })
    + R.map((r, i) => { const x = i * 250, bh = r[1] * (h - 210); return '<rect x="' + (x + 40) + '" y="' + (h - 140 - bh).toFixed(1) + '" width="150" height="' + bh.toFixed(1) + '" rx="5" style="fill:' + (i ? 'var(--soft2)' : 'var(--g)') + '"/>'
      + T(x + 115, h - 150 - bh, r[1].toFixed(3), { z: 19, b: i ? 600 : 800, c: i ? 'ink' : 'g' }) + T(x + 115, h - 112, r[0], { z: 19, b: 700, c: i ? 'ink' : 'g' }); }).join('') + L(20, h - 139, 1540, h - 139));
  solo({ part: 'p5', sub: 'Position: Layer Ordering', short: 'Order',
    title: 'Task structure sets the best layer order, and\n**only 4-layer stacks with TS reached 1.0**',
    foot: foot(paper('The Effect of Layer Ordering in Hybrid Architectures', 2026, '2610.18104') + ' Table 1 (worst seed for configs with TS, best seed for the others), §3.1 Fig. 2, §1.'),
    head: 'Does it contain TS (attention, then Mamba)?', fig,
    nar: [['p', 'Too many layer type × order combinations to test, and no theory. Frontier models fixed attention positions and tuned only the ratio; Meta’s was the only controlled placement study'],
      ['i', 'The best hybrid layout differs by task, and the task’s structure determines the optimal order'],
      ['e', 'Theory: each layout has a constructed task only it solves at equal cost. Test (2 layers, equal memory, length ~150): only TS hits 1.0 in a setting, others < 0.5. Best 8-layer: TTSSSSSS, attention first unlike Meta'],
      ['l', 'Relies on constructed tasks and very expressive abstractions; no guarantee real layer types realize the best layout; natural language is open']] });
}

/* ---------- PART 6 정리 ---------- */
{
  const R = [['Bundle', 'Fixed-state · local layer', 'Ratio', 'Global position', 'Global type'],
    ['Gemma 2 → 3', 'SWA', '1 : 1 → 5 : 1', 'first layer local', 'full, θ 1M (Gemma 3)'],
    ['Rope to NoPE', 'SWA + RoPE', '3 : 1', 'end of group', 'NoPE'],
    ['Jamba', 'Mamba', '7 : 1', '5th in block', 'full, no positional encoding'],
    ['Nemotron-H → 3', 'Mamba-2', '6 : 1 → 5 : 1 (Super)', 'every 11 → every 9–11', 'NoPE'],
    ['MiniMax-01 → M2', 'Lightning → none', '7 : 1 → 0 : 1', 'every 8 → all layers', 'GQA, RoPE 1/2'],
    ['Gated Attention', '—', '—', '—', 'output sigmoid gate'],
    ['Qwen3-Next → 3.8', 'GDN', '3 : 1', 'every 4', 'gated, RoPE 1/4'],
    ['Qwen3.8-Flash-Next', 'GDN', '3 : 1', 'every 4', 'QSA'],
    ['Kimi Linear → K3', 'KDA', '3 : 1', 'every 4 + last', 'MLA (gated in K3), NoPE']];
  slides.push({ part: 'p6', sub: 'Summary', title: 'The nine bundles lowered the ratio from 7:1 to 3:1\nand **added gates and NoPE to global layers**', short: 'Summary', cues: [],
    foot: foot('The ratio · position study bundles (Systematic Analysis, Meta Hybrid, Layer Ordering) are in PART 5. Nemotron ratios are Mamba layers : attention layers (8B 24 : 4, Super 40 : 8); 3 Nano is 23 : 6 and Ultra 48 : 12.'),
    body: table(120, 350, [330, 300, 300, 330, 380], R, 56, 19, (i, j) => j === 4 && i > 5, .2) });
}
{
  const M = [['Gemma 2 → 3', 'd', 'd', 'd', '0'], ['Rope to NoPE', 'd', 'd', 'd', '0'], ['Jamba · Nemotron', 'd', 'd', 'd', 'u'], ['MiniMax-01', 'd', 'd', 'd', 'u'], ['MiniMax-M2', '=', '=', '=', '0'],
    ['Gated Attention', '=', '=', '=', 'u'], ['Qwen3-Next → 3.8', 'd', 'd', 'd', 'u'], ['Qwen3.8-Flash-Next', 'd', 'd', 'd', 'u'], ['Kimi Linear → K3', 'd', 'd', 'd', 'u']];
  const H = ['prefill compute', 'decode KV reads', 'KV storage', 'added cost'];
  const ST = { d: [NEW, 'var(--gs)', 'reduced', 'g'], '=': ['var(--soft2)', 'var(--soft)', 'unchanged', 'mute'], u: [SUB, 'var(--soft)', 'added', 'amber'], 0: ['var(--soft2)', 'none', 'none', 'mute'] };
  const ADD = { 'Jamba · Nemotron': 'fixed state', 'MiniMax-01': 'fixed state', 'Gated Attention': 'gate', 'Qwen3-Next → 3.8': 'state + gate', 'Qwen3.8-Flash-Next': 'state + indexer key', 'Kimi Linear → K3': 'fixed state' };
  let s = H.map((h, j) => T(420 + j * 300 + 130, 20, h, { z: 18, b: 800 })).join('');
  M.forEach((r, i) => { const y = 40 + i * 54; s += T(0, y + 30, r[0], { a: 'start', z: 19, b: 700 });
    r.slice(1).forEach((v, j) => { const c = ST[v], lab = j === 3 && v === 'u' ? ADD[r[0]] : c[2]; s += B(420 + j * 300, y + 4, 260, 38, c[0], c[1], 6, v === '0') + T(420 + j * 300 + 130, y + 30, lab, { z: 18, b: v === 'd' || v === 'u' ? 800 : 500, c: c[3] }); }); });
  slides.push({ part: 'p6', sub: 'Cost grid', title: 'Hybrids cut even KV storage but\n**add a new cost: fixed state**', short: 'Cost grid',
    cues: [],
    foot: foot('Relative to full attention in every layer. Gate latency is under 2%. Flash-Next’s QSA still stores global-layer KV in full, adds compressed indexer keys (dim 128), and caps reads at 2,048 tokens.'),
    body: svg(120, 352, 1680, 560, s) });
}
{
  const R = [['Model', 'Layout', 'Global layers', 'Context'],
    ['Qwen3.5-397B-A17B', 'GDN 45 + Gated Attn 15', 'every 4, RoPE 1/4', '262K (1M extended)'],
    ['Qwen3.8-2.4T-A95B', 'GDN 69 + Gated Attn 23', 'every 4', '262K (1M extended)'],
    ['Qwen3.8-Flash-Next 125B-A6B', 'GDN 36 + QSA 12', 'every 4, sparse', '262K (1M extended)'],
    ['Kimi K3 2.8T-A104B', 'KDA 69 + Gated MLA 24', 'NoPE, last layer', '1M'],
    ['Nemotron 3 Super 120B-A12B', 'Mamba-2 40 + attention 8', 'NoPE, 8 places', '1M'],
    ['MiniMax-M2 229.9B-A9.8B', 'attention 62 (full)', 'all layers', '192K']];
  slides.push({ part: 'p6', sub: 'Adoption in 2026', title: 'Frontier hybrids in 2026 converged on about 3:1\nwith **gated · NoPE global layers**', short: 'Adoption in 2026',
    cues: [cue('Same family', 'Nemotron 3 Ultra (550B-A55B) is also a Mamba-2 hybrid')],
    foot: foot('Qwen from HF model cards, Kimi K3 from arXiv:2607.24653, Nemotron 3 Super from arXiv:2604.12374 and its public config (120.6B, 12.7B active, rounded), MiniMax-M2 from arXiv:2605.26494.'),
    body: table(120, 352, [470, 420, 380, 300], R, 76, 20, (i, j) => j === 2 && i > 0 && i < 6, .2) });
}
{
  const C = [['Recall burden', 'The few global layers alone carry the key-value pairs fixed state cannot hold', 'Even the ratio study only approached the full baseline at 3:1'],
    ['Post-hoc conversion', 'In M2, every hybrid SWA variant made by continued pretraining dropped in retrieval', 'The reading that hybrids must be trained from scratch has not been confirmed by a controlled study'],
    ['Infrastructure', 'Prefix caching · speculative decoding · low-precision storage are less mature than for full attention', 'Kimi K3 managed KDA state and MLA KV in one paged pool']];
  slides.push({ part: 'p6', sub: 'Limits and the next lineage', title: 'Hybrids cut KV, but\n**recall, post-hoc conversion and infrastructure remain open**', short: 'Limits',
    cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 420, d: .2 + i * .12, cls: i === 0 ? 'gl' : '', head: c[0] },
      inner(34, 90, 470, 24, c[1], 'b7') + '<div class="abs" style="left:34px;right:34px;top:236px;border-top:1.5px solid var(--line)"></div>' + inner(34, 258, 470, 21, c[2], 'b5 m'))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, head: 'Next' }, inner(40, 76, 1600, 23, 'The move to sparse global layers (QSA · MSA) continues in the <b class="g">Sparse Attention deck</b>', 'b5')) });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 방법 장의 비용 카드: 전 층 full(또는 앞 방법) 대비 바뀐 칸(2×2: prefill 연산 · decode 읽기 / KV 저장 · 추가 비용). 초록은 줄임, 호박색은 추가 */
{
  const mini = (dn, up) => '<div class="abs" style="left:20px;top:30px"><svg width="62" height="62">' + [0, 1, 2, 3].map((k) => '<rect x="' + (k % 2 * 30) + '" y="' + (Math.floor(k / 2) * 30) + '" width="26" height="26" rx="3" style="fill:' + (dn.indexOf(k) >= 0 ? 'var(--g)' : up.indexOf(k) >= 0 ? 'var(--amber)' : 'var(--soft2)') + '"/>').join('') + '</svg></div>';
  const costCard = (dn, up, head, txt) => cardS({ x: 1440, y: 186, w: 360, h: 146, d: .6 }, mini(dn, up) + inner(100, 14, 240, 18, head, 'b7 g') + inner(100, 68, 240, 18, txt, 'b5'));
  const CC = {
    'Gemma': [[0, 1, 2], [], 'vs all-global', '128K KV 17.3%'],
    'RNoPE derivation': [[0, 1, 2], [], 'vs full-RoPE', '75% of layers windowed'],
    'Jamba derivation': [[0, 1, 2], [3], 'vs Transformer', 'KV layers 1/8, adds state'],
    'NH derivation': [[0, 1, 2], [3], 'vs Transformer', 'KV layers 4/52, adds state'],
    'MiniMax derivation': [[0, 1, 2], [3], 'vs softmax', 'KV layers 10/80'],
    'Gated derivation': [[], [3], 'vs softmax', 'adds under 2% latency'],
    'QN derivation': [[0, 1, 2], [3], 'vs full everywhere', 'KV layers 1/4'],
    'QF derivation': [[0, 1], [3], 'vs full global layers', 'reads 2,048 tokens, adds indexer'],
    'Kimi derivation': [[0, 1, 2], [3], 'vs MLA', 'KV up to 75% ↓ at 1M']};
  slides.forEach((sl) => { const c = CC[sl.short]; if (c) sl.body += costCard(c[0], c[1], c[2], c[3]); });
}

window.DECK = { parts: PARTS, slides };
