/* Long Context deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"과 "구축 장"을 두고, 두 장의 오른쪽 위에 7칸 축 띠(분포 · 검증 · 방향 · 난도 · 일반화 · 과제 · 인용)를 붙여 깊게 판 축을 초록으로 칠한다.
 * 계보도의 갈래 색: 긴 입력 SFT 초록, 짧은 것에서 긴 것으로 진한 테두리, 선호 · 보상 회색, 검증 가능한 RL 파랑, 메모리 agent 주황.
 * 샘플은 장난감 연례 보고서(120쪽) 하나로 그린다. 근거는 3쪽 "A 공장은 부산에 있다"와 87쪽 "부산 공장 생산량 40만 대", 방해 문서는 52쪽 "김해 공장 생산량 35만 대"다. */
const NEW = 'var(--g)', SUB = 'var(--amber)', INK = 'var(--ink)';
/* 사용자 승인 예외(2026-12-21, PRINCIPLES "색"): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'SFT · pref.' },
  { id: 'p3', tag: 'PART 3', name: 'Short→long' },
  { id: 'p4', tag: 'PART 4', name: 'RL · memory' },
  { id: 'p5', tag: 'PART 5', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (08-gui-agent, flowC · tail5는 07-search-agent 판) ---------- */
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
  + inner(30, h - 48, 1620, 19, '<b class="g">So</b> ' + so, 'b5'));
const NOLIM = '⑤ Remaining limits (no limitations section · caveats from the paper’s numbers)';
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
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 긴 입력 문항 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  doc: [0, 236, 128, 44, 'long docs', [2]], qa: [0, 380, 128, 44, 'short QA', [3]],
  gen: [190, 308, 128, 44, 'write Q · A', [2, 4], 0, 'Dir. · Tasks'], ctx: [380, 308, 128, 44, 'context', [3, 4], 0, 'Hops · Diff.'], cite: [570, 308, 128, 44, 'citations', [2], 1, 'Cite'],
  resp: [794, 178, 128, 44, 'responses', [3]], pref: [944, 178, 128, 44, 'pref. pairs', [2, 3]], sft: [1094, 178, 128, 44, 'SFT · DPO'],
  rollout: [794, 438, 128, 44, 'rollout', [4]], reward: [944, 438, 128, 44, 'reward', [4], 0, 'Rule'], rl: [1094, 438, 128, 44, 'RL train', [4], 0, 'Len.'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~4: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 SFT · preference', 'long-doc asks · citations · 4-axis grading'], [3, 'PART 3 Short → long', 'long data from short replies · human QA'], [4, 'PART 4 RL · memory', 'context · reward · memory rollout']],
  2: [['LongAlign', ['doc', 'gen'], 'Claude writes Q · A on 9 doc sources'], ['LongCite', ['cite'], 'sentence-span citation per answer line'], ['LongReward', ['pref'], '4-axis LLM grading, best · worst pair']],
  3: [['LongPO', ['resp', 'pref'], 'short-chunk reply as chosen'], ['Context synthesis', ['qa', 'ctx'], 'fix human QA, LLM writes context']],
  4: [['QwenLong-L1', ['reward', 'rl'], 'EM · judge reward, staged-length RL'], ['MemAgent', ['rollout', 'rl'], 'overwrite memory per chunk'], ['LoongRL', ['ctx', 'reward'], 'question behind UUID chain, substring EM'],
    ['QwenLong-L1.5', ['gen', 'ctx', 'reward'], 'KG · SQL spread evidence over docs'], ['Beyond', ['gen'], 'mix 8 datasets by failure type']] };
/* 고정 선: 두 원천이 질문 합성 · 문맥 구성 · 근거 인용을 거쳐 SFT · 선호와 RL로 갈리고, 정답률 0 문항이 더 긴 문맥 단계로 돌아가는 고리(QwenLong-L1) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one long-input item becomes training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [258, 402].map((y) => ln(128, y, 150, y)).join('') + ln(150, 258, 150, 402) + ar(150, 330, 189, 330)
    + [[318, 379], [508, 569]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(698, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('')
    + ln(1158, 482, 1158, 545) + ln(1158, 545, 490, 545) + ar(490, 545, 490, 353) + T(510, 572, 'items at 0% accuracy move to the next, longer stage', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s data, number = PART that changed it. Gray text under a cell is its axis-band name. Dashed cell = only some datasets. Conceptual: not every dataset passes every cell.',
    'Green border = cell changed by this PART’s data, number = dataset on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name. Dashed cell = only some datasets. Conceptual: not every dataset passes every cell.'] };
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 7칸 중 on에 든 칸만 초록 */
const AX = ['Hops', 'Rule', 'Dir.', 'Diff.', 'Len.', 'Tasks', 'Cite'];
const AXN = ['Evidence spread', 'Verifiability', 'Synthesis direction', 'Difficulty', 'Length generalization', 'Task diversity', 'Evidence citation'];
const axStrip = (x, y, on, cw) => { cw = cw || 60; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: a.length > 2 ? 16 : 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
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

/* ---------- 이 deck의 부품 ---------- */
/* 장난감 문서 띠: 0~120쪽 막대 위에 근거(초록) · 방해(주황) 표시. marks = [쪽, 종류('ev' · 'ds'), 위 라벨, 아래 라벨] */
const docBar = (w, marks) => { const px = (p) => (p / 120) * w;
  let s = B(0, 40, w, 36, 'var(--soft2)', 'var(--soft)', 6);
  for (let p = 10; p < 120; p += 10) s += L(px(p), 44, px(p), 72, 'stroke:var(--soft2);stroke-width:1.5');
  s += T(0, 104, 'p. 1', { a: 'start', z: 17, b: 600, c: 'mute' }) + T(w, 104, 'p. 120', { a: 'end', z: 17, b: 600, c: 'mute' });
  return s + marks.map((m) => { const x = px(m[0]), c = m[1] === 'ev' ? NEW : SUB;
    return '<rect x="' + (x - 7).toFixed(1) + '" y="36" width="14" height="44" rx="3" style="fill:' + c + '"/>'
      + T(x < 200 ? x - 7 : x, 24, m[2], { a: x < 200 ? 'start' : 'middle', z: 18, b: 800, c: m[1] === 'ev' ? 'g' : 'amber' }) + (m[3] ? T(x, 128, m[3], { z: 17, b: 600, c: 'mute' }) : ''); }).join(''); };

const P = {
  align: ['LongAlign: A Recipe for Long Context Alignment of Large Language Models', 2024, '2401.18058'],
  cite: ['LongCite: Enabling LLMs to Generate Fine-grained Citations in Long-Context QA', 2024, '2409.02897'],
  rew: ['LongReward: Improving Long-context Large Language Models with AI Feedback', 2024, '2410.21252'],
  po: ['LongPO: Long Context Self-Evolution of Large Language Models through Short-to-Long Preference Optimization', 2025, '2502.13922'],
  cs: ['Generalizing From Short to Long: Effective Data Synthesis for Long-Context Instruction Tuning', 2025, '2502.15592'],
  ql1: ['QwenLong-L1: Towards Long-Context Large Reasoning Models with Reinforcement Learning', 2025, '2505.17667'],
  mem: ['MemAgent: Reshaping Long-Context LLM with Multi-Conv RL-based Memory Agent', 2025, '2507.02259'],
  loong: ['LoongRL: Reinforcement Learning for Advanced Reasoning over Long Contexts', 2025, '2510.19363'],
  ql15: ['QwenLong-L1.5: Post-Training Recipe for Long-Context Reasoning and Memory Management', 2025, '2512.12967'],
  bey: ['Beyond Reward Engineering: A Data Recipe for Long-Context Reinforcement Learning', 2026, '2606.18831'],
};
const pp = (k) => paper.apply(null, P[k]);

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'Long Context', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Long Context')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From LongAlign to long-context RL data recipes · 10 key datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Origin · 2024', 'LLM-built SFT · preference data', 'Claude 2.1 · GLM-4 write questions and answers from long documents and add <b class="g">citations or 4-axis grading</b>', [['LongAlign', '~10k long instr.'], ['LongCite', 'sentence citations'], ['LongReward', '4-axis AI DPO']]],
    ['Short to long · early 2025', 'Moving short skills to long inputs', '<b class="g">Adds context to human-written Q&A</b>, or uses short-chunk answers as the chosen side of preference pairs', [['Context synthesis', 'question → doc'], ['LongPO', 'chunk pref. pairs']]],
    ['Verifiable RL · 2025–2026', 'GRPO on multi-evidence items', 'Multi-hop questions among distractors are <b class="bl">graded by rules</b>, and longer inputs go to a memory agent', [['QwenLong-L1 · LoongRL', 'DocQA · KeyChain'], ['QwenLong-L1.5', 'KG path · SQL'], ['Beyond · MemAgent', 'task mix · memory']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'Long-context data now competes on items\n**solvable only by finding and joining evidence**', short: 'Conclusion',
    cues: [cue('Scope', 'Long-output generation is in deck 12 Writing, search-agent trajectories in 07, domain mixing in 17. Pretraining-stage long-context extension (ProLong etc.) appears only as lineage background')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 86, 480, 25, k[1], 'b8') + inner(30, 160, 480, 20, k[2], 'b5')
      + sep(266) + k[3].map((m, j) => inner(30, 284 + j * 44, 270, 19, m[0], 'b7') + inner(310, 284 + j * 44, 200, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: 'Where they compete' },
        inner(40, 76, 1600, 21, 'How to build items that need the whole long input, and how to generalize to inputs longer than training length. The common setup is GRPO on 16K–64K multi-hop questions mixed with distractor documents', 'b5')) });
}
/* 동기 ① 앞부분만 읽어도 풀리는 문항 */
{
  const bar = docBar(1500, [[1, 'ev', 'evidence: p. 1 "revenue this year: 12B won"', '']]);
  slides.push({ part: 'p1', sub: 'Why it is hard ① local items', short: 'Motivation: local items',
    title: 'A long-document question solved from the opening\n**does not teach reading to the end**',
    cues: [cue('Later slides', 'Context synthesis fixes the question first; LoongRL · QwenLong-L1.5 address this by scattering evidence')],
    foot: foot('The annual report is an illustrative toy example, and all samples in this deck use it. Numbers on the right: LongCrafter, 2026, arXiv:2607.06160 §1 · LongForge, 2026, arXiv:2610.23167 §1.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 300, d: .2, head: 'Toy document: a 120-page annual report (~100K tokens)' }, sv(90, 110, 1500, 140, bar)
        + inner(90, 248, 1500, 19, '<b>Question</b>: "What is revenue this year?" → <b>Answer</b>: "12B won". Reading only the first 4K tokens is enough', 'b5'))
      + cardS({ x: 120, y: 672, w: 820, h: 268, d: .35, head: 'What the training signal checks' },
        inner(36, 84, 748, 19, 'A correct answer does not show whether the model read the other 119 pages, so this item’s reward cannot check <b class="am">the ability to read long input</b>', 'b5'))
      + cardS({ x: 960, y: 672, w: 840, h: 268, d: .45, cls: 'gl', head: 'Measurements in 2026' },
        inner(36, 80, 768, 19, 'LongCrafter writes that generating questions directly from documents yields "simple, locally answerable questions"', 'b5')
        + inner(36, 160, 768, 19, 'In 7 existing SFT sets measured by LongForge, answers cover only <b class="g">12.1%</b> of the document on average, and a 10× longer document raises evidence use only ~40%', 'b5')) });
}
/* 동기 ② 흩어진 근거와 방해 문서 */
{
  const bar = docBar(1500, [[3, 'ev', 'p. 3 "Plant A is in Busan"', 'evidence 1'], [52, 'ds', 'p. 52 "Gimhae plant output 350K units"', 'distractor'], [87, 'ev', 'p. 87 "Busan plant output 400K units"', 'evidence 2']]);
  slides.push({ part: 'p1', sub: 'Why it is hard ② scattered evidence', short: 'Motivation: scattered evidence',
    title: 'Only scattered evidence with distractors\n**defeats a single retrieval**',
    cues: [cue('Later slides', 'LoongRL (UUID chains) · QwenLong-L1.5 (KG paths · SQL) · Beyond (8 tasks) synthesize such items')],
    foot: foot('Limit of human annotation: ' + pp('ql15') + ' §3. Document content is illustrative.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 300, d: .2, head: 'Q: "What is the plant output in Plant A’s city?" → A: 400K units' }, sv(90, 104, 1500, 150, bar))
      + cardS({ x: 120, y: 672, w: 540, h: 268, d: .3, head: 'With one retrieval' },
        inner(30, 80, 480, 19, 'It picks p. 52, lexically close to "plant output", and answers <b class="am">350K units</b>', 'b5'))
      + cardS({ x: 690, y: 672, w: 540, h: 268, d: .4, cls: 'gl', head: 'Joining two pieces of evidence' },
        inner(30, 80, 480, 19, 'It finds Plant A = Busan on p. 3, then the Busan plant on p. 87, and answers <b class="g">400K units</b>', 'b5'))
      + cardS({ x: 1260, y: 672, w: 540, h: 268, d: .5, head: 'Why such data is rare' },
        inner(30, 80, 480, 19, 'QwenLong-L1.5 writes that beyond 32K even human annotators struggle to write hard questions and verify all answers', 'b5')) });
}
/* 동기 ③ 학습 길이 밖에서 무너짐 */
{
  const X = (k) => 60 + (Math.log2(k / 4) / Math.log2(1024 / 4)) * 900, Y = (v) => 330 - v * 3;
  const pts = [[4, 78], [8, 79], [16, 78], [32, 76], [64, 55], [128, 34], [256, 20], [512, 12], [1024, 8]];
  const curve = pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
  const g = L(60, 330, 980, 330, 'stroke:var(--mute);stroke-width:2') + L(60, 40, 60, 330, 'stroke:var(--mute);stroke-width:2')
    + [4, 16, 64, 256, 1024].map((k) => T(X(k), 360, k >= 1024 ? '1M' : k + 'K', { z: 18, b: 600, c: 'mute' })).join('')
    + T(520, 392, 'input length (tokens, log scale)', { z: 18, b: 600, c: 'mute' }) + T(40, 30, 'accuracy', { a: 'start', z: 18, b: 600, c: 'mute' })
    + '<rect x="60" y="40" width="' + (X(32) - 60).toFixed(1) + '" height="290" style="fill:var(--gs)"/>'
    + L(X(32), 40, X(32), 330, 'stroke:var(--g);stroke-width:2.5;stroke-dasharray:8 6') + T(X(32) - 12, 64, 'training length 32K', { a: 'end', z: 19, b: 800, c: 'g' })
    + '<path d="' + curve + '" style="fill:none;stroke:var(--ink);stroke-width:4"/>'
    + T(X(512), Y(12) - 24, 'beyond training length', { z: 19, b: 800, c: 'amber' });
  slides.push({ part: 'p1', sub: 'Why it is hard ③ training length', short: 'Motivation: training length',
    title: 'Performance collapses beyond training length,\nand **rollouts at target length are costly**',
    cues: [cue('Later slides', 'LoongRL answers with generalization from 16K training, MemAgent with fixed memory, QwenLong-L1.5 with staged length extension and a memory agent')],
    foot: foot('Left is conceptual; the curve is not measured. Right: ' + pp('mem') + ' Table 1 · ' + pp('loong') + ' §1.'),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, head: 'Conceptual: training length vs input length' }, sv(40, 100, 980, 420, g))
      + cardS({ x: 1200, y: 352, w: 600, h: 588, d: .4, cls: 'gl', head: 'A real example from the papers' },
        inner(36, 84, 528, 19, 'RULER-HQA of <b>QwenLong-L1-32B</b> (RL up to 60K)', 'b5')
        + inner(36, 128, 528, 34, '72.66 → <b class="am">11.72</b>', 'b8') + inner(36, 182, 528, 18, '7K input → 896K input (MemAgent Table 1)', 'b5 m')
        + sep(250) + inner(36, 272, 528, 19, 'LoongRL intro: strong long-context performance usually needs <b>training near the target length</b>, but 128K rollouts are prohibitively expensive', 'b5')) });
}
/* 계보도: 라벨은 앞 데이터의 남은 한계. "출처: 외부"는 문제가 앞 데이터가 아닌 곳에서 왔다는 뜻. 점선 화살표는 인용하지만 앞 데이터의 한계를 문제로 삼지 않는 연결 */
{
  const W = 250, H = 56, C = [20, 350, 680, 1010, 1340], RY = [50, 150, 250, 380, 480], CY = 592;
  const ST = { sf: [NEW, 'var(--gs)'], sl: [INK, 'var(--soft)'], pr: ['var(--mute)', 'var(--soft)'], rl: [BLUE, 'var(--bs)'], me: [SUB, 'var(--soft)'], c: ['var(--soft2)', 'none'] };
  const nd = (c, r, name, sub, k) => { const x = C[c], y = RY[r];
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 25, name, { z: 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = [[2, 0, 'LongPO', '2025-02 · chunk pref. pairs', 'sl'], [3, 0, 'Context synthesis', '2025-02 · question → doc', 'sl'],
    [0, 1, 'LongAlign', '2024-01 · ~10k long instr.', 'sf'], [1, 1, 'LongCite', '2024-09 · sentence citations', 'sf'], [1, 2, 'LongReward', '2024-10 · 4-axis AI grading', 'pr'],
    [0, 3, 'QwenLong-L1', '2025-05 · DocQA-RL 1.6K', 'rl'], [2, 3, 'QwenLong-L1.5', '2025-12 · KG · SQL synthesis', 'rl'], [3, 3, 'Beyond', '2026-06 · 8-task mix', 'rl'],
    [1, 4, 'LoongRL', '2025-10 · KeyChain', 'rl'], [2, 4, 'MemAgent', '2025-07 · memory overwrite', 'me']].map((a) => nd.apply(null, a)).join('');
  s += [['LongZero', 'spec first · self-synthesis'], ['InfMem', 'active memory control'], ['LongCrafter', '32 tasks · evidence graph'], ['LongForge', 'measures evidence span'], ['LongTraceRL', 'hard distractors · rubric'], ['LongR', 'info-gain reward']]
    .map((c, i) => B(20 + i * 272, CY, 250, 50, ST.c[0], ST.c[1], 10, 1) + T(145 + i * 272, CY + 22, c[0], { z: 18, b: 800, c: 'mute' }) + T(145 + i * 272, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const lab = (x, y, lines, a, c) => lines.map((t, i) => T(x, y + i * 19, t, { a: a || 'start', z: 16, b: 600, c: c || 'ink' })).join('');
  const src = (x, y, lines, a) => lab(x, y, lines, a, 'mute');
  const e = src(20, 64, ['source: external ·', 'no long-instruction', 'SFT data or method'])
    /* 4 LongAlign → Context synthesis */
    + PL([[205, 150], [205, 22], [1135, 22], [1135, 48]], NEW) + lab(1275, 70, ['← paradox of doc → question ·', 'LLaMA3.1-8B 23.35 → 19.60'])
    /* 5 LongAlign ⇢ LongPO */
    + PL([[245, 150], [245, 78], [678, 78]], INK, 1) + lab(262, 64, ['human · LLM labeling doesn’t scale'])
    + src(690, 126, ['source: external · only 0.1% of', 'LLaMA-3.1 alignment data is long'])
    /* 1 LongAlign → LongCite */
    + AR(270, 178, 348, 178, NEW, 2.5) + lab(285, 222, ['synthetic answers lack evidence ·', 'faithfulness not ensured'])
    /* 2 LongAlign → LongReward */
    + PL([[110, 206], [110, 278], [348, 278]], NEW) + lab(124, 300, ['errors · omissions ·', 'RLHF left for later'])
    /* 3 LongCite ⇢ LongReward */
    + AR(560, 206, 560, 248, 'var(--mute)', 2.5, 1) + lab(574, 226, ['SFT models underuse', 'context (cited finding)'])
    + src(20, 344, ['source: external · short', 'RL works, long RL untried'])
    /* 11 QwenLong-L1 → Beyond */
    + PL([[250, 380], [250, 352], [1100, 352], [1100, 378]], BLUE) + lab(1088, 342, ['DocQA-RL 1.6K · limited scale · diversity'], 'end')
    /* 8 QwenLong-L1 → QwenLong-L1.5 */
    + AR(270, 408, 678, 408, BLUE, 2.5) + lab(290, 384, ['1.6K · avg 11K tokens · mostly NIAH · single-hop'])
    /* 6 QwenLong-L1 → LoongRL */
    + PL([[110, 436], [110, 508], [348, 508]], BLUE) + lab(124, 530, ['RL data design is open ·', '60K rollout cost'])
    /* 7 QwenLong-L1 ⇢ MemAgent */
    + PL([[230, 436], [230, 458], [720, 458], [720, 478]], SUB, 1) + lab(290, 448, ['collapses past training length · RULER-HQA 896K 11.72'])
    /* 9 MemAgent ⇢ QwenLong-L1.5 */
    + AR(870, 480, 870, 438, 'var(--mute)', 2.5, 1) + lab(884, 464, ['adopts the memory-agent frame'])
    + src(945, 503, ['source: external ·', 'extrapolation · compression', 'fail at unbounded length'])
    /* 12 QwenLong-L1.5 ⇢ Beyond */
    + AR(930, 408, 1008, 408, 'var(--mute)', 2.5, 1) + lab(1275, 400, ['← L1.5: narrow or closed (cited as group) ·', 'reuses task-balanced sampling'])
    /* 10 LoongRL → Beyond */
    + PL([[475, 536], [475, 562], [1230, 562], [1230, 438]], BLUE) + lab(1245, 486, ['← KeyChain is one', 'synthetic format · 4B 57.97']);
  const LG = [['sf', 'long-input SFT'], ['sl', 'short to long'], ['pr', 'preference · reward'], ['rl', 'verifiable RL'], ['me', 'memory agent']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 230, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(x + 38, y + 18, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + L(230, 80, 270, 80, 'stroke:var(--mute);stroke-width:2.5;stroke-dasharray:8 6') + T(280, 86, 'dashed: partial link · material', { a: 'start', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'Long-context data grew in five branches,\nand **the RL branch began on its own**', short: 'Lineage map',
    cues: [cue('How to read', 'Labels are the remaining limits of earlier data; "source: external" means the problem did not come from earlier data. Dashed lines cite without taking the earlier limit as the problem (partial link) or borrow only the frame (material)'),
      cue('Missing arrows', 'The only citation from the SFT · preference branches to the RL branch is Beyond listing LongAlign as related work (§2); it does not take up LongAlign’s limits, so it is not drawn. Context synthesis → LongZero and LoongRL → QwenLong-L1.5 also lack citations, so they are not drawn')],
    foot: foot('Label sources: LongCite §5, LongReward §1, Context synthesis §4.1 · Table 3, LongPO §1, LoongRL §1 · §2, MemAgent §1 · Table 1, QwenLong-L1.5 §1 · §2.3 · Table 1, Beyond §1 · §2 · Table 2. Dashed boxes at the bottom are 2026 candidates.'),
    body: svg(1330, 192, 470, 100, G(.1, lg)) + svg(120, 312, 1680, 642, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 46)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:226px;border-radius:12px;background:var(--soft)"></div>' + inner(50, 242, w - 100, 19, ex, 'b5')
    + inner(30, 474, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Axes ① data side', short: 'Axes: data',
    title: 'The four data-side axes are evidence spread,\nsynthesis direction, task diversity, **citation**',
    cues: [cue('Reading the axis band', 'The seven-cell band at top right of data slides holds the seven axes of this and the next slide; only the axes that data focuses on are green')],
    body: axCard(120, 405, 0, 'How many pieces of evidence the answer needs, and how scattered', 'p. 1 only (opening)<br>→ p. 3 + p. 87 (multi-hop)<br>→ table aggregation across docs (SQL)', 'Where they compete: not solvable by retrieval alone', .2)
      + axCard(545, 405, 2, 'Questions from documents, or documents attached to questions', '<b>doc → question</b>: LongAlign<br><b>question → doc</b>: Context synthesis<br><b>short-chunk answer → long source</b>: LongPO', 'Where they compete: without a strong long-doc LLM', .3)
      + axCard(970, 405, 5, 'How much retrieval · aggregation · multi-evidence · math it covers', 'three DocQA types (QwenLong-L1)<br>→ one chain-tracing format (LoongRL)<br>→ 8 datasets (Beyond)', 'Where they compete: less single-format bias', .4)
      + axCard(1395, 405, 6, 'Whether the answer marks where in context it is grounded', 'no citations<br>→ chunk citations (128 tokens)<br>→ sentence-span citations', 'Where they compete: fewer ungrounded answers', .5) });
  slides.push({ part: 'p1', sub: 'Axes ② training side', short: 'Axes: training',
    title: 'The three training-side axes are verifiability,\ndifficulty, **generalization past training length**',
    cues: [],
    body: axCard(120, 540, 1, 'Whether answers can be graded by rules', '4-axis LLM judge score (LongReward)<br>→ max of EM and a small judge (QwenLong-L1)<br>→ two-way substring EM (LoongRL)', 'Where they compete: less judge dependence', .2)
      + axCard(690, 540, 3, 'Whether it builds items the model solves only sometimes', 'distractors · UUID chains (LoongRL)<br>resampling 0-accuracy items (QwenLong-L1)<br>difficulty filter (QwenLong-L1.5)', 'Where they compete: GRPO advantage not zero', .32)
      + axCard(1260, 540, 4, 'Whether it holds on inputs longer than training', '16K training → RULER 128K (LoongRL)<br>60K training → 3.5M (MemAgent)<br>20K → 60K → 120K stages (QwenLong-L1.5)', 'Where they compete: cheaper long rollouts', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, 'Long-context datasets changed different cells,\nfrom **documents to rewards**', 'Pipeline map');
/* ---------- PART 2 긴 입력 SFT · 선호 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'The SFT · preference branch asked questions on docs\nand **refined answers by citation and 4-axis grading**', 'SFT · pref. map');
/* 논문마다 첫 장(변화 장) 위쪽에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'LongAlign: what changed', short: 'LongAlign change', ax: [5], bh: 190,
  title: 'LongAlign turned short-instruction SFT data\ninto **instructions over long docs**',
  why: 'Long-context work focused on position-encoding extension and continual training; there was no SFT data or build method for long user instructions (source: external). The public LongAlpaca-12k is only papers · books. ChatGLM3-6B extended to 64K and SFT’d only on short ShareGPT scores 3.73/10 on LongBench-Chat',
  key: 'Having Claude 2.1 write questions and answers for long documents from 9 sources with four task prompts yields diverse long-instruction data without humans, and the data’s amount and diversity set long-task performance',
  head: 'How to build SFT data for long user instructions?',
  left: ['Source: short instructions (ShareGPT)', ln(22, 60, 640, 20, '<b>Input</b>: "How do I sort a Python list?" (hundreds of tokens)', 'b5') + ln(22, 108, 640, 20, '<b>Answer</b>: user–ChatGPT conversation', 'b5')
    + ln(22, 196, 640, 20, 'No instructions that read long documents', 'b8 am')],
  op: '9 long-doc sources × 4 task prompts × Claude 2.1', metric: 'LongBench-Chat, same 6B', B: [3.73, '3.73 (short only)'], A: [6.21, '6.21 (10k)'], keep: 'same ChatGLM3-6B-64k · ShareGPT mix (0k alone without packing + loss weighting)', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['LongAlign sample', ln(22, 56, 660, 18, '<b>Doc</b>: 120-page annual report (8K–64K tokens)', 'b5') + ln(22, 100, 660, 18, '<b>Task prompt</b>: general · summary · reasoning · extraction', 'b5')
    + ln(22, 144, 660, 18, '<b>Q · A</b> by Claude 2.1: "Revenue this year?" → "12B won"', 'b5') + ln(22, 204, 660, 19, 'Widens doc sources and task types without humans', 'b8 g')],
  foot: foot(pp('align') + ' §1 · §2 · §3.2 · App. A · §4.2 Table 2. Questions and answers are illustrative. Bars: §4.2 Table 2, long data 0k vs 10k. Bars start at 0.') });
{
  const bars = vbars([['0k', 3.73, 'var(--soft2)', '3.73'], ['5k', 5.97, 'var(--soft2)', '5.97'], ['10k', 6.21, NEW, '6.21', 'g'], ['LongAlpaca 12k', 4.46, SUB, '4.46', 'amber']], 0, 24, 70, 215, 150, 200);
  slides.push({ part: 'p2', sub: 'LongAlign: build', short: 'LongAlign build', ax: [5],
    title: 'Synthesizing long instructions with Claude lifted\n**LongBench-Chat from 3.73 to 6.21**',
    cues: [],
    foot: foot(pp('align') + ' §3.2 · §4.2 Table 2 · App. E. ShareGPT mixing is the same for all bars; packing + loss weighting applies to all but 0k (§4.2).'),
    body: flowCard([['Collect long docs', '9 sources incl. Arxiv · Books3 · C4 · GitHub · Wikipedia'], ['4 task prompts', 'general · summary · reasoning · extraction', 1], ['Claude 2.1 writes Q · A', 'answers not verified'], ['~10k items · 8k–64k tokens', '10% Chinese', 1]])
      + proof(800, '④ Controlled comparison: same 6B-64k, only long data varies', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'ChatGLM3-6B-64k. MT-Bench stays at 5.34 · 5.51 · 5.5, so short skill holds. On LongBench doc QA LongAlpaca-12k is slightly higher (Single-Doc 65.8 vs 64.0)', 'b5 m'))
      + tail5(768, 172, 'The limitations section notes tasks stay within QA · summary · reasoning, experiments go only to 64K · ~10B, and long-context RLHF is left as a promising direction. The setup itself shows another limit: Claude 2.1’s answers are not verified',
        'long-instruction data widens doc sources and task types first, and checks separately whether answers are grounded in the doc') });
}
chg({ part: 'p2', sub: 'LongCite: what changed', short: 'LongCite change', ax: [6], bh: 190,
  title: 'LongCite turned answers without evidence into\n**answers with sentence citations**',
  why: 'LongAlign-style LLM-synthesized QA cannot ensure faithfulness, causing hallucination, and answers lack evidence marks, so users struggle to verify. Commercial models’ citation F1 is ~0.5 and GPT-4o’s average citation is 220 tokens (~6 sentences). Generating answers and citations at once also lowers accuracy',
  key: 'Instead of answers and citations at once, build QA first, retrieve 128-token chunks with each answer sentence, then narrow to sentence spans (coarse-to-fine): sentence-level citation data without changing answers',
  head: 'How to mark evidence without changing the answer?',
  left: ['LongAlign sample', ln(22, 60, 640, 20, '<b>Q</b>: "Output in Plant A’s city?"', 'b5') + ln(22, 108, 640, 20, '<b>A</b>: "Plant A is in Busan; output is 400K units"', 'b5')
    + ln(22, 196, 640, 20, 'No mark of which sentence is the evidence', 'b8 am')],
  op: 'answer first → chunk citation → sentence citation', metric: 'Avg accuracy, GLM-4-9B', B: [65.6, '65.6 (no cites)'], A: [70.4, '70.4 (cites)'], keep: 'same GLM-4-9B · QA pairs · ShareGPT 76k mix', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['LongCite sample', ln(22, 56, 660, 18, '<b>Sentence 1</b>: "Plant A is in Busan" <b class="g">[p. 3 sentence]</b>', 'b5') + ln(22, 100, 660, 18, '<b>Sentence 2</b>: "output is 400K units" <b class="g">[p. 87 sentence]</b>', 'b5')
    + ln(22, 144, 660, 18, '<b>Dropped</b>: cases with under 20% cited answer sentences', 'b5') + ln(22, 204, 660, 19, 'Each answer sentence points to a source span', 'b8 g')],
  foot: foot(pp('cite') + ' §1 · §2.4 · §3.1 · §5 · Table 3. Citation marks are illustrative. Bars: §4.1 Table 3 avg accuracy. Bars start at 0.') });
{
  const tb = mtab([['Model (avg accuracy)', 'trained w/o citations', 'trained with citations'], ['GLM-4-9B', '65.6', '70.4'], ['Llama-3.1-8B', '67.6', '71.7']], [0, 360, 620], 900, (i, j) => i > 0 && j === 2);
  slides.push({ part: 'p2', sub: 'LongCite: build', short: 'LongCite build', ax: [6],
    title: 'Citations on ungrounded answers lifted accuracy\n**from 65.6 to 70.4** on the same QA',
    cues: [],
    foot: foot(pp('cite') + ' §3.1 · §3.3 · §4.1 Table 3 · Table 2 · §4.2.2 Table 5 · §4.3. The intro’s "16%/28% gain" is one GovReport task, so the average is used. Both rows mix in ShareGPT 76k.'),
    body: flowCard([['50K GLM-4 pretraining docs', ''], ['QA via the LongAlign method', 'GLM-4 Self-Instruct'], ['chunk → sentence citations', 'retrieve 128-token chunks, then narrow', 1], ['drop <20% cited → 44,600 items', 'up to 128K tokens', 1]])
      + proof(800, '④ Controlled comparison: same QA pairs, only citations differ', sv(40, 84, 920, 160, tb)
        + inner(40, 256, 920, 18, 'Each row keeps the same base model. Average citation F1 is 72.0 for LongCite-8B and 69.2 for 9B, above GPT-4o’s 65.6. Without the 20% citation filter, LongBench-Chat citation F1 drops from 63.6 to 61.2', 'b5 m'))
      + tail5(768, 172, 'QA pairs come from GLM-4 Self-Instruct and answer correctness is not verified. GPT-4o citation grading scores below humans because of pronouns, it trails coarse-citing commercial models on GovReport, and training stops at SFT',
        'long-context SFT answers are trained with sentence-level evidence attached; accuracy rises too', NOLIM) });
}
chg({ part: 'p2', sub: 'LongReward: what changed', short: 'LongReward change', ax: [1], bh: 190,
  title: 'LongReward refined LLM-written long SFT answers\ninto **4-axis AI-graded pref. pairs**',
  why: 'LongAlign-style synthetic SFT answers break instructions or contain logic errors · fabrications · omissions, and SFT models underuse context (cited from LongCite). Long-context RLHF, left open by LongAlign, cannot scale human labels and lacks a reliable long-context reward model; a short-context RM agrees with humans 58.3%',
  key: 'An off-the-shelf LLM scores 0–10 on helpfulness · logicality · faithfulness · completeness; faithfulness splits the response into factual sentences checked against context chunks, and completeness first extracts relevant info per segment, yielding reliable long-context preference pairs',
  head: 'Who grades long-context responses with no reference?',
  left: ['LongAlign-style SFT response', ln(22, 60, 640, 20, '<b>Q</b>: "Plant A’s output?"', 'b5') + ln(22, 108, 640, 20, '<b>A</b>: "400K units, up from last year"', 'b5')
    + ln(22, 176, 640, 20, '"up from last year" is not in the document', 'b8 am')],
  op: '10 responses × 4-axis LLM grading → best · worst pair', metric: 'Long-task avg, Llama-3.1-8B', B: [55.0, '55.0 (SFT)'], A: [59.9, '59.9 (4-axis)'], keep: 'same SFT · prompts · 10 responses · DPO', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['LongReward preference pair', ln(22, 52, 660, 18, '<b>faithfulness</b>: 1 of 2 factual sentences not in context → low', 'b5') + ln(22, 96, 660, 18, '<b>completeness</b>: checked against info per segment', 'b5')
    + ln(22, 140, 660, 18, '<b>chosen</b> best response · <b>rejected</b> worst → DPO', 'b5') + ln(22, 184, 660, 19, 'Preference pairs graded on context evidence', 'b8 g')],
  foot: foot(pp('rew') + ' §1 · §3 · §4.1 · §4.7 Table 7. Responses and scores are illustrative. Bars: §4.4 Table 2 (GPT-4o graded). Bars start at 0.') });
{
  const bars = vbars([['SFT', 55.0, 'var(--soft2)', '55.0'], ['short RM', 56.2, 'var(--soft2)', '56.2'], ['vs bigger model', 56.2, 'var(--soft2)', '56.2'], ['LongReward', 59.9, NEW, '59.9', 'g']], 50, 14, 70, 215, 150, 200);
  slides.push({ part: 'p2', sub: 'LongReward: build', short: 'LongReward build', ax: [1],
    title: 'Cutting answer errors with 4-axis DPO\nlifted **the average from 55.0 to 59.9**',
    cues: [],
    foot: foot(pp('rew') + ' §4.1 · §4.4 Table 2 · §4.6 Table 6 · §4.7 Table 7 · §6. Long-task average graded by GPT-4o. Bars start at 50.'),
    body: flowCard([['10k GLM-4 pretraining docs', 'SFT data also via LongAlign'], ['sample 10 responses per prompt', ''], ['GLM-4 grades 4 axes, 0–10', 'fact checks · per-segment extraction', 1], ['best · worst responses → DPO', 'total pairs not stated', 1]])
      + proof(800, '④ Controlled comparison: same SFT · prompts, preference only', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'Bars are Llama-3.1-8B; GLM-4-9B gets 56.6 · 59.9 · 60.5 · 62.1. On 464 human-judged pairs, agreement is 66.2% for LongReward and 58.3% for the short RM', 'b5 m'))
      + tail5(768, 172, 'Three limits are stated: a well-aligned LLM like GLM-4 needs dozens of API calls per QA, so a small long-context RM is future work; experiments go only to 64K · ~10B; extension to lifelong dialogue · long-history agent tasks remains. Human agreement is also only 66.2%',
        'long-context responses without references are refined with preference pairs graded fact by fact against the context') });
}

/* ---------- PART 3 짧은 것에서 긴 것으로 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The short-to-long branch turned\n**short replies and human QA into long data**', 'Short→long map');
chg({ part: 'p3', sub: 'LongPO: what changed', short: 'LongPO change', ax: [2], bh: 190,
  title: 'LongPO replaced external long-context labels with\n**the same model’s short-chunk answers**',
  why: 'Long-context alignment has no labels: human labels get impractical with length, strong-LLM synthesis does not scale (citing LongAlign), and concatenated short data performs poorly. LLaMA-3.1 uses long data for only 0.1% of alignment data (source: external). Mistral-7B-Instruct-v0.2 averages 13.82 on ∞Bench',
  key: 'The same model answers better from the relevant short chunk than from the whole long doc, so pairing them as chosen · rejected with a short-to-long KL moves short-context alignment to long context without external labels, while keeping short skills',
  head: 'How to get alignment signal without long-context labels?',
  left: ['Source: same model’s short-chunk answer', ln(22, 60, 640, 20, '<b>Input</b>: one chunk from the report (up to 32K)', 'b5') + ln(22, 108, 640, 20, '<b>Instruction</b>: model-made from it: "Plant A’s output?"', 'b5')
    + ln(22, 156, 640, 20, '<b>Answer y<sub>S</sub></b>: good, since the input is short', 'b5') + ln(22, 196, 640, 19, 'With the long source it answers worse', 'b8 am')],
  op: 'ask the same instruction on the long source and pair',
  right: ['LongPO preference pair', ln(22, 52, 660, 18, '<b>Input</b>: the full long source (128K–512K) + same instruction', 'b5') + ln(22, 96, 660, 18, '<b>chosen</b>: y<sub>S</sub> (short chunk) · <b>rejected</b>: y<sub>L</sub> (long source)', 'b5')
    + ln(22, 140, 660, 18, '<b>KL</b>: ties long-input outputs to the short-input side', 'b5') + ln(22, 190, 660, 19, 'Policy trains at full length, not on short input', 'b8 g')],
  foot: foot(pp('po') + ' §1 · §3.1 · §3.3 · §4.1 · Table 1. The abstract says "compressed short-context", but the method extracts chunks rather than compressing. The instruction is illustrative.') });
{
  const bars = vbars([['before', 13.82, 'var(--soft2)', '13.82'], ['SFT (chosen only)', 30.03, 'var(--soft2)', '30.03'], ['DPO', 25.56, 'var(--soft2)', '25.56'], ['LongPO', 39.27, NEW, '39.27', 'g']], 0, 3.8, 70, 215, 150, 200);
  slides.push({ part: 'p3', sub: 'LongPO: build', short: 'LongPO build', ax: [2],
    title: 'With no long labels, self-generated pairs reach\n**39.27 on ∞Bench vs SFT’s 30.03**',
    cues: [],
    foot: foot(pp('po') + ' §4.1 · §5.1 Table 1 · Fig. 3 · App. B.3. ∞Bench average; Mistral-7B’s original window is 32K.'),
    body: flowCard([['Split long docs into ≤32K chunks', 'up to 4 per doc'], ['Instruction · answer from a chunk', 'by the model itself', 1], ['Answer on long source + same prompt', ''], ['short chosen · long rejected + KL', '45K multi-turn items on Mistral-7B 128K', 1]])
      + proof(800, '④ Controlled comparison: Mistral-7B, same 128K self-made data', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'RULER averages are 66.4 · 73.15 · 65.62 · 86.06. MMLU stays at 59.99 after LongPO vs 59.15 before, while SFT · DPO drop (figure). Headline: iterating to 512K gives 41.21', 'b5 m'))
      + tail5(768, 172, 'Instructions come from a single ≤32K chunk, so questions joining evidence across chunks are not targeted. The policy trains at 128K–512K, so training stays costly (16 A800s for 256K · 512K). On Qwen2.5-7B LongBench-Chat does not rise (5.80 to 5.75)',
        'without long-context labels, short-input answers serve as chosen, but the policy still trains at target length', NOLIM) });
}
chg({ part: 'p3', sub: 'Context synthesis: what changed', short: 'CS change', ax: [2], bh: 190,
  title: 'Context synthesis flipped doc → question\ninto **question → doc synthesis**',
  why: 'LongAlign-style instruction synthesis cares only about length, missing quality · difficulty · diversity, and paradoxically ties quality to the LLM’s grasp of that very long doc. Source docs have few distractors. Adding LongAlign 9.9k to LLaMA3.1-8B drops LongBench average from 23.35 to 19.60',
  key: 'Fixing high-quality human Q&A and having an LLM write supporting background context (with distractors, ~2,000 words) limits synthesis to part of the input, preserving Q&A quality with no need for a strong long-doc LLM',
  head: 'How to build long instructions without long-doc understanding?',
  left: ['LongAlign style (instruction synthesis)', ln(22, 60, 640, 20, '<b>Input</b>: 120-page annual report', 'b5') + ln(22, 108, 640, 20, '<b>Synthesis</b>: an LLM reads it and writes Q · A', 'b5')
    + ln(22, 176, 640, 20, 'Question quality tied to long-doc understanding', 'b8 am')],
  op: 'fix human Q · A → LLM writes context', metric: 'LongBench avg, LLaMA3.1-8B', B: [25.39, '25.39 (doc first)'], A: [38.57, '38.57 (Q first)'], keep: 'same base · 1.6k · samples · domains', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Context synthesis sample', ln(22, 52, 660, 18, '<b>Fixed</b>: human Q · A (LongBench subtask train sets)', 'b5') + ln(22, 96, 660, 18, '<b>Synthesized</b>: ~2,000-word context with distractors', 'b5')
    + ln(22, 140, 660, 18, '<b>Training input</b>: 10 synthetic contexts concatenated', 'b5') + ln(22, 184, 660, 19, 'Synthesis is part of the input (like back-translation)', 'b8 g')],
  foot: foot(pp('cs') + ' §1 · §4.1 · §4.2 · §5.1 footnote 11 · Table 3. Context is generated by gpt-4o-mini. Bars: §5.2 Table 3. Bars start at 0.') });
{
  const bars = vbars([['doc → Q', 25.39, 'var(--soft2)', '25.39'], ['Q → doc', 38.57, NEW, '38.57', 'g'], ['doc → Q', 24.66, 'var(--soft2)', '24.66'], ['Q → doc', 33.42, NEW, '33.42', 'g']], 15, 6.2, 60, 225, 160, 200);
  slides.push({ part: 'p3', sub: 'Context synthesis: build', short: 'CS build', ax: [2],
    title: 'Quality hinged on the LLM, so flipping direction took\n**the same 1.6k from 25.39 to 38.57**',
    cues: [],
    foot: foot(pp('cs') + ' §4.2 · §5.1 · §5.2 Table 3 · §6 Fig. 4 · Limitations. Average over 8 LongBench tasks; bars start at 15.'),
    body: flowCard([['Pick human Q · A', '8 LongBench subtasks × 200 = 1.6k'], ['LLM writes background context', '~2,000 words · with distractors', 1], ['Concatenate 10 synthetic contexts', ''], ['SFT mixed with general instructions', '']])
      + proof(800, '④ Controlled comparison: same base · 1.6k, direction only', sv(40, 60, 920, 260, bars + T(260, 266, 'LLaMA3.1-8B', { z: 18, b: 700, c: 'mute' }) + T(710, 266, 'LLaMA2-7B-64k', { z: 18, b: 700, c: 'mute' }))
        + inner(40, 340, 920, 18, 'Same samples. Adding long context gives doc → Q data no gain (figure only)', 'b5 m'))
      + tail5(768, 172, 'The limitations section notes evaluation stays in doc QA · summary, and a framework to auto-select context-dependent instructions from a large pool is future work. Multi-doc QA still trails human-labeled data, and Q · A come from train sets of the same LongBench subtasks used for evaluation',
        'long SFT data secures Q · A quality first and attaches context afterwards to support the answer') });
}
/* 통념 반례 단독 장 */
{
  const bars = vbars([['general data only', 23.35, 'var(--soft2)', '23.35'], ['+ LongAlign 9.9k', 19.60, SUB, '19.60', 'amber'], ['+ doc → Q 1.6k', 25.39, 'var(--soft2)', '25.39'], ['+ Q → doc 1.6k', 38.57, NEW, '38.57', 'g']], 10, 9, 20, 195, 150, 330);
  slides.push({ part: 'p3', sub: 'Context synthesis: belief and counterexample', short: 'CS counterexample',
    title: 'Belief: more long SFT data is better →\nPaper: **flipping direction took 25.39 to 38.57**',
    cues: [],
    foot: foot(pp('cs') + ' Table 3 · §3.3 · §5.1 footnote 11 · ' + pp('align') + ' §4.2 · ProLong, 2024, arXiv:2410.02660 §5. Bars start at 10.'),
    body: cardS({ x: 120, y: 352, w: 860, h: 588, d: .2, cls: 'gl', head: '④ Same LLaMA3.1-8B, only the added data differs' }, sv(40, 70, 780, 390, bars)
        + inner(40, 486, 780, 19, '<b class="g">So,</b> before adding long SFT data, check instruction quality and how context is attached. These come before length', 'b5'))
      + cardS({ x: 1000, y: 352, w: 800, h: 588, d: .35, head: 'Source of the belief and caveats' },
        inner(36, 80, 728, 19, '<b>Belief</b>: LongAlign shows LongBench-Chat 3.73 → 6.21 going from 0k to 10k long data on the same ChatGLM3-6B-64k, and writes that a substantial amount of long data of varied length is needed', 'b5')
        + inner(36, 210, 728, 19, '<b>Caveat 1</b>: the two papers differ in base and metric, so their numbers are not put on one axis', 'b5 m')
        + inner(36, 286, 728, 19, '<b>Caveat 2</b>: Q · A come from train sets of the same LongBench subtasks used for evaluation, trained at the length of 10 concatenated contexts. The paper itself writes that long-context training remains optimal', 'b5 m')
        + inner(36, 430, 728, 19, '<b>Same direction</b>: the pretraining paper ProLong also reports that mixing in even 1% synthetic long SFT data hurts performance', 'b5 m')) });
}

/* ---------- PART 4 검증 가능한 RL · 메모리 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The verifiable RL · memory branch changed\n**context building, rewards and rollout**', 'RL · memory map');
chg({ part: 'p4', sub: 'QwenLong-L1: what changed', short: 'QwenLong-L1 change', ax: [1, 4], bh: 190,
  title: 'QwenLong-L1 moved short-input reasoning RL\nto **verifiable RL on long-document QA**',
  why: 'Gains of reasoning RL like R1 · QwQ were shown only on short inputs (~4K); RL that finds evidence and reasons over long inputs (~120K) was untried (source: external; the paper names no limit of earlier data). In pilots, long-input RL converges slowly, entropy collapses and KL spikes (numbers only in a figure)',
  key: 'Since long-input RL is unstable, warm-up SFT on short (20K) R1-distilled data, then grow input from 20K to 60K and carry 0-accuracy items to the next stage; this moves a short reasoning model to long input with 1.6K verifiable DocQA',
  head: 'How to move reasoning RL to long-document input?',
  left: ['Source: short-input reasoning RL item', ln(22, 60, 640, 20, '<b>Input</b>: a one-line math problem (hundreds of tokens)', 'b5') + ln(22, 108, 640, 20, '<b>Reward</b>: final answer graded by rule', 'b5')
    + ln(22, 176, 640, 20, 'No document to read', 'b8 am')],
  op: 'long docs + numeric · multiple-choice · multi-hop questions',
  right: ['DocQA-RL-1.6K item', ln(22, 52, 660, 18, '<b>Doc</b>: financial report (avg 11K, max 60K tokens)', 'b5') + ln(22, 96, 660, 18, '<b>Q</b>: "Busan plant output growth?" (DocMath-style)', 'b5')
    + ln(22, 140, 660, 18, '<b>Reward</b>: max of exact match and a small LLM judge', 'b5') + ln(22, 184, 660, 19, 'Correct only by finding evidence and computing', 'b8 g')],
  foot: foot(pp('ql1') + ' abstract · §1 · §3.2 · Table 3 · Fig. 2. The question is illustrative.') });
{
  const bars = vbars([['before', 65.6, 'var(--soft2)', '65.6'], ['SFT only', 68.7, 'var(--soft2)', '68.7'], ['SFT + GRPO', 70.3, BLUE, '70.3', 'blue'], ['SFT + DAPO', 70.7, BLUE, '70.7', 'blue']], 60, 14, 70, 215, 150, 200);
  slides.push({ part: 'p4', sub: 'QwenLong-L1: build', short: 'QwenLong-L1 build', ax: [1, 4],
    title: 'Growing length in stages for unstable RL\ntook **65.6 to 70.7** on the same 32B',
    cues: [],
    foot: foot(pp('ql1') + ' §3.2 · Table 3 · §4.1 Table 4 · §4.2 Fig. 5 · §4.3 · §5. Average of 7 DocQA sets; bars start at 60. The 14B SFT gain is the Table 4 value (+0.8; the text says 0.4).'),
    body: flowCard([['R1-distilled warm-up SFT', '5,305 items · 20K input'], ['DocQA-RL 1,591 items', 'DocMath 600 · synth. MC 600 · multi-hop 400', 1], ['Phase I 20K → Phase II 60K', '', 1], ['0-accuracy items to next stage', 'difficulty-aware resampling', 1]])
      + proof(800, '④ Controlled comparison: same 32B · same data distribution', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'Base R1-Distill-Qwen-32B. 14B: 64.2 → SFT 65.0 → GRPO 68.2; starting from long SFT (10K pairs) ends lower at 67.4 after RL. Staged RL · resampling ablations have numbers only in figures', 'b5 m'))
      + tail5(768, 172, 'The conclusion leaves as future work: real-task environments, linear · sparse attention and async rollouts, and turn-level (not token-level) MDPs splitting long context into sequential interactions. The data is 1.6K, and 60K training length is shorter than the 120K max eval input',
        'long-input RL starts from short SFT, grows input length in stages, and carries unsolved items forward') });
}
chg({ part: 'p4', sub: 'MemAgent: what changed', short: 'MemAgent change', ax: [4], bh: 190,
  title: 'MemAgent replaced whole-document input with\n**RL overwriting memory per chunk**',
  why: 'Handling arbitrarily long documents without degradation was open. Length extrapolation and continued pretraining drop on very long input at O(n²) cost; sparse · linear attention needs training from scratch (source: external; no limit of earlier data named). On RULER-HQA QwenLong-L1-32B falls from 72.66 at 7K to 11.72 at 896K',
  key: 'Reading the doc in 5,000-token chunks, overwriting a 1,024-token memory each time, and RL-training all conversations of an item on the final answer’s correctness alone (Multi-Conv DAPO) handles inputs past training length with an 8K context at linear cost',
  head: 'How to handle inputs past training length with a fixed window?',
  left: ['Before: whole input in one context (QwenLong-L1 etc.)', ln(22, 60, 640, 20, '<b>Input</b>: 120-page report + question at once', 'b5') + ln(22, 108, 640, 20, '<b>Cost</b>: quadratic in input length', 'b5')
    + ln(22, 176, 640, 20, 'Accuracy collapses past training length', 'b8 am')],
  op: 'read 5,000-token chunks + overwrite 1,024-token memory',
  right: ['One MemAgent item', ln(22, 52, 660, 18, '<b>Turn 1</b>: Q + chunk 1 → memory "Plant A = Busan"', 'b5') + ln(22, 96, 660, 18, '<b>Turn k</b>: Q + chunk k + memory → overwrite memory', 'b5')
    + ln(22, 140, 660, 18, '<b>Last</b>: memory → "400K"; if right, all turns share advantage', 'b5') + ln(22, 184, 660, 19, 'Context fixed at 8K, cost linear in length', 'b8 g')],
  foot: foot(pp('mem') + ' abstract · §1 · §2.1 · §2.2 · §3.1 · Table 1. Memory content is illustrative.') });
{
  const LX = ['7K', '14K', '28K', '56K', '112K', '224K', '448K', '896K', '1.75M', '3.5M'];
  const X = (i) => 70 + i * 92, Y = (v) => 235 - v * 2.5;
  const line = (vals, c, w, dash) => '<path d="' + vals.map((v, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(v).toFixed(1)).join(' ') + '" style="fill:none;stroke:' + c + ';stroke-width:' + w + (dash ? ';stroke-dasharray:8 6' : '') + '"/>'
    + vals.map((v, i) => '<circle cx="' + X(i) + '" cy="' + Y(v).toFixed(1) + '" r="5" style="fill:' + c + '"/>').join('');
  const g = L(50, 236, 920, 236, 'stroke:var(--mute);stroke-width:1.5') + LX.map((t, i) => T(X(i), 262, t, { z: 16, b: 600, c: 'mute' })).join('')
    + L(X(3) + 20, 10, X(3) + 20, 236, 'stroke:var(--g);stroke-width:2;stroke-dasharray:6 5') + T(X(3) + 28, 226, 'max training length 60K', { a: 'start', z: 16, b: 700, c: 'g' })
    + line([75.00, 67.19, 57.03, 54.69, 44.53, 21.88, 10.94, 2.34], 'var(--mute)', 3) + line([72.66, 75.00, 72.66, 60.94, 31.25, 17.19, 13.28, 11.72], BLUE, 3, 1)
    + line([80.47, 82.03, 82.03, 83.59, 81.25, 77.34, 79.69, 75.78, 78.91, 71.09], NEW, 4)
    + T(X(9), Y(71.09) + 30, 'RL-MemAgent-14B 71.09', { a: 'end', z: 17, b: 800, c: 'g' }) + T(X(7) + 14, Y(2.34) + 2, '14B whole input 2.34', { a: 'start', z: 17, b: 700, c: 'mute' })
    + T(X(7) + 14, Y(11.72) - 22, 'QwenLong-L1-32B 11.72', { a: 'start', z: 17, b: 700, c: 'blue' });
  slides.push({ part: 'p4', sub: 'MemAgent: build', short: 'MemAgent build', ax: [4],
    title: 'Long inputs collapsed, so with memory-agent RL\n**896K holds 75.78** (in-dist. QA)',
    cues: [],
    foot: foot(pp('mem') + ' §3.1 · §3.2 Table 1 · §3.3 Fig. 6 · 7 · App. A.3 · ' + pp('ql15') + ' Table 9. RULER-HQA accuracy (%).'),
    body: flowCard([['RULER-style synthesis from HotpotQA', 'Stage I ~32K tokens, 32,768 items'], ['Stage II up to 60K, 2,560 items', 'mixed with DocQA-RL-1.6K', 1], ['5,000-token chunks · 1,024 memory', 'context 8K', 1], ['RL all turns on correctness alone', 'Multi-Conv DAPO', 1]])
      + proof(800, '④ Table values: Qwen2.5-14B, whole input vs MemAgent + RL', sv(40, 66, 920, 290, g)
        + inner(40, 336, 920, 18, 'Workflow and training change together here; the RL-only controlled comparison is only in a figure (MemAgent without RL also drops with length)', 'b5 m'))
      + tail5(768, 172, 'RULER-HQA uses the same synthesis as the Stage I training data, so evaluation is in-distribution. On out-of-distribution ultra-long tasks MemAgent-14B scores MRCR 128K–512K 6.78 and CorpusQA 1M 9.70 (QwenLong-L1.5 Table 9). Memory is fixed at 1,024 tokens',
        'extrapolation numbers of a fixed memory are rechecked on ultra-long tasks outside the training distribution', NOLIM) });
}
chg({ part: 'p4', sub: 'LoongRL: what changed', short: 'LoongRL change', ax: [3, 4], bh: 190,
  title: 'LoongRL hid the question of short multi-hop QA\n**behind a chain of UUIDs**',
  why: 'QwenLong-L1 left open how to design high-quality RL data, and RL to 60K raised LongBench v1 QA only +4.6 over R1-Distill-Qwen-32B. Hard, verifiable items that retrieval alone cannot solve are rare, and strong performance usually needs training near target length, but 128K rollouts are too costly',
  key: 'Padding short multi-hop QA to 16K with other items’ docs, hiding the real question at the end of a UUID key-value chain and mixing in fake-question chains keeps the answer but defeats retrieval; RL on it induces a plan-retrieve-reason-recheck pattern that generalizes to 128K',
  head: 'How to make an item harder without changing its answer?',
  left: ['Source: HotpotQA multi-hop QA', ln(22, 60, 640, 20, '<b>Docs</b>: a few relevant paragraphs (hundreds of tokens)', 'b5') + ln(22, 108, 640, 20, '<b>Q</b>: "Output in Plant A’s city?"', 'b5')
    + ln(22, 176, 640, 20, 'The question is visible, so retrieval solves it', 'b8 am')],
  op: 'pad to 16K with other docs + UUID chain', metric: 'LongBench v1 QA, same 7B', B: [66.2, '66.2 (plain QA)'], A: [72.4, '72.4 (KeyChain)'], keep: 'same Qwen2.5-7B-Instruct · RL setup · data amount', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['KeyChain item', code(22, 48, 660, ['3f2a… → 9c1d…', '9c1d… → "Output in Plant A’s city?"', '7b04… → fake question'], 17)
    + ln(22, 156, 660, 18, '<b>Instruction</b>: "Start at 3f2a… and answer the question at the chain’s end"', 'b5') + ln(22, 196, 660, 19, 'Only following the chain reveals the real question', 'b8 g')],
  foot: foot(pp('loong') + ' abstract · §1 · §2 · §3.1 · §4.2. UUID values are illustrative; key-value pairs are scattered among distractor docs. Bars: §4.3 Table 4. Bars start at 0.') });
{
  const bars = vbars([['before', 48.9, 'var(--soft2)', '48.9'], ['plain multi-hop QA', 66.2, 'var(--soft2)', '66.2'], ['KeyChain', 72.4, BLUE, '72.4', 'blue']], 40, 4.6, 70, 290, 170, 200);
  slides.push({ part: 'p4', sub: 'LoongRL: build', short: 'LoongRL build', ax: [3, 4],
    title: 'Hiding questions behind chains, as items were easy,\ntook **66.2 (plain QA) to 72.4**',
    cues: [],
    foot: foot(pp('loong') + ' §3.1 · §3.2.2 · §4.2 Table 3 · §4.3 Table 4 · Table 5 · Reproducibility statement. Average of 5 LongBench v1 QA tasks; bars start at 40. Two 7B rows in Table 3 share a NarrativeQA value, likely a typo.'),
    body: flowCard([['seed 277K → pass-rate filter 72K', 'HotpotQA · MuSiQue · 2WikiMultiHopQA'], ['16K distractor context from other docs', ''], ['insert UUID + fake-question chains', '', 1], ['RL mix ~21K', 'KeyChain 7.5K · QA 7.5K · needle 1,024 · math 5K', 1]])
      + proof(800, '④ Controlled comparison: same 7B · RL setup, data swapped', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'KeyChain vs an equal amount of plain QA. Swapping only the verifier: F1 65.1, LLM judge 65.2, exact match 69.2, two-way substring 72.4. Headline: 16K training lifts RULER 128K 69.4 → 76.8 (7B)', 'b5 m'))
      + tail5(768, 172, 'Seeds are only Wikipedia multi-hop QA, in one item format (chain tracing, then QA). No comparison varies only training length, and the base already has a 128K window. Only synthesis code and a few samples are released',
        'hard RL items lengthen the path to the question, not the answer; 16K → 128K generalization stays conditional until length is controlled', NOLIM) });
}
chg({ part: 'p4', sub: 'QwenLong-L1.5: what changed', short: 'L1.5 change', ax: [0, 1], bh: 190,
  title: 'QwenLong-L1.5 turned single-doc DocQA into\n**items with evidence across docs**',
  why: 'QwenLong-L1 data is 1.6K items averaging 11,441 tokens, and existing data stays at NIAH retrieval or single-hop RAG. Beyond 32K even human annotators struggle to write hard questions and verify answers. No post-training recipe combines a hard long-reasoning data pipeline, long-context RL and a beyond-window agent',
  key: 'Extracting KG triples and statistical tables from docs, writing multi-hop questions from paths sampled across docs, and computing answers to corpus-level numeric questions by running SQL yields global multi-evidence items at scale, which retrieval-centric data cannot',
  head: 'How to mass-produce items with evidence spread everywhere?',
  left: ['QwenLong-L1 DocQA item', ln(22, 60, 640, 20, '<b>Doc</b>: one financial report (avg 11K tokens)', 'b5') + ln(22, 108, 640, 20, '<b>Q</b>: "Busan plant output growth?"', 'b5')
    + ln(22, 176, 640, 20, 'Evidence sits inside one document', 'b8 am')],
  op: 'three syntheses: KG path · SQL table · MASE',
  right: ['QwenLong-L1.5 item', ln(22, 52, 660, 18, '<b>KG path</b>: doc 3 (Plant A, located in, Busan) → doc 41 (Busan plant, output, 400K)', 'b5')
    + ln(22, 120, 660, 18, '<b>SQL</b>: tables from dozens of docs; "city with the largest total output" computed by execution', 'b5') + ln(22, 184, 660, 19, 'Path nodes deliberately spread across docs', 'b8 g')],
  foot: foot(pp('ql15') + ' abstract · §1 · §3 · §3.2 · Table 1. Triples and questions are illustrative.') });
{
  const M3 = [['KG path → multi-hop', 'Build a KG from triples in the docs, sample paths spread across docs, and let an LLM write questions', 'LLM turns the path-end entity into a question', 0],
    ['Tables → SQL', 'Collect tables from docs and run SQL to compute answers to corpus-level numeric questions', 'execution result · fixed at build time', 1],
    ['MASE (multi-agent evolution)', 'A proposer poses questions, a solver answers and a verifier checks, evolving the questions', 'verifier agent’s semantic-equivalence call', 0]];
  slides.push({ part: 'p4', sub: 'QwenLong-L1.5: synthesis', short: 'L1.5 synthesis', ax: [0, 1],
    title: 'The three methods source answers differently;\n**only SQL fixes answers when built**',
    cues: [],
    foot: foot(pp('ql15') + ' §3 · §3.1 · §3.2 · §4 · §5.1. Average 34,231 · max 119,932 tokens.'),
    body: M3.map((m, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 380, d: .2 + i * .12, cls: m[3] ? 'gl' : '', head: m[0] },
      inner(30, 84, 480, 19, m[1], 'b5') + sep(232) + inner(30, 250, 480, 18, 'Answer source', 'b8 m') + inner(30, 284, 480, 20, m[2], m[3] ? 'b8 g' : 'b7'))).join('')
      + cardS({ x: 120, y: 752, w: 1680, h: 188, d: .55, head: 'Scale and training' },
        inner(40, 78, 1600, 19, '82,175 docs (~9.2B tokens) → 42.7K synthesized → <b class="g">14.1K</b> after difficulty · dedup · contamination filters. Each batch samples five task types equally (multiple choice · doc multi-hop · general reading · dialogue memory · corpus numeric), and rewards fall back to a gpt-oss-120b judge when the rule (containment) fails', 'b5')) });
}
{
  const b1 = vbars([['before', 61.92, 'var(--soft2)', '61.92'], ['naive GRPO', 67.24, 'var(--soft2)', '67.24'], ['final', 71.82, BLUE, '71.82', 'blue']], 55, 8.9, 50, 250, 150, 200);
  slides.push({ part: 'p4', sub: 'QwenLong-L1.5: build', short: 'L1.5 build', ax: [0, 1],
    title: 'No data-controlled comparison; on the same data\n**the RL method takes 67.24 to 71.82**',
    cues: [],
    foot: foot(pp('ql15') + ' §5.4 Table 9 · §5.5 Table 10 · §7.1 · §7.2. Average of 6 benchmarks (DocMath · LBV2 · Frames · MRCR · CorpusQA · LBV1-QA); bars start at 55.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'Length stages and data (not controlled)' },
        stat(40, 86, 580, '76.35 → 81.53 → 82.69', 'MRCR rising at each RL input stage 20K → 60K → 120K', true)
        + stat(40, 214, 580, '14.1K', 'training data filtered from 42.7K · avg 69.59 after RL stage 1'))
      + proof(800, '④ Controlled comparison: RL method, same 30B-A3B · data', sv(40, 60, 920, 260, b1)
        + inner(40, 326, 920, 18, 'No comparison swaps in QwenLong-L1 data. In the memory-agent frame: MRCR 512K–1M 22.53, CorpusQA 4M 14.29', 'b5 m'))
      + tail5(768, 172, 'Four limits are stated: no synthesis of long-input · long-output tasks or multimodal; synthesis scale bound by proprietary API quotas; AEPO does not solve token-level credit assignment; rule + LLM-judge rewards are weak on open tasks. The memory RL stage dropped full-input performance from 71.59 to 68.53, requiring model merging',
        'global aggregation tasks are trained with staged input length, and the data effect is checked separately by swapping in earlier data') });
}
chg({ part: 'p4', sub: 'Beyond: what changed', short: 'Beyond change', ax: [5], bh: 204,
  title: 'Beyond turned single-format RL data\ninto **a mix of 3 skills · 8 datasets**',
  why: 'Recent work, calling outcome rewards sparse, focused on rewards that grade evidence location · intermediate steps (source: external). DocQA-RL is small and narrow, LoongRL is stuck in one synthetic task format, and pipelines like QwenLong-L1.5 are narrow or closed. On the same 4B · GRPO, existing data lifts the 53.42 average to 55.08 · 57.97',
  key: 'Splitting long-context reasoning into retrieval · multi-evidence synthesis · reasoning, and mixing 8 datasets aimed at each failure (lexical-match reliance, missed evidence, distractor confusion, reasoning decay on long input), improves it with outcome GRPO alone, no reward engineering',
  head: 'How to improve RL with data instead of reward design?',
  left: ['KeyChain item (LoongRL)', code(22, 52, 640, ['3f2a… → 9c1d…', '9c1d… → "Output in Plant A’s city?"'], 17)
    + ln(22, 176, 640, 20, 'Every item is one format: trace a chain, then QA', 'b8 am')],
  op: '3 skills × 8 datasets by failure type', metric: '7-bench avg, same 4B', B: [57.97, '57.97 (KeyChain)'], A: [60.63, '60.63 (Beyond)'], keep: 'same Qwen3-4B · GRPO; data ≈15K vs 14,069', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Beyond mix (14,069 items, 0–64K)', ln(22, 52, 660, 18, '<b>Retrieval</b>: FuzzyNeedle 1,500 · MultiNeedle 1,500', 'b5') + ln(22, 92, 660, 18, '<b>Multi-evidence</b>: CrossEntity 3,521 · WebSearch 684 · MultiQuery 226 · KeyChain 654 · LongDocQA 3,422', 'b5')
    + ln(22, 156, 660, 18, '<b>Reasoning</b>: LongMath 2,562 (variables spread in long docs)', 'b5') + ln(22, 196, 660, 19, 'KeyChain is one part, rebuilt from the same corpus', 'b8 g')],
  foot: foot(pp('bey') + ' abstract · §1 · §2 · §3.1 · Table 1 · §4.2 Table 2. Bars: §4.2 Table 2, Qwen3-4B 7-bench average. Bars start at 0.') });
{
  const bars = vbars([['before', 53.42, 'var(--soft2)', '53.42'], ['DocQA-RL', 55.08, 'var(--soft2)', '55.08'], ['KeyChain-15K', 57.97, 'var(--soft2)', '57.97'], ['Beyond', 60.63, BLUE, '60.63', 'blue']], 50, 14, 70, 215, 150, 200);
  slides.push({ part: 'p4', sub: 'Beyond: build', short: 'Beyond build', ax: [5],
    title: 'Mixing tasks, as data was narrow or closed,\ntook **57.97 to 60.63** on the same 4B',
    cues: [],
    foot: foot(pp('bey') + ' §3.1 · §3.2 · §4.2 Table 2 · §5.1 Table 3 · §5.3 Table 4 · Limitations. Average of 7 benchmarks; bars start at 50.'),
    body: flowCard([['Split into three skills', 'retrieval · multi-evidence · reasoning'], ['8 datasets by failure type', 'Wikidata relations · sibling distractors · MRCR · DeepMath', 1], ['14,069 items, 0–64K long', ''], ['outcome GRPO', 'mostly recall reward · judge for two sets', 1]])
      + proof(800, '④ Controlled comparison: same 4B · GRPO, only data varies', sv(40, 60, 920, 260, bars)
        + inner(40, 320, 920, 18, 'Qwen3-4B; data sizes differ: 1.6K · ~15K · 14,069. 30B-A3B: 64.02 · 64.57 · 68.23. On the same 4B · 50 steps, adding a judge process reward without evidence labels gives 57.58 → 56.29', 'b5 m'))
      + tail5(768, 172, 'The limitations section notes validation only up to Qwen3 30B-A3B, all RL inputs under 64K, and mostly synthetic data that may differ from real long-input distributions. CrossEntity and LongMath are graded by a DeepSeek-V3.2 judge, not rules',
        'long-context RL widens and mixes task types before designing rewards; a comparison with evidence-based process rewards is still missing') });
}

/* ---------- PART 5 정리 ---------- */
{
  const H = ['Data', 'Year', 'Branch', 'Focus axes', 'Source', 'Scale'];
  const cols = [230, 80, 190, 150, 580, 410];
  const A = [H, ['LongAlign', '2024', 'long-input SFT', 'Tasks', 'docs from 9 sources + Claude 2.1 Q · A', '~10k items · 8k–64k tokens'],
    ['LongCite', '2024', 'long-input SFT', 'Cite', 'GLM-4 pretrain docs + coarse-to-fine cites', '44,600 items · up to 128K'],
    ['LongReward', '2024', 'pref. · reward', 'Rule', 'GLM-4 4-axis graded pref. pairs', '10k SFT docs · DPO pairs n/a'],
    ['LongPO', '2025', 'short → long', 'Dir.', 'same model: short-chunk vs long-source answer', '45K at 128K (Mistral-7B)'],
    ['Context synthesis', '2025', 'short → long', 'Dir.', 'human Q · A + LLM-written context', '1.6k instructions']];
  slides.push({ part: 'p5', sub: 'Summary ① SFT · preference · short to long', short: 'Summary ①', cues: [],
    title: 'SFT · preference dug into tasks · cites · grading;\nshort to long dug into **synthesis direction**',
    foot: foot('LongPO also made 16K items at 256K, 2.5K at 512K and 32K for Qwen2.5-7B at 128K.'),
    body: table(120, 352, cols, A, 84, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['QwenLong-L1', '2025', 'verifiable RL', 'Rule · Len.', 'DocMath · R1 synth. MC · multi-hop QA', '1,591 items · up to 60K'],
    ['MemAgent', '2025', 'memory agent', 'Len.', 'RULER-style HotpotQA + DocQA-RL', '32,768 + 2,560 items'],
    ['LoongRL', '2025', 'verifiable RL', 'Diff. · Len.', 'Wikipedia multi-hop QA + UUID chains', '~21K (KeyChain 7,500)'],
    ['QwenLong-L1.5', '2025', 'verifiable RL', 'Hops · Rule', 'KG path · SQL · MASE synthesis', '14.1K · avg 34K tokens'],
    ['Beyond', '2026', 'verifiable RL', 'Tasks', 'mix of 8 datasets over 3 skills', '14,069 items · 0–64K']];
  slides.push({ part: 'p5', sub: 'Summary ② RL · memory', short: 'Summary ②', cues: [],
    title: 'RL and memory moved through verification ·\ndifficulty · length to **task diversity**',
    foot: foot('MemAgent: Stage I synthetic QA plus Stage II items up to 60K. LoongRL ~21K = KeyChain 7,500 · plain QA 7,500 · needle 1,024 · math 5,000.'),
    body: table(120, 352, cols, Bt, 84, 19, (i, j) => j === 3 && i > 0, .2) });
}
{
  const COL = ['long SFT', 'verif. long RL', 'memory', 'data open'];
  const M = [['Nemotron 3 Ultra', [1, 1, 0, 0], 'SFT 512K data · long QA in RLVR'], ['GLM-5', [1, 0, 0, 0], 'long interactions in SFT General Chat'],
    ['QwenLong-L1.5', [0, 1, 1, 0], 'synthetic 14.1K RL + memory RL'], ['MiniCPM5-2B', [0, 1, 0, 1], 'Long-Context 18,046 items (21% of RL)']];
  const cx = (j) => 240 + j * 125;
  let g = COL.map((s, j) => T(cx(j) + 55, 24, s, { z: 17, b: 700, c: 'mute' })).join('') + T(cx(4) + 10, 24, 'Source', { a: 'start', z: 17, b: 700, c: 'mute' });
  g += M.map((m, i) => { const y = 44 + i * 96;
    return T(0, y + 36, m[0], { a: 'start', z: 20, b: 800 }) + m[1].map((v, j) => B(cx(j), y + 10, 110, 44, v ? (j === 1 ? BLUE : NEW) : 'var(--soft2)', v ? (j === 1 ? 'var(--bs)' : 'var(--gs)') : 'var(--soft)', 8)
      + (v ? T(cx(j) + 55, y + 38, 'used', { z: 17, b: 700, c: j === 1 ? 'blue' : 'g' }) : '')).join('') + T(cx(4) + 10, y + 38, m[2], { a: 'start', z: 17, b: 600 }); }).join('');
  slides.push({ part: 'p5', sub: 'Adoption, Dec 2026', short: 'Adoption',
    title: 'Public 2026 recipes put verifiable long-context\nRL data **into post-training too**',
    cues: [cue('Recipe ratios undisclosed', 'Nemotron 3 Ultra first extends length in the pretraining LC-Phase (92% at 1M length, 33B tokens); the report gives no post-training data counts')],
    foot: foot('Nemotron 3 Ultra, 2026, arXiv:2606.15007 §3.1 · §3.1.1 · §3.2 · GLM-5, 2026, arXiv:2602.15763 §3.1 · ' + pp('ql15') + ' · ' + ref('openbmb/UltraData-RL-2609 dataset card', 'https://huggingface.co/datasets/openbmb/UltraData-RL-2609') + ' (Beyond says it released 14,069 items as this subset, differing from the card’s 18,046). Blank = not confirmed in the source.'),
    body: cardS({ x: 120, y: 352, w: 1240, h: 588, d: .2, head: 'Long-context post-training data in public reports' }, sv(40, 84, 1160, 440, g))
      + cardS({ x: 1380, y: 352, w: 420, h: 588, d: .4, cls: 'gl', head: 'How to read' },
        inner(32, 86, 356, 19, 'Every recipe with public data puts rule-graded long QA into its RL stage', 'b5')
        + inner(32, 220, 356, 19, 'DocQA-RL-1.6K is mixed into MemAgent Stage II and used as a baseline by Beyond', 'b5 m')
        + inner(32, 350, 356, 19, '<b class="g">So,</b> new long-context data must be rule-graded multi-evidence QA to enter the RL stage of current recipes', 'b5')) });
}
/* 남은 문제: 후보는 ①과 ②만 한 줄씩 */
{
  const cc = (x, w, d, head, p1, p2, st, on) => cardS({ x, y: 532, w, h: 408, d, head, cls: on ? 'gl' : '' },
    inner(30, 76, w - 60, 18, '<b>① Where it was stuck</b>: ' + p1, 'b5') + inner(30, 186, w - 60, 18, '<b>② Key insight</b>: ' + p2, 'b5') + (st ? inner(30, 336, w - 60, 18, st, 'b5 m') : ''));
  slides.push({ part: 'p5', sub: 'Open problems ① memory and evidence span', short: 'Open: memory · evidence',
    title: 'One open problem is bridging evidence lost by memory\nand **the narrow evidence span of SFT data**',
    cues: [],
    foot: foot('InfMem: Learning System-2 Memory Control for Long-Context Agent, 2026, arXiv:2602.02704 · LongForge, 2026, arXiv:2610.23167 · LongCrafter, 2026, arXiv:2607.06160.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: 'Inherited limits' },
        inner(40, 76, 1600, 19, '<b>MemAgent ⑤</b>: extrapolation is evaluated in-distribution and memory is fixed at 1,024 tokens. <b>LongAlign · LongCite ⑤</b>: synthetic answers are unverified, and how much of the doc an answer uses is not measured', 'b5'))
      + cc(120, 540, .3, 'InfMem · 2026-02', 'MemAgent-style passive memory updates lose the less salient bridging evidence multi-hop needs', 'PreThink-Retrieve-Write actively controls memory updates, trained SFT → RL', '1M MuSiQue: MemAgent 35.91, InfMem 56.86 (Qwen3-4B + RL)', 1)
      + cc(690, 540, .4, 'LongForge · 2026-10', 'In 7 SFT sets answers cover only 12.1% of the doc, and 10× longer docs raise evidence use only ~40%', 'It turns SFT data into evidence-claim reasoning graphs, measures breadth · depth, and synthesizes to fill gaps', 'Measures the LongAlign · LongReward family')
      + cc(1260, 540, .5, 'LongCrafter · 2026-07', 'Long SFT synthesis struggles to control task diversity and lacks explicit faithfulness supervision', 'A 32-subtask taxonomy and cross-paragraph evidence graphs synthesize instructions tied to evidence spans', 'Same axis as LongCite, but does not cite LongCite') });
  slides.push({ part: 'p5', sub: 'Open problems ② external reliance and reward', short: 'Open: external · reward',
    title: 'The other is reliance on external corpora\nand **the sparsity of outcome rewards**',
    cues: [cue('Same idea', 'LongZero’s "answer spec first, documents later" runs the same direction as Context synthesis, but LongZero does not cite it, so the lineage map has no arrow')],
    foot: foot('LongZero: Enhancing Long-Context Reasoning in LLMs from Zero Data, 2026, arXiv:2610.30132 · LongTraceRL, 2026, arXiv:2605.31584 · LongR, 2026, arXiv:2602.05758.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: 'Inherited limits' },
        inner(40, 76, 1600, 19, '<b>LoongRL · QwenLong-L1.5 ⑤</b>: rely on seed QA · real corpora · strong synthesis models. <b>Beyond ⑤</b>: its compared process reward is a judge without evidence labels, so evidence-grounded rewards are not yet compared', 'b5'))
      + cc(120, 540, .3, 'LongZero · 2026-10', 'Existing RL data relies on external corpora and strong teachers (citing LoongRL · QwenLong-L1.5)', 'The trained model first writes a JSON spec of a fictional world’s facts · distractors · question · answer, then expands it into documents', 'Qwen3-4B-Thinking 54.68 → 57.42 · 3,456 items', 1)
      + cc(690, 540, .4, 'LongTraceRL · 2026-05', 'Existing long-context RLVR has easily told-apart distractors and outcome-only rewards, so intermediate reasoning is unsupervised', 'Documents a search agent read but did not cite become hard distractors, and only correct responses get a gold-entity rubric reward', '')
      + cc(1260, 540, .5, 'LongR · 2026-02', 'Sparse outcome-only rewards are not enough to guide complex long-context reasoning', 'Think-and-Read lets the model reread docs mid-reasoning, with a dense reward measuring their use by relative information gain', '~9% gain on LongBench v2') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
