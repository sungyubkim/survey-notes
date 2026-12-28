/* GUI Agent deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 6칸 축 띠(행동 · 과제 · 생산자 · 검증 · 추론 · 환경)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: grounding 회색, 사람 시연 초록, 사람 없는 합성 진한 테두리, 환경 · 검증기 파랑. UI-TARS-2는 초록과 파랑을 함께 쓴다.
 * 샘플은 스크린샷 대신 장난감 설정 창(scr)으로 그린다. 좌표는 그 창의 픽셀 기준이다. */
const NEW = 'var(--g)', SUB = 'var(--amber)', INK = 'var(--ink)';
/* 사용자 승인 예외(2026-12-21, PRINCIPLES "색"): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Grounding' },
  { id: 'p3', tag: 'PART 3', name: 'Human' },
  { id: 'p4', tag: 'PART 4', name: 'Synthetic' },
  { id: 'p5', tag: 'PART 5', name: 'Envs' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (05-terminal deck에서 가져옴) ---------- */
const KEEP = 'word-break:keep-all;letter-spacing:-.02em;';
const inner = (x, y, w, size, html, cls) => '<div class="abs ' + (cls || 'b5') + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;font-size:' + size + 'px;line-height:1.45;' + KEEP + '">' + html + '</div>';
const svg = (x, y, w, h, s) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
const T = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.z || 22) + '" font-weight="' + (o.b || 600) + '" style="letter-spacing:-.02em;fill:var(--' + (o.c || 'ink') + ')">' + s + '</text>'; };
const G = (d, s) => '<g data-b="0" class="fade" style="--d:' + d.toFixed(2) + 's">' + s + '</g>';
const L = (x1, y1, x2, y2, st) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" style="' + (st || 'stroke:var(--line);stroke-width:1.5') + '"/>';
const B = (x, y, w, h, c, f, r, dash) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r == null ? 8 : r) + '" style="fill:' + (f || 'var(--soft)') + ';stroke:' + (c || 'var(--soft2)') + ';stroke-width:2' + (dash ? ';stroke-dasharray:7 5' : '') + '"/>';
const AR = (x1, y1, x2, y2, c, w, dash) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (t, r) => (x2 - r * Math.cos(a + t)).toFixed(1) + ',' + (y2 - r * Math.sin(a + t)).toFixed(1); return L(x1, y1, x2 - 8 * Math.cos(a), y2 - 8 * Math.sin(a), 'stroke:' + (c || 'var(--mute)') + ';stroke-width:' + (w || 3) + (dash ? ';stroke-dasharray:8 6' : '')) + '<polygon points="' + x2 + ',' + y2 + ' ' + q(.45, 15) + ' ' + q(-.45, 15) + '" style="fill:' + (c || 'var(--mute)') + '"/>'; };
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
/* 가로 막대 하나: 라벨, 길이 비율, 값 글자 */
const hbar = (x, y, lw, bw, lab, v, txt, c, hi) => T(x, y + 27, lab, { a: 'start', z: 19, b: 700 }) + '<rect x="' + (x + lw) + '" y="' + y + '" width="' + Math.max(4, bw * v).toFixed(1) + '" height="38" rx="5" style="fill:' + c + '"/>'
  + T(x + lw + Math.max(4, bw * v) + 12, y + 27, txt, { a: 'start', z: 20, b: hi ? 800 : 600, c: hi ? 'g' : 'ink' });
/* 세로 막대 묶음: R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다. by는 막대 바닥 y */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
const tail5 = (y, h, lim, so, sy) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, '⑤ Remaining limits', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">So,</b> ' + so, 'b5'));
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플. 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps || 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, o.bh || 140, '① Where it was stuck', o.why, .1) + beat(970, 352, 830, o.bh || 140, '② Key insight', o.key, .15)
      + cardS({ x: 120, y: 352 + (o.bh || 140) + 16, w: 1680, h: 588 - (o.bh || 140) - 16, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, 572 - (o.bh || 140) - 16 - 104, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g') + (o.op2 ? inner(718, 296, 224, 18, o.op2, 'b5 m') : ''))
      + Hs(2, sbox(948, 80, 706, 572 - (o.bh || 140) - 16 - 104, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 과제 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  screen: [0, 236, 128, 44, 'screens', [2], 0], task: [0, 380, 128, 44, 'task source', [2, 4, 5], 0, 'Task'],
  act: [170, 308, 128, 44, 'action fmt', [2, 3], 0, 'Action'], traj: [320, 308, 128, 44, 'trajectory', [3, 4], 0, 'Maker'], reason: [470, 308, 128, 44, 'reasoning', [3], 0, 'Reason'], verify: [620, 308, 128, 44, 'success chk', [4, 5], 0, 'Verify'],
  sft: [794, 178, 128, 44, 'SFT train', null, 0], dpo: [944, 178, 128, 44, 'fix DPO', [3], 1],
  env: [794, 438, 128, 44, 'exec. env', [3, 5], 0, 'Env'], rl: [944, 438, 128, 44, 'RL train', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 Grounding', 'more platforms, unified actions'], [3, 'PART 3 Human demos', 'reasoning notes on human traces, DPO'], [4, 'PART 4 Human-free synth.', 'tasks from tutorials and exploration'], [5, 'PART 5 Envs · verifiers', 'tasks generated with verifiers']],
  2: [['OS-Atlas', ['screen', 'act'], 'five platforms, 17 → 10 action types'], ['Jedi', ['screen', 'task'], 'icon · component · layout instructions']],
  3: [['Aguvis', ['act', 'reason'], 'screenshots, pyautogui, monologue'], ['UI-TARS', ['reason', 'dpo'], 'one model: thought + action, fix DPO'],
    ['OpenCUA', ['traj', 'reason'], 'demos on 3 OSes, reflective CoT'], ['UI-TARS-2', ['traj', 'reason', 'env'], 'think-aloud, on-policy notes, flywheel']],
  4: [['AgentTrek', ['task', 'traj'], 'a VLM agent replays web tutorials'], ['OS-Genesis', ['task', 'traj', 'verify'], 'tasks reverse-built after exploring'], ['ProCUA-SFT', ['task', 'traj'], 'desktops with real docs, preconditions']],
  5: [['EvoCUA', ['task', 'verify', 'env'], 'tasks paired with exec. validators'], ['CUA-Gym', ['verify', 'env'], 'separate state generator and judge']] };
/* 고정 선: 공통 경로에서 SFT · RL로 갈린다. 고리: 모델 rollout을 다시 궤적으로 쓰는 플라이휠(UI-TARS · UI-TARS-2) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one task becomes training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 258, 146, 258) + ln(128, 402, 146, 402) + ln(146, 258, 146, 402) + ar(146, 330, 169, 330)
    + [[298, 319], [448, 469], [598, 619]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(748, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460) + ar(922, 200, 943, 200) + ar(922, 460, 943, 460)
    + ln(1008, 482, 1008, 560) + ln(1008, 560, 420, 560) + ar(420, 560, 420, 353) + T(436, 552, 'model rollouts become trajectories again (flywheel)', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s data, number = PART that changed it. Gray text under a cell is its axis-band name. Dashed cells exist only in some datasets. Conceptual: not every dataset passes every cell.',
    'Green border = cell changed by this PART’s data, number = dataset on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name. Dashed cells exist only in some datasets.'] };
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
const sp = '&nbsp;&nbsp;&nbsp;&nbsp;';
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['Action', 'Task', 'Maker', 'Verify', 'Reason', 'Env'];
const AXN = ['Unified observation · action', 'Task source', 'Trajectory maker', 'Verification', 'Reasoning annotation', 'Env scale · reset'];
const axStrip = (x, y, on, cw) => { cw = cw || 68; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: a.length > 2 ? 16 : 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1360, 214, 440, 92, G(.5, T(0, 20, 'Focus axes', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 26 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 50, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: 'Build pipeline' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 80)));
const proof = (x, head, html) => cardS({ x, y: 352, w: 1800 - x, h: 400, d: .35, cls: 'gl', head: head }, html);
const mtab = (rows, xs, w, hi) => rows.map((r, i) => r.map((c, j) => { const h = i && hi && hi(i, j);
  return T(xs[j], 30 + i * 50, c, { a: 'start', z: i ? 20 : 18, b: i === 0 ? 700 : (h ? 800 : 600), c: i === 0 ? 'mute' : (h ? 'g' : 'ink') }); }).join('')
  + (i ? L(0, 8 + i * 50, w, 8 + i * 50) : '')).join('');
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');
const sep = (y) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;border-top:1.5px solid var(--line)"></div>';

/* ---------- 이 deck의 부품 ---------- */
/* 장난감 설정 창(300x196): 다크 모드 토글, 글자 크기 슬라이더, 버튼 셋(취소 · 적용 · 저장).
 * o.dark: 토글 켬, o.sld: 슬라이더 위치(0~1), o.hit: 클릭 표시('save' · 'apply' · 'tog'), o.drag: 슬라이더 끌기 표시 목표(0~1) */
const scr = (o) => { o = o || {};
  const btn = (x, t, k) => B(x, 146, 80, 32, k === o.hit ? NEW : 'var(--soft2)', 'var(--soft)', 6) + T(x + 40, 168, t, { z: 16, b: 700 });
  const kx = 130 + 150 * (o.sld == null ? .3 : o.sld);
  let s = B(0, 0, 300, 196, 'var(--soft2)', 'var(--bg)', 10) + '<rect x="1" y="1" width="298" height="32" rx="9" style="fill:var(--soft2)"/>' + T(16, 23, 'Settings', { a: 'start', z: 16, b: 800 })
    + T(20, 72, 'Dark mode', { a: 'start', z: 16, b: 600 }) + B(230, 54, 48, 24, o.dark ? NEW : 'var(--soft2)', o.dark ? NEW : 'var(--soft)', 12)
    + '<circle cx="' + (o.dark ? 266 : 242) + '" cy="66" r="8" style="fill:var(--ink)"/>'
    + T(20, 113, 'Font size', { a: 'start', z: 16, b: 600 }) + L(130, 107, 280, 107, 'stroke:var(--soft2);stroke-width:4') + '<circle cx="' + kx + '" cy="107" r="9" style="fill:var(--ink)"/>'
    + btn(20, 'Cancel', 'cancel') + btn(110, 'Apply', 'apply') + btn(200, 'Save', 'save');
  const mark = (x, y) => '<circle cx="' + x + '" cy="' + y + '" r="27" style="fill:none;stroke:var(--amber);stroke-width:3;stroke-dasharray:6 4"/>';
  if (o.hit === 'save') s += mark(240, 162);
  if (o.hit === 'apply') s += mark(150, 162);
  if (o.hit === 'tog') s += mark(254, 66);
  if (o.drag != null) s += AR(kx, 128, 130 + 150 * o.drag, 128, 'var(--amber)', 2.5);
  return s;
};
const scrAt = (x, y, o) => sv(x, y, 300, 196, scr(o));

const P = {
  atlas: ['OS-ATLAS: A Foundation Action Model for Generalist GUI Agents', 2024, '2410.23218'],
  aguvis: ['Aguvis: Unified Pure Vision Agents for Autonomous GUI Interaction', 2024, '2412.04454'],
  trek: ['AgentTrek: Agent Trajectory Synthesis via Guiding Replay with Web Tutorials', 2024, '2412.09605'],
  gen: ['OS-Genesis: Automating GUI Agent Trajectory Construction via Reverse Task Synthesis', 2024, '2412.19723'],
  tars: ['UI-TARS: Pioneering Automated GUI Interaction with Native Agents', 2025, '2501.12326'],
  jedi: ['Scaling Computer-Use Grounding via User Interface Decomposition and Synthesis (Jedi)', 2025, '2505.13227'],
  cua: ['OpenCUA: Open Foundations for Computer-Use Agents', 2025, '2508.09123'],
  tars2: ['UI-TARS-2 Technical Report: Advancing GUI Agent with Multi-Turn Reinforcement Learning', 2025, '2509.02544'],
  evo: ['EvoCUA: Evolving Computer Use Agents via Learning from Scalable Synthetic Experience', 2026, '2601.15876'],
  gym: ['CUA-Gym: Scaling Verifiable Training Environments and Tasks for Computer-Use Agents', 2026, '2605.25624'],
  pro: ['ProCUA-SFT Technical Report', 2026, '2606.17321'],
};
const pp = (k) => paper.apply(null, P[k]);

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'GUI Agent', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'GUI Agent')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From OS-Atlas to env and verifier synthesis · 11 key datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Late 2024 · Origin', 'Grounding, human-free trajs', 'collects element positions at scale and makes trajectories by <b class="g">tutorial replay · reverse synthesis</b>', [['OS-Atlas', '13M elements'], ['AgentTrek', 'tutorial replay'], ['OS-Genesis', 'explore, then reverse']]],
    ['2025 · Baseline', 'Reasoning on human demos', 'adds <b class="g">reflective CoT</b> to human demos and routes generated trajectories to CT · SFT · RL by quality', [['Aguvis · UI-TARS', 'reasoning labels'], ['OpenCUA', 'reflective CoT'], ['UI-TARS-2', 'data flywheel']]],
    ['2026 · Envs · verifiers', 'Tasks, envs and verifiers', 'attaches an <b class="bl">execution verifier</b> to each task for RL, or does SFT on precondition-checked synthetic trajectories', [['EvoCUA', 'task + validator'], ['CUA-Gym', 'split make · judge'], ['ProCUA-SFT', 'fully synthetic SFT']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'GUI data now competes on\n**trust in judges and human demos**', short: 'Conclusion',
    cues: [cue('Scope', 'Structured function calls are in deck 06, search trajectories in 07, and domain mixing in 17')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 86, 480, 25, k[1], 'b8') + inner(30, 160, 480, 20, k[2], 'b5')
      + sep(250) + k[3].map((m, j) => inner(30, 268 + j * 46, 270, 19, m[0], 'b7') + inner(310, 268 + j * 46, 200, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: 'Focus of competition' },
        inner(40, 80, 1600, 22, 'What judges success (VLM judge vs state checker), and whether human demos are really good supervision', 'b5')) });
}
/* 동기 ① grounding과 다단계 행동 */
{
  const cmp = [['', 'grounding', 'multi-step'], ['Input', 'screenshot + one instruction', 'screenshot + goal + history'], ['Output', 'one coordinate', 'action sequence + when to stop'], ['One sample', 'element · position pair', 'trajectory (many steps)'], ['Branch', 'OS-Atlas · Jedi', 'the other three']];
  slides.push({ part: 'p1', sub: 'Why it is hard ① two skills', short: 'Why: two skills',
    title: 'A GUI agent must learn precise grounding\nand **planning that chains many steps**',
    cues: [cue('Later slides', 'Aguvis and OpenCUA train a grounding stage first, then a trajectory stage')],
    foot: foot('The settings window and coordinates are an illustrative toy example used by all samples in this deck. Coordinates are pixels from the window’s top left.'),
    body: cardS({ x: 120, y: 352, w: 540, h: 588, d: .2, head: 'One grounding sample' }, scrAt(120, 84, { hit: 'save' })
        + inner(40, 300, 460, 19, '<b>Instruction</b>: "Click the Save button"', 'b5') + code(40, 344, 460, ['click(240, 162)'], 19) + inner(40, 430, 460, 19, 'One-step answers can be generated automatically at scale', 'b5 m'))
      + cardS({ x: 680, y: 352, w: 540, h: 588, d: .3, head: 'One multi-step task' }, scrAt(120, 84, { dark: true, hit: 'save' })
        + inner(40, 300, 460, 19, '<b>Goal</b>: "Turn on dark mode and save"', 'b5') + code(40, 344, 460, ['1  click(254, 66)   toggle', '2  click(240, 162)  save', '3  terminate'], 19) + inner(40, 500, 460, 19, 'Order and stopping point must both be right', 'b5 m'))
      + table(1240, 352, [130, 200, 190], cmp, 110, 19, (i, j) => i === 4 && j > 0, .4) });
}
/* 동기 ② 시연 비용과 어긋난 과제 */
{
  const c3 = (x, d, head, what, body, res, on) => cardS({ x, y: 352, w: 540, h: 588, d, head, cls: on ? 'gl' : '' },
    inner(30, 84, 480, 19, what, 'b5') + body + inner(30, 470, 480, 20, res, 'b8 am'));
  slides.push({ part: 'p1', sub: 'Why it is hard ② trajectory cost', short: 'Why: trajectory cost',
    title: 'Human demos are costly; tasks written without them\n**ask for things the env lacks**',
    cues: [cue('Later slides', 'AgentTrek, OS-Genesis and ProCUA-SFT change the task source; UI-TARS, OpenCUA and UI-TARS-2 change the quality of human demos')],
    foot: foot(pp('trek') + ' Table 1 · ' + pp('cua') + ' Appendix A · ' + pp('tars') + ' §4.5 · ' + pp('pro') + ' §1. File names are illustrative.'),
    body: c3(120, .2, 'Human demos', 'People perform tasks while screens and actions are recorded', stat(30, 170, 480, '80 ~ 2,482', 'size of training trajectory datasets in late 2024 (AgentTrek Table 1)')
        + inner(30, 330, 480, 19, 'OpenCUA notes that data scale is bound by human annotation effort', 'b5 m'), 'too costly to scale')
      + c3(690, .32, 'Error-free demos', 'Human demos are ideal trajectories done right from the start', code(30, 170, 480, ['1  click(254, 66)', '2  click(240, 162)'], 19)
        + inner(30, 330, 480, 19, 'UI-TARS notes such data cannot teach recovery from errors', 'b5 m'), 'no learning to recover from mistakes')
      + c3(1260, .44, 'Tasks written first, no humans', 'An LLM writes tasks and a model runs them', code(30, 170, 480, ['task: "Rename the title in report.docx"', 'desktop: no report.docx'], 19)
        + inner(30, 330, 480, 19, 'ProCUA-SFT notes such tasks point to missing files or apps and waste rollouts', 'b5 m'), 'tasks that cannot be run') });
}
/* 동기 ③ 판정 */
{
  const v = (x, d, head, on, pro, miss, src) => cardS({ x, y: 352, w: x < 1000 ? 540 : 560, h: 588, d, head, cls: on ? 'gl' : '' },
    inner(30, 84, 500, 19, '<b>Sees</b>: ' + pro, 'b5') + inner(30, 190, 500, 19, '<b class="am">Misses</b>: ' + miss, 'b5') + inner(30, 410, 500, 18, src, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Why it is hard ③ judging', short: 'Why: judging',
    title: 'VLM judges are fooled by the screen; state checkers\n**see only the end state, missing the process**',
    cues: [cue('Later slides', 'UI-TARS-2 chooses VLM judging; EvoCUA and CUA-Gym choose execution checkers')],
    foot: foot(pp('tars2') + ' §3.3 · ' + pp('gym') + ' §1 · §6. The situation on the left is illustrative.'),
    body: cardS({ x: 120, y: 352, w: 540, h: 588, d: .2, head: 'Goal: turn on dark mode and save' }, scrAt(120, 84, { dark: true, hit: 'apply' })
        + inner(40, 300, 460, 19, 'The agent turned on the toggle, pressed only <b>Apply</b>, and stopped', 'b5') + code(40, 352, 460, ['config.json  {"dark": false}'], 19)
        + inner(40, 440, 460, 19, 'The screen is dark but the config file was not saved', 'b8 am'))
      + v(680, .32, 'VLM judge', 0, 'the last screenshot and task text; works even without answers or check functions', 'judges success if the screen looks successful (false positive)', 'UI-TARS-2’s VLM judge scores F1 83.8 on 300 human-labeled trajectories, with a "relatively high" false-positive rate')
      + v(1240, .44, 'State checker', 1, 'the environment state after execution; here it reads dark in config.json and judges failure', 'cannot tell apart the order that produced the same end state, and needs check code per task', 'CUA-Gym notes building one task, state and reward function by hand takes hours') });
}
/* 계보도: 라벨은 앞 데이터의 남은 한계. "출처:"는 문제가 외부에서 왔다는 뜻. 점선 화살표는 원문이 앞 데이터를 직접 지목하지 않은 연결 */
{
  const W = 260, H = 56, C = [30, 370, 710, 1050, 1390], RY = [62, 168, 274, 380, 486], CY = 578;
  const ST = { gr: ['var(--mute)', 'var(--soft)'], hu: [NEW, 'var(--gs)'], sy: [INK, 'var(--soft)'], en: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const nd = (c, r, name, sub, k) => { const x = C[c], y = RY[r];
    const box = k === 'both' ? B(x, y, W, H, BLUE, 'var(--gs)', 10) + B(x + 5, y + 5, W - 10, H - 10, NEW, 'none', 7) : B(x, y, W, H, ST[k][0], ST[k][1], 10);
    return box + T(x + W / 2, y + 25, name, { z: 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = [[0, 0, 'OS-Atlas', '2024-10 · 13M elements', 'gr'], [1, 0, 'Aguvis', '2024-12 · screens + monologue', 'hu'], [3, 0, 'AgentTrek', '2024-12 · tutorial replay', 'sy'], [4, 0, 'OS-Genesis', '2024-12 · explore, reverse', 'sy'],
    [0, 1, 'Jedi', '2025-05 · UI decomposition', 'gr'], [1, 1, 'UI-TARS', '2025-01 · native agent', 'hu'],
    [1, 2, 'UI-TARS-2', '2025-09 · data flywheel', 'both'], [2, 2, 'OpenCUA', '2025-08 · reflective CoT', 'hu'],
    [1, 3, 'EvoCUA', '2026-01 · task + validator', 'en'],
    [2, 4, 'CUA-Gym', '2026-05 · split make · judge', 'en'], [3, 4, 'ProCUA-SFT', '2026-06 · fully synthetic', 'sy']].map((a) => nd.apply(null, a)).join('');
  s += [['ScaleCUA (THUDM)', '24K+ verified tasks'], ['Qwen-CUA', '~40K verified tasks'], ['WildAWM', 'env quality gate'], ['NorthCUA', 'Experience Flywheel'], ['CUA-Master', 'tutorial video seeds']]
    .map((c, i) => B(30 + i * 326, CY, 300, 50, ST.c[0], ST.c[1], 10, 1) + T(180 + i * 326, CY + 22, c[0], { z: 18, b: 800, c: 'mute' }) + T(180 + i * 326, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const lab = (x, y, lines, a) => lines.map((t, i) => T(x, y + i * 19, t, { a, z: 16, b: 600 })).join('');
  const src = (x, y, lines) => lines.map((t, i) => T(x, y + i * 19, t, { a: 'start', z: 16, b: 600, c: 'mute' })).join('');
  const E = (x1, y1, x2, y2, c, dash) => AR(x1, y1, x2, y2, c, 2.5, dash);
  const e = src(C[0], 14, ['source: external · open VLM', 'grounding gap · no desktop data'])
    + src(C[3], 14, ['source: external ·', 'cost of human trajectories']) + src(C[4], 14, ['source: external · preset', 'task diversity · quality'])
    /* 1 OS-Atlas → Jedi */
    + E(C[0] + 60, RY[0] + H, C[0] + 60, RY[1] - 2, 'var(--mute)') + lab(C[0] + 72, RY[0] + H + 17, ['short web-based references ·', 'ScreenSpot saturated (~90%)'], 'start')
    /* 2 OS-Atlas ⇢ Aguvis */
    + E(C[0] + W, RY[0] + 28, C[1] - 2, RY[0] + 28, NEW, 1) + src(C[1] + 4, 14, ['← grounding only ·', 'GPT-4o planner plans'])
    /* 3 Aguvis ⇢ UI-TARS */
    + E(C[1] + 210, RY[0] + H, C[1] + 210, RY[1] - 2, NEW, 1) + lab(C[1] + 198, RY[0] + H + 17, ['back-annotated thoughts ·', 'error-free trajs only'], 'end')
    /* 4 UI-TARS → UI-TARS-2 */
    + E(C[1] + 210, RY[1] + H, C[1] + 210, RY[2] - 2, NEW) + lab(C[1] + 198, RY[1] + H + 17, ['post-hoc fixes offline ·', 'RL left for later'], 'end')
    /* 5 Aguvis → OpenCUA */
    + E(C[1] + W, RY[0] + 44, C[2] + 70, RY[2] - 2, NEW) + lab(C[2] + 70, RY[1] + 14, ['no reflection in CoT ·', 'no state awareness'], 'start')
    /* 6 AgentTrek ⇢ OpenCUA */
    + E(C[3] + 60, RY[0] + H, C[2] + 210, RY[2] - 2, NEW, 1) + lab(C[3] + 40, RY[1] + 14, ['web only (127 sites) ·', 'no desktop trajectories'], 'start')
    /* 7 OpenCUA → ProCUA-SFT */
    + E(C[2] + W, RY[2] + 40, C[3] + 60, RY[4] - 2, INK) + lab(C[3] + 30, RY[3] + 14, ['human-label scale limit ·', 'mostly single-app demos'], 'start')
    /* 8 OS-Genesis ⇢ ProCUA-SFT */
    + E(C[4] + 130, RY[0] + H, C[3] + 220, RY[4] - 2, INK, 1) + lab(C[4] + 60, RY[2] + 14, ['other fix, same problem ·', 'not cited'], 'start')
    /* 9 UI-TARS-2 ⇢ EvoCUA */
    + E(C[1] + 130, RY[2] + H, C[1] + 130, RY[3] - 2, BLUE, 1) + lab(C[1] + 118, RY[2] + H + 17, ['GUI-General reward is', 'a VLM ORM (F1 83.8)'], 'end')
    /* 10 OpenCUA ⇢ EvoCUA */
    + E(C[2] + 30, RY[2] + H, C[1] + W - 20, RY[3] - 2, BLUE, 1) + lab(C[2] + 44, RY[2] + H + 20, ['imitates static demos'], 'start')
    /* 11 EvoCUA → CUA-Gym */
    + E(C[1] + W, RY[3] + 40, C[2] + 50, RY[4] - 2, BLUE) + lab(C[1] + W - 10, RY[4] + 22, ['narrow app range ·', 'env scaling next'], 'end')
    /* 12 OpenCUA → CUA-Gym */
    + E(C[2] + 200, RY[2] + H, C[2] + 200, RY[4] - 2, BLUE) + lab(C[2] + 188, RY[3] + 20, ['imitation only ·', 'no outcome reward'], 'end');
  const LG = [['gr', 'Grounding corpus'], ['hu', 'Human demos · labels'], ['sy', 'Human-free synthesis'], ['en', 'Env · verifier synthesis']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 230, y = Math.floor(i / 2) * 36; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6) + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + L(0, 88, 40, 88, 'stroke:var(--mute);stroke-width:2.5;stroke-dasharray:8 6') + T(50, 94, 'Dashed: paper does not name the prior data', { a: 'start', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'GUI data grew in four branches,\nthen **to env · verifier synthesis**', short: 'Lineage map',
    cues: [cue('How to read', 'Labels are the previous data’s remaining limits; "source: external" means the problem came from outside the previous data. UI-TARS-2, with a double border, spans two branches')],
    foot: foot('Label sources: Jedi §1, Aguvis §1, UI-TARS §4.4 · §4.5, UI-TARS-2 §2.4, OpenCUA §1 · §5 · Table 2, ProCUA-SFT §1, EvoCUA §1, CUA-Gym §1 · §5. Dashed links 2 · 3 · 6 · 9 · 10 connect in content, but the paper does not name the prior data directly. The move to env · verifier synthesis came in 2026.'),
    body: svg(1330, 192, 470, 110, G(.1, lg)) + svg(120, 312, 1680, 630, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 66)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:216px;height:226px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 232, w - 104, 19, ex, 'b5')
    + inner(30, 464, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Axes ① problem side', short: 'Axes: problem',
    title: 'Problem-side axes: unified observation · action,\ntask source, **environment scale**',
    cues: [cue('Reading the axis band', 'The six-cell band at the top right of data slides shows the six axes on this and the next slide, with only the axes that dataset pushed in green')],
    body: axCard(120, 540, 0, 'What it sees, and what it calls actions', 'HTML · a11y tree text<br>→ <b>one screenshot</b><br>tap · click · press<br>→ <b>one click(x, y)</b>', 'Where they compete: pooling data across platforms', .2)
      + axCard(690, 540, 1, 'Where do tasks come from?', '<b>Written by people</b><br><b>Tutorials</b>: steps in web docs<br><b>Explore, then reverse</b>: observed transitions<br><b>Env specs</b>: desktops with real documents', 'Where they compete: diverse yet executable', .32)
      + axCard(1260, 540, 5, 'How many VMs and apps run and reset together?', 'Thousands of VMs (UI-TARS-2)<br>16 desktop apps + 94 mock web apps (CUA-Gym)', 'Where they compete: RL throughput and app range', .44) });
  slides.push({ part: 'p1', sub: 'Axes ② training side', short: 'Axes: training',
    title: 'Training-side axes: trajectory maker,\nverification, **reasoning annotation**',
    cues: [],
    body: axCard(120, 540, 2, 'Who makes the trajectories?', '<b>Humans</b>: demos · labels<br><b>Teacher models</b>: rollouts of GPT-4o · Kimi-K2.5<br><b>Current policy</b>: rollouts of the model in training', 'Where they compete: cost and distribution match', .2)
      + axCard(690, 540, 3, 'What judges success?', 'VLM judge (screen)<br>trajectory reward model (1–5)<br>execution state checker (code)', 'Where they compete: reward reliability', .32)
      + axCard(1260, 540, 4, 'Is a thought attached to each action?', 'inner monologue (Aguvis)<br>→ reflective long CoT (OpenCUA)<br>→ think-aloud (UI-TARS-2)', 'Where they compete: how much error recovery is captured', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, 'GUI datasets changed different pipeline cells,\nfrom **screen and task sources to checks and envs**', 'Pipeline map');

/* ---------- PART 2 grounding 코퍼스 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'The grounding branch widened\n**screen collection and action format**', 'Grounding map');
/* 논문마다 첫 장(변화 장) 위쪽에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'OS-Atlas: what changed', short: 'OS-Atlas change', ax: [0, 5], bh: 170,
  title: 'OS-Atlas took web- and mobile-heavy grounding\n**to desktops** and unified action names',
  why: 'Open VLM agents trail commercial models like GPT-4o in grounding and OOD settings. Public grounding corpora cluster on web and mobile with almost no desktop screenshots, and datasets name the same action differently (tap · click), so mixing them hurts',
  key: 'GUIs follow the same design principles across platforms, so large-scale grounding pretraining that covers desktops, plus unified action names, was seen as what decides OOD generalization',
  head: 'How to build grounding data that covers desktops?',
  left: ['Source: web · mobile grounding (SeeClick etc.)', ln(22, 60, 640, 20, '<b>Screenshots</b>: web pages · mobile screens', 'b5') + ln(22, 108, 640, 20, '<b>Action names</b>: tap · click · press per dataset', 'b5')
    + ln(22, 190, 640, 21, 'almost no desktop screens', 'b8 am')],
  op: 'synthesis toolkit for 5 platforms + action types 17 → 10', metric: 'OSWorld, fixed planner', B: [9.21, '9.21 (SeeClick)'], A: [14.63, '14.63'], keep: 'GPT-4o planner fixed, only the grounding model swapped (human 72.36)', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['OS-Atlas sample (desktop)', scrAt(22, 52, { hit: 'save' }) + ln(346, 64, 330, 19, '<b>Instruction</b>: "Save button"', 'b5') + code(346, 112, 330, ['click(240, 162)'], 18)
    + ln(346, 186, 330, 19, 'mobile tap is also written as click', 'b8 g')],
  foot: foot(pp('atlas') + ' Abstract · §1 · §3 · §5.3. Screen and coordinates are illustrative. Bars: the OSWorld comparison under the build-slide ④. Bars start at 0.') });
{
  const bars = vbars([['Qwen2-VL-7B', 42.89, 'var(--soft2)', '42.89'], ['OS-Atlas-Base-7B', 82.47, NEW, '82.47', 'g']], 0, 1.6, 120, 330, 200, 200);
  slides.push({ part: 'p2', sub: 'OS-Atlas: build', short: 'OS-Atlas build', ax: [0, 5],
    title: 'No desktop grounding, so it was synthesized;\nthe same 7B hit **82.47 on ScreenSpot**',
    cues: [],
    foot: foot(pp('atlas') + ' Abstract · §4.2 Table 2 · §4.3 Table 3 · §5.3. ScreenSpot is the average of the standard setting without a planner. Ablations removing pretraining or action unification have numbers only in Figs. 4 · 5.'),
    body: flowCard([['per-platform synthesis toolkit', 'Windows · Linux · MacOS · Android · web'], ['collect screenshots and element positions', '', 1], ['pair elements with instructions', 'grounding examples', 1], ['over 13M GUI elements', 'largest open cross-platform grounding corpus']])
      + proof(800, '④ Controlled comparison: + grounding pretraining only', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'Same Qwen2-VL-7B. On OSWorld with a fixed GPT-4o planner, swapping grounding: SeeClick 9.21 → OS-Atlas-Base-7B 14.63 (human 72.36)', 'b5 m'))
      + tail5(768, 172, 'No limitations section. The paper notes ScreenSpot poorly captures data-scale effects, calling for harder benchmarks and metrics. There is no desktop agent fine-tuning data (web 7k, desktop 0), and planning is left to a GPT-4o planner, so OSWorld 14.63 is far below humans',
        'judge grounding data not only by ScreenSpot but by agent tasks with a fixed planner') });
}
chg({ part: 'p2', sub: 'Jedi: what changed', short: 'Jedi change', ax: [0, 1], bh: 170,
  title: 'Jedi turned short-reference grounding into\n**layout and fine-grained instructions**',
  why: 'Web-structure data like OS-Atlas gives only coarse element recognition, and benchmarks use short referring expressions, so ScreenSpot-v2 saturated near 90%. Fine operations like sliders or character-level selection are missing, and human-labeled data (Aguvis, UI-TARS) is costly to scale',
  key: 'Splitting grounding into icons, components and layout and synthesizing each scales data with fine operations and layout understanding, and mixing them was seen to generalize compositionally to new interfaces',
  head: 'How to teach grounding beyond short references?',
  left: ['OS-Atlas sample', scrAt(22, 52, { hit: 'save' }) + ln(346, 64, 320, 19, '<b>Instruction</b>: "Save button"', 'b5') + code(346, 112, 320, ['click(240, 162)'], 18)
    + ln(346, 186, 320, 19, 'only the element name matters', 'b8 am')],
  op: 'decompose into icons · components · layout, then synthesize', metric: 'OSWorld, fixed planner', B: [17.0, '17.0 (Aguvis-72B)'], A: [27.0, '27.0 (Jedi-7B)'], keep: 'GPT-4o planner fixed, only the grounding model swapped (sizes differ)', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Jedi sample', scrAt(22, 52, { sld: .3, drag: .7 }) + ln(346, 52, 340, 18, '<b>Layout</b>: "button right of Apply" → click(240, 162)', 'b5')
    + ln(346, 120, 340, 18, '<b>Fine</b>: "font size to 70%" → drag(175, 107 → 235, 107)', 'b5') + ln(346, 196, 340, 18, 'instructions carry layout and continuous values', 'b8 g')],
  foot: foot(pp('jedi') + ' Abstract · §1 · §2.2. Instructions and coordinates are illustrative. Bars: same values as the build slide; the Before bar is Aguvis-72B, not OS-Atlas. Bars start at 0.') });
{
  const hb = hbar(0, 0, 250, 560, 'GPT-4o alone', 5 / 51, '5.0', 'var(--soft2)') + hbar(0, 44, 250, 560, '+ Aguvis-72B', 17 / 51, '17.0', 'var(--soft2)') + hbar(0, 88, 250, 560, '+ Jedi-7B', 27 / 51, '27.0', NEW, 1)
    + hbar(0, 146, 250, 560, 'o3 alone', 23 / 51, '23.0', 'var(--soft2)') + hbar(0, 190, 250, 560, '+ Jedi-7B', 1, '51.0', NEW, 1);
  slides.push({ part: 'p2', sub: 'Jedi: build', short: 'Jedi build', ax: [0, 1],
    title: 'Models learned only short references; UI synthesis\nlifted **OSWorld from 5.0 to 27.0**',
    cues: [],
    foot: foot(pp('jedi') + ' Abstract · §3.1 Table 5 · §3.2 Table 6 · §4.2 · §7. 27.0 is a 4-run average. Bars are proportional with 51 as the end.'),
    body: flowCard([['split the task into three views', 'icons · components · layout'], ['synthesize per view', 'code rendering · reverse engineering · design files', 1], ['train on the mix', 'Jedi: 4M examples', 1], ['evaluate on OSWorld-G', '564 precise annotations']])
      + proof(800, '④ Controlled comparison: fixed planner, grounding swapped', sv(40, 80, 920, 240, hb)
        + inner(40, 326, 920, 18, 'Scores on OSWorld. Same backbone: Qwen2.5-VL-7B’s OSWorld-G 31.4 becomes 54.1 with Jedi-7B. Growing data from 10% to 100% shows no saturation', 'b5 m'))
      + tail5(768, 172, 'Refusing infeasible instructions remains hard (OSWorld-G refusal items: Jedi-7B 7.4, Qwen2.5-VL-7B 0.0). Extracting screenshots from web images and videos was left out due to resource limits, and agent performance relies on GPT-4o · o3 planners',
        'if a general model’s GUI performance is low, keep a planner and strengthen grounding-specific data first') });
}

/* ---------- PART 3 사람 시연 · 주석 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The human-demo branch added **reasoning notes**\nto trajectories and trained on fix pairs', 'Demo map');
chg({ part: 'p3', sub: 'Aguvis: what changed', short: 'Aguvis change', ax: [0, 4], bh: 170,
  title: 'Aguvis replaced HTML · a11y tree inputs\nwith **screenshots and inner monologue**',
  why: 'Existing agents rely on HTML · a11y tree text, so observations exceed 4K tokens, and action spaces differ by platform, blocking joint training. Grounding models leave planning to commercial LLMs (the paper names UGround · OmniParser; OS-Atlas also uses a GPT-4o planner) and emit only low-level actions without reasoning',
  key: 'Unifying observations as one screenshot and actions as pyautogui lets per-platform data be pooled, and planning was seen to be learned only with a predictive inner monologue before each action, not a post-hoc explanation',
  head: 'How to plan from the screen alone, without text?',
  left: ['Source: text-observation agent trajectories', code(22, 56, 640, ['&lt;input type="checkbox" id="dark"&gt;', '&lt;button id="save"&gt;Save&lt;/button&gt;', '… (over 4K tokens)', 'action: click(id="save")'], 18)
    + ln(22, 222, 640, 20, 'actions only, no reasoning', 'b8 am')],
  op: 'screenshot + pyautogui + inner monologue', metric: 'AndroidControl Low step SR, 7B', B: [69.1, '69.1 (removed)'], A: [80.5, '80.5'], keep: 'Aguvis-7B training data with only the monologue removed', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['One step of an Aguvis trajectory', scrAt(22, 52, { hit: 'tog' }) + code(346, 52, 340, ['thought: dark mode', 'comes first', 'pyautogui.click(254, 66)'], 18)
    + ln(346, 196, 340, 18, 'a thought predicting the next action', 'b8 g')],
  foot: foot(pp('aguvis') + ' §1 · §2.2 · §2.3. Thoughts and coordinates are illustrative. Bars: same values as the build slide; the Before bar is Aguvis data without monologue, not text-observation traces. Bars start at 0.') });
{
  const tb = mtab([['Metric (Aguvis-7B)', 'Full', 'No monologue'], ['AndroidControl Low step SR', '80.5', '69.1'], ['ScreenSpot', '84.4', '79.3']], [0, 520, 680], 920, (i, j) => i > 0 && j === 1);
  slides.push({ part: 'p3', sub: 'Aguvis: build', short: 'Aguvis build', ax: [0, 4],
    title: 'Monologue was added to reasoning-free trajs;\nremoving it **drops 80.5 to 69.1**',
    cues: [],
    foot: foot(pp('aguvis') + ' §2.3 · §4.2 Table 6 · §4.3 Table 7 · Table 8 · §4.5 · Appendix Table 10 · 11. The platform-pooling ablation (web+mobile 58.5 vs web only 53.1) also differs in trajectory count (35K vs 6K), so it is not controlled.'),
    body: flowCard([['pool public grounding data', 'grounding split 1.036M'], ['pool public trajectory data', 'web · mobile planning split 35K'], ['GPT-4o writes a monologue per step', 'written from gold actions · 86.7% human agreement', 1], ['2-stage training: grounding → planning', '', 1]])
      + proof(800, '④ Controlled comparison: monologue removed from data', sv(40, 90, 920, 160, tb))
      + tail5(768, 172, 'Of 50 ScreenSpot errors, 40% are ambiguous instructions and 60% grounding errors, and the model cannot refuse when unclear. Trajectories are web and mobile only, so Aguvis-72B alone scores 10.26% on OSWorld, and monologues were made by GPT-4o from gold actions',
        'train GUI trajectories with reasoning before each action') });
}
chg({ part: 'p3', sub: 'UI-TARS: what changed', short: 'UI-TARS change', ax: [0, 2, 4], bh: 170,
  title: 'UI-TARS replaced GPT-4o frameworks with one\n**model emitting thoughts and actions**',
  why: 'Agents wrapped commercial models in prompt workflows that broke on new tasks and could not learn from experience (external). Thoughts back-annotated from gold actions give causal false positives (the paper names ActRe), and error-free offline data cannot teach recovery',
  key: 'A native agent’s ability is set by data, so it needs perception, unified-action and System-2 thought data, plus repeatedly collected pairs of its own errors and corrections from hundreds of VMs',
  head: 'How can one model see, think and act without a framework?',
  left: ['Source: framework agents', ln(22, 60, 640, 20, '<b>Planning</b>: GPT-4o + expert prompts', 'b5') + ln(22, 108, 640, 20, '<b>Actions</b>: a separate grounding model', 'b5') + ln(22, 156, 640, 20, '<b>Training data</b>: error-free demos', 'b5')
    + ln(22, 222, 640, 20, 'breaks when tasks or screens change', 'b8 am')],
  op: 'one model: thought + action, pairs from own errors', metric: 'OSWorld, same 72B', B: [18.8, '18.8 (SFT)'], A: [22.7, '22.7 (+ DPO)'], keep: 'same SFT model, only the reflection DPO stage added', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['UI-TARS reflection sample', scrAt(22, 52, { dark: true, hit: 'save' }) + code(346, 52, 340, ['error step: click(150, 162)', 'fix thought: only applied;', 'must press Save', 'fix step: click(240, 162)'], 18)
    + ln(346, 210, 340, 18, 'its own mistake paired with the fix', 'b8 g')],
  foot: foot(pp('tars') + ' Abstract · §1 · §2.2 · §4.4 · §4.5. Thoughts and coordinates are illustrative. Bars: build-slide 72B (7B 17.7 → 18.7); the Before bar is the same model after SFT only, not a framework agent. Bars start at 0.') });
{
  const C4 = [['Perception', 'element descriptions · captions · state transitions in screenshots'], ['Unified action traces', 'large-scale trajectories in a shared action space'], ['System-2 thought', 'task decomposition · reflection · milestone recognition'], ['Online reflection', 'collected, filtered, corrected on hundreds of VMs']];
  slides.push({ part: 'p3', sub: 'UI-TARS: data', short: 'UI-TARS data', ax: [0, 2, 4],
    title: 'UI-TARS gathered four kinds of data and\n**kept growing the last via a VM loop**',
    cues: [cue('Scale', 'All three training stages total about 50B tokens; amounts per data kind are not disclosed')],
    foot: foot(pp('tars') + ' §4.1 ~ §4.5 · §4.6.'),
    body: C4.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 400, h: 300, d: .2 + i * .1, cls: i === 3 ? 'gl' : '', head: c[0] }, inner(30, 100, 340, 20, c[1], 'b5'))).join('')
      + cardS({ x: 120, y: 672, w: 1680, h: 268, d: .6, cls: 'gl', head: 'Online reflection loop' }, sv(60, 96, 1560, 120,
        [['collect trajs on VMs', 0], ['filter: rules · VLM · humans', 1], ['humans fix error steps', 1], ['train on pairs (DPO)', 1], ['collect again next round', 0]]
          .map((b, i) => B(i * 316, 20, 280, 64, b[1] ? NEW : 'var(--soft2)', b[1] ? 'var(--gs)' : 'var(--soft)', 8) + T(i * 316 + 140, 58, b[0], { z: 19, b: 800, c: b[1] ? 'g' : 'ink' }) + (i < 4 ? AR(i * 316 + 282, 52, i * 316 + 314, 52, 'var(--mute)', 2.5) : '')).join(''))) });
}
{
  const bars = vbars([['72B SFT', 18.8, 'var(--soft2)', '18.8'], ['72B DPO', 22.7, NEW, '22.7', 'g'], ['7B SFT', 17.7, 'var(--soft2)', '17.7'], ['7B DPO', 18.7, NEW, '18.7', 'g']], 10, 10, 60, 220, 150, 200);
  slides.push({ part: 'p3', sub: 'UI-TARS: build', short: 'UI-TARS build', ax: [0, 2, 4],
    title: 'No error recovery, so fix pairs went to DPO;\n**72B rose from 18.8 to 22.7**',
    cues: [],
    foot: foot(pp('tars') + ' §1 · §5.4 Table 9 · §5.5 · §6. OSWorld at 15 steps. Bars start at 10.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'Headline (not controlled)' }, stat(40, 90, 580, '24.6', 'UI-TARS-72B-DPO OSWorld (50 steps)', true) + stat(40, 220, 580, '46.6', 'UI-TARS-72B-SFT AndroidWorld') + inner(40, 340, 580, 18, 'Compare: Claude Computer-Use OSWorld 14.9 (15 steps)', 'b5 m'))
      + proof(800, '④ Controlled comparison: + reflection DPO only (OSWorld)', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'Same SFT model. No separate ablations of perception, action-trace or thought data', 'b5 m'))
      + tail5(768, 172, 'With a single sample, System-2 thought is slightly below System-1 and leads only at BoN 16 · 64, so the authors name reinforced fine-tuning as the next direction. Reflection data needs humans to find and fix error steps, and the conclusion leaves active and lifelong learning to future work',
        'if error recovery is weak, build fix pairs from the model’s own failed trajectories and train on preferences') });
}
chg({ part: 'p3', sub: 'OpenCUA: what changed', short: 'OpenCUA change', ax: [2, 4], bh: 170,
  title: 'OpenCUA replaced Aguvis-style CoT with\n**reflective long CoT**',
  why: 'Public GUI data stays in one area: grounding (Jedi etc.), mobile or web (AgentTrek etc.), and there is no open infrastructure for collecting human demos at scale. Even its own data, trained as state-action pairs only, reaches just 4.4% on OSWorld with 27K trajectories',
  key: 'State-action pairs gain little from scale; scale pays off only with reflective long CoT carrying state-change awareness, reflection and planning per step. Aguvis-style CoT lacks this reflection',
  head: 'How to get scale benefits from human desktop demos?',
  left: ['One step of an Aguvis trajectory', code(22, 56, 640, ['thought: turn on dark mode first', 'click(254, 66)'], 19) + ln(22, 186, 640, 20, 'does not look back at the last result', 'b8 am')],
  op: 'human demos on 3 OSes + L3 → L2 → L1 CoT', metric: 'OSWorld, same 7B', B: [11.5, '11.5 (Aguvis CoT)'], A: [15.3, '15.3'], keep: 'same Qwen2-VL-7B · same traces (Win · Mac 14K + Ubuntu 3K)', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['One AgentNet step', ln(22, 56, 660, 18, '<b>L3 observe</b>: screen dark, Save button unchanged', 'b5') + ln(22, 104, 660, 18, '<b>L2 think</b>: last click only applied; must save', 'b5')
    + ln(22, 152, 660, 18, '<b>L1 act</b>: click(240, 162)', 'b5') + ln(22, 210, 660, 19, 'state awareness and reflection before acting', 'b8 g')],
  foot: foot(pp('cua') + ' Abstract · §1 · §3 · §3.1. L3 observation · L2 reflection and planning · L1 action is the hierarchy in the paper’s §3.1. Contents are illustrative. Bars: same values as the build slide (L2 only 13.1). Bars start at 0.') });
{
  const bars = vbars([['Aguvis-style CoT', 11.5, 'var(--soft2)', '11.5'], ['L2 only', 13.1, 'var(--soft2)', '13.1'], ['reflective long CoT', 15.3, NEW, '15.3', 'g']], 8, 18, 80, 280, 180, 200);
  slides.push({ part: 'p3', sub: 'OpenCUA: build', short: 'OpenCUA build', ax: [2, 4],
    title: 'Actions alone gave 4.4%, so reflective CoT was added;\nsame setup: **11.5 rose to 15.3**',
    cues: [],
    foot: foot(pp('cua') + ' Abstract · §2.3 · §3.3 · §5 Table 6 · Appendix A. 22,625 = Windows 12K · macOS 5K · Ubuntu 5K (§2.3; the ProCUA paper writes 22.5K). Bars start at 8. The Pass@n comparison uses OpenCUA-Qwen2-7B.'),
    body: flowCard([['human demo collection tool', 'Windows · macOS · Ubuntu'], ['AgentNet: 22,625 tasks', '200+ apps · websites', 1], ['demos into state-action pairs', ''], ['synthesize reflective long CoT', 'L3 observe → L2 reflect · plan → L1 act', 1]])
      + proof(800, '④ Controlled comparison: same 7B · trajs, CoT differs', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'OSWorld, Qwen2-VL-7B, Win · Mac 14K + Ubuntu 3K. Headline: OpenCUA-72B OSWorld-Verified 45.0% (Pass@1, best open model then). This 72B recipe also mixed in real-environment rollouts', 'b5 m'))
      + tail5(768, 172, 'Data scale is bound by human annotation effort, annotators may not use the most efficient methods such as shortcuts or scripts, and consent collection introduces selection bias. The large Pass@1–Pass@16 gap (15 steps: 16.9 → 34.6) shows sensitivity to initial conditions',
        'when using human demos, train with CoT carrying reflection and planning for each action') });
}
chg({ part: 'p3', sub: 'UI-TARS-2: what changed', short: 'UI-TARS-2 change', ax: [2, 4, 5], bh: 170,
  title: 'UI-TARS-2 replaced post-hoc error fixes\nwith **think-aloud, on-policy labels**',
  why: 'UI-TARS’s post-hoc fixes are offline, exposing weaknesses only after failure, and inefficient; public data runs out fast (especially Chinese apps); action data without reasoning teaches surface mimicry. Multi-turn RL, UI-TARS’s future work, is unstable with sparse rewards, and GUI alone cannot do file or terminal work',
  key: 'Data should grow with the model. Re-routing the latest model’s trajectories to SFT or CT by verification result, topped up with on-policy labels and verifiable RL tasks, keeps data from running out',
  head: 'How to match human supervision to the model’s current distribution?',
  left: ['UI-TARS reflection data', ln(22, 60, 640, 20, '<b>Order</b>: after the agent runs to the end', 'b5') + ln(22, 108, 640, 20, 'humans find and fix the error step', 'b5')
    + ln(22, 190, 640, 20, 'offline: weaknesses show only after failure', 'b8 am')],
  op: 'speak thoughts while working · fix model proposals on the spot',
  right: ['Two UI-TARS-2 annotation types', ln(22, 56, 660, 19, '<b>think-aloud (for CT)</b>: people voice their thoughts as they work', 'b5')
    + ln(22, 120, 660, 19, '<b>interactive (for SFT)</b>: people accept or fix the model’s proposals', 'b5') + ln(22, 204, 660, 19, 'all supervision is on-policy', 'b8 g')],
  foot: foot(pp('tars2') + ' Abstract · §1 · §2.4.1 · §2.4.2. The paper says adding reasoning post hoc to recorded actions did not work (a pilot without numbers).') });
{
  const box = (x, y, w, t, sub, c, f, tc) => B(x, y, w, 70, c, f, 10) + T(x + w / 2, y + (sub ? 30 : 42), t, { z: 20, b: 800, c: tc || 'ink' }) + (sub ? T(x + w / 2, y + 56, sub, { z: 16, b: 500, c: 'mute' }) : '');
  const fw = box(0, 0, 300, 'CT (continual pre-training)', '', 'var(--soft2)', 'var(--soft)') + AR(300, 35, 360, 35, 'var(--mute)', 2.5)
    + box(362, 0, 220, 'SFT', '', NEW, 'var(--gs)', 'g') + AR(582, 35, 642, 35, 'var(--mute)', 2.5) + box(644, 0, 260, 'multi-turn RL', '', BLUE, 'var(--bs)', 'blue')
    + AR(774, 70, 774, 196, 'var(--mute)', 2.5) + box(644, 198, 330, 'latest model makes new trajs', '', 'var(--soft2)', 'var(--soft)')
    + box(330, 198, 260, 'V(s) = 1 → SFT', 'passed verification', NEW, 'var(--gs)', 'g') + box(0, 198, 280, 'V(s) = 0 → CT', 'failures are kept too', 'var(--soft2)', 'var(--soft)')
    + AR(644, 233, 592, 233, NEW, 2.5)
    + L(700, 268, 700, 300, 'stroke:var(--mute);stroke-width:2.5') + L(700, 300, 140, 300, 'stroke:var(--mute);stroke-width:2.5') + AR(140, 300, 140, 270, 'var(--mute)', 2.5)
    + AR(460, 198, 472, 72, NEW, 2) + AR(140, 198, 150, 72, 'var(--mute)', 2);
  slides.push({ part: 'p3', sub: 'UI-TARS-2: flywheel', short: 'UI-TARS-2 flywheel', ax: [2, 4, 5],
    title: 'Trajectories from the GUI-SDK env are reused,\n**split by verification into SFT · CT**',
    cues: [cue('Scale', 'Only "thousands of VMs" is stated; trajectory and task counts are not disclosed')],
    foot: foot(pp('tars2') + ' §2.2 · §2.3. The starting point is the Seed1.6 pretraining checkpoint. V(s) is the verification function value.'),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, cls: 'gl', head: 'Data flywheel (each round)' }, sv(40, 100, 980, 320, fw)
        + inner(40, 440, 980, 19, 'Trajectories from the latest RL model become next round’s CT · SFT data, so the model fills the volume human labels cannot', 'b5'))
      + cardS({ x: 1200, y: 352, w: 600, h: 588, d: .4, head: 'Hybrid GUI-SDK environment' },
        inner(36, 90, 528, 19, 'GUI and terminal <b>share a file system</b>, so files downloaded in the browser can be processed by shell commands right away', 'b5')
        + inner(36, 230, 528, 19, 'Thousands of VMs are pooled into one sandbox for RL rollouts', 'b5')
        + inner(36, 350, 528, 19, 'This answers ① on the previous slide ("GUI alone cannot do file or terminal work"), and the flywheel’s trajectories come from this environment', 'b5 m')) });
}
{
  const tb = mtab([['benchmark', 'Last SFT', 'After RL'], ['Online-Mind2Web', '83.7', '88.2'], ['OSWorld (outside focus)', '43.0', '47.5'], ['AndroidWorld', '64.6', '73.3']], [0, 360, 520], 600, (i, j) => i > 0 && j === 2);
  slides.push({ part: 'p3', sub: 'UI-TARS-2: build', short: 'UI-TARS-2 build', ax: [2, 4, 5],
    title: 'Static data ran out, so a flywheel and RL took over;\n**OSWorld also rose 43.0 → 47.5**',
    cues: [],
    foot: foot(pp('tars2') + ' §2.5 · §3.2 · Table 1 · §3.3. GUI-SDK comparison: BrowseComp-zh with SDK 50.5 · GUI only 32.1; BrowseComp-en 29.6 · 7.0.'),
    body: cardS({ x: 120, y: 352, w: 820, h: 400, d: .2, cls: 'gl', head: '④ Controlled comparison: last-round SFT vs after RL' }, sv(40, 84, 740, 200, tb)
        + inner(40, 300, 740, 18, 'No ablation of the flywheel itself (with vs without re-routing)', 'b5 m'))
      + cardS({ x: 960, y: 352, w: 840, h: 400, d: .35, head: 'RL worked with VLM rewards (conditional)' },
        inner(36, 84, 768, 19, 'GUI-General tasks, with no answers or check functions, were rewarded by UI-TARS-2 itself as a generative ORM. The ORM scores F1 83.8 on 300 human-labeled trajectories with a high false-positive rate, yet manual checks found no clear reward hacking', 'b5')
        + inner(36, 270, 768, 19, '<b>Caveat</b>: no controlled swap with a deterministic verifier on the same tasks, and reward hacking was judged by manual checks', 'b5 m'))
      + tail5(768, 172, 'No limitations section. The GUI-General reward is a VLM ORM with high false positives, RL tasks are mostly browser tasks (GUI-General, 690 sites), and trajectory and task counts are not disclosed',
        'do not discard generated trajectories; route them back into training stages by verification result') });
}

/* ---------- PART 4 사람 없는 궤적 합성 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The human-free branch replaced\n**task sources and trajectory making** without people', 'Synth map');
chg({ part: 'p4', sub: 'AgentTrek: what changed', short: 'AgentTrek change', ax: [1, 2, 3], bh: 170,
  title: 'AgentTrek replaced human-labeled trajectories\nwith **replays of web tutorials**',
  why: 'Trajectories with goals, observations, reasoning and grounded actions barely exist online, and existing methods rely on costly human labels that do not scale (external). Late-2024 training trajectory sets hold 80–2,482 items, none with intermediate reasoning',
  key: 'Web tutorials already hold step-by-step instructions, so turning them into task specs for a VLM agent to follow on the real web was seen to yield far more successful trajectories than giving only a goal',
  head: 'How to get trajectories at scale without human labels?',
  left: ['Source: human-labeled web trajectories', ln(22, 60, 640, 20, '<b>Scale</b>: RUSS 80 · WebLINX 969 · GUIAct 2,482', 'b5') + ln(22, 108, 640, 20, '<b>Collection</b>: people write and perform tasks', 'b5')
    + ln(22, 190, 640, 20, 'no intermediate reasoning; costly to scale', 'b8 am')],
  op: 'tutorial → step spec → VLM agent replays', metric: 'replay success, same 400 tasks', B: [15.78, '15.78% (goal only)'], A: [52, '52%'], keep: 'same 400 tasks · same replay agent, only the guidance differs', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['AgentTrek trajectory', ln(22, 56, 660, 18, '<b>Tutorial</b>: "In Settings, turn on dark mode and save"', 'b5') + ln(22, 100, 660, 18, '<b>Spec</b>: 1 open Settings · 2 toggle on · 3 save', 'b5')
    + ln(22, 144, 660, 18, '<b>Replay</b>: a VLM agent runs it on the real web', 'b5') + ln(22, 204, 660, 19, 'keep only trajectories a VLM evaluator passes', 'b8 g')],
  foot: foot(pp('trek') + ' Abstract · §1 · Table 1. Tutorial contents are illustrative. Bars: build-stage comparison from the build slide; the Before bar is replay with only the high-level goal, not human-annotated traces. Bars start at 0.') });
{
  const hb = hbar(0, 10, 230, 600, 'high-level goal only', .1578, '15.78% (63)', 'var(--soft2)') + hbar(0, 76, 230, 600, 'tutorial steps', .52, '52% (208)', NEW, 1);
  slides.push({ part: 'p4', sub: 'AgentTrek: build', short: 'AgentTrek build', ax: [1, 2, 3],
    title: 'Human labels were costly, so tutorials were replayed;\n**success rose from 15.78% to 52%**',
    cues: [],
    foot: foot(pp('trek') + ' Abstract · §2.2 Table 2 · §4 · Fig. 7 · Table 4. 400 tasks = 208 / 0.52. Scale is §4’s 10,398 successful trajectories (elsewhere the same paper says "nearly 5,000 verified trajectories").'),
    body: flowCard([['collect · filter tutorial-like text', 'classifier model'], ['convert into step-by-step task specs', '', 1], ['a VLM agent replays on the real web', '127 sites', 1], ['verify with a VLM evaluator', 'GPT-4o · 84.0% accuracy vs humans']])
      + proof(800, '④ Build-stage comparison: same 400 tasks, guidance differs', sv(40, 84, 920, 130, hb)
        + inner(40, 224, 920, 18, 'Training: all of AgentTrek gives MM-Mind2Web cross-domain step SR 45.0%, approaching 47.7% from the human-labeled Mind2Web train split (sizes not matched)', 'b5 m')
        + inner(40, 296, 920, 18, 'Headline: Qwen2.5-32B-Instruct + AgentTrek, WebArena 22.40%. $0.55 per high-quality trajectory', 'b5 m'))
      + tail5(768, 172, 'The authors leave adapting to website changes and going beyond the current 11 task categories to future work. Data is web only (127 sites), with no desktop trajectories, and the GPT-4o evaluator is 84.0% accurate',
        'rather than synthesizing trajectories from goals alone, first look for sources with step guidance') });
}
chg({ part: 'p4', sub: 'OS-Genesis: what changed', short: 'OS-Genesis change', ax: [1, 3], bh: 170,
  title: 'OS-Genesis replaced preset tasks with\n**tasks reverse-built after exploring**',
  why: 'Trajectories come from costly human labels or models running preset tasks (external). Preset high-level tasks cap diversity and scale and leave incomplete trajectories via mid-step errors and goal mismatch. The Task-Driven baseline gets 6.25% on AndroidWorld with 1K trajectories',
  key: 'Tasks set first diverge from the environment, so interacting first and building tasks backward from observed state transitions was seen to give executable, diverse tasks',
  head: 'How to get tasks that fit the environment?',
  left: ['Prior approach: run preset tasks', ln(22, 60, 640, 20, '<b>Task</b>: "Turn on high-contrast theme" (written first)', 'b5') + ln(22, 108, 640, 20, '<b>Run</b>: GPT-4o performs it on screen', 'b5')
    + ln(22, 190, 640, 20, 'fails midway if the app has no such option', 'b8 am')],
  op: 'explore → low-level instruction per transition → link high-level task', metric: 'AndroidWorld, same 7B', B: [6.25, '6.25% (Task-Driven)'], A: [17.41, '17.41%'], keep: 'same Qwen2-VL-7B · same trajectory count (1K) · GPT-4o execution', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['OS-Genesis task', scrAt(22, 52, { dark: true, hit: 'tog' }) + ln(346, 52, 340, 18, '<b>Observed</b>: click(254, 66) → screen darkens', 'b5')
    + ln(346, 118, 340, 18, '<b>low-level</b>: "Click the dark mode toggle"', 'b5') + ln(346, 166, 340, 18, '<b>high-level</b>: "Switch to dark mode"', 'b5')
    + ln(346, 220, 340, 18, 'built from a transition that happened', 'b8 g')],
  foot: foot(pp('gen') + ' Abstract · §1 · §3.2: each low-level task is linked to one high-level task likely to contain it. Task contents are illustrative. Bars: same values as the build slide (Self-Instruct 1.5K 9.82). Bars start at 0.') });
{
  const bars = vbars([['Task-Driven (1K)', 6.25, 'var(--soft2)', '6.25'], ['Self-Instruct (1.5K)', 9.82, 'var(--soft2)', '9.82'], ['OS-Genesis (1K)', 17.41, NEW, '17.41', 'g']], 0, 7.5, 60, 300, 200, 170);
  slides.push({ part: 'p4', sub: 'OS-Genesis: build', short: 'OS-Genesis build', ax: [1, 3],
    title: 'Preset tasks misfit, so tasks were reverse-built;\n**6.25% rose to 17.41%**',
    cues: [],
    foot: foot(pp('gen') + ' §3.2 · §3.3 · §4.2 Table 1 · §5.3 · §5.4 Fig. 7 · Fig. 8 · Limitations. 6.4 steps on average. TRM criteria are Completion · Coherence.'),
    body: flowCard([['explore without humans', 'collect (before, action, after) via CLICK · TYPE · SCROLL'], ['low-level instruction per transition', 'GPT-4o', 1], ['link one high-level task per low-level', '', 1], ['rerun high-level tasks · TRM weighting', '1–5 points; incomplete trajectories used too']])
      + proof(800, '④ Controlled comparison: same 7B · count, task source differs', sv(40, 70, 920, 230, bars)
        + inner(40, 290, 920, 18, 'Qwen2-VL-7B · GPT-4o runs · AndroidWorld. Conditional belief candidate: higher even than data from running 500 human-written AndroidControl tasks the same way (numbers only in Fig. 7). Against 1K human-collected trajectories it keeps only 80%+', 'b5 m'))
      + tail5(768, 172, 'Exploration, execution and the reward model all rely on GPT-4o (open VLMs cannot explore online). Successful trajectory counts are bound by the executor’s ability, performance saturates as data grows, and it stays at about 80% of human trajectories',
        'do not write tasks first; build them from transitions that actually happened in the environment') });
}
chg({ part: 'p4', sub: 'ProCUA-SFT: what changed', short: 'ProCUA change', ax: [1, 2], bh: 170,
  title: 'ProCUA-SFT replaced AgentNet human demos\nwith **precondition-checked tasks**',
  why: 'Continued training of UI-TARS-1.5-7B on AgentNet, the largest open human-demo set, lowers OSWorld. Causes: mostly single-app tasks (median 17 steps), no cross-app tasks, and label noise. LLM-written tasks point to missing files or apps and waste rollouts (same problem as OS-Genesis, not cited)',
  key: 'Quality is set by whether a task is actually doable on the current desktop and by the complexity of the real documents installed; one VLM doing generation, judging and execution removes the planner–executor capability gap',
  head: 'How to make desktop SFT trajectories without humans?',
  left: ['Source: AgentNet human demos (OpenCUA)', ln(22, 60, 640, 20, '<b>Tasks</b>: mostly single-app, median 17 steps', 'b5') + ln(22, 108, 640, 20, '<b>Labels</b>: crowd-sourced demos', 'b5')
    + ln(22, 190, 640, 20, 'no cross-app tasks', 'b8 am')],
  op: 'desktop with real docs + precondition check + one VLM', metric: 'OSWorld, 1-epoch continued', B: [10.0, '8~10 (AgentNet)'], A: [45.0, '45.0'], keep: 'UI-TARS-1.5-7B (26.3 at start), continued training in the same setup', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['ProCUA task', ln(22, 56, 660, 18, '<b>Desktop</b>: SpreadsheetBench sheets · Zenodo10K slides', 'b5') + ln(22, 100, 660, 18, '<b>Goal</b>: "Copy sales.xlsx totals to a table in report.pptx"', 'b5')
    + ln(22, 144, 660, 18, '<b>Precondition</b>: both files, Calc · Impress present → pass', 'b5') + ln(22, 204, 660, 19, 'one Kimi-K2.5 generates, judges and runs', 'b8 g')],
  foot: foot(pp('pro') + ' Abstract · §1 · §3 · §3.2 · §3.3 · §4 Fig. 2. File names are illustrative. Bars: same values as the belief slide (AgentNet bar at its best, 10.0). Bars start at 0.') });
/* 통념 반례 단독 장 */
{
  const bars = vbars([['UI-TARS-1.5-7B', 26.3, 'var(--soft2)', '26.3'], ['+ AgentNet', 10.0, SUB, '8~10', 'amber'], ['+ ProCUA', 45.0, NEW, '45.0', 'g']], 0, 6, 60, 260, 180, 330);
  slides.push({ part: 'p4', sub: 'ProCUA-SFT: belief and counterexample', short: 'ProCUA counterexample',
    title: 'Belief: human demos are the SFT ceiling →\nProCUA: in continued training **they cut 26.3% to 8–10%**',
    cues: [],
    foot: foot(pp('pro') + ' Abstract · §1 · §4 Fig. 2(a)(b) · §3.2 · ' + pp('gen') + ' §5.4 · ' + pp('trek') + ' Fig. 7 · ' + pp('cua') + ' §3. The AgentNet bar shows the maximum, 10.0. Scores are OSWorld.'),
    body: cardS({ x: 120, y: 352, w: 860, h: 588, d: .2, cls: 'gl', head: '④ Controlled comparison: +1 epoch, same setup' }, sv(40, 80, 780, 380, bars)
        + inner(40, 486, 780, 19, '<b class="g">So,</b> before adding human-demo SFT data to a model already GUI-trained, check transfer with a short continued run', 'b5'))
      + cardS({ x: 1000, y: 352, w: 800, h: 588, d: .35, head: 'Source of the belief, and caveats' },
        inner(36, 80, 728, 19, '<b>Belief</b>: OS-Genesis treats human data as the gold standard, and AgentTrek treats human-labeled Mind2Web as the bar to catch up to', 'b5')
        + inner(36, 180, 728, 19, '<b>Caveat 1</b>: hyperparameters match (32k packing · batch 512 · lr 2e-5), but 1 epoch is 750 steps for AgentNet vs about 4,800 for ProCUA. The paper only says ProCUA recovers the original 26.3% at similar steps', 'b5 m')
        + inner(36, 310, 728, 19, '<b>Caveat 2</b>: ProCUA seeds from OSWorld configs, and the authors cite its app distribution matching OSWorld as a reason for the gain', 'b5 m')
        + inner(36, 412, 728, 19, '<b>Same direction</b>: OpenCUA reports 4.4% with state-action only, without CoT', 'b5 m')) });
}
{
  const bars = vbars([['By action set', 24.9, 'var(--soft2)', '24.9'], ['No diversification', 27.3, 'var(--soft2)', '27.3'], ['App-combo round-robin', 30.9, NEW, '30.9', 'g']], 20, 12, 80, 280, 180, 200);
  slides.push({ part: 'p4', sub: 'ProCUA-SFT: build', short: 'ProCUA build', ax: [1, 2],
    title: 'Human demos hurt, so tasks were made on desktops;\napp-combo variety: **27.3 → 30.9**',
    cues: [],
    foot: foot(pp('pro') + ' Abstract · §3.2 · §3.3 · §4 Fig. 2(c) · §5.2 · §6. Bars start at 20. That part of ProCUA went into Nemotron 3 Nano Omni training is the authors’ statement.'),
    body: flowCard([['three seed sources', 'SpreadsheetBench 912 · Zenodo10K ~10K · OSWorld configs'], ['goal generation · precondition check', 'Kimi-K2.5', 1], ['the same model executes', 'self-marks success with terminate'], ['93K trajs → 3.1M step samples', '2,484 app combinations', 1]])
      + proof(800, '④ Controlled comparison: same 111,862-traj pool', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'Only sampling differs, about 700 steps each. The AgentNet comparison is on the previous slide', 'b5 m'))
      + tail5(768, 172, 'No limitations section. Success is only the executor’s own terminate mark, with no external verifier, and trajectories skew to single apps (LO Impress 13.3% · LO Calc 10.5% · Chrome 9.7%). The authors set a stronger VLM, more OS platforms and an external reward model as conditions for the next round',
        'check preconditions before rolling out synthetic tasks, and sample with balance across app combinations') });
}

/* ---------- PART 5 환경 · 검증기 합성 ---------- */
mapSlide(PMAPCFG, 'p5', 5, 'The env-and-verifier branch built **tasks with verifiers**\nto widen RL environments', 'Env map');
chg({ part: 'p5', sub: 'EvoCUA: what changed', short: 'EvoCUA change', ax: [1, 3, 5], bh: 190,
  title: 'EvoCUA replaced text-only tasks with\n**tasks paired with run validators**',
  why: 'UI-TARS-2’s GUI-General reward is a VLM judge with high false positives, and text-only tasks invite plausible plans even when infeasible (the paper cites reward hacking · imprecise signals, not UI-TARS-2). Imitating fixed data has diminishing returns (source: a general problem after UI-TARS-2 · OpenCUA)',
  key: 'Making task instructions together with executable validators and checking them in a real sandbox (generation-as-validation) removes reward ambiguity, and failed trajectories can become fix pairs at the error point',
  head: 'How to mass-produce tasks with unambiguous rewards?',
  left: ['Prior approach: text-only synthetic tasks', ln(22, 60, 640, 20, '<b>Task</b>: "Turn on high-contrast theme"', 'b5') + ln(22, 108, 640, 20, '<b>Judging</b>: natural-language criteria', 'b5')
    + ln(22, 190, 640, 20, 'plausible plans even without the option', 'b8 am')],
  op: 'generate task + validator together and test-run in a sandbox',
  right: ['EvoCUA task', ln(22, 56, 660, 19, '<b>Instruction</b>: "Turn on dark mode and save"', 'b5') + code(22, 100, 660, ['def validate(vm):', sp + 'return read_config(vm)["dark"] is True'], 18)
    + ln(22, 210, 660, 19, 'kept only if the validator really runs in a sandbox', 'b8 g')],
  foot: foot(pp('evo') + ' Abstract · §1 · §3. Validator code is illustrative.') });
{
  const inc = [['unified actions', 4.84], ['cold start', 2.62], ['RFT', 3.13], ['offline DPO', 3.21], ['one more round', 1.90]];
  const hb = inc.map((r, i) => hbar(0, i * 52, 230, 120, r[0], r[1], '+' + r[1].toFixed(2), r[0] === 'RFT' || r[0] === 'offline DPO' ? NEW : BLUE, r[0] === 'RFT' || r[0] === 'offline DPO')).join('');
  slides.push({ part: 'p5', sub: 'EvoCUA: build', short: 'EvoCUA build', ax: [1, 3, 5],
    title: 'Imitation stalled; verified experience was synthesized:\n**each added stage lifted OSWorld**',
    cues: [],
    foot: foot(pp('evo') + ' Abstract · §3.3 · §5.2 · §6.3.1 Table 3 · §6.4 Table 5 · §7 · §9. Stage total 15.70 = 4.84 + 2.62 + 3.13 + 3.21 + 1.90. UI-TARS-2 53.1 is EvoCUA’s figure (the UI-TARS-2 abstract says 47.5).'),
    body: flowCard([['task + validator synthesis engine', 'tens of thousands of verifiable tasks', 1], ['asynchronous sandbox rollouts', 'tens of thousands of trajectories'], ['successful trajectories → RFT', '', 1], ['failures → fix pairs at error point → DPO', 'step-level, offline', 1]])
      + proof(800, '④ Controlled comparison: same 32B, cumulative gain', sv(40, 78, 920, 260, hb)
        + inner(40, 336, 920, 18, 'OSWorld pp, Qwen3-VL-32B-Thinking. RFT alone on OpenCUA-72B: 20k +2.61 · 226k +6.79 · 1M +8.12. Headline: EvoCUA-32B OSWorld-Verified 56.7% (OpenCUA-72B 45.0, UI-TARS-2 53.1)', 'b5 m'))
      + tail5(768, 172, 'Online RL got only preliminary runs due to time, and the authors attribute the remaining gap to offline training on synthetic trajectories alone. Environment noise makes success rates fluctuate even with deterministic sampling, so they say future work should prioritize environment scaling; trajectories over 50 steps are rare',
        'with verifier-backed synthetic tasks, turn failed trajectories into fix pairs too') });
}
chg({ part: 'p5', sub: 'CUA-Gym: what changed', short: 'CUA-Gym change', ax: [3, 5], bh: 190,
  title: 'CUA-Gym replaced VLM-judged tasks with\n**tuples from split makers and judges**',
  why: 'One RLVR tuple (instruction, env state, reward function) takes hours by hand. Manual benchmarks cover few apps, VLM-judged data has noisy rewards, and supervised data like OpenCUA lacks outcome rewards for RL (CUA-Gym’s point, not in OpenCUA ⑤). Verifiable data like EvoCUA has a narrow app range',
  key: 'Splitting a Generator that builds states from a spec and a Discriminator that writes the reward function from the spec alone, iterating until the reward function tells initial from gold state by execution, scales tuples without reward hacking',
  head: 'How to make reliable-reward RL tuples across many apps?',
  left: ['Prior approach: VLM-judged tasks (Gym-Anything etc.)', ln(22, 60, 640, 20, '<b>Instruction</b>: "Turn on dark mode and save"', 'b5') + ln(22, 108, 640, 20, '<b>Judging</b>: a VLM looks at the last screenshot', 'b5')
    + ln(22, 190, 640, 20, 'success if only the screen changes', 'b8 am')],
  op: 'Generator makes states, Discriminator the reward',
  right: ['CUA-Gym tuple', ln(22, 52, 660, 18, '<b>Initial · gold state</b> (Generator): dark=false · dark=true', 'b5') + code(22, 92, 660, ['def reward(state):  # Discriminator', sp + 'return state.config["dark"] is True'], 18)
    + ln(22, 206, 660, 19, 'kept only if a run scores initial 0, gold 1', 'b8 g')],
  foot: foot(pp('gym') + ' Abstract · §1 · §2. The Discriminator writes the reward function from the task spec alone. States and code are illustrative.') });
{
  const tb = mtab([['Model', 'SFT warm-up', 'After RL'], ['Qwen3.5-35B-A3B', '54.5', '62.1'], ['Qwen3.5-397B-A17B', '62.2', '72.6'], ['WebArena (A3B)', '40.8', '44.5']], [0, 300, 480], 560, (i, j) => i > 0 && j === 2);
  slides.push({ part: 'p5', sub: 'CUA-Gym: build', short: 'CUA-Gym build', ax: [3, 5],
    title: 'Narrow verifiable data led to split making and judging;\none start: **more tuples, higher score**',
    cues: [],
    foot: foot(pp('gym') + ' Abstract · §3.1 · §4.1 Fig. 9 · §4.2 Fig. 10 · §6. OSWorld-Verified. RL set 10,858 tuples; SFT warm-up uses 3,578 Claude-Sonnet-4-6 rollouts.'),
    body: flowCard([['topic spec', ''], ['Generator: initial · gold states', '', 1], ['Discriminator: reward from spec only', 'repeat until a run tells the two states apart', 1], ['LLM majority vote · agent-rollout filter', '32,112 tuples · 110 envs (16 desktop + 94 mock web)']])
      + proof(800, '④ Controlled comparison: only GSPO tuple count differs', inner(40, 84, 920, 22, '1.4K &lt; 3K &lt; <b class="g">12K</b>; 12K is highest, with no sign of saturation', 'b5')
        + inner(40, 130, 920, 18, 'Same SFT start and hyperparameters. Numbers only in Fig. 9 (Qwen3.5-35B-A3B)', 'b5 m')
        + sv(40, 170, 560, 200, tb) + inner(640, 176, 300, 18, 'Env count was compared via SFT distillation, not RL. With 3K trajectories fixed, 10 → 80 envs is "modest"; at 80 envs, 3K → 6K is "substantially larger"', 'b5 m'))
      + tail5(768, 172, 'Rewards check only the final env state and miss the process, and reward hacking is reduced, not eliminated. Mock web apps do not reproduce auth, external integrations, latency or rare server errors, and large RL runs use one seed. The intro’s claim that trajectory volume cannot replace env diversity is not directly measured',
        'for RL data, have a different agent than the state maker write the reward function, and check it by execution') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['Data', 'Year', 'Branch', 'Focus axes', 'Source', 'Scale'];
  const cols = [200, 80, 170, 220, 560, 410];
  const A = [H, ['OS-Atlas', '2024', 'grounding', 'Action · Env', 'synthesis toolkit, 5 platforms', '13M+ GUI elements'],
    ['Jedi', '2025', 'grounding', 'Action · Task', 'code render · reverse eng. · design files', '4M examples'],
    ['Aguvis', '2024', 'Human demos', 'Action · Reason', 'pooled open data + GPT-4o monologue', 'grounding 1.036M · trajs 35K'],
    ['UI-TARS', '2025', 'Human demos', 'Action·Maker·Reason', 'perception · traces · online VM trajs', 'about 50B tokens'],
    ['OpenCUA', '2025', 'Human demos', 'Maker · Reason', 'human demos on 3 OSes + reflective CoT', '22,625 tasks'],
    ['UI-TARS-2', '2025', 'Human · Env', 'Maker · Reason · Env', 'flywheel · think-aloud · on-policy labels', 'thousands of VMs (count closed)']];
  slides.push({ part: 'p6', sub: 'Summary ① grounding · human demos', short: 'Summary ①', cues: [],
    title: 'The grounding and human-demo branches dug into\n**unified actions and reasoning labels**',
    foot: foot('AgentNet 22,625 tasks per OpenCUA §2.3. UI-TARS 50B tokens cover all three training stages.'),
    body: table(120, 352, cols, A, 76, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['AgentTrek', '2024', 'Synthetic', 'Task · Maker · Verify', 'replay of web tutorials', '10,398 successful trajs'],
    ['OS-Genesis', '2024', 'Synthetic', 'Task · Verify', 'explore, reverse-build + TRM weights', '1K trajs in tests (total n/a)'],
    ['ProCUA-SFT', '2026', 'Synthetic', 'Task · Maker', 'real-doc desktops · Kimi-K2.5', '93K trajs · 3.1M step samples'],
    ['EvoCUA', '2026', 'Env · verifier', 'Task · Verify · Env', 'task + validator synthesis · sandbox rollouts', 'tens of thousands of tasks'],
    ['CUA-Gym', '2026', 'Env · verifier', 'Verify · Env', 'split Generator · Discriminator', '32,112 tuples · 110 envs']];
  slides.push({ part: 'p6', sub: 'Summary ② synthesis · envs', short: 'Summary ②', cues: [],
    title: 'The synthesis and env branches dug into\n**task source and verification**',
    foot: foot('EvoCUA gives no exact task count, only "tens of thousands of instances" (§3.3).'),
    body: table(120, 352, cols, Bt, 84, 19, (i, j) => j === 3 && i > 0, .2) });
}
{
  const COL = ['Human demos', 'Model-traj SFT', 'Verifiable tasks', 'online RL'];
  const M = [['OpenCUA-72B', [1, 1, 0, 0], '45.0 V'], ['UI-TARS-2', [1, 1, 1, 1], '47.5'], ['EvoCUA-32B', [0, 1, 1, 0], '56.7 V'], ['ScaleCUA (THUDM)', [0, 0, 1, 1], '68.7'],
    ['Qwen-CUA', [0, 1, 1, 1], '86.2 V'], ['CUA-Master', [0, 1, 1, 1], '80.2 V'], ['NorthCUA-Pro', [0, 1, 1, 1], '88.6 V']];
  const cx = (j) => 270 + j * 160;
  let g = COL.map((s, j) => T(cx(j) + 70, 24, s, { z: 17, b: 700, c: 'mute' })).join('') + T(cx(4) + 50, 24, 'OSWorld', { z: 17, b: 700, c: 'mute' });
  g += M.map((m, i) => { const y = 40 + i * 58;
    return T(0, y + 34, m[0], { a: 'start', z: 19, b: 800 }) + m[1].map((v, j) => B(cx(j), y + 8, 140, 42, v ? NEW : 'var(--soft2)', v ? 'var(--gs)' : 'var(--soft)', 8)
      + (v ? T(cx(j) + 70, y + 35, 'used', { z: 17, b: 700, c: 'g' }) : '')).join('') + T(cx(4) + 50, y + 35, m[2], { z: 19, b: 700 }); }).join('');
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026', short: 'Adoption',
    title: 'Open recipes from late 2026 all run\n**online RL on verifiable tasks**',
    cues: [cue('Recipe ratios closed', 'GLM-5V-Turbo reports layered GUI data (element recognition → grounding → single action → trajectory prediction), and Kimi K2.5 reports OSWorld-Verified 63.3 with GUI actions only, but neither discloses data mix ratios')],
    foot: foot('V = OSWorld-Verified. ScaleCUA (THUDM) writes only "OSWorld"; UI-TARS-2 47.5 is OSWorld. Backbones and step budgets differ, so do not compare scores directly. Blank = not confirmed in the paper. ScaleCUA arXiv:2607.11185 · Qwen-CUA arXiv:2608.02352 · CUA-Master arXiv:2611.03126 · NorthCUA arXiv:2611.02102 · GLM-5V-Turbo arXiv:2604.26752 · Kimi K2.5 arXiv:2602.02276.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: 'GUI data mix in public reports' }, sv(40, 84, 1100, 460, g))
      + cardS({ x: 1320, y: 352, w: 480, h: 588, d: .4, cls: 'gl', head: 'How to read' },
        inner(32, 86, 416, 19, 'The four late-2026 recipes all use verifiable tasks and online RL', 'b5')
        + inner(32, 196, 416, 19, 'On the SFT side, part of ProCUA-SFT went into Nemotron 3 Nano Omni training (per the ProCUA authors)', 'b5 m')
        + inner(32, 330, 416, 19, '<b class="g">So,</b> new GUI data must ship execution verifiers with its tasks to fit current recipes directly', 'b5')) });
}
/* 남은 문제 */
{
  const cc = (x, w, d, head, p1, p2, st, on) => cardS({ x, y: 532, w, h: 408, d, head, cls: on ? 'gl' : '' },
    inner(30, 80, w - 60, 19, '<b>① Where it was stuck</b>: ' + p1, 'b5') + inner(30, 186, w - 60, 19, '<b>② Key insight</b>: ' + p2, 'b5') + (st ? inner(30, 330, w - 60, 18, st, 'b5 m') : ''));
  slides.push({ part: 'p6', sub: 'Open problems ① gaps in judging', short: 'Open: judging',
    title: 'One open problem: the process state checkers miss,\nand **real apps outside mock environments**',
    cues: [],
    foot: foot('SCALECUA: Scaling Computer Use Agents with Verifiable Task Synthesis and Efficient Online RL, 2026, arXiv:2607.11185 · Agent World Model in the Wild, 2026, arXiv:2610.26828. ScaleCUA 68.7 is labeled "OSWorld" in the paper.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: 'Inherited limits' },
        inner(40, 76, 1600, 19, '<b>CUA-Gym ⑤</b>: checks only the final state, and mock web apps do not reproduce auth or external integrations. <b>ProCUA-SFT ⑤</b>: filters only by the executor’s self-mark, with no external verifier', 'b5'))
      + cc(120, 830, .3, 'ScaleCUA (THUDM) · 2026-07', 'verifiable data is scarce and online RL is inefficient', 'a multi-agent loop interacting with docker builds 24K+ verifiable tasks and about 3K RL tasks, concentrating rollouts on tasks at the learning frontier', 'Qwen3.5-9B OSWorld 68.7%')
      + cc(970, 830, .4, 'WildAWM · 2026-10', 'existing env synthesis specializes in one interface among GUI, MCP and CLI', 'synthesize shared GUI · MCP · CLI environments with open models only, and gate verifier reliability by heterogeneous agent rollouts, cross-judge consistency and counterfactual probes', 'gains on 8 OOD benchmarks from 341 long-horizon env-task pairs', 1)
      + '' });
  slides.push({ part: 'p6', sub: 'Open problems ② successes on hard tasks', short: 'Open: successes',
    title: 'The other: getting successful trajectories\n**on the hardest workflows**',
    cues: [cue('So', 'If success on hard tasks stays at 0, consider seeding methods that split tasks or restart from intermediate states')],
    foot: foot('NorthCUA Technical Report, 2026, arXiv:2611.02102 · CUA-Master, 2026, arXiv:2611.03126 · Qwen-CUA, 2026, arXiv:2608.02352. All scores are OSWorld-Verified.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: 'Inherited limits' },
        inner(40, 76, 1600, 19, '<b>EvoCUA ⑤</b>: training trajectories over 50 steps are rare, so gains shrink on long tasks; the authors put environment scaling next in priority', 'b5'))
      + [['NorthCUA · 2026-11', 'successful trajectories remain rare on the hardest workflows', 'designing how experience is produced and used together (Experience Flywheel) yields successes on hard tasks via skill accumulation and milestone checkpoints', 'NorthCUA-Pro 88.6 · about 3,000 long-horizon SFT trajectories'],
        ['CUA-Master · 2026-11', 'interaction data lacks diversity, controllability and reliability', 'it splits tutorial-video seeds into skill primitives, recombines K primitives across N apps, and rewinds failed rollouts via VM snapshots to retry', 'Qwen-3.5-27B 80.2'],
        ['Qwen-CUA · 2026-08', 'gathering interaction experience at scale is costly', 'building on CUA-Gym’s env and task design, it makes about 40K verifiable tasks and rebalances the SFT mix and RL task distribution each round', '397B-A17B 86.2']]
        .map((c, i) => cardS({ x: 120 + i * 570, y: 532, w: 540, h: 408, d: .3 + i * .1, cls: i ? 'gl' : '', head: c[0] },
          inner(30, 76, 480, 18, '<b>① Where it was stuck</b>: ' + c[1], 'b5') + inner(30, 160, 480, 18, '<b>② Key insight</b>: ' + c[2], 'b5') + inner(30, 336, 480, 18, c[3], 'b5 m'))).join('') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
