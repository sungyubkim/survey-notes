/* deck 공통 부품. texify.mjs가 deck.src.js의 include 주석 줄(@include deck-common)을 이 파일 내용으로 바꿔 넣는다.
 *
 * 1. 행렬 크기 라벨
 *    TeX에서 \class{dl_<크기>_<크기>}{기호}로 표시한 기호 아래에, 수식과 별도의 층으로 손글씨 라벨을 단다.
 *    수식 자체는 바뀌지 않는다. 크기 표기: `-` 뒤는 아래첨자(d-h → dₕ), `~` 뒤는 윗첨자(d-h~R → dₕᴿ), `.`는 곱(n-h.d-h → nₕ·dₕ).
 *    예: \class{dl_1_d}{x}\class{dl_d_4d}{W_1}. 같은 크기 기호는 같은 색을 쓰며, deck이 include 줄 위에서
 *    `const DIMC = { d: '#0a84ff', ... }`로 정한다(키는 표기 문자열 그대로). 정하지 않은 크기는 회색이다.
 *    라벨은 수식 아래 약 50px를 차지하므로, 아래 요소와 겹치면 deck 레이아웃에서 간격을 둔다.
 *    그림과 본문에서도 같은 손글씨·같은 색으로 크기를 쓴다: SVG 안에서는 dimsvg(x, y, ['N', 'd-k'], 글자 크기),
 *    HTML 글 안에서는 dimtag('N', 'N'). 예전 대괄호 표기([N, d])는 이것으로 바꾼다.
 * 2. 논문 링크
 *    화면 글과 해설 패널의 `arXiv:2501.19393`(또는 `arXiv 2501.19393`)을 arxiv.org/abs 링크로 바꾼다.
 *    arXiv가 아닌 출처는 ref(글, URL)로 직접 링크를 단다.
 *    링크를 눌러도 엔진의 '클릭하면 다음 장' 동작이 일어나지 않게 막는다.
 * 3. 테마
 *    엔진은 창 너비 1000px 이하에서 테마 버튼(#bTheme)을 숨기는데, 휴대폰에서도 고를 수 있게 다시 보인다.
 *    고른 테마가 없으면(localStorage의 explainer-theme) 엔진은 라이트로 시작하지만, OS 설정을 따르게 바꾼다.
 *    사이트(site/index.template.html)도 같은 키를 읽으므로 사이트와 deck의 테마가 같다.
 * 4. 휴대폰 화면
 *    주 입력이 터치이고 짧은 변이 600px 이하인 화면에서만 켜진다(PORT, LAND. 사이트 틀도 같은 두 조건을 쓴다).
 *    세로: 슬라이드 높이를 폭의 9/16로 고정하고 해설을 그 아래 한 칸으로 펼친다. 파트 탭과 슬라이드쇼 버튼은 숨긴다.
 *    가로: 엔진의 슬라이드쇼를 저절로 켜고, 세로로 돌리면 스크립트가 켠 경우에만 끈다. 아이폰에는 전체화면 API와 Esc가 없어
 *    슬라이드쇼에서 나올 길이 이것뿐이다.
 *    가로에서는 마우스로 위 가장자리를 가리키면 바를 내리는 엔진 띠(#hot)를 숨긴다. 터치로 한 번 닿으면 바가 다시 올라가지 않는다.
 *    두 방향 모두 슬라이드를 좌우로 스와이프하면 엔진의 다음·이전 버튼을 누른다.
 *    기대는 엔진 요소: #viewport, #panel(.ph, .pb), 아래 띠 모드(data-pm=bottom), #tabs, #bPrev, #bNext, #bShow, #hint, #hot, body.show.
 *    셸(tools/engine/shell.*)을 고치면 이 요소들이 그대로인지 확인한다.
 * 5. 지도 장(mapSlide)
 *    deck마다 한 그림(transformer: 모델 구조, data: 데이터 파이프라인)을 칸 목록 M과 고정 선 wires로 정하고, 모든 지도 장이 같은 좌표로 그린다.
 *    r = 0이면 칸마다 그 칸을 바꾼 PART 번호를, r = PART 번호이면 그 PART 논문의 번호를 단다. 다른 PART에서 바꾼 칸은 흐린 글자로 둔다.
 *    칸: [x, y, w, h, 이름, 바꾼 PART 번호 배열, 점선이면 1, 칸 아래 회색 글자]. 설명: notes[0] = [[PART 번호, 이름, 바꾼 칸]], notes[r] = [[논문, 칸 id 배열, 바꾼 것]].
 *    화면 문구(sub, foot)는 cfg로 받아 한국어판과 영어판이 같은 부품을 쓴다.
 *    simplified: 논문이 한 칸에 여럿 몰리므로 여백 설명과 칸을 잇는 leader 선 대신 같은 번호로만 잇는다.
 * 6. 원리 장(principle)과 원리형 변화 장(chgP)
 *    앞 방법(Before)과 이 방법(After)을 같은 크기 카드 · 같은 좌표 · 같은 축척 막대로 나란히 두고, 맨 아래에 바뀌지 않은 것(통제 조건)을 적는다.
 *    principle은 transformer 시리즈의 그림 장, chgP는 data 시리즈 변화 장(①② 띠 아래)의 통제 비교가 있는 논문에 쓴다.
 *    deck이 정의한 T · B · AR · L · sv · svg · inner · cardS · Hs · G · NEW · SUB · slides(chgP는 beat도)를 쓴다.
 * 글꼴: Comic Neue(OFL 1.1, tools/fonts/의 ASCII subset). */
const DIMCOL = (x) => ((typeof DIMC !== 'undefined' && DIMC[x]) || '#8a8a8e');
const dimfmt = (x) => x.split('.').map((p) => p.replace(/~(.+)$/, '<sup>$1</sup>').replace(/-([^<]+)/, '<sub>$1</sub>')).join('·');
const dimtag = (...ds) => '<span class="dimtag">' + ds.map((x) => '<span style="color:' + DIMCOL(x) + '">' + dimfmt(x) + '</span>').join('<i></i>') + '</span>';
const dimsvg = (x, y, ds, z, anchor) => '<text x="' + x + '" y="' + y + '" text-anchor="' + (anchor || 'middle') + '" style="font-family:DimHand;font-size:' + (z || 24) + 'px">'
  + ds.map((d, i) => '<tspan' + (i ? ' dx="' + 0.35 * (z || 24) + '"' : '') + ' style="fill:' + DIMCOL(d) + '">'
    + dimfmt(d).replace(/<sub>(.*?)<\/sub>/g, '<tspan baseline-shift="sub" font-size="70%">$1</tspan>').replace(/<sup>(.*?)<\/sup>/g, '<tspan baseline-shift="super" font-size="70%">$1</tspan>') + '</tspan>').join('') + '</text>';
const ref = (text, url) => '<a class="ref" href="' + url + '" target="_blank" rel="noopener">' + text + '</a>';

document.head.insertAdjacentHTML('beforeend', '<style>'
  + '@font-face{font-family:DimHand;src:url(data:font/woff2;base64,__COMIC_NEUE_WOFF2__) format("woff2")}'
  + '.tex{position:relative}'
  + '.dimlab{position:absolute;transform:translateX(-50%);font-family:DimHand;font-size:25px;line-height:1;white-space:nowrap;pointer-events:none;letter-spacing:0}'
  + '.dimtag{font-family:DimHand;letter-spacing:0;white-space:nowrap}.dimtag i,.dimlab i{display:inline-block;width:.35em}.dimtag sub{font-size:.7em}.dimlab sub{font-size:.7em;vertical-align:-.25em}.dimlab sup{font-size:.7em;vertical-align:.45em}'
  + 'a.ref{color:inherit;text-decoration:underline;text-decoration-color:color-mix(in srgb,currentColor 35%,transparent);text-underline-offset:.18em;pointer-events:auto}'
  + 'a.ref:hover{color:var(--g);text-decoration-color:currentColor}'
  + '@media (max-width:1000px){#bTheme{display:block}}'
  + '</style>');

// 엔진의 시작 코드가 저장값이 없을 때 라이트로 정한 뒤에 OS 설정으로 덮는다.
if (!(() => { try { return localStorage.getItem('explainer-theme'); } catch (e) { return null; } })())
  addEventListener('DOMContentLoaded', () => { document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; });

addEventListener('click', (e) => { if (e.target.closest && e.target.closest('a.ref')) e.stopPropagation(); }, true);

addEventListener('load', () => document.fonts.ready.then(() => {
  const stage = document.getElementById('stage');
  if (!stage) return;

  // 논문 링크: 텍스트 노드의 arXiv ID를 링크로 바꾼다(이미 링크 안에 있는 글은 건드리지 않는다).
  // 해설 패널은 장을 넘길 때마다 다시 채워지므로 바뀔 때마다 다시 적용한다.
  const AX = /arXiv[: ]\s?(\d{4}\.\d{4,5})(v\d+)?/g, AX1 = /arXiv[: ]\s?\d{4}\.\d{4,5}/;
  const linkify = (root) => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (AX1.test(n.nodeValue) && !n.parentElement.closest('a, svg') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    const hits = [];
    while (walker.nextNode()) hits.push(walker.currentNode);
    hits.forEach((n) => {
      const span = document.createElement('span');
      span.innerHTML = n.nodeValue.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
        .replace(AX, (m, id) => '<a class="ref" href="https://arxiv.org/abs/' + id + '" target="_blank" rel="noopener">' + m + '</a>');
      n.replaceWith(...span.childNodes);
    });
  };
  linkify(stage);
  const panel = document.getElementById('pbody');
  if (panel) { linkify(panel); new MutationObserver(() => linkify(panel)).observe(panel, { childList: true, subtree: true }); }

  // 행렬 크기 라벨: 수식(.tex)마다 라벨을 모아 배치한다. 겹치면 옆으로 벌리고 기호와 라벨을 가는 선으로 잇는다.
  const groups = new Map();
  stage.querySelectorAll('g[class*="dl_"]').forEach((g) => {
    const box = g.closest('.tex');
    if (!box) return;
    if (!groups.has(box)) groups.set(box, []);
    groups.get(box).push(g);
  });
  groups.forEach((gs, box) => {
    const B = box.getBoundingClientRect(), k = B.width / box.offsetWidth || 1;
    const X = (v) => (v - B.left) / k, Y = (v) => (v - B.top) / k;
    const base = Y(gs[0].ownerSVGElement.getBoundingClientRect().bottom);
    const items = gs.map((g) => {
      const r = g.getBoundingClientRect(), dims = g.getAttribute('class').match(/dl_(\S+)/)[1].split('_');
      const el = document.createElement('span');
      el.className = 'dimlab';
      el.innerHTML = dims.map((x) => '<span style="color:' + DIMCOL(x) + '">' + dimfmt(x) + '</span>').join('<i></i>');
      box.appendChild(el);
      return { el, sym: X((r.left + r.right) / 2), symBottom: Y(r.bottom), w: el.offsetWidth, color: DIMCOL(dims[0]) };
    }).sort((a, b) => a.sym - b.sym);
    const GAP = 36, top = base + 24, pos = items.map((it) => it.sym);
    for (let n = 0; n < 50; n++) {
      let moved = false;
      for (let i = 1; i < pos.length; i++) {
        const need = (items[i - 1].w + items[i].w) / 2 + GAP - (pos[i] - pos[i - 1]);
        if (need > 0.5) { pos[i - 1] -= need / 2; pos[i] += need / 2; moved = true; }
      }
      if (!moved) break;
    }
    const NS = 'http://www.w3.org/2000/svg', lines = document.createElementNS(NS, 'svg');
    lines.setAttribute('style', 'position:absolute;left:0;top:0;overflow:visible;pointer-events:none');
    items.forEach((it, i) => {
      it.el.style.left = pos[i] + 'px';
      it.el.style.top = top + 'px';
      const l = document.createElementNS(NS, 'line');
      [['x1', it.sym], ['y1', it.symBottom + 3], ['x2', pos[i]], ['y2', top - 3]].forEach(([a, v]) => l.setAttribute(a, v));
      l.setAttribute('style', 'stroke:' + it.color + ';stroke-opacity:.6;stroke-width:1.5;stroke-dasharray:2 4;stroke-linecap:round');
      lines.appendChild(l);
    });
    box.appendChild(lines);
  });
}));

// 휴대폰 화면(머리 주석 4번). 엔진 CSS와 같은 선택자를 쓰고 엔진 <style>보다 뒤에 들어가므로 이 규칙이 이긴다.
{
  const PORT = '(pointer:coarse) and (orientation:portrait) and (max-width:600px)';
  const LAND = '(pointer:coarse) and (orientation:landscape) and (max-height:600px)';
  document.head.insertAdjacentHTML('beforeend', '<style>'
    + '@media ' + PORT + '{#tabs,#bShow{display:none}'
    + 'body.pOpen[data-pm=bottom] #viewport{bottom:auto;height:56.25vw}'
    + 'body.pOpen[data-pm=bottom] #panel{top:calc(var(--barh) + 56.25vw);height:auto;flex-direction:column}'
    + 'body[data-pm=bottom] #panel .ph{flex:none;border-right:0;border-bottom:1px solid var(--line)}'
    + 'body[data-pm=bottom] #panel .pb{grid-template-columns:1fr}}'
    + '@media ' + PORT + ',' + LAND + '{#viewport{touch-action:manipulation}}'
    + '@media ' + LAND + '{#hint,body.show #hot{display:none}}'
    + '</style>');
  const port = matchMedia(PORT), land = matchMedia(LAND), $ = (id) => document.getElementById(id);
  let autoShow = false;
  const syncShow = () => {
    const show = document.body.classList.contains('show');
    if (land.matches ? !show : show && autoShow) { $('bShow').click(); autoShow = land.matches; }
  };
  addEventListener('DOMContentLoaded', () => {
    syncShow();
    land.addEventListener('change', syncShow);
    const vp = $('viewport');
    let t0 = null;
    vp.addEventListener('touchstart', (e) => { t0 = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
    vp.addEventListener('touchend', (e) => {
      const t = e.changedTouches[0], s = t0;
      t0 = null;
      if (!s || !(port.matches || land.matches) || (window.visualViewport && visualViewport.scale > 1)) return;
      const dx = t.clientX - s.x, dy = t.clientY - s.y;
      if (Math.abs(dx) >= 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) $(dx < 0 ? 'bNext' : 'bPrev').click();
    }, { passive: true });
  });
}

// 지도 장(머리 주석 5번)
const badge = (x, y, n) => '<circle cx="' + x + '" cy="' + y + '" r="13" style="fill:' + NEW + '"/>' + T(x, y + 6, String(n), { z: 17, b: 800, c: 'bg' });
/* cfg: { M, notes, wires, nx 설명 열의 배지 x, ny 설명 열의 가운데 y, z 칸 글자 크기, sub, foot: [r = 0일 때, PART 장일 때] } */
const mapFig = (cfg, r) => {
  const notes = cfg.notes[r], z = cfg.z || 17;
  const nums = (id) => (r ? notes.map((n, i) => n[1].indexOf(id) >= 0 ? i + 1 : 0).filter(Boolean) : cfg.M[id][5] || []);
  const box = (id) => { const [x, y, w, h, lab, ps, dash, cap] = cfg.M[id], on = !!ps && (!r || ps.indexOf(r) >= 0), other = !!ps && !on;
    return B(x, y, w, h, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--card)', 8, dash) + T(x + w / 2, y + h / 2 + z * .38, lab, { z, b: 700, c: other ? 'mute' : 'ink' })
      + (cap ? T(x + 4, y + h + 22, cap, { a: 'start', z: 15, b: 700, c: 'mute' }) : '') + nums(id).reverse().map((n, k) => badge(x + w - 6 - k * 28, y - 8, n)).join(''); };
  const sp = notes.length > 5 ? 64 : notes.length > 4 ? 72 : 80, y0 = cfg.ny - (notes.length - 1) * sp / 2;
  return cfg.wires + Object.keys(cfg.M).map(box).join('') + notes.map((n, i) => { const y = y0 + i * sp;
    return badge(cfg.nx, y - 7, r ? i + 1 : n[0]) + T(cfg.nx + 26, y, r ? n[0] : n[1], { a: 'start', z: 20, b: 800 }) + T(cfg.nx + 26, y + 28, n[2], { a: 'start', z: 18, b: 500, c: 'mute' }); }).join(''); };
const mapSlide = (cfg, part, r, title, short) => slides.push({ part, sub: cfg.sub, title, short, cues: [], foot: '<span class="m">* ' + cfg.foot[r ? 1 : 0] + '</span>',
  body: svg(120, 262, 1680, 600, G(.15, mapFig(cfg, r))) });

/* 막대 이름: 막대가 시작하는 x 330 앞(폭 296)에 들어가게, 어림 폭이 넘으면 글자 간격과 폭을 줄여 맞춘다 */
const metricLab = (y, s) => { const w = Array.from(s).reduce((a, c) => a + 18 * (/[\uac00-\ud7a3]/.test(c) ? 1 : /[A-Z]/.test(c) ? .64 : /\s/.test(c) ? .3 : .54), 0);
  return T(24, y, s, { a: 'start', z: 18, b: 600, c: 'mute' }).replace('<text ', w > 296 ? '<text textLength="296" lengthAdjust="spacingAndGlyphs" ' : '<text '); };
// 원리 장(머리 주석 6번). 그림 좌표는 카드 머리글 아래를 원점으로 하는 825 × 470이고 y 404 아래는 값 막대 자리다.
/* o.B · o.A = { h 한 줄 설명, fig, v 값, t 표시 글자 }, o.metric 막대 이름, o.keep 바뀌지 않은 것, o.labs = [Before, After, 바뀌지 않은 것] */
const principle = (o) => { const mx = Math.max(o.B.v, o.A.v), lb = o.labs || ['Before', 'After', '바뀌지 않은 것'];
  const side = (p, i) => cardS({ x: 120 + i * 855, y: 352, w: 825, h: 548, d: .2 + i * .35, cls: i ? 'gl' : '', head: '<span class="' + (i ? 'g' : 'am') + '">' + lb[i] + '</span>&nbsp;&nbsp;' + p.h },
    sv(0, 70, 825, 470, p.fig + L(24, 404, 801, 404) + metricLab(446, o.metric)
      + '<rect x="330" y="424" width="' + Math.max(4, p.v / mx * 260).toFixed(1) + '" height="28" rx="4" style="fill:' + (i ? NEW : SUB) + '"/>' + T(344 + p.v / mx * 260, 447, p.t, { a: 'start', z: 24, b: 800 })));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, cues: o.cues || [], foot: o.foot,
    body: side(o.B, 0) + side(o.A, 1) + inner(120, 914, 1680, 21, '<b class="g">' + lb[2] + '</b>&nbsp;&nbsp;' + o.keep, 'b5') }); };
/* 원리 장 그림의 칸. k: v 값이 든 칸, a 바뀐 자리, x 사라진 자리(점선) */
const KCELL = { v: ['var(--mute)', .45, 1.2], a: [NEW, .3, 2] };
const kc = (x, y, w, h, k, s, z) => (k === 'x' ? '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" style="fill:none;stroke:var(--soft2);stroke-width:1.5;stroke-dasharray:5 5"/>'
  : '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" style="fill:' + KCELL[k][0] + ';fill-opacity:' + KCELL[k][1] + ';stroke:' + KCELL[k][0] + ';stroke-width:' + KCELL[k][2] + '"/>')
  + (s ? T(x + w / 2, y + h / 2 + (z || 17) * .36, s, { z: z || 17, b: 700 }) : '');
/* 원리형 변화 장: data deck의 chg가 o.metric이 있으면 부른다. o.left · o.right = [머리글, 샘플 html], o.B · o.A = [값, 표시 글자], o.op 바뀐 것, o.keep 그대로인 것,
 * o.labs = [Before, After, 바뀐 것, 그대로], o.labs5 = ①② 박자 이름. 단계 0: ①② 띠와 Before, 1: 바뀐 것 줄, 2: After.
 * o.bh: ①② 띠 높이(기본 140). ①② 문장이 긴 deck은 띠를 키우고, 카드는 아래 끝(y 938)을 지킨 채 그만큼 낮아진다. o.bz: ①② 글자 크기(px, 기본은 deck의 beat) */
const chgP = (o) => { const mx = Math.max(o.B[0], o.A[0]), lb = o.labs || ['Before', 'After', '바뀐 것', '그대로'], bh = o.bh || 140, y0 = 352 + bh + 16, ch = 938 - y0;
  const bt = (h) => (o.bz ? '<div style="font-size:' + o.bz + 'px">' + h + '</div>' : h);
  const side = (s, v, i) => cardS({ x: 120 + i * 855, y: y0, w: 825, h: ch, d: .2, cls: i ? 'gl' : '', head: '<span class="' + (i ? 'g' : 'am') + '">' + lb[i] + '</span>&nbsp;&nbsp;' + s[0] },
    '<div class="abs" style="left:0;top:56px;width:825px;height:' + (ch - 120) + 'px">' + s[1] + '</div>'
    + sv(0, ch - 64, 825, 60, L(24, 0, 801, 0) + metricLab(42, o.metric)
      + '<rect x="330" y="20" width="' + Math.max(4, v[0] / mx * 260).toFixed(1) + '" height="28" rx="4" style="fill:' + (i ? NEW : SUB) + '"/>' + T(344 + v[0] / mx * 260, 43, v[1], { a: 'start', z: 24, b: 800 })));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps || 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, bh, o.labs5 ? o.labs5[0] : '① 막힌 점', bt(o.why), .1) + beat(970, 352, 830, bh, o.labs5 ? o.labs5[1] : '② 핵심 통찰', bt(o.key), .15)
      + Hs(0, side(o.left, o.B, 0)) + Hs(2, side(o.right, o.A, 1))
      + Hs(1, inner(120, 946, 1680, 20, '<b class="g">' + lb[2] + '</b>&nbsp;&nbsp;' + o.op + '&nbsp;&nbsp;&nbsp;&nbsp;<b class="m">' + lb[3] + '</b>&nbsp;&nbsp;' + o.keep, 'b5 nw')) }); };
