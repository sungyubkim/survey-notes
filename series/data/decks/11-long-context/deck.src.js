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
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '긴 입력 SFT · 선호' },
  { id: 'p3', tag: 'PART 3', name: '짧은 것에서 긴 것으로' },
  { id: 'p4', tag: 'PART 4', name: '검증 가능한 RL · 메모리' },
  { id: 'p5', tag: 'PART 5', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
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
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 긴 입력 문항 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  doc: [0, 236, 128, 44, '긴 문서', [2]], qa: [0, 380, 128, 44, '짧은 QA', [3]],
  gen: [190, 308, 128, 44, '질문 · 답 합성', [2, 4], 0, '방향 · 과제'], ctx: [380, 308, 128, 44, '문맥 구성', [3, 4], 0, '분포 · 난도'], cite: [570, 308, 128, 44, '근거 인용', [2], 1, '인용'],
  resp: [794, 178, 128, 44, '응답 생성', [3]], pref: [944, 178, 128, 44, '선호 쌍', [2, 3]], sft: [1094, 178, 128, 44, 'SFT · DPO'],
  rollout: [794, 438, 128, 44, 'policy rollout', [4]], reward: [944, 438, 128, 44, '보상 계산', [4], 0, '검증'], rl: [1094, 438, 128, 44, 'RL 학습', [4], 0, '일반화'] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = 2~4: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 SFT · 선호', '긴 문서 지시 · 인용 · 4축 채점'], [3, 'PART 3 짧은 → 긴', '짧은 응답 · 사람 QA에서 긴 데이터'], [4, 'PART 4 RL · 메모리', '문맥 구성 · 보상 · 메모리 rollout']],
  2: [['LongAlign', ['doc', 'gen'], '9개 소스 문서에 Claude가 Q · A'], ['LongCite', ['cite'], '답 문장마다 문장 범위 인용'], ['LongReward', ['pref'], '4축 LLM 채점, 최고 · 최저 쌍']],
  3: [['LongPO', ['resp', 'pref'], '짧은 chunk 응답을 chosen으로'], ['Context synthesis', ['qa', 'ctx'], '사람 QA 고정, 문맥을 LLM이 씀']],
  4: [['QwenLong-L1', ['reward', 'rl'], 'EM · judge 보상, 길이 단계 RL'], ['MemAgent', ['rollout', 'rl'], 'chunk마다 메모리 덮어쓰기'], ['LoongRL', ['ctx', 'reward'], 'UUID 체인 뒤 질문, substring EM'],
    ['QwenLong-L1.5', ['gen', 'ctx', 'reward'], 'KG · SQL로 근거를 여러 문서에'], ['Beyond', ['gen'], '실패 유형별 데이터셋 8개 혼합']] };
/* 고정 선: 두 원천이 질문 합성 · 문맥 구성 · 근거 인용을 거쳐 SFT · 선호와 RL로 갈리고, 정답률 0 문항이 더 긴 문맥 단계로 돌아가는 고리(QwenLong-L1) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '긴 입력 문항 한 건이 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + [258, 402].map((y) => ln(128, y, 150, y)).join('') + ln(150, 258, 150, 402) + ar(150, 330, 189, 330)
    + [[318, 379], [508, 569]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(698, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460)
    + [922, 1072].map((a) => ar(a, 200, a + 21, 200) + ar(a, 460, a + 21, 460)).join('')
    + ln(1158, 482, 1158, 545) + ln(1158, 545, 490, 545) + ar(490, 545, 490, 353) + T(510, 572, '정답률 0 문항을 더 긴 다음 단계로', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 데이터가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 데이터가 바꾼 칸, 번호 = 오른쪽 데이터, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.'] };
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
/* 축 띠: 7칸 중 on에 든 칸만 초록 */
const AX = ['분포', '검증', '방향', '난도', '일반화', '과제', '인용'];
const AXN = ['근거 분포', '검증 가능성', '합성 방향', '난이도 조절', '학습 길이 대비 일반화', '과제 다양성', '근거 인용'];
const axStrip = (x, y, on, cw) => { cw = cw || 60; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: a.length > 2 ? 16 : 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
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

/* ---------- 이 deck의 부품 ---------- */
/* 장난감 문서 띠: 0~120쪽 막대 위에 근거(초록) · 방해(주황) 표시. marks = [쪽, 종류('ev' · 'ds'), 위 라벨, 아래 라벨] */
const docBar = (w, marks) => { const px = (p) => (p / 120) * w;
  let s = B(0, 40, w, 36, 'var(--soft2)', 'var(--soft)', 6);
  for (let p = 10; p < 120; p += 10) s += L(px(p), 44, px(p), 72, 'stroke:var(--soft2);stroke-width:1.5');
  s += T(0, 104, '1쪽', { a: 'start', z: 17, b: 600, c: 'mute' }) + T(w, 104, '120쪽', { a: 'end', z: 17, b: 600, c: 'mute' });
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
slides.push({ part: 'cover', plain: true, title: 'Long Context', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'Long Context')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'LongAlign에서 long-context RL 데이터 recipe까지 · 핵심 데이터 10개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['2024 · 출발점', 'LLM이 긴 문서에서 뽑은 SFT · 선호 데이터', 'Claude 2.1 · GLM-4가 긴 문서에서 질문과 답을 만들고, <b class="g">인용이나 4축 채점</b>을 덧붙입니다', [['LongAlign', '긴 지시 약 10k'], ['LongCite', '문장 단위 인용'], ['LongReward', '4축 AI 채점 DPO']]],
    ['2025 상반기 · 짧은 것에서 긴 것으로', '짧은 능력 · 짧은 질문을 긴 입력으로 옮김', '사람이 만든 <b class="g">질문 · 답에 문맥을 덧붙이거나</b>, 짧은 chunk 응답을 선호 쌍의 chosen으로 씁니다', [['Context synthesis', '질문 → 문서'], ['LongPO', '짧은 chunk 선호 쌍']]],
    ['2025 ~ 2026 · 검증 가능한 RL', '자동 채점되는 다중 근거 문항으로 GRPO', '방해 문서 속 multi-hop 질문을 <b class="bl">규칙으로 채점</b>하고, 더 긴 입력은 메모리 agent로 처리합니다', [['QwenLong-L1 · LoongRL', 'DocQA · KeyChain'], ['QwenLong-L1.5', 'KG 경로 · SQL 합성'], ['Beyond · MemAgent', '과제 혼합 · 메모리']]]];
  slides.push({ part: 'p1', sub: '결론', title: 'Long-context 데이터의 경쟁은\n**근거를 찾아 합쳐야만 풀리는 문항으로** 모였습니다', short: '결론',
    cues: [cue('범위', '긴 출력 생성은 12 Writing, 검색 agent 궤적은 07, 도메인 혼합은 17 deck에서 다룹니다. 사전학습 단계의 long-context 확장(ProLong 등)은 계보 배경으로만 씁니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 86, 480, 25, k[1], 'b8') + inner(30, 160, 480, 20, k[2], 'b5')
      + sep(266) + k[3].map((m, j) => inner(30, 284 + j * 44, 270, 19, m[0], 'b7') + inner(310, 284 + j * 44, 200, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: '경쟁의 초점' },
        inner(40, 76, 1600, 21, '긴 입력 전체를 읽어야만 풀리는 문항을 어떻게 만드는가, 그리고 학습 길이보다 긴 입력으로 어떻게 일반화하는가입니다. 공통 구성은 방해 문서가 섞인 16K~64K multi-hop 질문에 GRPO입니다', 'b5')) });
}
/* 동기 ① 앞부분만 읽어도 풀리는 문항 */
{
  const bar = docBar(1500, [[1, 'ev', '근거: 1쪽 "올해 매출 120억 원"', '']]);
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 국소적 문항', short: '동기: 국소적 문항',
    title: '긴 문서 질문이어도 앞부분만 읽어 풀리면\n**긴 입력을 끝까지 읽는 법을** 가르치지 못합니다',
    cues: [cue('이어지는 장', 'Context synthesis는 질문을 먼저 고정하고, LoongRL · QwenLong-L1.5는 근거를 흩어 이 문제를 다룹니다')],
    foot: foot('연례 보고서는 설명용 장난감 예시이고, 이 deck의 샘플은 모두 이 문서를 씁니다. 오른쪽 수치: LongCrafter, 2026, arXiv:2607.06160 §1 · LongForge, 2026, arXiv:2610.23167 §1.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 300, d: .2, head: '장난감 문서: 연례 보고서 120쪽 (약 100K 토큰)' }, sv(90, 110, 1500, 140, bar)
        + inner(90, 248, 1500, 19, '<b>질문</b>: "올해 매출은?" → <b>답</b>: "120억 원". 앞 4K 토큰만 읽어도 맞힙니다', 'b5'))
      + cardS({ x: 120, y: 672, w: 820, h: 268, d: .35, head: '학습 신호가 가리키는 것' },
        inner(36, 84, 748, 19, '정답이 맞아도 모델이 나머지 119쪽을 읽었는지 알 수 없어, 이 문항의 보상은 <b class="am">긴 입력을 읽는 능력</b>을 확인하지 못합니다', 'b5'))
      + cardS({ x: 960, y: 672, w: 840, h: 268, d: .45, cls: 'gl', head: '2026년의 측정' },
        inner(36, 80, 768, 19, 'LongCrafter는 문서에서 바로 질문을 만들면 "단순하고 국소적으로 답할 수 있는 질문"이 나온다고 적습니다', 'b5')
        + inner(36, 160, 768, 19, 'LongForge가 잰 기존 SFT 데이터 7종은 답이 문서의 평균 <b class="g">12.1%</b>만 덮고, 문서가 10배 길어져도 근거 사용은 약 40%만 늘어납니다', 'b5')) });
}
/* 동기 ② 흩어진 근거와 방해 문서 */
{
  const bar = docBar(1500, [[3, 'ev', '3쪽 "A 공장은 부산에 있다"', '근거 1'], [52, 'ds', '52쪽 "김해 공장 생산량 35만 대"', '방해'], [87, 'ev', '87쪽 "부산 공장 생산량 40만 대"', '근거 2']]);
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 흩어진 근거', short: '동기: 흩어진 근거',
    title: '근거가 흩어지고 방해 문서가 섞여야\n**검색 한 번으로 풀리지 않습니다**',
    cues: [cue('이어지는 장', 'LoongRL(UUID 체인) · QwenLong-L1.5(KG 경로 · SQL) · Beyond(8개 과제)가 이런 문항을 합성합니다')],
    foot: foot('사람 주석 한계: ' + pp('ql15') + ' §3. 문서 내용은 설명용 예시.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 300, d: .2, head: '질문: "A 공장이 있는 도시의 공장 생산량은?" → 답: 40만 대' }, sv(90, 104, 1500, 150, bar))
      + cardS({ x: 120, y: 672, w: 540, h: 268, d: .3, head: '검색 한 번이면' },
        inner(30, 80, 480, 19, '"공장 생산량"과 어휘가 가까운 52쪽을 집어 <b class="am">35만 대</b>라고 답합니다', 'b5'))
      + cardS({ x: 690, y: 672, w: 540, h: 268, d: .4, cls: 'gl', head: '두 근거를 이으면' },
        inner(30, 80, 480, 19, '3쪽에서 A 공장 = 부산을 찾고, 87쪽에서 부산 공장을 찾아 <b class="g">40만 대</b>라고 답합니다', 'b5'))
      + cardS({ x: 1260, y: 672, w: 540, h: 268, d: .5, head: '왜 데이터가 드문가' },
        inner(30, 80, 480, 19, 'QwenLong-L1.5는 32K를 넘는 문맥에서는 사람 주석자도 어려운 질문을 만들고 답을 다 검증하기 어렵다고 적습니다', 'b5')) });
}
/* 동기 ③ 학습 길이 밖에서 무너짐 */
{
  const X = (k) => 60 + (Math.log2(k / 4) / Math.log2(1024 / 4)) * 900, Y = (v) => 330 - v * 3;
  const pts = [[4, 78], [8, 79], [16, 78], [32, 76], [64, 55], [128, 34], [256, 20], [512, 12], [1024, 8]];
  const curve = pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1)).join(' ');
  const g = L(60, 330, 980, 330, 'stroke:var(--mute);stroke-width:2') + L(60, 40, 60, 330, 'stroke:var(--mute);stroke-width:2')
    + [4, 16, 64, 256, 1024].map((k) => T(X(k), 360, k >= 1024 ? '1M' : k + 'K', { z: 18, b: 600, c: 'mute' })).join('')
    + T(520, 392, '입력 길이 (토큰, 로그 눈금)', { z: 18, b: 600, c: 'mute' }) + T(40, 30, '정답률', { a: 'start', z: 18, b: 600, c: 'mute' })
    + '<rect x="60" y="40" width="' + (X(32) - 60).toFixed(1) + '" height="290" style="fill:var(--gs)"/>'
    + L(X(32), 40, X(32), 330, 'stroke:var(--g);stroke-width:2.5;stroke-dasharray:8 6') + T(X(32) - 12, 64, '학습 길이 32K', { a: 'end', z: 19, b: 800, c: 'g' })
    + '<path d="' + curve + '" style="fill:none;stroke:var(--ink);stroke-width:4"/>'
    + T(X(512), Y(12) - 24, '학습 길이 밖', { z: 19, b: 800, c: 'amber' });
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ 학습 길이', short: '동기: 학습 길이',
    title: '학습 길이를 넘는 입력에서는 성능이 무너지고\n**목표 길이로 학습하기엔 rollout이 비쌉니다**',
    cues: [cue('이어지는 장', 'LoongRL은 16K 학습의 일반화로, MemAgent는 고정 메모리로, QwenLong-L1.5는 단계적 길이 확장과 memory agent로 답합니다')],
    foot: foot('왼쪽은 개념도이고 곡선은 실측값이 아님. 오른쪽: ' + pp('mem') + ' Table 1 · ' + pp('loong') + ' §1.'),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, head: '개념도: 학습 길이와 입력 길이' }, sv(40, 100, 980, 420, g))
      + cardS({ x: 1200, y: 352, w: 600, h: 588, d: .4, cls: 'gl', head: '원문의 실제 예' },
        inner(36, 84, 528, 19, '<b>QwenLong-L1-32B</b>(최대 60K로 RL)의 RULER-HQA', 'b5')
        + inner(36, 128, 528, 34, '72.66 → <b class="am">11.72</b>', 'b8') + inner(36, 182, 528, 18, '7K 입력 → 896K 입력 (MemAgent Table 1)', 'b5 m')
        + sep(250) + inner(36, 272, 528, 19, 'LoongRL 서론: 강한 긴 문맥 성능은 보통 <b>목표 길이 근처에서 학습</b>해야 얻는데, 128K rollout은 계산 비용이 감당하기 어렵습니다', 'b5')) });
}
/* 계보도: 라벨은 앞 데이터의 남은 한계. "출처: 외부"는 문제가 앞 데이터가 아닌 곳에서 왔다는 뜻. 점선 화살표는 인용하지만 앞 데이터의 한계를 문제로 삼지 않는 연결 */
{
  const W = 250, H = 56, C = [20, 350, 680, 1010, 1340], RY = [50, 150, 250, 380, 480], CY = 592;
  const ST = { sf: [NEW, 'var(--gs)'], sl: [INK, 'var(--soft)'], pr: ['var(--mute)', 'var(--soft)'], rl: [BLUE, 'var(--bs)'], me: [SUB, 'var(--soft)'], c: ['var(--soft2)', 'none'] };
  const nd = (c, r, name, sub, k) => { const x = C[c], y = RY[r];
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 25, name, { z: 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = [[2, 0, 'LongPO', '2025-02 · 짧은 chunk 선호 쌍', 'sl'], [3, 0, 'Context synthesis', '2025-02 · 질문 → 문서', 'sl'],
    [0, 1, 'LongAlign', '2024-01 · 긴 지시 약 10k', 'sf'], [1, 1, 'LongCite', '2024-09 · 문장 인용', 'sf'], [1, 2, 'LongReward', '2024-10 · 4축 AI 채점', 'pr'],
    [0, 3, 'QwenLong-L1', '2025-05 · DocQA-RL 1.6K', 'rl'], [2, 3, 'QwenLong-L1.5', '2025-12 · KG · SQL 합성', 'rl'], [3, 3, 'Beyond', '2026-06 · 8개 과제 혼합', 'rl'],
    [1, 4, 'LoongRL', '2025-10 · KeyChain', 'rl'], [2, 4, 'MemAgent', '2025-07 · 메모리 덮어쓰기', 'me']].map((a) => nd.apply(null, a)).join('');
  s += [['LongZero', '명세 먼저 · 자기 합성'], ['InfMem', '능동 메모리 제어'], ['LongCrafter', '32개 과제 · 근거 그래프'], ['LongForge', '근거 폭 측정'], ['LongTraceRL', '어려운 방해 · rubric'], ['LongR', '정보 이득 보상']]
    .map((c, i) => B(20 + i * 272, CY, 250, 50, ST.c[0], ST.c[1], 10, 1) + T(145 + i * 272, CY + 22, c[0], { z: 18, b: 800, c: 'mute' }) + T(145 + i * 272, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const lab = (x, y, lines, a, c) => lines.map((t, i) => T(x, y + i * 19, t, { a: a || 'start', z: 16, b: 600, c: c || 'ink' })).join('');
  const src = (x, y, lines, a) => lab(x, y, lines, a, 'mute');
  const e = src(20, 64, ['출처: 외부 · 긴 지시', 'SFT 데이터와', '구축 방법 부재'])
    /* 4 LongAlign → Context synthesis */
    + PL([[205, 150], [205, 22], [1135, 22], [1135, 48]], NEW) + lab(1275, 70, ['← 문서 → 질문 합성의 역설 ·', 'LLaMA3.1-8B 23.35 → 19.60'])
    /* 5 LongAlign ⇢ LongPO */
    + PL([[245, 150], [245, 78], [678, 78]], INK, 1) + lab(262, 64, ['사람 주석 비현실 · 강한 LLM 합성은 확장성 없음'])
    + src(690, 126, ['출처: 외부 · LLaMA-3.1은 정렬', '데이터의 0.1%만 긴 데이터'])
    /* 1 LongAlign → LongCite */
    + AR(270, 178, 348, 178, NEW, 2.5) + lab(285, 222, ['합성 답에 근거 표시 없음 ·', 'faithfulness 보장 못함'])
    /* 2 LongAlign → LongReward */
    + PL([[110, 206], [110, 278], [348, 278]], NEW) + lab(124, 300, ['합성 답의 오류 · 누락 ·', 'RLHF는 향후 과제'])
    /* 3 LongCite ⇢ LongReward */
    + AR(560, 206, 560, 248, 'var(--mute)', 2.5, 1) + lab(574, 226, ['SFT 모델은 문맥을', '다 쓰지 못함(관찰 인용)'])
    + src(20, 344, ['출처: 외부 · 짧은 추론 RL의', '성공, 긴 입력 RL은 미개척'])
    /* 11 QwenLong-L1 → Beyond */
    + PL([[250, 380], [250, 352], [1100, 352], [1100, 378]], BLUE) + lab(1088, 342, ['DocQA-RL 1.6K · 규모 · 다양성 제한'], 'end')
    /* 8 QwenLong-L1 → QwenLong-L1.5 */
    + AR(270, 408, 678, 408, BLUE, 2.5) + lab(290, 384, ['1.6K · 평균 11K토큰 · NIAH · single-hop 위주'])
    /* 6 QwenLong-L1 → LoongRL */
    + PL([[110, 436], [110, 508], [348, 508]], BLUE) + lab(124, 530, ['RL 데이터 설계가 열린 질문 ·', '60K rollout 비용'])
    /* 7 QwenLong-L1 ⇢ MemAgent */
    + PL([[230, 436], [230, 458], [720, 458], [720, 478]], SUB, 1) + lab(290, 448, ['학습 길이 밖에서 붕괴 · RULER-HQA 896K 11.72'])
    /* 9 MemAgent ⇢ QwenLong-L1.5 */
    + AR(870, 480, 870, 438, 'var(--mute)', 2.5, 1) + lab(884, 464, ['memory agent 틀 채택'])
    + src(945, 503, ['출처: 외부 · 길이 외삽 · 압축은', '무한 길이에서 성능 저하'])
    /* 12 QwenLong-L1.5 ⇢ Beyond */
    + AR(930, 408, 1008, 408, 'var(--mute)', 2.5, 1) + lab(1275, 400, ['← L1.5: 좁거나 비공개(묶음 인용) ·', 'task 균형 표집 재사용'])
    /* 10 LoongRL → Beyond */
    + PL([[475, 536], [475, 562], [1230, 562], [1230, 438]], BLUE) + lab(1245, 486, ['← KeyChain 하나의', '합성 형식 · 4B 57.97']);
  const LG = [['sf', '긴 입력 SFT'], ['sl', '짧은 것에서 긴 것으로'], ['pr', '선호 · 보상'], ['rl', '검증 가능한 RL'], ['me', '메모리 agent']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 230, y = Math.floor(i / 2) * 34; return B(x, y, 28, 22, ST[g[0]][0], ST[g[0]][1], 6) + T(x + 38, y + 18, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + L(230, 80, 270, 80, 'stroke:var(--mute);stroke-width:2.5;stroke-dasharray:8 6') + T(280, 86, '점선: 부분 연결 · 재료', { a: 'start', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: 'Long-context 데이터는 다섯 갈래로 자랐고\n**RL 갈래는 따로 시작했습니다**', short: '계보도',
    cues: [cue('읽는 법', '라벨은 앞 데이터의 남은 한계이고 "출처: 외부"는 문제가 앞 데이터가 아닌 곳에서 왔다는 뜻입니다. 점선은 인용하지만 앞 데이터의 한계를 문제로 삼지 않거나(부분 연결) 틀만 가져온(재료) 연결입니다'),
      cue('빠진 화살표', 'SFT · 선호 갈래에서 RL 갈래로 가는 인용은 Beyond가 관련 연구로 LongAlign을 든 것(§2) 하나이고, 한계를 문제로 삼지 않아 그리지 않았습니다. Context synthesis → LongZero와 LoongRL → QwenLong-L1.5도 원문 인용이 없어 그리지 않았습니다')],
    foot: foot('라벨 근거: LongCite §5, LongReward §1, Context synthesis §4.1 · Table 3, LongPO §1, LoongRL §1 · §2, MemAgent §1 · Table 1, QwenLong-L1.5 §1 · §2.3 · Table 1, Beyond §1 · §2 · Table 2. 맨 아래 점선 상자는 2026 후보.'),
    body: svg(1330, 192, 470, 100, G(.1, lg)) + svg(120, 312, 1680, 642, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 46)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:226px;height:226px;border-radius:12px;background:var(--soft)"></div>' + inner(50, 242, w - 100, 19, ex, 'b5')
    + inner(30, 474, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 데이터 쪽', short: '축: 데이터 쪽',
    title: '데이터 쪽 네 축은 근거 분포, 합성 방향,\n과제 다양성, **근거 인용입니다**',
    cues: [cue('축 띠 읽는 법', '데이터 장 오른쪽 위의 일곱 칸 띠는 이 장과 다음 장의 일곱 축이고, 그 데이터가 깊게 판 축만 초록으로 칠합니다')],
    body: axCard(120, 405, 0, '답에 필요한 근거가 몇 개, 얼마나 흩어져 있는가', '1쪽 하나 (앞부분)<br>→ 3쪽 + 87쪽 (multi-hop)<br>→ 여러 문서의 표 집계 (SQL)', '경쟁 지점: 검색만으로 풀리지 않게', .2)
      + axCard(545, 405, 2, '문서에서 질문을 뽑는가, 질문에 문서를 붙이는가', '<b>문서 → 질문</b>: LongAlign<br><b>질문 → 문서</b>: Context synthesis<br><b>짧은 chunk 응답 → 긴 원문</b>: LongPO', '경쟁 지점: 긴 문서를 이해하는 강한 LLM 없이', .3)
      + axCard(970, 405, 5, '검색 · 집계 · 다중 근거 · 수학을 얼마나 덮는가', 'DocQA 세 종류 (QwenLong-L1)<br>→ 체인 추적 한 형식 (LoongRL)<br>→ 8개 데이터셋 (Beyond)', '경쟁 지점: 단일 형식의 편향 줄이기', .4)
      + axCard(1395, 405, 6, '답이 문맥의 어디에 근거했는지 표시하는가', '인용 없음<br>→ chunk 인용 (128토큰)<br>→ 문장 범위 인용', '경쟁 지점: 근거 없는 답 줄이기', .5) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 학습 쪽', short: '축: 학습 쪽',
    title: '학습 쪽 세 축은 검증 가능성, 난이도 조절,\n**학습 길이 대비 일반화입니다**',
    cues: [],
    body: axCard(120, 540, 1, '정답을 규칙으로 채점할 수 있는가', 'LLM judge 4축 점수 (LongReward)<br>→ EM과 작은 judge 중 큰 값 (QwenLong-L1)<br>→ 양방향 substring EM (LoongRL)', '경쟁 지점: judge 의존 줄이기', .2)
      + axCard(690, 540, 3, '모델이 가끔만 맞히는 문항을 만드는가', '방해 문서 · UUID 체인 (LoongRL)<br>정답률 0 문항 재표집 (QwenLong-L1)<br>난이도 필터 (QwenLong-L1.5)', '경쟁 지점: GRPO advantage가 0이 되지 않게', .32)
      + axCard(1260, 540, 4, '학습 입력보다 긴 입력에서 유지되는가', '16K 학습 → RULER 128K (LoongRL)<br>60K 학습 → 3.5M (MemAgent)<br>20K → 60K → 120K 단계 (QwenLong-L1.5)', '경쟁 지점: 긴 rollout 비용 줄이기', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, 'Long-context 데이터는 문서에서 보상까지\n**파이프라인의 다른 칸을** 바꿨습니다', '파이프라인 지도');
/* ---------- PART 2 긴 입력 SFT · 선호 ---------- */
mapSlide(PMAPCFG, 'p2', 2, '긴 입력 SFT · 선호 갈래는 문서에 질문을 붙이고\n**인용과 4축 채점으로** 답을 다듬었습니다', 'SFT · 선호 지도');
/* 논문마다 첫 장(변화 장) 위쪽에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'LongAlign: 변화', short: 'LongAlign 변화', ax: [5], bh: 190,
  title: 'LongAlign은 짧은 지시 SFT 데이터를\n**긴 문서 위의 지시 데이터로** 바꿨습니다',
  why: '긴 문맥 연구는 위치 인코딩 확장과 continual training에 집중했고, 긴 사용자 지시용 SFT 데이터와 구축 방법이 없었습니다(출처: 외부). 공개된 LongAlpaca-12k는 논문 · 책뿐입니다. 64K로 확장한 ChatGLM3-6B에 짧은 ShareGPT만 SFT하면 LongBench-Chat이 3.73점(10점 만점)입니다',
  key: '9개 소스의 긴 문서마다 네 종류 과제 프롬프트로 Claude 2.1이 질문과 답을 쓰게 하면 사람 없이 다양한 긴 지시 데이터를 얻고, 그 데이터의 양과 다양성이 긴 과제 성능을 정한다고 봤습니다',
  head: '긴 사용자 지시에 맞춘 SFT 데이터를 만들려면?',
  left: ['원천: 짧은 지시 데이터 (ShareGPT)', ln(22, 60, 640, 20, '<b>입력</b>: "파이썬 리스트를 정렬하는 법은?" (수백 토큰)', 'b5') + ln(22, 108, 640, 20, '<b>답</b>: 사용자와 ChatGPT의 대화', 'b5')
    + ln(22, 196, 640, 20, '긴 문서를 읽는 지시가 없음', 'b8 am')],
  op: '긴 문서 9개 소스 × 과제 프롬프트 4종 × Claude 2.1', metric: 'LongBench-Chat, 같은 6B', B: [3.73, '3.73 (짧은 것만)'], A: [6.21, '6.21 (10k)'], keep: '같은 ChatGLM3-6B-64k · ShareGPT 혼합 (0k만 packing + loss weighting 없음)',
  right: ['LongAlign 샘플', ln(22, 56, 660, 18, '<b>문서</b>: 연례 보고서 120쪽 (8K~64K 토큰 범위)', 'b5') + ln(22, 100, 660, 18, '<b>과제 프롬프트</b>: 일반 · 요약 · 추론 · 정보 추출 중 하나', 'b5')
    + ln(22, 144, 660, 18, '<b>질문 · 답</b>: Claude 2.1이 작성 "올해 매출은?" → "120억 원"', 'b5') + ln(22, 204, 660, 19, '사람 없이 문서 소스와 과제 종류를 넓힘', 'b8 g')],
  foot: foot(pp('align') + ' §1 · §2 · §3.2 · 부록 A · §4.2 Table 2. 질문과 답은 설명용 예시. 막대는 §4.2 Table 2의 긴 데이터 0k 대 10k이고 0에서 시작.') });
{
  const bars = vbars([['0k', 3.73, 'var(--soft2)', '3.73'], ['5k', 5.97, 'var(--soft2)', '5.97'], ['10k', 6.21, NEW, '6.21', 'g'], ['LongAlpaca 12k', 4.46, SUB, '4.46', 'amber']], 0, 24, 70, 215, 150, 200);
  slides.push({ part: 'p2', sub: 'LongAlign: 구축', short: 'LongAlign 구축', ax: [5],
    title: '긴 지시 데이터가 없어 Claude로 합성하자\nLongBench-Chat **3.73이 6.21로** 올랐습니다',
    cues: [],
    foot: foot(pp('align') + ' §3.2 · §4.2 Table 2 · 부록 E. ShareGPT 혼합은 모든 막대에 같고, packing + loss weighting은 0k를 뺀 세 막대에만 적용(§4.2).'),
    body: flowCard([['긴 문서 수집', 'Arxiv · Books3 · C4 · GitHub · Wikipedia 등 9개 소스'], ['과제 프롬프트 4종', '일반 · 요약 · 추론 · 정보 추출', 1], ['Claude 2.1이 질문 · 답 생성', '답 검증 없음'], ['약 10k건 · 8k~64k 토큰', '10%가 중국어', 1]])
      + proof(800, '④ 통제 비교: 같은 ChatGLM3-6B-64k, 긴 데이터만 바꿈', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'MT-Bench는 5.34 · 5.51 · 5.5로 짧은 지시 능력이 유지됩니다. LongBench 문서 QA는 LongAlpaca-12k가 조금 높습니다(Single-Doc 65.8 대 64.0)', 'b5 m'))
      + tail5(768, 172, '한계 절은 과제가 QA · 요약 · 추론에 머물고, 64K · 10B급까지만 실험했으며, long context RLHF를 유망한 방향으로 남긴다고 적습니다. 원문 구성에서 보이는 한계는 Claude 2.1이 쓴 답을 따로 검증하지 않는다는 점입니다',
        '긴 지시 데이터는 문서 소스와 과제 종류부터 넓히고, 답이 문서에 근거했는지는 따로 확인합니다') });
}
chg({ part: 'p2', sub: 'LongCite: 변화', short: 'LongCite 변화', ax: [6], bh: 190,
  title: 'LongCite는 근거 표시 없는 답을\n**문장 단위 인용이 붙은 답으로** 바꿨습니다',
  why: 'LongAlign식 LLM 합성 QA는 답의 faithfulness를 보장하지 못해 환각을 낳고, 답에 근거 표시가 없어 사용자가 검증하기 어렵습니다. 상용 모델의 인용 F1은 약 0.5이고 GPT-4o의 평균 인용 길이는 220토큰(약 6문장)입니다. 답과 인용을 한 번에 만들면 정답률도 떨어집니다',
  key: '답과 인용을 한 번에 만들지 않고, 먼저 QA를 만든 뒤 답 문장으로 128토큰 chunk를 검색해 붙이고 그 안에서 문장 범위로 좁히면(coarse-to-fine) 답을 바꾸지 않고 문장 단위 인용 데이터를 만든다고 봤습니다',
  head: '답을 바꾸지 않고 근거를 표시하려면?',
  left: ['LongAlign 샘플', ln(22, 60, 640, 20, '<b>질문</b>: "A 공장이 있는 도시의 생산량은?"', 'b5') + ln(22, 108, 640, 20, '<b>답</b>: "A 공장은 부산에 있고, 생산량은 40만 대입니다"', 'b5')
    + ln(22, 196, 640, 20, '어느 문장이 근거인지 표시가 없음', 'b8 am')],
  op: '답 먼저 생성 → chunk 인용 → 문장 인용', metric: '정답률 평균, GLM-4-9B', B: [65.6, '65.6 (인용 없음)'], A: [70.4, '70.4 (인용 포함)'], keep: '같은 GLM-4-9B · QA 쌍 · ShareGPT 76k 혼합',
  right: ['LongCite 샘플', ln(22, 56, 660, 18, '<b>답 문장 1</b>: "A 공장은 부산에 있고" <b class="g">[3쪽 문장]</b>', 'b5') + ln(22, 100, 660, 18, '<b>답 문장 2</b>: "생산량은 40만 대입니다" <b class="g">[87쪽 문장]</b>', 'b5')
    + ln(22, 144, 660, 18, '<b>버림</b>: 인용이 붙은 답 문장이 20% 미만인 사례', 'b5') + ln(22, 204, 660, 19, '답 문장마다 원문의 문장 범위를 가리킴', 'b8 g')],
  foot: foot(pp('cite') + ' §1 · §2.4 · §3.1 · §5 · Table 3. 인용 표기는 설명용 예시. 막대는 §4.1 Table 3의 정답률 평균이고 0에서 시작.') });
{
  const tb = mtab([['모델 (정답률 평균)', '인용 없이 학습', '인용 포함 학습'], ['GLM-4-9B', '65.6', '70.4'], ['Llama-3.1-8B', '67.6', '71.7']], [0, 360, 620], 900, (i, j) => i > 0 && j === 2);
  slides.push({ part: 'p2', sub: 'LongCite: 구축', short: 'LongCite 구축', ax: [6],
    title: '합성 답의 근거가 보장되지 않아 인용을 붙이자\n같은 QA에서 **정답률 65.6이 70.4로** 올랐습니다',
    cues: [],
    foot: foot(pp('cite') + ' §3.1 · §3.3 · §4.1 Table 3 · Table 2 · §4.2.2 Table 5 · §4.3. 서론의 "16%/28% 향상"은 GovReport 한 과제 값이라 평균을 씀. 두 행 모두 ShareGPT 76k 혼합.'),
    body: flowCard([['GLM-4 사전학습 문서 5만 건', ''], ['LongAlign 방법으로 QA 생성', 'GLM-4 Self-Instruct'], ['chunk 인용 → 문장 인용', '128토큰 chunk 검색 후 범위 좁힘', 1], ['인용 20% 미만 제거 → 44,600건', '최대 128K 토큰', 1]])
      + proof(800, '④ 통제 비교: 같은 base · 같은 QA 쌍, 인용 유무만 다름', sv(40, 84, 920, 160, tb)
        + inner(40, 256, 920, 18, '인용 F1 평균은 LongCite-8B 72.0 · 9B 69.2로 GPT-4o 65.6보다 높습니다. 인용 20% 필터를 빼면 LongBench-Chat 인용 F1이 63.6에서 61.2로 떨어집니다', 'b5 m'))
      + tail5(768, 172, 'QA 쌍 자체는 GLM-4 Self-Instruct로 만들고 답의 정확성은 따로 검증하지 않습니다. GPT-4o 인용 채점은 대명사 때문에 사람보다 낮게 나오고, GovReport에서는 인용 단위가 거친 상용 모델에 뒤지며, 학습은 SFT까지입니다',
        '긴 문맥 SFT 답에는 문장 단위 근거를 붙여 학습합니다. 정답률도 함께 오릅니다', NOLIM) });
}
chg({ part: 'p2', sub: 'LongReward: 변화', short: 'LongReward 변화', ax: [1], bh: 190,
  title: 'LongReward는 LLM이 쓴 긴 SFT 답을\n**4축 AI 채점 선호 쌍으로** 다듬었습니다',
  why: 'LongAlign식 합성 SFT 답은 요구를 어기거나 논리 오류 · 지어낸 내용 · 누락을 담고, SFT 모델은 문맥을 다 쓰지 못합니다(LongCite 관찰 인용). LongAlign이 향후 과제로 남긴 긴 문맥 RLHF는 사람 라벨을 늘릴 수 없고 믿을 만한 긴 문맥 reward model이 없습니다. 짧은 문맥 RM의 사람 선호 일치율은 58.3%입니다',
  key: '기성 LLM이 helpfulness · logicality · faithfulness · completeness 네 축으로 0~10점을 매기되, faithfulness는 응답을 사실 문장으로 쪼개 문맥 chunk와 대조하고 completeness는 구간마다 관련 정보를 먼저 뽑게 하면, 긴 문맥에서도 믿을 만한 선호 쌍을 만든다고 봤습니다',
  head: '정답이 없는 긴 문맥 응답을 누가 채점하는가?',
  left: ['LongAlign식 SFT 응답', ln(22, 60, 640, 20, '<b>질문</b>: "A 공장 생산량은?"', 'b5') + ln(22, 108, 640, 20, '<b>답</b>: "40만 대이며 전년보다 늘었습니다"', 'b5')
    + ln(22, 176, 640, 20, '"전년보다 늘었다"는 문서에 없음', 'b8 am')],
  op: '응답 10개 × 4축 LLM 채점 → 최고 · 최저 쌍', metric: '긴 과제 평균, Llama-3.1-8B', B: [55.0, '55.0 (SFT)'], A: [59.9, '59.9 (4축 DPO)'], keep: '같은 SFT · 프롬프트 · 응답 10개 · DPO',
  right: ['LongReward 선호 쌍', ln(22, 52, 660, 18, '<b>faithfulness</b>: 사실 문장 2개 중 1개가 문맥에 없음 → 낮은 점수', 'b5') + ln(22, 96, 660, 18, '<b>completeness</b>: 구간마다 뽑은 관련 정보와 대조', 'b5')
    + ln(22, 140, 660, 18, '<b>chosen</b> 최고점 응답 · <b>rejected</b> 최저점 응답 → DPO', 'b5') + ln(22, 184, 660, 19, '문맥 근거로 채점한 선호 쌍', 'b8 g')],
  foot: foot(pp('rew') + ' §1 · §3 · §4.1 · §4.7 Table 7. 응답과 점수는 설명용 예시. 막대는 §4.4 Table 2(GPT-4o 채점)이고 0에서 시작.') });
{
  const bars = vbars([['SFT', 55.0, 'var(--soft2)', '55.0'], ['짧은 RM', 56.2, 'var(--soft2)', '56.2'], ['큰 모델 대비', 56.2, 'var(--soft2)', '56.2'], ['LongReward', 59.9, NEW, '59.9', 'g']], 50, 14, 70, 215, 150, 200);
  slides.push({ part: 'p2', sub: 'LongReward: 구축', short: 'LongReward 구축', ax: [1],
    title: '합성 답의 오류를 4축 채점 DPO로 줄이자\n같은 SFT에서 **평균 55.0이 59.9로** 올랐습니다',
    cues: [],
    foot: foot(pp('rew') + ' §4.1 · §4.4 Table 2 · §4.6 Table 6 · §4.7 Table 7 · §6. 긴 과제 평균은 GPT-4o 채점. 세로축은 50에서 자름.'),
    body: flowCard([['GLM-4 사전학습 문서 10k', 'SFT 데이터도 LongAlign 방법'], ['프롬프트당 응답 10개 샘플', ''], ['GLM-4가 4축 0~10점 채점', '사실 분해 대조 · 구간별 정보 추출', 1], ['최고 · 최저 응답 → DPO', '쌍 총수는 원문에 없음', 1]])
      + proof(800, '④ 통제 비교: 같은 SFT · 같은 프롬프트, 선호 신호만 다름', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'Llama-3.1-8B 기준이고 GLM-4-9B는 56.6 · 59.9 · 60.5 · 62.1입니다. 사람이 판정한 464쌍의 선호 일치율은 LongReward 66.2%, 짧은 RM 58.3%입니다', 'b5 m'))
      + tail5(768, 172, '한계 절은 셋입니다. GLM-4 같은 잘 정렬된 LLM이 QA 하나에 수십 번 API 호출로 채점해야 해 작은 긴 문맥 RM이 향후 과제이고, 64K · 10B급까지만 실험했으며, 평생 대화 · 긴 이력 agent 과제로의 확장이 남았습니다. 사람 일치율도 66.2%입니다',
        '정답이 없는 긴 문맥 응답은 사실 단위로 문맥과 대조해 채점한 선호 쌍으로 다듬습니다') });
}

/* ---------- PART 3 짧은 것에서 긴 것으로 ---------- */
mapSlide(PMAPCFG, 'p3', 3, '짧은 것에서 긴 것으로 갈래는\n**짧은 응답 · 사람 QA를 긴 데이터로** 옮겼습니다', '짧은→긴 지도');
chg({ part: 'p3', sub: 'LongPO: 변화', short: 'LongPO 변화', ax: [2], bh: 190,
  title: 'LongPO는 외부 긴 문맥 주석을\n**같은 모델의 짧은 chunk 응답으로** 바꿨습니다',
  why: '긴 문맥 정렬에는 주석이 없습니다. 사람 주석은 길이가 늘수록 비현실적이고, 강한 LLM 합성은 확장성이 없으며(LongAlign 인용), 짧은 데이터를 이어 붙이면 성능이 나쁩니다. LLaMA-3.1은 정렬 데이터의 0.1%만 긴 데이터로 씁니다(출처: 외부). Mistral-7B-Instruct-v0.2의 ∞Bench 평균은 13.82입니다',
  key: '같은 모델도 관련 짧은 chunk만 보고 낸 응답이 긴 전체 문서를 보고 낸 응답보다 낫기 때문에, 둘을 chosen · rejected로 짝짓고 short-to-long KL로 묶으면 외부 주석 없이 짧은 정렬 능력을 긴 문맥으로 옮기면서 짧은 능력도 지킨다고 봤습니다',
  head: '긴 문맥 주석 없이 정렬 신호를 얻으려면?',
  left: ['원천: 같은 모델의 짧은 chunk 응답', ln(22, 60, 640, 20, '<b>입력</b>: 보고서에서 뽑은 chunk 하나 (최대 32K)', 'b5') + ln(22, 108, 640, 20, '<b>지시</b>: 모델이 그 chunk에서 생성 "A 공장 생산량은?"', 'b5')
    + ln(22, 156, 640, 20, '<b>응답 y<sub>S</sub></b>: 짧은 입력이라 잘 답함', 'b5') + ln(22, 196, 640, 19, '긴 원문을 넣으면 같은 지시에 더 못 답함', 'b8 am')],
  op: '같은 지시를 긴 원문에 다시 물어 짝지음',
  right: ['LongPO 선호 쌍', ln(22, 52, 660, 18, '<b>입력</b>: 긴 원문 전체 (128K~512K) + 같은 지시', 'b5') + ln(22, 96, 660, 18, '<b>chosen</b>: y<sub>S</sub> (짧은 chunk 응답) · <b>rejected</b>: y<sub>L</sub> (긴 원문 응답)', 'b5')
    + ln(22, 140, 660, 18, '<b>KL</b>: 긴 입력의 출력 분포를 짧은 입력 쪽에 묶음', 'b5') + ln(22, 190, 660, 19, '정책은 전체 길이로 학습 · 짧은 입력 학습이 아님', 'b8 g')],
  foot: foot(pp('po') + ' §1 · §3.1 · §3.3 · §4.1 · Table 1. 초록은 "compressed short-context"라 쓰지만 방법은 압축이 아니라 chunk 발췌. 지시는 설명용 예시.') });
{
  const bars = vbars([['학습 전', 13.82, 'var(--soft2)', '13.82'], ['SFT (chosen만)', 30.03, 'var(--soft2)', '30.03'], ['DPO', 25.56, 'var(--soft2)', '25.56'], ['LongPO', 39.27, NEW, '39.27', 'g']], 0, 3.8, 70, 215, 150, 200);
  slides.push({ part: 'p3', sub: 'LongPO: 구축', short: 'LongPO 구축', ax: [2],
    title: '긴 문맥 주석이 없어 자기 생성 쌍을 쓰자\n∞Bench가 **SFT 30.03보다 높은 39.27**입니다',
    cues: [],
    foot: foot(pp('po') + ' §4.1 · §5.1 Table 1 · Fig. 3 · 부록 B.3. ∞Bench 평균, Mistral-7B 원 window는 32K.'),
    body: flowCard([['긴 문서를 최대 32K chunk로', '문서당 최대 4개'], ['짧은 chunk로 지시 · 응답 생성', '모델 자신', 1], ['긴 원문 + 같은 지시로 응답', ''], ['짧은 쪽 chosen · 긴 쪽 rejected + KL', 'Mistral-7B 128K에 다중 턴 45K건', 1]])
      + proof(800, '④ 통제 비교: 같은 Mistral-7B · 같은 128K 자기 생성 데이터', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'RULER 평균은 66.4 · 73.15 · 65.62 · 86.06. MMLU는 LongPO 후 59.99로 학습 전 59.15를 유지하고 SFT · DPO는 떨어집니다(그림). headline: 512K까지 반복하면 41.21', 'b5 m'))
      + tail5(768, 172, '지시가 최대 32K chunk 하나에서 만들어져 여러 chunk에 걸친 근거를 묶는 질문은 겨냥하지 않습니다. 정책은 128K~512K 전체 길이로 학습하므로 학습 비용은 그대로 깁니다(256K · 512K는 A800 16장). Qwen2.5-7B에서는 LongBench-Chat이 5.80에서 5.75로 오르지 않습니다',
        '긴 문맥 주석이 없으면 짧은 입력 응답을 chosen으로 쓰되, 정책 학습은 목표 길이에서 합니다', NOLIM) });
}
chg({ part: 'p3', sub: 'Context synthesis: 변화', short: 'CS 변화', ax: [2], bh: 190,
  title: 'Context synthesis는 문서 → 질문 합성을\n**질문 → 문서 합성으로** 뒤집었습니다',
  why: 'LongAlign식 instruction synthesis는 길이만 챙기고 품질 · 난이도 · 다양성을 놓치며, 합성 품질이 바로 그 긴 문서를 이해하는 LLM 능력에 묶이는 역설이 있습니다. 원 문서에는 방해 정보도 적습니다. LLaMA3.1-8B에 LongAlign 9.9k를 더하면 LongBench 평균이 23.35에서 19.60으로 떨어집니다',
  key: '사람이 만든 고품질 질문 · 답을 고정하고 LLM이 그것을 뒷받침하는 배경 문맥(방해 정보 포함, 약 2,000단어)을 쓰게 하면, 합성물이 입력 일부에 그쳐 질문 · 답 품질이 보존되고 긴 문서를 이해하는 강한 LLM이 필요 없다고 봤습니다',
  head: '긴 문서 이해에 기대지 않고 긴 지시 데이터를 만들려면?',
  left: ['LongAlign 방식 (instruction synthesis)', ln(22, 60, 640, 20, '<b>입력</b>: 연례 보고서 120쪽', 'b5') + ln(22, 108, 640, 20, '<b>합성</b>: LLM이 보고서를 읽고 질문 · 답을 씀', 'b5')
    + ln(22, 176, 640, 20, '질문 품질이 LLM의 긴 문서 이해에 묶임', 'b8 am')],
  op: '사람 질문 · 답 고정 → LLM이 문맥 생성', metric: 'LongBench 평균, LLaMA3.1-8B', B: [25.39, '25.39 (문서 먼저)'], A: [38.57, '38.57 (질문 먼저)'], keep: '같은 base · 1.6k · 표본 · 도메인',
  right: ['Context synthesis 샘플', ln(22, 52, 660, 18, '<b>고정</b>: 사람 주석 질문 · 답 (LongBench 하위 과제 학습 세트)', 'b5') + ln(22, 96, 660, 18, '<b>합성</b>: 그 답이 나오는 배경 문맥 약 2,000단어, 방해 정보 포함', 'b5')
    + ln(22, 140, 660, 18, '<b>학습 입력</b>: 합성 문맥 10개를 이어 붙임', 'b5') + ln(22, 184, 660, 19, '합성물은 입력의 일부 (역번역과 같은 구조)', 'b8 g')],
  foot: foot(pp('cs') + ' §1 · §4.1 · §4.2 · §5.1 각주 11 · Table 3. 문맥 생성 모델은 gpt-4o-mini. 막대는 §5.2 Table 3이고 0에서 시작.') });
{
  const bars = vbars([['문서 → 질문', 25.39, 'var(--soft2)', '25.39'], ['질문 → 문서', 38.57, NEW, '38.57', 'g'], ['문서 → 질문', 24.66, 'var(--soft2)', '24.66'], ['질문 → 문서', 33.42, NEW, '33.42', 'g']], 15, 6.2, 60, 225, 160, 200);
  slides.push({ part: 'p3', sub: 'Context synthesis: 구축', short: 'CS 구축', ax: [2],
    title: '합성 품질이 LLM 이해에 묶여 방향을 뒤집자\n같은 1.6k에서 **25.39가 38.57로** 올랐습니다',
    cues: [],
    foot: foot(pp('cs') + ' §4.2 · §5.1 · §5.2 Table 3 · §6 Fig. 4 · Limitations. LongBench 8과제 평균, 세로축은 15에서 자름.'),
    body: flowCard([['사람 주석 질문 · 답 선택', 'LongBench 8개 하위 과제 × 200 = 1.6k'], ['LLM이 배경 문맥 생성', '약 2,000단어 · 방해 정보 포함', 1], ['합성 문맥 10개를 이어 붙임', ''], ['일반 지시 데이터와 섞어 SFT', '']])
      + proof(800, '④ 통제 비교: 같은 base · 1.6k · 표본, 생성 방향만 다름', sv(40, 60, 920, 260, bars + T(260, 266, 'LLaMA3.1-8B', { z: 18, b: 700, c: 'mute' }) + T(710, 266, 'LLaMA2-7B-64k', { z: 18, b: 700, c: 'mute' }))
        + inner(40, 340, 920, 18, '문맥 없이 지시만 학습해 비교하면 문서 → 질문 데이터는 긴 문맥을 붙여도 이득이 없습니다(그림에만 수치)', 'b5 m'))
      + tail5(768, 172, '한계 절은 평가가 문서 QA · 요약에 머물고, 큰 지시 풀에서 문맥 의존 지시를 자동으로 고르는 검증 틀이 향후 과제라고 적습니다. 다중 문서 QA는 사람 주석 데이터와 격차가 남고, 질문 · 답이 평가와 같은 LongBench 하위 과제의 학습 세트에서 왔습니다',
        '긴 SFT 데이터는 질문 · 답 품질을 먼저 확보하고, 문맥은 그 답을 뒷받침하도록 나중에 붙입니다') });
}
/* 통념 반례 단독 장 */
{
  const bars = vbars([['일반 데이터만', 23.35, 'var(--soft2)', '23.35'], ['+ LongAlign 9.9k', 19.60, SUB, '19.60', 'amber'], ['+ 문서 → 질문 1.6k', 25.39, 'var(--soft2)', '25.39'], ['+ 질문 → 문서 1.6k', 38.57, NEW, '38.57', 'g']], 10, 9, 20, 195, 150, 330);
  slides.push({ part: 'p3', sub: 'Context synthesis: 통념 반례', short: 'CS 반례',
    title: '통념은 긴 SFT 데이터가 많을수록 좋다는 것이지만\n같은 1.6k에서 **합성 방향만 바꾸자 25.39가 38.57로** 올랐습니다',
    cues: [],
    foot: foot(pp('cs') + ' Table 3 · §3.3 · §5.1 각주 11 · ' + pp('align') + ' §4.2 · ProLong, 2024, arXiv:2410.02660 §5. 세로축은 10에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 860, h: 588, d: .2, cls: 'gl', head: '④ 같은 LLaMA3.1-8B, 더한 데이터만 다름' }, sv(40, 70, 780, 390, bars)
        + inner(40, 486, 780, 19, '<b class="g">그래서</b> 긴 SFT 데이터를 늘리기 전에 지시 품질과 문맥 결합부터 확인합니다. 길이보다 이 둘이 먼저입니다', 'b5'))
      + cardS({ x: 1000, y: 352, w: 800, h: 588, d: .35, head: '통념의 출처와 단서' },
        inner(36, 80, 728, 19, '<b>통념</b>: LongAlign은 같은 ChatGLM3-6B-64k에서 긴 데이터 0k → 10k로 LongBench-Chat 3.73 → 6.21을 보이고, 다양한 길이의 긴 데이터를 상당량 넣어야 한다고 적습니다', 'b5')
        + inner(36, 210, 728, 19, '<b>단서 1</b>: 두 논문은 base와 지표가 달라 숫자를 한 축에 놓지 않습니다', 'b5 m')
        + inner(36, 286, 728, 19, '<b>단서 2</b>: 질문 · 답은 평가와 같은 LongBench 하위 과제의 학습 세트이고, 합성 문맥 10개를 이어 붙인 길이로 학습했습니다. 논문 스스로 긴 문맥 학습이 여전히 최적이라고 적습니다', 'b5 m')
        + inner(36, 430, 728, 19, '<b>같은 방향</b>: 사전학습 논문 ProLong도 합성 긴 SFT 데이터를 1%만 섞어도 성능이 떨어진다고 보고합니다', 'b5 m')) });
}

/* ---------- PART 4 검증 가능한 RL · 메모리 ---------- */
mapSlide(PMAPCFG, 'p4', 4, '검증 가능한 RL · 메모리 갈래는\n**문맥 구성 · 보상 · rollout을** 바꿨습니다', 'RL · 메모리 지도');
chg({ part: 'p4', sub: 'QwenLong-L1: 변화', short: 'QwenLong-L1 변화', ax: [1, 4], bh: 190,
  title: 'QwenLong-L1은 짧은 입력의 추론 RL을\n**긴 문서 QA의 검증 가능한 RL로** 옮겼습니다',
  why: 'R1 · QwQ 같은 추론 RL의 이득은 짧은 입력(약 4K)에서만 확인됐고, 긴 입력(약 120K)에서 근거를 찾아 추론하는 RL은 미개척입니다(출처: 외부, 원문은 앞 데이터의 한계를 밝히지 않음). 예비 실험에서 긴 입력 RL은 보상 수렴이 늦고 entropy가 크게 줄며 KL이 튑니다(그림에만 수치)',
  key: '긴 입력 RL이 불안정하므로 짧은 길이(20K)의 R1 증류 데이터로 warm-up SFT를 하고, 입력 길이를 20K에서 60K로 늘리며 정답률 0이던 문항을 다음 단계로 넘기면, 검증 가능한 DocQA 1.6K로 짧은 추론 모델을 긴 입력으로 옮긴다고 봤습니다',
  head: '추론 RL을 긴 문서 입력으로 옮기려면?',
  left: ['원천: 짧은 입력 추론 RL 문항', ln(22, 60, 640, 20, '<b>입력</b>: 수학 문제 한 줄 (수백 토큰)', 'b5') + ln(22, 108, 640, 20, '<b>보상</b>: 최종 답을 규칙으로 채점', 'b5')
    + ln(22, 176, 640, 20, '읽어야 할 문서가 없음', 'b8 am')],
  op: '긴 문서 + 수치 · 객관식 · multi-hop 질문',
  right: ['DocQA-RL-1.6K 문항', ln(22, 52, 660, 18, '<b>문서</b>: 재무 보고서 (평균 11K, 최대 60K 토큰)', 'b5') + ln(22, 96, 660, 18, '<b>질문</b>: "부산 공장의 생산량 증가율은?" (DocMath형 수치)', 'b5')
    + ln(22, 140, 660, 18, '<b>보상</b>: exact match와 작은 LLM judge 중 큰 값', 'b5') + ln(22, 184, 660, 19, '문서에서 근거를 찾아 계산해야 맞는 정답', 'b8 g')],
  foot: foot(pp('ql1') + ' 초록 · §1 · §3.2 · Table 3 · Fig. 2. 질문은 설명용 예시.') });
{
  const bars = vbars([['학습 전', 65.6, 'var(--soft2)', '65.6'], ['SFT만', 68.7, 'var(--soft2)', '68.7'], ['SFT + GRPO', 70.3, BLUE, '70.3', 'blue'], ['SFT + DAPO', 70.7, BLUE, '70.7', 'blue']], 60, 14, 70, 215, 150, 200);
  slides.push({ part: 'p4', sub: 'QwenLong-L1: 구축', short: 'QwenLong-L1 구축', ax: [1, 4],
    title: '긴 입력 RL이 불안정해 길이를 단계로 늘리자\n같은 32B에서 **65.6이 70.7로** 올랐습니다',
    cues: [],
    foot: foot(pp('ql1') + ' §3.2 · Table 3 · §4.1 Table 4 · §4.2 Fig. 5 · §4.3 · §5. 7개 DocQA 평균, 세로축은 60에서 자름. 14B SFT 향상은 Table 4 값(+0.8, 본문은 0.4).'),
    body: flowCard([['R1 증류 warm-up SFT', '5,305건 · 입력 20K'], ['DocQA-RL 1,591건', 'DocMath 600 · 합성 객관식 600 · multi-hop 400', 1], ['Phase I 20K → Phase II 60K', '', 1], ['정답률 0 문항을 다음 단계로', 'difficulty-aware 재표집', 1]])
      + proof(800, '④ 통제 비교: 같은 R1-Distill-Qwen-32B · 같은 데이터 분포', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, '14B: 64.2 → SFT 65.0 → GRPO 68.2이고, 긴 SFT(10K 쌍)로 시작하면 RL 후 67.4로 더 낮습니다. 단계 RL · 재표집 ablation은 그림에만 수치', 'b5 m'))
      + tail5(768, 172, '결론은 실제 과제로 환경 넓히기, linear · sparse attention과 비동기 rollout, token 단위가 아닌 turn 단위 MDP로 긴 문맥을 순차 상호작용으로 쪼개기를 향후 과제로 둡니다. 데이터는 1.6K이고 학습 길이 60K가 평가 최대 입력 120K보다 짧습니다',
        '긴 입력 RL은 짧은 SFT로 시작해 입력 길이를 단계로 늘리고, 못 푼 문항을 다음 단계로 넘깁니다') });
}
chg({ part: 'p4', sub: 'MemAgent: 변화', short: 'MemAgent 변화', ax: [4], bh: 190,
  title: 'MemAgent는 문서 전체를 한 번에 넣는 입력을\n**chunk마다 메모리를 덮어쓰는 RL로** 바꿨습니다',
  why: '무한히 긴 문서를 성능 저하 없이 처리하는 일이 남았습니다. 길이 외삽과 continued pre-training은 아주 긴 입력에서 떨어지고 O(n²) 비용이 들며, sparse · linear attention은 처음부터 학습해야 합니다(출처: 외부, 원문은 앞 데이터의 한계를 밝히지 않음). RULER-HQA에서 QwenLong-L1-32B는 7K 72.66에서 896K 11.72로 떨어집니다',
  key: '문서를 5,000토큰 chunk로 차례로 읽으며 1,024토큰 메모리를 매번 덮어쓰게 하고, 최종 답의 정답 여부 하나로 한 문항에서 나온 모든 대화를 함께 RL(Multi-Conv DAPO)하면, 8K context로 학습 길이 밖의 입력을 선형 비용으로 처리한다고 봤습니다',
  head: '학습 길이 밖의 입력을 고정 window로 다루려면?',
  left: ['앞 방식: 전체 입력을 한 context에 (QwenLong-L1 등)', ln(22, 60, 640, 20, '<b>입력</b>: 보고서 120쪽 + 질문을 한 번에', 'b5') + ln(22, 108, 640, 20, '<b>비용</b>: 입력 길이의 제곱', 'b5')
    + ln(22, 176, 640, 20, '학습 길이 밖에서 정답률이 무너짐', 'b8 am')],
  op: '5,000토큰 chunk 읽기 + 1,024토큰 메모리 덮어쓰기',
  right: ['MemAgent 한 문항', ln(22, 52, 660, 18, '<b>대화 1</b>: 질문 + chunk 1 → 메모리 "A 공장 = 부산"', 'b5') + ln(22, 96, 660, 18, '<b>대화 k</b>: 질문 + chunk k + 메모리 → 새 메모리로 덮어씀', 'b5')
    + ln(22, 140, 660, 18, '<b>마지막</b>: 메모리 → "40만 대", 정답이면 모든 대화에 같은 advantage', 'b5') + ln(22, 184, 660, 19, 'context는 8K로 고정, 비용은 길이에 선형', 'b8 g')],
  foot: foot(pp('mem') + ' 초록 · §1 · §2.1 · §2.2 · §3.1 · Table 1. 메모리 내용은 설명용 예시.') });
{
  const LX = ['7K', '14K', '28K', '56K', '112K', '224K', '448K', '896K', '1.75M', '3.5M'];
  const X = (i) => 70 + i * 92, Y = (v) => 235 - v * 2.5;
  const line = (vals, c, w, dash) => '<path d="' + vals.map((v, i) => (i ? 'L' : 'M') + X(i) + ' ' + Y(v).toFixed(1)).join(' ') + '" style="fill:none;stroke:' + c + ';stroke-width:' + w + (dash ? ';stroke-dasharray:8 6' : '') + '"/>'
    + vals.map((v, i) => '<circle cx="' + X(i) + '" cy="' + Y(v).toFixed(1) + '" r="5" style="fill:' + c + '"/>').join('');
  const g = L(50, 236, 920, 236, 'stroke:var(--mute);stroke-width:1.5') + LX.map((t, i) => T(X(i), 262, t, { z: 16, b: 600, c: 'mute' })).join('')
    + L(X(3) + 20, 10, X(3) + 20, 236, 'stroke:var(--g);stroke-width:2;stroke-dasharray:6 5') + T(X(3) + 28, 226, '최대 학습 길이 60K', { a: 'start', z: 16, b: 700, c: 'g' })
    + line([75.00, 67.19, 57.03, 54.69, 44.53, 21.88, 10.94, 2.34], 'var(--mute)', 3) + line([72.66, 75.00, 72.66, 60.94, 31.25, 17.19, 13.28, 11.72], BLUE, 3, 1)
    + line([80.47, 82.03, 82.03, 83.59, 81.25, 77.34, 79.69, 75.78, 78.91, 71.09], NEW, 4)
    + T(X(9), Y(71.09) + 30, 'RL-MemAgent-14B 71.09', { a: 'end', z: 17, b: 800, c: 'g' }) + T(X(7) + 14, Y(2.34) + 2, '14B 전체 입력 2.34', { a: 'start', z: 17, b: 700, c: 'mute' })
    + T(X(7) + 14, Y(11.72) - 22, 'QwenLong-L1-32B 11.72', { a: 'start', z: 17, b: 700, c: 'blue' });
  slides.push({ part: 'p4', sub: 'MemAgent: 구축', short: 'MemAgent 구축', ax: [4],
    title: '긴 입력에서 무너져 메모리 agent로 RL하자\n같은 분포 합성 QA에서 **896K도 75.78**입니다',
    cues: [],
    foot: foot(pp('mem') + ' §3.1 · §3.2 Table 1 · §3.3 Fig. 6 · 7 · 부록 A.3 · ' + pp('ql15') + ' Table 9. RULER-HQA 정답률(%).'),
    body: flowCard([['HotpotQA에서 RULER 방식 합성', 'Stage I 약 32K 토큰 32,768건'], ['Stage II 최대 60K 2,560건', 'DocQA-RL-1.6K 혼합', 1], ['5,000토큰 chunk · 1,024토큰 메모리', 'context 8K', 1], ['정답 여부 하나로 모든 대화 RL', 'Multi-Conv DAPO', 1]])
      + proof(800, '④ 표 수치: 같은 Qwen2.5-14B, 전체 입력 대 MemAgent + RL', sv(40, 66, 920, 290, g)
        + inner(40, 336, 920, 18, 'workflow와 학습이 함께 바뀐 비교이고, RL 유무만 바꾼 통제 비교는 그림에만 있습니다(RL 없는 MemAgent도 길이가 늘면 떨어짐)', 'b5 m'))
      + tail5(768, 172, 'RULER-HQA는 Stage I 학습 데이터와 같은 합성 방식이라 평가가 학습과 같은 분포입니다. 다른 분포의 초장문 과제에서 MemAgent-14B는 MRCR 128K~512K 6.78, CorpusQA 1M 9.70입니다(QwenLong-L1.5 Table 9). 메모리는 1,024토큰으로 고정입니다',
        '고정 메모리의 외삽 수치는 학습과 다른 분포의 초장문 과제로 다시 확인합니다', NOLIM) });
}
chg({ part: 'p4', sub: 'LoongRL: 변화', short: 'LoongRL 변화', ax: [3, 4], bh: 190,
  title: 'LoongRL은 짧은 multi-hop QA를\n**UUID 체인 뒤에 질문을 숨긴 문항으로** 바꿨습니다',
  why: 'QwenLong-L1은 고품질 RL 데이터를 어떻게 설계할지 열어 뒀고, 60K까지 RL해도 LongBench v1 QA가 R1-Distill-Qwen-32B보다 +4.6만 오릅니다. 검색만으로 풀리지 않는 어렵고 검증 가능한 문항은 드물고, 강한 성능은 보통 목표 길이 근처에서 학습해야 얻는데 128K rollout은 비용이 너무 큽니다',
  key: '짧은 multi-hop QA를 다른 문항의 문서로 16K까지 늘리고 진짜 질문을 UUID key-value 체인 끝에 숨기며 가짜 질문 체인을 섞으면, 정답을 유지한 채 검색만으로는 안 풀리는 문항이 되고, 그 RL이 plan-retrieve-reason-recheck 패턴을 유도해 128K로 일반화한다고 봤습니다',
  head: '정답을 바꾸지 않고 문항을 어렵게 만들려면?',
  left: ['원천: HotpotQA multi-hop QA', ln(22, 60, 640, 20, '<b>문서</b>: 관련 문단 몇 개 (수백 토큰)', 'b5') + ln(22, 108, 640, 20, '<b>질문</b>: "A 공장이 있는 도시의 생산량은?"', 'b5')
    + ln(22, 176, 640, 20, '질문이 그대로 보여 검색으로 풂', 'b8 am')],
  op: '다른 문항 문서로 16K 채움 + UUID 체인', metric: 'LongBench v1 QA, 같은 7B', B: [66.2, '66.2 (일반 QA)'], A: [72.4, '72.4 (KeyChain)'], keep: '같은 Qwen2.5-7B-Instruct · RL 설정 · 데이터 양',
  right: ['KeyChain 문항', code(22, 48, 660, ['3f2a… → 9c1d…', '9c1d… → "A 공장이 있는 도시의 생산량은?"', '7b04… → 가짜 질문'], 17)
    + ln(22, 156, 660, 18, '<b>지시</b>: "3f2a…에서 시작해 체인 끝의 질문에 답하세요"', 'b5') + ln(22, 196, 660, 19, '체인을 따라가야 진짜 질문이 보임', 'b8 g')],
  foot: foot(pp('loong') + ' 초록 · §1 · §2 · §3.1 · §4.2. UUID 값은 설명용 예시이고 key-value 쌍은 방해 문서 사이에 흩어 둠. 막대는 §4.3 Table 4이고 0에서 시작.') });
{
  const bars = vbars([['학습 전', 48.9, 'var(--soft2)', '48.9'], ['일반 multi-hop QA', 66.2, 'var(--soft2)', '66.2'], ['KeyChain', 72.4, BLUE, '72.4', 'blue']], 40, 4.6, 70, 290, 170, 200);
  slides.push({ part: 'p4', sub: 'LoongRL: 구축', short: 'LoongRL 구축', ax: [3, 4],
    title: '검증형 문항이 쉬워 질문을 체인 뒤에 숨기자\n같은 양 일반 QA의 **66.2가 72.4로** 올랐습니다',
    cues: [],
    foot: foot(pp('loong') + ' §3.1 · §3.2.2 · §4.2 Table 3 · §4.3 Table 4 · Table 5 · Reproducibility statement. LongBench v1 QA 5과제 평균, 세로축은 40에서 자름. Table 3의 7B 두 행 NarrativeQA 값이 같아 표기 오류로 보임.'),
    body: flowCard([['seed 277K → pass rate 필터 72K', 'HotpotQA · MuSiQue · 2WikiMultiHopQA'], ['다른 문항 문서로 16K 방해 문맥', ''], ['UUID 체인 · 가짜 질문 체인 삽입', '', 1], ['RL 혼합 약 21K', 'KeyChain 7,500 · 일반 QA 7,500 · needle 1,024 · 수학 5,000', 1]])
      + proof(800, '④ 통제 비교: 같은 7B · RL 설정, KeyChain만 같은 양 일반 QA로', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, '보상 검증기만 바꾸면 F1 65.1, LLM judge 65.2, exact match 69.2, 양방향 substring 72.4. headline: 16K 학습으로 RULER 128K 69.4 → 76.8(7B)', 'b5 m'))
      + tail5(768, 172, 'seed는 Wikipedia multi-hop QA 셋뿐이고 문항 형식이 하나(체인 추적 후 QA)입니다. 학습 길이만 바꾼 통제 비교가 없고 base가 이미 128K window를 갖습니다. 재현 자료는 합성 코드와 대표 표본 몇 개뿐입니다',
        '어려운 RL 문항은 정답을 바꾸지 않고 질문까지 가는 길을 길게 만들어 얻습니다. 16K 학습의 128K 일반화는 길이 통제 비교 전까지 조건부로 봅니다', NOLIM) });
}
chg({ part: 'p4', sub: 'QwenLong-L1.5: 변화', short: 'L1.5 변화', ax: [0, 1], bh: 190,
  title: 'QwenLong-L1.5는 한 문서 안의 DocQA를\n**여러 문서에 근거를 흩은 합성 문항으로** 바꿨습니다',
  why: 'QwenLong-L1 데이터는 1.6K건, 평균 11,441토큰이고, 기존 데이터는 NIAH 검색이나 single-hop RAG에 머뭅니다. 32K를 넘으면 사람 주석자도 어려운 질문을 만들고 답을 검증하기 어렵습니다. post-training에는 어려운 긴 추론 데이터 파이프라인, 긴 문맥용 RL, window를 넘는 agent 구조를 갖춘 recipe가 없습니다',
  key: '문서에서 지식 그래프 삼중항과 통계표를 뽑아, 여러 문서에 흩어지게 샘플링한 경로로 multi-hop 질문을 만들고 SQL 실행으로 corpus 수준 수치 질문의 정답을 계산하면, 검색 위주 데이터가 주지 못하는 전역 다중 근거 문항을 대량으로 만든다고 봤습니다',
  head: '근거가 문서 전체에 흩어진 문항을 대량으로 만들려면?',
  left: ['QwenLong-L1 DocQA 문항', ln(22, 60, 640, 20, '<b>문서</b>: 재무 보고서 하나 (평균 11K 토큰)', 'b5') + ln(22, 108, 640, 20, '<b>질문</b>: "부산 공장의 생산량 증가율은?"', 'b5')
    + ln(22, 176, 640, 20, '근거가 한 문서 안에 모여 있음', 'b8 am')],
  op: 'KG 경로 · SQL 표 · MASE 세 합성',
  right: ['QwenLong-L1.5 문항', ln(22, 52, 660, 18, '<b>KG 경로</b>: 문서 3의 (A 공장, 위치, 부산) → 문서 41의 (부산 공장, 생산량, 40만 대)', 'b5')
    + ln(22, 120, 660, 18, '<b>SQL</b>: 문서 수십 개의 표를 모아 "생산량 합계가 가장 큰 도시"를 실행으로 계산', 'b5') + ln(22, 184, 660, 19, '경로 노드를 여러 문서에 일부러 흩음', 'b8 g')],
  foot: foot(pp('ql15') + ' 초록 · §1 · §3 · §3.2 · Table 1. 삼중항과 질문은 설명용 예시.') });
{
  const M3 = [['KG 경로 → multi-hop', '문서에서 삼중항으로 KG를 만들고, 여러 문서에 흩어진 경로를 샘플링해 LLM이 질문을 씁니다', '경로 끝 엔티티를 LLM이 질문화', 0],
    ['통계표 → SQL', '문서의 표를 모아 SQL을 실행해 corpus 수준 수치 질문의 정답을 계산합니다', '실행 결과 · 구성 단계에서 확정', 1],
    ['MASE (다중 agent 진화)', 'proposer가 질문을 내고 solver가 풀고 verifier가 확인하며 질문을 진화시킵니다', 'verifier agent의 의미 동치 판정', 0]];
  slides.push({ part: 'p4', sub: 'QwenLong-L1.5: 합성', short: 'L1.5 합성', ax: [0, 1],
    title: '세 합성 방법은 정답의 출처가 다르고\n**SQL 방법만 정답이 구성 단계에서** 정해집니다',
    cues: [],
    foot: foot(pp('ql15') + ' §3 · §3.1 · §3.2 · §4 · §5.1. 평균 34,231 · 최대 119,932토큰.'),
    body: M3.map((m, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 380, d: .2 + i * .12, cls: m[3] ? 'gl' : '', head: m[0] },
      inner(30, 84, 480, 19, m[1], 'b5') + sep(232) + inner(30, 250, 480, 18, '정답 출처', 'b8 m') + inner(30, 284, 480, 20, m[2], m[3] ? 'b8 g' : 'b7'))).join('')
      + cardS({ x: 120, y: 752, w: 1680, h: 188, d: .55, head: '규모와 학습' },
        inner(40, 78, 1600, 19, '82,175개 문서(약 9.2B 토큰) → 합성 42.7K → 난이도 · 중복 · 오염 필터 후 <b class="g">14.1K</b>. batch마다 다섯 과제 유형(객관식 · 문서 multi-hop · 일반 독해 · 대화 기억 · corpus 수치 계산)을 같은 수로 뽑고, 보상은 규칙(포함 여부)이 실패하면 gpt-oss-120b judge로 채점합니다', 'b5')) });
}
{
  const b1 = vbars([['학습 전', 61.92, 'var(--soft2)', '61.92'], ['naive GRPO', 67.24, 'var(--soft2)', '67.24'], ['최종', 71.82, BLUE, '71.82', 'blue']], 55, 8.9, 50, 250, 150, 200);
  slides.push({ part: 'p4', sub: 'QwenLong-L1.5: 구축', short: 'L1.5 구축', ax: [0, 1],
    title: '데이터 통제 비교는 없고, 같은 데이터에서\n**RL 방법을 바꾸면 67.24가 71.82로** 오릅니다',
    cues: [],
    foot: foot(pp('ql15') + ' §5.4 Table 9 · §5.5 Table 10 · §7.1 · §7.2. 6개 벤치 평균(DocMath · LBV2 · Frames · MRCR · CorpusQA · LBV1-QA), 세로축은 55에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: '길이 단계와 데이터 (통제 비교 아님)' },
        stat(40, 86, 580, '76.35 → 81.53 → 82.69', 'RL 입력 20K → 60K → 120K 단계마다 오른 MRCR', true)
        + stat(40, 214, 580, '14.1K', '42.7K에서 거른 학습 데이터 · RL 1단계 뒤 평균 69.59'))
      + proof(800, '④ RL 방법 통제 비교: 같은 30B-A3B · 같은 데이터', sv(40, 60, 920, 260, b1)
        + inner(40, 326, 920, 18, 'QwenLong-L1 데이터와 바꿔 학습한 비교는 없습니다. memory agent 틀에서는 MRCR 512K~1M 22.53, CorpusQA 4M 14.29', 'b5 m'))
      + tail5(768, 172, '한계 절은 넷입니다. 긴 입력 · 긴 출력 과제와 멀티모달은 합성하지 않고, 합성 규모가 독점 모델 API 할당량에 묶이며, AEPO는 token 단위 credit assignment를 풀지 못했고, rule + LLM judge 보상은 열린 과제에서 약합니다. memory RL 단계는 전체 입력 성능을 71.59에서 68.53으로 떨어뜨려 모델 병합이 필요했습니다',
        '전역 집계 과제는 입력 길이를 단계로 늘려 학습하고, 데이터 효과는 앞 데이터와 바꿔 학습해 따로 확인합니다') });
}
chg({ part: 'p4', sub: 'Beyond: 변화', short: 'Beyond 변화', ax: [5], bh: 204,
  title: 'Beyond는 한 형식의 RL 데이터를\n**세 능력 · 8개 데이터셋 혼합으로** 바꿨습니다',
  why: '최근 연구는 outcome 보상이 희소하다며 근거 위치 · 중간 단계를 채점하는 보상 설계에 집중했습니다(출처: 외부). DocQA-RL은 규모와 다양성이 작고, LoongRL은 하나의 합성 과제 형식에 갇혀 있으며, QwenLong-L1.5 등 합성 파이프라인은 범위가 좁거나 비공개입니다. 같은 4B · GRPO에서 기존 데이터는 평균 53.42를 55.08 · 57.97로 올립니다',
  key: '긴 문맥 추론을 검색 · 다중 근거 종합 · 추론 세 능력으로 나누고, 각 실패(어휘 일치 의존, 근거 누락, 방해 문서 혼동, 긴 입력에서 추론 저하)를 겨냥한 8개 데이터셋을 섞으면, 보상 설계 없이 outcome GRPO만으로 긴 문맥 추론이 오른다고 봤습니다',
  head: '보상 설계 대신 데이터로 RL을 개선하려면?',
  left: ['KeyChain 문항 (LoongRL)', code(22, 52, 640, ['3f2a… → 9c1d…', '9c1d… → "A 공장이 있는 도시의 생산량은?"'], 17)
    + ln(22, 176, 640, 20, '모든 문항이 체인 추적 후 QA 한 형식', 'b8 am')],
  op: '세 능력 × 실패 유형별 데이터셋 8개', metric: '7개 벤치 평균, 같은 4B', B: [57.97, '57.97 (KeyChain)'], A: [60.63, '60.63 (Beyond)'], keep: '같은 Qwen3-4B · GRPO, 데이터 양은 약 15K 대 14,069',
  right: ['Beyond 혼합 (14,069건, 0~64K)', ln(22, 52, 660, 18, '<b>검색</b>: FuzzyNeedle 1,500 · MultiNeedle 1,500', 'b5') + ln(22, 92, 660, 18, '<b>다중 근거</b>: CrossEntity 3,521 · WebSearch 684 · MultiQuery 226 · KeyChain 654 · LongDocQA 3,422', 'b5')
    + ln(22, 156, 660, 18, '<b>추론</b>: LongMath 2,562 (긴 문서에 흩은 변수)', 'b5') + ln(22, 196, 660, 19, 'KeyChain도 같은 말뭉치에서 다시 만든 한 구성요소', 'b8 g')],
  foot: foot(pp('bey') + ' 초록 · §1 · §2 · §3.1 · Table 1 · §4.2 Table 2. 막대는 §4.2 Table 2의 Qwen3-4B 7개 벤치 평균이고 0에서 시작.') });
{
  const bars = vbars([['학습 전', 53.42, 'var(--soft2)', '53.42'], ['DocQA-RL', 55.08, 'var(--soft2)', '55.08'], ['KeyChain-15K', 57.97, 'var(--soft2)', '57.97'], ['Beyond', 60.63, BLUE, '60.63', 'blue']], 50, 14, 70, 215, 150, 200);
  slides.push({ part: 'p4', sub: 'Beyond: 구축', short: 'Beyond 구축', ax: [5],
    title: '데이터가 좁거나 비공개라 과제를 섞자\n같은 4B에서 **57.97이 60.63으로** 올랐습니다',
    cues: [],
    foot: foot(pp('bey') + ' §3.1 · §3.2 · §4.2 Table 2 · §5.1 Table 3 · §5.3 Table 4 · Limitations. 7개 벤치 평균, 세로축은 50에서 자름.'),
    body: flowCard([['세 능력으로 분해', '검색 · 다중 근거 종합 · 추론'], ['실패 유형별 데이터셋 8개', 'Wikidata 관계 · 형제 엔티티 방해 · MRCR · DeepMath', 1], ['0~64K 길이 14,069건', ''], ['outcome GRPO', '대부분 recall 보상 · 두 데이터셋은 judge', 1]])
      + proof(800, '④ 통제 비교: 같은 Qwen3-4B · 같은 GRPO, 데이터만 바꿈', sv(40, 60, 920, 260, bars)
        + inner(40, 320, 920, 18, '데이터 양은 1.6K · 약 15K · 14,069로 다릅니다. 30B-A3B: 64.02 · 64.57 · 68.23. 같은 4B · 50 step에서 근거 주석 없는 judge 과정 보상을 더하면 57.58 → 56.29', 'b5 m'))
      + tail5(768, 172, '한계 절은 Qwen3 계열 30B-A3B까지만 검증했고, 모든 RL 입력을 64K 미만으로 묶었으며, 데이터 대부분이 합성이라 실제 긴 입력 분포와 다를 수 있다고 적습니다. CrossEntity와 LongMath는 규칙이 아니라 DeepSeek-V3.2 judge로 채점합니다',
        '긴 문맥 RL은 보상을 설계하기 전에 과제 유형부터 넓혀 섞습니다. 근거 기반 과정 보상과의 비교는 아직 없습니다') });
}

/* ---------- PART 5 정리 ---------- */
{
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '원천', '규모'];
  const cols = [230, 80, 190, 150, 580, 410];
  const A = [H, ['LongAlign', '2024', '긴 입력 SFT', '과제', '9개 소스 문서 + Claude 2.1 질문 · 답', '약 10k건 · 8k~64k 토큰'],
    ['LongCite', '2024', '긴 입력 SFT', '인용', 'GLM-4 사전학습 문서 + coarse-to-fine 인용', '44,600건 · 최대 128K'],
    ['LongReward', '2024', '선호 · 보상', '검증', 'GLM-4 4축 채점 선호 쌍', 'SFT 문서 10k · DPO 쌍 수 미공개'],
    ['LongPO', '2025', '짧은 것 → 긴 것', '방향', '같은 모델의 짧은 chunk 응답 대 긴 원문 응답', '128K에 45K건 (Mistral-7B)'],
    ['Context synthesis', '2025', '짧은 것 → 긴 것', '방향', '사람 질문 · 답 + LLM이 쓴 배경 문맥', '1.6k 지시']];
  slides.push({ part: 'p5', sub: '요약표 ① SFT · 선호 · 짧은 것에서 긴 것으로', short: '요약 ①', cues: [],
    title: 'SFT · 선호 갈래는 과제 · 인용 · 채점을,\n짧은 것에서 긴 것으로 갈래는 **합성 방향을** 팠습니다',
    foot: foot('LongPO는 256K에 16K건, 512K에 2.5K건, Qwen2.5-7B 128K에 32K건을 더 만듦.'),
    body: table(120, 352, cols, A, 84, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['QwenLong-L1', '2025', '검증 가능한 RL', '검증 · 일반화', 'DocMath · R1 합성 객관식 · multi-hop QA', '1,591건 · 최대 60K'],
    ['MemAgent', '2025', '메모리 agent', '일반화', 'HotpotQA RULER 방식 합성 + DocQA-RL', '32,768건 + 2,560건'],
    ['LoongRL', '2025', '검증 가능한 RL', '난도 · 일반화', 'Wikipedia multi-hop QA + UUID 체인', '약 21K (KeyChain 7,500)'],
    ['QwenLong-L1.5', '2025', '검증 가능한 RL', '분포 · 검증', 'KG 경로 · SQL · MASE 합성', '14.1K · 평균 34K 토큰'],
    ['Beyond', '2026', '검증 가능한 RL', '과제', '세 능력 8개 데이터셋 혼합', '14,069건 · 0~64K']];
  slides.push({ part: 'p5', sub: '요약표 ② RL · 메모리', short: '요약 ②', cues: [],
    title: 'RL과 메모리 갈래는 검증 · 난도 · 일반화를 거쳐\n**과제 다양성으로** 옮겨 갔습니다',
    foot: foot('MemAgent는 Stage I 합성 QA와 Stage II 최대 60K 문항의 합. LoongRL 약 21K는 KeyChain 7,500 · 일반 QA 7,500 · needle 1,024 · 수학 5,000의 합.'),
    body: table(120, 352, cols, Bt, 84, 19, (i, j) => j === 3 && i > 0, .2) });
}
{
  const COL = ['긴 SFT', '검증형 긴 RL', 'memory', '데이터 공개'];
  const M = [['Nemotron 3 Ultra', [1, 1, 0, 0], 'SFT 512K 데이터 · RLVR에 긴 QA'], ['GLM-5', [1, 0, 0, 0], 'SFT General Chat에 긴 상호작용'],
    ['QwenLong-L1.5', [0, 1, 1, 0], '합성 14.1K RL + memory RL'], ['MiniCPM5-2B', [0, 1, 0, 1], 'Long-Context 18,046건 (RL의 21%)']];
  const cx = (j) => 240 + j * 125;
  let g = COL.map((s, j) => T(cx(j) + 55, 24, s, { z: 17, b: 700, c: 'mute' })).join('') + T(cx(4) + 10, 24, '근거', { a: 'start', z: 17, b: 700, c: 'mute' });
  g += M.map((m, i) => { const y = 44 + i * 96;
    return T(0, y + 36, m[0], { a: 'start', z: 20, b: 800 }) + m[1].map((v, j) => B(cx(j), y + 10, 110, 44, v ? (j === 1 ? BLUE : NEW) : 'var(--soft2)', v ? (j === 1 ? 'var(--bs)' : 'var(--gs)') : 'var(--soft)', 8)
      + (v ? T(cx(j) + 55, y + 38, '사용', { z: 17, b: 700, c: j === 1 ? 'blue' : 'g' }) : '')).join('') + T(cx(4) + 10, y + 38, m[2], { a: 'start', z: 17, b: 600 }); }).join('');
  slides.push({ part: 'p5', sub: '2026년 12월 채택 현황', short: '채택 현황',
    title: '2026년 공개 recipe는 post-training에도\n**검증형 long-context RL 데이터를** 넣습니다',
    cues: [cue('recipe 비율 미공개', 'Nemotron 3 Ultra는 사전학습 LC-Phase(1M 길이 92%, 33B 토큰)에서 먼저 길이를 늘리고, post-training 데이터의 건수는 보고서에 없습니다')],
    foot: foot('Nemotron 3 Ultra, 2026, arXiv:2606.15007 §3.1 · §3.1.1 · §3.2 · GLM-5, 2026, arXiv:2602.15763 §3.1 · ' + pp('ql15') + ' · ' + ref('openbmb/UltraData-RL-2609 데이터셋 카드', 'https://huggingface.co/datasets/openbmb/UltraData-RL-2609') + '(Beyond 원문은 14,069건을 이 subset으로 공개했다고 적어 카드의 18,046건과 수가 다름). 빈칸 = 원문에서 확인하지 못함.'),
    body: cardS({ x: 120, y: 352, w: 1240, h: 588, d: .2, head: '공개 보고서의 long-context post-training 데이터' }, sv(40, 84, 1160, 440, g))
      + cardS({ x: 1380, y: 352, w: 420, h: 588, d: .4, cls: 'gl', head: '읽는 법' },
        inner(32, 86, 356, 19, '공개 데이터가 있는 recipe는 모두 RL 단계에 규칙 채점되는 긴 QA를 넣습니다', 'b5')
        + inner(32, 220, 356, 19, 'DocQA-RL-1.6K는 MemAgent Stage II가 섞어 쓰고, Beyond는 기준선으로 씁니다', 'b5 m')
        + inner(32, 350, 356, 19, '<b class="g">그래서</b> 새 long-context 데이터는 규칙 채점되는 다중 근거 QA로 만들어야 지금 recipe의 RL 단계에 들어갑니다', 'b5')) });
}
/* 남은 문제: 후보는 ①과 ②만 한 줄씩 */
{
  const cc = (x, w, d, head, p1, p2, st, on) => cardS({ x, y: 532, w, h: 408, d, head, cls: on ? 'gl' : '' },
    inner(30, 76, w - 60, 18, '<b>① 막힌 점</b>: ' + p1, 'b5') + inner(30, 186, w - 60, 18, '<b>② 핵심 통찰</b>: ' + p2, 'b5') + (st ? inner(30, 336, w - 60, 18, st, 'b5 m') : ''));
  slides.push({ part: 'p5', sub: '남은 문제 ① 메모리와 근거 폭', short: '남은 문제: 메모리 · 근거',
    title: '남은 문제 하나는 메모리가 잃는 연결 근거와\n**SFT 데이터의 좁은 근거 폭입니다**',
    cues: [],
    foot: foot('InfMem: Learning System-2 Memory Control for Long-Context Agent, 2026, arXiv:2602.02704 · LongForge, 2026, arXiv:2610.23167 · LongCrafter, 2026, arXiv:2607.06160.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: '이어받는 한계' },
        inner(40, 76, 1600, 19, '<b>MemAgent ⑤</b>: 외삽 평가가 학습과 같은 분포이고 메모리가 1,024토큰으로 고정입니다. <b>LongAlign · LongCite ⑤</b>: 합성 답을 검증하지 않고, 답이 문서의 어디까지 쓰는지 재지 않습니다', 'b5'))
      + cc(120, 540, .3, 'InfMem · 2026-02', 'MemAgent류 수동적 메모리 갱신은 multi-hop에 필요한 눈에 덜 띄는 연결 근거를 잃습니다', 'PreThink-Retrieve-Write로 메모리 갱신을 능동적으로 제어하고 SFT → RL로 학습합니다', '1M MuSiQue: MemAgent 35.91, InfMem 56.86 (Qwen3-4B + RL)', 1)
      + cc(690, 540, .4, 'LongForge · 2026-10', '기존 SFT 데이터 7종은 답이 문서의 12.1%만 덮고, 문서가 10배 길어져도 근거 사용은 약 40%만 늘어납니다', 'SFT 데이터를 근거-주장 추론 그래프로 바꿔 breadth · depth를 재고, 부족한 칸을 채우도록 합성합니다', 'LongAlign · LongReward 계열을 측정 대상으로 씀')
      + cc(1260, 540, .5, 'LongCrafter · 2026-07', '긴 SFT 합성은 과제 다양성을 통제하기 어렵고 명시적 faithfulness 감독이 없습니다', '32개 세부 과제 taxonomy와 문단 간 근거 그래프로 근거 span에 묶인 지시를 합성합니다', 'LongCite와 같은 축이지만 LongCite를 인용하지 않음') });
  slides.push({ part: 'p5', sub: '남은 문제 ② 외부 의존과 보상', short: '남은 문제: 외부 · 보상',
    title: '다른 하나는 외부 말뭉치 의존과\n**outcome 보상의 희소성입니다**',
    cues: [cue('같은 발상', 'LongZero의 "정답 명세 먼저, 문서 나중"은 Context synthesis와 같은 방향이지만 LongZero 참고문헌에 그 논문이 없어 계보도에 화살표를 두지 않았습니다')],
    foot: foot('LongZero: Enhancing Long-Context Reasoning in LLMs from Zero Data, 2026, arXiv:2610.30132 · LongTraceRL, 2026, arXiv:2605.31584 · LongR, 2026, arXiv:2602.05758.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: '이어받는 한계' },
        inner(40, 76, 1600, 19, '<b>LoongRL · QwenLong-L1.5 ⑤</b>: seed QA · 실제 말뭉치 · 강한 합성 모델에 기댑니다. <b>Beyond ⑤</b>: 비교한 과정 보상이 근거 주석 없는 judge라, 근거에 묶인 보상은 아직 비교하지 않았습니다', 'b5'))
      + cc(120, 540, .3, 'LongZero · 2026-10', '기존 RL 데이터는 외부 말뭉치와 강한 teacher에 기댑니다(LoongRL · QwenLong-L1.5를 예로 듦)', '학습 대상 모델이 가상 세계의 사실 · 방해 사실 · 질문 · 정답 JSON 명세를 먼저 쓰고 여러 문서로 펼칩니다', 'Qwen3-4B-Thinking 54.68 → 57.42 · 3,456건', 1)
      + cc(690, 540, .4, 'LongTraceRL · 2026-05', '기존 long-context RLVR은 방해 문서가 쉽게 구별되고 보상이 outcome뿐이라 중간 추론을 감독하지 못합니다', 'search agent가 읽었지만 인용하지 않은 문서를 어려운 방해 문서로 쓰고, 정답 응답에만 gold entity rubric 보상을 줍니다', '')
      + cc(1260, 540, .5, 'LongR · 2026-02', 'outcome만의 희소 보상은 복잡한 긴 문맥 추론을 이끌기에 부족합니다', 'Think-and-Read로 추론 중 문서를 다시 읽게 하고, 상대 정보 이득으로 읽은 문서의 쓸모를 재는 dense 보상을 줍니다', 'LongBench v2 약 9% 향상') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
