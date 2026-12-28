/* Parallelism C: Context / Composition deck.
 * 이 파일이 원본이고 deck.js는 tools/texify.mjs가 TeX 수식을 MathJax SVG로 미리 렌더해 만든다.
 * 통일 표기(KD, blk, hole, hlb, gpu, coll, mbar, cap, tl, legend)와 drv · ML · KT · NC · NS · 파란색 변수는 Parallelism A · B deck(../11a-parallelism-dp-tp/, ../11b-parallelism-pp-ep/)에서 그대로 가져왔다.
 * C deck이 더한 것은 attention score 격자(attn)와 device mesh(mesh) 둘이다. all-to-all 전치는 coll의 칸 글자만 바꿔 그린다.
 * 통신 막대는 K · V(activation)를 옮기므로 A 색이다. 계보도의 갈래 색: CP 검정, 조립 파랑, 두 갈래가 만나는 Llama 3 4D 초록. */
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
 * rows: [식, 단계, 줄 높이]. fig: 오른쪽 미니 그림(카드 안 좌표의 html), extra: 카드 밖에 붙일 html(표 등), nar: 논문 첫 장의 서사 항목(오른쪽 NC 카드로 둠). MathJax는 \text 안 한글을 serif로 그리므로 본문 글꼴로 바꾸고, 글자 칸(1000)을 채우도록 크기를 맞춘다.
 * \mathclap 라벨은 식 폭 밖으로 나가므로 가장 바깥 svg만 잘라 내지 않게 한다(안쪽 svg는 늘어나는 괄호 조각이라 잘라야 한다) */
const KT = (s) => s.replace(/font-size="884px" font-family="serif"/g, 'font-size="1000px" font-family="inherit"').replace('<svg ', '<svg overflow="visible" ');
const veil = (l, t, w, h) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px;width:' + w + 'px;height:' + h + 'px;background:var(--bg);opacity:.62;border-radius:10px"></div>';
const drv = (o) => { let y = o.top || 88; const lw = o.lw || 1060, zr = o.nar ? 1.12 : 1;
  const body = o.rows.map((r, i) => { const h = (r[2] || 120) * zr, nx = o.rows.map((q) => q[1]).filter((b) => b > r[1]), s = Hs(r[1], inner(44, y, lw, (o.z || 30) * zr, KT(r[0]), 'b5 nw'))
    + (nx.length ? Hs(Math.min.apply(null, nx), veil(24, y - 8, lw + 40, h - 4)) : ''); y += h; return s; }).join('');
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps, cues: o.cues, foot: o.foot,
    body: cardS({ x: 120, y: 352, w: o.nar ? 1180 : (o.w || 1680), h: 588, d: .2, cls: 'gl', head: o.head }, body + (o.fig || '')) + (o.nar ? NC(1325, 352, 475, 588, o.nar) : '') + (o.extra || '') }); };
/* 단계(steps) 부품: b번째 → 에서 나타난다. 앞 단계 그림은 그대로 남으므로 시간축은 열을 하나씩 더하는 방식으로 그린다 */
const Gs = (b, s, d) => '<g data-b="' + b + '" class="fade" style="--d:' + (d || 0).toFixed(2) + 's">' + s + '</g>';
const Hs = (b, html) => '<div data-b="' + b + '" class="fade">' + html + '</div>';
/* 표: cols는 열 너비, rows[0]은 머리글. hl(i,j)가 참이면 초록 */
const table = (x, y, cols, rows, rh, size, hl, d) => {
  const W = cols.reduce((a, b) => a + b, 0);
  return cardS({ x, y, w: W + 40, h: rows.length * rh + 24, d }, rows.map((r, i) => {
    let cx = 20; const top = 12 + i * rh;
    return (i ? '<div class="abs" style="left:20px;right:20px;top:' + top + 'px;border-top:1.5px solid var(--line)"></div>' : '<div class="abs" style="left:0;right:0;top:0;height:' + (rh + 12) + 'px;background:var(--soft)"></div>')
      + r.map((c, j) => { const h = inner(cx + 8, top + (rh - size * 1.45) / 2, cols[j] - 16, i ? size : size - 1, c, i === 0 ? 'b8 m' : (hl && hl(i, j) ? 'b7 g' : (j === 0 ? 'b8' : 'b5'))); cx += cols[j]; return h; }).join('');
  }).join(''));
};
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
  + T(x + v / max * w + 12, y + h / 2 + 7, val, { a: 'start', z: 18, b: 800, c: c === NEW ? 'g' : c === SUB ? 'amber' : c === BLUE ? 'blue' : 'ink' });
const tx = (s, z) => '<div class="abs nw" style="font-size:' + (z || 26) + 'px">' + KT(s) + '</div>';
const at = (l, t, html) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px">' + html + '</div>';
const hr = (t) => '<div class="abs" style="left:30px;right:30px;top:' + t + 'px;border-top:1.5px solid var(--line)"></div>';
/* 논문 서사 부품: 첫 장에 막힌 지점(p) · 핵심 통찰(i), 마지막 장에 근거(e) · 남은 한계(l)를 화면 본문으로 둔다.
 * 글 높이는 글자 폭 근사(textW)로 줄 수를 어림해 위에서부터 쌓는다. NC는 세로 카드, NS는 아래 띠(ws = 칸 너비),
 * NS는 무대 아래(y = 940)에 붙고 top을 돌려주어 위 그림 카드의 높이를 정한다 */
const NAR = { p: '막힌 지점', i: '핵심 통찰', e: '근거', l: '남은 한계' };
const nH = (h, w, z) => { z = z || 19; return 30 + Math.max(1, Math.ceil(textW(h.replace(/<[^>]+>/g, ''), z) * 1.06 / w)) * z * 1.45; };
const nItem = (x, y, w, it, z) => inner(x, y, w, 17, NAR[it[0]], 'b8 g') + inner(x, y + 30, w, z || 19, it[1], 'b5');
/* NC는 카드 높이에 맞는 가장 큰 글자(22 → 19px)를 고른다 */
const NC = (x, y, w, h, items, d) => { const need = (z) => items.reduce((a, it) => a + nH(it[1], w - 60, z) + 36, 26);
  const z = [22, 21, 20].find((v) => need(v) <= h - 30) || 19; let t = 26, s = '';
  items.forEach((it, k) => { if (k) { s += hr(t); t += 22; } s += nItem(30, t, w - 60, it, z); t += nH(it[1], w - 60, z) + 14; }); return cardS({ x, y, w, h, d: d == null ? .4 : d, cls: 'gl' }, s); };
const NS = (items, ws, d) => { const h = 44 + Math.max.apply(null, items.map((it, k) => nH(it[1], ws[k] - 60))), top = 940 - h; let x = 0, s = '';
  items.forEach((it, k) => { if (k) s += '<div class="abs" style="left:' + x + 'px;top:18px;bottom:18px;border-left:1.5px solid var(--line)"></div>'; s += nItem(x + 30, 22, ws[k] - 60, it); x += ws[k]; });
  return { top, html: cardS({ x: 120, y: top, w: 1680, h, d: d == null ? .5 : d, cls: 'gl' }, s) }; };
/* 카드 안 SVG를 k배로 줄여 두는 부품(좌표는 원래 크기 기준) */
const svs = (l, t, w, h, k, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + (w * k).toFixed(0) + '" height="' + (h * k).toFixed(0) + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* principle(tools/deck-common.js)이 쓰는 카드 안 SVG 부품. 11b-parallelism-pp-ep의 정의를 그대로 옮김 */
const sv = (l, t, w, h, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* ---------- 통일 표기 (Parallelism A · B · C 공통) ---------- */
/* 상태 종류: c 색, t 글자 색 이름(ML · T의 c), n 이름. activation은 점선 테두리로 다른 상태와 구별한다 */
const KD = { P: { c: BLUE, t: 'blue', n: '파라미터' }, G: { c: SUB, t: 'amber', n: 'gradient' }, O: { c: 'var(--mute)', t: 'mute', n: 'optimizer 상태' }, A: { c: 'var(--ink)', t: 'ink', n: 'activation', dash: 1 } };
/* 상태 조각 하나(blk)와 이 rank에 없는 조각(hole), 앞 방법과 달라진 칸 표시(hlb) */
const blk = (x, y, w, h, k, t, z) => { const d = KD[k]; z = z || 15;
  return '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + Math.max(2, w).toFixed(1) + '" height="' + h + '" rx="4" style="fill:' + d.c + ';fill-opacity:' + (d.dash ? .07 : .3) + ';stroke:' + d.c + ';stroke-width:2' + (d.dash ? ';stroke-dasharray:6 4' : '') + '"/>'
    + (t ? ML(x + w / 2, y + h / 2 + z * .36, [].concat(t), { z, b: 800, c: d.t }) : ''); };
const hole = (x, y, w, h) => '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="4" style="fill:none;stroke:var(--soft2);stroke-width:1.5;stroke-dasharray:4 4"/>';
const hlb = (x, y, w, h) => '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + h + '" rx="7" style="fill:none;stroke:var(--g);stroke-width:3.5"/>';
/* GPU 격자의 칸 하나: rows [상태, 가진 조각('all' | 번호 | 번호 배열 | null), 바뀜]. 한 줄의 칸 p개 = 그 상태 텐서를 p등분한 조각 */
const own = (h, p) => h === 'all' ? Array.from({ length: p }, (_, j) => j) : h == null ? [] : [].concat(h);
const gpuH = (n, rh, top) => (top == null ? 40 : top) + n * ((rh || 24) + 6) + 4;
const gpu = (x, y, w, name, rows, o) => { o = o || {}; const p = o.p || 4, rh = o.rh || 24, lx = 34, sw = (w - lx - 12 - (p - 1) * 3) / p, top = name ? 40 : 10;
  let s = B(x, y, w, gpuH(rows.length, rh, top), 'var(--soft2)', 'var(--card)', 10) + (name ? T(x + w / 2, y + 26, name, { z: 17, b: 800 }) : '');
  rows.forEach((r, i) => { const yy = y + top + i * (rh + 6), on = own(r[1], p);
    s += T(x + 18, yy + rh / 2 + 6, r[0], { z: 16, b: 800, c: KD[r[0]].t });
    for (let j = 0; j < p; j++) { const xx = x + lx + j * (sw + 3); s += on.indexOf(j) >= 0 ? blk(xx, yy, sw, rh, r[0]) : hole(xx, yy, sw, rh); }
    if (r[2]) s += hlb(x + lx - 5, yy - 3, w - lx - 2, rh + 6); });
  return s; };
/* collective 그림: 왼쪽 = 전, 오른쪽 = 후, 줄 = rank, 칸 = 텐서 조각. pre(r, j) · post(r, j)가 [상태, 글] 또는 null */
const coll = (o) => { const p = o.p || 4, cw = o.cw || 46, ch = o.ch || 30, g = 4, gx = o.gx || 130, W = p * (cw + g) - g; let s = '';
  for (let r = 0; r < p; r++) { const y = r * (ch + 8);
    s += T(-12, y + ch / 2 + 6, 'GPU ' + r, { a: 'end', z: 15, b: 700, c: 'mute' });
    for (let j = 0; j < p; j++) [[0, o.pre], [W + gx, o.post]].forEach((q) => { const v = q[1](r, j), x = q[0] + j * (cw + g); s += v ? blk(x, y, cw, ch, v[0], v[1], 14) : hole(x, y, cw, ch); }); }
  const my = p * (ch + 8) / 2 - 4;
  return s + AR(W + 14, my, W + gx - 14, my, 'var(--mute)', 3) + T(W + gx / 2, my - 14, o.op, { z: 16, b: 800, c: 'g' }); };
/* 메모리 막대: segs [상태, 값, 글]. 값은 max 기준 길이 */
const mbar = (x, y, w, h, segs, max, lab, val) => { let cx = x, s = T(x - 14, y + h / 2 + 7, lab, { a: 'end', z: 18, b: 700 });
  segs.forEach((g) => { const ww = g[1] / max * w; s += blk(cx, y, ww, h, g[0], ww > 46 ? g[2] : '', 15); cx += ww; });
  return s + T(cx + 12, y + h / 2 + 7, val, { a: 'start', z: 19, b: 800 }); };
/* 용량 선: 막대 그림 위 세로 점선과 라벨 */
const cap = (x, y1, y2, lab) => L(x, y1, x, y2, 'stroke:var(--ink);stroke-width:2;stroke-dasharray:7 5') + T(x, y1 - 10, lab, { z: 16, b: 800 });
/* 타임라인 막대 색: 계산 F 검정, B 회색, W 호박색(B deck 추가), 통신은 옮기는 상태의 색(P 파라미터, G gradient, A activation) */
const TC = { F: 'var(--ink)', B: 'var(--mute)', W: SUB, P: BLUE, G: SUB, A: 'var(--dim)' };
const tl = (o) => gantt(Object.assign({}, o, { segs: o.segs.map((q) => [q[0], q[1], q[2], q[3], TC[q[4]] || q[4], q[5]]) }));
/* 범례 한 줄: [상태, 이름] */
const legend = (x, y, items, gap) => items.map((it, i) => blk(x + i * (gap || 230), y, 34, 24, it[0]) + T(x + i * (gap || 230) + 44, y + 19, it[1], { a: 'start', z: 17, b: 700 })).join('');
const R = (n) => Array.from({ length: n }, (_, i) => i);
const GL = (p) => R(p).map((s) => 'GPU ' + s);
/* 통신 막대: activation을 옮기므로 A 색 점선(KD의 activation 표기와 같음) */
const cm = (lane, st, len, t) => [lane, st, len, t, 'A', 1];
/* attention score 격자(C deck 추가): 행 = query 조각, 열 = K · V 조각. f(i, j)가 null이면 mask로 가려진 칸(hole),
 * { t: 칸 글자, h: 바뀐 칸 표시, b: 나타나는 단계 }이면 계산하는 칸(activation 색). 칸 글자는 계산하는 GPU 번호나 계산량을 적는다 */
const attn = (o) => { const n = o.n, cw = o.cw || 56, ch = o.ch || cw, g = o.g == null ? 4 : o.g, z = o.z || 14; let s = '';
  (o.rl || []).forEach((t, i) => { s += T(-10, i * (ch + g) + ch / 2 + 6, t, { a: 'end', z: o.lz || 15, b: 700, c: 'mute' }); });
  (o.cl || []).forEach((t, j) => { s += T(j * (cw + g) + cw / 2, -10, t, { z: o.lz || 15, b: 700, c: 'mute' }); });
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = o.f(i, j), x = j * (cw + g), y = i * (ch + g);
    if (!v) { s += hole(x, y, cw, ch); continue; }
    const c = blk(x, y, cw, ch, 'A', v.t, z) + (v.h ? hlb(x - 3, y - 3, cw + 6, ch + 6) : '');
    s += v.b ? hole(x, y, cw, ch) + Gs(v.b, c) : c; }
  return s; };
/* device mesh(C deck 추가): GPU 상자 위에 병렬 그룹을 테두리로 묶는다. xs · ys는 열 · 행 좌표, lab(i, j)는 상자 글자.
 * boxes [r0, c0, r1, c1, 색, 여백, 점선]: 행 r0~r1 · 열 c0~c1을 여백만큼 키운 테두리. 안쪽 그룹일수록 여백을 작게 준다 */
const mesh = (o) => { const cw = o.cw || 70, ch = o.ch || 44; let s = '';
  (o.boxes || []).forEach((q) => { const p = q[5], x = o.xs[q[1]] - p, y = o.ys[q[0]] - p, w = o.xs[q[3]] + cw - o.xs[q[1]] + 2 * p, h = o.ys[q[2]] + ch - o.ys[q[0]] + 2 * p;
    s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" style="fill:none;stroke:' + q[4] + ';stroke-width:2.5' + (q[6] ? ';stroke-dasharray:7 5' : '') + '"/>'; });
  o.ys.forEach((y, i) => o.xs.forEach((x, j) => { s += B(x, y, cw, ch, 'var(--soft2)', 'var(--card)', 6) + T(x + cw / 2, y + ch / 2 + 6, o.lab(i, j), { z: o.z || 15, b: 700 }); }));
  return s; };
/* mesh 범례 한 줄: [색, 점선, 이름] */
const mleg = (x, y, items, gap) => items.map((it, i) => '<rect x="' + (x + i * gap) + '" y="' + y + '" width="34" height="22" rx="6" style="fill:none;stroke:' + it[0] + ';stroke-width:2.5' + (it[1] ? ';stroke-dasharray:7 5' : '') + '"/>' + T(x + i * gap + 44, y + 18, it[2], { a: 'start', z: 16, b: 700 })).join('');
const TPc = BLUE, CPc = NEW, PPc = 'var(--mute)', DPc = SUB;

const DIMC = { '1': '#8a8a8e', 'c': '#0a84ff', 'd': '#ff9f0a', 'd-k': '#30d158', 'd-v': '#bf5af2', 'N': '#ff375f', 'N/P': '#ff375f', 'h': '#40c8e0', 'h/P': '#40c8e0' };
/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: 'Ring · Ulysses' },
  { id: 'p3', tag: 'PART 3', name: 'USP · Llama 3' },
  { id: 'p4', tag: 'PART 4', name: '부하 · linear' },
  { id: 'p5', tag: 'PART 5', name: '조립' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 위: transformer 층 하나를 GPU N개가 sequence로 나눠 계산하는 경로, 아래: GPU를 병렬 축으로 묶는 배치. 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  docs: [20, 180, 150, 40, 'packed 문서', [4], 1, '문서를 이어 붙인 입력'], split: [200, 180, 160, 40, 'sequence 분할', [3, 4]], qkv: [390, 180, 120, 40, 'Q · K · V'],
  comm: [540, 180, 170, 40, 'K · V 교환', [2, 3, 4], 0, 'ring · all-to-all · all-gather'], attn: [740, 180, 160, 40, 'attention', [2, 4]], mlp: [930, 180, 150, 40, 'MLP · MoE', [5]],
  mesh: [20, 400, 230, 40, 'device mesh 순서', [3, 5]], fold: [290, 400, 230, 40, 'MoE 층 mapping', [5], 1, 'attention과 따로'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Ring · Ulysses', 'K · V를 ring · all-to-all로, 받는 동안 계산'], [3, 'PART 3 USP · Llama 3', '2D 교환, causal 균형, all-gather CP'], [4, 'PART 4 부하 · linear', '문서별 분할, linear attention state 교환'], [5, 'PART 5 조립', 'DeviceMesh로 쌓기, MoE 층 mapping 분리']],
  2: [['Ring Self-Attention', ['comm'], 'K와 V를 ring으로 한 칸씩 돌림'], ['Ulysses', ['comm', 'attn'], 'all-to-all로 sequence 분할을 head 분할로'], ['Ring Attention', ['comm', 'attn'], 'K · V를 받는 동안 지금 block을 계산']],
  3: [['USP', ['comm', 'split'], '행 Ulysses · 열 Ring, chunk 2N개 대칭 배치'], ['Llama 3 4D', ['comm', 'mesh'], 'K · V all-gather, [TP, CP, PP, DP] 순서']],
  4: [['WLB-LLM', ['docs', 'split'], '계산량이 같게 문서마다 나눔'], ['KCP', ['attn', 'comm'], 'linear attention state를 prefix scan으로']],
  5: [['TorchTitan', ['mesh'], 'DTensor · DeviceMesh로 병렬 축을 쌓음'], ['MoE Parallel Folding', ['fold', 'mlp'], 'MoE 층 병렬 그룹을 attention과 따로 접음']] };
/* 고정 선: 위 상자는 층 하나의 계산 경로, 아래 상자는 GPU 배치 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(0, 96, 1250, 170, 'var(--line)', 'var(--soft)', 16) + T(16, 122, 'transformer 층 하나: sequence를 GPU N개에 나눔 (CP)', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [[170, 199], [360, 389], [510, 539], [710, 739], [900, 929]].map(([a, b]) => ar(a, 200, b, 200)).join('') + ar(1080, 200, 1110, 200) + T(1122, 207, 'y', { a: 'start', z: 19, b: 800 })
    + B(0, 330, 1250, 150, 'var(--mute)', 'none', 14, true) + T(16, 356, 'GPU 배치: 병렬 축을 mesh로 묶음', { a: 'start', z: 16, b: 700, c: 'mute' }) + ar(250, 420, 289, 420)
    + dl(625, 266, 625, 330) + T(640, 304, '어느 GPU끼리 묶나', { a: 'start', z: 15, b: 700, c: 'mute' }); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1290, ny: 330, sub: '구조 지도',
  foot: ['초록 테두리 = 이 deck의 논문이 바꾼 칸, 번호 = 바꾼 PART. 점선 칸은 일부 방법에만 있음. 층 하나만 그린 개념도.', '초록 테두리 = 이 PART의 논문이 바꾼 칸, 번호 = 오른쪽 논문, 흐린 글자 = 다른 PART에서 바꾼 칸. 점선 칸은 일부 방법에만 있음.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Parallelism C: Context / Composition', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:100px;line-height:1.15' }, 'Parallelism C<br>Context / Composition')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Ring Self-Attention에서<br>MoE Parallel Folding까지') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['CP 갈래', 'Ring Self-Attention → Ulysses · Ring Attention → USP', 'sequence를 GPU에 나누고 K · V를 ring으로 돌리다가, head 축 all-to-all 전치(Ulysses)와 계산 뒤에 숨기는 ring(Ring Attention)으로 갈라졌고 USP가 둘을 2D mesh로 섞음', ''],
    ['두 갈래가 만나는 자리', 'Llama 3 4D', 'K · V all-gather CP를 [TP, CP, PP, DP] 순서에 넣어 405B를 131K로 학습. 그 배치가 packed 문서에서 낳는 불균형은 WLB-LLM이, linear attention의 CP는 KCP가 다룸', 'gl'],
    ['조립 갈래', 'TorchTitan · MoE Parallel Folding', 'TorchTitan은 DeviceMesh 하나로 FSDP · TP · PP · CP를 쌓고, Folding은 attention 층과 MoE 층에 다른 mapping을 줘 EP를 DP에서 풂', ''],
    ['남은 문제', '동적 CP · 설정 자동화 · hybrid attention', '입력 길이마다 CP를 바꾸는 일, 병렬 차수를 손으로 고르는 일, 층 종류마다 다른 CP를 섞는 일', '']];
  slides.push({ part: 'p1', sub: '결론', title: 'CP는 K · V를 옮기는 collective를 바꿔 왔고\n**조립은 층마다 다른 mapping으로** 갔습니다', short: '결론', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + (i % 2) * 850, y: 352 + Math.floor(i / 2) * 304, w: 830, h: 284, d: .2 + i * .1, cls: k[3], head: k[0] }, inner(34, 78, 760, 22, k[1], 'b8 ' + (i === 1 ? 'g' : '')) + inner(34, 128, 760, 19, k[2], 'b5'))).join('') });
}
/* 동기 ①: A · B deck이 넘긴 한계와 405B · 131K activation */
{
  const X0 = 170, W = 1200, X = (v) => X0 + v / 504 * W;
  const s = cap(X(74.5), 22, 250, 'H100 80 GB') + mbar(X0, 34, W, 52, [['A', 504, '126층 layer 입력']], 504, 'CP 없음', '504 GiB')
    + mbar(X0, 108, W, 52, [['A', 63, '']], 504, 'TP 8 + SP', '') + T(X(74.5) + 14, 141, '63 GiB', { a: 'start', z: 19, b: 800 }) + mbar(X0, 182, W, 52, [['A', 3.94, '']], 504, '+ CP 16', '3.9 GiB') + hlb(X0 - 5, 177, 120, 62);
  const C = [['Parallelism A가 넘긴 숙제', 'CP · 통합 · 자동화: 긴 sequence의 attention 분할과 여러 축을 한 번에 정하는 일'],
    ['Parallelism B가 넘긴 숙제', '긴 문맥: attention activation 분할은 PP · EP 밖에 남음. 다차원 조립: PP · EP · TP · DP · CP의 크기와 배치를 한 번에 정하는 일']];
  slides.push({ part: 'p1', sub: '왜 필요한가 ① A · B deck이 넘긴 한계', short: '동기 한계',
    title: '405B · 131K의 layer 입력은 TP · SP로도 63 GiB라\n**sequence 축을 CP 16으로 더** 나눕니다', cues: [],
    foot: foot('예시 계산: bf16 2바이트 × s × h × L, s = 131,072, h = 16,384, L = 126(Llama 3, arXiv:2407.21783 Table 3), TP 8 · CP 16은 Llama 3 Table 4의 131K 구성. layer 입력만 저장한다고 가정하고 PP · recompute는 빼고 셈(128K 단계의 recompute 설정은 미확인). 504 / 8 = 63 GiB, 504 / (8 × 16) = 3.9 GiB. 80 GB = 74.5 GiB. 카드 문구는 Parallelism A · B의 마지막 장.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 360, d: .2, head: '405B 한 sequence(131,072 token)의 layer 입력 activation, GPU 한 장 기준' }, svs(40, 92, 1600, 250, 1, s))
      + C.map((c, i) => cardS({ x: 120 + i * 850, y: 732, w: 830, h: 208, d: .3 + i * .1, cls: 'gl', head: c[0] }, inner(34, 80, 760, 20, c[1], 'b5'))).join('') });
}
/* 동기 ②: 왜 attention만 어려운가 */
{
  let m = '';
  R(4).forEach((r) => { const y = r * 62; m += T(-12, y + 30, 'GPU ' + r, { a: 'end', z: 15, b: 700, c: 'mute' }) + blk(0, y, 110, 44, 'A', 'token 조각 ' + r, 14) + AR(124, y + 22, 214, y + 22, 'var(--mute)', 2.5) + T(169, y + 14, 'MLP', { z: 14, b: 800, c: 'mute' }) + blk(222, y, 110, 44, 'A', '출력 ' + r, 14); });
  const a = attn({ n: 4, cw: 84, ch: 56, rl: R(4).map((r) => 'GPU ' + r + ' · Q' + r), cl: R(4).map((j) => 'K · V ' + j), f: (i, j) => ({ t: String(i), h: i === 2 && j !== 2 }) });
  slides.push({ part: 'p1', sub: '왜 필요한가 ② attention만 어려운 이유', short: '동기 attention',
    title: 'MLP · norm은 token마다 따로 계산되지만\n**attention은 모든 GPU의 K · V를** 봅니다', cues: [],
    foot: foot('그림은 GPU 4장 개념도(bidirectional attention, 칸 = query 조각 × K · V 조각, 칸 숫자 = 그 칸을 계산하는 GPU).'),
    body: cardS({ x: 120, y: 352, w: 640, h: 588, d: .2, head: 'MLP: token마다 독립' }, svs(130, 100, 400, 250, 1, m) + inner(40, 400, 560, 19, 'GPU마다 자기 token 조각만으로 끝나 sequence를 나눠도 통신이 없음', 'b5'))
      + cardS({ x: 780, y: 352, w: 1020, h: 588, d: .3, cls: 'gl', head: 'attention: 모든 token 쌍' }, svs(200, 110, 360, 250, 1, a)
        + inner(620, 110, 360, 19, 'GPU 2가 자기 행을 채우려면 <b class="g">K · V 조각 0 · 1 · 3</b>을 다른 GPU에서 받아야 함(초록 칸)', 'b5') + inner(620, 260, 360, 19, 'K · V를 어떤 collective로 옮기느냐가 CP 방법의 갈림길', 'b5 m')) });
}
/* 동기 ③: CP 세 선택지의 비용 모델 */
{
  const ring = coll({ pre: (r, j) => j === r ? ['A', 'KV' + r] : null, post: (r, j) => j === r || j === (r + 3) % 4 ? ['A', 'KV' + j] : null, op: 'ring 1 step', cw: 42, gx: 120 });
  const a2a = coll({ pre: (r, j) => ['A', 's' + r + 'h' + j], post: (r, j) => ['A', 's' + j + 'h' + r], op: 'all-to-all', cw: 42, gx: 120 });
  const ag = coll({ pre: (r, j) => j === r ? ['A', 'KV' + r] : null, post: (r, j) => ['A', 'KV' + j], op: 'all-gather', cw: 42, gx: 120 });
  const C = [['ring P2P: 옆 GPU로 한 조각씩', ring, 'N − 1 step 동안 step마다 K · V 조각 하나를 옆 GPU로 보냄', '전송보다 block 계산이 길면 숨길 수 있음(Ring Attention)'],
    ['all-to-all: sequence ↔ head 전치', a2a, ['링크당 ', tex(String.raw`4Nh/P`), '(Ulysses), Megatron SP는 ', tex(String.raw`4Nh`)], 'GPU 수가 head 수를 넘을 수 없음(USP §3)'],
    ['all-gather: K · V를 모두에게', ag, 'K · V 전체를 모든 GPU가 받음. GQA면 405B에서 Q의 1/8 크기(Llama 3)', 'attention 전에 끝나야 해 critical path에 드러남']];
  slides.push({ part: 'p1', sub: '왜 필요한가 ③ CP의 비용 모델', short: 'CP 비용',
    title: 'K · V를 옮기는 길은 ring · all-to-all · all-gather이고\n**셋은 통신량과 제약이** 다릅니다', cues: [],
    foot: foot('GPU 4장 예시. KV<sub>r</sub>: GPU r의 sequence 조각 K · V, s<sub>i</sub>h<sub>j</sub>: sequence 조각 i의 head 묶음 j. N: sequence 길이, h: hidden, P: GPU 수. 1/8은 405B(KV head 8, head 128개)에서 직접 계산(Llama 3 장).'),
    body: C.map((c, i) => cardS({ x: 120 + i * 567, y: 352, w: 545, h: 588, d: .2 + i * .1, cls: i === 1 ? 'gl' : '', head: c[0] }, svs(70, 96, 480, 170, .95, c[1])
      + (typeof c[2] === 'string' ? inner(30, 300, 485, 19, c[2], 'b5') : svs(30, 300, 485, 40, 1, ML(0, 26, c[2], { a: 'start', z: 19, b: 600 })))
      + inner(30, 440, 485, 18, '제약: ' + c[3], 'b5 m'))).join('') });
}
/* 계보도: 왼쪽 CP 갈래, 오른쪽 조립 갈래, 가운데 Llama 3 4D. 화살표 라벨 = 앞 방법이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 앞 논문의 남은 한계가 아닌 곳에서 온 문제는 호박색으로 출처를 적고, 부품 · 채택 · 평가 대상은 회색 점선으로 그린다 */
{
  const W = 250, H = 58, Yr = (r) => 6 + r * 144;
  const ST = { cp: ['var(--ink)', 'var(--soft)'], as: [BLUE, 'var(--bs)'], gt: [NEW, 'var(--gs)'], op: ['var(--soft2)', 'none'] };
  const N = {}, node = (id, x, r, name, sub, k, w) => { const y = Yr(r), ww = w || W; N[id] = { x, y, w: ww }; return B(x, y, ww, H, ST[k][0], ST[k][1], 10, k === 'op') + T(x + ww / 2, y + 25, name, { z: 18, b: 800, c: k === 'op' ? 'mute' : 'ink' }) + T(x + ww / 2, y + 46, sub, { z: 14, b: 500, c: 'mute' }); };
  const s = [['SP', 20, 0, 'Sequence Parallel', 'A deck · Megatron SP', 'op', 220], ['RS', 470, 0, 'Ring Self-Attention', '2021 · K · V를 ring으로', 'cp'],
    ['BP', 1080, 0, 'BPT', '2023 · Ring Attention 부품', 'op', 220], ['M5', 1400, 0, 'Megatron-Core 5D', 'B deck · EP ⊆ DP', 'op'],
    ['UL', 200, 1, 'DeepSpeed-Ulysses', '2023-09 · all-to-all 전치', 'cp'], ['RA', 740, 1, 'Ring Attention', '2023-10 · ring 통신 겹치기', 'cp'],
    ['US', 470, 2, 'USP', '2024 · Ulysses × Ring 2D', 'cp'], ['L3', 1010, 2, 'Llama 3 4D', '2024 · all-gather CP', 'gt'], ['FO', 1400, 2, 'MoE Parallel Folding', '2025 · attention · MoE 분리', 'as'],
    ['KC', 740, 3, 'KCP (Kimi K3)', '2026 · state all-gather', 'cp'], ['WL', 1010, 3, 'WLB-LLM', '2025 · packed 문서 균형', 'cp'], ['TT', 1400, 3, 'TorchTitan', '2024 · DeviceMesh 4D', 'as']].map((a) => node.apply(null, a)).join('');
  const EL = (x, y, t, c, a) => T(x, y, t, { a: a || 'start', z: 15, b: 700, c: c || 'mute' });
  const ln = (x1, y1, x2, y2, c, dash) => L(x1, y1, x2, y2, 'stroke:' + c + ';stroke-width:' + (dash ? 2 : 2.4) + (dash ? ';stroke-dasharray:7 5' : ''));
  const K = 'var(--ink)', M = 'var(--mute)';
  const e = ln(470, 35, 325, 35, K) + AR(325, 35, 325, 149, K, 2.4) + EL(337, 96, 'ring 통신량이 메시지 크기에 선형') + EL(337, 116, '특정 attention 전용')
    + ln(720, 35, 865, 35, K) + AR(865, 35, 865, 149, K, 2.4) + EL(877, 96, '통신을 계산과 못 겹침') + EL(877, 116, 'score L/N × L을 만듦')
    + ln(325, 208, 325, 323, K) + AR(325, 323, 469, 323, K, 2.4) + EL(337, 240, 'SP 차수 ≤ head 수') + EL(337, 260, 'TP와 head 축 충돌') + EL(337, 280, '출처: USP §3', 'amber')
    + ln(780, 208, 780, 323, K) + AR(780, 323, 721, 323, K, 2.4) + EL(768, 240, 'kernel 효율 저하', 0, 'end') + EL(768, 260, 'causal 부하 불균형', 0, 'end') + EL(768, 280, '출처: USP §3 · Striped', 'amber', 'end')
    + ln(990, 195, 1060, 195, NEW) + AR(1060, 195, 1060, 293, NEW, 2.4) + EL(1072, 236, 'ring 구조는 document mask가 어려움') + EL(1072, 256, '출처: Llama 3 §3.3.2', 'amber')
    + AR(865, 208, 865, 437, K, 2.4) + EL(877, 390, 'K · V 교환량이 길이에 비례') + EL(877, 410, '출처: Kimi K3 §5.1.2', 'amber')
    + AR(1135, 352, 1135, 437, K, 2.4) + EL(1147, 384, '2×CP chunk 배치는') + EL(1147, 404, '문서 1개일 때만 균형') + EL(1147, 424, '출처: WLB-LLM §3.1', 'amber')
    + AR(1525, 64, 1525, 293, BLUE, 2.4) + EL(1513, 150, 'EP ⊆ DP라 EP 차수가 DP에 묶임', 0, 'end') + EL(1513, 170, 'attention과 같은 mapping 강제', 0, 'end') + EL(1513, 190, '출처: Folding §3.2', 'amber', 'end')
    /* 점선: 앞 deck 출처 · 부품 · 채택 · 평가 대상 */
    + ln(130, 64, 130, 179, M, 1) + ln(130, 179, 189, 179, M, 1) + AR(189, 179, 199, 179, M, 2) + EL(20, 228, 'Megatron SP 링크당 4Nh') + EL(20, 248, '출처: Ulysses §3.2', 'amber')
    + ln(1190, 64, 1190, 165, M, 1) + ln(1190, 165, 1000, 165, M, 1) + AR(1000, 165, 990, 165, M, 2)
    + ln(595, 352, 595, 540, M, 1) + ln(595, 540, 1600, 540, M, 1) + ln(1600, 540, 1600, 507, M, 1) + AR(1600, 507, 1600, 497, M, 2) + EL(610, 530, '채택: Ring Attention + causal 부하 균형(TorchTitan 부록 B.5)')
    + ln(1260, 323, 1350, 323, M, 1) + ln(1350, 323, 1350, 467, M, 1) + ln(1350, 467, 1389, 467, M, 1) + AR(1389, 467, 1399, 467, M, 2) + T(1305, 314, '평가 대상', { z: 14, b: 700, c: 'mute' });
  const lg = [['cp', 'CP 갈래'], ['as', '조립 갈래'], ['gt', '두 갈래가 만나는 자리'], ['op', '앞 deck · 선택(점선: 부품 · 채택 · 평가 대상)']].map((g, i) => B(i * 300, 572, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'op') + T(38 + i * 300, 591, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + T(0, 624, '호박색: 앞 방법의 한계가 아닌 곳에서 온 문제의 출처', { a: 'start', z: 16, b: 600, c: 'amber' })
    + T(0, 654, 'CP 선택 · causal 균형: Striped · DistFlashAttn\u20032D: LoongTrain\u2003메모리: FPDT · ALST · Untied Ulysses\u2003가변 길이: FlexSP · DCP\u2003추론: Meta CP inference\u2003linear: LASP · LASP-2', { a: 'start', z: 17, b: 500, c: 'mute' })
    + T(0, 682, '조립 · 자동화 선택: GSPMD · Alpa · MIP planner · heterogeneous auto-parallel', { a: 'start', z: 17, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '앞 방법이 남긴 한계(화살표 라벨)를 다음 방법이 풀며\n**CP 갈래와 조립 갈래가 Llama 3에서** 만납니다', short: '계보도',
    cues: [cue('읽는 법', 'Ulysses(2023-09-25)가 Ring Attention(2023-10-03)보다 먼저 나와 둘을 Ring Self-Attention에서 나란히 갈라지게 그렸습니다. Llama 3는 USP를 인용하지 않아 USP → Llama 3 화살표가 없습니다')],
    body: svg(120, 318, 1680, 690, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const a = attn({ n: 4, cw: 46, ch: 34, rl: R(4).map((r) => 'GPU ' + r), f: (i, j) => j > i ? null : { t: String(i), h: i === 3 && j === 1 } });
  const m = mesh({ cw: 60, ch: 34, xs: [0, 72, 170, 242], ys: [0, 70], lab: (i, j) => 'GPU ' + (4 * i + j), z: 13, boxes: [[0, 0, 0, 1, TPc, 6], [0, 2, 0, 3, TPc, 6], [1, 0, 1, 1, TPc, 6], [1, 2, 1, 3, TPc, 6], [0, 0, 0, 3, CPc, 16], [1, 0, 1, 3, CPc, 16]] });
  const c = coll({ pre: (r, j) => ['A', 's' + r + 'h' + j], post: (r, j) => ['A', 's' + j + 'h' + r], op: 'all-to-all', cw: 50, ch: 26, gx: 100 });
  const t = tl({ lanes: ['계산', '통신'], T: 5, u: 70, rh: 30, lw: 70, segs: [[0, 0, 1, 'blk 0', 'F'], [0, 1, 1, 'blk 1', 'F'], [0, 2, 1, 'blk 2', 'F'], [1, 0, 1, 'K · V', 'A', 1], [1, 1, 1, 'K · V', 'A', 1]] });
  slides.push({ part: 'p1', sub: '통일 표기', title: 'A · B deck의 그림을 그대로 쓰고\n**attention 격자와 mesh 둘만** 더합니다', short: '통일 표기', cues: [],
    foot: foot('그림 값은 예시. 범례: activation(점선 상자) = Q · K · V · 출력, 파라미터(파랑). mesh 테두리 색은 장마다 그림 안에 적음(예: 파랑 TP, 초록 CP).'),
    body: cardS({ x: 120, y: 352, w: 830, h: 284, d: .2, cls: 'gl', head: '새 그림 ① attention 격자 (attn)' }, svs(110, 86, 240, 160, .9, a)
        + inner(400, 70, 400, 18, '행 = query 조각, 열 = K · V 조각, 칸 숫자 = 계산하는 GPU, 점선 칸 = causal mask로 가려진 칸, <b class="g">초록 테두리 = 이 장에서 볼 칸</b>', 'b5'))
      + cardS({ x: 970, y: 352, w: 830, h: 284, d: .3, cls: 'gl', head: '새 그림 ② device mesh (mesh)' }, svs(60, 90, 320, 110, 1, m)
        + inner(420, 70, 380, 18, 'GPU 상자 위에 병렬 그룹을 테두리로 묶음. <b class="g">안쪽 테두리일수록</b> rank 번호가 가깝고 빠른 링크', 'b5'))
      + cardS({ x: 120, y: 656, w: 830, h: 284, d: .4, head: 'collective 그림: 전 → 후, 줄 = rank' }, svs(100, 78, 520, 150, .82, c) + inner(40, 210, 760, 18, 'all-to-all 전치는 칸 글자만 s<sub>i</sub>h<sub>j</sub>로 바꿔 그림', 'b5 m'))
      + cardS({ x: 970, y: 656, w: 830, h: 284, d: .5, head: '타임라인: 가로 = 진행, 줄 = 계산 · 통신' }, svs(40, 84, 450, 80, 1, t) + inner(520, 80, 280, 18, '검정 = attention block 계산, 점선 = K · V(activation) 통신', 'b5 m')) });
}

mapSlide(MAPCFG, 'p1', 0, '이 deck의 논문은 층 안 **K · V 교환과 sequence 분할**,\nGPU를 묶는 순서를 바꿨습니다', '구조 지도');

/* ---------- PART 2 Ring · Ulysses ---------- */
mapSlide(MAPCFG, 'p2', 2, 'Ring · Ulysses 갈래는 sequence를 나눈 뒤\n**K · V를 GPU 사이로** 돌리거나 전치합니다', 'Ring · Ulysses 지도');
{
  const a = attn({ n: 4, cw: 80, ch: 62, rl: R(4).map((r) => 'GPU ' + r + ' · Q' + r), cl: R(4).map((j) => 'K ' + j), z: 16, f: (i, j) => ({ t: String(i), b: (i - j + 4) % 4 }) });
  const rows = [[tex(String.raw`\text{1단계 (K를 ring으로): } S^{n} = Q^{n}K^{\top} \in \mathbb{R}^{\frac{L}{N}\times L}`), 96], [tex(String.raw`\text{2단계 (V를 ring으로): } O^{n} = \textstyle\sum_{i} S^{n}_{i}\,V^{i}`), 176],
    [tex(String.raw`\text{통신 합: } 8(N-1)\cdot B\cdot Z\cdot \tfrac{L}{N}\cdot A\ \ (= \text{Megatron TP})`), 250]];
  slides.push({ part: 'p2', sub: 'Ring Self-Attention: 문제와 통찰', short: 'RSA', steps: 3,
    title: 'sequence 하나를 GPU 한 장에 올려야 해서\n**K와 V를 ring으로 돌려 sequence를** 나눕니다', cues: [],
    foot: foot(paper('Sequence Parallelism: Long Sequence Training from System Perspective', 2021, '2105.13120') + ' §3.1 Eq. 4 · §3.2.2. N: GPU 수, L: sequence 길이, B: batch, Z: head 수, A: head 크기. 그림은 N = 4 · bidirectional(원문 가정). step k에 GPU r은 K 조각 (r − k) mod 4를 받아 칸 (r, r − k)을 채움.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'ring step마다 K 조각을 한 칸씩 받아 score 칸을 채움 (N = 4)' }, svs(150, 120, 340, 270, 1, a)
        + rows.map((r) => at(540, r[1], tx(r[0], 21))).join('') + inner(540, 360, 600, 18, 'S<sup>n</sup>를 그대로 만들어 들고 있고, 통신은 계산과 따로 돎', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'sequence 하나를 GPU 한 장에 다 올려야 해 입력 길이가 그 GPU 메모리에 묶임. TP(head 축) · PP(깊이 축)는 head · 층 수가 sequence 길이보다 훨씬 작아(12 대 512) 한계가 있고, Megatron에서 BERT Base의 TP는 최대 12'],
        ['i', 'sequence를 N조각으로 나눠 GPU마다 자기 조각의 Q · K · V만 두고 <b class="g">K와 V를 ring으로 한 칸씩 돌리면</b>, 각 GPU는 자기 sub-sequence의 embedding만 보관하면서 전체 attention을 계산함']]) });
}
{
  const br = hbar(330, 14, 800, 50, 1.4, 4, 'var(--mute)', '같은 16 GPU', '1.4배') + hbar(330, 90, 800, 50, 3, 4, NEW, '64 GPU까지', '약 3배');
  const ns = NS([['e', '통제 비교(BERT Base, P100 16 GB, batch 64, PP 없음, Megatron TP 대비): 같은 16 GPU에서 최대 sequence 길이 <b class="g">1.4배</b>, 64 GPU까지 늘리면 약 3배. weak scaling(PP 8)에서 global batch 512는 TP가 OOM이고 RSA는 8,491 MB. Linformer를 쓰면 P100 32장에서 114K token'],
    ['l', '원문에 한계 절은 없음. score S<sup>n</sup>(L/N × L)을 그대로 만들어 attention 메모리에 B · Z · L²/N 항이 남고, bidirectional attention만 다룸. Ring Attention은 통신이 계산과 겹치지 않는다고, Ulysses는 통신량이 메시지 크기에 선형이고 특정 attention 전용이라고 지적']], [900, 780]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'Ring Self-Attention: 근거와 한계', short: 'RSA 근거',
    title: '같은 16 GPU에서 최대 길이가 TP의 1.4배였지만\n**score L/N × L과 드러난 통신이** 남습니다', cues: [],
    foot: foot('RSA §4.3 Fig. 5a · 5b, §4.2 Fig. 3a, §4.4 Table 4. 막대는 본문 배수("1.4×", "around 3×")를 그린 값.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: ch, d: .2, head: 'TP 대비 최대 sequence 길이 (BERT Base, batch 64)' }, svs(40, 80, 1100, 150, Math.min(1, (ch - 90) / 150), br))
      + cardS({ x: 1325, y: 352, w: 475, h: ch, d: .3, head: '최대 batch 13.7배의 조건' }, inner(30, 76, 415, 19, 'RSA <b class="g">64 GPU</b> 대 Megatron 12 GPU 비교라 GPU 수가 다름', 'b5')) + ns.html });
}
{
  const c = coll({ pre: (r, j) => ['A', 's' + r + 'h' + j], post: (r, j) => ['A', 's' + j + 'h' + r], op: 'all-to-all', cw: 62, ch: 36, gx: 190 });
  slides.push({ part: 'p2', sub: 'Ulysses: 문제와 통찰', short: 'Ulysses',
    title: 'Megatron SP는 링크당 4Nh가 GPU 수와 무관하게 남아\n**all-to-all로 sequence를 head로** 전치합니다', cues: [],
    foot: foot(paper('DeepSpeed Ulysses: System Optimizations for Enabling Training of Extreme Long Sequence Transformer Models', 2023, '2309.14509') + ' §3.1 Fig. 2 · §3.2. N: sequence 길이, h: hidden, P: GPU 수. 그림은 P = 4. 원문은 Ring Self-Attention을 ColAI-SP로 부름.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'attention 앞뒤 all-to-all 한 번씩' }, svs(150, 112, 760, 180, 1, c)
        + inner(150, 76, 320, 18, '전: GPU r = 조각 r의 모든 head', 'b5 m') + inner(640, 76, 420, 18, '후: GPU r = <b class="g">head r의 모든 조각</b>', 'b5')
        + at(40, 322, '<div class="abs nw b5" style="font-size:26px">GPU마다 ' + dimtag('N/P', 'h') + '&nbsp; ' + KT(tex(String.raw`\xrightarrow{\ \text{all-to-all}\ }`)) + ' &nbsp;' + dimtag('N', 'h/P') + '&nbsp; → head별 attention → &nbsp;' + dimtag('N/P', 'h') + '</div>')
        + at(40, 392, tx(tex(String.raw`\text{링크당: } \underbrace{\tfrac{3Nh}{P}}_{\text{Q, K, V}} + \underbrace{\tfrac{Nh}{P}}_{\text{출력}} = \boxed{\class{g}{\tfrac{4Nh}{P}}}\qquad (\text{Megatron SP: } 4Nh)`), 25))
        + inner(40, 510, 1100, 18, 'model state는 ZeRO-3를 DP · SP 그룹 합집합에 걸어 나눔', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'DP · TP · PP는 sequence 축을 나누지 못하고 기존 SP는 메모리 · 통신이 비효율. Ring Self-Attention은 통신량이 메시지 크기에 선형이고 특정 attention에만 맞으며, Megatron SP(A deck)는 all-gather · reduce-scatter가 GPU 수와 관계없이 링크당 4Nh로 남음'],
        ['i', 'attention 직전 all-to-all 한 번으로 sequence 분할을 head 분할로 바꾸면 GPU마다 일부 head의 전체 sequence를 가져 attention을 어떤 kernel로든 그대로 계산하고, <b class="g">링크당 통신량이 4Nh/P</b>라 N과 P를 함께 늘리면 일정함']]) });
}
{
  const br = hbar(230, 12, 760, 46, 165.5, 180, 'var(--mute)', '64 GPU', '165.5') + hbar(230, 76, 760, 46, 157.4, 180, 'var(--mute)', '128 GPU', '157.4') + hbar(230, 140, 760, 46, 136.1, 180, SUB, '256 GPU', '136.1');
  const ns = NS([['e', '앞 방법 대비 비교(A100, GPT 7B · 32장, 30B · 64장, Megatron SP 대비. 양쪽 모두 가장 좋은 SP 차수 · micro-batch를 골랐고 Ulysses는 ZeRO-3를 함께 씀): dense attention에서 둘 다 돌릴 수 있는 길이는 항상 더 빠르고 더 긴 sequence를 돌림. 초록 headline은 <b class="g">"2.5x faster with 4x longer sequence length"</b>, sparse attention에서 처리량 2배 이상 · 길이 4배. 그림의 개별 값은 미확인'],
    ['l', 'GPU를 늘리면 통신 때문에 GPU당 처리량이 조금씩 떨어지고(위 막대), sparse attention은 local kernel이 병목. USP는 SP 차수가 head 수를 넘을 수 없어 GQA(Llama3-8B KV head 8)에서 최대 8이고 MQA에서는 동작하지 않으며 TP와 head 축이 충돌한다고 지적(출처: USP §3)']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'Ulysses: 근거와 한계', short: 'Ulysses 근거',
    title: '4배 긴 sequence를 2.5배 빠르게 돌렸지만\n**SP 차수가 head 수에** 묶입니다', cues: [],
    foot: foot('Ulysses 초록 · §4.2 · §4.3 · §4.4 Table 2(GPT 7B, global batch 8, 131,072 token 고정, GPU당 TFLOPs).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: '131K 고정 · GPT 7B: GPU를 늘릴 때 GPU당 TFLOPs' }, svs(250, 70, 1100, 200, Math.min(1, (ch - 80) / 200), br)) + ns.html });
}
drv({ part: 'p2', sub: 'Ring Attention: 유도', short: 'Ring 유도', steps: 2,
  title: 'blockwise 계산 뒤에도 layer 출력이 길이에 비례해\n**K · V block을 ring으로 돌리며 계산 뒤에** 숨깁니다',
  head: 'block 계산이 전송보다 길려면 block은 얼마나 커야 하나?',
  rows: [[tex(String.raw`\text{block 하나: 계산 } 4dc^2\ \text{FLOPs},\qquad \text{K · V 전송 } 4cd\ \text{bytes}`), 0, 120],
    [tex(String.raw`\dfrac{4dc^2}{F} \ \ge\ \dfrac{4cd}{B}\ \ \Rightarrow\ \ \boxed{\class{g}{c \ \ge\ F/B}}`), 1, 140],
    [tex(String.raw`\text{GPU당 보관: } \underbrace{6}_{\text{Q, K, V, 받는 K · V, 출력}}\,bch\ \text{bytes}\quad(s\text{와 무관})`), 2, 140]],
  z: 25, top: 92, lw: 1100, cues: [],
  nar: [['p', 'blockwise 계산(memory-efficient attention, BPT)으로 attention 행렬은 없앴지만 layer마다 출력을 저장해야 해, hidden 1024짜리 작은 모델도 batch 1에 1억 token이면 1000 GB가 넘음. 앞선 ring 방식(Ring Self-Attention)은 통신을 계산과 겹치지 못함'],
    ['i', 'query block과 K · V block들의 attention은 block 통계(최댓값 · 합)만 맞게 재조정하면 어떤 순서로 계산해도 같으므로, <b class="g">받는 동안 지금 block을 계산</b>하면 block 계산이 전송보다 길 때 통신 overhead가 없음']],
  foot: foot(paper('Ring Attention with Blockwise Transformers for Near-Infinite Context', 2023, '2310.01889') + ' §3. F: GPU당 FLOPS, B: 링크 대역폭, c: block 크기(token), d: hidden, b: batch, h: hidden(메모리 식의 원문 기호), s: sequence 길이. 구현은 jax.lax.ppermute.') });
{
  /* 원리 장: BPT(GPU 하나가 sequence 전체) 대 Ring Attention(GPU마다 block 하나, K · V는 ring). 막대는 원문의 BPT 대비 최대 문맥(7B, A100 32장) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const B1 = lt(30, 'BPT: GPU 하나가 sequence 전체를 blockwise로') + R(4).map((j) => B(110 + j * 130, 56, 120, 36, SUB, 'var(--soft)', 4) + T(170 + j * 130, 80, 'block ' + j, { z: 15, b: 700, c: 'amber' })).join('') + T(24, 80, 'GPU 0', { a: 'start', z: 16, b: 700, c: 'mute' })
    + lt(150, 'layer 출력을 sequence 전체만큼 보관', 'ink', 20) + lt(182, '원문: hidden 1024 모델도 1억 token이면 1000 GB 초과');
  const A1 = lt(30, 'Ring Attention: GPU마다 block 하나, K · V는 ring으로') + R(4).map((r) => T(24, 80 + r * 40, 'GPU ' + r, { a: 'start', z: 16, b: 700, c: 'mute' }) + R(4).map((j) => kc(110 + j * 130, 56 + r * 40, 120, 32, j === r ? 'a' : 'x', j === r ? 'block ' + j : '', 15)).join('')).join('')
    + R(3).map((r) => AR(650, 76 + r * 40, 650, 108 + r * 40, NEW, 2)).join('') + L(650, 196, 700, 196, 'stroke:var(--g);stroke-width:2') + L(700, 196, 700, 72, 'stroke:var(--g);stroke-width:2') + AR(700, 72, 656, 72, NEW, 2)
    + T(712, 140, 'K · V', { a: 'start', z: 16, b: 800, c: 'g' })
    + lt(250, 'GPU당 보관 6bch bytes (s와 무관)', 'g', 20) + lt(282, '받는 동안 지금 block을 계산: 예시 7칸 → 4칸') + ML(24, 340, ['순서와 무관한 재조정: ', tex(String.raw`O' = e^{m-m'}O + e^{S_j - m'}V_j`)], { a: 'start', z: 18 });
  principle({ part: 'p2', sub: 'Ring Attention: 그림', short: 'Ring 그림',
    title: 'K · V를 받는 동안 이미 받은 block을 계산하면\n**GPU마다 block 하나로** 전체 attention이 됩니다', metric: '최대 문맥 (7B, A100 32장)',
    B: { h: 'BPT: blockwise, 장치 하나에 전체', fig: B1, v: 128, t: '128K' }, A: { h: 'Ring Attention: block을 GPU에 나눔', fig: A1, v: 4096, t: '4,096K' },
    keep: '같은 7B · A100 32장(InfiniBand) · batch 내 token 수 · FSDP · full gradient checkpointing에서 비교했습니다',
    foot: foot('Ring Attention §3 · Algorithm 1. 그림은 개념도(GPU 4장). 7칸 → 4칸은 겹치지 않는 ring 대 Ring Attention의 예시 타임라인(GPU 하나, block 4개, 계산 1칸 = 전송 1칸). 재조정은 FlashAttention(arXiv:2205.14135) block 갱신에서 행별 m · ℓ도 함께 갱신하고 끝에 O/ℓ. 막대는 원문의 BPT 대비 최대 문맥(8 A100 NVLink 8배, TPU v4-1024 512배)이고 0에서 시작.') });
}
{
  const R3 = [['구성 (같은 batch 내 token 수)', 'BPT', 'Ring Attention', '배수'], ['8 × A100 NVLink · 7B', '32K', '256K', '8배'], ['32 × A100 InfiniBand · 7B', '128K', '4,096K', '32배'], ['TPU v4-1024 · 3B', '32K', '16,384K', '512배']];
  const M3 = [['장치', 'GPU당 최소 sequence'], ['A100 NVLink', '6.2K'], ['A100 InfiniBand', '149.5K'], ['TPU v4', '6.2K']];
  const ns = NS([['e', '통제 비교(같은 모델 · 하드웨어, batch 내 token 수 동일, FSDP, full gradient checkpointing, 최대 문맥을 BPT와 비교): 8 A100 NVLink 7B 32K → 256K(8배), 32 A100 InfiniBand 7B 128K → 4,096K(<b class="g">32배</b>), TPU v4-1024 3B 32K → 16,384K(512배)로 장치 수에 비례. MFU 비교(Table 4) 값은 미확인'],
    ['l', '원문에 한계 절은 없음. block이 F/B 이상이어야 해 InfiniBand에서는 GPU당 149.5K token이 필요. Striped Attention은 causal mask에서 mask 없는 경우와 같은 속도로 돈다고, USP는 block을 잘게 나눠 attention kernel 효율이 떨어지고 causal 부하 불균형을 다루지 않는다고 지적']], [900, 780]);
  slides.push({ part: 'p2', sub: 'Ring Attention: 근거와 한계', short: 'Ring 근거',
    title: 'BPT 대비 최대 문맥이 장치 수만큼 늘었지만\n**InfiniBand에서는 GPU당 149.5K token이** 필요합니다', cues: [],
    foot: foot('Ring Attention §5.1 Table 3(K = 1,000 token, 원문 ×1e3), §3 Table 2(GPU당 최소 sequence = 6c, c = F/B).'),
    body: table(120, 352, [380, 160, 220, 160], R3, 60, 19, (i, j) => j === 3 && i > 0, .2) + table(1100, 352, [340, 320], M3, 60, 19, (i, j) => i === 2 && j === 1, .3) + ns.html });
}

/* ---------- PART 3 USP · Llama 3 ---------- */
mapSlide(MAPCFG, 'p3', 3, 'USP · Llama 3는 **K · V 교환 방식과 GPU 순서**를\n규모와 링크에 맞춥니다', 'USP · Llama 3 지도');
const USPP = paper('USP: A Unified Sequence Parallelism Approach for Long Context Generative AI', 2024, '2405.07719');
{
  const xs = [0, 120, 240, 360], ys = [0, 80, 190, 270];
  let m = mesh({ cw: 96, ch: 50, xs, ys, lab: (i, j) => 'GPU ' + (4 * i + j), boxes: R(4).map((r) => [r, 0, r, 3, TPc, 10]) });
  xs.forEach((x) => { m += L(x + 48, 50, x + 48, 80, 'stroke:var(--ink);stroke-width:2.4;stroke-dasharray:6 4') + L(x + 48, 130, x + 48, 190, 'stroke:var(--ink);stroke-width:2.4;stroke-dasharray:6 4') + L(x + 48, 240, x + 48, 270, 'stroke:var(--ink);stroke-width:2.4;stroke-dasharray:6 4'); });
  m += L(-30, 160, 486, 160, 'stroke:var(--amber);stroke-width:2.5;stroke-dasharray:9 6') + T(496, 166, '노드 경계(RDMA)', { a: 'start', z: 15, b: 700, c: 'amber' })
    + T(208, 352, '열(점선) = Ring 그룹: P2P', { z: 15, b: 800 }) + T(208, -22, '행(파랑) = Ulysses 그룹: all-to-all', { z: 15, b: 800, c: 'blue' });
  slides.push({ part: 'p3', sub: 'USP: 문제와 통찰', short: 'USP',
    title: 'Ulysses는 head 수에, Ring은 kernel 효율에 막혀\n**SP 그룹을 2D mesh로 나눠 둘을** 함께 씁니다', cues: [],
    foot: foot(USPP + ' §3 Algorithm 1, Fig. 4. 그림은 §5.4 실험 배치(A800 8장 노드 2개, Ulysses 4 × Ring 4)를 그린 개념도. SP 차수 = Ulysses 차수 × Ring 차수.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'GPU 16장 = Ulysses 4 × Ring 4' }, svs(90, 130, 640, 380, 1, m)
        + inner(750, 90, 400, 19, '1. 행 안 all-to-all로 sequence 분할 → head 분할<br>2. 열에서 부하 균형 Ring Attention<br>3. 행 안 all-to-all로 되돌림', 'b5')
        + inner(750, 300, 400, 19, 'Llama3-8B(KV head 8)도 <b class="g">SP 16</b>이 됨: Ulysses 4는 head 수 안, Ring 4는 head 제약 없음', 'b5'))
      + NC(1325, 352, 475, 588, [['p', 'Ulysses와 Ring은 하나를 고르면 다른 하나를 버리는 대안으로 여겨졌음(Megatron-DeepSpeed는 Ulysses, Megatron-LM은 Ring). Ulysses는 SP 차수가 head 수(GQA면 KV head 수)를 넘을 수 없어 Llama3-8B에서 최대 8이고 TP와 head 축이 충돌. Ring은 행렬곱을 잘게 쪼개 계산 효율이 떨어지고 causal 부하 불균형이 있음'],
        ['i', '두 방법 모두 sequence 축을 나누므로 SP 그룹을 2D mesh로 보고 <b class="g">행은 Ulysses(all-to-all), 열은 Ring(P2P)</b>으로 돌리면 head 수 제약을 풀고, all-to-all은 빠른 링크에, P2P는 느린 링크에 둘 수 있음']]) });
}
{
  const ev = attn({ n: 4, cw: 76, ch: 54, rl: R(4).map((r) => 'GPU ' + r), z: 16, f: (i, j) => j > i ? null : { t: j === i ? '½' : '1' } });
  const ord = [0, 1, 2, 3, 3, 2, 1, 0];
  const bl = attn({ n: 8, cw: 36, ch: 26, g: 3, rl: ord.map((r) => 'GPU ' + r), lz: 13, z: 13, f: (i, j) => j > i ? null : { t: j === i ? '½' : '1', h: ord[i] === 3 } });
  const bars = (v) => v.map((x, r) => mbar(110, r * 40, 560, 30, [['A', x, '']], 3.5, 'GPU ' + r, String(x))).join('');
  slides.push({ part: 'p3', sub: 'USP: causal 부하 균형', short: 'USP 균형',
    title: 'causal mask를 고르게 나누면 GPU3이 GPU0의 7배라\n**chunk 2N개를 대칭으로 짝지어** 균형을 맞춥니다', cues: [],
    foot: foot('USP §3 Fig. 3. 칸 숫자 = attention 계산량(4 × 4 격자의 칸 하나 = 1, 대각 칸은 절반), 막대 = GPU별 합. 균등 분할: GPU r은 r + ½이라 3.5 / 0.5 = 7배. 2N chunk(N = 4): rank r이 chunk r과 7 − r을 받아 (r + ½) + (7 − r + ½) = 작은 칸 8개 = 큰 칸 2. 원문은 RoPE 위치도 같은 순서로 바꾸고, Megatron-LM에 비슷한 구현이 이미 있다고 씀.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, head: '균등 분할: sequence를 4조각으로' }, svs(220, 80, 320, 240, 1, ev) + svs(60, 360, 720, 160, 1, bars([0.5, 1.5, 2.5, 3.5]))
        + inner(40, 530, 760, 18, '아래 행일수록 볼 key가 많아 GPU3이 가장 오래 걸림', 'b5 m'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .3, cls: 'gl', head: '2N chunk: 8조각을 (r, 7 − r)로 짝지음' }, svs(220, 80, 320, 240, .95, bl) + svs(60, 360, 720, 160, 1, bars([2, 2, 2, 2]))
        + inner(40, 530, 760, 18, '짧은 행과 긴 행을 한 GPU에 주어 <b class="g">모든 GPU가 2</b>(초록 = GPU3의 두 행)', 'b5')) });
}
{
  const br = T(0, 0, '64K', { a: 'start', z: 17, b: 800, c: 'mute' }) + hbar(290, 14, 640, 44, 137.48, 160, NEW, 'Ulysses 4 × Ring 4', '137.48') + hbar(290, 66, 640, 44, 121.83, 160, 'var(--mute)', 'Ring 16', '121.83')
    + T(0, 150, '80K', { a: 'start', z: 17, b: 800, c: 'mute' }) + hbar(290, 164, 640, 44, 148.90, 160, NEW, 'Ulysses 4 × Ring 4', '148.90') + hbar(290, 216, 640, 44, 132.86, 160, 'var(--mute)', 'Ring 16', '132.86');
  const ns = NS([['e', '통제 비교(Llama3-8B, A800 8장 노드 2개 · NVLink + RDMA, TP 없음, global batch 1, Ulysses · Ring 차수만 바꿈): Ulysses 4 × Ring 4가 64K 137.48, 80K 148.90 TFLOPS/GPU로 Ring 16(121.83, 132.86)보다 <b class="g">13%, 12%</b> 빠름. 단일 A100 NVLink 노드(attention forward만)에서는 Ulysses 8이 가장 빠름'],
    ['l', 'SP는 TP-sp(Megatron SP)보다 메모리 효율이 낮아 TP-sp를 SP로 바꿔도 학습 가능한 길이가 늘지 않고, 120K에서는 SP만 쓰면 OOM. batch를 나눌 수 있으면 DP가 SP보다 나음. 실험은 2노드뿐이라 대규모 이점은 아직 보이지 못했고 ZeRO-3 · MoE 결합은 future work']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p3', sub: 'USP: 통념과 근거', short: 'USP 통념',
    title: '통념: Ulysses와 Ring은 하나만 고른다 →\nUSP: **2노드에서 섞으면 Ring 16보다 13%** 빠릅니다', cues: [],
    foot: foot('USP §3, §5.4 Table 6, §5.1 Table 4, §4 Tip 2 · Tip 5, Future Work. 13% = 137.48 / 121.83 − 1, 12% = 148.90 / 132.86 − 1(원문 문장).'),
    body: cardS({ x: 120, y: 352, w: 520, h: ch, d: .2, head: '통념 (원문 §3)' }, inner(30, 76, 460, 19, '"SP-Ulysses and SP-Ring are currently considered alternative strategies for SP, with the choice of one precluding the other."', 'b5'))
      + cardS({ x: 660, y: 352, w: 1140, h: ch, d: .3, cls: 'gl', head: 'Llama3-8B · 노드 2개: GPU당 TFLOPS' }, svs(40, 96, 1060, 260, Math.min(1, (ch - 106) / 260), br)) + ns.html });
}
const L3P = paper('The Llama 3 Herd of Models', 2024, '2407.21783');
{
  const xs = [0, 100, 236, 336], ys = [0, 96, 246, 342];
  const m = mesh({ cw: 84, ch: 50, xs, ys, lab: (i, j) => 'GPU ' + (4 * i + j),
    boxes: [[0, 0, 3, 3, DPc, 52, 1], [0, 0, 1, 3, PPc, 36, 1], [2, 0, 3, 3, PPc, 36, 1]].concat(R(4).map((r) => [r, 0, r, 3, CPc, 20]), R(4).map((r) => [r, 0, r, 1, TPc, 8]), R(4).map((r) => [r, 2, r, 3, TPc, 8])) });
  const lg = mleg(0, 0, [[TPc, 0, 'TP'], [CPc, 0, 'CP'], [PPc, 1, 'PP'], [DPc, 1, 'DP (FSDP)']], 120);
  slides.push({ part: 'p3', sub: 'Llama 3 4D: 문제와 통찰', short: 'Llama 3',
    title: '405B를 128K로 늘리면 GPU마다 HBM에 안 들어가\n**[TP, CP, PP, DP] 순서로 GPU를** 묶습니다', cues: [],
    foot: foot(L3P + ' §3.3.2 Fig. 5. 그림은 원문 Fig. 5의 예(16 GPU, 각 차수 2): 같은 TP 그룹 GPU 0 · 1, CP 그룹 0 · 2, PP 그룹 0 · 4, DP 그룹 0 · 8. DP는 FSDP이고 forward 뒤 model shard를 다시 나누지 않음. USP Tip 7(안쪽부터 TP, SP-Ulysses, SP-Ring, ZeRO-DP, PP)은 PP를 가장 바깥에 두지만 Llama 3는 DP를 가장 바깥에 둠.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'GPU 16장, 안쪽부터 TP → CP → PP → DP' }, svs(150, 136, 440, 400, .9, m) + svs(620, 96, 520, 30, 1, lg)
        + inner(620, 160, 520, 19, '안쪽 축은 <b class="g">서버 안(NVLink)</b>에 두고, 가장 바깥 DP(FSDP)는 weight prefetch · gradient reduce를 비동기로 돌려 긴 지연을 견딤', 'b5')
        + inner(620, 330, 520, 18, '상자 하나 = rank 번호가 이어진 묶음. 같은 그룹은 형제 상자의 같은 자리에 있는 GPU', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', '405B를 H100 80 GB 16K장에서 학습하려면 GPU마다 parameter · optimizer state · gradient · activation이 HBM에 들어가야 하고, 긴 sequence 입력은 메모리 병목이 되어 CP로 128K까지 늘림. 기존 ring 구조 CP는 통신과 계산을 겹치지만 document mask 같은 다른 mask를 지원하기 어려움(출처: Llama 3 §3.3.2 자신의 서술)'],
        ['i', 'GQA로 K · V가 Q보다 훨씬 작고 attention 계산은 O(S²), all-gather는 O(S)이므로 <b class="g">K · V를 all-gather해 critical path에 드러내도 무시할 만</b>하고 mask를 자유롭게 씀. 병렬 축은 대역폭 요구가 큰 것부터 안쪽(서버 안)에 둠']]) });
}
{
  const c = coll({ pre: (r, j) => j === r ? ['A', 'KV' + r] : null, post: (r, j) => ['A', 'KV' + j], op: 'all-gather (K · V)', cw: 54, ch: 32, gx: 200 });
  const U = { lanes: ['계산', '통신'], T: 5, u: 120, rh: 34, lw: 80 };
  const ring = tl(Object.assign({ segs: [[0, 0, 1, 'block 0', 'F'], [0, 1, 1, 'block 1', 'F'], [0, 2, 1, 'block 2', 'F'], [0, 3, 1, 'block 3', 'F'], [1, 0, 1, 'K · V', 'A', 1], [1, 1, 1, 'K · V', 'A', 1], [1, 2, 1, 'K · V', 'A', 1]], end: 4 }, U));
  const ag = tl(Object.assign({ segs: [[1, 0, .6, 'AG', 'A', 1], [0, .6, 4, 'local Q × 전체 K · V (document mask 그대로)', 'F']], end: 4.6 }, U));
  const qk = mbar(80, 20, 300, 40, [['A', 16384, '16,384']], 16384, 'Q', '') + mbar(80, 90, 300, 40, [['A', 2048, '']], 16384, 'K + V', '2,048') + hlb(76, 86, 50, 48);
  slides.push({ part: 'p3', sub: 'Llama 3 4D: all-gather CP', short: 'Llama 3 그림',
    title: 'K · V를 all-gather로 모으면 통신이 드러나지만\n**405B의 K + V는 Q의 1/8입니다**', cues: [],
    foot: foot('Llama 3 §3.3.2, Table 3(405B: hidden 16,384, head 128개, KV head 8). token당 K + V = 2 × 8 × 128 = 2,048, Q = 16,384(직접 계산). 타임라인은 개념도(CP 4, block 하나 1칸, AG = all-gather). CP rank i는 chunk i와 2 × CP − 1 − i를 받음(USP의 2N chunk 배치와 같은 모양).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'attention 전에 K · V 전체를 모음' }, svs(150, 80, 820, 160, 1, c)
        + inner(40, 262, 1100, 18, 'ring(Ring Attention): 통신을 계산 아래에 숨기지만 mask를 block마다 맞춰야 함', 'b5 m') + svs(30, 290, 700, 80, 1, ring)
        + inner(40, 400, 1100, 18, 'all-gather: <b class="g">짧은 통신 하나가 드러나는 대신</b> 한 번에 계산', 'b5') + svs(30, 428, 700, 80, 1, ag))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .3, head: 'token당 원소 수 (405B)' }, svs(30, 90, 420, 150, 1, qk) + inner(36, 300, 400, 19, 'KV head 8 · head 차원 128이라 K + V가 Q의 1/8', 'b5') + inner(36, 400, 400, 18, '원문 근거: attention O(S²) 대 all-gather O(S)', 'b5 m')) });
}
{
  const R4 = [['GPU', 'TP', 'CP', 'PP', 'DP', 'sequence', 'BF16 MFU'], ['8,192', '8', '1', '16', '64', '8,192', '43%'], ['16,384', '8', '1', '16', '128', '8,192', '41%'], ['16,384', '8', '16', '16', '8', '131,072', '38%']];
  const ns = NS([['e', '<b class="g">통제 비교 없음</b>(all-gather CP와 ring CP를 같은 조건에서 잰 측정이 없음). headline(405B 사전학습, H100, BF16 MFU): 8,192 GPU(TP 8, PP 16, DP 64, 8K) 43%, 16,384 GPU(TP 8, PP 16, DP 128, 8K) 41%, 16,384 GPU(TP 8, CP 16, PP 16, DP 8, 131,072 token) 38%'],
    ['l', 'all-gather 지연은 critical path에 그대로 남고, 최소 통신으로 메모리 넘침 없는 병렬 설정을 찾기 어려워 메모리 추정기와 성능 예측 도구를 따로 만듦. WLB-LLM은 여러 문서를 이어 붙인 sequence에서 2×CP chunk 배치가 CP rank 사이 불균형을 낳는다고 측정(출처: WLB-LLM §3.1)']], [880, 800]);
  slides.push({ part: 'p3', sub: 'Llama 3 4D: 근거와 한계', short: 'Llama 3 근거',
    title: 'GQA로 K · V가 작으면 통신을 숨기지 않아도 된다며\n**통제 비교 없이 CP 16 · 131K에서 MFU 38%를** 냈습니다', cues: [],
    foot: foot('Llama 3 §3.3.2 Table 4. 43% → 41%는 global batch를 유지하려 DP group당 batch가 작아졌기 때문이라고 원문이 씀. 관행(ring으로 숨김)과 다른 선택의 이유는 원문 문장 "Although the all-gather communication latency is exposed in the critical path, we still adopt this approach".'),
    body: table(120, 352, [190, 110, 110, 110, 110, 190, 190], R4, 60, 19, (i, j) => i === 3 && (j === 2 || j === 6), .2)
      + cardS({ x: 1210, y: 352, w: 590, h: 264, d: .3, head: 'all-gather CP 대 ring CP' }, inner(30, 80, 530, 22, '같은 조건 비교 측정 없음', 'b8 g') + inner(30, 140, 530, 18, '근거는 GQA 크기 비(1/8)와 복잡도 논리', 'b5 m')) + ns.html });
}

/* ---------- PART 4 부하 · linear ---------- */
mapSlide(MAPCFG, 'p4', 4, '부하 · linear 갈래는 **문서 단위 분할**과\nlinear attention의 state 교환을 다룹니다', '부하 · linear 지도');
{
  const docOf = (t) => t < 8 ? 0 : 1, pos = (t) => t < 8 ? t : t - 8;
  const seqR = (t) => [0, 1, 1, 0][Math.floor(t / 3)], docR = (t) => [0, 1, 1, 0][t < 8 ? Math.floor(t / 2) : t - 8];
  const grid = (rk) => attn({ n: 12, cw: 22, ch: 22, g: 2, z: 11, f: (i, j) => docOf(i) === docOf(j) && j <= i ? { t: String(rk(i)), h: rk(i) === 1 } : null });
  const load = (rk) => [0, 1].map((r) => R(12).filter((t) => rk(t) === r).reduce((a, t) => a + pos(t) + 1, 0));
  const bars = (rk) => { const v = load(rk); return v.map((x, r) => mbar(90, r * 44, 300, 32, [['A', x, '']], 31, 'rank ' + r, String(x))).join(''); };
  slides.push({ part: 'p4', sub: 'WLB-LLM: 문제와 통찰', short: 'WLB-LLM',
    title: 'packed 문서에서 2×CP chunk는 rank마다 계산이 달라\n**계산량이 같아지게 문서마다** 나눕니다', cues: [],
    foot: foot(paper('WLB-LLM: Workload-Balanced 4D Parallelism for Large Language Model Training', 2025, '2503.17924') + ' §1 Fig. 1, §3.1 Fig. 4, §5.1 Fig. 9. 그림은 예시(CP 2, token 12개 = 문서 A 8 + 문서 B 4, 칸 = token 쌍, 칸 숫자 = 계산하는 rank, 초록 = rank 1). 막대 = document mask 아래 칸 수: per-sequence는 3 token chunk 4개 중 rank 0이 chunk 0 · 3을 받아 15 대 31, per-document는 문서마다 chunk 4개로 나눠 23 대 23.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: '문서 A(8 token) + 문서 B(4 token)를 이어 붙인 sequence, CP 2' }, inner(60, 76, 500, 18, 'per-sequence: sequence를 chunk 4개로(Llama 3 방식)', 'b5 m') + svs(110, 114, 288, 288, 1, grid(seqR)) + svs(60, 420, 460, 90, 1, bars(seqR))
        + inner(620, 76, 520, 18, 'per-document: <b class="g">문서마다</b> chunk 4개로', 'b5') + svs(680, 114, 288, 288, 1, grid(docR)) + svs(630, 420, 460, 90, 1, bars(docR)))
      + NC(1325, 352, 475, 588, [['p', 'Meta 내부 8K GPU · 128K 문맥 학습에서 가장 느린 GPU의 계산 시간이 다른 GPU의 1.44배. document mask 때문에 긴 문서의 뒤쪽 token일수록 attention 계산이 많은데, PP 단계는 같은 길이로 문서를 묶고 CP 단계는 sequence를 2×CP chunk로 같은 token 수만큼 나눔(출처: Llama 3 배치를 인용한 WLB-LLM 자신의 측정)'],
        ['i', 'GPU마다 token 수가 아니라 <b class="g">계산 · 통신량이 같아지게</b> 입력을 묶고 나누면 불균형이 사라지고, 불균형은 소수의 매우 긴 문서가 만들므로 그 문서의 실행 순서만 미루면 data 무작위성을 거의 해치지 않음']]) });
}
{
  const V = [['Plain-4D', 1, 'var(--mute)'], ['+ CP per-document', 1.02, 'var(--mute)'], ['+ CP 적응 선택', 1.05, 'var(--mute)'], ['+ PP 가변 길이 · 지연', 1.28, 'var(--mute)'], ['WLB-LLM 전체', 1.33, NEW]];
  const br = V.map((v, i) => hbar(300, i * 50, 700, 38, v[1], 1.4, v[2], v[0], v[1].toFixed(2) + '배')).join('');
  const ns = NS([['e', '통제 비교(7B, 128K, H100 32노드, 같은 Plain-4D 위에 하나씩 켬): per-document CP 1.02배, 적응 선택 1.05배, PP 가변 길이 + 지연 1.28배, 모두 <b class="g">1.33배</b>. 550M ~ 70B · 64K/128K 평균은 Plain-4D 대비 1.23배, Fixed-4D 대비 1.19배. 7B에서 문맥 32K → 160K로 1.03 → 1.40배'],
    ['l', 'CP 단계의 이득은 kernel 효율과 분할 균형의 trade-off 때문에 작고(1.02 ~ 1.05배), 큰 모델일수록 통신 비중이 커져 이득이 줄어듦. CP 차수와 배치는 여전히 고정이고, 후속 DCP는 기존 CP가 정적 설정이라 불필요한 통신과 계산 불균형을 낸다고 지적']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'WLB-LLM: 근거와 한계', short: 'WLB 근거',
    title: '기법을 하나씩 켜면 1.33배까지 오르지만\n**CP 단계 몫은 1.02 ~ 1.05배에** 그칩니다', cues: [],
    foot: foot('WLB-LLM §6.3 Fig. 13(7B · 128K), §6.2 Fig. 12, Fig. 14. DCP: arXiv:2510.10620 초록.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: ch, d: .2, head: 'Plain-4D 대비 속도 (7B · 128K)' }, svs(40, 86, 1100, 250, Math.min(1, (ch - 96) / 250), br))
      + cardS({ x: 1325, y: 352, w: 475, h: ch, d: .3, head: '문맥이 길수록 (7B)' }, inner(30, 76, 415, 30, '32K 1.03배', 'b8 m') + inner(30, 126, 415, 30, '160K <b class="g">1.40배</b>', 'b8')) + ns.html });
}
const K3P = paper('Kimi K3: Open Frontier Intelligence', 2026, '2607.24653');
drv({ part: 'p4', sub: 'KCP: 유도', short: 'KCP 유도', steps: 2,
  title: 'KDA의 delta rule은 local state를 더하는 CP로 안 맞아\n**누적 transition과 local state로 나눠** prefix scan합니다',
  head: 'rank i + 1로 들어올 state를 local token만으로 준비할 수 있나?',
  rows: [[tex(String.raw`S_t = \class{dl_d-k_d-k}{\class{g}{M_t}}\,\class{dl_d-k_d-v}{S_{t-1}} + \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^{\top}},\qquad M_t = (I - \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-k}{k_t^{\top}})\,\class{dl_d-k_d-k}{\mathrm{Diag}(\alpha_t)}`), 0, 110],
    [tex(String.raw`\class{dl_d-k_d-v}{S^{t}_{[i+1]}} = \overbrace{\class{dl_d-k_d-v}{\tilde S^{t}_{[i+1]}}}^{S=0\text{에서 시작}} + \overbrace{\class{dl_d-k_d-k}{M^{t\leftarrow 1}_{[i+1]}}}^{\text{누적 transition}}\, \class{dl_d-k_d-v}{S^{T_i}_{[i]}}`), 1, 170],
    [tex(String.raw`\big(M^{T_i\leftarrow 1}_{[i]},\ \tilde S^{T_i}_{[i]}\big)\ \text{all-gather 1번} \Rightarrow \boxed{\class{g}{S \leftarrow \class{dl_d-k_d-k}{M} \class{dl_d-k_d-v}{S} + \class{dl_d-k_d-v}{\tilde S}}}\ \text{(앞 rank부터 차례로)}`), 2, 130]],
  z: 23, top: 92, lw: 1100, cues: [],
  nar: [['p', 'softmax attention CP는 sequence 길이에 비례해 커지는 K · V block을 rank끼리 주고받아야 함. linear attention은 고정 크기 state만 넘기면 되지만, 기존 linear CP(LASP 계열)는 rank마다 S = 0에서 만든 local state를 더하는 방식이라 들어온 state에 token별 행렬 M<sub>t</sub>를 곱하는 KDA에는 맞지 않음(출처: Kimi K3 §5.1.2의 Ring Attention · LASP 지적)'],
    ['i', 'segment 하나의 효과는 <b class="g">들어오는 state에 곱해지는 누적 transition과 0에서 시작한 local state</b>로 나뉘고 둘 다 local token만으로 계산되며 결합 법칙을 따르므로, rank 사이 state를 prefix scan으로 정확히 복원함']],
  foot: foot(K3P + ' §5.1.2 Eq. 17, §2.1.1 Eq. 1. S: recurrent state(d<sub>k</sub> × d<sub>v</sub>), M: d<sub>k</sub> × d<sub>k</sub>, [i]: rank i의 segment, T<sub>i</sub>: rank i의 token 수. Kimi K3는 KDA 3층 + Gated MLA 1층 hybrid이고 KCP는 KDA 층의 CP. DeltaNet CP 위에 만들었고 FLA PR #691로 공개.') });
{
  const X = (r) => 60 + r * 330;
  let s = '';
  const OM = [tex(String.raw`M_{[1]}`), tex(String.raw`M_{[2]}`), tex(String.raw`M_{[3]}`), tex(String.raw`M_{[4]}`)], OS = [tex(String.raw`\tilde S_{[1]}`), tex(String.raw`\tilde S_{[2]}`), tex(String.raw`\tilde S_{[3]}`), tex(String.raw`\tilde S_{[4]}`)];
  // 상자 안에 기호, 상자 아래에 손글씨 크기
  R(4).forEach((r) => { s += T(X(r) + 120, 0, 'rank ' + (r + 1), { z: 17, b: 800, c: 'mute' }) + blk(X(r), 18, 112, 52, 'A', [OM[r]], 20) + blk(X(r) + 128, 18, 112, 52, 'A', [OS[r]], 20)
    + dimsvg(X(r) + 56, 102, ['d-k', 'd-k'], 22) + dimsvg(X(r) + 184, 102, ['d-k', 'd-v'], 22); });
  s += L(40, 130, 1260, 130, 'stroke:var(--line);stroke-width:1.5') + ML(650, 154, ['all-gather 1번: 모든 rank가 ', tex(String.raw`(M, \tilde S)`), ' 4쌍을 받음'], { z: 16, b: 800, c: 'g' });
  const IN = [null, tex(String.raw`S_{[1]} = \tilde S_{[1]}`), tex(String.raw`S_{[2]} = M_{[2]}S_{[1]} + \tilde S_{[2]}`), tex(String.raw`S_{[3]} = M_{[3]}S_{[2]} + \tilde S_{[3]}`)];
  R(4).forEach((r) => { s += r ? blk(X(r) - 30, 184, 300, 52, 'A', [IN[r]], 16) + (r < 3 ? AR(X(r) + 272, 210, X(r + 1) - 32, 210, NEW, 2.5) : '') : T(X(0) + 120, 216, '들어오는 state 없음', { z: 15, b: 700, c: 'mute' }); });
  s += T(650, 276, '초록 화살표 = 들어오는 state를 만드는 적용 순서', { z: 15, b: 700, c: 'mute' });
  const ns = NS([['e', '<b class="g">통제 비교 없음</b>. 원문에 KCP의 측정 수치가 없고, 근거는 Eq. 17의 정확한 분해와 "고정 크기 all-gather 한 번, 계산은 선형으로 확장"이라는 서술. Kimi K3의 학습 문맥은 1M(K2는 128K)이고, 사전학습은 PP(VP) · EP · ZeRO-1 · Pipeline ZeRO-2와 함께 CP를 씀'],
    ['l', '원문에 한계 절은 없음. 원문 서술대로면 all-gather 뒤 각 rank가 같은 문서의 앞 fragment를 순서대로 적용하므로 rank 수에 비례한 직렬 단계가 남음. hybrid의 MLA 층(4층 중 1층)은 여전히 softmax CP가 필요하고 그 방식은 미확인(§5.2는 Ulysses만 인용)']], [900, 780]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'KCP: 근거와 한계', short: 'KCP 근거',
    title: 'state 교환은 길이와 무관한 all-gather 한 번이지만\n**측정 수치 없이 분석으로만** 보였습니다', cues: [],
    foot: foot('Kimi K3 §5.1.2, §5.2, K2 대비 구성 표(Training Context Length 128K → 1M), §2.1(KDA 3 : MLA 1). 그림은 rank 4개에 한 문서가 걸친 예시.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: 'rank 4개의 prefix scan' }, svs(140, 100, 1300, 286, Math.min(1, (ch - 106) / 296), s)) + ns.html });
}
{
  const G5 = [['causal 균형 · 2D', [['Striped Attention (2023)', 'causal에서 Ring Attention이 mask 없는 속도로 돎 / token을 줄무늬로 고르게 배치(256K 최대 1.45배)'], ['DistFlashAttn (2023)', 'FlashAttention 절감을 여러 GPU로 / token 단위 부하 균형 · K · V 통신 overlap'], ['LoongTrain (2024)', 'SP의 확장성 · 효율 문제 / head · context 병렬 2D-Attention(MFU 최대 2.88배)']]],
    ['메모리 절감', [['FPDT (2024)', 'GPU가 많이 필요 / sequence chunk pipeline으로 8B · 2M token을 GPU 4장'], ['ALST (2025)', 'HF 모델은 H100에서 32K 넘으면 OOM / 8B · 500K(1장), 15M(4노드)'], ['Untied Ulysses (2026)', 'Ring · Ulysses 모두 메모리 효율을 안 다룸 / head 단위 chunking, 중간 tensor 최대 87.5% 절감']]],
    ['가변 길이', [['FlexSP (2024)', '길이는 long-tail인데 정적 분할 하나 / step마다 선형계획으로 분할 배정(최대 1.98배)'], ['DCP (2025)', '정적 CP가 길이 · mask 변화를 무시 / iteration마다 block 배치(attention 1.19 ~ 2.45배)']]],
    ['추론', [['Meta CP inference (2024)', '405B는 H100 한 대에서 128K prefill에 60초 / pass-KV · pass-Q ring으로 128 H100에서 1M prefill 77초']]],
    ['linear attention', [['LASP (2024)', 'SP가 linear attention의 right-product를 안 씀 / state를 ring P2P로(128 GPU 4096K)'], ['LASP-2 (2025)', 'ring이라 병렬도가 낮음 / state AllGather 한 번(LASP 대비 +15.2%)']]]];
  slides.push({ part: 'p4', sub: 'CP 갈래의 선택 논문', short: 'CP 선택',
    title: 'CP 후속은 균형 · 메모리 · 가변 길이 · 추론과\n**linear attention으로** 갈라집니다', cues: [],
    foot: foot('각 줄: 논문(연도) 막힌 지점 / 핵심 통찰. Striped arXiv:2311.09431, DistFlashAttn arXiv:2310.03294, LoongTrain arXiv:2406.18485, FPDT arXiv:2408.16978, ALST arXiv:2506.13996, Untied Ulysses arXiv:2602.21196, FlexSP arXiv:2412.01523, DCP arXiv:2510.10620, Meta CP inference arXiv:2411.01783, LASP arXiv:2404.02882, LASP-2 arXiv:2502.07563.'),
    body: G5.map((g, i) => cardS({ x: 120 + i * 340, y: 352, w: 320, h: 588, d: .2 + i * .08, cls: i === 0 ? 'gl' : '', head: g[0] },
      g[1].map((q, k) => { const y = 72 + k * 172; return (k ? '<div class="abs" style="left:20px;right:20px;top:' + (y - 12) + 'px;border-top:1.5px solid var(--line)"></div>' : '') + inner(20, y, 280, 18, q[0], 'b8') + inner(20, y + 30, 280, 18, q[1], 'b5'); }).join(''))).join('') });
}

/* ---------- PART 5 조립 ---------- */
mapSlide(MAPCFG, 'p5', 5, '조립 갈래는 병렬 축을 **같은 mesh 위에 쌓고**\nMoE 층은 따로 접습니다', '조립 지도');
const TTP = paper('TorchTitan: One-stop PyTorch native solution for production ready LLM pretraining', 2024, '2410.06511');
{
  const xs = [0, 36, 82, 118], ys = [0, 46, 112, 158], m = (bx) => mesh({ cw: 30, ch: 24, xs, ys, lab: () => '', boxes: bx });
  const tp = [].concat(R(4).map((r) => [r, 0, r, 1, TPc, 4]), R(4).map((r) => [r, 2, r, 3, TPc, 4]));
  const P = [['1D: FSDP 16', [[0, 0, 3, 3, DPc, 12, 1]]], ['2D: FSDP 8 × TP 2', [[0, 0, 3, 3, DPc, 14, 1]].concat(tp)], ['3D: PP 2 × FSDP 4 × TP 2', [[0, 0, 3, 3, PPc, 22, 1], [0, 0, 1, 3, DPc, 14, 1], [2, 0, 3, 3, DPc, 14, 1]].concat(tp)],
    ['4D: PP 2 × FSDP 2 × CP 2 × TP 2', [[0, 0, 3, 3, PPc, 24, 1], [0, 0, 1, 3, DPc, 17, 1], [2, 0, 3, 3, DPc, 17, 1]].concat(R(4).map((r) => [r, 0, r, 3, CPc, 10]), tp)]];
  const pan = P.map((p, k) => Gs(k, '<g transform="translate(' + (k * 275 + 40) + ',40)">' + m(p[1]) + T(74, 230, p[0], { z: 15, b: 800, c: k === 3 ? 'g' : 'ink' }) + '</g>')).join('');
  const lg = mleg(0, 0, [[TPc, 0, 'TP'], [CPc, 0, 'CP'], [DPc, 1, 'FSDP'], [PPc, 1, 'PP']], 130);
  slides.push({ part: 'p5', sub: 'TorchTitan: 문제와 통찰', short: 'TorchTitan', steps: 3,
    title: '분산 학습 기능이 라이브러리마다 흩어져 조합되지 않아\n**DTensor와 DeviceMesh 하나로 축을** 쌓습니다', cues: [],
    foot: foot(TTP + ' §2.1, §3.3.4, 부록 B.5. 그림은 GPU 16장 개념도(1D만 FSDP 16, 나머지 각 축 2). TP가 가장 안쪽이고 CP가 그다음 DeviceMesh 차원(§3.3.4).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: '같은 GPU 16장에 축을 하나씩 더함' }, svs(30, 66, 1120, 270, 1, pan) + svs(40, 360, 600, 30, 1, lg)
        + inner(40, 420, 1100, 19, 'CP는 attention 호출(scaled_dot_product_attention)을 <b class="g">context manager로 바꿔 끼우고</b>, DTensor dispatcher가 Ring Attention과 causal 부하 균형을 처리함', 'b5')
        + inner(40, 510, 1100, 18, 'parallelize 함수가 DeviceMesh 차원마다 sharding을 붙임', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', '기존 분산 학습 시스템은 여러 라이브러리에 흩어져 서로 조합되지 않아 병렬 축을 쌓아 recipe를 비교하는 데 큰 공수가 듦. 원문은 원인을 stack 전체에 일관된 tensor · device 추상이 없는 데서 찾음. Megatron-LM은 TransformerEngine용 모델 수정이 필요하고, DeepSpeed는 TP · CP를 Megatron에 의존하며, veScale은 FSDP · CP를 지원하지 않음(출처: TorchTitan §1 · §4)'],
        ['i', 'parameter와 activation을 DTensor로, GPU 배치를 DeviceMesh로 표현하면 <b class="g">FSDP · TP · PP · CP가 같은 sharding 표기 위에서</b> 모델 코드를 건드리지 않고 겹겹이 쌓임']]) });
}
{
  const br = hbar(380, 10, 640, 44, 65.08, 70, NEW, '8B · 128 GPU: compile + Float8', '+65.08%') + hbar(380, 70, 640, 44, 12.59, 70, 'var(--mute)', '70B · 256 GPU: Async TP', '+12.59%') + hbar(380, 130, 640, 44, 30, 70, 'var(--mute)', '405B · 512 GPU: Interleaved 1F1B', '+30%');
  const cp = [['32K', 76], ['64K', 47], ['128K', 31], ['262K', 16]].map((v, i) => hbar(90, i * 40, 220, 30, v[1], 80, i === 3 ? NEW : 'var(--mute)', v[0], String(v[1]))).join('');
  const ns = NS([['e', '통제 비교(기법을 하나씩 더한 ablation, H100): Llama 3.1 8B · 128 GPU FSDP에 torch.compile + Float8 <b class="g">+65.08%</b>, 70B · 256 GPU 2D에 Async TP +12.59%, 405B · 512 GPU 3D에서 Interleaved 1F1B가 1F1B 대비 +30%. CP는 8B · 8 GPU와 405B · 512 GPU 4D(TP 8, PP 8, CP 8)에서 262,144 token까지. core 코드 7K줄(Megatron-LM 93K, DeepSpeed 94K)'],
    ['l', '실험은 dense Llama 3.1뿐이고 MoE는 "Ongoing". Float8 실험은 MFU를 보고하지 않고, 실험 GPU는 비표준 H100이라 peak를 모름. 병렬 차수와 순서는 사용자가 정하는 recipe 지침으로 남음']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'TorchTitan: 근거와 한계', short: 'TorchTitan 근거',
    title: '기법을 하나씩 쌓아 8B에서 65% 빨라졌지만\n**실험은 dense Llama 3.1뿐입니다**', cues: [],
    foot: foot('TorchTitan §3.2 Table 2 · 3 · 4, §3.3 Table 5 · 6, 부록 B.9 Table 7 · 8, 각주 1. 오른쪽: 405B · 512 GPU 4D에서 FSDP와 CP를 맞바꾸며(CP 1 → 8) 늘린 sequence의 GPU당 tok/s(Table 6).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: ch, d: .2, head: '앞 단계 대비 처리량 증가 (H100)' }, svs(40, 88, 1100, 180, Math.min(1, (ch - 98) / 180), br))
      + cardS({ x: 1325, y: 352, w: 475, h: ch, d: .3, cls: 'gl', head: '405B 4D: GPU당 tok/s' }, svs(40, 84, 400, 160, Math.min(1, (ch - 94) / 160), cp)) + ns.html });
}
{
  const xs = [0, 80, 190, 270], ys = [0, 92];
  const at1 = mesh({ cw: 70, ch: 46, xs, ys, lab: (i, j) => 'GPU ' + (4 * i + j), boxes: [[0, 0, 1, 3, DPc, 30, 1], [0, 0, 0, 3, CPc, 14], [1, 0, 1, 3, CPc, 14]].concat([0, 1].map((r) => [r, 0, r, 1, TPc, 5]), [0, 1].map((r) => [r, 2, r, 3, TPc, 5])) });
  const moe = mesh({ cw: 70, ch: 46, xs, ys, lab: (i, j) => 'E' + (4 * i + j), boxes: [[0, 0, 1, 3, TPc, 14]] });
  const lg = mleg(0, 0, [[TPc, 0, 'TP / EP'], [CPc, 0, 'CP'], [DPc, 1, 'DP']], 150);
  slides.push({ part: 'p5', sub: 'MoE Parallel Folding: 문제와 통찰', short: 'Folding',
    title: 'EP가 DP 안에 묶여 MoE도 attention mapping을 따라\n**두 층의 병렬 mapping을 떼어** 접습니다', cues: [],
    foot: foot(paper('MoE Parallel Folding: Heterogeneous Parallelism Mappings for Efficient Large-Scale MoE Model Training with Megatron Core', 2025, '2504.14960') + ' §1, §3.2 Fig. 1, §3.3 Fig. 2. 그림은 GPU 8장(NVLink 노드 하나), PP 1 예시. E<sub>k</sub>: GPU k에 둔 expert 묶음. Folding 없이 EP ⊆ DP면 이 예에서 EP ≤ 2.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: '같은 GPU 8장을 층마다 다르게 묶음' }, inner(60, 80, 500, 18, 'attention 층: TP 2 × CP 2 × DP 2', 'b5 m') + svs(90, 146, 380, 160, 1, at1)
        + inner(620, 80, 520, 18, 'MoE 층: <b class="g">EP 8</b> (ETP 1 × EP 8 × EDP 1)', 'b5') + svs(650, 146, 380, 160, 1, moe) + svs(60, 320, 600, 30, 1, lg)
        + inner(40, 380, 1100, 18, 'token dispatcher: permutation → All-to-All-V(EP) → AllGather-V(ETP) → expert → ReduceScatter-V(ETP) → All-to-All-V(EP) → un-permutation', 'b5')
        + inner(40, 490, 1100, 18, '두 층이 같아야 하는 것은 PP 그룹뿐이고, token drop은 sub-sequence 단위로 정함', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', '기존 방법은 EP 그룹을 DP의 부분 그룹에 두어 EP 차수가 DP 차수에 묶이고, MoE 층이 attention 층과 같은 병렬 mapping을 따라야 함. MoE는 계산 대 parameter 비율이 낮아 model parallel이 작으면 OOM, 크면 통신이 늚(출처: Folding §1 · §3.2, B deck은 Megatron-Core 5D까지)'],
        ['i', 'attention은 sequence 전체를 dense하게, MoE는 token마다 따로 계산하므로 <b class="g">MoE 쪽 병렬 그룹을 attention 쪽 위에 따로 접으면</b> 통신이 큰 그룹을 NVLink 안에 넣을 수 있음']]) });
}
{
  const R5 = [['모델', 'GPU', 'MCore 5D', '+ Folding'], ['Mixtral 8x22B', '128', '46.3%', '49.3%'], ['Llama3-8x70B', '256', '38.8%', '41.6%'], ['Qwen2-57B-A14B', '64', '35.3%', '39.0%'], ['Mixtral-8x22B-G8T8 (fine-grained)', '128', '17.1%', '28.8%']];
  const ns = NS([['e', '통제 비교(같은 Megatron-Core, H100, global batch 256, 방법마다 지원 차원 안에서 가장 좋은 설정, token drop CF 1): MCore 5D 대비 MFU가 위 표처럼 네 모델 모두 오르고, fine-grained G8T8은 17.1 → <b class="g">28.8%</b>. ablation(Fig. 6)에서 CP × EP 그룹이 8을 넘어 NVLink 밖으로 나가면 Folding 없이는 MoE 층 지연이 크게 늚'],
    ['l', '원문에 한계 절은 없음. fine-grained MoE는 여전히 MFU가 낮고(28.8%), ETP × EP가 8을 넘으면 통신이 MoE 층 지연의 70% 이상. 성능 비교는 token drop(CF 1)으로 했고, 병렬 설정은 여전히 차원마다 손으로 골라 찾음']], [960, 720]);
  slides.push({ part: 'p5', sub: 'MoE Parallel Folding: 근거와 한계', short: 'Folding 근거',
    title: 'Folding으로 네 모델의 MFU가 모두 올랐지만\n**fine-grained MoE는 28.8%에** 머뭅니다', cues: [],
    foot: foot('Folding §4.2 Table 1, §4.4 Fig. 6. MCore 5D: Megatron-Core의 TP · EP · CP · DP · PP(EP ⊆ DP).'),
    body: table(120, 352, [440, 120, 200, 200], R5, 54, 19, (i, j) => j === 3 && i > 0, .2)
      + cardS({ x: 1160, y: 352, w: 640, h: 294, d: .3, head: 'CP × EP 그룹이 NVLink를 넘으면' }, inner(30, 76, 580, 19, 'Folding 없이 EP 그룹이 여러 CP 그룹에 걸쳐 all-to-all이 노드 사이 링크를 지나고, Folding은 <b class="g">CP와 EP를 함께 접어</b> NVLink 안에 둠', 'b5')) + ns.html });
}
{
  const G4 = [['GSPMD (2021)', '병렬 방식마다 코드를 따로 써야 함 / tensor 몇 개에 sharding annotation만 달면 컴파일러가 나머지 연산의 분할을 추론(TPU v3 2,048 core에서 50 ~ 62%)'],
    ['Alpa (2022)', '병렬 계획을 손으로 짜거나 좁은 공간에서만 자동 탐색 / inter-op(PP)과 intra-op(DP · TP)의 2단 계층 탐색(GShard MoE에서 DeepSpeed 대비 2노드 3.5배 · 4노드 9.7배)'],
    ['MIP planner (2025)', 'MoE · 멀티모달의 분기 많은 구조는 기존 틀로 계획이 어려움 / 병렬 계획을 혼합정수계획 scheduling으로(DualPipe와 같거나 낫고, 같은 메모리에서 bubble 절반)'],
    ['Heterogeneous auto-parallel (2025)', '자동 계획 틀이 노드 이기종성과 network 변화를 함께 고려하지 않음 / simulation 기반 탐색과 가지치기']];
  slides.push({ part: 'p5', sub: '조립 · 자동화 갈래의 선택 논문', short: '자동화 선택',
    title: '조립 후속은 분할 추론을 컴파일러에 맡기거나\n**병렬 계획을 탐색 문제로** 바꿉니다', cues: [],
    foot: foot('각 줄: 논문(연도) 막힌 지점 / 핵심 통찰. GSPMD arXiv:2105.04663, Alpa arXiv:2201.12023, MIP planner arXiv:2503.09357, heterogeneous auto-parallel arXiv:2506.02787.'),
    body: G4.map((g, i) => cardS({ x: 120 + (i % 2) * 850, y: 352 + Math.floor(i / 2) * 304, w: 830, h: 284, d: .2 + i * .1, cls: i === 1 ? 'gl' : '', head: g[0] }, inner(34, 80, 760, 19, g[1], 'b5'))).join('') });
}

/* ---------- PART 6 정리 ---------- */
{
  const R7 = [['방법', 'K · V를 옮기는 방식', '근거 (조건)', '남은 한계', '같은 갈래 (선택)'],
    ['Ring Self-Attention (2021)', 'ring P2P 두 단계', '같은 16 GPU 최대 길이 TP의 1.4배', 'score L/N × L, 겹침 없음', 'DistFlashAttn'],
    ['Ulysses (2023)', 'all-to-all 전치 2번', '4배 길이 · 2.5배 속도', '차수 ≤ head 수', 'FPDT · ALST · Untied Ulysses'],
    ['Ring Attention (2023)', 'ring P2P, 계산 뒤 겹침', 'BPT 대비 문맥 8 ~ 512배', 'block ≥ F/B, causal 불균형', 'Striped · Meta CP inference'],
    ['USP (2024)', '행 all-to-all × 열 ring', '2노드 Ring 16 대비 13%', 'SP 메모리 효율, 2노드만', 'LoongTrain'],
    ['Llama 3 4D (2024)', 'K · V all-gather', 'MFU 38% (통제 비교 없음)', '드러난 all-gather, packed 불균형', '—'],
    ['WLB-LLM (2025)', 'all-gather CP 위 문서별 분할', '7B · 128K 1.33배', 'CP 몫 1.02 ~ 1.05배, 정적', 'FlexSP · DCP'],
    ['KCP (2026)', 'state (M, ' + tex(String.raw`\tilde S`) + ') all-gather', '측정 없음 (통제 비교 없음)', '직렬 적용, MLA 층', 'LASP · LASP-2']];
  slides.push({ part: 'p6', sub: '요약표 ① CP', title: 'CP 갈래는 K · V를 옮기는 collective를 바꾸며\n**제약을 다른 곳으로** 옮겨 왔습니다', short: '요약표 CP', cues: [],
    body: table(120, 352, [330, 330, 360, 330, 290], R7, 70, 18, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R5 = [['방법', '조립하는 방식', '배치 순서 (안쪽부터)', '근거 (조건)', '남은 한계'],
    ['Llama 3 4D (2024)', '4D 그룹 순서를 네트워크 요구에 맞춤', 'TP, CP, PP, DP', '405B MFU 38 ~ 43% (통제 비교 없음)', '설정 탐색 도구를 따로 만듦'],
    ['TorchTitan (2024)', 'DTensor · DeviceMesh로 FSDP · TP · PP · CP 쌓기', 'TP, CP, …', 'ablation +65% · +12.6% · +30%', 'dense만, 차수는 사람이 정함'],
    ['MoE Parallel Folding (2025)', 'attention · MoE mapping 분리(PP만 공유)', '층마다 다름', '네 모델 MFU 상승 (46.3 → 49.3% 등)', 'fine-grained 28.8%'],
    ['자동화 (선택)', 'GSPMD · Alpa · MIP planner · heterogeneous', '탐색이 정함', '선택 장', '—']];
  slides.push({ part: 'p6', sub: '요약표 ② 조립', title: '조립 갈래는 축의 배치를 손으로 정하다가\n**층마다 다른 mapping으로** 갔습니다', short: '요약표 조립', cues: [],
    body: table(120, 352, [330, 420, 260, 380, 250], R5, 96, 18, (i, j) => j === 1 && i > 0 && i < 4, .2) });
}
{
  const R6 = [['통신 방식', '대표', 'rank당 통신', 'GPU당 attention 메모리', '제약'],
    ['ring P2P (겹침 없음)', 'RSA', tex(String.raw`8(N-1)BZ\tfrac{L}{N}A`), tex(String.raw`BZL^2/N`) + ' (score)', '통신이 드러남'],
    ['ring P2P (겹침)', 'Ring Attention', 'step마다 K · V block ' + tex(String.raw`4cd`), tex(String.raw`6bch`) + ' (길이 무관)', tex(String.raw`c \ge F/B`)],
    ['all-to-all', 'Ulysses', '링크당 ' + tex(String.raw`4Nh/P`), '전체 sequence × head 1/P', '차수 ≤ head 수'],
    ['2D (all-to-all × ring)', 'USP', '행 all-to-all + 열 ring', 'Ulysses · Ring 사이', 'SP = U × R'],
    ['all-gather K · V', 'Llama 3', 'K · V 전체 (Q의 1/8)', '전체 K · V를 모음', 'critical path 노출'],
    ['state all-gather', 'KCP', tex(String.raw`d_k^2 + d_k d_v`) + ' (길이 무관)', '고정 크기 state', 'rank 순서대로 적용']];
  slides.push({ part: 'p6', sub: '비용 격자', title: '통신을 줄이거나 숨긴 대가로\n**head 수 · block 크기 · 노출 시간이** 제약이 됐습니다', short: '비용', cues: [],
    foot: foot('기호는 각 방법 장과 같음(RSA: B batch · Z head 수 · L 길이 · A head 크기, Ring Attention: c block · d · h hidden · b batch, Ulysses: N 길이 · h hidden · P GPU 수). RSA 통신은 forward + backward 합. Q의 1/8 = 2 × 8 × 128 / 16,384(405B, 직접 계산, Llama 3 장). KCP는 ' + tex(String.raw`M\ (d_k \times d_k)`) + '와 ' + tex(String.raw`\tilde S\ (d_k \times d_v)`) + '.'),
    body: table(120, 352, [330, 240, 400, 380, 290], R6, 72, 18, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R4 = [['자리', '쓰는 방법', '근거'],
    ['TorchTitan (PyTorch)', 'CP를 Ring Attention + causal 부하 균형으로 DTensor dispatcher에 넣음', 'TorchTitan 부록 B.5'],
    ['Megatron-Core', 'MoE Parallel Folding 구현. 2024-04 시점 Megatron-LM은 Ring, Megatron-DeepSpeed는 Ulysses(현재 CP 구현은 미확인)', 'Folding 초록, USP §3 · §5.2'],
    ['Meta', 'Llama 3 405B를 all-gather CP(CP 16, 131K)로 학습', 'Llama 3 Table 4'],
    ['Moonshot · DeepSpeed', 'Kimi K3 KCP를 FLA PR #691로, ALST를 DeepSpeed로 공개', 'Kimi K3 각주 2, ALST 초록']];
  slides.push({ part: 'p6', sub: '2026 채택 현황', title: '원문으로 확인한 채택은 프레임워크마다\n**CP 방식이 서로 다릅니다**', short: '2026 채택', cues: [],
    body: table(120, 352, [300, 960, 380], R4, 110, 19, (i, j) => j === 1 && i > 0 && i < 4, .2) });
}
{
  const C = [['동적 CP', '입력 길이 · mask가 바뀌어도 CP 차수와 배치는 고정(WLB-LLM의 남은 한계, DCP 초록)', '남은 문제 · DCP(선택)'],
    ['병렬 설정 자동화', '최소 통신 · 메모리 넘침 없는 설정을 사람이 찾음(Llama 3 §3.3.2, TorchTitan · Folding)', '자동화 갈래(Alpa · MIP planner)'],
    ['hybrid attention의 CP', 'KDA 층은 KCP, MLA 층은 softmax CP(방식 미확인)로 층마다 다른 CP를 섞어야 함', '남은 문제']];
  slides.push({ part: 'p6', sub: '한계와 다음 계보', title: '입력마다 CP를 바꾸는 일과 설정 자동화,\n**hybrid attention의 층별 CP가** 남습니다', short: '한계', cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 567, y: 352, w: 545, h: 400, d: .2 + i * .1, cls: 'gl', head: c[0] },
      inner(30, 84, 485, 20, c[1], 'b5') + '<div class="abs" style="left:30px;right:30px;top:270px;border-top:1.5px solid var(--line)"></div>' + inner(30, 294, 485, 20, '→ ' + c[2], 'b7 g'))).join('') });
}
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [], body: el({ cls: 'end-t' }, '끝') });
window.DECK = { parts: PARTS, slides };
