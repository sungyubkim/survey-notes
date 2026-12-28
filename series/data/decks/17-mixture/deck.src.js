/* Mixture deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 이 deck은 데이터셋이 아니라 혼합 recipe를 다루므로, 변화 장의 샘플 자리에 혼합 도식(비율 막대 · 단계 띠 · 통합 구조도 · 전이 행렬)을 둔다(사용자 승인 예외).
 * recipe 장마다 오른쪽 위에 6칸 축 띠(통합 · 순서 · 비율 · 전이 · 소스 · 모드)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: SFT 혼합 진한 테두리, 단계 순서 초록, 전이 측정 호박색, 통합 방식 파랑. 도식의 도메인 색: 수학 초록, 코드 파랑, 과학 호박색, 일반 회색. */
const NEW = 'var(--g)', SUB = 'var(--amber)', INK = 'var(--ink)';
/* 사용자 승인 예외(2026-12-21, PRINCIPLES "색"): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: 'SFT 혼합' },
  { id: 'p3', tag: 'PART 3', name: '단계 순서' },
  { id: 'p4', tag: 'PART 4', name: '전이 측정' },
  { id: 'p5', tag: 'PART 5', name: '순차 · 통합' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (14-preference-reward deck에서 가져옴, flowC · tail5는 07-search-agent 판) ---------- */
const KEEP = 'word-break:keep-all;letter-spacing:-.02em;';
const inner = (x, y, w, size, html, cls) => '<div class="abs ' + (cls || 'b5') + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;font-size:' + size + 'px;line-height:1.45;' + KEEP + '">' + html + '</div>';
const svg = (x, y, w, h, s) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
const T = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.z || 22) + '" font-weight="' + (o.b || 600) + '" style="letter-spacing:-.02em;fill:var(--' + (o.c || 'ink') + ')">' + s + '</text>'; };
const G = (d, s) => '<g data-b="0" class="fade" style="--d:' + d.toFixed(2) + 's">' + s + '</g>';
const L = (x1, y1, x2, y2, st) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" style="' + (st || 'stroke:var(--line);stroke-width:1.5') + '"/>';
const B = (x, y, w, h, c, f, r, dash) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r == null ? 8 : r) + '" style="fill:' + (f || 'var(--soft)') + ';stroke:' + (c || 'var(--soft2)') + ';stroke-width:2' + (dash ? ';stroke-dasharray:7 5' : '') + '"/>';
const AR = (x1, y1, x2, y2, c, w, dash) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (t, r) => (x2 - r * Math.cos(a + t)).toFixed(1) + ',' + (y2 - r * Math.sin(a + t)).toFixed(1); return L(x1, y1, x2 - 8 * Math.cos(a), y2 - 8 * Math.sin(a), 'stroke:' + (c || 'var(--mute)') + ';stroke-width:' + (w || 3) + (dash ? ';stroke-dasharray:8 6' : '')) + '<polygon points="' + x2 + ',' + y2 + ' ' + q(.45, 15) + ' ' + q(-.45, 15) + '" style="fill:' + (c || 'var(--mute)') + '"/>'; };
/* 꺾인 화살표: 점 배열의 마지막 구간에만 화살촉 */
const PL = (pts, c, dash) => pts.slice(0, -2).map((p, i) => L(p[0], p[1], pts[i + 1][0], pts[i + 1][1], 'stroke:' + c + ';stroke-width:2.5' + (dash ? ';stroke-dasharray:8 6' : ''))).join('')
  + AR(pts[pts.length - 2][0], pts[pts.length - 2][1], pts[pts.length - 1][0], pts[pts.length - 1][1], c, 2.5, dash);
/* 엔진의 카드 머리글은 flex라 안쪽 요소가 따로 떨어지므로 span 하나로 감싼다 */
const cardS = (o, h) => card(o.head ? Object.assign({}, o, { head: '<span>' + o.head + '</span>' }) : o, h);
const paper = (name, year, id) => name + ', ' + year + ', ' + (id ? 'arXiv:' + id : '기술 보고서');
const Hs = (b, html) => '<div data-b="' + b + '" class="fade">' + html + '</div>';
const sv = (l, t, w, h, s) => '<div class="abs" style="left:' + l + 'px;top:' + t + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
/* 표: cols는 열 너비, rows[0]은 머리글. hl(i,j)가 참이면 초록 */
const table = (x, y, cols, rows, rh, size, hl, d) => {
  const W = cols.reduce((a, b) => a + b, 0);
  return cardS({ x, y, w: W + 40, h: rows.length * rh + 24, d }, rows.map((r, i) => {
    let cx = 20; const top = 12 + i * rh;
    return (i ? '<div class="abs" style="left:20px;right:20px;top:' + top + 'px;border-top:1.5px solid var(--line)"></div>' : '<div class="abs" style="left:0;right:0;top:0;height:' + (rh + 12) + 'px;background:var(--soft)"></div>')
      + r.map((c, j) => { const h = inner(cx + 8, top + (rh - size * 1.45) / 2, cols[j] - 16, i ? size : size - 1, c, i === 0 ? 'b8 m' : (hl && hl(i, j) ? 'b7 g' : (j === 0 ? 'b8' : 'b5'))); cx += cols[j]; return h; }).join('');
  }).join(''));
};
/* 세로 막대 묶음: R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다. by는 막대 바닥 y */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
/* 논문 서사 박자 판: 라벨(① 막힌 점 등)과 본문 */
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
/* 마지막 장 아래쪽의 ⑤ 띠: 남은 한계와 "그래서 무엇" 한 줄. lab을 주면 머리 라벨을 바꾼다(원문에 한계 절이 없는 논문) */
const tail5 = (y, h, lim, so, lab) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, lab || '⑤ 남은 한계', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, h - 48, 1620, 19, '<b class="g">그래서</b> ' + so, 'b5'));
const NOLIM = '⑤ 남은 한계 (원문에 한계 절 없음 · 논문 구성과 수치에서 본 단서)';
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플. 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const bh = o.bh || 170, sh = 572 - bh - 16 - 104;
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, bh, '① 막힌 점', o.why, .1) + beat(970, 352, 830, bh, '② 핵심 통찰', o.key, .15)
      + cardS({ x: 120, y: 352 + bh + 16, w: 1680, h: 588 - bh - 16, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, sh, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g'))
      + Hs(2, sbox(948, 80, 706, sh, o.right[0], o.right[1], true))) });
};
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['통합', '순서', '비율', '전이', '소스', '모드'];
const AXN = ['통합 방식', '단계 순서', '혼합 비율 결정', '전이 · 간섭 측정', '소스 품질 대 다양성', '모드 · 형식 혼합'];
const axStrip = (x, y, on, cw) => { cw = cw || 70; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: a.length > 3 ? 14 : a.length > 2 ? 16 : 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1356, 214, 444, 92, G(.5, T(0, 20, '깊게 판 축', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 두 줄 흐름 상자열: 상자 높이 gap-24, 제목 19px와 설명 18px. items: [제목, 설명, 강조] */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 25 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 49, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: '구축 파이프라인' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 84)));
const proof = (x, head, html) => cardS({ x, y: 352, w: 1800 - x, h: 400, d: .35, cls: 'gl', head: head }, html);
const mtab = (rows, xs, w, hi) => rows.map((r, i) => r.map((c, j) => { const h = i && hi && hi(i, j);
  return T(xs[j], 30 + i * 50, c, { a: 'start', z: i ? 20 : 18, b: i === 0 ? 700 : (h ? 800 : 600), c: i === 0 ? 'mute' : (h ? 'g' : 'ink') }); }).join('')
  + (i ? L(0, 8 + i * 50, w, 8 + i * 50) : '')).join('');
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');
const sep = (y) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;border-top:1.5px solid var(--line)"></div>';


/* 가로 막대 하나: 라벨, 길이 비율, 값 글자 (10-instruction-following 판) */
const hbar = (x, y, lw, bw, lab, v, txt, c, hi) => T(x, y + 27, lab, { a: 'start', z: 19, b: 700 }) + '<rect x="' + (x + lw) + '" y="' + y + '" width="' + Math.max(4, bw * v).toFixed(1) + '" height="38" rx="5" style="fill:' + c + '"/>'
  + T(x + lw + Math.max(4, bw * v) + 12, y + 27, txt, { a: 'start', z: 20, b: hi ? 800 : 600, c: hi ? 'g' : 'ink' });

/* ---------- 이 deck의 부품: 혼합 도식 ---------- */
/* 도메인 색과 그 위 글자 색 */
const DOM = { 수학: [NEW, 'bg'], 코드: [BLUE, 'bg'], 과학: ['var(--amber)', 'bg'], 일반: ['var(--soft2)', 'ink'], IF: ['var(--dim)', 'bg'], agent: ['var(--mute)', 'bg'], STEM: ['var(--amber)', 'bg'], Logic: ['var(--dim)', 'bg'] };
/* 비율 막대: segs = [[이름, 값, 도메인 키, 막대 안 글자]]. 칸 길이는 값에 비례한다 */
const rbar = (x, y, w, h, segs, z) => { const sum = segs.reduce((a, s) => a + s[1], 0); let cx = x;
  return segs.map((s) => { const sw = w * s[1] / sum, c = DOM[s[2]];
    const r = '<rect x="' + cx.toFixed(1) + '" y="' + y + '" width="' + Math.max(2, sw - 3).toFixed(1) + '" height="' + h + '" rx="4" style="fill:' + c[0] + '"/>'
      + (s[3] ? T(cx + sw / 2 - 1.5, y + h / 2 + 6, s[3], { z: z || 16, b: 800, c: c[1] }) : ''); cx += sw; return r; }).join(''); };
/* 단계 띠: items = [이름, 설명1, 설명2, 도메인 키 배열, 강조]. 상자 위쪽 띠를 도메인 색으로 나눠 칠한다 */
const stg = (x, y, items, bw, bh, gap, z) => items.map((it, i) => { const xx = x + i * (bw + gap), ds = it[3] || [], on = it[4];
  return B(xx, y, bw, bh, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8)
    + ds.map((d, j) => '<rect x="' + (xx + 6 + j * (bw - 12) / ds.length).toFixed(1) + '" y="' + (y + 6) + '" width="' + ((bw - 12) / ds.length - 2).toFixed(1) + '" height="8" rx="3" style="fill:' + DOM[d][0] + '"/>').join('')
    + T(xx + bw / 2, y + 42, it[0], { z: z || 18, b: 800, c: on ? 'g' : 'ink' })
    + (it[1] ? T(xx + bw / 2, y + 66, it[1], { z: 15, b: 600, c: 'mute' }) : '') + (it[2] ? T(xx + bw / 2, y + 86, it[2], { z: 15, b: 600, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(xx + bw + 2, y + bh / 2, xx + bw + gap - 2, y + bh / 2, 'var(--mute)', 2.5) : ''); }).join('');
/* 도메인 색 범례 */
const dlg = (x, y, keys, step) => keys.map((k, i) => '<rect x="' + (x + i * (step || 92)) + '" y="' + y + '" width="18" height="14" rx="3" style="fill:' + DOM[k][0] + '"/>'
  + T(x + i * (step || 92) + 24, y + 13, k, { a: 'start', z: 15, b: 600, c: 'mute' })).join('');
/* 구조도 상자: 이름과 설명 한 줄 */
const bx = (x, y, w, h, t, s, on, c) => B(x, y, w, h, on ? NEW : (c || 'var(--soft2)'), on ? 'var(--gs)' : 'var(--soft)', 8)
  + T(x + w / 2, y + (s ? h / 2 - 4 : h / 2 + 7), t, { z: 17, b: 800, c: on ? 'g' : 'ink' }) + (s ? T(x + w / 2, y + h / 2 + 18, s, { z: 14, b: 600, c: 'mute' }) : '');

/* 위아래로 갈라지는 막대: 0선 y0, 양수는 위 · 음수는 아래 */
const dv0 = (R, x0, gap, bw, y0, k, ly) => R.map((r, i) => { const x = x0 + i * gap, v = r[1], h = Math.abs(v) * k, y = v >= 0 ? y0 - h : y0, c = v >= 0 ? NEW : SUB;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + h.toFixed(1) + '" rx="5" style="fill:' + c + '"/>'
    + T(x + bw / 2, v >= 0 ? y - 12 : y + h + 26, (v > 0 ? '+' : '−') + Math.abs(v).toFixed(1), { z: 21, b: 800, c: v >= 0 ? 'g' : 'amber' }) + T(x + bw / 2, ly, r[0], { z: 18, b: 700 }); }).join('') + L(x0 - 20, y0, x0 + (R.length - 1) * gap + bw + 20, y0);

const P = {
  tulu: ['Tulu 3: Pushing Frontiers in Open Language Model Post-Training', 2024, '2411.15124'],
  r1: ['DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning', 2025, '2501.12948'],
  qwen3: ['Qwen3 Technical Report', 2025, '2505.09388'],
  ace: ['AceReason-Nemotron: Advancing Math and Code Reasoning through Reinforcement Learning', 2025, '2505.16400'],
  guru: ['Revisiting Reinforcement Learning for LLM Reasoning from A Cross-Domain Perspective (GURU)', 2025, '2506.14965'],
  omni: ['Omni-Thinker: Scaling Multi-Task RL in LLMs with Hybrid Reward and Task Scheduling', 2025, '2507.14783'],
  v32: ['DeepSeek-V3.2: Pushing the Frontier of Open Large Language Models', 2025, '2512.02556'],
  casc: ['Nemotron-Cascade: Scaling Cascaded Reinforcement Learning for General-Purpose Reasoning Models', 2025, '2512.13607'],
  mix: ['To Mix or To Merge: Toward Multi-Domain Reinforcement Learning for Large Language Models', 2026, '2602.12566'],
  casc2: ['Nemotron-Cascade 2: Post-Training LLMs with Cascade RL and Multi-Domain On-Policy Distillation', 2026, '2603.19220'],
  mopd: ['MOPD: Multi-Teacher On-Policy Distillation for Capability Integration in LLM Post-Training', 2026, '2606.30406'],
  tac: ['Transferability for General Reasoning: An Automated Curriculum for Multi-Domain RLVR (TAC)', 2026, '2606.25178'],
  fus: ['Consolidating RLVR Capabilities Across Domains: A Deep Dive into Fusion Paradigms', 2026, '2608.27409'],
  apr: ['Apriel-Reasoner: RL Post-Training for General-Purpose and Efficient Reasoning', 2026, '2604.02007'],
  osol: ['One Step, One Lead: Mitigating Higher-Order Interference in Multi-Domain Reinforcement Learning via Cross-Step Control (OSOL)', 2026, '2609.06469'],
  maco: ['Maco-RL: Scaling Agent Capabilities with Mixed-Task Reinforcement Learning', 2026, '2611.34703'],
  readmi: ['ReaDMi: Task-Aware Optimization of Reasoning Data Mixtures for Large Language Model Post-Training', 2026, '2612.14277'],
  v4: ['DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence', 2026, '2606.19348'],
  glm5: ['GLM-5: from Vibe Coding to Agentic Engineering', 2026, '2602.15763'],
  olmo: ['Olmo 3', 2025, '2512.13961'],
  nano: ['Nemotron 3 Nano', 2025, '2512.20848'],
};
const pp = (k) => paper.apply(null, P[k]);

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Mixture', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:118px;line-height:1.15' }, 'Mixture')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'Tulu 3에서 2026년 specialist 증류까지 · 핵심 recipe 9개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['2024 · SFT 혼합', 'skill별로 소스를 넣고 뺌', 'skill별 평가로 mix의 상한을 잡고 <b>소스를 하나씩 빼 보며</b> mix를 정했습니다', [['Tulu 3', 'SFT → DPO → RLVR']]],
    ['2025 상반기 · 단계 순서', '추론을 먼저, 일반을 나중에', '<b>추론 RL 뒤에 일반 데이터</b>를 섞는 단계 순서가 recipe의 중심이 됐습니다', [['DeepSeek-R1', '4단계'], ['Qwen3', '모드 혼합'], ['AceReason', '수학 → 코드']]],
    ['2025 하반기 · 갈림', '섞을까, 차례로 할까', '전이를 재기 시작했고, 한 번에 섞는 쪽과 <b>도메인별로 차례로</b> 하는 쪽으로 갈렸습니다', [['GURU · Omni-Thinker', '전이 측정'], ['DeepSeek-V3.2', '한 단계 mixed'], ['Nemotron-Cascade', '도메인 순차']]],
    ['2026 · 수렴', 'specialist를 증류로 합침', '섞기 · merge · 증류의 평균 차는 작았고, 대형 모델은 <b class="bl">specialist를 on-policy 증류로</b> 합칩니다', [['To Mix or To Merge', '평균 차 작음'], ['Nemotron-Cascade 2', 'MOPD 삽입'], ['V4 · K3 · GLM-5', '증류로 통합']]]];
  slides.push({ part: 'p1', sub: '결론', title: '도메인 혼합은 SFT 소스 조합에서 출발해\n**specialist를 증류로 합치는 쪽으로** 모였습니다', short: '결론',
    cues: [cue('범위', '개별 도메인 데이터는 01~16 deck이 다루고, pre-training · mid-training mixture 최적화(DoReMi, RegMix 등)는 목적 함수와 규모가 달라 뺐습니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 440, d: .2 + i * .1, cls: i ? 'gl' : '', head: k[0] },
      inner(26, 84, 353, 23, k[1], 'b8') + inner(26, 150, 353, 19, k[2], 'b5')
      + sep(282) + k[3].map((m, j) => inner(26, 298 + j * 42, 200, 18, m[0], 'b7') + inner(232, 298 + j * 42, 150, 18, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 812, w: 1680, h: 128, d: .6, cls: 'gl', head: '아직 남은 것' },
        inner(40, 70, 1600, 20, '혼합 비율은 대부분 사람이 ablation으로 정하고, 도메인 간 전이는 비대칭이라는 측정이 쌓이는 중입니다. <b class="g">그래서</b> 통합 방식은 성능보다 비용과 이미 가진 expert로 고릅니다', 'b5')) });
}
/* 동기 ① 간섭 */
{
  const bar2 = (x0, lab, a, b, hi) => vbars([[lab + ' 수학', a, NEW, '' + a, 'g'], [lab + ' 코드', b, hi ? SUB : BLUE, '' + b, hi ? 'amber' : 'blue']], 30, 4, x0, 130, 100, 230);
  const gb = dv0([['AMC', 6.3], ['AIME24', 5.9], ['HumanEval', -9.2], ['HiTab', -3.0]], 40, 175, 100, 130, 12, 290);
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 간섭', short: '동기: 간섭',
    title: '도메인 하나를 더 학습하면\n**다른 도메인이 떨어질 수 있습니다**',
    cues: [cue('이어지는 장', 'Tulu 3는 소스를 하나씩 빼서, GURU는 도메인 교차 평가로, To Mix or To Merge는 문제별 득실로 이 간섭을 잽니다')],
    foot: foot(pp('guru') + ' §3.3 Table 2 (Qwen2.5-7B-Base, RL 200 step, 어려운 수학 대 거르지 않은 수학).'),
    body: cardS({ x: 120, y: 352, w: 820, h: 588, d: .2, head: '장난감 예: 수학 데이터만 더 학습' },
        sv(40, 80, 740, 300, bar2(40, '전', 60, 55) + AR(330, 150, 400, 150, 'var(--mute)', 3) + bar2(430, '후', 72, 48, 1))
        + inner(40, 420, 740, 19, '수학 점수는 올랐지만 <b>코드 점수는 55 → 48</b>로 내려갑니다', 'b5'))
      + cardS({ x: 960, y: 352, w: 840, h: 588, d: .35, cls: 'gl', head: '원문: 수학 데이터를 어렵게 거르면 (GURU)' },
        sv(40, 100, 760, 300, gb + T(0, 0, '거르지 않은 수학 대비 변화 (점)', { a: 'start', z: 18, b: 700, c: 'mute' }))
        + inner(40, 430, 760, 19, '같은 7B · 같은 200 step에서 수학만 어렵게 걸러도 수학은 오르고 <b>코드 · 표 과제는 떨어집니다</b>', 'b5')) });
}
/* 동기 ② 순서 */
{
  const ord = (y, items, lab, v, hi) => stg(0, y, items.map((d) => [d, '', '', [d === 'Writing' || d === 'QA' ? '일반' : d === 'Code' ? '코드' : '수학']]), 130, 64, 34, 18)
    + T(720, y + 40, lab, { a: 'start', z: 19, b: 700, c: 'mute' }) + T(840, y + 42, v, { a: 'start', z: 26, b: 800, c: hi ? 'g' : 'amber' });
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 순서', short: '동기: 순서',
    title: '같은 데이터라도\n**학습 순서에 따라 결과가 달라집니다**',
    cues: [cue('이어지는 장', 'DeepSeek-R1 · Qwen3는 추론을 먼저, AceReason은 수학을 먼저, Nemotron-Cascade는 일반에서 전문 순, Cascade 2는 IF를 맨 앞에 둡니다')],
    foot: foot(pp('omni') + ' §5.2 Table 3 (Qwen2.5-7B-Instruct, 같은 네 task 데이터). QA는 MMLU-Pro 9개 범주 평균.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 420, d: .2, cls: 'gl', head: '원문: 같은 네 task를 순서만 바꿔 RL (Omni-Thinker)' },
        sv(60, 90, 1560, 300, ord(0, ['Code', 'Math', 'QA', 'Writing'], 'QA 평균', '52.2', 1) + ord(120, ['Writing', 'QA', 'Math', 'Code'], 'QA 평균', '22.6')
          + T(0, 230, '위: 원문이 예측한 최선 순서 · 아래: 최악에 가까운 순서', { a: 'start', z: 17, b: 600, c: 'mute' }) + dlg(720, 220, ['수학', '코드', '일반'], 96)))
      + cardS({ x: 120, y: 792, w: 1680, h: 148, d: .4, head: '왜 그런가' },
        inner(40, 72, 1600, 19, '뒤에 오는 task가 앞 task에서 얻은 능력을 덮어씁니다. 원문은 검증 보상 task(Code · Math)가 출력 entropy를 낮추고 writing은 높인다는 관찰로 이 순서를 설명합니다', 'b5')) });
}
/* 동기 ③ 통합 방식 */
{
  const DS = ['수학', '코드', '일반'];
  const mixD = DS.map((d, i) => '<rect x="' + (30 + i * 150) + '" y="20" width="140" height="44" rx="6" style="fill:' + DOM[d][0] + '"/>' + T(100 + i * 150, 49, d, { z: 18, b: 800, c: DOM[d][1] })).join('')
    + AR(245, 70, 245, 120, 'var(--mute)', 2.5) + bx(110, 124, 270, 60, '한 RL 단계', '세 도메인 batch를 섞음') + AR(245, 186, 245, 226, 'var(--mute)', 2.5) + bx(150, 230, 190, 50, '모델', '', 1);
  const seqD = DS.map((d, i) => '<rect x="' + (30 + i * 160) + '" y="124" width="130" height="60" rx="8" style="fill:' + DOM[d][0] + '"/>' + T(95 + i * 160, 160, d + ' RL', { z: 18, b: 800, c: DOM[d][1] })
      + (i < 2 ? AR(162 + i * 160, 154, 188 + i * 160, 154, 'var(--mute)', 2.5) : '')).join('') + AR(415, 186, 380, 226, 'var(--mute)', 2.5) + bx(285, 230, 190, 50, '모델', '', 1);
  const mrgD = DS.map((d, i) => '<rect x="' + (30 + i * 150) + '" y="20" width="140" height="44" rx="6" style="fill:' + DOM[d][0] + '"/>' + T(100 + i * 150, 49, d + ' RL', { z: 18, b: 800, c: DOM[d][1] })
      + AR(100 + i * 150, 66, 245, 122, 'var(--mute)', 2)).join('') + bx(95, 124, 300, 60, 'merge 또는 증류', 'specialist 셋을 한 모델로', 0, BLUE) + AR(245, 186, 245, 226, 'var(--mute)', 2.5) + bx(150, 230, 190, 50, '모델', '', 1);
  const c3 = (x, d, head, g, risk, cls) => cardS({ x, y: 352, w: 540, h: 588, d, head, cls }, sv(25, 74, 490, 290, g) + sep(388) + inner(30, 406, 480, 19, risk, 'b5'));
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ 통합 방식', short: '동기: 통합',
    title: '도메인 능력을 한 모델에 넣는 방법은\n**섞기, 차례로, 합치기 셋입니다**',
    cues: [cue('이어지는 장', '섞기는 DeepSeek-V3.2 · Nemotron 3 Nano, 차례로는 Nemotron-Cascade · Omni-Thinker, 합치기는 To Mix or To Merge · Cascade 2 · V4 장에서 봅니다')],
    foot: foot('세 도식은 개념도입니다.'),
    body: c3(120, .2, '한 번에 섞기', mixD, '<b>대가</b>: 도메인끼리 gradient가 부딪힐 수 있고, 도메인 비율을 미리 정해야 합니다')
      + c3(690, .3, '차례로 학습', seqD, '<b>대가</b>: 뒤 단계가 앞 단계 능력을 지울 수 있어, 순서를 정해야 합니다')
      + c3(1260, .4, 'specialist를 만든 뒤 합치기', mrgD, '<b>대가</b>: specialist마다 학습 비용이 들고, merge와 증류 중 합치는 방법을 골라야 합니다', 'gl') });
}
/* 계보도 */
{
  const W = 240, H = 58, C = [0, 280, 560, 840, 1120, 1400], RY = [24, 170, 330, 480], CY = 590;
  const ST = { sf: [INK, 'var(--soft)'], so: [NEW, 'var(--gs)'], tr: [SUB, 'var(--soft)'], it: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const nd = (c, r, name, sub, k) => { const x = C[c], y = RY[r];
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 25, name, { z: 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = [[0, 0, 'Tulu 3', '2024-11 · SFT skill별 소스', 'sf'],
    [1, 1, 'DeepSeek-R1', '2025-01 · 4단계', 'so'], [2, 1, 'Qwen3', '2025-05 · 모드 혼합', 'so'], [4, 1, 'Nemotron-Cascade', '2025-12 · 도메인 순차 RL', 'so'],
    [2, 2, 'AceReason-Nemotron', '2025-05 · 수학 → 코드', 'tr'], [3, 2, 'GURU', '2025-06 · 6도메인 교차', 'tr'], [4, 2, 'Omni-Thinker', '2025-07 · BWT 순서', 'tr'],
    [3, 3, 'DeepSeek-V3.2', '2025-12 · mixed · 06 deck', 'it'], [4, 3, 'To Mix or To Merge', '2026-02 · 세 방식 맞댐', 'it'], [5, 3, 'Nemotron-Cascade 2', '2026-03 · cascade + MOPD', 'it']].map((a) => nd.apply(null, a)).join('');
  s += T(0, CY - 14, '2026 후보 (남은 문제 장)', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [['MOPD', '증류로 통합'], ['TAC', '전이 bandit'], ['Fusion Paradigms', '세 방식 비교'], ['Apriel-Reasoner', '비율 유지'], ['ReaDMi', 'proxy 회귀'], ['OSOL', 'cross-step 간섭'], ['Maco-RL', 'agent 혼합']]
    .map((c, i) => B(i * 241, CY, 230, 50, ST.c[0], ST.c[1], 10, 1) + T(115 + i * 241, CY + 22, c[0], { z: 18, b: 800, c: 'mute' }) + T(115 + i * 241, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const lab = (x, y, lines, a, c) => lines.map((t, i) => T(x, y + i * 19, t, { a: a || 'start', z: 16, b: 600, c: c || 'ink' })).join('');
  const src = (x, y, lines, a) => lab(x, y, lines, a, 'mute');
  const e = src(260, 50, ['핵심 논문 안 후속 없음 ⇢ Olmo 3 (채택 장)']) + src(1640, 50, ['탈락: OpenThoughts 소스 수 sweep (01 deck)'], 'end')
    + src(0, 188, ['출처: 자기 실험 R1-Zero', '가독성 · 언어 혼합 · 추론 편중'])
    /* 1 R1 ⇢ Qwen3 */
    + AR(520, 199, 558, 199, NEW, 2.5, 1) + lab(540, 124, ['출처: Qwen 자체 모델 분리 ·', 'Qwen2.5 ↔ QwQ 전환'], 'middle')
    /* 3 Qwen3 → Nemotron-Cascade */
    + AR(800, 199, 1118, 199, NEW, 2.5) + lab(960, 124, ['통합 모델의 thinking 하락 ·', "Qwen3-32B AIME'24 83.8 → 81.4"], 'middle')
    /* 2 R1 ⇢ AceReason */
    + PL([[360, 228], [360, 359], [558, 359]], SUB, 1) + lab(372, 386, ['R1: recipe 생략 ·', '작은 모델은 증류 권장'])
    /* 4 AceReason → Nemotron-Cascade */
    + PL([[700, 330], [700, 290], [1180, 290], [1180, 230]], NEW) + lab(830, 252, ['수학 → 코드 두 단계뿐 · 도메인마다', '응답 길이 · 검증 시간이 다름'])
    /* 8 AceReason ⇢ GURU */
    + AR(800, 359, 838, 359, SUB, 2.5, 1) + lab(960, 410, ['← 수학 · 코드 편중 (인용 없음)'], 'middle')
    /* 6 R1 · Qwen3 ⇢ To Mix or To Merge */
    + PL([[800, 218], [820, 218], [820, 452], [1170, 452], [1170, 478]], BLUE, 1) + lab(834, 440, ['R1 · Qwen3: mixed RL 대표 · 비교 없음'])
    /* 9 Omni-Thinker ⇢ To Mix or To Merge */
    + AR(1300, 388, 1300, 478, BLUE, 2.5, 1) + lab(1312, 418, ['joint 대 merge 같은 질문 ·', '인용 없음'])
    /* 5 Nemotron-Cascade → Cascade 2 */
    + PL([[1360, 199], [1560, 199], [1560, 478]], BLUE) + lab(1548, 248, ['IF-RL이 ArenaHard를', '깎고 회복 안 됨 ·', '8B 89.9 → 86.3'], 'end')
    /* 7 R1 ⇢ DeepSeek-V3.2 */
    + PL([[300, 228], [300, 509], [838, 509]], BLUE, 1) + lab(320, 494, ['다단계 학습의 망각 (원문 수치 · R1 지목 없음)']);
  const LG = [['sf', 'SFT skill별 혼합'], ['so', '단계 순서'], ['tr', 'RL 혼합 · 전이 측정'], ['it', '통합 방식']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 230, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(x + 38, y + 18, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + L(0, 80, 40, 80, 'stroke:var(--mute);stroke-width:2.5;stroke-dasharray:8 6') + T(50, 86, '점선: 부분 연결 · 같은 조직 · 인용 없는 병행', { a: 'start', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '혼합 recipe는 네 갈래로 자랐고\n**통합 방식 갈래로 모였습니다**', short: '계보도',
    cues: [cue('읽는 법', '라벨은 앞 recipe의 남은 한계이고 "출처"는 문제가 앞 recipe가 아닌 곳에서 왔다는 뜻입니다. 점선은 인용하지만 한계를 일부만 받거나, 같은 조직의 후속이거나, 서로 인용하지 않은 병행입니다'),
      cue('빠진 화살표', '전이 측정 세 편과 통합 방식 세 편은 갈래 안에서 서로 인용하지 않아 화살표가 없습니다')],
    foot: foot('라벨 근거: Qwen3 §1, Nemotron-Cascade §1 · Table 5, AceReason §1, GURU §1, To Mix or To Merge §1 · §2.1, Nemotron-Cascade 2 §4.2.2 · §4.4, DeepSeek-V3.2 §3.'),
    body: svg(1330, 192, 470, 100, G(.1, lg)) + svg(120, 312, 1680, 642, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 70)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:226px;border-radius:12px;background:var(--soft)"></div>' + inner(50, 242, w - 100, 19, ex, 'b5')
    + inner(30, 474, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 구조 쪽', short: '축: 구조 쪽',
    title: '구조 쪽 세 축은 통합 방식, 단계 순서,\n**모드 혼합입니다**',
    cues: [cue('축 띠 읽는 법', 'recipe 장 오른쪽 위의 여섯 칸 띠는 이 장과 다음 장의 여섯 축이고, 그 recipe가 깊게 판 축만 초록으로 칠합니다')],
    body: axCard(120, 540, 0, '여러 도메인 능력을 한 모델에 넣는 구조', '<b>한 번에 섞기</b>: DeepSeek-V3.2<br><b>차례로</b>: Nemotron-Cascade<br><b>specialist 합치기</b>: To Mix or To Merge · Cascade 2', '경쟁 지점: 성능 대 비용, 기존 expert 재사용', .2)
      + axCard(690, 540, 1, 'SFT → 선호 → RL의 순서와 RL 안 도메인 순서', '추론 먼저, 일반 나중 (R1 · Qwen3)<br>→ 수학 먼저, 코드 나중 (AceReason)<br>→ 일반에서 전문 순 (Nemotron-Cascade)', '경쟁 지점: 뒤 단계가 앞 단계를 덜 지우는 순서', .32)
      + axCard(1260, 540, 5, '형식이 다른 데이터를 한 단계에 섞기', 'thinking · non-thinking 혼합 SFT (Qwen3)<br>→ 규칙 보상 + LLM judge 선호를 한 RL에 (Omni-Thinker)', '경쟁 지점: 모드끼리 간섭 없이 두 모드 갖기', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 데이터 쪽', short: '축: 데이터 쪽',
    title: '데이터 쪽 세 축은 혼합 비율, 전이 측정,\n**소스 품질 대 다양성입니다**',
    cues: [],
    body: axCard(120, 540, 2, '도메인 · 소스별 샘플 비율을 정하는 절차', '소스를 하나씩 빼는 ablation (Tulu 3)<br>→ 균등 혼합 (GURU · To Mix or To Merge)<br>→ proxy 회귀 · 학습 중 bandit (ReaDMi · TAC)', '경쟁 지점: 더 싸고 일반화되는 결정 절차', .2)
      + axCard(690, 540, 3, '한 도메인 학습이 다른 도메인에 주는 영향', '교차 평가 행렬 (GURU)<br>→ backward transfer 행렬 (Omni-Thinker)<br>→ gradient cosine (TAC) · task vector (Fusion)', '경쟁 지점: 실제 간섭을 잘 예측하는 지표', .32)
      + axCard(1260, 540, 4, '같은 도메인 안에서 소스를 몇 개 섞을지', '소스를 하나씩 빼 보기 (Tulu 3)<br>→ 상위 소스 수 sweep (OpenThoughts, 01 deck에서 다룸)', '경쟁 지점: 다양성 대 상위 소스 집중', .44) });
}

/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 이 deck은 데이터셋이 아니라 혼합 recipe를 다루므로, 도메인 데이터 묶음 하나가 한 모델이 되는 경로를 칸으로 그린다.
 * 모든 recipe가 SFT와 RL을 함께 거치므로 갈림은 SFT · RL이 아니라 RL의 통합 방식(섞기 · 차례로 · 따로 학습 후 합치기)이다. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  src: [0, 236, 128, 44, '도메인 소스', [2, 4], 0, '소스'], mode: [0, 380, 128, 44, '모드 · 보상', [3, 4], 0, '모드'],
  ratio: [190, 308, 128, 44, '혼합 비율', [2, 4], 0, '비율'], sft: [380, 308, 128, 44, 'SFT 혼합', [2, 3]], order: [570, 308, 128, 44, '단계 순서', [2, 3, 4, 5], 0, '순서'],
  mix: [794, 178, 128, 44, '섞은 RL', [3, 5], 0, '통합'], seq: [794, 308, 128, 44, '차례로 RL', [4, 5]], dom: [794, 438, 128, 44, '도메인별 RL', [5]],
  merge: [944, 438, 128, 44, 'merge · 증류', [5], 1, '통합'], model: [1094, 308, 128, 44, '통합 모델'], meas: [600, 128, 128, 44, '전이 측정', [2, 4, 5], 0, '전이'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [recipe, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 SFT 혼합', 'skill별 소스 · 비율 · 세 단계'], [3, 'PART 3 단계 순서', '추론 먼저 · 두 모드 SFT'], [4, 'PART 4 전이 측정', '도메인 범위 · 순서 · 교차 평가'], [5, 'PART 5 순차 · 통합', '차례로 RL · merge · 증류']],
  2: [['Tulu 3', ['src', 'ratio', 'sft', 'order', 'meas'], 'skill별 소스를 빼 보며 mix 결정']],
  3: [['DeepSeek-R1', ['sft', 'order', 'mix'], '추론 RL 뒤 추론 + 일반 SFT'], ['Qwen3', ['mode', 'sft', 'order', 'mix'], '두 모드 SFT 뒤 20여 task RL']],
  4: [['AceReason', ['order', 'seq', 'meas'], '수학 RL 뒤 코드 RL'], ['GURU', ['src', 'ratio', 'meas'], '6도메인 균등 혼합, 교차 평가'], ['Omni-Thinker', ['mode', 'order', 'seq', 'meas'], 'BWT로 순서, judge 보상 함께']],
  5: [['Nemotron-Cascade', ['order', 'seq'], '일반에서 전문 순 다섯 단계'], ['To Mix or To Merge', ['mix', 'dom', 'merge', 'meas'], '같은 SFT에서 세 방식 맞댐'], ['Nemotron-Cascade 2', ['order', 'mix', 'merge'], 'IF 먼저, 중간 teacher로 MOPD']] };
/* 고정 선: 두 원천이 비율 · SFT 혼합 · 단계 순서를 거쳐 섞은 RL · 차례로 RL · 도메인별 RL(→ merge · 증류)로 갈려 한 모델이 되고, 전이 측정이 비율과 순서로 돌아가는 고리 */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '도메인 데이터가 한 모델이 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [258, 402].map((y) => ln(128, y, 150, y)).join('') + ln(150, 258, 150, 402) + ar(150, 330, 189, 330)
    + [[318, 379], [508, 569]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(698, 330, 770, 330) + ln(770, 200, 770, 460) + [200, 330, 460].map((y) => ar(770, y, 793, y)).join('')
    + ar(922, 330, 1093, 330) + ln(922, 200, 1130, 200) + ar(1130, 200, 1130, 307) + ar(922, 460, 943, 460) + ln(1072, 460, 1130, 460) + ar(1130, 460, 1130, 353)
    + ln(1222, 330, 1240, 330) + ln(1240, 330, 1240, 150) + ar(1240, 150, 729, 150) + ln(600, 150, 290, 150) + ar(290, 150, 290, 307) + ar(680, 172, 680, 307)
    + T(752, 143, '전이 · 간섭을 재서 비율과 순서를 고침', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 recipe가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 recipe에만 있음. recipe마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 recipe가 바꾼 칸, 번호 = 오른쪽 recipe, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 recipe에만 있음. recipe마다 거치지 않는 칸이 있는 개념도.'] };
mapSlide(PMAPCFG, 'p1', 0, '혼합 recipe는 데이터 소스에서 통합 방식까지\n**파이프라인의 다른 칸을** 바꿨습니다', '파이프라인 지도');
/* ---------- PART 2 SFT 혼합 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'SFT 혼합 갈래는 skill별 소스와 비율을\n**평가로 넣고 빼며** 정했습니다', 'SFT 혼합 지도');
/* recipe마다 첫 장(혼합 도식 장) 위쪽에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다.
 * 혼합 도식 장은 변화 장의 샘플 자리에 앞 recipe의 도식(왼쪽)과 이 recipe의 도식(오른쪽)을 둔다 */
const dg = (w, h, s) => sv(22, 56, w, h, s);
chg({ part: 'p2', sub: 'Tulu 3: 혼합 도식', short: 'Tulu 3 도식', ax: [1, 2], bh: 200,
  title: 'Tulu 3는 SFT mix 한 덩어리를\n**skill별로 고른 소스와 세 단계로** 바꿨습니다',
  why: '공개 recipe(Tulu 2, Zephyr-β)는 단순하고 싼 파이프라인에 기대 MATH · IFEval · GSM8K에서 뒤처졌습니다. Tulu 2 SFT mix로 학습한 8B는 평균 48.3, MATH 14.0, IFEval 42.3입니다. ChatBotArena 상위 50개 모델 중 post-training 데이터를 공개한 곳은 없었습니다(출처: 외부, 핵심 recipe 중 첫 논문)',
  key: '핵심 skill마다 평가를 먼저 정하고 skill별 mix로 각 평가의 상한을 잡은 뒤, 합친 mix에서 소스 단위로 더하고 빼면 여러 skill을 한 SFT mix에서 고르게 올린다고 봤습니다. 그 위에 DPO와 검증 가능한 보상 RL(RLVR)을 차례로 쌓습니다',
  head: '여러 skill의 데이터를 한 모델에 어떻게 넣는가?',
  left: ['앞 recipe: Tulu 2', dg(642, 150, stg(0, 10, [['SFT', 'Tulu 2 mix 하나', '', ['일반']], ['DPO', '', '', ['일반']]], 240, 100, 60))
    + ln(22, 206, 640, 19, 'skill별 기준 없이 mix 하나 · 8B MATH 14.0', 'b8 am')],
  op: 'skill별 mix로 상한 → 합쳐서 소스 단위로 가감',
  right: ['Tulu 3: 세 단계와 RLVR 비율', dg(662, 150, stg(0, 0, [['SFT', 'skill별 소스 조합', '수학 · 코드 · IF · 안전 · 다국어', ['수학', '코드', 'IF', '일반']], ['DPO', 'on-policy 쌍', '', ['일반']], ['RLVR', '검증 가능 보상', '', ['수학', 'IF'], 1]], 200, 100, 31)
      + rbar(0, 114, 662, 32, [['GSM8K', 7473, '수학', 'GSM8K 7,473'], ['MATH', 7500, '수학', 'MATH 7,500'], ['IF', 14973, 'IF', 'IF 14,973']]))
    + ln(22, 210, 660, 19, 'RLVR 프롬프트 29,946개를 수학과 IF로 반씩 나눔', 'b8 g')],
  foot: foot(pp('tulu') + ' §1 · §2 · 각주 2 · §4.1.2 · Table 9 · §6.1 Table 22. 막대 칸 길이는 프롬프트 수에 비례.') });
{
  const one = (x, d, head, lab, a, b, base, k, note, hi) => cardS({ x, y: 352, w: 405, h: 430, d, head, cls: hi ? 'gl' : '' },
    sv(30, 84, 345, 250, T(345, 18, lab, { a: 'end', z: 18, b: 700, c: 'mute' }) + vbars([['전체 mix', a, 'var(--soft2)', '' + a], ['소스 제거', b, SUB, '' + b, 'amber']], base, k, 30, 150, 110, 220))
    + inner(30, 362, 345, 18, note, 'b5 m'));
  slides.push({ part: 'p2', sub: 'Tulu 3: 소스 제거', short: 'Tulu 3 소스 제거', ax: [1, 2],
    title: '소스 하나를 빼면 그 skill만 떨어지고\n**safety는 다른 skill과 독립입니다**',
    cues: [],
    foot: foot(pp('tulu') + ' §4.2 Table 10 (Llama 3.1 8B SFT, 최종 mix에서 소스 하나씩 제거). 세로축은 카드마다 잘라서 그림.'),
    body: one(120, .2, '수학 데이터 제거', 'GSM8K', 76.2, 64.1, 50, 6.5, 'MATH도 31.5 → 23.5')
      + one(545, .28, 'Persona 데이터 제거', 'IFEval', 72.8, 53.6, 40, 4.6, 'Persona IF 프롬프트가 IFEval을 끌어올림')
      + one(970, .36, 'Safety 데이터 제거', 'Safety 평균', 93.1, 74.7, 60, 4.8, '다른 skill은 거의 그대로라 원문은 "Safety is Orthogonal"', 1)
      + one(1395, .44, 'WildChat 제거', 'AlpacaEval 2', 12.4, 7.5, 0, 14, '다양한 실제 대화가 chat 평가를 받침')
      + cardS({ x: 120, y: 802, w: 1680, h: 138, d: .55, cls: 'gl' },
        inner(40, 26, 1600, 19, '<b class="g">그래서</b> skill별 데이터는 그 skill의 평가로 넣고 빼며 정하고, safety 데이터는 다른 skill을 해치지 않으니 따로 정합니다', 'b5')
        + inner(40, 76, 1600, 18, '<b>단서</b>: 표에서는 Persona를 빼면 GSM8K가 76.8로 오히려 높아, 본문의 "GSM8K ... drop after removing our Persona datasets"와 어긋납니다', 'b5 m')) });
}
{
  const bars = vbars([['Tulu 2 SFT mix', 48.3, 'var(--soft2)', '48.3'], ['Tulu 3 SFT mix', 60.1, NEW, '60.1', 'g']], 40, 9, 120, 300, 170, 170);
  slides.push({ part: 'p2', sub: 'Tulu 3: 구축', short: 'Tulu 3 구축', ax: [1, 2],
    title: 'skill별 평가로 소스를 고르자\n8B SFT 평균이 **48.3에서 60.1로** 올랐습니다',
    cues: [],
    foot: foot(pp('tulu') + ' §4.1.2 Figure 3 · §4.2 Table 9 · Table 10 · §6.4 · §7.4.1 Table 32 · §8.3. Table 9의 모델은 Llama 3.0 또는 3.1 8B. 세로축은 40에서 자름.'),
    body: flowCard([['핵심 skill마다 평가 먼저', '개발 평가와 unseen 평가를 나눔'], ['skill별 mix로 상한', '그 skill 점수만 보고 고름', 1], ['합친 mix에서 소스 가감', '중간 mix 1~5 · decontamination', 1], ['SFT → DPO → RLVR', 'RLVR 프롬프트 29,946']])
      + proof(800, '④ 통제 비교: 같은 Llama 3.1 8B, 최종 mix에서 소스 하나만 제거', inner(40, 80, 920, 19, '수학을 빼면 GSM8K 76.2 → 64.1, Persona를 빼면 IFEval 72.8 → 53.6, Safety를 빼면 safety만 93.1 → 74.7입니다. <b class="g">소스를 빼면 그 skill 평가만 떨어집니다</b>', 'b5')
        + sv(40, 170, 920, 220, T(0, 0, 'mix 전체: Tulu 2 mix 대비 8B SFT 평균 (Table 9)', { a: 'start', z: 18, b: 700, c: 'mute' }) + bars))
      + tail5(768, 172, '원문 §7.4.1은 데이터 선택이 개발 평가에 과적합했다고 적습니다. Persona IF 데이터는 IFEval을 72.8로 올렸지만 unseen IFEval-OOD는 빼도 18.0(포함 17.6)입니다. RLVR은 수학 · IF 두 도메인뿐이고 과최적화가 생깁니다. mix는 중간 mix 1~5를 손으로 반복해 정했고, 영어 중심 · 평균 2.4턴입니다',
        'skill별 ablation으로 mix를 정하되, 개발 평가 밖의 unseen 평가로 과적합을 따로 확인합니다') });
}

/* ---------- PART 3 단계 순서 ---------- */
mapSlide(PMAPCFG, 'p3', 3, '단계 순서 갈래는 SFT와 RL의 순서를\n**추론 먼저, 일반 나중으로** 바꿨습니다', '단계 순서 지도');
chg({ part: 'p3', sub: 'DeepSeek-R1: 혼합 도식', short: 'R1 도식', ax: [1], bh: 200,
  title: 'DeepSeek-R1은 추론 RL 한 단계를\n**추론 먼저, 일반 나중의 네 단계로** 바꿨습니다',
  why: 'SFT 없이 base에 규칙 보상 RL만 한 R1-Zero는 추론은 강하지만 가독성이 나쁘고 한 CoT 안에서 영어와 중국어를 섞었습니다. v2는 R1-Zero의 RL이 추론 과제에만 집중해 writing · open-domain QA 같은 넓은 영역이 약했다고 덧붙입니다(IF-Eval 46.6, AlpacaEval 2.0 24.7). 출처: 자기 실험 R1-Zero',
  key: '추론은 소량 cold start 뒤 추론 RL로 먼저 키우고, 그 체크포인트에서 rejection sampling한 추론 데이터에 일반 데이터를 섞어 base에서 SFT를 다시 한 뒤, 규칙 보상과 reward model을 함께 쓰는 전 시나리오 RL로 마무리하면 추론과 일반 능력을 한 모델에 얻는다고 봤습니다',
  head: '추론 능력과 일반 능력을 어느 단계에 넣는가?',
  left: ['앞 실험: R1-Zero', dg(642, 150, stg(0, 10, [['base', 'DeepSeek-V3-Base', '', ['일반']], ['규칙 보상 RL', '추론 과제만', '', ['수학', '코드']]], 240, 100, 60))
    + ln(22, 206, 640, 19, '가독성 · 언어 혼합 · IF-Eval 46.6', 'b8 am')],
  op: '추론 RL 뒤 추론 + 일반 데이터로 SFT 재시작',
  right: ['DeepSeek-R1: 네 단계', dg(662, 150, stg(0, 0, [['cold start', '소량 long CoT', '', ['수학', '코드']], ['추론 RL', '수학 · 코드 · STEM', '· logic', ['수학', '코드', '과학']], ['SFT 재시작', '추론 + 일반', '데이터 혼합', ['수학', '코드', '일반'], 1], ['전 시나리오 RL', '규칙 보상 + RM', '', ['수학', '코드', '일반']]], 140, 110, 34, 17))
    + ln(22, 210, 660, 19, '일반 데이터는 3단계 SFT와 4단계 RL 끝에 들어감', 'b8 g')],
  foot: foot(pp('r1') + ' v1 §1 · §2.3 · v2 §1 · Figure 2 · Table 3.') });
{
  const sft = rbar(0, 40, 600, 44, [['Math', 395285, '수학', 'Math'], ['Code', 211129, '코드', 'Code'], ['STEM', 10124, 'STEM', ''], ['Logic', 10395, 'Logic', ''], ['General', 177812, '일반', 'General']]);
  const rl = rbar(0, 150, 600, 44, [['Math', 26, '수학', '26K'], ['Code', 17, '코드', '17K'], ['STEM', 22, 'STEM', '22K'], ['Logic', 15, 'Logic', '15K'], ['General', 66, '일반', 'General 66K']]);
  const tb = mtab([['단계 (v2 Table 3)', 'R1-Zero', 'Dev1', 'Dev2', 'Dev3', 'R1'], ['AIME 2024', '77.9', '59.0', '74.0', '78.1', '79.8'], ['IF-Eval', '46.6', '71.7', '72.0', '78.1', '83.3'], ['AlpacaEval 2.0', '24.7', '50.1', '55.8', '62.1', '87.6']],
    [0, 260, 400, 520, 640, 760], 880, (i, j) => j === 5);
  slides.push({ part: 'p3', sub: 'DeepSeek-R1: 구축', short: 'R1 구축', ax: [1],
    title: '추론 편중이라 일반 데이터를 뒤 단계에 섞자\nAlpacaEval이 **24.7에서 87.6으로** 올랐습니다',
    cues: [],
    foot: foot(pp('r1') + ' v2 §3.2.2 · §4 Table 3 · B.3.1 Table 4 · B.3.3 Table 5 · §6 · v1 §5. 막대 칸 길이는 건수에 비례. SFT의 좁은 두 칸은 STEM 10,124 · Logic 10,395.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: '혼합 비율 (v2에서 공개)' },
        sv(30, 76, 600, 300, T(0, 24, 'SFT 804,745건: Math 395,285 · Code 211,129 · General 177,812', { a: 'start', z: 17, b: 700, c: 'mute' }) + sft
          + T(0, 134, 'RL 프롬프트: 추론 넷 + General', { a: 'start', z: 17, b: 700, c: 'mute' }) + rl + dlg(0, 230, ['수학', '코드', 'STEM', 'Logic', '일반'], 112)))
      + proof(800, '④ 통제 비교 없음: 단계별 중간 체크포인트만', sv(40, 70, 920, 220, tb)
        + inner(40, 290, 920, 18, 'cold start만 한 Dev1은 IF-Eval이 오르지만 AIME가 77.9 → 59.0으로 떨어지고, 추론 RL(Dev2)로 회복합니다. 두 번째 RL 1,700 step 중 일반 데이터와 선호 보상은 마지막 400 step에만 넣었습니다', 'b5 m'))
      + tail5(768, 172, 'v1 §5는 function calling · multi-turn · role-play · JSON 출력에서 DeepSeek-V3보다 약하고, 평가 시간이 길어 SWE에 대규모 RL을 못 했다고 적습니다. v2는 구조화 출력 · tool use 부족과 model 보상의 reward hacking을 더하고, SFT 데이터 대부분이 단일 턴이라 다중 턴이 제한될 수 있다고 적습니다',
        '추론 RL 뒤에 일반 데이터를 섞어 SFT를 다시 하고, hacking되기 쉬운 선호 보상은 마지막 단계에 짧게 넣습니다') });
}
chg({ part: 'p3', sub: 'Qwen3: 혼합 도식', short: 'Qwen3 도식', ax: [1, 5], bh: 200,
  title: 'Qwen3는 따로 있던 일반 · 추론 모델을\n**두 모드를 섞은 한 모델로** 바꿨습니다',
  why: '원문은 앞 recipe의 한계를 밝히지 않습니다(출처: Qwen 자체 모델 분리). 사용자는 일반 모델 Qwen2.5와 추론 모델 QwQ를 바꿔 가며 써야 했고, 두 모델을 따로 배포하는 비용과 복잡성이 컸습니다. DeepSeek-R1은 추론 모델의 예로만 인용합니다',
  key: '추론 RL까지 마친 thinking 모델 위에서, 그 모델 자신이 rejection sampling한 thinking 데이터와 non-thinking 데이터를 한 SFT set에 섞고 /think · /no_think로 구분하면 추론을 크게 잃지 않고 두 모드를 한 모델에 넣는다고 봤습니다. 이어 20개 넘는 task를 세 종류 보상으로 함께 학습합니다',
  head: 'thinking과 non-thinking을 한 모델에 어떻게 넣는가?',
  left: ['앞 세대: 모델 두 개', dg(642, 150, bx(0, 10, 290, 90, 'Qwen2.5', '일반 모델 (non-thinking)') + bx(350, 10, 290, 90, 'QwQ', '추론 모델 (thinking)') + T(320, 62, '↔', { z: 26, b: 800, c: 'mute' }))
    + ln(22, 206, 640, 19, '과제마다 모델을 바꿔 써야 함 · 배포 둘', 'b8 am')],
  op: 'thinking 모델 위에 non-thinking 데이터를 섞은 SFT',
  right: ['Qwen3: 네 단계, 모델 하나', dg(662, 150, stg(0, 0, [['cold start', 'long CoT', '', ['수학', '코드']], ['Reasoning RL', '3,995 쌍', '', ['수학', '코드']], ['Mode Fusion', 'thinking +', 'non-thinking', ['수학', '코드', '일반'], 1], ['General RL', '20여 task', '3종 보상', ['수학', '코드', '일반', 'IF']]], 140, 110, 34, 17))
    + ln(22, 210, 660, 19, '/think · /no_think 플래그로 한 모델이 모드 전환', 'b8 g')],
  foot: foot(pp('qwen3') + ' §1 · §4.2 · §4.3 · Chat Template Design · §4.4.') });
{
  const tb = mtab([['Qwen3-32B thinking 모드', 'Stage 2 RL', 'Stage 3 Fusion', 'Stage 4 General'], ['ThinkFollow (모드 전환)', '—', '88.7', '98.9'], ['IFEval strict', '73.0', '78.4', '85.0'], ['ToolUse', '63.3', '70.4', '85.5'],
    ["AIME'24", '83.8', '81.9', '81.4'], ['LiveCodeBench v5', '68.4', '67.2', '65.7']], [0, 380, 560, 750], 900, (i, j) => j === 3 && i < 4);
  slides.push({ part: 'p3', sub: 'Qwen3: 구축', short: 'Qwen3 구축', ax: [1, 5],
    title: '두 모드를 한 모델에 섞자 전환은 됐지만\n**어려운 과제의 thinking 점수가 떨어졌습니다**',
    cues: [cue('소형 모델', '같은 체크포인트에서 on-policy 증류가 RL보다 낫다는 Table 21 비교는 소형 모델 학습법이라 이 deck의 범위 밖입니다')],
    foot: foot(pp('qwen3') + ' §4.2 · §4.3 · §4.4 · §4.7 Table 22. ThinkFollow는 사내 benchmark.'),
    body: flowCard([['Long-CoT cold start', ''], ['Reasoning RL', '3,995 query-verifier 쌍'], ['Thinking Mode Fusion', 'thinking · non-thinking SFT · 비율 비공개', 1], ['General RL', '20여 task · 세 종류 보상 · 비율 비공개', 1]])
      + proof(800, '④ 통제 비교 없음: Qwen3-32B 단계별 체크포인트 (Table 22)', sv(40, 66, 920, 300, tb))
      + tail5(768, 172, '원문 §4.7은 Fusion과 General RL 뒤 어려운 과제의 thinking 점수가 떨어진다고 적고, 원인을 넓은 일반 과제 학습으로 추정하며 이 trade-off를 받아들였습니다. Stage 3 뒤 ThinkFollow 88.7은 모드 전환 오류가 남았다는 뜻입니다. thinking · non-thinking SFT 비율과 General RL task 비율은 공개하지 않았습니다',
        '모드를 한 모델에 합치면 어려운 과제 점수를 일부 내주므로, 그 손실을 단계별 체크포인트로 재고 감수할지 정합니다') });
}

/* ---------- PART 4 전이 측정 ---------- */
mapSlide(PMAPCFG, 'p4', 4, '전이 측정 갈래는 도메인 간 전이를 재서\n**도메인 범위와 RL 순서를** 정했습니다', '전이 측정 지도');
chg({ part: 'p4', sub: 'AceReason-Nemotron: 혼합 도식', short: 'AceReason 도식', ax: [1, 3], bh: 200,
  title: 'AceReason은 증류만 하던 작은 모델에\n**수학 RL 뒤 코드 RL을 차례로** 붙였습니다',
  why: 'DeepSeek-R1 보고서는 데이터 curation과 RL recipe를 생략했고, R1과 Llama-Nemotron은 작은 · 중간 모델에는 RL보다 증류가 낫다고 권했습니다. 수학과 코드의 순서는 원문이 앞 recipe의 한계로 밝히지 않았고, 코드 검증이 수학보다 훨씬 오래 걸린다는 학습 효율 때문에 수학을 먼저 뒀습니다',
  key: '증류된 SFT 모델에 수학 전용 RL을 먼저 하고 코드 전용 RL을 이어 하면, 수학 RL이 코드 점수까지 올리고 뒤의 코드 RL은 수학을 거의 떨어뜨리지 않는다고 봤습니다. 원문은 이를 도메인 SFT가 다른 도메인을 망각시키는 것과 대비합니다',
  head: '수학과 코드 RL을 어떤 순서로 두는가?',
  left: ['앞 권고: 작은 모델은 증류만', dg(642, 150, stg(0, 10, [['DeepSeek-R1', '671B · RL', '', ['수학', '코드', '일반']], ['R1-Distill-Qwen', '7B · 14B', 'R1 출력으로 SFT', ['수학', '코드', '일반']]], 240, 100, 60))
    + ln(22, 206, 640, 19, 'R1 · Llama-Nemotron: 작은 모델은 RL보다 증류', 'b8 am')],
  op: '증류 모델 위에 수학 RL → 코드 RL', metric: 'LCB v5, 7B', B: [37.6, '37.6 (R1-Distill)'], A: [51.8, '51.8 (순차 RL)'], keep: '같은 R1-Distill-Qwen-7B 시작점 · LCB v5 평가, RL 단계만 더함',
  right: ['AceReason-Nemotron: 도메인별 순차 RL', dg(662, 150, stg(0, 0, [['R1-Distill', 'SFT 시작점', '', ['수학', '코드', '일반']], ['수학 RL', '약 49,000문제', '8K → 24K', ['수학'], 1], ['코드 RL', '8,520문제', '24K → 32K', ['코드']]], 200, 110, 31))
    + ln(22, 210, 660, 19, '검증이 빠른 수학을 먼저 · 응답 길이를 단계마다 늘림', 'b8 g')],
  foot: foot(pp('ace') + ' 초록 · §1 · §3.2.1 · §3.3.1. 막대는 §4.3.4 Table 4의 7B LiveCodeBench v5(수학 RL만이면 44.4)이고 0에서 시작.') });
{
  const tb = mtab([['7B (Table 4)', 'AIME24', 'AIME25', 'LCB v5', 'LCB v6'], ['R1-Distill-Qwen-7B', '55.5', '39.0', '37.6', '34.1'], ['+ 수학 RL', '65.9', '52.5', '44.4', '37.6'], ['+ 코드 RL', '66.9', '51.7', '51.8', '44.1']],
    [0, 340, 480, 620, 760], 880, (i, j) => (i === 2 && j >= 3) || (i === 3 && j <= 2 && j > 0));
  slides.push({ part: 'p4', sub: 'AceReason-Nemotron: 구축', short: 'AceReason 구축', ax: [1, 3],
    title: '검증이 빠른 수학 RL을 먼저 두자\n코드 RL 뒤에도 **수학은 ±1점 안**이었습니다',
    cues: [],
    foot: foot(pp('ace') + ' §1 · §3.2.1 · §3.3.1 · §4.2 · §4.3.4 Table 4 · Figure 2. 14B도 같은 경향(LCB v5 53.1 → 58.6 → 61.1). ±1점은 코드 RL 전후 AIME24 65.9 → 66.9(+1.0), AIME25 52.5 → 51.7(−0.8)의 차(계산).'),
    body: flowCard([['R1-Distill-Qwen 7B · 14B', 'SFT(증류) 시작점'], ['수학 전용 RL', '약 49,000문제 · 8K → 16K → 24K', 1], ['코드 전용 RL', '8,520문제 · 24K → 32K', 1], ['순서의 근거', '코드 검증이 수학보다 훨씬 느림']])
      + proof(800, '④ 통제 비교: 같은 R1-Distill 시작점에서 단계를 더함', sv(40, 66, 920, 220, tb)
        + inner(40, 270, 920, 18, '수학 RL만으로 LCB v5가 +6.8 오르고, 수학 RL 체크포인트에서 시작한 코드 RL이 출발점과 최종 LCB 모두 높습니다(Figure 2, 그림에만). 섞은 joint RL과 코드 먼저 순서는 비교하지 않았습니다', 'b5 m'))
      + tail5(768, 172, '원문에 한계 절이 없습니다. 수학 · 코드 두 도메인뿐이고, 같은 데이터를 섞은 joint RL이나 순서를 뒤집은 비교가 없으며, 이미 코드 추론을 증류받은 R1-Distill에서 시작했습니다. 7B 수학에서는 증류 모델 OpenMath-7B가 더 낫다고 적습니다',
        '검증이 빠른 도메인의 RL을 먼저 두면 느린 도메인 RL의 출발점이 좋아지므로, 도메인 순서를 verifier 비용으로 정합니다', NOLIM) });
}
{
  const b = vbars([['7B 시작점', 37.6, 'var(--soft2)', '37.6'], ['7B 수학 RL', 44.4, NEW, '44.4', 'g'], ['14B 시작점', 53.1, 'var(--soft2)', '53.1'], ['14B 수학 RL', 58.9, NEW, '58.9', 'g'], ['14B 수학 SFT', 19.3, SUB, '19.3', 'amber']], 0, 4.4, 20, 160, 120, 300);
  slides.push({ part: 'p4', sub: 'AceReason-Nemotron: 통념 반례', short: 'AceReason 반례',
    title: '통념: 수학만 학습하면 코드는 그대로다 →\nAceReason: **수학 RL만으로 7B LCB v5가 6.8 올랐습니다**',
    cues: [],
    foot: foot(pp('ace') + ' §1 Table 1 · Table 4 · ' + pp('casc') + ' §4.5.3 · ' + pp('guru') + ' §3.1. 14B는 Table 1 기준(Table 4는 58.6). 수학 SFT 막대는 OpenMath-Nemotron-14B로 시작 모델이 달라 통제 비교가 아님.'),
    body: cardS({ x: 120, y: 352, w: 960, h: 588, d: .2, cls: 'gl', head: '④ LiveCodeBench v5: 같은 R1-Distill 시작점에서 수학 전용 RL' },
        sv(40, 80, 880, 360, b)
        + inner(40, 470, 880, 19, '원문은 도메인 SFT가 다른 도메인을 망각시키는 것과 대비합니다', 'b5'))
      + cardS({ x: 1100, y: 352, w: 700, h: 400, d: .35, head: '조건과 단서' },
        inner(32, 80, 636, 18, '<b>시작 모델</b>: 이미 코드 추론을 증류받은 R1-Distill입니다. Nemotron-Cascade는 시작 모델이 강하면 수학 RL의 코드 상승이 이만큼 크지 않았다고 적습니다', 'b5 m')
        + inner(32, 200, 636, 18, '<b>어려운 과제</b>: GURU는 LiveCodeBench 같은 어려운 과제의 교차 도메인 이득이 작다고 적습니다', 'b5 m')
        + inner(32, 290, 636, 18, '<b>빠진 비교</b>: 섞은 joint RL과 코드 먼저 순서는 없습니다', 'b5 m'))
      + cardS({ x: 1100, y: 772, w: 700, h: 168, d: .5, cls: 'gl' },
        inner(32, 30, 636, 19, '<b class="g">그래서</b> 수학 RL을 코드 RL 앞에 두면 코드의 출발점이 올라갑니다. 단, 시작 모델이 약하고 과제가 쉬울 때 효과가 큽니다', 'b5')) });
}
{
  const DC = ['Math', 'Code', 'Sci', 'Logic', 'Sim', 'Tab'];
  const cell = (r, c) => r === c ? 'var(--g)' : c < 3 ? 'var(--gs)' : 'var(--soft)';
  const mat = DC.map((d, c) => T(96 + c * 64 + 30, 12, d, { z: 14, b: 700, c: 'mute' })).join('')
    + DC.map((d, r) => T(84, 38 + r * 20, d + ' 학습', { a: 'end', z: 14, b: 700, c: 'mute' })
      + DC.map((e, c) => '<rect x="' + (96 + c * 64) + '" y="' + (24 + r * 20) + '" width="60" height="17" rx="3" style="fill:' + cell(r, c) + ';stroke:var(--soft2);stroke-width:1"/>').join('')).join('')
    + [['var(--g)', '진함: 자기 도메인'], ['var(--gs)', '옅음: 교차로도 오름'], ['var(--soft)', '빈칸: 교차 이득 작음']].map((l, i) => '<rect x="500" y="' + (30 + i * 34) + '" width="18" height="14" rx="3" style="fill:' + l[0] + ';stroke:var(--soft2)"/>' + T(526, 43 + i * 34, l[1], { a: 'start', z: 14, b: 600, c: 'mute' })).join('');
  chg({ part: 'p4', sub: 'GURU: 전이 행렬', short: 'GURU 도식', ax: [3], bh: 200,
    title: 'GURU는 수학 · 코드뿐이던 RL 코퍼스를\n**6도메인 교차 평가로** 넓혔습니다',
    why: 'RL 추론 연구 대부분이 수학과 코드로만 학습하고 평가해, RL이 새 능력을 가르치는지에 관한 결론이 다른 도메인에도 맞는지 몰랐고 모델은 학습한 도메인에서만 강했습니다. 수학 · 코드 밖은 믿을 만한 보상과 정제 데이터가 부족했습니다(출처: 분야 전체의 편중, AceReason은 인용하지 않음)',
    key: '여섯 도메인에 같은 크기(각 3K)와 같은 RL 조건을 주고 단일 도메인 학습과 균등 혼합(18K)을 교차 평가하면, 전이가 사전학습 노출에 따라 비대칭이라는 점이 드러난다고 봤습니다. 노출이 많은 Math · Code · Science는 다른 도메인 학습으로도 오르고, Logic · Simulation · Tabular는 자기 데이터가 있어야 오릅니다',
    head: '한 도메인의 RL이 다른 도메인을 얼마나 올리는가?',
    left: ['앞 RL 코퍼스: 수학 · 코드만', dg(642, 150, rbar(0, 30, 642, 50, [['수학', 1, '수학', '수학'], ['코드', 1, '코드', '코드']], 18)
      + T(0, 120, '다른 도메인으로 옮겨지는지 잴 수 없음', { a: 'start', z: 17, b: 600, c: 'mute' }))
      + ln(22, 206, 640, 19, '학습한 도메인에서만 강함', 'b8 am')],
    op: '6도메인 각 3K · 같은 설정 · 교차 평가',
    right: ['GURU: 학습 도메인 × 평가 도메인', dg(662, 150, mat)
      + ln(22, 210, 660, 19, '균등 혼합 18K는 단일 도메인 학습과 같거나 높음', 'b8 g')],
    foot: foot(pp('guru') + ' §1 · §3 · §3.1 Figure 3. 오른쪽은 §3.1 서술을 옮긴 개념도이고, 칸별 값은 열마다 min-max 정규화한 그림에만 있습니다. 왼쪽 막대는 개념도.') });
}
{
  const g = dv0([['AMC', 6.3], ['AIME24', 5.9], ['HumanEval', -9.2], ['HiTab', -3.0]], 20, 110, 72, 100, 9, 230);
  const tb = mtab([['17개 평균', '7B', '32B'], ['Guru 92K', '43.29', '54.24'], ['baseline 최고', '35.42', '47.53']], [0, 200, 310], 400, (i, j) => i === 1 && j > 0);
  slides.push({ part: 'p4', sub: 'GURU: 구축', short: 'GURU 구축', ax: [3],
    title: '수학 · 코드 편중이라 6도메인을 같은 조건에서 재자\n**균등 혼합이 단일 도메인과 같거나 높았습니다**',
    cues: [cue('초록 수치', '초록의 "7.9%"와 §4.2의 "9.0%"가 서로 다릅니다. 표로 계산하면 7B는 7.87점 차입니다')],
    foot: foot(pp('guru') + ' §3 · §3.1 · §3.3 Table 2 · §4.2 Table 3 · §7. 7B baseline 최고는 ORZ. 7.87 = 43.29 − 35.42.'),
    body: flowCard([['6도메인 수집', 'Math · Code · Science · Logic · Simulation · Tabular'], ['도메인별 verifier', '규칙 · 실행 · 모델 기반', 1], ['중복 제거 · 난이도 필터', '두 모델의 반복 성공률'], ['통제 실험: 도메인별 3K', '균등 18K · Qwen2.5-7B/32B base', 1]])
      + proof(800, '④ 통제 비교: 같은 base · 같은 하이퍼파라미터, 학습 도메인만 바꿈', inner(40, 76, 920, 19, '균등 혼합 18K는 대부분 benchmark에서 그 도메인 전용 학습과 같거나 높습니다(칸 값은 정규화 그림에만). 같은 7B · 200 step에서 수학만 어렵게 거르면:', 'b5')
        + sv(40, 150, 470, 236, g) + sv(530, 170, 410, 200, T(0, -6, '같은 Qwen2.5 base의 RL 비교', { a: 'start', z: 17, b: 700, c: 'mute' }) + tb))
      + tail5(768, 172, '원문 §7은 7B 3 epoch, 32B 2 epoch만 학습했고 SFT 없이 base에서 RL했다고 적습니다. §3.1은 도메인이 늘어도 간섭이 작게 유지되는지 확인해야 하고 더 정교한 도메인 균형 전략이 필요할 수 있으며, AIME24 · LiveCodeBench 같은 어려운 과제는 교차 이득이 거의 없다고 적습니다. 혼합은 균등 비율 하나뿐입니다',
        '사전학습 노출이 적은 도메인(Logic · Simulation · Tabular)은 혼합에 자기 데이터를 반드시 넣고, 난이도 필터는 다른 도메인의 하락을 함께 잽니다') });
}
chg({ part: 'p4', sub: 'Omni-Thinker: 혼합 도식', short: 'Omni 도식', ax: [1, 3, 5], bh: 200,
  title: 'Omni-Thinker는 네 task를 섞던 학습을\n**잊게 하는 정도를 잰 순서로** 바꿨습니다',
  why: '원문은 앞 recipe의 한계를 수치로 밝히지 않습니다(출처: 외부). RL이 정답을 검증할 수 있는 과제에 맞춰져 general QA · creative writing 같은 open-ended 과제에 쓰기 어렵고, 이진 정답 신호와 주관적 선호 신호를 한 정책에서 함께 최적화하기 어렵다는 것이 동기입니다',
  key: '학습 전에 task 하나씩 학습해 backward transfer(BWT) 행렬을 한 번 재고, 다른 task를 덜 망가뜨리는 task부터 순서를 정하면(구조적 과제 → open-ended) 섞거나 merge하는 것보다 망각이 준다고 봤습니다. 검증 보상 과제는 출력 entropy를 낮추고 writing은 높인다는 관찰이 이 순서를 설명합니다',
  head: '검증 과제와 open-ended 과제를 어떻게 함께 학습하는가?',
  left: ['앞 방식: joint (네 task를 한 batch에)', dg(642, 150, rbar(0, 20, 642, 50, [['수학', 12000, '수학', '수학 12,000'], ['코드', 12000, '코드', '코드 12K'], ['QA', 5500, '일반', 'QA 5,500'], ['작문', 6650, 'agent', 'writing 6,650']], 16)
      + T(0, 110, '검증 보상과 LLM judge 선호 보상이 한 batch에 섞임', { a: 'start', z: 17, b: 600, c: 'mute' }))
    + ln(22, 206, 640, 19, '어느 task가 어느 task를 잊게 하는지 모름', 'b8 am')],
  op: 'task별 BWT로 덜 망가뜨리는 task부터', metric: 'QA 평균, Qwen2.5-7B', B: [48.8, '48.8 (joint)'], A: [52.2, '52.2 (BWT 순서)'], keep: '같은 Qwen2.5-7B-Instruct · 같은 네 task 데이터, 통합 방식만 교체',
  right: ['Omni-Thinker: BWT 순서 curriculum', dg(662, 150, stg(0, 0, [['Code', '검증 보상', '', ['코드']], ['Math', '검증 보상', '', ['수학']], ['QA', 'judge 보상', '', ['일반']], ['Writing', 'judge 보상', '', ['agent'], 1]], 140, 100, 34))
    + ln(22, 210, 660, 19, 'entropy를 낮추는 검증 과제 먼저, 높이는 writing은 마지막', 'b8 g')],
  foot: foot(pp('omni') + ' §1 · §3.2 · §5.1 · §5.3 Figure 2. 코드 데이터는 code-r1-12k. 왼쪽 막대 칸 길이는 건수에 비례. 아래 막대는 §5.1 Table 1의 QA 평균(MMLU-Pro)이고 0에서 시작.') });
{
  const tb = mtab([['Qwen2.5-7B-Instruct (Table 1)', 'curriculum', 'joint', 'TIES merge'], ['수학 평균 (7개)', '60.4', '54.8', '54.8'], ['QA 평균 (MMLU-Pro)', '52.2', '48.8', '49.8'], ['코드 평균 (2개)', '35.4', '32.1', '34.4'], ['writing (MT-Bench)', '84.2', '83.0', '67.5']],
    [0, 420, 590, 730], 900, (i, j) => j === 1);
  slides.push({ part: 'p4', sub: 'Omni-Thinker: 구축', short: 'Omni 구축', ax: [1, 3, 5],
    title: 'open-ended 과제를 BWT 순서로 뒤에 두자\nQA가 **joint 48.8보다 높은 52.2**가 됐습니다',
    cues: [cue('판본 차이', '초록의 상대 개선은 v3 기준 joint 대비 6.2%, merge 대비 12.4%이고 v2는 5.2%, 9.1%입니다. 본문 §5.1은 curriculum 수학 평균을 59.6%로 적지만 표는 60.4입니다')],
    foot: foot(pp('omni') + ' v3 초록 · §3.2 · §5.1 Table 1 · §5.2 Table 3 · Limitations.'),
    body: flowCard([['task 하나씩 RL', '수학 · 코드 · QA · writing'], ['BWT 행렬 측정', '다른 task를 얼마나 잊게 하나', 1], ['forgettability 순 정렬', '덜 망가뜨리는 task부터', 1], ['순서대로 GRPO', '검증 보상 + LLM judge 보상']])
      + proof(800, '④ 통제 비교: 같은 Qwen2.5-7B-Instruct · 같은 데이터, 통합 방식만 바꿈', sv(40, 66, 920, 260, tb)
        + inner(40, 322, 920, 18, '순서만 바꾸면(Table 3) 최선 Code → Math → QA → Writing의 QA 52.2, 역순에 가까운 Writing → QA → Math → Code는 22.6입니다', 'b5 m'))
      + tail5(768, 172, '원문 한계 절은 더 넓은 task와 도메인에서 시험해야 하고, entropy 논의가 정성적이며, BWT를 순차 curriculum에만 쓰고 섞인 batch의 동적 joint 학습에는 쓰지 못했다고 적습니다. 표에서는 curriculum의 코드 평균 35.4가 코드 단일 RL 36.1보다 낮고, AIME24가 base 18.0보다 낮은 15.3입니다',
        'open-ended 과제(QA · writing)는 검증 과제 뒤에 두고, 순서는 미리 잰 망각 정도(BWT)로 정합니다') });
}

/* ---------- PART 5 순차 · 통합 ---------- */
mapSlide(PMAPCFG, 'p5', 5, '순차 · 통합 갈래는 도메인별 RL을\n**차례로 잇거나 merge · 증류로** 합쳤습니다', '순차 · 통합 지도');
const C1 = [['RLHF', '정렬', '', ['일반']], ['IF-RL', '', '', ['IF']], ['Math RL', '', '', ['수학']], ['Code RL', '', '', ['코드']], ['SWE RL', '', '', ['코드']]];
chg({ part: 'p5', sub: 'Nemotron-Cascade: 혼합 도식', short: 'Cascade 도식', ax: [0, 1], bh: 200,
  title: 'Nemotron-Cascade는 추론 도메인을 섞은 RL을\n**도메인별로 차례로 하는 RL로** 바꿨습니다',
  why: '도메인마다 응답 길이와 보상 계산이 달라(수학은 빠른 규칙, 코드 · SWE는 느린 실행, 정렬은 RM) 한 번에 섞으면 인프라가 복잡하고 학습이 느려집니다. R1 · Qwen3은 추론 도메인을 모두 섞어 joint RL을 했고, Qwen3은 통합 모델이 전용 thinking 모델보다 약해 다시 나뉘었습니다. 앞 연구 AceReason의 수학 → 코드 순차를 더 많은 도메인으로 넓힙니다',
  key: 'RL은 정책이 스스로 경험을 만들어 이전 도메인의 행동도 보상이 있으면 계속 샘플되므로 SFT보다 망각에 강합니다. 그래서 RLHF → IF → Math → Code → SWE로 일반에서 전문 순으로 차례로 학습하면, 단계마다 응답 길이 · 하이퍼파라미터를 맞추면서 앞 단계 성능을 지킨다고 봤습니다',
  head: '길이와 검증 비용이 다른 도메인을 어떻게 RL하는가?',
  left: ['앞 방식: R1 · Qwen3의 joint RL', dg(642, 150, stg(0, 10, [['joint RL', '모든 추론 도메인 프롬프트', '', ['수학', '코드', '과학']]], 360, 100, 0)
      + T(390, 50, '규칙 검증은 빠르고', { a: 'start', z: 16, b: 600, c: 'mute' }) + T(390, 72, '실행 검증은 느려', { a: 'start', z: 16, b: 600, c: 'mute' }) + T(390, 94, '한 batch가 늦어짐', { a: 'start', z: 16, b: 600, c: 'mute' }))
    + ln(22, 206, 640, 19, '도메인마다 응답 길이 · 검증 시간이 다름', 'b8 am')],
  op: '도메인별로 차례로 · 일반에서 전문 순',
  right: ['Nemotron-Cascade: 다섯 단계 순차 RL', dg(662, 150, stg(0, 0, C1, 112, 100, 25, 17))
    + ln(22, 210, 660, 19, '단계마다 응답 길이 · curriculum · 하이퍼파라미터를 따로', 'b8 g')],
  foot: foot(pp('casc') + ' §1 · §4.1 · §4.1.1.') });
{
  const col = (i, lines) => lines.map((l, j) => T(i * 330 + 140, 170 + j * 32, l[0], { z: 19, b: l[1] ? 800 : 600, c: l[1] || 'mute' })).join('');
  slides.push({ part: 'p5', sub: 'Nemotron-Cascade: 단계별', short: 'Cascade 단계별', ax: [0, 1],
    title: '단계 간 간섭은 대부분 작았지만\n**IF와 정렬은 서로 깎았습니다**',
    cues: [],
    foot: foot(pp('casc') + ' §4.3.3 Table 4 · §4.4.3 Table 5 · §4.5.3 · §4.6.3 · §4.7.3. 수치는 8B-Thinking, 앞 단계 대비 변화.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 420, d: .2, cls: 'gl', head: '단계를 하나 더할 때마다 다른 도메인 점수가 어떻게 바뀌었나' },
        sv(40, 76, 1600, 330, stg(0, 0, C1, 280, 100, 50, 22)
          + col(0, [['ArenaHard +18.2', 'g'], ['IFEval −20.8', 'amber']]) + col(1, [['IFEval +37.8', 'g'], ['ArenaHard −3.6', 'amber'], ['(뒤 단계에서 회복 안 됨)']])
          + col(2, [['다른 도메인 변화', ''], ['평가 분산 수준']]) + col(3, [['다른 도메인 변화', ''], ['평가 분산 수준']]) + col(4, [['다른 도메인 영향', ''], ['평가 분산 수준']])))
      + cardS({ x: 120, y: 792, w: 1680, h: 148, d: .45 },
        inner(40, 26, 1600, 18, '원문은 RLHF 뒤 IFEval 하락의 원인으로 RLHF 프롬프트와 IFEval의 의미 중첩, RM 선호와 엄격한 제약의 충돌을 듭니다', 'b5 m')
        + inner(40, 82, 1600, 19, '<b class="g">그래서</b> 서로 부딪히는 두 도메인(IF ↔ 정렬)만 순서와 회복을 따로 설계하고, 나머지는 순차로 쌓습니다', 'b5')) });
}
{
  const sft = rbar(0, 50, 600, 46, [['general', 2.8, '일반', 'general'], ['math', 4.65, '수학', 'math'], ['code', 2.81, '코드', 'code'], ['science', 0.634, '과학', ''], ['tool', 0.31, 'agent', '']]);
  const b = vbars([['DeepSeek-R1-0528 (teacher)', 74.8, 'var(--soft2)', '74.8'], ['Cascade-14B-Thinking', 77.5, NEW, '77.5', 'g']], 60, 6.5, 120, 330, 170, 180);
  slides.push({ part: 'p5', sub: 'Nemotron-Cascade: 구축', short: 'Cascade 구축', ax: [0, 1],
    title: '도메인별 순차 RL로 14B가\n**SFT teacher를 LCB v5에서 넘었습니다**',
    cues: [],
    foot: foot(pp('casc') + ' §2 Table 1 · §3.2 · §4.3.3 · §4.4.3 · §4.5.3. 막대 칸 길이는 두 SFT 단계 합에 비례(math 2.77M + 1.88M 등, 계산). 세로축은 60에서 자름. 64K 예산.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: '혼합 구성: SFT 데이터 (공개)' },
        sv(30, 76, 600, 300, T(0, 24, 'general 2.8M · math 2.77M + 1.88M · code 1.42M + 1.39M', { a: 'start', z: 17, b: 700, c: 'mute' }) + sft
          + T(0, 140, 'science 289K + 345K · tool calling 310K 대화 · SWE 3배 upsample', { a: 'start', z: 17, b: 700, c: 'mute' }) + dlg(0, 180, ['일반', '수학', '코드', '과학'], 110) + T(450, 193, '회색 진한 칸: tool', { a: 'start', z: 15, b: 600, c: 'mute' })))
      + proof(800, '④ 통제 비교 없음: 순서 교체 · joint 비교 없이 단계별 체크포인트만', sv(40, 92, 920, 220, T(0, 0, 'headline: LiveCodeBench v5 (v6도 74.6 대 73.3)', { a: 'start', z: 18, b: 700, c: 'mute' }) + b)
        + inner(40, 332, 920, 18, 'Math RL과 Code RL은 다른 도메인 점수를 거의 바꾸지 않았고 SWE RL의 영향도 평가 분산 수준이라고 적습니다', 'b5 m'))
      + tail5(768, 172, '원문에 한계 절이 없습니다. RLHF 뒤 IFEval −20.8, IF-RL 뒤 ArenaHard −3.6이 남고, ArenaHard 하락만은 뒤 단계에서 회복되지 않는다고 적습니다. tool calling은 BFCL V3가 8B 64.4, 14B 67.5로 같은 크기 Qwen3(68.1, 70.4)보다 낮습니다. 순서를 바꾼 비교가 없어 이 순서가 최선인지는 모릅니다',
        '순차 RL은 단계마다 길이 · 하이퍼파라미터를 맞출 수 있지만, 순서 효과는 단계별 체크포인트와 별도 비교로 확인합니다', NOLIM) });
}
{
  const L1 = bx(0, 0, 220, 54, 'R1 · Qwen3', '') + AR(222, 27, 290, 27, 'var(--mute)', 2.5) + bx(292, 0, 340, 54, 'mixed RL', '여러 도메인 보상을 동시에')
    + bx(0, 82, 220, 54, 'GLM-4.5 · MiMo', '') + AR(222, 109, 290, 109, 'var(--mute)', 2.5) + bx(292, 82, 340, 54, '도메인별 RL → merge', '따로 학습한 뒤 합침');
  const R1s = bx(0, 40, 116, 70, 'SFT', 'Qwen3-4B') + PL([[118, 60], [150, 60], [150, 22], [176, 22]], 'var(--mute)') + PL([[118, 90], [150, 90], [150, 104], [176, 104]], 'var(--mute)')
    + bx(178, 0, 230, 44, 'mixed RL · 1,000 step', '') + AR(410, 22, 446, 22, 'var(--mute)', 2.5) + bx(448, 0, 214, 44, 'RL-Multi', '', 1)
    + bx(178, 66, 230, 76, '도메인별 RL × 5', '각 400 step') + AR(410, 86, 446, 86, 'var(--mute)', 2.5) + AR(410, 124, 446, 124, 'var(--mute)', 2.5)
    + bx(448, 64, 214, 42, 'weight merge (Ties 등)', '', 0, BLUE) + bx(448, 108, 214, 42, 'MT-OPD (증류)', '', 0, BLUE);
  chg({ part: 'p5', sub: 'To Mix or To Merge: 통합 구조도', short: 'Mix/Merge 도식', ax: [0, 3], bh: 200,
    title: 'To Mix or To Merge는 따로 보고되던 두 방식을\n**같은 시작점과 데이터에서 맞댔습니다**',
    why: '원문은 앞 recipe의 한계를 수치로 밝히지 않습니다(출처: 두 패러다임의 비교 부재). R1 · Qwen3처럼 여러 도메인 보상을 동시에 학습하는 mixed RL과, GLM-4.5 · MiMo-V2-Flash처럼 도메인별 RL 뒤 merge하는 방식으로 갈렸는데 둘을 비교 · 분석한 연구가 없었습니다. joint와 merge를 이미 비교한 Omni-Thinker는 인용하지 않습니다',
    key: '같은 SFT 시작점과 같은 도메인 데이터로 mixed RL과 "도메인별 RL 후 merge"를 맞대면 RLVR의 도메인 간 간섭은 작고, 수학 · 코드 · 과학 같은 추론 도메인끼리는 서로 돕는다고 봤습니다. 그러면 평균 성능은 비슷하고, 선택은 비용과 이미 가진 expert로 정할 수 있습니다',
    head: '섞을까, 따로 학습해 합칠까?',
    left: ['앞 두 방식: 서로 다른 모델에서 보고됨', dg(642, 150, L1) + ln(22, 206, 640, 19, '같은 조건의 비교가 없음', 'b8 am')],
    op: '같은 SFT · 같은 RL 데이터로 세 방식을 맞댐',
    right: ['To Mix or To Merge: 세 갈래', dg(662, 150, R1s) + ln(22, 210, 660, 19, '수학 · 코드 · 과학 · IF · agent 다섯 도메인', 'b8 g')],
    foot: foot(pp('mix') + ' 초록 · §1 · §2.1 · §3.2 · Table 2.') });
}
{
  const rl = rbar(0, 50, 600, 46, [['수학', 22056, '수학', '수학'], ['코드', 19169, '코드', '코드'], ['과학', 19670, '과학', '과학'], ['IF', 16575, 'IF', 'IF'], ['agent', 10229, 'agent', 'agent']]);
  const b = vbars([['RL-Multi', 61.18, NEW, '61.18', 'g'], ['Ties merge', 61.00, BLUE, '61.00', 'blue'], ['MT-OPD', 61.57, BLUE, '61.57', 'blue']], 55, 18, 30, 135, 100, 180);
  const gpu = (y, lab, v, w, c, hi) => T(0, y + 26, lab, { a: 'start', z: 18, b: 700 }) + '<rect x="200" y="' + y + '" width="' + w + '" height="36" rx="5" style="fill:' + c + '"/>' + T(210 + w, y + 26, v, { a: 'start', z: 19, b: 800, c: hi ? 'g' : 'ink' });
  slides.push({ part: 'p5', sub: 'To Mix or To Merge: 구축', short: 'Mix/Merge 구축', ax: [0, 3],
    title: '섞을지 합칠지 같은 4B에서 맞대자 평균은 같고\n**mixed RL이 GPU 58.3%만** 썼습니다',
    cues: [],
    foot: foot(pp('mix') + ' v4 §3.2 · Table 1 · Table 2 · Table 3 · Table 4 · Table 7 · App. D. RL-Multi 61.18은 Table 3의 9개 benchmark 평균(계산). 58.3%는 원문 값으로 10,050.6 / (단일 RL 다섯 15,778.5 + MT-OPD 1,451.9). v1은 33.2%. 세로축은 55에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: '혼합 구성: RL 데이터 (mixed는 그대로 합침)' },
        sv(30, 76, 600, 300, T(0, 24, '수학 22,056 · 코드 19,169 · 과학 19,670 · IF 16,575 · agent 10,229', { a: 'start', z: 17, b: 700, c: 'mute' }) + rl
          + T(0, 150, 'SFT: Nemotron 3 Nano 공개 데이터 14,121,873건 · 1 epoch', { a: 'start', z: 17, b: 700, c: 'mute' })
          + T(0, 182, '시작점: Qwen3-4B-Base · 세 방식이 같은 SFT 체크포인트에서 출발', { a: 'start', z: 17, b: 700, c: 'mute' })))
      + proof(800, '④ 통제 비교: 같은 SFT · 같은 RL 데이터, 통합 방식만 바꿈', sv(40, 92, 440, 220, T(0, 0, '9개 benchmark 평균', { a: 'start', z: 18, b: 700, c: 'mute' }) + b)
        + sv(500, 92, 460, 220, T(0, 0, 'GPU 시간', { a: 'start', z: 18, b: 700, c: 'mute' }) + gpu(40, 'RL-Multi', '10,050.6', 87, NEW, 1) + gpu(100, '단일 RL 5 + MT-OPD', '17,230.4', 150, 'var(--soft2)'))
        + inner(40, 334, 920, 18, '비슷한 예산(단일 RL 각 200 step 후 merge)에서는 RL-Multi가 평균 4.15점 높습니다(Table 8)', 'b5 m'))
      + tail5(768, 172, '원문에 한계 절이 없습니다. 원문은 RL-Multi가 과정 기반 자기 검증에서 무너진다고 적습니다(과정 검증 평균 RL-Multi 58.1, weight merge 82.3, MT-OPD 81.0). 다른 도메인 단독 학습은 agent(BFCL)를 올리지 못하고, SFT 단계가 상승 효과의 크기를 바꿀 수 있다고 적습니다. 4B 모델 하나, 다섯 도메인, 균등 혼합 하나입니다',
        '평균만 보면 비용이 싼 mixed RL을, 이미 expert가 있거나 자기 검증이 중요하면 merge나 증류를 고릅니다', NOLIM) });
}
{
  slides.push({ part: 'p5', sub: 'To Mix or To Merge: 통념 반례', short: 'Mix/Merge 반례',
    title: '통념: 도메인을 섞으면 서로 간섭한다 →\nTo Mix or To Merge: **평균 차는 0.57점이었습니다**',
    cues: [],
    foot: foot(pp('mix') + ' v4 §1 · §3.2 · Table 4 · Table 7 · Table 8 · App. C · ' + pp('fus') + ' 초록 · Table 1. 0.57 = 61.57 − 61.00 (세 방식 평균의 최대 차, 계산).'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, cls: 'gl', head: '④ 같은 Qwen3-4B SFT · 같은 RL 데이터' },
        stat(40, 86, 500, '61.18 · 61.00 · 61.57', 'mixed RL · Ties merge · MT-OPD의 9개 benchmark 평균', true)
        + stat(580, 86, 280, '16 대 11', "AIME'25 30문제 중 다른 도메인을 섞어 오른 문제와 내린 문제")
        + sep(250) + inner(40, 276, 820, 19, '원문은 "multi-task reinforcement learning may encounter gradient interference"라는 우려에서 출발해, 간섭은 작고 추론 도메인끼리는 서로 돕는다고 적습니다. 같은 예산이면 mixed RL이 4.15점 높습니다', 'b5')
        + inner(40, 470, 820, 19, '<b class="g">그래서</b> 평균이 목표면 통합 방식은 비용(GPU 58.3%)과 이미 가진 expert로 고릅니다', 'b5'))
      + cardS({ x: 1040, y: 352, w: 760, h: 588, d: .35, head: '보조 근거와 단서' },
        inner(36, 80, 688, 18, '<b>보조 근거</b>: Fusion Paradigms(2026 후보)는 4B · 8B 두 backbone에서 Merge · Mix RL · MOPD의 평균 차가 최대 1.4점이라고 따로 보고합니다', 'b5 m')
        + inner(36, 220, 688, 18, '<b>단서</b>: 4B 한 모델 · 다섯 도메인 · 균등 혼합 하나입니다. Fusion Paradigms에서도 단일 benchmark 차이는 8.6점까지 납니다', 'b5 m')
        + inner(36, 360, 688, 18, '<b>단서</b>: mixed RL은 과정 기반 자기 검증이 58.1로 merge 82.3 · MT-OPD 81.0보다 크게 낮습니다', 'b5 m')) });
}
chg({ part: 'p5', sub: 'Nemotron-Cascade 2: 혼합 도식', short: 'Cascade 2 도식', ax: [0, 1], bh: 200,
  title: 'Nemotron-Cascade 2는 순차 RL 사이에\n**중간 teacher 증류 단계를** 넣었습니다',
  why: '잘 설계한 Cascade RL도 학습 환경이 늘면 능력 drift를 완전히 없애지 못했습니다. Nemotron-Cascade에서는 IF-RL이 ArenaHard를 떨어뜨렸고(8B-Thinking 89.9 → 86.3) 회복되지 않았습니다. 어떤 RLVR은 entropy를 낮추고 추론 흔적을 짧게 해 수학을 해치고, SFT 품질과 RL 환경이 바뀌어 1의 순서를 그대로 쓸 수 없었습니다',
  key: 'cascade 중간에 도메인별로 가장 강한 중간 체크포인트를 teacher로 삼아 multi-domain on-policy distillation(MOPD)을 넣으면, 같은 SFT에서 나와 tokenizer가 같은 teacher들의 token 단위 밀집 신호로 퇴화한 능력을 빠르게 되찾는다고 봤습니다. 길이 · 검증 비용이 비슷한 도메인은 한 multi-domain RL 단계로 묶습니다',
  head: '순차 RL에서 앞 단계 능력이 줄면 어떻게 되찾는가?',
  left: ['앞 recipe: Nemotron-Cascade', dg(642, 150, stg(0, 10, C1, 108, 100, 25, 16))
    + ln(22, 206, 640, 19, 'IF-RL 뒤 ArenaHard 하락이 회복 안 됨', 'b8 am')],
  op: 'IF-RL을 맨 앞으로 · 섞을 도메인은 한 단계로 · MOPD 삽입',
  right: ['Nemotron-Cascade 2: 일곱 단계', dg(662, 150, stg(0, 0, [['IF', '', '', ['IF']], ['MD-RL', '', '', ['과학', 'agent', 'IF']], ['MOPD', '', '', [], 1], ['RLHF', '', '', ['일반']], ['긴 문맥', '', '', ['일반']], ['Code', '', '', ['코드']], ['SWE', '', '', ['코드']]], 78, 100, 19, 15))
    + ln(22, 210, 660, 19, 'MD-RL = STEM 객관식 · tool calling · 구조화 출력 묶음', 'b8 g')],
  foot: foot(pp('casc2') + ' 초록 · §4.1.1 · §4.2.2 · §4.3 · §4.4 · ' + pp('casc') + ' Table 5.') });
{
  const T3 = [['수학 teacher', '초기 SFT 체크포인트'], ['RLHF teacher', 'RLHF 체크포인트'], ['multi-domain teacher', 'IF-RL + MD-RL 뒤 체크포인트']];
  const g = T3.map((t, i) => bx(0, i * 92, 360, 70, t[0], t[1], 0, BLUE) + AR(362, i * 92 + 35, 560, 138, 'var(--mute)', 2.5)).join('') + bx(562, 104, 300, 70, 'student', '자신의 rollout에서 학습', 1)
    + T(712, 204, 'token 단위로 teacher 분포에 맞춤', { z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p5', sub: 'Nemotron-Cascade 2: MOPD', short: 'Cascade 2 MOPD', ax: [0, 1],
    title: '도메인별로 가장 강한 중간 체크포인트를\n**teacher로 두고 한 student에 증류합니다**',
    cues: [],
    foot: foot(pp('casc2') + ' §4.3 · §4.4 Hyperparameters. teacher 구성은 주 실험 기준. MD-RL 비율은 원문의 근삿값.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, cls: 'gl', head: '통합 구조도: teacher 셋 → student' }, sv(40, 90, 920, 280, g)
        + inner(40, 410, 920, 19, 'teacher가 모두 같은 SFT에서 나온 이 파이프라인의 중간 체크포인트라, 바깥 모델 없이 tokenizer와 어휘가 student와 같습니다', 'b5'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, head: '혼합 구성: multi-domain RL 단계' },
        sv(30, 80, 600, 140, rbar(0, 20, 600, 50, [['STEM MCQA', 55, '과학', '약 55%'], ['tool', 30, 'agent', '약 30%'], ['구조화 출력', 15, 'IF', '15%']]) + dlg(0, 100, ['과학', 'agent', 'IF'], 120))
        + inner(30, 250, 600, 18, '<b>왜 묶었나</b>: 섞어도 benchmark 하락이 없었고(수치 표 없음), 응답 길이와 검증 시간이 비슷해 기다리는 낭비가 적습니다', 'b5')
        + inner(30, 400, 600, 18, '약 70 step 학습합니다. 범례의 과학은 STEM 객관식, agent는 tool calling, IF는 구조화 출력입니다', 'b5 m')) });
}
{
  const tb = mtab([['같은 초기 체크포인트', '방법', 'step', '점수'], ['AIME25 (수학만, 시작 89.9)', 'GRPO', '25', '91.0'], ['', 'MOPD', '30', '92.0'], ['ArenaHard v2 Hard Prompt (시작 71.5)', 'RLHF', '160', '80.7'], ['', 'MOPD', '52', '85.5']],
    [0, 520, 660, 780], 900, (i, j) => (i === 2 || i === 4) && j > 0);
  slides.push({ part: 'p5', sub: 'Nemotron-Cascade 2: 구축', short: 'Cascade 2 구축', ax: [0, 1],
    title: '중간 teacher 증류로 drift를 되찾자\nMOPD가 **RLHF보다 적은 step으로** 앞섰습니다',
    cues: [],
    foot: foot(pp('casc2') + ' §2 Table 1 · §4.1.1 · §4.4 Figure 3(c) · Table 3.'),
    body: flowCard([['SFT', 'Nemotron-3-Nano-30B-A3B-Base'], ['IF-RL → multi-domain RL', 'MD-RL 약 70 step'], ['MOPD', '도메인별 최강 중간 teacher 셋', 1], ['RLHF → 긴 문맥 → Code → SWE', '']])
      + proof(800, '④ 통제 비교: 같은 시작점에서 MOPD 대 GRPO · RLHF', sv(40, 66, 920, 260, tb)
        + inner(40, 316, 920, 18, 'headline: 같은 base의 Nemotron-3-Nano보다 IFBench 82.9 대 71.5, LCB v6 87.2 대 68.3이고 IMO · IOI 2025 금메달 수준입니다. SFT와 파이프라인이 모두 달라 통제 비교는 아닙니다', 'b5 m'))
      + tail5(768, 172, '원문에 한계 절이 없습니다. §2는 knowledge · agentic benchmark에서 Qwen3.5-35B-A3B에 뒤진다고 적습니다(MMLU-Pro 79.8 대 85.3, SWE Verified 50.2 대 69.2). 순서는 "보편 상수가 아니다"라며 경험칙으로 정했고, 단계 제거나 순서 교체 실험이 없습니다',
        '순차 RL에서 떨어진 능력은, 그 능력이 가장 좋았던 중간 체크포인트를 teacher로 다시 증류해 되찾습니다', NOLIM) });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['recipe', '연도', '갈래', '깊게 판 축', '혼합 단위', '규모'];
  const cols = [270, 80, 190, 200, 470, 430];
  const A = [H, ['Tulu 3', '2024', 'SFT 혼합', '순서 · 비율', 'SFT 소스 → DPO → RLVR', 'RLVR 프롬프트 29,946'],
    ['DeepSeek-R1', '2025', '단계 순서', '순서', '단계 (추론 RL 뒤 혼합 SFT)', 'SFT 804,745 (v2)'],
    ['Qwen3', '2025', '단계 순서', '순서 · 모드', '단계 · 모드 (thinking 혼합)', 'Reasoning RL 3,995 쌍 · 비율 비공개'],
    ['AceReason-Nemotron', '2025', '전이 측정', '순서 · 전이', '도메인 단계 (수학 → 코드)', '수학 약 49,000 · 코드 8,520'],
    ['GURU', '2025', '전이 측정', '전이', '도메인 (6개, 균등)', '92K · 통제 실험 각 3K']];
  slides.push({ part: 'p6', sub: '요약표 ① 2024 ~ 2025 상반기', short: '요약 ①', cues: [],
    title: '앞 다섯 recipe는 단계 순서와\n**도메인 간 전이를** 팠습니다',
    body: table(120, 352, cols, A, 84, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['Omni-Thinker', '2025', '전이 측정', '순서 · 전이 · 모드', '도메인 단계 (BWT 순서)', '수학 12,000 · QA 5,500 · writing 6,650'],
    ['DeepSeek-V3.2 (06 deck)', '2025', '통합 방식', '통합', 'specialist 증류 + 한 단계 mixed RL', '증류 샘플 수 비공개'],
    ['Nemotron-Cascade', '2025', '단계 순서', '통합 · 순서', '도메인 단계 (RLHF → … → SWE)', 'SFT general 2.8M · math 2.77M + 1.88M'],
    ['To Mix or To Merge', '2026', '통합 방식', '통합 · 전이', 'mixed RL · merge · MT-OPD', 'RL 5도메인 87,699'],
    ['Nemotron-Cascade 2', '2026', '통합 방식', '통합 · 순서', '단계 + MD-RL + MOPD', 'MD-RL 55 · 30 · 15% · teacher 3']];
  slides.push({ part: 'p6', sub: '요약표 ② 2025 하반기 ~ 2026', short: '요약 ②', cues: [],
    title: '뒤 다섯 recipe는\n**통합 방식을** 팠습니다',
    foot: foot('To Mix or To Merge 87,699 = 22,056 + 19,169 + 19,670 + 16,575 + 10,229 (계산). Omni-Thinker 코드 데이터는 code-r1-12k. MD-RL 55 · 30 · 15%는 원문의 근삿값.'),
    body: table(120, 352, cols, Bt, 84, 19, (i, j) => j === 3 && i > 0, .2) });
}
{
  const row = (i, name, date, strip, note) => cardS({ x: 120, y: 352 + i * 120, w: 1680, h: 108, d: .2 + i * .08, cls: i === 0 ? 'gl' : '' },
    inner(30, 22, 290, 22, name, 'b8') + inner(30, 58, 290, 18, date, 'b5 m') + sv(330, 14, 820, 80, strip) + inner(1180, 14, 470, 18, note, 'b5'));
  const s3 = (a) => stg(0, 0, a, 240, 78, 50, 17);
  slides.push({ part: 'p6', sub: '2026년 12월 채택 현황 ① 대형 모델', short: '채택: 대형',
    title: '2026년 대형 공개 모델은 specialist나 중간 체크포인트를\n**on-policy 증류로 한 모델에 합칩니다**',
    cues: [cue('같은 방식', 'MOPD 논문 초록은 MiMo-V2-Flash의 post-training에 MOPD를 썼다고 적습니다')],
    foot: foot(pp('casc2') + ' §4.4 · ' + pp('v4') + ' §5.1 · §5.1.2 · ' + pp('glm5') + ' §3 · §3.5 · ' + ref('Kimi K3: Open Frontier Intelligence', 'https://raw.githubusercontent.com/MoonshotAI/Kimi-K3/main/k3_tech_report.pdf') + ', 2026, 기술 보고서 §4.1 · ' + pp('v32') + ' §3 · §5.'),
    body: row(0, 'Nemotron-Cascade 2', '2026-03 · NVIDIA', s3([['cascade RL', 'IF → MD-RL', '', ['IF', '과학']], ['중간 teacher 3', '같은 SFT 출신', '', ['수학', '일반', 'IF']], ['MOPD', 'student 하나', '', [], 1]]), 'teacher가 같은 파이프라인의 중간 체크포인트입니다')
      + row(1, 'DeepSeek-V4', '2026-04 · DeepSeek', s3([['specialist', 'SFT + GRPO', '', ['수학', '코드', 'agent', '일반']], ['teacher 10개 넘음', '도메인별', '', ['수학', '코드', 'agent', '일반']], ['OPD', 'mixed RL 단계 대체', '', [], 1]]), 'V3.2 파이프라인에서 mixed RL 단계만 OPD로 완전히 바꿨고, merge나 mixed RL의 성능 저하를 피한다고 적습니다')
      + row(2, 'GLM-5', '2026 · Z.ai', stg(0, 0, [['Reasoning RL', '', '', ['수학', '코드']], ['Agentic RL', '', '', ['agent']], ['General RL', '', '', ['일반']], ['단계 간 증류', '앞 단계 teacher', '', [], 1]], 170, 78, 46, 17), 'teacher가 도메인 specialist가 아니라 앞 단계(SFT · Reasoning RL · General RL)의 최종 체크포인트입니다')
      + row(3, 'Kimi K3', '2026 · Moonshot', s3([['SFT', '', '', ['일반']], ['expert 9개', '3 도메인 × effort 3', '', ['일반', 'agent', '코드']], ['MOPD', 'student 하나', '', [], 1]]), 'general tasks · general agents · coding agents × low · high · max입니다')
      + cardS({ x: 120, y: 832, w: 1680, h: 108, d: .55 },
        inner(30, 14, 1620, 18, '<b>DeepSeek-V3.2 (논문 장은 06 deck)</b> ① 다단계 학습에 흔한 망각을 피하려고 reasoning · agent · 정렬을 한 mixed RL 단계로 합쳤다고 적습니다(수치 · 인용 없음). ⑤ specialist 증류 데이터로 학습한 모델이 specialist보다 "약간" 낮다고만 적고, 증류 샘플 수는 비공개입니다', 'b5')) });
}
{
  const c2 = (x, d, head, strip, lines, on) => cardS({ x, y: 352, w: 830, h: 430, d, head, cls: on ? 'gl' : '' }, sv(30, 80, 770, 90, strip) + lines.map((l, i) => inner(30, 196 + i * 76, 770, 18, l, 'b5')).join(''));
  slides.push({ part: 'p6', sub: '2026년 12월 채택 현황 ② 공개 recipe', short: '채택: 공개 recipe',
    title: '중소형 공개 recipe는 순차 SFT → DPO → RLVR과\n**모든 환경을 한 번에 섞는 RLVR이** 공존합니다',
    cues: [cue('Tulu 3의 후속', 'Olmo 3은 Tulu 3의 프롬프트와 decontamination 절차를 다시 씁니다. 계보도의 Tulu 3 점선이 여기로 이어집니다')],
    foot: foot(pp('olmo') + ' §4.2.1 · §4.4.2 · §4.5 · ' + pp('nano') + ' §3.1.4 · §3.2.'),
    body: c2(120, .2, 'Olmo 3 (Ai2): 순차 세 단계', stg(0, 0, [['SFT', '범주별로 따로 시험', '', ['수학', '코드', '일반']], ['DPO', '', '', ['일반']], ['RLVR', '도메인별 대략 같은 양', '', ['수학', 'IF', '코드', '일반'], 1]], 220, 86, 55, 17),
        ['RL 데이터는 데이터셋별 짧은 실행으로 추세를 본 뒤 도메인마다 대략 같은 양을 넣고, 효과가 컸던 수학과 IF를 조금 더 넣었습니다', 'IFEval만 RL하면 AlpacaEval이 떨어져 "Mixing RL data from varied domains can prevent over-optimization"이라 적고, 근거로 GURU를 인용합니다'])
      + c2(970, .3, 'Nemotron 3 Nano (NVIDIA): 한 번에 섞기', stg(0, 0, [['SFT', '18M 넘는 샘플', '', ['수학', '코드', '일반']], ['RLVR', '모든 환경 동시', '', ['수학', '코드', 'IF', 'agent'], 1], ['RLHF', 'GenRM', '', ['일반']], ['RLVR', '한 번 더', '', ['수학', '코드', 'IF', 'agent'], 1]], 170, 86, 30, 17),
        ['RLVR은 모든 환경을 동시에 학습하고, 한 환경씩 학습하면 다른 benchmark가 "un-recoverable degradation"을 겪는다고 적습니다', 'SFT 데이터는 단일 task 학습에서 최적이던 양을 기준으로 데이터셋마다 넣을 양을 정했습니다'], 1)
      + cardS({ x: 120, y: 802, w: 1680, h: 138, d: .5, cls: 'gl' },
        inner(40, 30, 1600, 19, '<b class="g">그래서</b> 새 recipe는 예산이 작으면 도메인을 대략 균등하게 섞은 한 RLVR로 시작하고, specialist나 중간 체크포인트가 있으면 증류로 합치는 쪽을 검토합니다', 'b5')) });
}
/* 남은 문제: 후보는 ①과 ②만 한 줄씩 */
{
  const cc = (x, w, d, head, p1, p2, st, on, from) => cardS({ x, y: 532, w, h: 408, d, head, cls: on ? 'gl' : '' },
    inner(26, 76, w - 52, 18, '<b>① 막힌 점</b>' + (from ? ' (' + from + '에서)' : '') + ': ' + p1, 'b5') + inner(26, 206, w - 52, 18, '<b>② 핵심 통찰</b>: ' + p2, 'b5') + (st ? inner(26, 336, w - 52, 18, st, 'b5 m') : ''));
  const top = (html) => cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: '이어받는 한계' }, inner(40, 76, 1600, 19, html, 'b5'));
  slides.push({ part: 'p6', sub: '남은 문제 ① 비율을 누가 정하나', short: '남은 문제: 비율',
    title: '남은 문제 하나는 혼합 비율을\n**사람 대신 누가 정하느냐입니다**',
    cues: [],
    foot: foot('TAC, 2026, arXiv:2606.25178 초록 · §4.1 · §5 · ReaDMi, 2026, arXiv:2612.14277 초록 · Apriel-Reasoner, 2026, arXiv:2604.02007 초록 · §2 · Maco-RL, 2026, arXiv:2611.34703 초록.'),
    body: top('<b>GURU ⑤</b>: 균등 혼합 하나뿐이고 더 정교한 균형 전략이 필요할 수 있습니다. <b>Omni-Thinker ⑤</b>: BWT를 순차 curriculum에만 썼습니다. <b>Tulu 3 ⑤</b>: mix를 중간 mix 1~5로 손으로 반복해 정했습니다')
      + cc(120, 405, .3, 'TAC · 2026-06', '도메인을 얼마나 자주 뽑을지가 고정되거나 손으로 정해지고, 기존 curriculum은 한 도메인 학습이 다른 도메인에 이득인지 보지 않습니다', '도메인별 advantage(학습 가능성)와 투영 gradient cosine(전이 가능성)으로 매 step 도메인을 고르는 bandit입니다', '수학이 가장 덜 전이되는 도메인 중 하나', 1, 'GURU · Omni-Thinker')
      + cc(545, 405, .38, 'ReaDMi · 2026-12', '어떤 reasoning 데이터 mixture가 목표 과제에 맞는지 불분명하고, mixture 최적화 연구는 사전학습에 치우쳤습니다', '도메인 · 추론 길이 같은 여러 속성의 mixture를 200회 넘는 proxy 학습과 회귀로 찾습니다', '7B proxy의 mixture가 더 큰 모델로 전이')
      + cc(970, 405, .46, 'Apriel · 2026-04', '도메인마다 rollout 길이 · 난이도 · 표본 효율이 달라 함께 최적화하기 어렵고, frontier 모델은 recipe와 혼합을 공개하지 않습니다', '완료된 rollout 비율을 목표대로 유지하는 adaptive domain sampling입니다', '공개 데이터 5개 도메인 · 15B')
      + cc(1395, 405, .54, 'Maco-RL · 2026-11', '이질적인 agent task를 섞는 MixRL은 학습 안정성 · rollout 계산 배분 · 도메인 확장이 어렵습니다', '비동기 rollout에 task별 quota 스케줄러를 둬 gradient 기여를 맞춥니다', 'Qwen3.5-27B 43.6 → 54.2 → 60.1') });
  slides.push({ part: 'p6', sub: '남은 문제 ② 통합의 상한', short: '남은 문제: 통합',
    title: '다른 하나는 합치는 방법이 무엇에 막히고\n**간섭을 무엇으로 재느냐입니다**',
    cues: [],
    foot: foot('MOPD, 2026, arXiv:2606.30406 초록 · §1 · §4.2 · Fusion Paradigms, 2026, arXiv:2608.27409 초록 · §1 · §2 · OSOL, 2026, arXiv:2609.06469 초록 · §5.2.'),
    body: top('<b>Nemotron-Cascade ⑤</b>: 단계 간 drift가 남습니다. <b>DeepSeek-V3.2 ⑤</b>: 증류 데이터의 격차를 "약간"으로만 적었습니다. <b>To Mix or To Merge ⑤</b>: 4B · 다섯 도메인 · 균등 혼합 하나만 봤습니다')
      + cc(120, 540, .3, 'MOPD · 2026-06', 'Mix-RL은 see-saw로 각 teacher보다 낮고, Cascade RL은 앞 단계 능력이 줄며(IF → Math → SWE에서 Math headroom 57%), off-policy finetune은 exposure bias가 생깁니다', '도메인별 RL teacher를 student 자신의 rollout에서 증류합니다', 'MiMo-V2-Flash post-training에 채택', 1, 'Cascade · V3.2')
      + cc(690, 540, .4, 'Fusion Paradigms · 2026-08', '세 패러다임을 한 틀에서 비교한 연구가 없다고 적습니다(To Mix or To Merge는 v1부터 MT-OPD를 비교해 이 서술은 부정확)', '같은 expert · 데이터로 Merge · Mix RL · MOPD를 비교하고, 도메인별 차이를 task vector 기하로 설명합니다', '평균 차 ≤ 1.4점 · Mix RL은 비율에 의존', 0, 'To Mix or To Merge')
      + cc(1260, 540, .5, 'OSOL · 2026-09', '같은 step의 gradient가 직교해 보여도 연속 update가 서로를 되돌리는 cross-step 간섭을 기존 진단이 놓칩니다', '인접 체크포인트의 token log-prob footprint로 되돌림 위험을 재고 GRPO 업데이트를 보정합니다', 'Qwen3-30B-A3B 최강 baseline 대비 +5.7%') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') + el({ x: 128, y: 760, d: .5, cls: 'b5', style: 'font-size:28px;color:var(--mute)' }, '앞 16개 deck의 도메인 데이터는 이 recipe들로 한 모델에 합쳐집니다') });

/* recipe 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
