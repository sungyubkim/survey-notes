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
const NAR = { p: 'Where it was stuck', i: 'Key insight', e: 'Evidence', l: 'Remaining limits' };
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
const KD = { P: { c: BLUE, t: 'blue', n: 'parameters' }, G: { c: SUB, t: 'amber', n: 'gradient' }, O: { c: 'var(--mute)', t: 'mute', n: 'optimizer state' }, A: { c: 'var(--ink)', t: 'ink', n: 'activation', dash: 1 } };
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
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Ring · Ulysses' },
  { id: 'p3', tag: 'PART 3', name: 'USP · Llama' },
  { id: 'p4', tag: 'PART 4', name: 'Load' },
  { id: 'p5', tag: 'PART 5', name: 'Compose' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];

/* ---------- 구조 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 위: transformer 층 하나를 GPU N개가 sequence로 나눠 계산하는 경로, 아래: GPU를 병렬 축으로 묶는 배치. 칸: [x, y, w, h, 이름, 바꾼 PART, 일부 방법에만 있는 칸이면 1(점선), 칸 아래 회색 글자] */
const MAP = {
  docs: [20, 180, 150, 40, 'packed docs', [4], 1, 'documents packed together'], split: [200, 180, 160, 40, 'sequence split', [3, 4]], qkv: [390, 180, 120, 40, 'Q · K · V'],
  comm: [540, 180, 170, 40, 'K · V exchange', [2, 3, 4], 0, 'ring · all-to-all · all-gather'], attn: [740, 180, 160, 40, 'attention', [2, 4]], mlp: [930, 180, 150, 40, 'MLP · MoE', [5]],
  mesh: [20, 400, 230, 40, 'device mesh order', [3, 5]], fold: [290, 400, 230, 40, 'MoE layer mapping', [5], 1, 'separate from attention'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [논문, 가리키는 칸, 바꾼 것] */
const MAP_NOTES = {
  0: [[2, 'PART 2 Ring · Ulysses', 'K · V by ring or all-to-all, overlapped'], [3, 'PART 3 USP · Llama 3', '2D exchange, causal balance, AG CP'], [4, 'PART 4 Load · linear', 'per-doc split, linear-attention state'], [5, 'PART 5 Assembly', 'stack via DeviceMesh, own MoE mapping']],
  2: [['Ring Self-Attention', ['comm'], 'pass K and V around a ring'], ['Ulysses', ['comm', 'attn'], 'all-to-all: sequence split to heads'], ['Ring Attention', ['comm', 'attn'], 'compute the current block while receiving']],
  3: [['USP', ['comm', 'split'], 'Ulysses rows · Ring columns, 2N chunks'], ['Llama 3 4D', ['comm', 'mesh'], 'K · V all-gather, [TP, CP, PP, DP] order']],
  4: [['WLB-LLM', ['docs', 'split'], 'split per document for equal compute'], ['KCP', ['attn', 'comm'], 'linear-attention state via prefix scan']],
  5: [['TorchTitan', ['mesh'], 'stack axes via DTensor · DeviceMesh'], ['MoE Parallel Folding', ['fold', 'mlp'], 'fold MoE groups apart from attention']] };
/* 고정 선: 위 상자는 층 하나의 계산 경로, 아래 상자는 GPU 배치 */
const MAP_WIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), dl = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:1.5;stroke-dasharray:6 5');
  return B(0, 96, 1250, 170, 'var(--line)', 'var(--soft)', 16) + T(16, 122, 'one transformer layer: sequence split over N GPUs (CP)', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [[170, 199], [360, 389], [510, 539], [710, 739], [900, 929]].map(([a, b]) => ar(a, 200, b, 200)).join('') + ar(1080, 200, 1110, 200) + T(1122, 207, 'y', { a: 'start', z: 19, b: 800 })
    + B(0, 330, 1250, 150, 'var(--mute)', 'none', 14, true) + T(16, 356, 'GPU placement: parallel axes as a mesh', { a: 'start', z: 16, b: 700, c: 'mute' }) + ar(250, 420, 289, 420)
    + dl(625, 266, 625, 330) + T(640, 304, 'which GPUs group together', { a: 'start', z: 15, b: 700, c: 'mute' }); })();
const MAPCFG = { M: MAP, notes: MAP_NOTES, wires: MAP_WIRES, nx: 1290, ny: 330, sub: 'Structure map',
  foot: ['Green border = cell changed by this deck’s papers, number = PART that changed it. Dashed cells exist only in some methods. Conceptual: one layer.', 'Green border = cell changed by this PART’s papers, number = paper on the right, faded text = cell changed in another PART. Dashed cells exist only in some methods.'] };

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Parallelism C: Context / Composition', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:100px;line-height:1.15' }, 'Parallelism C<br>Context / Composition')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From Ring Self-Attention<br>to MoE Parallel Folding') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['CP branch', 'Ring Self-Attention → Ulysses · Ring Attention → USP', 'Split the sequence over GPUs and passed K · V around a ring, then branched into an all-to-all transpose along heads (Ulysses) and a ring hidden behind compute (Ring Attention); USP mixes both on a 2D mesh', ''],
    ['Where the branches meet', 'Llama 3 4D', 'Put K · V all-gather CP into the [TP, CP, PP, DP] order to train 405B at 131K. WLB-LLM handles the imbalance that layout causes on packed documents, and KCP handles CP for linear attention', 'gl'],
    ['Composition branch', 'TorchTitan · MoE Parallel Folding', 'TorchTitan stacks FSDP · TP · PP · CP on one DeviceMesh; Folding gives attention and MoE layers different mappings, freeing EP from DP', ''],
    ['Open problems', 'Dynamic CP · config automation · hybrid attention', 'Changing CP per input length, picking parallel degrees by hand, and mixing different CP per layer type', '']];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'CP kept changing the collective that moves K · V,\nand **composition moved to per-layer mappings**', short: 'Conclusion', cues: [],
    body: K.map((k, i) => cardS({ x: 120 + (i % 2) * 850, y: 352 + Math.floor(i / 2) * 304, w: 830, h: 284, d: .2 + i * .1, cls: k[3], head: k[0] }, inner(34, 78, 760, 22, k[1], 'b8 ' + (i === 1 ? 'g' : '')) + inner(34, 128, 760, 19, k[2], 'b5'))).join('') });
}
/* 동기 ①: A · B deck이 넘긴 한계와 405B · 131K activation */
{
  const X0 = 170, W = 1200, X = (v) => X0 + v / 504 * W;
  const s = cap(X(74.5), 22, 250, 'H100 80 GB') + mbar(X0, 34, W, 52, [['A', 504, 'layer inputs of 126 layers']], 504, 'no CP', '504 GiB')
    + mbar(X0, 108, W, 52, [['A', 63, '']], 504, 'TP 8 + SP', '') + T(X(74.5) + 14, 141, '63 GiB', { a: 'start', z: 19, b: 800 }) + mbar(X0, 182, W, 52, [['A', 3.94, '']], 504, '+ CP 16', '3.9 GiB') + hlb(X0 - 5, 177, 120, 62);
  const C = [['Left over from Parallelism A', 'CP · integration · automation: splitting attention over long sequences and setting several axes at once'],
    ['Left over from Parallelism B', 'Long context: splitting attention activations stays outside PP · EP. Multi-dimensional composition: setting the sizes and placement of PP · EP · TP · DP · CP at once']];
  slides.push({ part: 'p1', sub: 'Why it matters ① limits left by decks A · B', short: 'Motivation: limits',
    title: 'Layer inputs for 405B · 131K are 63 GiB even with TP · SP,\nso **CP 16 splits the sequence axis further**', cues: [],
    foot: foot('Example calculation: bf16 2 bytes × s × h × L, s = 131,072, h = 16,384, L = 126 (Llama 3, arXiv:2407.21783 Table 3); TP 8 · CP 16 is the 131K setup in Llama 3 Table 4. Assumes only layer inputs are stored, without PP · recompute (the recompute setting of the 128K stage is unverified). 504 / 8 = 63 GiB, 504 / (8 × 16) = 3.9 GiB. 80 GB = 74.5 GiB. Card text is from the last slides of Parallelism A · B.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 360, d: .2, head: 'Layer-input activations of one 405B sequence (131,072 tokens), per GPU' }, svs(40, 92, 1600, 250, 1, s))
      + C.map((c, i) => cardS({ x: 120 + i * 850, y: 732, w: 830, h: 208, d: .3 + i * .1, cls: 'gl', head: c[0] }, inner(34, 80, 760, 20, c[1], 'b5'))).join('') });
}
/* 동기 ②: 왜 attention만 어려운가 */
{
  let m = '';
  R(4).forEach((r) => { const y = r * 62; m += T(-12, y + 30, 'GPU ' + r, { a: 'end', z: 15, b: 700, c: 'mute' }) + blk(0, y, 110, 44, 'A', 'token chunk ' + r, 14) + AR(124, y + 22, 214, y + 22, 'var(--mute)', 2.5) + T(169, y + 14, 'MLP', { z: 14, b: 800, c: 'mute' }) + blk(222, y, 110, 44, 'A', 'output ' + r, 14); });
  const a = attn({ n: 4, cw: 84, ch: 56, rl: R(4).map((r) => 'GPU ' + r + ' · Q' + r), cl: R(4).map((j) => 'K · V ' + j), f: (i, j) => ({ t: String(i), h: i === 2 && j !== 2 }) });
  slides.push({ part: 'p1', sub: 'Why it matters ② why only attention is hard', short: 'Motivation: attention',
    title: 'MLP · norm compute each token on its own,\nbut **attention sees K · V on every GPU**', cues: [],
    foot: foot('Conceptual figure with 4 GPUs (bidirectional attention, cell = query chunk × K · V chunk, cell number = the GPU computing that cell).'),
    body: cardS({ x: 120, y: 352, w: 640, h: 588, d: .2, head: 'MLP: independent per token' }, svs(130, 100, 400, 250, 1, m) + inner(40, 400, 560, 19, 'Each GPU finishes with its own token chunk, so splitting the sequence needs no communication', 'b5'))
      + cardS({ x: 780, y: 352, w: 1020, h: 588, d: .3, cls: 'gl', head: 'attention: every token pair' }, svs(200, 110, 360, 250, 1, a)
        + inner(620, 110, 360, 19, 'To fill its row, GPU 2 must receive <b class="g">K · V chunks 0 · 1 · 3</b> from other GPUs (green cells)', 'b5') + inner(620, 260, 360, 19, 'Which collective moves K · V is what separates CP methods', 'b5 m')) });
}
/* 동기 ③: CP 세 선택지의 비용 모델 */
{
  const ring = coll({ pre: (r, j) => j === r ? ['A', 'KV' + r] : null, post: (r, j) => j === r || j === (r + 3) % 4 ? ['A', 'KV' + j] : null, op: 'ring 1 step', cw: 42, gx: 120 });
  const a2a = coll({ pre: (r, j) => ['A', 's' + r + 'h' + j], post: (r, j) => ['A', 's' + j + 'h' + r], op: 'all-to-all', cw: 42, gx: 120 });
  const ag = coll({ pre: (r, j) => j === r ? ['A', 'KV' + r] : null, post: (r, j) => ['A', 'KV' + j], op: 'all-gather', cw: 42, gx: 120 });
  const C = [['ring P2P: one chunk to the neighbor', ring, 'For N − 1 steps, each step sends one K · V chunk to the next GPU', 'can be hidden if block compute outlasts the transfer (Ring Attention)'],
    ['all-to-all: sequence ↔ head', a2a, ['per link ', tex(String.raw`4Nh/P`), ' (Ulysses); Megatron SP ', tex(String.raw`4Nh`)], 'GPU count cannot exceed head count (USP §3)'],
    ['all-gather: K · V to everyone', ag, 'Every GPU receives all of K · V. With GQA it is 1/8 the size of Q in 405B (Llama 3)', 'must finish before attention, so it is exposed on the critical path']];
  slides.push({ part: 'p1', sub: 'Why it matters ③ the CP cost model', short: 'CP cost',
    title: 'K · V moves by ring, all-to-all or all-gather,\nand **the three differ in volume and constraints**', cues: [],
    foot: foot('Example with 4 GPUs. KV<sub>r</sub>: K · V of GPU r’s sequence chunk, s<sub>i</sub>h<sub>j</sub>: head group j of sequence chunk i. N: sequence length, h: hidden, P: number of GPUs. 1/8 computed directly from 405B (8 KV heads, 128 heads; Llama 3 slide).'),
    body: C.map((c, i) => cardS({ x: 120 + i * 567, y: 352, w: 545, h: 588, d: .2 + i * .1, cls: i === 1 ? 'gl' : '', head: c[0] }, svs(70, 96, 480, 170, .95, c[1])
      + (typeof c[2] === 'string' ? inner(30, 300, 485, 19, c[2], 'b5') : svs(30, 300, 485, 40, 1, ML(0, 26, c[2], { a: 'start', z: 19, b: 600 })))
      + inner(30, 440, 485, 18, 'Constraint: ' + c[3], 'b5 m'))).join('') });
}
/* 계보도: 왼쪽 CP 갈래, 오른쪽 조립 갈래, 가운데 Llama 3 4D. 화살표 라벨 = 앞 방법이 남긴 한계(뒤 논문 첫 장의 막힌 지점).
 * 앞 논문의 남은 한계가 아닌 곳에서 온 문제는 호박색으로 출처를 적고, 부품 · 채택 · 평가 대상은 회색 점선으로 그린다 */
{
  const W = 250, H = 58, Yr = (r) => 6 + r * 144;
  const ST = { cp: ['var(--ink)', 'var(--soft)'], as: [BLUE, 'var(--bs)'], gt: [NEW, 'var(--gs)'], op: ['var(--soft2)', 'none'] };
  const N = {}, node = (id, x, r, name, sub, k, w) => { const y = Yr(r), ww = w || W; N[id] = { x, y, w: ww }; return B(x, y, ww, H, ST[k][0], ST[k][1], 10, k === 'op') + T(x + ww / 2, y + 25, name, { z: 18, b: 800, c: k === 'op' ? 'mute' : 'ink' }) + T(x + ww / 2, y + 46, sub, { z: 14, b: 500, c: 'mute' }); };
  const s = [['SP', 20, 0, 'Sequence Parallel', 'A deck · Megatron SP', 'op', 220], ['RS', 470, 0, 'Ring Self-Attention', '2021 · K · V around a ring', 'cp'],
    ['BP', 1080, 0, 'BPT', '2023 · part of Ring Attention', 'op', 220], ['M5', 1400, 0, 'Megatron-Core 5D', 'B deck · EP ⊆ DP', 'op'],
    ['UL', 200, 1, 'DeepSpeed-Ulysses', '2023-09 · all-to-all transpose', 'cp'], ['RA', 740, 1, 'Ring Attention', '2023-10 · overlapped ring', 'cp'],
    ['US', 470, 2, 'USP', '2024 · Ulysses × Ring 2D', 'cp'], ['L3', 1010, 2, 'Llama 3 4D', '2024 · all-gather CP', 'gt'], ['FO', 1400, 2, 'MoE Parallel Folding', '2025 · attention · MoE split', 'as'],
    ['KC', 740, 3, 'KCP (Kimi K3)', '2026 · state all-gather', 'cp'], ['WL', 1010, 3, 'WLB-LLM', '2025 · packed-doc balance', 'cp'], ['TT', 1400, 3, 'TorchTitan', '2024 · DeviceMesh 4D', 'as']].map((a) => node.apply(null, a)).join('');
  const EL = (x, y, t, c, a) => T(x, y, t, { a: a || 'start', z: 15, b: 700, c: c || 'mute' });
  const ln = (x1, y1, x2, y2, c, dash) => L(x1, y1, x2, y2, 'stroke:' + c + ';stroke-width:' + (dash ? 2 : 2.4) + (dash ? ';stroke-dasharray:7 5' : ''));
  const K = 'var(--ink)', M = 'var(--mute)';
  const e = ln(470, 35, 325, 35, K) + AR(325, 35, 325, 149, K, 2.4) + EL(337, 96, 'ring volume linear in message size') + EL(337, 116, 'tied to specific attention')
    + ln(720, 35, 865, 35, K) + AR(865, 35, 865, 149, K, 2.4) + EL(877, 96, 'comm. not overlapped') + EL(877, 116, 'builds L/N × L scores')
    + ln(325, 208, 325, 323, K) + AR(325, 323, 469, 323, K, 2.4) + EL(337, 240, 'SP degree ≤ heads') + EL(337, 260, 'head axis clashes with TP') + EL(337, 280, 'source: USP §3', 'amber')
    + ln(780, 208, 780, 323, K) + AR(780, 323, 721, 323, K, 2.4) + EL(768, 240, 'lower kernel efficiency', 0, 'end') + EL(768, 260, 'causal load imbalance', 0, 'end') + EL(768, 280, 'source: USP §3 · Striped', 'amber', 'end')
    + ln(990, 195, 1060, 195, NEW) + AR(1060, 195, 1060, 293, NEW, 2.4) + EL(1072, 236, 'document masks hard on a ring') + EL(1072, 256, 'source: Llama 3 §3.3.2', 'amber')
    + AR(865, 208, 865, 437, K, 2.4) + EL(877, 390, 'K · V exchange grows with length') + EL(877, 410, 'source: Kimi K3 §5.1.2', 'amber')
    + AR(1135, 352, 1135, 437, K, 2.4) + EL(1147, 384, 'the 2×CP chunk layout') + EL(1147, 404, 'balances only for 1 doc') + EL(1147, 424, 'source: WLB-LLM §3.1', 'amber')
    + AR(1525, 64, 1525, 293, BLUE, 2.4) + EL(1513, 150, 'EP ⊆ DP binds EP degree to DP', 0, 'end') + EL(1513, 170, 'forced to share attention’s mapping', 0, 'end') + EL(1513, 190, 'source: Folding §3.2', 'amber', 'end')
    /* 점선: 앞 deck 출처 · 부품 · 채택 · 평가 대상 */
    + ln(130, 64, 130, 179, M, 1) + ln(130, 179, 189, 179, M, 1) + AR(189, 179, 199, 179, M, 2) + EL(20, 228, 'Megatron SP: 4Nh per link') + EL(20, 248, 'source: Ulysses §3.2', 'amber')
    + ln(1190, 64, 1190, 165, M, 1) + ln(1190, 165, 1000, 165, M, 1) + AR(1000, 165, 990, 165, M, 2)
    + ln(595, 352, 595, 540, M, 1) + ln(595, 540, 1600, 540, M, 1) + ln(1600, 540, 1600, 507, M, 1) + AR(1600, 507, 1600, 497, M, 2) + EL(610, 530, 'adopted: Ring Attention + causal load balancing (TorchTitan App. B.5)')
    + ln(1260, 323, 1350, 323, M, 1) + ln(1350, 323, 1350, 467, M, 1) + ln(1350, 467, 1389, 467, M, 1) + AR(1389, 467, 1399, 467, M, 2) + T(1305, 314, 'evaluated', { z: 14, b: 700, c: 'mute' });
  const lg = [['cp', 'CP branch'], ['as', 'composition branch'], ['gt', 'where the branches meet'], ['op', 'earlier deck · selected (dashed: part · adopted · evaluated)']].map((g, i) => B(i * 300, 572, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'op') + T(38 + i * 300, 591, g[1], { a: 'start', z: 17, b: 600 })).join('')
    + T(0, 624, 'amber: source of a problem not left by the previous method', { a: 'start', z: 16, b: 600, c: 'amber' })
    + T(0, 654, 'CP selected · causal balance: Striped · DistFlashAttn\u20032D: LoongTrain\u2003memory: FPDT · ALST · Untied Ulysses\u2003variable length: FlexSP · DCP\u2003inference: Meta CP inference\u2003linear: LASP · LASP-2', { a: 'start', z: 17, b: 500, c: 'mute' })
    + T(0, 682, 'Composition · automation selected: GSPMD · Alpa · MIP planner · heterogeneous auto-parallel', { a: 'start', z: 17, b: 500, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Each method fixed the limit left before (arrow labels),\nand **the CP and composition branches meet in Llama 3**', short: 'Lineage map',
    cues: [cue('How to read', 'Ulysses (2023-09-25) came out before Ring Attention (2023-10-03), so both branch side by side from Ring Self-Attention. Llama 3 does not cite USP, so there is no USP → Llama 3 arrow')],
    body: svg(120, 318, 1680, 690, G(.15, s) + G(.3, e) + G(.2, lg)) });
}
/* 통일 표기 */
{
  const a = attn({ n: 4, cw: 46, ch: 34, rl: R(4).map((r) => 'GPU ' + r), f: (i, j) => j > i ? null : { t: String(i), h: i === 3 && j === 1 } });
  const m = mesh({ cw: 60, ch: 34, xs: [0, 72, 170, 242], ys: [0, 70], lab: (i, j) => 'GPU ' + (4 * i + j), z: 13, boxes: [[0, 0, 0, 1, TPc, 6], [0, 2, 0, 3, TPc, 6], [1, 0, 1, 1, TPc, 6], [1, 2, 1, 3, TPc, 6], [0, 0, 0, 3, CPc, 16], [1, 0, 1, 3, CPc, 16]] });
  const c = coll({ pre: (r, j) => ['A', 's' + r + 'h' + j], post: (r, j) => ['A', 's' + j + 'h' + r], op: 'all-to-all', cw: 50, ch: 26, gx: 100 });
  const t = tl({ lanes: ['compute', 'comm.'], T: 5, u: 70, rh: 30, lw: 70, segs: [[0, 0, 1, 'blk 0', 'F'], [0, 1, 1, 'blk 1', 'F'], [0, 2, 1, 'blk 2', 'F'], [1, 0, 1, 'K · V', 'A', 1], [1, 1, 1, 'K · V', 'A', 1]] });
  slides.push({ part: 'p1', sub: 'Unified notation', title: 'The figures of decks A · B are reused as is,\nand **only an attention grid and a mesh are added**', short: 'Unified notation', cues: [],
    foot: foot('Figure values are illustrative. Legend: activation (dashed box) = Q · K · V · output, parameters (blue). Mesh border colors are given in each figure (e.g. blue TP, green CP).'),
    body: cardS({ x: 120, y: 352, w: 830, h: 284, d: .2, cls: 'gl', head: 'New figure ① attention grid (attn)' }, svs(110, 86, 240, 160, .9, a)
        + inner(400, 70, 400, 18, 'row = query chunk, column = K · V chunk, cell number = computing GPU, dashed cell = masked by causality, <b class="g">green border = cell to look at</b>', 'b5'))
      + cardS({ x: 970, y: 352, w: 830, h: 284, d: .3, cls: 'gl', head: 'New figure ② device mesh (mesh)' }, svs(60, 90, 320, 110, 1, m)
        + inner(420, 70, 380, 18, 'Borders group GPU boxes into parallel groups. <b class="g">Inner borders</b> mean closer rank numbers and faster links', 'b5'))
      + cardS({ x: 120, y: 656, w: 830, h: 284, d: .4, head: 'collective figure: before → after, row = rank' }, svs(100, 78, 520, 150, .82, c) + inner(40, 210, 760, 18, 'An all-to-all transpose only relabels cells as s<sub>i</sub>h<sub>j</sub>', 'b5 m'))
      + cardS({ x: 970, y: 656, w: 830, h: 284, d: .5, head: 'Timeline: across = progress, row = compute · comm.' }, svs(40, 84, 450, 80, 1, t) + inner(520, 80, 280, 18, 'black = attention block compute, dashed = K · V (activation) comm.', 'b5 m')) });
}

mapSlide(MAPCFG, 'p1', 0, 'This deck’s papers change **K · V exchange and sequence split**\nin a layer, and how GPUs are grouped', 'Structure map');

/* ---------- PART 2 Ring · Ulysses ---------- */
mapSlide(MAPCFG, 'p2', 2, 'The Ring · Ulysses branch splits the sequence,\nthen **rotates or transposes K · V across GPUs**', 'Ring · Ulysses map');
{
  const a = attn({ n: 4, cw: 80, ch: 62, rl: R(4).map((r) => 'GPU ' + r + ' · Q' + r), cl: R(4).map((j) => 'K ' + j), z: 16, f: (i, j) => ({ t: String(i), b: (i - j + 4) % 4 }) });
  const rows = [[tex(String.raw`\text{stage 1 (K around the ring): } S^{n} = Q^{n}K^{\top} \in \mathbb{R}^{\frac{L}{N}\times L}`), 96], [tex(String.raw`\text{stage 2 (V around the ring): } O^{n} = \textstyle\sum_{i} S^{n}_{i}\,V^{i}`), 176],
    [tex(String.raw`\text{total comm.: } 8(N-1)\cdot B\cdot Z\cdot \tfrac{L}{N}\cdot A\ \ (= \text{Megatron TP})`), 250]];
  slides.push({ part: 'p2', sub: 'Ring Self-Attention: problem and insight', short: 'RSA', steps: 3,
    title: 'A whole sequence had to fit on one GPU,\nso **K and V go around a ring to split the sequence**', cues: [],
    foot: foot(paper('Sequence Parallelism: Long Sequence Training from System Perspective', 2021, '2105.13120') + ' §3.1 Eq. 4 · §3.2.2. N: number of GPUs, L: sequence length, B: batch, Z: number of heads, A: head size. Figure: N = 4, bidirectional (the paper’s assumption). At step k, GPU r receives K chunk (r − k) mod 4 and fills cell (r, r − k).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'Each ring step receives one K chunk and fills a score cell (N = 4)' }, svs(150, 120, 340, 270, 1, a)
        + rows.map((r) => at(540, r[1], tx(r[0], 21))).join('') + inner(540, 360, 600, 18, 'S<sup>n</sup> is materialized and held, and comm. runs apart from compute', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'A whole sequence had to fit on one GPU, so input length was bound by its memory. TP (head axis) · PP (depth axis) are limited since heads · layers are far fewer than tokens (12 vs 512); Megatron caps BERT Base TP at 12'],
        ['i', 'Split the sequence into N chunks, keep only each chunk’s Q · K · V per GPU, and <b class="g">pass K and V one step around a ring</b>: each GPU keeps only its sub-sequence embeddings yet computes full attention']]) });
}
{
  const br = hbar(330, 14, 800, 50, 1.4, 4, 'var(--mute)', 'same 16 GPUs', '1.4×') + hbar(330, 90, 800, 50, 3, 4, NEW, 'up to 64 GPUs', '~3×');
  const ns = NS([['e', 'Controlled comparison (BERT Base, P100 16 GB, batch 64, no PP, vs Megatron TP): <b class="g">1.4×</b> max sequence length on the same 16 GPUs, ~3× at 64 GPUs. Weak scaling (PP 8), global batch 512: TP OOMs, RSA uses 8,491 MB. With Linformer, 114K tokens on 32 P100s'],
    ['l', 'No limitations section. Materializing S<sup>n</sup> (L/N × L) leaves a B · Z · L²/N memory term, and only bidirectional attention is covered. Ring Attention notes comm. does not overlap compute; Ulysses notes volume is linear in message size and tied to specific attention']], [900, 780]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'Ring Self-Attention: evidence and limits', short: 'RSA evidence',
    title: 'Max length was 1.4× TP’s on the same 16 GPUs,\nbut **L/N × L scores and exposed comm. remain**', cues: [],
    foot: foot('RSA §4.3 Fig. 5a · 5b, §4.2 Fig. 3a, §4.4 Table 4. Bars draw the multiples in the text ("1.4×", "around 3×").'),
    body: cardS({ x: 120, y: 352, w: 1180, h: ch, d: .2, head: 'Max sequence length vs TP (BERT Base, batch 64)' }, svs(40, 80, 1100, 150, Math.min(1, (ch - 90) / 150), br))
      + cardS({ x: 1325, y: 352, w: 475, h: ch, d: .3, head: 'The 13.7× max batch caveat' }, inner(30, 76, 415, 19, 'Compares RSA on <b class="g">64 GPUs</b> to Megatron on 12, so GPU counts differ', 'b5')) + ns.html });
}
{
  const c = coll({ pre: (r, j) => ['A', 's' + r + 'h' + j], post: (r, j) => ['A', 's' + j + 'h' + r], op: 'all-to-all', cw: 62, ch: 36, gx: 190 });
  slides.push({ part: 'p2', sub: 'Ulysses: problem and insight', short: 'Ulysses',
    title: 'Megatron SP keeps 4Nh per link at any GPU count,\nso **all-to-all transposes sequence into heads**', cues: [],
    foot: foot(paper('DeepSpeed Ulysses: System Optimizations for Enabling Training of Extreme Long Sequence Transformer Models', 2023, '2309.14509') + ' §3.1 Fig. 2 · §3.2. N: sequence length, h: hidden, P: number of GPUs. Figure: P = 4. The paper calls Ring Self-Attention ColAI-SP.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'One all-to-all before and after attention' }, svs(150, 112, 760, 180, 1, c)
        + inner(150, 76, 320, 18, 'before: GPU r = all heads of chunk r', 'b5 m') + inner(640, 76, 420, 18, 'after: GPU r = <b class="g">all chunks of head r</b>', 'b5')
        + at(40, 322, '<div class="abs nw b5" style="font-size:26px">per GPU ' + dimtag('N/P', 'h') + '&nbsp; ' + KT(tex(String.raw`\xrightarrow{\ \text{all-to-all}\ }`)) + ' &nbsp;' + dimtag('N', 'h/P') + '&nbsp; → per-head attention → &nbsp;' + dimtag('N/P', 'h') + '</div>')
        + at(40, 392, tx(tex(String.raw`\text{per link: } \underbrace{\tfrac{3Nh}{P}}_{\text{Q, K, V}} + \underbrace{\tfrac{Nh}{P}}_{\text{output}} = \boxed{\class{g}{\tfrac{4Nh}{P}}}\qquad (\text{Megatron SP: } 4Nh)`), 25))
        + inner(40, 510, 1100, 18, 'Model states are split by ZeRO-3 over the union of DP · SP groups', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'DP · TP · PP cannot split the sequence axis, and prior SP wastes memory · comm. Ring Self-Attention’s volume is linear in message size and fits only specific attention; Megatron SP (A deck) keeps 4Nh per link of all-gather · reduce-scatter at any GPU count'],
        ['i', 'One all-to-all right before attention turns the sequence split into a head split: each GPU holds the full sequence for some heads and runs attention with any kernel, and <b class="g">per-link volume is 4Nh/P</b>, constant when N and P grow together']]) });
}
{
  const br = hbar(230, 12, 760, 46, 165.5, 180, 'var(--mute)', '64 GPUs', '165.5') + hbar(230, 76, 760, 46, 157.4, 180, 'var(--mute)', '128 GPUs', '157.4') + hbar(230, 140, 760, 46, 136.1, 180, SUB, '256 GPUs', '136.1');
  const ns = NS([['e', 'Comparison with the previous method (A100, GPT 7B · 32 GPUs, 30B · 64, vs Megatron SP; both use their best SP degree · micro-batch, Ulysses adds ZeRO-3): with dense attention it is always faster where both run, and runs longer sequences. Abstract headline <b class="g">"2.5x faster with 4x longer sequence length"</b>; sparse: 2×+ throughput · 4× length. Individual figure values unverified'],
    ['l', 'More GPUs slowly lower per-GPU throughput due to comm. (bars above), and the local kernel bottlenecks sparse attention. USP notes the SP degree cannot exceed heads: max 8 with GQA (Llama3-8B, 8 KV heads), none with MQA, and it clashes with TP on the head axis (source: USP §3)']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p2', sub: 'Ulysses: evidence and limits', short: 'Ulysses evidence',
    title: 'It ran 4× longer sequences 2.5× faster,\nbut **the SP degree is bound to the head count**', cues: [],
    foot: foot('Ulysses abstract · §4.2 · §4.3 · §4.4 Table 2 (GPT 7B, global batch 8, fixed 131,072 tokens, TFLOPs per GPU).'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, head: 'Fixed 131K · GPT 7B: TFLOPs per GPU as GPUs grow' }, svs(250, 70, 1100, 200, Math.min(1, (ch - 80) / 200), br)) + ns.html });
}
drv({ part: 'p2', sub: 'Ring Attention: derivation', short: 'Ring derivation', steps: 2,
  title: 'Even blockwise, stored layer outputs grow with length,\nso **K · V blocks circle a ring, hidden behind compute**',
  head: 'How large must a block be for compute to outlast transfer?',
  rows: [[tex(String.raw`\text{one block: compute } 4dc^2\ \text{FLOPs},\qquad \text{K · V transfer } 4cd\ \text{bytes}`), 0, 120],
    [tex(String.raw`\dfrac{4dc^2}{F} \ \ge\ \dfrac{4cd}{B}\ \ \Rightarrow\ \ \boxed{\class{g}{c \ \ge\ F/B}}`), 1, 140],
    [tex(String.raw`\text{stored per GPU: } \underbrace{6}_{\text{Q, K, V, incoming K · V, output}}\,bch\ \text{bytes}\quad(\text{independent of } s)`), 2, 140]],
  z: 25, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Blockwise compute (memory-efficient attention, BPT) removed the attention matrix, but each layer’s output must be stored: even a small hidden-1024 model needs over 1000 GB for 100M tokens at batch 1. The earlier ring method (Ring Self-Attention) cannot overlap comm. with compute'],
    ['i', 'Attention of a query block over K · V blocks is the same in any order once block statistics (max · sum) are rescaled, so <b class="g">computing the current block while receiving</b> removes comm. overhead whenever block compute outlasts transfer']],
  foot: foot(paper('Ring Attention with Blockwise Transformers for Near-Infinite Context', 2023, '2310.01889') + ' §3. F: FLOPS per GPU, B: link bandwidth, c: block size (tokens), d: hidden, b: batch, h: hidden (the paper’s symbol in the memory formula), s: sequence length. Implemented with jax.lax.ppermute.') });
{
  /* 원리 장: BPT(GPU 하나가 sequence 전체) 대 Ring Attention(GPU마다 block 하나, K · V는 ring). 막대는 원문의 BPT 대비 최대 문맥(7B, A100 32장) */
  const lt = (y, t, c, z) => T(24, y, t, { a: 'start', z: z || 18, b: z ? 800 : 600, c: c || 'mute' });
  const B1 = lt(30, 'BPT: one GPU holds the whole sequence, blockwise') + R(4).map((j) => B(110 + j * 130, 56, 120, 36, SUB, 'var(--soft)', 4) + T(170 + j * 130, 80, 'block ' + j, { z: 15, b: 700, c: 'amber' })).join('') + T(24, 80, 'GPU 0', { a: 'start', z: 16, b: 700, c: 'mute' })
    + lt(150, 'stores layer outputs for the whole sequence', 'ink', 20) + lt(182, 'the paper: even hidden 1024 needs > 1000 GB at 100M tokens');
  const A1 = lt(30, 'Ring Attention: one block per GPU, K · V on a ring') + R(4).map((r) => T(24, 80 + r * 40, 'GPU ' + r, { a: 'start', z: 16, b: 700, c: 'mute' }) + R(4).map((j) => kc(110 + j * 130, 56 + r * 40, 120, 32, j === r ? 'a' : 'x', j === r ? 'block ' + j : '', 15)).join('')).join('')
    + R(3).map((r) => AR(650, 76 + r * 40, 650, 108 + r * 40, NEW, 2)).join('') + L(650, 196, 700, 196, 'stroke:var(--g);stroke-width:2') + L(700, 196, 700, 72, 'stroke:var(--g);stroke-width:2') + AR(700, 72, 656, 72, NEW, 2)
    + T(712, 140, 'K · V', { a: 'start', z: 16, b: 800, c: 'g' })
    + lt(250, '6bch bytes per GPU (independent of s)', 'g', 20) + lt(282, 'compute while receiving: example 7 slots → 4') + ML(24, 340, ['order-free rescaling: ', tex(String.raw`O' = e^{m-m'}O + e^{S_j - m'}V_j`)], { a: 'start', z: 18 });
  principle({ part: 'p2', sub: 'Ring Attention: figure', short: 'Ring figure', labs: ['Before', 'After', 'Unchanged'],
    title: 'Computing received blocks while K · V arrive gives\nfull attention **with one block per GPU**', metric: 'max context (7B, 32 A100s)',
    B: { h: 'BPT: blockwise, whole sequence per device', fig: B1, v: 128, t: '128K' }, A: { h: 'Ring Attention: blocks split over GPUs', fig: A1, v: 4096, t: '4,096K' },
    keep: 'Same 7B, 32 A100s (InfiniBand), tokens per batch, FSDP and full gradient checkpointing',
    foot: foot('Ring Attention §3 · Algorithm 1. Conceptual figure (4 GPUs). 7 → 4 slots is the example timeline of a non-overlapped ring vs Ring Attention (one GPU, 4 blocks, compute 1 slot = transfer 1 slot). Rescaling follows the FlashAttention (arXiv:2205.14135) block update, also updating row-wise m · ℓ and ending with O/ℓ. Bars: the paper’s max context vs BPT (8 A100 NVLink 8×, TPU v4-1024 512×); bars start at 0.') });
}
{
  const R3 = [['Setup (same tokens per batch)', 'BPT', 'Ring Attention', 'Ratio'], ['8 × A100 NVLink · 7B', '32K', '256K', '8×'], ['32 × A100 InfiniBand · 7B', '128K', '4,096K', '32×'], ['TPU v4-1024 · 3B', '32K', '16,384K', '512×']];
  const M3 = [['Device', 'Min sequence per GPU'], ['A100 NVLink', '6.2K'], ['A100 InfiniBand', '149.5K'], ['TPU v4', '6.2K']];
  const ns = NS([['e', 'Controlled comparison (same model · hardware · tokens per batch, FSDP, full checkpointing; max context vs BPT): 8 A100 NVLink 7B 32K → 256K (8×), 32 A100 IB 7B 128K → 4,096K (<b class="g">32×</b>), TPU v4-1024 3B 32K → 16,384K (512×), scaling with devices. MFU (Table 4) unverified'],
    ['l', 'No limitations section. Blocks must be ≥ F/B, so InfiniBand needs 149.5K tokens per GPU. Striped Attention notes causal masks run no faster than unmasked; USP notes small blocks lower kernel efficiency and causal imbalance is unhandled']], [900, 780]);
  slides.push({ part: 'p2', sub: 'Ring Attention: evidence and limits', short: 'Ring evidence',
    title: 'Max context grew with device count over BPT,\nbut **InfiniBand needs 149.5K tokens per GPU**', cues: [],
    foot: foot('Ring Attention §5.1 Table 3 (K = 1,000 tokens, ×1e3 in the paper), §3 Table 2 (min sequence per GPU = 6c, c = F/B).'),
    body: table(120, 352, [380, 160, 220, 160], R3, 60, 19, (i, j) => j === 3 && i > 0, .2) + table(1100, 352, [340, 320], M3, 60, 19, (i, j) => i === 2 && j === 1, .3) + ns.html });
}

/* ---------- PART 3 USP · Llama 3 ---------- */
mapSlide(MAPCFG, 'p3', 3, 'USP and Llama 3 fit **the K · V exchange and GPU order**\nto scale and links', 'USP · Llama 3 map');
const USPP = paper('USP: A Unified Sequence Parallelism Approach for Long Context Generative AI', 2024, '2405.07719');
{
  const xs = [0, 120, 240, 360], ys = [0, 80, 190, 270];
  let m = mesh({ cw: 96, ch: 50, xs, ys, lab: (i, j) => 'GPU ' + (4 * i + j), boxes: R(4).map((r) => [r, 0, r, 3, TPc, 10]) });
  xs.forEach((x) => { m += L(x + 48, 50, x + 48, 80, 'stroke:var(--ink);stroke-width:2.4;stroke-dasharray:6 4') + L(x + 48, 130, x + 48, 190, 'stroke:var(--ink);stroke-width:2.4;stroke-dasharray:6 4') + L(x + 48, 240, x + 48, 270, 'stroke:var(--ink);stroke-width:2.4;stroke-dasharray:6 4'); });
  m += L(-30, 160, 486, 160, 'stroke:var(--amber);stroke-width:2.5;stroke-dasharray:9 6') + T(496, 166, 'node boundary (RDMA)', { a: 'start', z: 15, b: 700, c: 'amber' })
    + T(208, 352, 'column (dashed) = Ring group: P2P', { z: 15, b: 800 }) + T(208, -22, 'row (blue) = Ulysses group: all-to-all', { z: 15, b: 800, c: 'blue' });
  slides.push({ part: 'p3', sub: 'USP: problem and insight', short: 'USP',
    title: 'Ulysses is capped by heads, Ring by kernel efficiency,\nso **a 2D mesh of the SP group uses both**', cues: [],
    foot: foot(USPP + ' §3 Algorithm 1, Fig. 4. Conceptual figure of the §5.4 setup (2 nodes of 8 A800s, Ulysses 4 × Ring 4). SP degree = Ulysses degree × Ring degree.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: '16 GPUs = Ulysses 4 × Ring 4' }, svs(90, 130, 640, 380, 1, m)
        + inner(750, 90, 400, 19, '1. All-to-all within a row: sequence split → head split<br>2. Load-balanced Ring Attention along columns<br>3. All-to-all within the row back', 'b5')
        + inner(750, 300, 400, 19, 'Even Llama3-8B (8 KV heads) reaches <b class="g">SP 16</b>: Ulysses 4 fits in the heads, Ring 4 has no head limit', 'b5'))
      + NC(1325, 352, 475, 588, [['p', 'Ulysses and Ring were seen as either-or (Megatron-DeepSpeed uses Ulysses, Megatron-LM Ring). Ulysses’ SP degree cannot exceed heads (KV heads with GQA), so max 8 on Llama3-8B, and it clashes with TP on the head axis. Ring splits matmuls finely, losing efficiency, and has causal load imbalance'],
        ['i', 'Both split the sequence axis, so treating the SP group as a 2D mesh with <b class="g">Ulysses (all-to-all) on rows and Ring (P2P) on columns</b> lifts the head limit and puts all-to-all on fast links, P2P on slow ones']]) });
}
{
  const ev = attn({ n: 4, cw: 76, ch: 54, rl: R(4).map((r) => 'GPU ' + r), z: 16, f: (i, j) => j > i ? null : { t: j === i ? '½' : '1' } });
  const ord = [0, 1, 2, 3, 3, 2, 1, 0];
  const bl = attn({ n: 8, cw: 36, ch: 26, g: 3, rl: ord.map((r) => 'GPU ' + r), lz: 13, z: 13, f: (i, j) => j > i ? null : { t: j === i ? '½' : '1', h: ord[i] === 3 } });
  const bars = (v) => v.map((x, r) => mbar(110, r * 40, 560, 30, [['A', x, '']], 3.5, 'GPU ' + r, String(x))).join('');
  slides.push({ part: 'p3', sub: 'USP: causal load balance', short: 'USP balance',
    title: 'An even split of a causal mask gives GPU3 7× GPU0’s work,\nso **2N chunks are paired symmetrically** to balance it', cues: [],
    foot: foot('USP §3 Fig. 3. Cell number = attention work (one cell of the 4 × 4 grid = 1, diagonal cells half), bars = sum per GPU. Even split: GPU r has r + ½, so 3.5 / 0.5 = 7×. 2N chunks (N = 4): rank r gets chunks r and 7 − r, (r + ½) + (7 − r + ½) = 8 small cells = 2 large cells. The paper reorders RoPE positions the same way and says Megatron-LM already has a similar implementation.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, head: 'Even split: the sequence in 4 chunks' }, svs(220, 80, 320, 240, 1, ev) + svs(60, 360, 720, 160, 1, bars([0.5, 1.5, 2.5, 3.5]))
        + inner(40, 530, 760, 18, 'Lower rows see more keys, so GPU3 takes the longest', 'b5 m'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .3, cls: 'gl', head: '2N chunks: 8 chunks paired as (r, 7 − r)' }, svs(220, 80, 320, 240, .95, bl) + svs(60, 360, 720, 160, 1, bars([2, 2, 2, 2]))
        + inner(40, 530, 760, 18, 'Giving each GPU a short and a long row makes <b class="g">every GPU 2</b> (green = GPU3’s two rows)', 'b5')) });
}
{
  const br = T(0, 0, '64K', { a: 'start', z: 17, b: 800, c: 'mute' }) + hbar(290, 14, 640, 44, 137.48, 160, NEW, 'Ulysses 4 × Ring 4', '137.48') + hbar(290, 66, 640, 44, 121.83, 160, 'var(--mute)', 'Ring 16', '121.83')
    + T(0, 150, '80K', { a: 'start', z: 17, b: 800, c: 'mute' }) + hbar(290, 164, 640, 44, 148.90, 160, NEW, 'Ulysses 4 × Ring 4', '148.90') + hbar(290, 216, 640, 44, 132.86, 160, 'var(--mute)', 'Ring 16', '132.86');
  const ns = NS([['e', 'Controlled comparison (Llama3-8B, 2 nodes of 8 A800s · NVLink + RDMA, no TP, global batch 1, only Ulysses · Ring degrees vary): Ulysses 4 × Ring 4 hits 137.48 at 64K and 148.90 at 80K TFLOPS/GPU, <b class="g">13%, 12%</b> over Ring 16 (121.83, 132.86). On one A100 NVLink node (attention forward only) Ulysses 8 is fastest'],
    ['l', 'SP is less memory-efficient than TP-sp (Megatron SP): replacing TP-sp with SP does not lengthen sequences, and SP alone OOMs at 120K. DP beats SP if the batch splits. Only 2 nodes, no large-scale gain shown; ZeRO-3 · MoE are future work']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p3', sub: 'USP: belief and evidence', short: 'USP belief',
    title: 'Belief: pick either Ulysses or Ring →\nPaper: **mixing on 2 nodes is 13% faster than Ring 16**', cues: [],
    foot: foot('USP §3, §5.4 Table 6, §5.1 Table 4, §4 Tip 2 · Tip 5, Future Work. 13% = 137.48 / 121.83 − 1, 12% = 148.90 / 132.86 − 1 (the paper’s sentence).'),
    body: cardS({ x: 120, y: 352, w: 520, h: ch, d: .2, head: 'Belief (paper §3)' }, inner(30, 76, 460, 19, '"SP-Ulysses and SP-Ring are currently considered alternative strategies for SP, with the choice of one precluding the other."', 'b5'))
      + cardS({ x: 660, y: 352, w: 1140, h: ch, d: .3, cls: 'gl', head: 'Llama3-8B · 2 nodes: TFLOPS per GPU' }, svs(40, 96, 1060, 260, Math.min(1, (ch - 106) / 260), br)) + ns.html });
}
const L3P = paper('The Llama 3 Herd of Models', 2024, '2407.21783');
{
  const xs = [0, 100, 236, 336], ys = [0, 96, 246, 342];
  const m = mesh({ cw: 84, ch: 50, xs, ys, lab: (i, j) => 'GPU ' + (4 * i + j),
    boxes: [[0, 0, 3, 3, DPc, 52, 1], [0, 0, 1, 3, PPc, 36, 1], [2, 0, 3, 3, PPc, 36, 1]].concat(R(4).map((r) => [r, 0, r, 3, CPc, 20]), R(4).map((r) => [r, 0, r, 1, TPc, 8]), R(4).map((r) => [r, 2, r, 3, TPc, 8])) });
  const lg = mleg(0, 0, [[TPc, 0, 'TP'], [CPc, 0, 'CP'], [PPc, 1, 'PP'], [DPc, 1, 'DP (FSDP)']], 120);
  slides.push({ part: 'p3', sub: 'Llama 3 4D: problem and insight', short: 'Llama 3',
    title: 'At 128K, 405B no longer fits in each GPU’s HBM,\nso **GPUs are grouped in [TP, CP, PP, DP] order**', cues: [],
    foot: foot(L3P + ' §3.3.2 Fig. 5. The figure is the paper’s Fig. 5 example (16 GPUs, each degree 2): TP group GPU 0 · 1, CP group 0 · 2, PP group 0 · 4, DP group 0 · 8. DP is FSDP and does not reshard model shards after forward. USP Tip 7 (from inside: TP, SP-Ulysses, SP-Ring, ZeRO-DP, PP) puts PP outermost, but Llama 3 puts DP outermost.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: '16 GPUs, from inside TP → CP → PP → DP' }, svs(150, 136, 440, 400, .9, m) + svs(620, 96, 520, 30, 1, lg)
        + inner(620, 160, 520, 19, 'Inner axes stay <b class="g">inside a server (NVLink)</b>; the outermost DP (FSDP) runs weight prefetch · gradient reduce asynchronously to tolerate long latency', 'b5')
        + inner(620, 330, 520, 18, 'One box = consecutive rank numbers. A group = GPUs at the same position in sibling boxes', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'Training 405B on 16K H100 80 GB needs parameters · optimizer state · gradients · activations to fit in each GPU’s HBM; long inputs are the memory bottleneck, so CP extends to 128K. Ring-style CP overlaps comm. with compute but struggles with other masks such as document masks (source: Llama 3 §3.3.2 itself)'],
        ['i', 'With GQA, K · V is far smaller than Q, and attention is O(S²) while all-gather is O(S), so <b class="g">an exposed K · V all-gather is negligible</b> and any mask works. Axes with higher bandwidth needs go innermost (inside a server)']]) });
}
{
  const c = coll({ pre: (r, j) => j === r ? ['A', 'KV' + r] : null, post: (r, j) => ['A', 'KV' + j], op: 'all-gather (K · V)', cw: 54, ch: 32, gx: 200 });
  const U = { lanes: ['compute', 'comm.'], T: 5, u: 120, rh: 34, lw: 80 };
  const ring = tl(Object.assign({ segs: [[0, 0, 1, 'block 0', 'F'], [0, 1, 1, 'block 1', 'F'], [0, 2, 1, 'block 2', 'F'], [0, 3, 1, 'block 3', 'F'], [1, 0, 1, 'K · V', 'A', 1], [1, 1, 1, 'K · V', 'A', 1], [1, 2, 1, 'K · V', 'A', 1]], end: 4 }, U));
  const ag = tl(Object.assign({ segs: [[1, 0, .6, 'AG', 'A', 1], [0, .6, 4, 'local Q × all K · V (document mask as is)', 'F']], end: 4.6 }, U));
  const qk = mbar(80, 20, 300, 40, [['A', 16384, '16,384']], 16384, 'Q', '') + mbar(80, 90, 300, 40, [['A', 2048, '']], 16384, 'K + V', '2,048') + hlb(76, 86, 50, 48);
  slides.push({ part: 'p3', sub: 'Llama 3 4D: all-gather CP', short: 'Llama 3 figure',
    title: 'An all-gather of K · V exposes comm.,\nbut **in 405B, K + V is 1/8 of Q**', cues: [],
    foot: foot('Llama 3 §3.3.2, Table 3 (405B: hidden 16,384, 128 heads, 8 KV heads). Per token K + V = 2 × 8 × 128 = 2,048, Q = 16,384 (computed directly). Conceptual timeline (CP 4, one block per cell, AG = all-gather). CP rank i gets chunks i and 2 × CP − 1 − i (same shape as USP’s 2N-chunk layout).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'Gather all K · V before attention' }, svs(150, 80, 820, 160, 1, c)
        + inner(40, 262, 1100, 18, 'ring (Ring Attention): hides comm. under compute but must fit the mask per block', 'b5 m') + svs(30, 290, 700, 80, 1, ring)
        + inner(40, 400, 1100, 18, 'all-gather: <b class="g">one short exposed comm.</b>, then compute in one go', 'b5') + svs(30, 428, 700, 80, 1, ag))
      + cardS({ x: 1325, y: 352, w: 475, h: 588, d: .3, head: 'Elements per token (405B)' }, svs(30, 90, 420, 150, 1, qk) + inner(36, 300, 400, 19, '8 KV heads · head dim 128 make K + V 1/8 of Q', 'b5') + inner(36, 400, 400, 18, 'The paper’s argument: attention O(S²) vs all-gather O(S)', 'b5 m')) });
}
{
  const R4 = [['GPU', 'TP', 'CP', 'PP', 'DP', 'sequence', 'BF16 MFU'], ['8,192', '8', '1', '16', '64', '8,192', '43%'], ['16,384', '8', '1', '16', '128', '8,192', '41%'], ['16,384', '8', '16', '16', '8', '131,072', '38%']];
  const ns = NS([['e', '<b class="g">No controlled comparison</b> (no all-gather vs ring CP measurement under equal conditions). Headline (405B pretraining, H100, BF16 MFU): 8,192 GPUs (TP 8, PP 16, DP 64, 8K) 43%; 16,384 (TP 8, PP 16, DP 128, 8K) 41%; 16,384 (TP 8, CP 16, PP 16, DP 8, 131,072 tokens) 38%'],
    ['l', 'All-gather latency stays on the critical path, and finding a no-OOM setup with minimal comm. was hard enough to need a memory estimator and performance projector. WLB-LLM measured that the 2×CP chunk layout unbalances CP ranks on packed documents (source: WLB-LLM §3.1)']], [880, 800]);
  slides.push({ part: 'p3', sub: 'Llama 3 4D: evidence and limits', short: 'Llama 3 evidence',
    title: 'Arguing small GQA K · V needs no hidden comm.,\nit **reached 38% MFU at CP 16 · 131K (uncontrolled)**', cues: [],
    foot: foot('Llama 3 §3.3.2 Table 4. The paper attributes 43% → 41% to a smaller batch per DP group to keep the global batch. Its reason for departing from practice (hiding with a ring) is the sentence "Although the all-gather communication latency is exposed in the critical path, we still adopt this approach".'),
    body: table(120, 352, [190, 110, 110, 110, 110, 190, 190], R4, 60, 19, (i, j) => i === 3 && (j === 2 || j === 6), .2)
      + cardS({ x: 1210, y: 352, w: 590, h: 264, d: .3, head: 'all-gather CP vs ring CP' }, inner(30, 80, 530, 22, 'No same-condition measurement', 'b8 g') + inner(30, 140, 530, 18, 'The argument is the GQA size ratio (1/8) and complexity', 'b5 m')) + ns.html });
}

/* ---------- PART 4 부하 · linear ---------- */
mapSlide(MAPCFG, 'p4', 4, 'The load · linear branch handles **per-document splits**\nand state exchange for linear attention', 'Load · linear map');
{
  const docOf = (t) => t < 8 ? 0 : 1, pos = (t) => t < 8 ? t : t - 8;
  const seqR = (t) => [0, 1, 1, 0][Math.floor(t / 3)], docR = (t) => [0, 1, 1, 0][t < 8 ? Math.floor(t / 2) : t - 8];
  const grid = (rk) => attn({ n: 12, cw: 22, ch: 22, g: 2, z: 11, f: (i, j) => docOf(i) === docOf(j) && j <= i ? { t: String(rk(i)), h: rk(i) === 1 } : null });
  const load = (rk) => [0, 1].map((r) => R(12).filter((t) => rk(t) === r).reduce((a, t) => a + pos(t) + 1, 0));
  const bars = (rk) => { const v = load(rk); return v.map((x, r) => mbar(90, r * 44, 300, 32, [['A', x, '']], 31, 'rank ' + r, String(x))).join(''); };
  slides.push({ part: 'p4', sub: 'WLB-LLM: problem and insight', short: 'WLB-LLM',
    title: 'On packed docs, 2×CP chunks give ranks unequal work,\nso **each document is split for equal compute**', cues: [],
    foot: foot(paper('WLB-LLM: Workload-Balanced 4D Parallelism for Large Language Model Training', 2025, '2503.17924') + ' §1 Fig. 1, §3.1 Fig. 4, §5.1 Fig. 9. Illustrative example (CP 2, 12 tokens = doc A 8 + doc B 4, cell = token pair, cell number = computing rank, green = rank 1). Bars = cells under the document mask: per-sequence uses 4 chunks of 3 tokens with rank 0 taking chunks 0 · 3, 15 vs 31; per-document splits each doc into 4 chunks, 23 vs 23.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'Sequence packing doc A (8 tokens) + doc B (4 tokens), CP 2' }, inner(60, 76, 500, 18, 'per-sequence: the sequence in 4 chunks (Llama 3)', 'b5 m') + svs(110, 114, 288, 288, 1, grid(seqR)) + svs(60, 420, 460, 90, 1, bars(seqR))
        + inner(620, 76, 520, 18, 'per-document: 4 chunks <b class="g">per document</b>', 'b5') + svs(680, 114, 288, 288, 1, grid(docR)) + svs(630, 420, 460, 90, 1, bars(docR)))
      + NC(1325, 352, 475, 588, [['p', 'In Meta’s internal 8K-GPU · 128K training, the slowest GPU computes 1.44× longer than others. Under document masks later tokens of long docs need more attention, yet PP packs docs to equal length and CP splits sequences into 2×CP equal-token chunks (source: WLB-LLM’s own measurement, citing the Llama 3 layout)'],
        ['i', 'Packing and splitting for <b class="g">equal compute · comm.</b> per GPU, not equal tokens, removes the imbalance; since a few very long docs cause it, delaying only those docs barely hurts data randomness']]) });
}
{
  const V = [['Plain-4D', 1, 'var(--mute)'], ['+ CP per-document', 1.02, 'var(--mute)'], ['+ CP adaptive choice', 1.05, 'var(--mute)'], ['+ PP variable length · delay', 1.28, 'var(--mute)'], ['WLB-LLM full', 1.33, NEW]];
  const br = V.map((v, i) => hbar(300, i * 50, 700, 38, v[1], 1.4, v[2], v[0], v[1].toFixed(2) + '×')).join('');
  const ns = NS([['e', 'Controlled comparison (7B, 128K, 32 H100 nodes, enabled one at a time on Plain-4D): per-document CP 1.02×, adaptive 1.05×, PP variable length + delay 1.28×, all <b class="g">1.33×</b>. 550M–70B · 64K/128K average: 1.23× Plain-4D, 1.19× Fixed-4D. 7B context 32K → 160K: 1.03 → 1.40×'],
    ['l', 'The CP gain is small (1.02–1.05×) due to the kernel efficiency vs balance trade-off, and shrinks in larger models as comm. grows. CP degree and layout stay fixed; the later DCP notes static CP causes needless comm. and compute imbalance']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'WLB-LLM: evidence and limits', short: 'WLB evidence',
    title: 'Enabling techniques one by one reaches 1.33×,\nbut **the CP stage adds only 1.02–1.05×**', cues: [],
    foot: foot('WLB-LLM §6.3 Fig. 13 (7B · 128K), §6.2 Fig. 12, Fig. 14. DCP: arXiv:2510.10620 abstract.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: ch, d: .2, head: 'Speed vs Plain-4D (7B · 128K)' }, svs(40, 86, 1100, 250, Math.min(1, (ch - 96) / 250), br))
      + cardS({ x: 1325, y: 352, w: 475, h: ch, d: .3, head: 'Longer context (7B)' }, inner(30, 76, 415, 30, '32K 1.03×', 'b8 m') + inner(30, 126, 415, 30, '160K <b class="g">1.40×</b>', 'b8')) + ns.html });
}
const K3P = paper('Kimi K3: Open Frontier Intelligence', 2026, '2607.24653');
drv({ part: 'p4', sub: 'KCP: derivation', short: 'KCP derivation', steps: 2,
  title: 'KDA’s delta rule does not fit CP that adds local states,\nso **it splits cumulative transition and local state**',
  head: 'Can the state entering rank i + 1 be prepared from local tokens?',
  rows: [[tex(String.raw`S_t = \class{dl_d-k_d-k}{\class{g}{M_t}}\,\class{dl_d-k_d-v}{S_{t-1}} + \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-v}{v_t^{\top}},\qquad M_t = (I - \beta_t \class{dl_d-k_1}{k_t} \class{dl_1_d-k}{k_t^{\top}})\,\class{dl_d-k_d-k}{\mathrm{Diag}(\alpha_t)}`), 0, 110],
    [tex(String.raw`\class{dl_d-k_d-v}{S^{t}_{[i+1]}} = \overbrace{\class{dl_d-k_d-v}{\tilde S^{t}_{[i+1]}}}^{\text{start from } S=0} + \overbrace{\class{dl_d-k_d-k}{M^{t\leftarrow 1}_{[i+1]}}}^{\text{cumulative transition}}\, \class{dl_d-k_d-v}{S^{T_i}_{[i]}}`), 1, 170],
    [tex(String.raw`\big(M^{T_i\leftarrow 1}_{[i]},\ \tilde S^{T_i}_{[i]}\big)\ \text{one all-gather} \Rightarrow \boxed{\class{g}{S \leftarrow \class{dl_d-k_d-k}{M} \class{dl_d-k_d-v}{S} + \class{dl_d-k_d-v}{\tilde S}}}\ \text{(rank by rank)}`), 2, 130]],
  z: 23, top: 92, lw: 1100, cues: [],
  nar: [['p', 'Softmax CP must exchange K · V blocks that grow with sequence length. Linear attention only passes a fixed-size state, but prior linear CP (LASP family) adds local states built from S = 0 per rank, which does not fit KDA, where the incoming state is multiplied by a per-token matrix M<sub>t</sub> (source: Kimi K3 §5.1.2 on Ring Attention · LASP)'],
    ['i', 'A segment’s effect splits into <b class="g">a cumulative transition multiplying the incoming state and a local state started from 0</b>; both use only local tokens and are associative, so a prefix scan restores the state between ranks exactly']],
  foot: foot(K3P + ' §5.1.2 Eq. 17, §2.1.1 Eq. 1. S: recurrent state (d<sub>k</sub> × d<sub>v</sub>), M: d<sub>k</sub> × d<sub>k</sub>, [i]: rank i’s segment, T<sub>i</sub>: tokens on rank i. Kimi K3 is a hybrid of 3 KDA layers + 1 Gated MLA layer; KCP is the CP of KDA layers. Built on DeltaNet CP and released as FLA PR #691.') });
{
  const X = (r) => 60 + r * 330;
  let s = '';
  const OM = [tex(String.raw`M_{[1]}`), tex(String.raw`M_{[2]}`), tex(String.raw`M_{[3]}`), tex(String.raw`M_{[4]}`)], OS = [tex(String.raw`\tilde S_{[1]}`), tex(String.raw`\tilde S_{[2]}`), tex(String.raw`\tilde S_{[3]}`), tex(String.raw`\tilde S_{[4]}`)];
  // 상자 안에 기호, 상자 아래에 손글씨 크기
  R(4).forEach((r) => { s += T(X(r) + 120, 0, 'rank ' + (r + 1), { z: 17, b: 800, c: 'mute' }) + blk(X(r), 18, 112, 52, 'A', [OM[r]], 20) + blk(X(r) + 128, 18, 112, 52, 'A', [OS[r]], 20)
    + dimsvg(X(r) + 56, 102, ['d-k', 'd-k'], 22) + dimsvg(X(r) + 184, 102, ['d-k', 'd-v'], 22); });
  s += L(40, 130, 1260, 130, 'stroke:var(--line);stroke-width:1.5') + ML(650, 154, ['one all-gather: every rank receives 4 pairs of ', tex(String.raw`(M, \tilde S)`)], { z: 16, b: 800, c: 'g' });
  const IN = [null, tex(String.raw`S_{[1]} = \tilde S_{[1]}`), tex(String.raw`S_{[2]} = M_{[2]}S_{[1]} + \tilde S_{[2]}`), tex(String.raw`S_{[3]} = M_{[3]}S_{[2]} + \tilde S_{[3]}`)];
  R(4).forEach((r) => { s += r ? blk(X(r) - 30, 184, 300, 52, 'A', [IN[r]], 16) + (r < 3 ? AR(X(r) + 272, 210, X(r + 1) - 32, 210, NEW, 2.5) : '') : T(X(0) + 120, 216, 'no incoming state', { z: 15, b: 700, c: 'mute' }); });
  s += T(650, 276, 'green arrows = order applied to build the incoming state', { z: 15, b: 700, c: 'mute' });
  const ns = NS([['e', '<b class="g">No controlled comparison</b>. No KCP measurements; the evidence is Eq. 17’s exact decomposition and the claim "one fixed-size all-gather, compute scales linearly". Kimi K3 trains at 1M context (K2: 128K), using CP with PP (VP) · EP · ZeRO-1 · Pipeline ZeRO-2'],
    ['l', 'No limitations section. After the all-gather each rank applies earlier fragments of the same doc in order, so serial steps grow with rank count. MLA layers (1 in 4) still need softmax CP, method unverified (§5.2 cites only Ulysses)']], [900, 780]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p4', sub: 'KCP: evidence and limits', short: 'KCP evidence',
    title: 'State exchange is one length-independent all-gather,\nbut **it is shown only by analysis, not measured**', cues: [],
    foot: foot('Kimi K3 §5.1.2, §5.2, the K2 comparison table (Training Context Length 128K → 1M), §2.1 (KDA 3 : MLA 1). The figure is an example of one document spanning 4 ranks.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: ch, d: .2, cls: 'gl', head: 'Prefix scan over 4 ranks' }, svs(140, 100, 1300, 286, Math.min(1, (ch - 106) / 296), s)) + ns.html });
}
{
  const G5 = [['Causal balance · 2D', [['Striped Attention (2023)', 'Ring Attention under causal runs at unmasked speed / stripe tokens evenly (up to 1.45× at 256K)'], ['DistFlashAttn (2023)', 'FlashAttention savings across GPUs / token-level balance · K · V comm. overlap'], ['LoongTrain (2024)', 'SP scalability · efficiency / head · context parallel 2D-Attention (MFU up to 2.88×)']]],
    ['Less memory', [['FPDT (2024)', 'needs many GPUs / sequence-chunk pipeline: 8B · 2M tokens on 4 GPUs'], ['ALST (2025)', 'HF models OOM past 32K on H100 / 8B · 500K (1 GPU), 15M (4 nodes)'], ['Untied Ulysses (2026)', 'Ring · Ulysses ignore memory efficiency / per-head chunking, up to 87.5% less intermediates']]],
    ['Variable length', [['FlexSP (2024)', 'long-tail lengths, one static split / per-step linear program assigns splits (up to 1.98×)'], ['DCP (2025)', 'static CP ignores length · mask changes / per-iteration block placement (attention 1.19–2.45×)']]],
    ['Inference', [['Meta CP inference (2024)', '405B takes 60 s for 128K prefill on one H100 host / pass-KV · pass-Q ring: 1M prefill in 77 s on 128 H100s']]],
    ['Linear attention', [['LASP (2024)', 'SP ignores linear attention’s right-product / state via ring P2P (4096K on 128 GPUs)'], ['LASP-2 (2025)', 'a ring limits parallelism / one state AllGather (+15.2% over LASP)']]]];
  slides.push({ part: 'p4', sub: 'Selected papers of the CP branch', short: 'CP selected',
    title: 'Follow-up CP work branches into balance · memory ·\nvariable length · inference and **linear attention**', cues: [],
    foot: foot('Each row: paper (year), where it was stuck / key insight. Striped arXiv:2311.09431, DistFlashAttn arXiv:2310.03294, LoongTrain arXiv:2406.18485, FPDT arXiv:2408.16978, ALST arXiv:2506.13996, Untied Ulysses arXiv:2602.21196, FlexSP arXiv:2412.01523, DCP arXiv:2510.10620, Meta CP inference arXiv:2411.01783, LASP arXiv:2404.02882, LASP-2 arXiv:2502.07563.'),
    body: G5.map((g, i) => cardS({ x: 120 + i * 340, y: 352, w: 320, h: 588, d: .2 + i * .08, cls: i === 0 ? 'gl' : '', head: g[0] },
      g[1].map((q, k) => { const y = 72 + k * 172; return (k ? '<div class="abs" style="left:20px;right:20px;top:' + (y - 12) + 'px;border-top:1.5px solid var(--line)"></div>' : '') + inner(20, y, 280, 18, q[0], 'b8') + inner(20, y + 30, 280, 18, q[1], 'b5'); }).join(''))).join('') });
}

/* ---------- PART 5 조립 ---------- */
mapSlide(MAPCFG, 'p5', 5, 'The assembly branch **stacks parallel axes on one mesh**\nand folds MoE layers separately', 'Assembly map');
const TTP = paper('TorchTitan: One-stop PyTorch native solution for production ready LLM pretraining', 2024, '2410.06511');
{
  const xs = [0, 36, 82, 118], ys = [0, 46, 112, 158], m = (bx) => mesh({ cw: 30, ch: 24, xs, ys, lab: () => '', boxes: bx });
  const tp = [].concat(R(4).map((r) => [r, 0, r, 1, TPc, 4]), R(4).map((r) => [r, 2, r, 3, TPc, 4]));
  const P = [['1D: FSDP 16', [[0, 0, 3, 3, DPc, 12, 1]]], ['2D: FSDP 8 × TP 2', [[0, 0, 3, 3, DPc, 14, 1]].concat(tp)], ['3D: PP 2 × FSDP 4 × TP 2', [[0, 0, 3, 3, PPc, 22, 1], [0, 0, 1, 3, DPc, 14, 1], [2, 0, 3, 3, DPc, 14, 1]].concat(tp)],
    ['4D: PP 2 × FSDP 2 × CP 2 × TP 2', [[0, 0, 3, 3, PPc, 24, 1], [0, 0, 1, 3, DPc, 17, 1], [2, 0, 3, 3, DPc, 17, 1]].concat(R(4).map((r) => [r, 0, r, 3, CPc, 10]), tp)]];
  const pan = P.map((p, k) => Gs(k, '<g transform="translate(' + (k * 275 + 40) + ',40)">' + m(p[1]) + T(74, 230, p[0], { z: 15, b: 800, c: k === 3 ? 'g' : 'ink' }) + '</g>')).join('');
  const lg = mleg(0, 0, [[TPc, 0, 'TP'], [CPc, 0, 'CP'], [DPc, 1, 'FSDP'], [PPc, 1, 'PP']], 130);
  slides.push({ part: 'p5', sub: 'TorchTitan: problem and insight', short: 'TorchTitan', steps: 3,
    title: 'Distributed features were scattered and did not compose,\nso **DTensor and one DeviceMesh stack the axes**', cues: [],
    foot: foot(TTP + ' §2.1, §3.3.4, App. B.5. Conceptual figure with 16 GPUs (1D is FSDP 16, otherwise 2 per axis). TP is innermost and CP the next DeviceMesh dimension (§3.3.4).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'Adding one axis at a time to the same 16 GPUs' }, svs(30, 66, 1120, 270, 1, pan) + svs(40, 360, 600, 30, 1, lg)
        + inner(40, 420, 1100, 19, 'CP <b class="g">swaps the attention call (scaled_dot_product_attention) via a context manager</b>, and the DTensor dispatcher handles Ring Attention and causal load balancing', 'b5')
        + inner(40, 510, 1100, 18, 'A parallelize function attaches sharding per DeviceMesh dimension', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'Distributed training was scattered across libraries that did not compose, making it costly to stack axes and compare recipes; the paper blames the lack of consistent tensor · device abstractions. Megatron-LM needs model changes for TransformerEngine, DeepSpeed relies on Megatron for TP · CP, veScale lacks FSDP · CP (source: TorchTitan §1 · §4)'],
        ['i', 'Expressing parameters and activations as DTensors and GPU layout as a DeviceMesh lets <b class="g">FSDP · TP · PP · CP stack on one sharding notation</b> without touching model code']]) });
}
{
  const br = hbar(380, 10, 640, 44, 65.08, 70, NEW, '8B · 128 GPUs: compile + Float8', '+65.08%') + hbar(380, 70, 640, 44, 12.59, 70, 'var(--mute)', '70B · 256 GPUs: Async TP', '+12.59%') + hbar(380, 130, 640, 44, 30, 70, 'var(--mute)', '405B · 512 GPUs: Interleaved 1F1B', '+30%');
  const cp = [['32K', 76], ['64K', 47], ['128K', 31], ['262K', 16]].map((v, i) => hbar(90, i * 40, 220, 30, v[1], 80, i === 3 ? NEW : 'var(--mute)', v[0], String(v[1]))).join('');
  const ns = NS([['e', 'Controlled comparison (additive ablation, H100): compile + Float8 on Llama 3.1 8B · 128 GPUs FSDP <b class="g">+65.08%</b>, Async TP on 70B · 256 GPUs 2D +12.59%, Interleaved 1F1B on 405B · 512 GPUs 3D +30% over 1F1B. CP reaches 262,144 tokens (8B · 8 GPUs; 405B · 512 GPUs 4D, TP 8 · PP 8 · CP 8). Core 7K lines (Megatron-LM 93K, DeepSpeed 94K)'],
    ['l', 'Experiments cover only dense Llama 3.1; MoE is "Ongoing". Float8 runs report no MFU, and the GPUs are non-standard H100s with unknown peak. Parallel degrees and order remain recipe guidance for users to choose']], [960, 720]);
  const ch = ns.top - 20 - 352;
  slides.push({ part: 'p5', sub: 'TorchTitan: evidence and limits', short: 'TorchTitan evidence',
    title: 'Stacking techniques made 8B 65% faster,\nbut **experiments cover only dense Llama 3.1**', cues: [],
    foot: foot('TorchTitan §3.2 Table 2 · 3 · 4, §3.3 Table 5 · 6, App. B.9 Table 7 · 8, footnote 1. Right: tok/s per GPU for sequences lengthened by trading FSDP for CP (CP 1 → 8) on 405B · 512 GPUs 4D (Table 6).'),
    body: cardS({ x: 120, y: 352, w: 1180, h: ch, d: .2, head: 'Throughput gain over the previous step (H100)' }, svs(40, 88, 1100, 180, Math.min(1, (ch - 98) / 180), br))
      + cardS({ x: 1325, y: 352, w: 475, h: ch, d: .3, cls: 'gl', head: '405B 4D: tok/s per GPU' }, svs(40, 84, 400, 160, Math.min(1, (ch - 94) / 160), cp)) + ns.html });
}
{
  const xs = [0, 80, 190, 270], ys = [0, 92];
  const at1 = mesh({ cw: 70, ch: 46, xs, ys, lab: (i, j) => 'GPU ' + (4 * i + j), boxes: [[0, 0, 1, 3, DPc, 30, 1], [0, 0, 0, 3, CPc, 14], [1, 0, 1, 3, CPc, 14]].concat([0, 1].map((r) => [r, 0, r, 1, TPc, 5]), [0, 1].map((r) => [r, 2, r, 3, TPc, 5])) });
  const moe = mesh({ cw: 70, ch: 46, xs, ys, lab: (i, j) => 'E' + (4 * i + j), boxes: [[0, 0, 1, 3, TPc, 14]] });
  const lg = mleg(0, 0, [[TPc, 0, 'TP / EP'], [CPc, 0, 'CP'], [DPc, 1, 'DP']], 150);
  slides.push({ part: 'p5', sub: 'MoE Parallel Folding: problem and insight', short: 'Folding',
    title: 'EP sat inside DP, so MoE followed attention’s mapping;\n**Folding decouples the two layers’ mappings**', cues: [],
    foot: foot(paper('MoE Parallel Folding: Heterogeneous Parallelism Mappings for Efficient Large-Scale MoE Model Training with Megatron Core', 2025, '2504.14960') + ' §1, §3.2 Fig. 1, §3.3 Fig. 2. Example with 8 GPUs (one NVLink node), PP 1. E<sub>k</sub>: expert group on GPU k. Without Folding, EP ⊆ DP gives EP ≤ 2 here.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, cls: 'gl', head: 'The same 8 GPUs grouped differently per layer' }, inner(60, 80, 500, 18, 'attention layer: TP 2 × CP 2 × DP 2', 'b5 m') + svs(90, 146, 380, 160, 1, at1)
        + inner(620, 80, 520, 18, 'MoE layer: <b class="g">EP 8</b> (ETP 1 × EP 8 × EDP 1)', 'b5') + svs(650, 146, 380, 160, 1, moe) + svs(60, 320, 600, 30, 1, lg)
        + inner(40, 380, 1100, 18, 'token dispatcher: permutation → All-to-All-V(EP) → AllGather-V(ETP) → expert → ReduceScatter-V(ETP) → All-to-All-V(EP) → un-permutation', 'b5')
        + inner(40, 490, 1100, 18, 'Only PP groups must match between the two layers; token drop is decided per sub-sequence', 'b5 m'))
      + NC(1325, 352, 475, 588, [['p', 'Prior methods put EP groups inside DP subgroups, binding EP degree to DP, and MoE layers had to follow attention’s mapping. MoE has a low compute-to-parameter ratio: small model parallelism OOMs, large adds comm. (source: Folding §1 · §3.2; deck B goes up to Megatron-Core 5D)'],
        ['i', 'Attention computes the whole sequence densely while MoE computes each token apart, so <b class="g">folding MoE’s parallel groups separately over attention’s</b> keeps comm.-heavy groups inside NVLink']]) });
}
{
  const R5 = [['Model', 'GPUs', 'MCore 5D', '+ Folding'], ['Mixtral 8x22B', '128', '46.3%', '49.3%'], ['Llama3-8x70B', '256', '38.8%', '41.6%'], ['Qwen2-57B-A14B', '64', '35.3%', '39.0%'], ['Mixtral-8x22B-G8T8 (fine-grained)', '128', '17.1%', '28.8%']];
  const ns = NS([['e', 'Controlled comparison (same Megatron-Core, H100, global batch 256, best setup within each method’s dimensions, token drop CF 1): MFU rises over MCore 5D for all four models above; fine-grained G8T8 17.1 → <b class="g">28.8%</b>. Ablation (Fig. 6): once CP × EP exceeds 8 and leaves NVLink, MoE latency rises sharply without Folding'],
    ['l', 'No limitations section. Fine-grained MoE MFU stays low (28.8%), and with ETP × EP over 8 comm. is 70%+ of MoE latency. Comparisons use token drop (CF 1), and parallel settings are still hand-picked per dimension']], [960, 720]);
  slides.push({ part: 'p5', sub: 'MoE Parallel Folding: evidence and limits', short: 'Folding evidence',
    title: 'Folding raised MFU for all four models,\nbut **fine-grained MoE stays at 28.8%**', cues: [],
    foot: foot('Folding §4.2 Table 1, §4.4 Fig. 6. MCore 5D: Megatron-Core’s TP · EP · CP · DP · PP (EP ⊆ DP).'),
    body: table(120, 352, [440, 120, 200, 200], R5, 54, 19, (i, j) => j === 3 && i > 0, .2)
      + cardS({ x: 1160, y: 352, w: 640, h: 294, d: .3, head: 'When the CP × EP group exceeds NVLink' }, inner(30, 76, 580, 19, 'Without Folding, EP groups span several CP groups and all-to-all crosses node links; Folding <b class="g">folds CP and EP together</b> inside NVLink', 'b5')) + ns.html });
}
{
  const G4 = [['GSPMD (2021)', 'each parallelism needs its own code / annotate a few tensors with sharding and the compiler infers the rest (50–62% on 2,048 TPU v3 cores)'],
    ['Alpa (2022)', 'plans were hand-written or searched in a narrow space / two-level search of inter-op (PP) and intra-op (DP · TP) (GShard MoE vs DeepSpeed: 3.5× on 2 nodes · 9.7× on 4)'],
    ['MIP planner (2025)', 'branchy MoE · multimodal structures are hard to plan / parallel planning as mixed-integer scheduling (matches or beats DualPipe, half the bubbles at equal memory)'],
    ['Heterogeneous auto-parallel (2025)', 'auto-planners ignore node heterogeneity and network changes together / simulation-based search with pruning']];
  slides.push({ part: 'p5', sub: 'Selected papers of composition · automation', short: 'Automation selected',
    title: 'Follow-up composition work leaves sharding to compilers\nor **turns parallel planning into search**', cues: [],
    foot: foot('Each row: paper (year), where it was stuck / key insight. GSPMD arXiv:2105.04663, Alpa arXiv:2201.12023, MIP planner arXiv:2503.09357, heterogeneous auto-parallel arXiv:2506.02787.'),
    body: G4.map((g, i) => cardS({ x: 120 + (i % 2) * 850, y: 352 + Math.floor(i / 2) * 304, w: 830, h: 284, d: .2 + i * .1, cls: i === 1 ? 'gl' : '', head: g[0] }, inner(34, 80, 760, 19, g[1], 'b5'))).join('') });
}

/* ---------- PART 6 정리 ---------- */
{
  const R7 = [['Method', 'How K · V moves', 'Evidence (condition)', 'Remaining limits', 'Same branch (selected)'],
    ['Ring Self-Attention (2021)', 'ring P2P in two stages', '1.4× TP max length, 16 GPUs', 'L/N × L scores, no overlap', 'DistFlashAttn'],
    ['Ulysses (2023)', '2 all-to-all transposes', '4× length · 2.5× speed', 'degree ≤ heads', 'FPDT · ALST · Untied Ulysses'],
    ['Ring Attention (2023)', 'ring P2P, hidden by compute', '8–512× BPT context', 'block ≥ F/B, causal imbalance', 'Striped · Meta CP inference'],
    ['USP (2024)', 'row all-to-all × column ring', '13% over Ring 16, 2 nodes', 'SP memory, 2 nodes only', 'LoongTrain'],
    ['Llama 3 4D (2024)', 'K · V all-gather', 'MFU 38% (uncontrolled)', 'exposed AG, packed imbalance', '—'],
    ['WLB-LLM (2025)', 'per-doc split on all-gather CP', '1.33× at 7B · 128K', 'CP share 1.02–1.05×, static', 'FlexSP · DCP'],
    ['KCP (2026)', 'state (M, ' + tex(String.raw`\tilde S`) + ') all-gather', 'no measurement (uncontrolled)', 'serial apply, MLA layers', 'LASP · LASP-2']];
  slides.push({ part: 'p6', sub: 'Summary ① CP', title: 'The CP branch changed the collective that moves K · V\nand **kept shifting the constraint elsewhere**', short: 'Summary CP', cues: [],
    body: table(120, 352, [330, 330, 360, 330, 290], R7, 70, 18, (i, j) => j === 1 && i > 0, .2) });
}
{
  const R5 = [['Method', 'How it composes', 'Order (inner first)', 'Evidence (condition)', 'Remaining limits'],
    ['Llama 3 4D (2024)', '4D group order fit to network needs', 'TP, CP, PP, DP', '405B MFU 38–43% (uncontrolled)', 'built separate config tools'],
    ['TorchTitan (2024)', 'FSDP · TP · PP · CP on one DeviceMesh', 'TP, CP, …', 'ablation +65% · +12.6% · +30%', 'dense only, manual degrees'],
    ['MoE Parallel Folding (2025)', 'attention · MoE mappings split (PP shared)', 'per layer', 'MFU up on 4 models (46.3 → 49.3% etc.)', 'fine-grained 28.8%'],
    ['Automation (selected)', 'GSPMD · Alpa · MIP planner · heterogeneous', 'set by search', 'selected slide', '—']];
  slides.push({ part: 'p6', sub: 'Summary ② composition', title: 'The composition branch set axis layouts by hand,\nthen **moved to per-layer mappings**', short: 'Summary composition', cues: [],
    body: table(120, 352, [330, 420, 260, 380, 250], R5, 96, 18, (i, j) => j === 1 && i > 0 && i < 4, .2) });
}
{
  const R6 = [['Comm. pattern', 'Example', 'Comm. per rank', 'Attention memory per GPU', 'Constraint'],
    ['ring P2P (no overlap)', 'RSA', tex(String.raw`8(N-1)BZ\tfrac{L}{N}A`), tex(String.raw`BZL^2/N`) + ' (score)', 'comm. exposed'],
    ['ring P2P (overlap)', 'Ring Attention', 'one K · V block per step ' + tex(String.raw`4cd`), tex(String.raw`6bch`) + ' (length-independent)', tex(String.raw`c \ge F/B`)],
    ['all-to-all', 'Ulysses', 'per link ' + tex(String.raw`4Nh/P`), 'full sequence × 1/P of heads', 'degree ≤ heads'],
    ['2D (all-to-all × ring)', 'USP', 'row all-to-all + column ring', 'between Ulysses · Ring', 'SP = U × R'],
    ['all-gather K · V', 'Llama 3', 'all K · V (1/8 of Q)', 'gathers all K · V', 'on the critical path'],
    ['state all-gather', 'KCP', tex(String.raw`d_k^2 + d_k d_v`) + ' (length-independent)', 'fixed-size state', 'applied rank by rank']];
  slides.push({ part: 'p6', sub: 'Cost grid', title: 'Cutting or hiding comm. made head count,\n**block size and exposed time the constraints**', short: 'Cost grid', cues: [],
    foot: foot('Symbols as on each method slide (RSA: B batch · Z heads · L length · A head size; Ring Attention: c block · d · h hidden · b batch; Ulysses: N length · h hidden · P GPUs). RSA comm. is forward + backward. 1/8 of Q = 2 × 8 × 128 / 16,384 (405B, computed directly, Llama 3 slide). KCP moves ' + tex(String.raw`M\ (d_k \times d_k)`) + ' and ' + tex(String.raw`\tilde S\ (d_k \times d_v)`) + '.'),
    body: table(120, 352, [330, 240, 400, 380, 290], R6, 72, 18, (i, j) => j === 2 && i > 0, .2) });
}
{
  const R4 = [['Where', 'Method used', 'Source'],
    ['TorchTitan (PyTorch)', 'CP as Ring Attention + causal load balancing in the DTensor dispatcher', 'TorchTitan App. B.5'],
    ['Megatron-Core', 'Implements MoE Parallel Folding. As of 2024-04 Megatron-LM used Ring, Megatron-DeepSpeed Ulysses (current CP unverified)', 'Folding abstract, USP §3 · §5.2'],
    ['Meta', 'Trained Llama 3 405B with all-gather CP (CP 16, 131K)', 'Llama 3 Table 4'],
    ['Moonshot · DeepSpeed', 'Released Kimi K3 KCP as FLA PR #691, ALST in DeepSpeed', 'Kimi K3 footnote 2, ALST abstract']];
  slides.push({ part: 'p6', sub: 'Adoption in 2026', title: 'Adoption confirmed in the sources shows\n**each framework uses a different CP method**', short: 'Adoption in 2026', cues: [],
    body: table(120, 352, [300, 960, 380], R4, 110, 19, (i, j) => j === 1 && i > 0 && i < 4, .2) });
}
{
  const C = [['Dynamic CP', 'CP degree and layout stay fixed as input length · mask change (WLB-LLM’s remaining limit, DCP abstract)', 'open problem · DCP (selected)'],
    ['Automating parallel configs', 'People search for minimal-comm., no-OOM settings (Llama 3 §3.3.2, TorchTitan · Folding)', 'automation branch (Alpa · MIP planner)'],
    ['CP for hybrid attention', 'Different CP must be mixed per layer: KCP for KDA layers, softmax CP (method unverified) for MLA layers', 'open problem']];
  slides.push({ part: 'p6', sub: 'Limits and the next lineage', title: 'Per-input CP, config automation\nand **per-layer CP for hybrid attention remain**', short: 'Limits', cues: [],
    body: C.map((c, i) => cardS({ x: 120 + i * 567, y: 352, w: 545, h: 400, d: .2 + i * .1, cls: 'gl', head: c[0] },
      inner(30, 84, 485, 20, c[1], 'b5') + '<div class="abs" style="left:30px;right:30px;top:270px;border-top:1.5px solid var(--line)"></div>' + inner(30, 294, 485, 20, '→ ' + c[2], 'b7 g'))).join('') });
}
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [], body: el({ cls: 'end-t' }, 'End') });
window.DECK = { parts: PARTS, slides };
