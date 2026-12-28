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
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'SFT mix' },
  { id: 'p3', tag: 'PART 3', name: 'Stages' },
  { id: 'p4', tag: 'PART 4', name: 'Transfer' },
  { id: 'p5', tag: 'PART 5', name: 'Integrate' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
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
const paper = (name, year, id) => name + ', ' + year + ', ' + (id ? 'arXiv:' + id : 'technical report');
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
const tail5 = (y, h, lim, so, lab) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, lab || '⑤ Remaining limits', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, h - 48, 1620, 19, '<b class="g">So,</b> ' + so, 'b5'));
const NOLIM = '⑤ Remaining limits (no limitations section · caveats from the paper’s setup and numbers)';
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플. 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const bh = o.bh || 170, sh = 572 - bh - 16 - 104;
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, bh, '① Where it was stuck', o.why, .1) + beat(970, 352, 830, bh, '② Key insight', o.key, .15)
      + cardS({ x: 120, y: 352 + bh + 16, w: 1680, h: 588 - bh - 16, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, sh, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g'))
      + Hs(2, sbox(948, 80, 706, sh, o.right[0], o.right[1], true))) });
};
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['Merge', 'Order', 'Ratio', 'Transf.', 'Source', 'Mode'];
const AXN = ['Integration method', 'Stage order', 'Setting mix ratios', 'Transfer · interference', 'Source quality vs diversity', 'Mode · format mixing'];
const axStrip = (x, y, on, cw) => { cw = cw || 70; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: a.length > 3 ? 14 : a.length > 2 ? 16 : 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1356, 214, 444, 92, G(.5, T(0, 20, 'Focus axes', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 두 줄 흐름 상자열: 상자 높이 gap-24, 제목 19px와 설명 18px. items: [제목, 설명, 강조] */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 25 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 49, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: 'Build pipeline' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 84)));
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
const DOM = { Math: [NEW, 'bg'], Code: [BLUE, 'bg'], Science: ['var(--amber)', 'bg'], General: ['var(--soft2)', 'ink'], IF: ['var(--dim)', 'bg'], agent: ['var(--mute)', 'bg'], STEM: ['var(--amber)', 'bg'], Logic: ['var(--dim)', 'bg'] };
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
slides.push({ part: 'cover', plain: true, title: 'Mixture', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:118px;line-height:1.15' }, 'Mixture')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From Tulu 3 to 2026 specialist distillation · 9 key recipes') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['2024 · SFT mixing', 'add · drop sources per skill', 'per-skill evals set each mix’s ceiling, and <b>dropping sources one by one</b> settled the mix', [['Tulu 3', 'SFT·DPO·RLVR']]],
    ['H1 2025 · stage order', 'reasoning first, general later', 'a stage order that mixes in <b>general data after reasoning RL</b> became the core of recipes', [['DeepSeek-R1', '4 stages'], ['Qwen3', 'mode mixing'], ['AceReason', 'math → code']]],
    ['H2 2025 · the split', 'mix, or one at a time?', 'transfer began to be measured, and recipes split into mixing at once vs <b>one domain at a time</b>', [['GURU · Omni-Thinker', 'transfer'], ['DeepSeek-V3.2', 'one mixed stage'], ['Nemotron-Cascade', 'per domain']]],
    ['2026 · convergence', 'distill specialists into one', 'mixing, merging and distilling differ little on average, and large models merge <b class="bl">specialists by on-policy distillation</b>', [['To Mix or To Merge', 'small avg gap'], ['Nemotron-Cascade 2', 'adds MOPD'], ['V4 · K3 · GLM-5', 'distillation']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Domain mixing began with combining SFT sources\nand **converged on distilling specialists**', short: 'Conclusion',
    cues: [cue('Scope', 'Individual domain data is in decks 01–16; pre-training and mid-training mixture optimization (DoReMi, RegMix, etc.) is left out because its objective and scale differ')],
    body: K.map((k, i) => cardS({ x: 120 + i * 425, y: 352, w: 405, h: 440, d: .2 + i * .1, cls: i ? 'gl' : '', head: k[0] },
      inner(26, 84, 353, 23, k[1], 'b8') + inner(26, 150, 353, 19, k[2], 'b5')
      + sep(282) + k[3].map((m, j) => inner(26, 298 + j * 42, 200, 18, m[0], 'b7') + inner(232, 298 + j * 42, 150, 18, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 812, w: 1680, h: 128, d: .6, cls: 'gl', head: 'Still open' },
        inner(40, 70, 1600, 20, 'Mix ratios are mostly hand-set by ablations; transfer looks asymmetric. <b class="g">So,</b> integration is chosen by cost and existing experts, not performance', 'b5')) });
}
/* 동기 ① 간섭 */
{
  const bar2 = (x0, lab, a, b, hi) => vbars([[lab + ' math', a, NEW, '' + a, 'g'], [lab + ' code', b, hi ? SUB : BLUE, '' + b, hi ? 'amber' : 'blue']], 30, 4, x0, 130, 100, 230);
  const gb = dv0([['AMC', 6.3], ['AIME24', 5.9], ['HumanEval', -9.2], ['HiTab', -3.0]], 40, 175, 100, 130, 12, 290);
  slides.push({ part: 'p1', sub: 'Why it is hard ① interference', short: 'Why: interference',
    title: 'Training one more domain\n**can drop other domains**',
    cues: [cue('Later slides', 'Tulu 3 measures this interference by dropping sources one by one, GURU by cross-domain evaluation, and To Mix or To Merge by per-problem gains and losses')],
    foot: foot(pp('guru') + ' §3.3 Table 2 (Qwen2.5-7B-Base, RL 200 steps, hard-filtered vs unfiltered math).'),
    body: cardS({ x: 120, y: 352, w: 820, h: 588, d: .2, head: 'Toy example: training more on math only' },
        sv(40, 80, 740, 300, bar2(40, 'before', 60, 55) + AR(330, 150, 400, 150, 'var(--mute)', 3) + bar2(430, 'after', 72, 48, 1))
        + inner(40, 420, 740, 19, 'Math goes up, but <b>code drops 55 → 48</b>', 'b5'))
      + cardS({ x: 960, y: 352, w: 840, h: 588, d: .35, cls: 'gl', head: 'Paper: filtering math data for difficulty (GURU)' },
        sv(40, 100, 760, 300, gb + T(0, 0, 'change vs unfiltered math (points)', { a: 'start', z: 18, b: 700, c: 'mute' }))
        + inner(40, 430, 760, 19, 'Same 7B, same 200 steps: filtering only math for difficulty raises math, while <b>code and table tasks drop</b>', 'b5')) });
}
/* 동기 ② 순서 */
{
  const ord = (y, items, lab, v, hi) => stg(0, y, items.map((d) => [d, '', '', [d === 'Writing' || d === 'QA' ? 'General' : d === 'Code' ? 'Code' : 'Math']]), 130, 64, 34, 18)
    + T(720, y + 40, lab, { a: 'start', z: 19, b: 700, c: 'mute' }) + T(840, y + 42, v, { a: 'start', z: 26, b: 800, c: hi ? 'g' : 'amber' });
  slides.push({ part: 'p1', sub: 'Why it is hard ② order', short: 'Why: order',
    title: 'Even with the same data,\n**results depend on training order**',
    cues: [cue('Later slides', 'DeepSeek-R1 and Qwen3 put reasoning first, AceReason math first, Nemotron-Cascade goes from general to specialized, and Cascade 2 puts IF first')],
    foot: foot(pp('omni') + ' §5.2 Table 3 (Qwen2.5-7B-Instruct, same four-task data). QA is the average over 9 MMLU-Pro categories.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 420, d: .2, cls: 'gl', head: 'Paper: RL on the same four tasks in different orders (Omni-Thinker)' },
        sv(60, 90, 1560, 300, ord(0, ['Code', 'Math', 'QA', 'Writing'], 'QA avg', '52.2', 1) + ord(120, ['Writing', 'QA', 'Math', 'Code'], 'QA avg', '22.6')
          + T(0, 230, 'top: the best order the paper predicts · bottom: a near-worst order', { a: 'start', z: 17, b: 600, c: 'mute' }) + dlg(720, 220, ['Math', 'Code', 'General'], 96)))
      + cardS({ x: 120, y: 792, w: 1680, h: 148, d: .4, head: 'Why' },
        inner(40, 72, 1600, 19, 'Later tasks overwrite abilities gained on earlier ones. The paper explains the order by observing that verifiable-reward tasks (Code · Math) lower output entropy while writing raises it', 'b5')) });
}
/* 동기 ③ 통합 방식 */
{
  const DS = ['Math', 'Code', 'General'];
  const mixD = DS.map((d, i) => '<rect x="' + (30 + i * 150) + '" y="20" width="140" height="44" rx="6" style="fill:' + DOM[d][0] + '"/>' + T(100 + i * 150, 49, d, { z: 18, b: 800, c: DOM[d][1] })).join('')
    + AR(245, 70, 245, 120, 'var(--mute)', 2.5) + bx(110, 124, 270, 60, 'one RL stage', 'mixes batches of three domains') + AR(245, 186, 245, 226, 'var(--mute)', 2.5) + bx(150, 230, 190, 50, 'model', '', 1);
  const seqD = DS.map((d, i) => '<rect x="' + (30 + i * 160) + '" y="124" width="130" height="60" rx="8" style="fill:' + DOM[d][0] + '"/>' + T(95 + i * 160, 160, d + ' RL', { z: 18, b: 800, c: DOM[d][1] })
      + (i < 2 ? AR(162 + i * 160, 154, 188 + i * 160, 154, 'var(--mute)', 2.5) : '')).join('') + AR(415, 186, 380, 226, 'var(--mute)', 2.5) + bx(285, 230, 190, 50, 'model', '', 1);
  const mrgD = DS.map((d, i) => '<rect x="' + (30 + i * 150) + '" y="20" width="140" height="44" rx="6" style="fill:' + DOM[d][0] + '"/>' + T(100 + i * 150, 49, d + ' RL', { z: 18, b: 800, c: DOM[d][1] })
      + AR(100 + i * 150, 66, 245, 122, 'var(--mute)', 2)).join('') + bx(95, 124, 300, 60, 'merge or distill', 'three specialists into one model', 0, BLUE) + AR(245, 186, 245, 226, 'var(--mute)', 2.5) + bx(150, 230, 190, 50, 'model', '', 1);
  const c3 = (x, d, head, g, risk, cls) => cardS({ x, y: 352, w: 540, h: 588, d, head, cls }, sv(25, 74, 490, 290, g) + sep(388) + inner(30, 406, 480, 19, risk, 'b5'));
  slides.push({ part: 'p1', sub: 'Why it is hard ③ integration', short: 'Why: integration',
    title: 'Domain skills enter one model in three ways:\n**mix, sequence or merge**',
    cues: [cue('Later slides', 'Mixing: DeepSeek-V3.2 · Nemotron 3 Nano; sequencing: Nemotron-Cascade · Omni-Thinker; merging: the To Mix or To Merge · Cascade 2 · V4 slides')],
    foot: foot('The three diagrams are conceptual.'),
    body: c3(120, .2, 'Mix at once', mixD, '<b>Cost</b>: domain gradients can conflict, and domain ratios must be set in advance')
      + c3(690, .3, 'Train in sequence', seqD, '<b>Cost</b>: later stages can erase earlier abilities, so the order must be chosen')
      + c3(1260, .4, 'Build specialists, then merge', mrgD, '<b>Cost</b>: each specialist costs training, and you must choose merging or distillation', 'gl') });
}
/* 계보도 */
{
  const W = 240, H = 58, C = [0, 280, 560, 840, 1120, 1400], RY = [24, 170, 330, 480], CY = 590;
  const ST = { sf: [INK, 'var(--soft)'], so: [NEW, 'var(--gs)'], tr: [SUB, 'var(--soft)'], it: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const nd = (c, r, name, sub, k) => { const x = C[c], y = RY[r];
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 25, name, { z: 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = [[0, 0, 'Tulu 3', '2024-11 · SFT per-skill sources', 'sf'],
    [1, 1, 'DeepSeek-R1', '2025-01 · 4 stages', 'so'], [2, 1, 'Qwen3', '2025-05 · mode mixing', 'so'], [4, 1, 'Nemotron-Cascade', '2025-12 · sequential RL', 'so'],
    [2, 2, 'AceReason-Nemotron', '2025-05 · math → code', 'tr'], [3, 2, 'GURU', '2025-06 · 6-domain cross', 'tr'], [4, 2, 'Omni-Thinker', '2025-07 · BWT order', 'tr'],
    [3, 3, 'DeepSeek-V3.2', '2025-12 · mixed · deck 06', 'it'], [4, 3, 'To Mix or To Merge', '2026-02 · 3 methods compared', 'it'], [5, 3, 'Nemotron-Cascade 2', '2026-03 · cascade + MOPD', 'it']].map((a) => nd.apply(null, a)).join('');
  s += T(0, CY - 14, '2026 candidates (open-problems slides)', { a: 'start', z: 16, b: 700, c: 'mute' })
    + [['MOPD', 'distillation'], ['TAC', 'transfer bandit'], ['Fusion Paradigms', '3 methods compared'], ['Apriel-Reasoner', 'ratio kept'], ['ReaDMi', 'proxy regression'], ['OSOL', 'cross-step interf.'], ['Maco-RL', 'agent mixing']]
    .map((c, i) => B(i * 241, CY, 230, 50, ST.c[0], ST.c[1], 10, 1) + T(115 + i * 241, CY + 22, c[0], { z: 18, b: 800, c: 'mute' }) + T(115 + i * 241, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const lab = (x, y, lines, a, c) => lines.map((t, i) => T(x, y + i * 19, t, { a: a || 'start', z: 16, b: 600, c: c || 'ink' })).join('');
  const src = (x, y, lines, a) => lab(x, y, lines, a, 'mute');
  const e = src(260, 50, ['no follow-up among key papers ⇢ Olmo 3 (adoption slide)']) + src(1640, 50, ['not selected: OpenThoughts source-count sweep (deck 01)'], 'end')
    + src(0, 188, ['source: own R1-Zero', 'readability · mixed', 'languages · bias'])
    /* 1 R1 ⇢ Qwen3 */
    + AR(520, 199, 558, 199, NEW, 2.5, 1) + lab(540, 124, ['source: Qwen’s split models ·', 'switching Qwen2.5 ↔ QwQ'], 'middle')
    /* 3 Qwen3 → Nemotron-Cascade */
    + AR(800, 199, 1118, 199, NEW, 2.5) + lab(960, 124, ['unified model loses thinking ·', "Qwen3-32B AIME'24 83.8 → 81.4"], 'middle')
    /* 2 R1 ⇢ AceReason */
    + PL([[360, 228], [360, 359], [558, 359]], SUB, 1) + lab(372, 386, ['R1: recipe omitted ·', 'distill small models'])
    /* 4 AceReason → Nemotron-Cascade */
    + PL([[700, 330], [700, 290], [1180, 290], [1180, 230]], NEW) + lab(830, 252, ['only two stages, math → code · domains', 'differ in length and verify time'])
    /* 8 AceReason ⇢ GURU */
    + AR(800, 359, 838, 359, SUB, 2.5, 1) + lab(960, 410, ['← math · code only (no citation)'], 'middle')
    /* 6 R1 · Qwen3 ⇢ To Mix or To Merge */
    + PL([[800, 218], [820, 218], [820, 452], [1170, 452], [1170, 478]], BLUE, 1) + lab(834, 440, ['R1 · Qwen3: typical mixed RL · no comparison'])
    /* 9 Omni-Thinker ⇢ To Mix or To Merge */
    + AR(1300, 388, 1300, 478, BLUE, 2.5, 1) + lab(1312, 418, ['same joint vs merge question ·', 'no citation'])
    /* 5 Nemotron-Cascade → Cascade 2 */
    + PL([[1360, 199], [1560, 199], [1560, 478]], BLUE) + lab(1548, 248, ['IF-RL cuts ArenaHard', 'without recovery ·', '8B 89.9 → 86.3'], 'end')
    /* 7 R1 ⇢ DeepSeek-V3.2 */
    + PL([[300, 228], [300, 509], [838, 509]], BLUE, 1) + lab(320, 494, ['forgetting in multi-stage training (paper numbers · R1 not named)']);
  const LG = [['sf', 'SFT per-skill mix'], ['so', 'stage order'], ['tr', 'RL mix · transfer'], ['it', 'integration']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 230, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(x + 38, y + 18, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + L(0, 80, 40, 80, 'stroke:var(--mute);stroke-width:2.5;stroke-dasharray:8 6') + T(50, 86, 'dashed: partial link · same org · parallel, no citation', { a: 'start', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Mixing recipes grew four branches\nand **met in the integration one**', short: 'Lineage map',
    cues: [cue('How to read', 'Labels are the remaining limits of the earlier recipe; "source" means the problem came from somewhere other than the earlier recipe. Dashed lines mean a citation that takes up only part of the limit, a follow-up from the same org, or parallel work with no mutual citation'),
      cue('Missing arrows', 'The three transfer papers and the three integration papers do not cite each other within their branches, so they have no arrows')],
    foot: foot('Label sources: Qwen3 §1, Nemotron-Cascade §1 · Table 5, AceReason §1, GURU §1, To Mix or To Merge §1 · §2.1, Nemotron-Cascade 2 §4.2.2 · §4.4, DeepSeek-V3.2 §3.'),
    body: svg(1330, 192, 470, 100, G(.1, lg)) + svg(120, 312, 1680, 642, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 70)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:226px;border-radius:12px;background:var(--soft)"></div>' + inner(50, 242, w - 100, 19, ex, 'b5')
    + inner(30, 474, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Focus axes ① structure side', short: 'Axes: structure',
    title: 'The three structure-side axes are integration,\nstage order and **mode mixing**',
    cues: [cue('Reading the axis band', 'The six-cell band at the top right of recipe slides shows the six axes of this slide and the next; only the axes that recipe focused on are green')],
    body: axCard(120, 540, 0, 'How skills from many domains go into one model', '<b>mix at once</b>: DeepSeek-V3.2<br><b>in sequence</b>: Nemotron-Cascade<br><b>merge specialists</b>: To Mix or To Merge · Cascade 2', 'Where they compete: performance vs cost, reusing existing experts', .2)
      + axCard(690, 540, 1, 'Order of SFT → preference → RL, and of domains within RL', 'reasoning first, general later (R1 · Qwen3)<br>→ math first, code later (AceReason)<br>→ general to specialized (Nemotron-Cascade)', 'Where they compete: an order where later stages erase less', .32)
      + axCard(1260, 540, 5, 'Mixing differently formatted data in one stage', 'mixed thinking · non-thinking SFT (Qwen3)<br>→ rule rewards + LLM-judge preference in one RL (Omni-Thinker)', 'Where they compete: both modes without interference', .44) });
  slides.push({ part: 'p1', sub: 'Focus axes ② data side', short: 'Axes: data',
    title: 'The three data-side axes are mix ratio, transfer\nand **source quality vs diversity**',
    cues: [],
    body: axCard(120, 540, 2, 'How sample ratios per domain · source are set', 'drop-one-source ablations (Tulu 3)<br>→ uniform mixing (GURU · To Mix or To Merge)<br>→ proxy regression · in-training bandit (ReaDMi · TAC)', 'Where they compete: cheaper procedures that generalize', .2)
      + axCard(690, 540, 3, 'How training one domain affects others', 'cross-evaluation matrix (GURU)<br>→ backward-transfer matrix (Omni-Thinker)<br>→ gradient cosine (TAC) · task vectors (Fusion)', 'Where they compete: metrics that predict real interference', .32)
      + axCard(1260, 540, 4, 'How many sources to mix within one domain', 'drop sources one by one (Tulu 3)<br>→ sweep the number of top sources (OpenThoughts, in deck 01)', 'Where they compete: diversity vs focusing on top sources', .44) });
}

/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 이 deck은 데이터셋이 아니라 혼합 recipe를 다루므로, 도메인 데이터 묶음 하나가 한 모델이 되는 경로를 칸으로 그린다.
 * 모든 recipe가 SFT와 RL을 함께 거치므로 갈림은 SFT · RL이 아니라 RL의 통합 방식(섞기 · 차례로 · 따로 학습 후 합치기)이다. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  src: [0, 236, 128, 44, 'domain data', [2, 4], 0, 'Source'], mode: [0, 380, 128, 44, 'mode · reward', [3, 4], 0, 'Mode'],
  ratio: [190, 308, 128, 44, 'mix ratio', [2, 4], 0, 'Ratio'], sft: [380, 308, 128, 44, 'SFT mix', [2, 3]], order: [570, 308, 128, 44, 'stage order', [2, 3, 4, 5], 0, 'Order'],
  mix: [794, 178, 128, 44, 'mixed RL', [3, 5], 0, 'Merge'], seq: [794, 308, 128, 44, 'chained RL', [4, 5]], dom: [794, 438, 128, 44, 'domain RL', [5]],
  merge: [944, 438, 128, 44, 'merge/distill', [5], 1, 'Merge'], model: [1094, 308, 128, 44, 'one model'], meas: [600, 128, 128, 44, 'cross-eval', [2, 4, 5], 0, 'Transf.'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~5: [recipe, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 SFT mix', 'per-skill sources · ratio · 3 stages'], [3, 'PART 3 Stages', 'reasoning first · two-mode SFT'], [4, 'PART 4 Transfer', 'domain range · order · cross-eval'], [5, 'PART 5 Integrate', 'chained RL · merge · distill']],
  2: [['Tulu 3', ['src', 'ratio', 'sft', 'order', 'meas'], 'set the mix by dropping sources per skill']],
  3: [['DeepSeek-R1', ['sft', 'order', 'mix'], 'reasoning + general SFT after reasoning RL'], ['Qwen3', ['mode', 'sft', 'order', 'mix'], 'two-mode SFT, then RL on 20+ tasks']],
  4: [['AceReason', ['order', 'seq', 'meas'], 'math RL, then code RL'], ['GURU', ['src', 'ratio', 'meas'], 'uniform 6-domain mix, cross-eval'], ['Omni-Thinker', ['mode', 'order', 'seq', 'meas'], 'order by BWT, plus judge rewards']],
  5: [['Nemotron-Cascade', ['order', 'seq'], 'five stages, general to specialized'], ['To Mix or To Merge', ['mix', 'dom', 'merge', 'meas'], 'three methods from one SFT'], ['Nemotron-Cascade 2', ['order', 'mix', 'merge'], 'IF first, MOPD from mid teachers']] };
/* 고정 선: 두 원천이 비율 · SFT 혼합 · 단계 순서를 거쳐 섞은 RL · 차례로 RL · 도메인별 RL(→ merge · 증류)로 갈려 한 모델이 되고, 전이 측정이 비율과 순서로 돌아가는 고리 */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'Domain data into one model', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [258, 402].map((y) => ln(128, y, 150, y)).join('') + ln(150, 258, 150, 402) + ar(150, 330, 189, 330)
    + [[318, 379], [508, 569]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(698, 330, 770, 330) + ln(770, 200, 770, 460) + [200, 330, 460].map((y) => ar(770, y, 793, y)).join('')
    + ar(922, 330, 1093, 330) + ln(922, 200, 1130, 200) + ar(1130, 200, 1130, 307) + ar(922, 460, 943, 460) + ln(1072, 460, 1130, 460) + ar(1130, 460, 1130, 353)
    + ln(1222, 330, 1240, 330) + ln(1240, 330, 1240, 150) + ar(1240, 150, 729, 150) + ln(600, 150, 290, 150) + ar(290, 150, 290, 307) + ar(680, 172, 680, 307)
    + T(752, 143, 'measure transfer · interference, then fix ratio and order', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s recipes, number = PART that changed it. Gray text under a cell is its axis-band name. Dashed cell = only some recipes. Conceptual: not every recipe passes every cell.',
    'Green border = cell changed by this PART’s recipes, number = recipe on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name. Dashed cell = only some recipes. Conceptual: not every recipe passes every cell.'] };
mapSlide(PMAPCFG, 'p1', 0, 'Mixture recipes changed different cells,\nfrom **data sources to integration**', 'Pipeline map');
/* ---------- PART 2 SFT 혼합 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'The SFT-mix branch set per-skill sources and ratios\nby **adding and dropping them against evals**', 'SFT mix map');
/* recipe마다 첫 장(혼합 도식 장) 위쪽에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다.
 * 혼합 도식 장은 변화 장의 샘플 자리에 앞 recipe의 도식(왼쪽)과 이 recipe의 도식(오른쪽)을 둔다 */
const dg = (w, h, s) => sv(22, 56, w, h, s);
chg({ part: 'p2', sub: 'Tulu 3: mixing diagram', short: 'Tulu 3 diagram', ax: [1, 2], bh: 200,
  title: 'Tulu 3 replaced one SFT mix with\n**per-skill sources and three stages**',
  why: 'Open recipes (Tulu 2, Zephyr-β) relied on simple, cheap pipelines and lagged on MATH, IFEval and GSM8K. An 8B trained on the Tulu 2 SFT mix averages 48.3, with MATH 14.0 and IFEval 42.3. None of the top 50 ChatBotArena models released post-training data (source: external; first of the key recipes)',
  key: 'Fix an eval per core skill first, set each eval’s ceiling with a per-skill mix, then add and drop sources in the combined mix to raise all skills evenly in one SFT mix. DPO and RL with verifiable rewards (RLVR) are stacked on top in turn',
  head: 'How does data for many skills go into one model?',
  left: ['Before: Tulu 2', dg(642, 150, stg(0, 10, [['SFT', 'one Tulu 2 mix', '', ['General']], ['DPO', '', '', ['General']]], 240, 100, 60))
    + ln(22, 206, 640, 19, 'one mix, no per-skill criteria · 8B MATH 14.0', 'b8 am')],
  op: 'per-skill ceilings → combine, add · drop sources',
  right: ['Tulu 3: three stages and the RLVR split', dg(662, 150, stg(0, 0, [['SFT', 'per-skill sources', 'math · code · IF · etc.', ['Math', 'Code', 'IF', 'General']], ['DPO', 'on-policy pairs', '', ['General']], ['RLVR', 'verifiable reward', '', ['Math', 'IF'], 1]], 200, 100, 31)
      + rbar(0, 114, 662, 32, [['GSM8K', 7473, 'Math', 'GSM8K 7,473'], ['MATH', 7500, 'Math', 'MATH 7,500'], ['IF', 14973, 'IF', 'IF 14,973']]))
    + ln(22, 210, 660, 19, '29,946 RLVR prompts split half math, half IF', 'b8 g')],
  foot: foot(pp('tulu') + ' §1 · §2 · footnote 2 · §4.1.2 · Table 9 · §6.1 Table 22. Bar segment lengths are proportional to prompt counts.') });
{
  const one = (x, d, head, lab, a, b, base, k, note, hi) => cardS({ x, y: 352, w: 405, h: 430, d, head, cls: hi ? 'gl' : '' },
    sv(30, 84, 345, 250, T(345, 18, lab, { a: 'end', z: 18, b: 700, c: 'mute' }) + vbars([['full mix', a, 'var(--soft2)', '' + a], ['source dropped', b, SUB, '' + b, 'amber']], base, k, 30, 150, 110, 220))
    + inner(30, 362, 345, 18, note, 'b5 m'));
  slides.push({ part: 'p2', sub: 'Tulu 3: dropping sources', short: 'Tulu 3 drop source', ax: [1, 2],
    title: 'Dropping a source hurts only that skill;\n**safety is independent**',
    cues: [],
    foot: foot(pp('tulu') + ' §4.2 Table 10 (Llama 3.1 8B SFT, one source dropped from the final mix at a time). Bars start at a different value in each card.'),
    body: one(120, .2, 'Math data dropped', 'GSM8K', 76.2, 64.1, 50, 6.5, 'MATH also 31.5 → 23.5')
      + one(545, .28, 'Persona data dropped', 'IFEval', 72.8, 53.6, 40, 4.6, 'Persona IF prompts lift IFEval')
      + one(970, .36, 'Safety data dropped', 'Safety avg', 93.1, 74.7, 60, 4.8, 'other skills barely move: "Safety is Orthogonal"', 1)
      + one(1395, .44, 'WildChat dropped', 'AlpacaEval 2', 12.4, 7.5, 0, 14, 'diverse real chats support chat evals')
      + cardS({ x: 120, y: 802, w: 1680, h: 138, d: .55, cls: 'gl' },
        inner(40, 26, 1600, 19, '<b class="g">So,</b> set each skill’s data by adding and dropping it against that skill’s eval, and set safety data separately since it doesn’t hurt other skills', 'b5')
        + inner(40, 76, 1600, 18, '<b>Caveat</b>: in the table GSM8K is actually higher (76.8) without Persona, contradicting the text’s "GSM8K ... drop after removing our Persona datasets"', 'b5 m')) });
}
{
  const bars = vbars([['Tulu 2 SFT mix', 48.3, 'var(--soft2)', '48.3'], ['Tulu 3 SFT mix', 60.1, NEW, '60.1', 'g']], 40, 9, 120, 300, 170, 170);
  slides.push({ part: 'p2', sub: 'Tulu 3: build', short: 'Tulu 3 build', ax: [1, 2],
    title: 'Per-skill evals picked the sources;\n**8B SFT avg 48.3 → 60.1**',
    cues: [],
    foot: foot(pp('tulu') + ' §4.1.2 Figure 3 · §4.2 Table 9 · Table 10 · §6.4 · §7.4.1 Table 32 · §8.3. Table 9 models are Llama 3.0 or 3.1 8B. Bars start at 40.'),
    body: flowCard([['An eval per core skill first', 'split dev and unseen evals'], ['Per-skill mix sets the ceiling', 'chosen on that skill’s score only', 1], ['Add · drop sources in the full mix', 'interim mixes 1–5 · decontamination', 1], ['SFT → DPO → RLVR', '29,946 RLVR prompts']])
      + proof(800, '④ Controlled comparison: one source dropped', inner(40, 80, 920, 19, 'Llama 3.1 8B: no math GSM8K 76.2 → 64.1, no Persona IFEval 72.8 → 53.6, no Safety 93.1 → 74.7. <b class="g">Only that skill drops</b>', 'b5')
        + sv(40, 170, 920, 220, T(0, 0, '8B SFT avg (Table 9)', { a: 'start', z: 18, b: 700, c: 'mute' }) + bars))
      + tail5(768, 172, 'The paper’s §7.4.1 says data selection overfit the dev evals. Persona IF data lifted IFEval to 72.8, but unseen IFEval-OOD is 18.0 without it (17.6 with it). RLVR covers only math and IF, and over-optimization occurs. The mix was set by hand over interim mixes 1–5, and is English-centric with 2.4 turns on average',
        'set the mix with per-skill ablations, but check overfitting separately on unseen evals outside the dev set') });
}

/* ---------- PART 3 단계 순서 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The stage-order branch reordered SFT and RL\nto **reasoning first, general later**', 'Stage order map');
chg({ part: 'p3', sub: 'DeepSeek-R1: mixing diagram', short: 'R1 diagram', ax: [1], bh: 200,
  title: 'DeepSeek-R1 split its reasoning RL\n**into four stages, reasoning first**',
  why: 'R1-Zero, rule-reward RL on the base with no SFT, reasons well but reads poorly and mixes English and Chinese within a CoT. v2 adds that R1-Zero’s RL focused only on reasoning, leaving broad areas like writing and open-domain QA weak (IF-Eval 46.6, AlpacaEval 2.0 24.7). Source: own experiment R1-Zero',
  key: 'Grow reasoning first with a small cold start and reasoning RL, then redo SFT from the base on reasoning data rejection-sampled from that checkpoint mixed with general data, and finish with all-scenario RL using rule rewards plus a reward model: one model gets both reasoning and general skills',
  head: 'At which stage do reasoning and general skills go in?',
  left: ['Before: R1-Zero', dg(642, 150, stg(0, 10, [['base', 'DeepSeek-V3-Base', '', ['General']], ['rule-reward RL', 'reasoning tasks only', '', ['Math', 'Code']]], 240, 100, 60))
    + ln(22, 206, 640, 19, 'readability · language mixing · IF-Eval 46.6', 'b8 am')],
  op: 'after reasoning RL, restart SFT on reasoning + general',
  right: ['DeepSeek-R1: four stages', dg(662, 150, stg(0, 0, [['cold start', 'small long CoT', '', ['Math', 'Code']], ['reasoning RL', 'math · code', 'STEM · logic', ['Math', 'Code', 'Science']], ['SFT restart', 'reasoning +', 'general data', ['Math', 'Code', 'General'], 1], ['all-scen. RL', 'rules + RM', '', ['Math', 'Code', 'General']]], 140, 110, 34, 17))
    + ln(22, 210, 660, 19, 'general data enters in stage-3 SFT and late in stage-4 RL', 'b8 g')],
  foot: foot(pp('r1') + ' v1 §1 · §2.3 · v2 §1 · Figure 2 · Table 3.') });
{
  const sft = rbar(0, 40, 600, 44, [['Math', 395285, 'Math', 'Math'], ['Code', 211129, 'Code', 'Code'], ['STEM', 10124, 'STEM', ''], ['Logic', 10395, 'Logic', ''], ['General', 177812, 'General', 'General']]);
  const rl = rbar(0, 150, 600, 44, [['Math', 26, 'Math', '26K'], ['Code', 17, 'Code', '17K'], ['STEM', 22, 'STEM', '22K'], ['Logic', 15, 'Logic', '15K'], ['General', 66, 'General', 'General 66K']]);
  const tb = mtab([['Stage (v2 Table 3)', 'R1-Zero', 'Dev1', 'Dev2', 'Dev3', 'R1'], ['AIME 2024', '77.9', '59.0', '74.0', '78.1', '79.8'], ['IF-Eval', '46.6', '71.7', '72.0', '78.1', '83.3'], ['AlpacaEval 2.0', '24.7', '50.1', '55.8', '62.1', '87.6']],
    [0, 260, 400, 520, 640, 760], 880, (i, j) => j === 5);
  slides.push({ part: 'p3', sub: 'DeepSeek-R1: build', short: 'R1 build', ax: [1],
    title: 'Reasoning-heavy, so general data went late:\n**AlpacaEval 24.7 → 87.6**',
    cues: [],
    foot: foot(pp('r1') + ' v2 §3.2.2 · §4 Table 3 · B.3.1 Table 4 · B.3.3 Table 5 · §6 · v1 §5. Bar segment lengths are proportional to counts. The two narrow SFT segments are STEM 10,124 · Logic 10,395.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'Mix ratios (released in v2)' },
        sv(30, 76, 600, 300, T(0, 24, 'SFT 804,745: Math 395,285 · Code 211,129 · General 177,812', { a: 'start', z: 17, b: 700, c: 'mute' }) + sft
          + T(0, 134, 'RL prompts: four reasoning + General', { a: 'start', z: 17, b: 700, c: 'mute' }) + rl + dlg(0, 230, ['Math', 'Code', 'STEM', 'Logic', 'General'], 112)))
      + proof(800, '④ No controlled comparison: only per-stage checkpoints', sv(40, 70, 920, 220, tb)
        + inner(40, 290, 920, 18, 'Dev1, after only the cold start, gains IF-Eval but AIME falls 77.9 → 59.0, recovering with reasoning RL (Dev2). Of the 1,700 steps of the second RL, general data and preference rewards enter only the last 400', 'b5 m'))
      + tail5(768, 172, 'v1 §5 says it is weaker than DeepSeek-V3 at function calling, multi-turn, role-play and JSON output, and long eval times prevented large-scale RL on SWE. v2 adds weak structured output and tool use and reward hacking of model rewards, and notes most SFT data is single-turn, which may limit multi-turn ability',
        'redo SFT with general data mixed in after reasoning RL, and add hack-prone preference rewards only briefly at the end') });
}
chg({ part: 'p3', sub: 'Qwen3: mixing diagram', short: 'Qwen3 diagram', ax: [1, 5], bh: 200,
  title: 'Qwen3 merged general and reasoning\nmodels into **one two-mode model**',
  why: 'The paper names no limit of a prior recipe (source: Qwen’s own split models). Users had to switch between the general model Qwen2.5 and the reasoning model QwQ, and deploying two models was costly and complex. DeepSeek-R1 is cited only as an example of a reasoning model',
  key: 'On a thinking model that has finished reasoning RL, mixing thinking data it rejection-samples itself with non-thinking data in one SFT set, separated by /think and /no_think, puts both modes in one model without losing much reasoning. Then 20+ tasks are trained together with three kinds of rewards',
  head: 'How do thinking and non-thinking go into one model?',
  left: ['Before: two models', dg(642, 150, bx(0, 10, 290, 90, 'Qwen2.5', 'general model (non-thinking)') + bx(350, 10, 290, 90, 'QwQ', 'reasoning model (thinking)') + T(320, 62, '↔', { z: 26, b: 800, c: 'mute' }))
    + ln(22, 206, 640, 19, 'switch models per task · two deployments', 'b8 am')],
  op: 'SFT mixing non-thinking data on a thinking model',
  right: ['Qwen3: four stages, one model', dg(662, 150, stg(0, 0, [['cold start', 'long CoT', '', ['Math', 'Code']], ['Reasoning RL', '3,995 pairs', '', ['Math', 'Code']], ['Mode Fusion', 'thinking +', 'non-thinking', ['Math', 'Code', 'General'], 1], ['General RL', '20+ tasks', '3 rewards', ['Math', 'Code', 'General', 'IF']]], 140, 110, 34, 17))
    + ln(22, 210, 660, 19, 'one model switches modes via /think · /no_think flags', 'b8 g')],
  foot: foot(pp('qwen3') + ' §1 · §4.2 · §4.3 · Chat Template Design · §4.4.') });
{
  const tb = mtab([['Qwen3-32B thinking mode', 'Stage 2 RL', 'Stage 3 Fusion', 'Stage 4 General'], ['ThinkFollow (mode switch)', '—', '88.7', '98.9'], ['IFEval strict', '73.0', '78.4', '85.0'], ['ToolUse', '63.3', '70.4', '85.5'],
    ["AIME'24", '83.8', '81.9', '81.4'], ['LiveCodeBench v5', '68.4', '67.2', '65.7']], [0, 380, 560, 750], 900, (i, j) => j === 3 && i < 4);
  slides.push({ part: 'p3', sub: 'Qwen3: build', short: 'Qwen3 build', ax: [1, 5],
    title: 'One model now switches modes,\nbut **hard-task thinking scores fell**',
    cues: [cue('Small models', 'Table 21, where on-policy distillation beats RL from the same checkpoint, is about training small models and outside this deck’s scope')],
    foot: foot(pp('qwen3') + ' §4.2 · §4.3 · §4.4 · §4.7 Table 22. ThinkFollow is an in-house benchmark.'),
    body: flowCard([['Long-CoT cold start', ''], ['Reasoning RL', '3,995 query-verifier pairs'], ['Thinking Mode Fusion', 'thinking · non-thinking SFT · ratio undisclosed', 1], ['General RL', '20+ tasks · 3 rewards · ratio undisclosed', 1]])
      + proof(800, '④ No controlled comparison: 32B per-stage checkpoints', sv(40, 66, 920, 300, tb))
      + tail5(768, 172, 'The paper’s §4.7 says thinking scores on hard tasks drop after Fusion and General RL, attributes it to training on broad general tasks, and accepts the trade-off. ThinkFollow 88.7 after Stage 3 means mode-switching errors remain. The thinking vs non-thinking SFT ratio and the General RL task ratios are not disclosed',
        'merging modes into one model gives up some hard-task score, so measure that loss at per-stage checkpoints and decide whether to accept it') });
}

/* ---------- PART 4 전이 측정 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The transfer branch measured cross-domain transfer\nto set **domain range and RL order**', 'Transfer map');
chg({ part: 'p4', sub: 'AceReason-Nemotron: mixing diagram', short: 'AceReason diagram', ax: [1, 3], bh: 200,
  title: 'AceReason gave small distilled models\n**math RL, then code RL**',
  why: 'The DeepSeek-R1 report omitted data curation and the RL recipe, and R1 and Llama-Nemotron advised distillation over RL for small and mid-size models. The paper does not frame the math/code order as a prior limit; math goes first for training efficiency, since code verification takes far longer',
  key: 'Running math-only RL first on a distilled SFT model, then code-only RL, lets math RL raise code scores too, while the later code RL barely lowers math. The paper contrasts this with domain SFT, which makes models forget other domains',
  head: 'In what order do math and code RL go?',
  left: ['Prior advice: distill-only for small models', dg(642, 150, stg(0, 10, [['DeepSeek-R1', '671B · RL', '', ['Math', 'Code', 'General']], ['R1-Distill-Qwen', '7B · 14B', 'SFT on R1 outputs', ['Math', 'Code', 'General']]], 240, 100, 60))
    + ln(22, 206, 640, 19, 'R1 · Llama-Nemotron: distill small models, not RL', 'b8 am')],
  op: 'math RL → code RL on the distilled model', metric: 'LCB v5, 7B', B: [37.6, '37.6 (R1-Distill)'], A: [51.8, '51.8 (seq. RL)'], keep: 'same R1-Distill-Qwen-7B start · LCB v5 eval, only RL stages added', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['AceReason: sequential RL per domain', dg(662, 150, stg(0, 0, [['R1-Distill', 'SFT start', '', ['Math', 'Code', 'General']], ['math RL', '~49,000 problems', '8K → 24K', ['Math'], 1], ['code RL', '8,520 problems', '24K → 32K', ['Code']]], 200, 110, 31))
    + ln(22, 210, 660, 19, 'fast-to-verify math first · longer responses each stage', 'b8 g')],
  foot: foot(pp('ace') + ' Abstract · §1 · §3.2.1 · §3.3.1. Bars: §4.3.4 Table 4, 7B LiveCodeBench v5 (44.4 after math RL alone). Bars start at 0.') });
{
  const tb = mtab([['7B (Table 4)', 'AIME24', 'AIME25', 'LCB v5', 'LCB v6'], ['R1-Distill-Qwen-7B', '55.5', '39.0', '37.6', '34.1'], ['+ math RL', '65.9', '52.5', '44.4', '37.6'], ['+ code RL', '66.9', '51.7', '51.8', '44.1']],
    [0, 340, 480, 620, 760], 880, (i, j) => (i === 2 && j >= 3) || (i === 3 && j <= 2 && j > 0));
  slides.push({ part: 'p4', sub: 'AceReason-Nemotron: build', short: 'AceReason build', ax: [1, 3],
    title: 'Fast-to-verify math RL went first;\nafter code RL **math stayed within ±1**',
    cues: [],
    foot: foot(pp('ace') + ' §1 · §3.2.1 · §3.3.1 · §4.2 · §4.3.4 Table 4 · Figure 2. 14B shows the same trend (LCB v5 53.1 → 58.6 → 61.1). ±1 is the computed change before vs after code RL: AIME24 65.9 → 66.9 (+1.0), AIME25 52.5 → 51.7 (−0.8).'),
    body: flowCard([['R1-Distill-Qwen 7B · 14B', 'SFT (distilled) start'], ['Math-only RL', '~49,000 problems · 8K → 16K → 24K', 1], ['Code-only RL', '8,520 problems · 24K → 32K', 1], ['Why this order', 'code checks are far slower than math']])
      + proof(800, '④ Controlled comparison: stages added from one R1-Distill start', sv(40, 66, 920, 220, tb)
        + inner(40, 270, 920, 18, 'Math RL alone raises LCB v5 by +6.8, and code RL starting from the math-RL checkpoint is higher at both start and final LCB (Figure 2, only in a figure). Mixed joint RL and code-first order were not compared', 'b5 m'))
      + tail5(768, 172, 'The paper has no limitations section. Only two domains, math and code; no joint RL on the same data or reversed order; and the start is R1-Distill, which already received distilled code reasoning. For 7B math the paper says the distilled OpenMath-7B is better',
        'putting RL on the fast-to-verify domain first gives the slow domain’s RL a better start, so order domains by verifier cost', NOLIM) });
}
{
  const b = vbars([['7B start', 37.6, 'var(--soft2)', '37.6'], ['7B math RL', 44.4, NEW, '44.4', 'g'], ['14B start', 53.1, 'var(--soft2)', '53.1'], ['14B math RL', 58.9, NEW, '58.9', 'g'], ['14B math SFT', 19.3, SUB, '19.3', 'amber']], 0, 4.4, 20, 160, 120, 300);
  slides.push({ part: 'p4', sub: 'AceReason-Nemotron: belief and counterexample', short: 'AceReason belief',
    title: 'Belief: training only math leaves code as is →\nPaper: **math RL alone lifts 7B LCB v5 by 6.8**',
    cues: [],
    foot: foot(pp('ace') + ' §1 Table 1 · Table 4 · Nemotron-Cascade §4.5.3 · GURU §3.1. 14B per Table 1 (Table 4: 58.6). Math-SFT bar: OpenMath-Nemotron-14B, a different start, not controlled.'),
    body: cardS({ x: 120, y: 352, w: 960, h: 588, d: .2, cls: 'gl', head: '④ LiveCodeBench v5: math-only RL from one R1-Distill start' },
        sv(40, 80, 880, 360, b)
        + inner(40, 470, 880, 19, 'The paper contrasts this with domain SFT making models forget other domains', 'b5'))
      + cardS({ x: 1100, y: 352, w: 700, h: 400, d: .35, head: 'Conditions and caveats' },
        inner(32, 80, 636, 18, '<b>Start model</b>: R1-Distill already received distilled code reasoning. Nemotron-Cascade reports a smaller code gain from math RL when the start model is strong', 'b5 m')
        + inner(32, 200, 636, 18, '<b>Hard tasks</b>: GURU reports small cross-domain gains on hard tasks like LiveCodeBench', 'b5 m')
        + inner(32, 290, 636, 18, '<b>Missing comparisons</b>: no mixed joint RL and no code-first order', 'b5 m'))
      + cardS({ x: 1100, y: 772, w: 700, h: 168, d: .5, cls: 'gl' },
        inner(32, 30, 636, 19, '<b class="g">So,</b> math RL before code RL raises code’s starting point, with larger effects when the start model is weak and tasks are easy', 'b5')) });
}
{
  const DC = ['Math', 'Code', 'Sci', 'Logic', 'Sim', 'Tab'];
  const cell = (r, c) => r === c ? 'var(--g)' : c < 3 ? 'var(--gs)' : 'var(--soft)';
  const mat = DC.map((d, c) => T(96 + c * 64 + 30, 12, d, { z: 14, b: 700, c: 'mute' })).join('')
    + DC.map((d, r) => T(84, 38 + r * 20, d + ' train', { a: 'end', z: 14, b: 700, c: 'mute' })
      + DC.map((e, c) => '<rect x="' + (96 + c * 64) + '" y="' + (24 + r * 20) + '" width="60" height="17" rx="3" style="fill:' + cell(r, c) + ';stroke:var(--soft2);stroke-width:1"/>').join('')).join('')
    + [['var(--g)', 'dark: own domain'], ['var(--gs)', 'light: cross gain'], ['var(--soft)', 'blank: little gain']].map((l, i) => '<rect x="500" y="' + (30 + i * 34) + '" width="18" height="14" rx="3" style="fill:' + l[0] + ';stroke:var(--soft2)"/>' + T(526, 43 + i * 34, l[1], { a: 'start', z: 14, b: 600, c: 'mute' })).join('');
  chg({ part: 'p4', sub: 'GURU: transfer matrix', short: 'GURU diagram', ax: [3], bh: 200,
    title: 'GURU widened math/code-only RL\nto **6-domain cross-evaluation**',
    why: 'Most RL reasoning work trained and evaluated only on math and code, so whether conclusions about RL teaching new skills hold elsewhere was unknown, and models were strong only where trained. Beyond math and code, reliable rewards and clean data were scarce (source: field-wide bias; AceReason not cited)',
    key: 'Giving six domains equal size (3K each) and RL settings, then cross-evaluating single-domain and uniform-mix (18K) runs, reveals transfer is asymmetric by pretraining exposure: Math, Code and Science rise even from other domains; Logic, Simulation and Tabular rise only with their own data',
    head: 'How much does RL on one domain lift the others?',
    left: ['Before: math · code-only RL corpora', dg(642, 150, rbar(0, 30, 642, 50, [['Math', 1, 'Math', 'Math'], ['Code', 1, 'Code', 'Code']], 18)
      + T(0, 120, 'transfer to other domains cannot be measured', { a: 'start', z: 17, b: 600, c: 'mute' }))
      + ln(22, 206, 640, 19, 'strong only on trained domains', 'b8 am')],
    op: '6 domains × 3K · same setup · cross-eval',
    right: ['GURU: train domain × eval domain', dg(662, 150, mat)
      + ln(22, 210, 660, 19, 'the uniform 18K mix matches or beats single-domain runs', 'b8 g')],
    foot: foot(pp('guru') + ' §1 · §3 · §3.1 Figure 3. The right side is a conceptual diagram of the §3.1 text; per-cell values exist only in the figure, min-max normalized per column. The left bar is conceptual.') });
}
{
  const g = dv0([['AMC', 6.3], ['AIME24', 5.9], ['HumanEval', -9.2], ['HiTab', -3.0]], 20, 110, 72, 100, 9, 230);
  const tb = mtab([['17-task avg', '7B', '32B'], ['Guru 92K', '43.29', '54.24'], ['best baseline', '35.42', '47.53']], [0, 200, 310], 400, (i, j) => i === 1 && j > 0);
  slides.push({ part: 'p4', sub: 'GURU: build', short: 'GURU build', ax: [3],
    title: 'Six domains under equal settings:\n**the uniform mix matched or beat each**',
    cues: [cue('Abstract numbers', 'The abstract’s "7.9%" and §4.2’s "9.0%" disagree. Computed from the table, the 7B gap is 7.87 points')],
    foot: foot(pp('guru') + ' §3 · §3.1 · §3.3 Table 2 · §4.2 Table 3 · §7. The best 7B baseline is ORZ. 7.87 = 43.29 − 35.42.'),
    body: flowCard([['Collect 6 domains', 'Math · Code · Science · Logic · Sim. · Tabular'], ['A verifier per domain', 'rule · execution · model-based', 1], ['Dedup · difficulty filter', 'repeated pass rates of two models'], ['Controlled runs: 3K per domain', 'uniform 18K · Qwen2.5-7B/32B base', 1]])
      + proof(800, '④ Controlled comparison: only the training domain changes', inner(40, 76, 920, 19, 'Same base and hyperparameters. The uniform 18K mix matches or beats domain-only training on most benchmarks (values only in a normalized figure). Same 7B, 200 steps, math hard-filtered:', 'b5')
        + sv(40, 150, 470, 236, g) + sv(530, 170, 410, 200, T(0, -6, 'RL on the same Qwen2.5 base', { a: 'start', z: 17, b: 700, c: 'mute' }) + tb))
      + tail5(768, 172, 'The paper’s §7 says it trained only 3 epochs at 7B and 2 at 32B, with RL from the base and no SFT. §3.1 says it remains to check that interference stays small with more domains, that finer domain balancing may be needed, and that hard tasks like AIME24 and LiveCodeBench get almost no cross gain. Only one, uniform mix is tested',
        'always include own data for domains with little pretraining exposure (Logic · Simulation · Tabular), and measure other domains’ drops when filtering for difficulty') });
}
chg({ part: 'p4', sub: 'Omni-Thinker: mixing diagram', short: 'Omni diagram', ax: [1, 3, 5], bh: 200,
  title: 'Omni-Thinker replaced mixing four tasks\nwith **an order set by forgetting**',
  why: 'The paper gives no numbers for a prior recipe’s limit (source: external). The motivation: RL is tailored to tasks with verifiable answers, hard to apply to open-ended tasks like general QA and creative writing, and binary correctness and subjective preference signals are hard to optimize together in one policy',
  key: 'Measure a backward-transfer (BWT) matrix once by training each task alone, then order tasks from least to most damaging to others (structured → open-ended): this forgets less than mixing or merging. That verifiable-reward tasks lower output entropy while writing raises it explains the order',
  head: 'How to train verifiable and open-ended tasks together?',
  left: ['Prior: joint (four tasks in one batch)', dg(642, 150, rbar(0, 20, 642, 50, [['Math', 12000, 'Math', 'math 12,000'], ['Code', 12000, 'Code', 'code 12K'], ['QA', 5500, 'General', 'QA 5,500'], ['Writing', 6650, 'agent', 'writing 6,650']], 16)
      + T(0, 110, 'verifiable and LLM-judge preference rewards in one batch', { a: 'start', z: 17, b: 600, c: 'mute' }))
    + ln(22, 206, 640, 19, 'unknown which task makes which forget', 'b8 am')],
  op: 'per-task BWT: least damaging first', metric: 'QA avg, Qwen2.5-7B', B: [48.8, '48.8 (joint)'], A: [52.2, '52.2 (BWT order)'], keep: 'same Qwen2.5-7B-Instruct · same four task sets, only integration swapped', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Omni-Thinker: BWT-ordered curriculum', dg(662, 150, stg(0, 0, [['Code', 'verifiable', '', ['Code']], ['Math', 'verifiable', '', ['Math']], ['QA', 'judge reward', '', ['General']], ['Writing', 'judge reward', '', ['agent'], 1]], 140, 100, 34))
    + ln(22, 210, 660, 19, 'entropy-lowering verifiable tasks first, writing last', 'b8 g')],
  foot: foot(pp('omni') + ' §1 · §3.2 · §5.1 · §5.3 Figure 2. Code data is code-r1-12k. Left bar segment lengths are proportional to counts. Bars: §5.1 Table 1 QA avg (MMLU-Pro). Bars start at 0.') });
{
  const tb = mtab([['Qwen2.5-7B-Instruct (Table 1)', 'curriculum', 'joint', 'TIES merge'], ['math avg (7)', '60.4', '54.8', '54.8'], ['QA avg (MMLU-Pro)', '52.2', '48.8', '49.8'], ['code avg (2)', '35.4', '32.1', '34.4'], ['writing (MT-Bench)', '84.2', '83.0', '67.5']],
    [0, 420, 590, 730], 900, (i, j) => j === 1);
  slides.push({ part: 'p4', sub: 'Omni-Thinker: build', short: 'Omni build', ax: [1, 3, 5],
    title: 'Open-ended tasks went last by BWT:\nQA **52.2, above joint’s 48.8**',
    cues: [cue('Version differences', 'The abstract’s relative gains are 6.2% vs joint and 12.4% vs merge in v3, and 5.2% and 9.1% in v2. §5.1 gives the curriculum math average as 59.6%, but the table says 60.4')],
    foot: foot(pp('omni') + ' v3 Abstract · §3.2 · §5.1 Table 1 · §5.2 Table 3 · Limitations.'),
    body: flowCard([['RL on each task alone', 'math · code · QA · writing'], ['Measure the BWT matrix', 'how much each makes others forget', 1], ['Sort by forgettability', 'least damaging task first', 1], ['GRPO in that order', 'verifiable + LLM-judge rewards']])
      + proof(800, '④ Controlled comparison: 7B-Instruct, same data, method only', sv(40, 66, 920, 260, tb)
        + inner(40, 322, 920, 18, 'Qwen2.5-7B-Instruct. Changing only the order (Table 3): best Code → Math → QA → Writing gives QA 52.2; near-reverse Writing → QA → Math → Code gives 22.6', 'b5 m'))
      + tail5(768, 172, 'The limitations section says broader tasks and domains need testing, the entropy discussion is qualitative, and BWT was used only for sequential curricula, not dynamic joint training on mixed batches. In the table the curriculum’s code average of 35.4 is below code-only RL’s 36.1, and AIME24 is 15.3, below the base’s 18.0',
        'put open-ended tasks (QA · writing) after verifiable ones, and set the order by forgetting measured in advance (BWT)') });
}

/* ---------- PART 5 순차 · 통합 ---------- */
mapSlide(PMAPCFG, 'p5', 5, 'The integration branch chained per-domain RL\nor **joined it by merge or distillation**', 'Integration map');
const C1 = [['RLHF', 'alignment', '', ['General']], ['IF-RL', '', '', ['IF']], ['Math RL', '', '', ['Math']], ['Code RL', '', '', ['Code']], ['SWE RL', '', '', ['Code']]];
chg({ part: 'p5', sub: 'Nemotron-Cascade: mixing diagram', short: 'Cascade diagram', ax: [0, 1], bh: 200,
  title: 'Nemotron-Cascade replaced mixed RL\nwith **RL one domain at a time**',
  why: 'Domains differ in length and reward cost (fast rules for math, slow execution for code and SWE, an RM for alignment), so mixing complicates infrastructure and slows training. R1 and Qwen3 ran joint RL on all reasoning domains; Qwen3 split again as the unified model trailed thinking models. It extends AceReason’s math → code to more domains',
  key: 'In RL the policy generates its own experience, so earlier-domain behaviors keep being sampled if rewarded, making RL more robust to forgetting than SFT. Training RLHF → IF → Math → Code → SWE, from general to specialized, tunes length and hyperparameters per stage while keeping earlier gains',
  head: 'How to run RL on domains with different lengths and verify costs?',
  left: ['Before: joint RL in R1 · Qwen3', dg(642, 150, stg(0, 10, [['joint RL', 'prompts of all reasoning domains', '', ['Math', 'Code', 'Science']]], 360, 100, 0)
      + T(390, 50, 'rule checks are fast,', { a: 'start', z: 16, b: 600, c: 'mute' }) + T(390, 72, 'execution is slow,', { a: 'start', z: 16, b: 600, c: 'mute' }) + T(390, 94, 'so batches wait', { a: 'start', z: 16, b: 600, c: 'mute' }))
    + ln(22, 206, 640, 19, 'domains differ in length and verify time', 'b8 am')],
  op: 'one domain at a time · general to specialized',
  right: ['Nemotron-Cascade: five sequential RL stages', dg(662, 150, stg(0, 0, C1, 112, 100, 25, 17))
    + ln(22, 210, 660, 19, 'length · curriculum · hyperparameters set per stage', 'b8 g')],
  foot: foot(pp('casc') + ' §1 · §4.1 · §4.1.1.') });
{
  const col = (i, lines) => lines.map((l, j) => T(i * 330 + 140, 170 + j * 32, l[0], { z: 19, b: l[1] ? 800 : 600, c: l[1] || 'mute' })).join('');
  slides.push({ part: 'p5', sub: 'Nemotron-Cascade: per stage', short: 'Cascade stages', ax: [0, 1],
    title: 'Stages interfered little, but\n**IF and alignment cut each other**',
    cues: [],
    foot: foot(pp('casc') + ' §4.3.3 Table 4 · §4.4.3 Table 5 · §4.5.3 · §4.6.3 · §4.7.3. Numbers are 8B-Thinking, change vs the previous stage.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 420, d: .2, cls: 'gl', head: 'How other domains’ scores changed with each added stage' },
        sv(40, 76, 1600, 330, stg(0, 0, C1, 280, 100, 50, 22)
          + col(0, [['ArenaHard +18.2', 'g'], ['IFEval −20.8', 'amber']]) + col(1, [['IFEval +37.8', 'g'], ['ArenaHard −3.6', 'amber'], ['(not recovered later)']])
          + col(2, [['other domains', ''], ['within eval variance']]) + col(3, [['other domains', ''], ['within eval variance']]) + col(4, [['other domains', ''], ['within eval variance']])))
      + cardS({ x: 120, y: 792, w: 1680, h: 148, d: .45 },
        inner(40, 26, 1600, 18, 'The paper attributes the IFEval drop after RLHF to semantic overlap between RLHF prompts and IFEval, and to RM preferences conflicting with strict constraints', 'b5 m')
        + inner(40, 82, 1600, 19, '<b class="g">So,</b> design order and recovery separately only for the two clashing domains (IF ↔ alignment), and stack the rest in sequence', 'b5')) });
}
{
  const sft = rbar(0, 50, 600, 46, [['general', 2.8, 'General', 'general'], ['math', 4.65, 'Math', 'math'], ['code', 2.81, 'Code', 'code'], ['science', 0.634, 'Science', ''], ['tool', 0.31, 'agent', '']]);
  const b = vbars([['DeepSeek-R1-0528 (teacher)', 74.8, 'var(--soft2)', '74.8'], ['Cascade-14B-Thinking', 77.5, NEW, '77.5', 'g']], 60, 6.5, 120, 330, 170, 180);
  slides.push({ part: 'p5', sub: 'Nemotron-Cascade: build', short: 'Cascade build', ax: [0, 1],
    title: 'With sequential RL per domain, the 14B\n**beat its SFT teacher on LCB v5**',
    cues: [],
    foot: foot(pp('casc') + ' §2 Table 1 · §3.2 · §4.3.3 · §4.4.3 · §4.5.3. Bar segments are proportional to the sum of two SFT stages (math 2.77M + 1.88M, etc., computed). Bars start at 60. 64K budget.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'Mix composition: SFT data (released)' },
        sv(30, 76, 600, 300, T(0, 24, 'general 2.8M · math 2.77M + 1.88M · code 1.42M + 1.39M', { a: 'start', z: 17, b: 700, c: 'mute' }) + sft
          + T(0, 140, 'science 289K + 345K · tool calling 310K dialogs · SWE upsampled 3×', { a: 'start', z: 17, b: 700, c: 'mute' }) + dlg(0, 180, ['General', 'Math', 'Code', 'Science'], 110) + T(450, 193, 'dark gray: tool', { a: 'start', z: 15, b: 600, c: 'mute' })))
      + proof(800, '④ No controlled comparison: only per-stage checkpoints', sv(40, 92, 920, 220, T(0, 0, 'headline: LiveCodeBench v5 (v6 also 74.6 vs 73.3)', { a: 'start', z: 18, b: 700, c: 'mute' }) + b)
        + inner(40, 332, 920, 18, 'No reordered or joint runs. The paper says Math RL and Code RL barely moved other domains, and SWE RL’s effect was within eval variance', 'b5 m'))
      + tail5(768, 172, 'The paper has no limitations section. IFEval −20.8 after RLHF and ArenaHard −3.6 after IF-RL remain, and the paper says only the ArenaHard drop is not recovered later. For tool calling, BFCL V3 is 64.4 (8B) and 67.5 (14B), below same-size Qwen3 (68.1, 70.4). With no reordered runs, whether this order is best is unknown',
        'sequential RL lets you tune length and hyperparameters per stage, but confirm order effects with per-stage checkpoints and separate comparisons', NOLIM) });
}
{
  const L1 = bx(0, 0, 220, 54, 'R1 · Qwen3', '') + AR(222, 27, 290, 27, 'var(--mute)', 2.5) + bx(292, 0, 340, 54, 'mixed RL', 'rewards of many domains at once')
    + bx(0, 82, 220, 54, 'GLM-4.5 · MiMo', '') + AR(222, 109, 290, 109, 'var(--mute)', 2.5) + bx(292, 82, 340, 54, 'per-domain RL → merge', 'train separately, then combine');
  const R1s = bx(0, 40, 116, 70, 'SFT', 'Qwen3-4B') + PL([[118, 60], [150, 60], [150, 22], [176, 22]], 'var(--mute)') + PL([[118, 90], [150, 90], [150, 104], [176, 104]], 'var(--mute)')
    + bx(178, 0, 230, 44, 'mixed RL · 1,000 step', '') + AR(410, 22, 446, 22, 'var(--mute)', 2.5) + bx(448, 0, 214, 44, 'RL-Multi', '', 1)
    + bx(178, 66, 230, 76, 'per-domain RL × 5', '400 steps each') + AR(410, 86, 446, 86, 'var(--mute)', 2.5) + AR(410, 124, 446, 124, 'var(--mute)', 2.5)
    + bx(448, 64, 214, 42, 'weight merge (Ties)', '', 0, BLUE) + bx(448, 108, 214, 42, 'MT-OPD (distill)', '', 0, BLUE);
  chg({ part: 'p5', sub: 'To Mix or To Merge: integration diagram', short: 'Mix/Merge diagram', ax: [0, 3], bh: 200,
    title: 'To Mix or To Merge compared both ways\n**from one start on the same data**',
    why: 'The paper gives no numbers for a prior limit (source: no comparison of the two paradigms). Recipes split into mixed RL on many domain rewards at once (R1, Qwen3) and per-domain RL then merge (GLM-4.5, MiMo-V2-Flash), with no study comparing them. It does not cite Omni-Thinker, which already compared joint vs merge',
    key: 'Comparing mixed RL with "per-domain RL, then merge" from the same SFT start on the same domain data shows small cross-domain interference in RLVR, with reasoning domains such as math, code and science helping each other. Average performance is then similar, so the choice can rest on cost and existing experts',
    head: 'Mix, or train separately and merge?',
    left: ['Before: two methods reported on different models', dg(642, 150, L1) + ln(22, 206, 640, 19, 'no comparison under equal conditions', 'b8 am')],
    op: 'three methods, same SFT and RL data',
    right: ['To Mix or To Merge: three paths', dg(662, 150, R1s) + ln(22, 210, 660, 19, 'five domains: math · code · science · IF · agent', 'b8 g')],
    foot: foot(pp('mix') + ' Abstract · §1 · §2.1 · §3.2 · Table 2.') });
}
{
  const rl = rbar(0, 50, 600, 46, [['Math', 22056, 'Math', 'Math'], ['Code', 19169, 'Code', 'Code'], ['Science', 19670, 'Science', 'Science'], ['IF', 16575, 'IF', 'IF'], ['agent', 10229, 'agent', 'agent']]);
  const b = vbars([['RL-Multi', 61.18, NEW, '61.18', 'g'], ['Ties merge', 61.00, BLUE, '61.00', 'blue'], ['MT-OPD', 61.57, BLUE, '61.57', 'blue']], 55, 18, 30, 135, 100, 180);
  const gpu = (y, lab, v, w, c, hi) => T(0, y + 26, lab, { a: 'start', z: 18, b: 700 }) + '<rect x="200" y="' + y + '" width="' + w + '" height="36" rx="5" style="fill:' + c + '"/>' + T(210 + w, y + 26, v, { a: 'start', z: 19, b: 800, c: hi ? 'g' : 'ink' });
  slides.push({ part: 'p5', sub: 'To Mix or To Merge: build', short: 'Mix/Merge build', ax: [0, 3],
    title: 'Mix vs merge on one 4B: same average,\n**mixed RL used 58.3% of GPU**',
    cues: [],
    foot: foot(pp('mix') + ' v4 §3.2 · Table 1 · Table 2 · Table 3 · Table 4 · Table 7 · App. D. RL-Multi 61.18 is the 9-benchmark average of Table 3 (computed). 58.3% is the paper’s value: 10,050.6 / (five single RLs 15,778.5 + MT-OPD 1,451.9). v1 says 33.2%. Bars start at 55.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'Mix: RL data (mixed = union)' },
        sv(30, 76, 600, 300, T(0, 24, 'math 22,056 · code 19,169 · science 19,670 · IF 16,575 · agent 10,229', { a: 'start', z: 17, b: 700, c: 'mute' }) + rl
          + T(0, 150, 'SFT: 14,121,873 public Nemotron 3 Nano items · 1 epoch', { a: 'start', z: 17, b: 700, c: 'mute' })
          + T(0, 182, 'start: Qwen3-4B-Base · all three from the same SFT checkpoint', { a: 'start', z: 17, b: 700, c: 'mute' })))
      + proof(800, '④ Controlled comparison: same SFT and RL data, method only', sv(40, 92, 440, 220, T(0, 0, '9-benchmark average', { a: 'start', z: 18, b: 700, c: 'mute' }) + b)
        + sv(500, 92, 460, 220, T(0, 0, 'GPU hours', { a: 'start', z: 18, b: 700, c: 'mute' }) + gpu(40, 'RL-Multi', '10,050.6', 87, NEW, 1) + gpu(100, '5 single RL + MT-OPD', '17,230.4', 150, 'var(--soft2)'))
        + inner(40, 334, 920, 18, 'At a similar budget (200 steps per single RL, then merge) RL-Multi is 4.15 higher (Table 8)', 'b5 m'))
      + tail5(768, 172, 'The paper has no limitations section. It says RL-Multi collapses at process-based self-verification (process-verification average: RL-Multi 58.1, weight merge 82.3, MT-OPD 81.0). Training other domains alone does not lift agent (BFCL), and the SFT stage may change the size of synergy. One 4B model, five domains, one uniform mix',
        'pick cheaper mixed RL if only the average matters, and merging or distillation if experts already exist or self-verification matters', NOLIM) });
}
{
  slides.push({ part: 'p5', sub: 'To Mix or To Merge: belief and counterexample', short: 'Mix/Merge belief',
    title: 'Belief: mixing domains makes them interfere →\nPaper: **the average gap was 0.57 points**',
    cues: [],
    foot: foot(pp('mix') + ' v4 §1 · §3.2 · Table 4 · Table 7 · Table 8 · App. C · ' + pp('fus') + ' Abstract · Table 1. 0.57 = 61.57 − 61.00 (largest gap among the three averages, computed).'),
    body: cardS({ x: 120, y: 352, w: 900, h: 588, d: .2, cls: 'gl', head: '④ Same Qwen3-4B SFT · same RL data' },
        stat(40, 86, 500, '61.18 · 61.00 · 61.57', '9-benchmark averages of mixed RL · Ties merge · MT-OPD', true)
        + stat(580, 86, 280, '16 vs 11', "AIME'25 problems (of 30) that rose vs fell with other domains mixed in")
        + sep(250) + inner(40, 276, 820, 19, 'The paper starts from the worry that "multi-task reinforcement learning may encounter gradient interference" and finds interference small, with reasoning domains helping each other. At equal budget mixed RL is 4.15 points higher', 'b5')
        + inner(40, 470, 820, 19, '<b class="g">So,</b> if the average is the goal, pick the integration method by cost (58.3% GPU) and existing experts', 'b5'))
      + cardS({ x: 1040, y: 352, w: 760, h: 588, d: .35, head: 'Supporting evidence and caveats' },
        inner(36, 80, 688, 18, '<b>Supporting</b>: Fusion Paradigms (2026 candidate) separately reports average gaps of at most 1.4 points among Merge, Mix RL and MOPD on 4B and 8B backbones', 'b5 m')
        + inner(36, 220, 688, 18, '<b>Caveat</b>: one 4B model, five domains, one uniform mix. In Fusion Paradigms single-benchmark gaps reach 8.6 points', 'b5 m')
        + inner(36, 360, 688, 18, '<b>Caveat</b>: mixed RL’s process-based self-verification is 58.1, far below merge 82.3 · MT-OPD 81.0', 'b5 m')) });
}
chg({ part: 'p5', sub: 'Nemotron-Cascade 2: mixing diagram', short: 'Cascade 2 diagram', ax: [0, 1], bh: 200,
  title: 'Nemotron-Cascade 2 added to its RL\n**distillation from mid teachers**',
  why: 'Even well-designed Cascade RL could not fully remove capability drift as environments grew. In Nemotron-Cascade, IF-RL dropped ArenaHard (8B-Thinking 89.9 → 86.3) without recovery. Some RLVR lowers entropy and shortens reasoning traces, hurting math, and new SFT quality and RL environments meant v1’s order could not be reused as is',
  key: 'Inserting multi-domain on-policy distillation (MOPD) mid-cascade, with the strongest intermediate checkpoint per domain as teacher, quickly recovers degraded skills through dense token-level signals from teachers that share the SFT origin and tokenizer. Domains with similar length and verify cost are grouped in one multi-domain RL stage',
  head: 'How to recover earlier skills lost in sequential RL?',
  left: ['Before: Nemotron-Cascade', dg(642, 150, stg(0, 10, C1, 108, 100, 25, 16))
    + ln(22, 206, 640, 19, 'ArenaHard drop after IF-RL not recovered', 'b8 am')],
  op: 'IF-RL first · group mixable domains · add MOPD',
  right: ['Nemotron-Cascade 2: seven stages', dg(662, 150, stg(0, 0, [['IF', '', '', ['IF']], ['MD-RL', '', '', ['Science', 'agent', 'IF']], ['MOPD', '', '', [], 1], ['RLHF', '', '', ['General']], ['long ctx', '', '', ['General']], ['Code', '', '', ['Code']], ['SWE', '', '', ['Code']]], 78, 100, 19, 15))
    + ln(22, 210, 660, 19, 'MD-RL = STEM MCQ · tool calling · structured output', 'b8 g')],
  foot: foot(pp('casc2') + ' Abstract · §4.1.1 · §4.2.2 · §4.3 · §4.4 · ' + pp('casc') + ' Table 5.') });
{
  const T3 = [['math teacher', 'initial SFT checkpoint'], ['RLHF teacher', 'RLHF checkpoint'], ['multi-domain teacher', 'checkpoint after IF-RL + MD-RL']];
  const g = T3.map((t, i) => bx(0, i * 92, 360, 70, t[0], t[1], 0, BLUE) + AR(362, i * 92 + 35, 560, 138, 'var(--mute)', 2.5)).join('') + bx(562, 104, 300, 70, 'student', 'learns on its own rollouts', 1)
    + T(712, 204, 'matches teacher distributions per token', { z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p5', sub: 'Nemotron-Cascade 2: MOPD', short: 'Cascade 2 MOPD', ax: [0, 1],
    title: 'The strongest mid checkpoint per domain\nis **distilled into one student**',
    cues: [],
    foot: foot(pp('casc2') + ' §4.3 · §4.4 Hyperparameters. Teacher setup per the main experiment. MD-RL ratios are the paper’s approximations.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 588, d: .2, cls: 'gl', head: 'Integration diagram: three teachers → student' }, sv(40, 90, 920, 280, g)
        + inner(40, 410, 920, 19, 'All teachers are intermediate checkpoints of this pipeline from the same SFT, so with no outside model they share the student’s tokenizer and vocabulary', 'b5'))
      + cardS({ x: 1140, y: 352, w: 660, h: 588, d: .35, head: 'Mix: multi-domain RL stage' },
        sv(30, 80, 600, 140, rbar(0, 20, 600, 50, [['STEM MCQA', 55, 'Science', '~55%'], ['tool', 30, 'agent', '~30%'], ['structured output', 15, 'IF', '15%']]) + dlg(0, 100, ['Science', 'agent', 'IF'], 120))
        + inner(30, 250, 600, 18, '<b>Why grouped</b>: mixing caused no benchmark drop (no numeric table), and similar response lengths and verify times mean little idle waiting', 'b5')
        + inner(30, 400, 600, 18, 'Trained ~70 steps. In the legend Science is STEM MCQ, agent is tool calling, IF is structured output', 'b5 m')) });
}
{
  const tb = mtab([['Same initial checkpoint', 'method', 'step', 'score'], ['AIME25 (math only, start 89.9)', 'GRPO', '25', '91.0'], ['', 'MOPD', '30', '92.0'], ['ArenaHard v2 Hard Prompt (start 71.5)', 'RLHF', '160', '80.7'], ['', 'MOPD', '52', '85.5']],
    [0, 520, 660, 780], 900, (i, j) => (i === 2 || i === 4) && j > 0);
  slides.push({ part: 'p5', sub: 'Nemotron-Cascade 2: build', short: 'Cascade 2 build', ax: [0, 1],
    title: 'Mid-teacher distillation recovers drift:\n**MOPD beat RLHF in fewer steps**',
    cues: [],
    foot: foot(pp('casc2') + ' §2 Table 1 · §4.1.1 · §4.4 Figure 3(c) · Table 3.'),
    body: flowCard([['SFT', 'Nemotron-3-Nano-30B-A3B-Base'], ['IF-RL → multi-domain RL', 'MD-RL ~70 steps'], ['MOPD', 'three strongest mid teachers per domain', 1], ['RLHF → long ctx → Code → SWE', '']])
      + proof(800, '④ Controlled comparison: MOPD vs GRPO · RLHF, one start', sv(40, 66, 920, 260, tb)
        + inner(40, 316, 920, 18, 'Headline: vs Nemotron-3-Nano on the same base, IFBench 82.9 vs 71.5 and LCB v6 87.2 vs 68.3, with IMO and IOI 2025 gold-medal level. SFT and pipeline both differ, so not a controlled comparison', 'b5 m'))
      + tail5(768, 172, 'The paper has no limitations section. §2 says it trails Qwen3.5-35B-A3B on knowledge and agentic benchmarks (MMLU-Pro 79.8 vs 85.3, SWE Verified 50.2 vs 69.2). The order was set by rule of thumb, "not a universal constant", with no stage-removal or reordering experiments',
        'recover skills lost in sequential RL by distilling again from the intermediate checkpoint where that skill was best', NOLIM) });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['Recipe', 'Year', 'Branch', 'Focus axes', 'Mixing unit', 'Scale'];
  const cols = [270, 80, 190, 200, 470, 430];
  const A = [H, ['Tulu 3', '2024', 'SFT mix', 'Order · Ratio', 'SFT sources → DPO → RLVR', '29,946 RLVR prompts'],
    ['DeepSeek-R1', '2025', 'stage order', 'Order', 'stage (mixed SFT after reasoning RL)', 'SFT 804,745 (v2)'],
    ['Qwen3', '2025', 'stage order', 'Order · Mode', 'stage · mode (thinking mix)', 'Reasoning RL 3,995 pairs · ratio closed'],
    ['AceReason-Nemotron', '2025', 'transfer', 'Order · Transf.', 'domain stages (math → code)', 'math ~49,000 · code 8,520'],
    ['GURU', '2025', 'transfer', 'Transf.', 'domains (6, uniform)', '92K · 3K each in controlled runs']];
  slides.push({ part: 'p6', sub: 'Summary ① 2024 – H1 2025', short: 'Summary ①', cues: [],
    title: 'The first five recipes focused on stage order\nand **cross-domain transfer**',
    body: table(120, 352, cols, A, 84, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['Omni-Thinker', '2025', 'transfer', 'Ord.·Transf.·Mode', 'domain stages (BWT order)', 'math 12,000 · QA 5,500 · writing 6,650'],
    ['DeepSeek-V3.2 (deck 06)', '2025', 'integration', 'Merge', 'specialist distill + one mixed RL stage', 'distill sample count closed'],
    ['Nemotron-Cascade', '2025', 'stage order', 'Merge · Order', 'domain stages (RLHF → … → SWE)', 'SFT general 2.8M · math 2.77M + 1.88M'],
    ['To Mix or To Merge', '2026', 'integration', 'Merge · Transf.', 'mixed RL · merge · MT-OPD', 'RL 5 domains 87,699'],
    ['Nemotron-Cascade 2', '2026', 'integration', 'Merge · Order', 'stages + MD-RL + MOPD', 'MD-RL 55 · 30 · 15% · 3 teachers']];
  slides.push({ part: 'p6', sub: 'Summary ② H2 2025 – 2026', short: 'Summary ②', cues: [],
    title: 'The last five recipes focused on\n**the integration method**',
    foot: foot('To Mix or To Merge 87,699 = 22,056 + 19,169 + 19,670 + 16,575 + 10,229 (computed). Omni-Thinker code data is code-r1-12k. MD-RL 55 · 30 · 15% are the paper’s approximations.'),
    body: table(120, 352, cols, Bt, 84, 19, (i, j) => j === 3 && i > 0, .2) });
}
{
  const row = (i, name, date, strip, note) => cardS({ x: 120, y: 352 + i * 120, w: 1680, h: 108, d: .2 + i * .08, cls: i === 0 ? 'gl' : '' },
    inner(30, 22, 290, 22, name, 'b8') + inner(30, 58, 290, 18, date, 'b5 m') + sv(330, 14, 820, 80, strip) + inner(1180, 14, 470, 18, note, 'b5'));
  const s3 = (a) => stg(0, 0, a, 240, 78, 50, 17);
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026 ① large models', short: 'Adoption: large',
    title: 'Large open 2026 models merge specialists or\ncheckpoints **by on-policy distillation**',
    cues: [cue('Same approach', 'The MOPD paper’s abstract says MOPD was used in MiMo-V2-Flash post-training')],
    foot: foot(pp('casc2') + ' §4.4 · ' + pp('v4') + ' §5.1 · §5.1.2 · ' + pp('glm5') + ' §3 · §3.5 · ' + ref('Kimi K3: Open Frontier Intelligence', 'https://raw.githubusercontent.com/MoonshotAI/Kimi-K3/main/k3_tech_report.pdf') + ', 2026, technical report §4.1 · ' + pp('v32') + ' §3 · §5.'),
    body: row(0, 'Nemotron-Cascade 2', '2026-03 · NVIDIA', s3([['cascade RL', 'IF → MD-RL', '', ['IF', 'Science']], ['3 mid teachers', 'same SFT origin', '', ['Math', 'General', 'IF']], ['MOPD', 'one student', '', [], 1]]), 'Teachers are intermediate checkpoints of the same pipeline')
      + row(1, 'DeepSeek-V4', '2026-04 · DeepSeek', s3([['specialist', 'SFT + GRPO', '', ['Math', 'Code', 'agent', 'General']], ['10+ teachers', 'per domain', '', ['Math', 'Code', 'agent', 'General']], ['OPD', 'replaces mixed RL', '', [], 1]]), 'Replaced only V3.2’s mixed RL stage with OPD, saying it avoids the drops of merging or mixed RL')
      + row(2, 'GLM-5', '2026 · Z.ai', stg(0, 0, [['Reasoning RL', '', '', ['Math', 'Code']], ['Agentic RL', '', '', ['agent']], ['General RL', '', '', ['General']], ['cross-stage distill', 'earlier-stage teacher', '', [], 1]], 170, 78, 46, 17), 'Teachers are final checkpoints of earlier stages (SFT · Reasoning RL · General RL), not domain specialists')
      + row(3, 'Kimi K3', '2026 · Moonshot', s3([['SFT', '', '', ['General']], ['9 experts', '3 domains × 3 efforts', '', ['General', 'agent', 'Code']], ['MOPD', 'one student', '', [], 1]]), 'general tasks · general agents · coding agents × low · high · max')
      + cardS({ x: 120, y: 832, w: 1680, h: 108, d: .55 },
        inner(30, 14, 1620, 18, '<b>DeepSeek-V3.2 (paper slides in deck 06)</b> ① Merged reasoning, agent and alignment into one mixed RL stage to avoid forgetting common in multi-stage training (no numbers or citation). ⑤ Says only that models trained on specialist-distilled data are "slightly" below specialists; distill sample counts are closed', 'b5')) });
}
{
  const c2 = (x, d, head, strip, lines, on) => cardS({ x, y: 352, w: 830, h: 430, d, head, cls: on ? 'gl' : '' }, sv(30, 80, 770, 90, strip) + lines.map((l, i) => inner(30, 196 + i * 76, 770, 18, l, 'b5')).join(''));
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026 ② open recipes', short: 'Adoption: open',
    title: 'Small open recipes run sequential SFT → DPO → RLVR\nalongside **RLVR mixing all environments at once**',
    cues: [cue('Tulu 3 follow-up', 'Olmo 3 reuses Tulu 3’s prompts and decontamination procedure. The dashed Tulu 3 line on the lineage map leads here')],
    foot: foot(pp('olmo') + ' §4.2.1 · §4.4.2 · §4.5 · ' + pp('nano') + ' §3.1.4 · §3.2.'),
    body: c2(120, .2, 'Olmo 3 (Ai2): three sequential stages', stg(0, 0, [['SFT', 'tested per category', '', ['Math', 'Code', 'General']], ['DPO', '', '', ['General']], ['RLVR', '~equal per domain', '', ['Math', 'IF', 'Code', 'General'], 1]], 220, 86, 55, 17),
        ['After short per-dataset runs to see trends, RL data has roughly equal amounts per domain, with a bit more math and IF, which helped most', 'RL on IFEval alone drops AlpacaEval, so it states "Mixing RL data from varied domains can prevent over-optimization", citing GURU'])
      + c2(970, .3, 'Nemotron 3 Nano (NVIDIA): mix at once', stg(0, 0, [['SFT', '18M+ samples', '', ['Math', 'Code', 'General']], ['RLVR', 'all envs at once', '', ['Math', 'Code', 'IF', 'agent'], 1], ['RLHF', 'GenRM', '', ['General']], ['RLVR', 'once more', '', ['Math', 'Code', 'IF', 'agent'], 1]], 170, 86, 30, 17),
        ['RLVR trains all environments at once; it says training one environment at a time causes "un-recoverable degradation" on other benchmarks', 'SFT amounts per dataset were set from the amount that was optimal in single-task training'], 1)
      + cardS({ x: 120, y: 802, w: 1680, h: 138, d: .5, cls: 'gl' },
        inner(40, 30, 1600, 19, '<b class="g">So,</b> a new recipe on a small budget starts with one RLVR mixing domains roughly evenly, and considers merging by distillation when specialists or intermediate checkpoints exist', 'b5')) });
}
/* 남은 문제: 후보는 ①과 ②만 한 줄씩 */
{
  const cc = (x, w, d, head, p1, p2, st, on, from) => cardS({ x, y: 532, w, h: 408, d, head, cls: on ? 'gl' : '' },
    inner(26, 76, w - 52, 18, '<b>① Where it was stuck</b>' + (from ? ' (from ' + from + ')' : '') + ': ' + p1, 'b5') + inner(26, 206, w - 52, 18, '<b>② Key insight</b>: ' + p2, 'b5') + (st ? inner(26, 336, w - 52, 18, st, 'b5 m') : ''));
  const top = (html) => cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: 'Inherited limits' }, inner(40, 76, 1600, 19, html, 'b5'));
  slides.push({ part: 'p6', sub: 'Open problems ① who sets the ratio', short: 'Open: ratio',
    title: 'One open problem is who sets mix ratios\n**instead of humans**',
    cues: [],
    foot: foot('TAC, 2026, arXiv:2606.25178 Abstract · §4.1 · §5 · ReaDMi, 2026, arXiv:2612.14277 Abstract · Apriel-Reasoner, 2026, arXiv:2604.02007 Abstract · §2 · Maco-RL, 2026, arXiv:2611.34703 Abstract.'),
    body: top('<b>GURU ⑤</b>: only one uniform mix; finer balancing may be needed. <b>Omni-Thinker ⑤</b>: BWT used only for sequential curricula. <b>Tulu 3 ⑤</b>: the mix was set by hand over interim mixes 1–5')
      + cc(120, 405, .3, 'TAC · 2026-06', 'domain sampling is fixed or hand-set, and curricula ignore cross-domain benefit', 'a bandit picking a domain each step by per-domain advantage (learnability) and projected gradient cosine (transferability)', 'math is among the least transferable domains', 1, 'GURU · Omni-Thinker')
      + cc(545, 405, .38, 'ReaDMi · 2026-12', 'which reasoning-data mixture suits a target task is unclear, and mixture-optimization work leans to pretraining', 'finds mixtures over attributes such as domain and reasoning length with 200+ proxy runs and regression', 'the 7B proxy’s mixture transfers to larger models')
      + cc(970, 405, .46, 'Apriel · 2026-04', 'domains differ in rollout length, difficulty and sample efficiency, and frontier models keep recipes and mixes closed', 'adaptive domain sampling that keeps the share of completed rollouts at target', '5 domains of public data · 15B')
      + cc(1395, 405, .54, 'Maco-RL · 2026-11', 'MixRL over heterogeneous agent tasks struggles with stability, rollout compute allocation and domain scaling', 'a per-task quota scheduler over async rollouts balances gradient contributions', 'Qwen3.5-27B 43.6 → 54.2 → 60.1') });
  slides.push({ part: 'p6', sub: 'Open problems ② limits of integration', short: 'Open: integration',
    title: 'Another is what limits merging methods\nand **how to measure interference**',
    cues: [],
    foot: foot('MOPD, 2026, arXiv:2606.30406 Abstract · §1 · §4.2 · Fusion Paradigms, 2026, arXiv:2608.27409 Abstract · §1 · §2 · OSOL, 2026, arXiv:2609.06469 Abstract · §5.2.'),
    body: top('<b>Nemotron-Cascade ⑤</b>: drift between stages remains. <b>DeepSeek-V3.2 ⑤</b>: the distillation gap is described only as "slight". <b>To Mix or To Merge ⑤</b>: only one 4B, five domains, one uniform mix')
      + cc(120, 540, .3, 'MOPD · 2026-06', 'Mix-RL see-saws below each teacher, Cascade RL loses earlier skills (Math headroom 57% in IF → Math → SWE), and off-policy finetuning suffers exposure bias', 'distills per-domain RL teachers on the student’s own rollouts', 'adopted in MiMo-V2-Flash post-training', 1, 'Cascade · V3.2')
      + cc(690, 540, .4, 'Fusion Paradigms · 2026-08', 'says no study compares the three paradigms in one frame (inaccurate: To Mix or To Merge compared MT-OPD since v1)', 'compares Merge · Mix RL · MOPD with the same experts and data, explaining per-domain gaps by task-vector geometry', 'avg gap ≤ 1.4 points · Mix RL depends on ratios', 0, 'To Mix or To Merge')
      + cc(1260, 540, .5, 'OSOL · 2026-09', 'existing diagnostics miss cross-step interference, where successive updates undo each other even if same-step gradients look orthogonal', 'measures undo risk via token log-prob footprints of adjacent checkpoints and corrects GRPO updates', 'Qwen3-30B-A3B +5.7% vs the strongest baseline') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') + el({ x: 128, y: 760, d: .5, cls: 'b5', style: 'font-size:28px;color:var(--mute)' }, 'The domain data of the previous 16 decks is merged into one model by these recipes') });

/* recipe 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
