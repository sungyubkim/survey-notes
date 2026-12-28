/* SWE Agent deck.
 * 이 파일이 원본이고 deck.js는 저장소 루트의 tools/texify.mjs가 만든다.
 * 데이터마다 "변화 장"(앞 데이터의 샘플이 무엇 하나 바뀌어 새 샘플이 되는 과정)과 "구축 장"(파이프라인과 규모)을 두고,
 * 두 장의 오른쪽 위에 5칸 축 띠(원천 · 구축 · 검증 · 규모 · 신선도)를 붙여 그 데이터가 깊게 판 축을 초록으로 칠한다.
 * 논문마다 첫 장 위쪽에 ① 막힌 점 · ② 핵심 통찰, 마지막 장에 ④ 근거와 ⑤ 남은 한계를 둔다.
 * 계보도의 갈래 색: 합성 갈래 초록, 자동 수확 갈래 파랑, 레이블 감사 진한 테두리. */
const NEW = 'var(--g)', SUB = 'var(--amber)', INK = 'var(--ink)';
/* 사용자 승인 예외(2026-12-19, transformer-lineage PRINCIPLES): 엔진 팔레트에 파란색이 없어 갈래 구분에만 --blue와 반투명 --bs를 쓴다.
 * 엔진 shell.css와 같은 선택자(:root, :root[data-theme=light])로 두 테마 값을 정의한다. 이 밖의 새 색 값은 쓰지 않는다. */
document.head.insertAdjacentHTML('beforeend', '<style>:root{--blue:#5AA9FF;--bs:rgba(90,169,255,.16)}:root[data-theme=light]{--blue:#1E64C8;--bs:rgba(30,100,200,.12)}.bl{color:var(--blue)}</style>');
const BLUE = 'var(--blue)';

/*@include deck-common*/
const PARTS = [
  { id: 'cover', tag: '', name: 'Cover' },
  { id: 'p1', tag: 'PART 1', name: 'Intro' },
  { id: 'p2', tag: 'PART 2', name: 'Origin' },
  { id: 'p3', tag: 'PART 3', name: 'Synthesis' },
  { id: 'p4', tag: 'PART 4', name: 'Harvest' },
  { id: 'p5', tag: 'PART 5', name: 'Audit' },
  { id: 'p6', tag: 'PART 6', name: 'Recap' },
  { id: 'end', tag: '', name: 'End' },
];
const cue = (k, h) => ({ k, h: '<span style="word-break:keep-all">' + h + '</span>', s: 0 });
const foot = (s) => '<span class="m">* ' + s + '</span>';
const slides = [];

/* ---------- 조립 부품 (01-math · 02-competitive-code deck에서 가져옴) ---------- */
const KEEP = 'word-break:keep-all;letter-spacing:-.02em;';
const inner = (x, y, w, size, html, cls) => '<div class="abs ' + (cls || 'b5') + '" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;font-size:' + size + 'px;line-height:1.45;' + KEEP + '">' + html + '</div>';
const svg = (x, y, w, h, s) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px"><svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" style="font-family:inherit;overflow:visible">' + s + '</svg></div>';
const T = (x, y, s, o) => { o = o || {}; return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || 'middle') + '" font-size="' + (o.z || 22) + '" font-weight="' + (o.b || 600) + '" style="letter-spacing:-.02em;fill:var(--' + (o.c || 'ink') + ')">' + s + '</text>'; };
const G = (d, s) => '<g data-b="0" class="fade" style="--d:' + d.toFixed(2) + 's">' + s + '</g>';
const L = (x1, y1, x2, y2, st) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" style="' + (st || 'stroke:var(--line);stroke-width:1.5') + '"/>';
const B = (x, y, w, h, c, f, r, dash) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (r == null ? 8 : r) + '" style="fill:' + (f || 'var(--soft)') + ';stroke:' + (c || 'var(--soft2)') + ';stroke-width:2' + (dash ? ';stroke-dasharray:7 5' : '') + '"/>';
const AR = (x1, y1, x2, y2, c, w) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (t, r) => (x2 - r * Math.cos(a + t)).toFixed(1) + ',' + (y2 - r * Math.sin(a + t)).toFixed(1); return L(x1, y1, x2 - 8 * Math.cos(a), y2 - 8 * Math.sin(a), 'stroke:' + (c || 'var(--mute)') + ';stroke-width:' + (w || 3)) + '<polygon points="' + x2 + ',' + y2 + ' ' + q(.45, 15) + ' ' + q(-.45, 15) + '" style="fill:' + (c || 'var(--mute)') + '"/>'; };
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
const n0 = (v) => v.toLocaleString('en-US');
/* 세로 막대 묶음: R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다. by는 막대 바닥선 */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };

/* ---------- 이 deck의 부품 ---------- */
/* 샘플 상자: 데이터 한 건을 담는 둥근 상자. tag는 머리 라벨, on이면 초록 테두리 */
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
/* 논문 서사 박자 판: 라벨(① 막힌 점 등)과 본문 */
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
/* 아래쪽 띠: 라벨(⑤ 남은 한계 또는 단서) 본문과 "그래서 무엇" 한 줄 */
const tailN = (y, h, lab, lim, so, sy) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, lab, 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">So,</b> ' + so, 'b5'));
const tail5 = (lim, so, sy) => tailN(768, 172, '⑤ Remaining limits', lim, so, sy);
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 앞 데이터의 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 앞 샘플, 1: 바뀐 것, 2: 새 샘플. 오른쪽 상자 안의 Hs(3, …)는 단계 3에 나온다 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps || 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, 140, '① Where it was stuck', o.why, .1) + beat(970, 352, 830, 140, '② Key insight', o.key, .15)
      + cardS({ x: 120, y: 508, w: 1680, h: 432, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, 336, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g') + (o.op2 ? inner(718, 296, 224, 18, o.op2, 'b5 m') : ''))
      + Hs(2, sbox(948, 80, 706, 336, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 과제 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  issue: [0, 236, 128, 44, 'issue · PR', [2, 4], 0, 'Source · Fresh'], synth: [0, 380, 128, 44, 'synth. task', [3], 0, 'Scale'],
  env: [170, 308, 128, 44, 'exec. env', [2, 3, 4], 0, 'Build'], test: [320, 308, 128, 44, 'tests · text', [3, 4], 0], check: [470, 308, 128, 44, 'test check', [4, 5], 0, 'Verify'],
  traj: [644, 178, 128, 44, 'trajectory', [2, 3, 4], 0], tfilt: [794, 178, 128, 44, 'traj. filter', [3], 1], sft: [944, 178, 128, 44, 'SFT train', null, 0],
  reward: [644, 438, 128, 44, 'test reward', [5], 0], rl: [794, 438, 128, 44, 'RL train', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 Origin', 'execution environments for real issues'], [3, 'PART 3 Synthesis', 'synthetic tasks, no test verdict'], [4, 'PART 4 Auto-harvest', 'LLMs · agents install and write tests'], [5, 'PART 5 Label audit', 'test-verdict errors checked by running']],
  2: [['SWE-Gym', ['issue', 'env', 'traj'], 'envs for 2,438 issues, 491 trajectories']],
  3: [['R2E-Gym', ['synth', 'test'], 'tests from commits, issues back-translated'], ['SWE-smith', ['synth', 'env'], 'one env per repo, synthesized bugs'], ['SERA', ['traj', 'tfilt'], 'trajectories without test verdicts']],
  4: [['SWE-rebench', ['issue', 'env'], 'continuous PRs, LLM install recipes'], ['SWE-Universe', ['env', 'check'], 'building agent checks, hacking detection'],
    ['Scale-SWE', ['issue', 'test', 'traj'], 'agents add tests · text to bare PRs'], ['SWE-rebench V2', ['issue', 'env'], '20 languages, interactive setup agent']],
  5: [['SWE-Gym-Verified', ['check', 'reward'], 'labels audited by LLM doubt + reruns']] };
/* 고정 선: 공통 경로에서 SFT · RL로 갈린다. 고리: 검증이 실패하면 설치를 다시 고친다(SWE-Universe의 building agent) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, 'How one task becomes training data', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 258, 146, 258) + ln(128, 402, 146, 402) + ln(146, 258, 146, 402) + ar(146, 330, 169, 330)
    + [[298, 319], [448, 469]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(598, 330, 620, 330) + ln(620, 200, 620, 460) + ar(620, 200, 643, 200) + ar(620, 460, 643, 460) + ar(772, 200, 793, 200) + ar(922, 200, 943, 200) + ar(772, 460, 793, 460)
    + ln(534, 308, 534, 274) + ln(534, 274, 234, 274) + ar(234, 274, 234, 307) + T(250, 264, 'fix the install when checks fail', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: 'Pipeline map',
  foot: ['Green border = cell changed by this deck’s data, number = PART that changed it. Gray text under a cell is its axis-band name. Dashed cells exist only in some datasets. Conceptual: not every dataset passes every cell.',
    'Green border = cell changed by this PART’s data, number = dataset on the right, faded text = changed in another PART. Gray text under a cell is its axis-band name. Dashed cells exist only in some datasets.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 샘플 안의 코드 블록: 줄 배열을 회색 판 위에 쓴다 */
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
const sp = '&nbsp;&nbsp;&nbsp;&nbsp;';
/* 이 글꼴은 숫자 사이 공백이 좁아 숫자 나열이 붙어 보이므로 공백을 두 칸으로 넓힌다 */
const ns = (t) => t.replace(/ /g, '&nbsp;&nbsp;');
/* 축 띠: 5칸 중 on에 든 칸만 초록 */
const AX = ['Source', 'Build', 'Verify', 'Scale', 'Fresh'];
const AXN = ['Task source', 'Build automation · cost', 'Verification reliability', 'Scale and language diversity', 'Freshness and decontamination'];
const axStrip = (x, y, on, cw) => { cw = cw || 84; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1360, 214, 440, 92, G(.5, T(0, 20, 'Focus axes', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
/* 구축 장의 흐름 상자열: 세로로 쌓고 화살표로 잇는다. items: [제목, 설명, 강조('skip'이면 흐린 점선)] */
const flow = (x, y, w, items, gap) => { gap = gap || 96; return items.map((it, i) => { const yy = y + i * gap;
  return B(x, yy, w, gap - 30, it[2] === 'skip' ? 'var(--soft2)' : it[2] ? NEW : 'var(--soft2)', it[2] && it[2] !== 'skip' ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 20, yy + (it[1] ? 28 : (gap - 30) / 2 + 7), it[0], { a: 'start', z: 20, b: 800, c: it[2] === 'skip' ? 'mute' : it[2] ? 'g' : 'ink' })
    + (it[1] ? T(x + 20, yy + 54, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + gap - 30, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join(''); };
/* 두 줄 흐름 상자열: 상자 높이 gap-20, 제목 19px와 설명 18px. items는 flow와 같다 */
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 20, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 26 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 50, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
/* 마지막 장의 위쪽 두 판: 왼쪽 구축 흐름, 오른쪽 ④ 근거(초록 테두리) */
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: 'Build pipeline' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 80)));
const proof = (x, head, html) => cardS({ x, y: 352, w: 1800 - x, h: 400, d: .35, cls: 'gl', head: head }, html);
/* 숫자 카드 줄: [큰 숫자, 설명] */
const stat = (x, y, w, big, txt, hi) => inner(x, y, w, 40, big, hi ? 'b8 g' : 'b8') + inner(x, y + 60, w, 19, txt, 'b5 m');
/* 그래프 꼭짓점 */
const node = (x, y, s, c) => '<circle cx="' + x + '" cy="' + y + '" r="30" style="fill:var(--soft);stroke:' + (c || 'var(--soft2)') + ';stroke-width:2"/>' + T(x, y + 8, s, { z: 22, b: 800 });

const sep = (y) => '<div class="abs" style="left:30px;right:30px;top:' + y + 'px;border-top:1.5px solid var(--line)"></div>';

const P = {
  gym: ['Training Software Engineering Agents and Verifiers with SWE-Gym', 2024, '2412.21139'],
  r2e: ['R2E-Gym: Procedural Environments and Hybrid Verifiers for Scaling Open-Weights SWE Agents', 2025, '2504.07164'],
  smith: ['SWE-smith: Scaling Data for Software Engineering Agents', 2025, '2504.21798'],
  reb: ['SWE-rebench: An Automated Pipeline for Task Collection and Decontaminated Evaluation of Software Engineering Agents', 2025, '2505.20411'],
  sera: ['SERA: Soft-Verified Efficient Repository Agents', 2026, '2601.20789'],
  uni: ['SWE-Universe: Scale Real-World Verifiable Environments to Millions', 2026, '2602.02361'],
  scale: ['Immersion in the GitHub Universe: Scaling Coding Agents to Mastery', 2026, '2602.09892'],
  v2: ['SWE-rebench V2: Language-Agnostic SWE Task Collection at Scale', 2026, '2602.23866'],
  ver: ['What Makes Good Data for Training Coding Agents? A Systematic Study on SWE-Gym', 2026, '2611.30207'],
  aud: ['Auditing Reward Hackability in Code RL Training Environments', 2026, '2606.16062'],
};
const pp = (k) => paper.apply(null, P[k]);

/* ---------- 표지 ---------- */
slides.push({ part: 'cover', plain: true, title: 'SWE Agent', short: 'Cover', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'SWE Agent')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'From SWE-Gym to 100K+ environments and label audits · 9 key datasets') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['Origin · 2024', 'Human-built environments', 'installed <b class="g">dependencies by hand</b> for each real issue', [['SWE-Gym', '2,438 tasks']]],
    ['Synthesis branch · 2025–2026', 'Tasks made in fixed envs', '<b class="g">creates tasks</b> without human-written issues', [['R2E-Gym', 'commit back-translation'], ['SWE-smith', 'bug synthesis'], ['SERA', 'unexecuted trajectories']]],
    ['Harvest branch · 2025–2026', 'Real PRs into environments', 'in 2026, <b class="g">agents building environments</b> is the standard', [['SWE-rebench', 'LLM install recipes'], ['SWE-Universe', '807,693 environments'], ['Scale-SWE · V2', 'trajectories · 20 languages']]]];
  slides.push({ part: 'p1', sub: 'Conclusion', title: 'SWE data split into synthesis and auto-harvest,\nand now **competes on reward label reliability**', short: 'Conclusion',
    cues: [cue('Scope', 'Function-level code is in deck 02, SWE data converted to terminal harnesses and OpenThoughts-Agent in deck 05, and domain mixing in deck 17')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 90, 480, 26, k[1], 'b8') + inner(30, 134, 480, 20, k[2], 'b5')
      + sep(206) + k[3].map((m, j) => inner(30, 222 + j * 48, 220, 19, m[0], 'b7') + inner(250, 222 + j * 48, 270, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: 'December 2026' },
        inner(40, 80, 1600, 22, 'The focus of competition moved from scale to <b class="g">reward label reliability</b> (hacking detection · label audits) and <b class="g">long-horizon tasks beyond single issues</b>', 'b5')) });
}
/* 동기 ① SWE 과제의 세 요소 */
{
  const blk = (y, n, t) => inner(36, y, 680, 19, '①②③'[n - 1] + ' ' + t, 'b7 m');
  const left = blk(84, 1, 'Repository snapshot (runnable environment)') + code(36, 122, 680, ['mathutil/ @ commit 3f2a · dependencies installed', 'ops.py:  def divide(a, b): return a / b', 'tests/test_ops.py'], 18)
    + blk(278, 2, 'Natural-language task (issue text)') + inner(36, 316, 680, 20, '"Calling divide(1, 0) crashes with ZeroDivisionError. Please return None when dividing by 0"', 'b5')
    + blk(420, 3, 'Test verdict (table on the right)');
  const rows = [['Test', 'Before fix', 'After fix', 'Kind'], ['test_divide_zero', '<span class="am">fail</span>', '<span class="g">pass</span>', '<b class="g">F2P</b>'],
    ['test_divide', 'pass', '<span class="g">pass</span>', 'P2P'], ['test_add', 'pass', '<span class="g">pass</span>', 'P2P']];
  slides.push({ part: 'p1', sub: 'Why it is hard ① three parts of a task', short: 'Why: three parts',
    title: 'One SWE task is a repository, issue text\nand **an F2P/P2P test verdict**',
    cues: [cue('Meaning', 'SWE data is not problems and answers but an execution environment where these three actually run'),
      cue('Later slides', 'SWE-Gym was the first to provide all three for training')],
    foot: foot('Repository, issue and tests are illustrative. F2P = fails before the fix, passes after. P2P = passes both before and after.'),
    body: cardS({ x: 120, y: 352, w: 760, h: 588, d: .2, head: 'One task' }, left)
      + table(905, 352, [270, 190, 190, 205], rows, 62, 20, null, .35)
      + cardS({ x: 905, y: 640, w: 895, h: 300, d: .5, cls: 'gl', head: 'Reward' },
        inner(40, 92, 815, 21, 'If all F2P tests pass and all P2P tests keep passing', 'b5') + inner(40, 132, 815, 30, 'reward 1', 'b8 g')
        + inner(40, 200, 815, 21, 'If any P2P test breaks, reward 0 even if the issue is fixed', 'b5 m')) });
}
/* 동기 ② 환경 구축 비용 */
{
  const cm = (x, yr, py, np) => B(x, 30, 196, 150, 'var(--soft2)', 'var(--soft)', 10) + T(x + 98, 70, 'commit · ' + yr, { z: 20, b: 800 }) + T(x + 98, 112, 'python ' + py, { z: 19, b: 600, c: 'mute' }) + T(x + 98, 146, 'numpy ' + np, { z: 19, b: 600, c: 'mute' });
  const tl = cm(0, '2019', '3.6', '1.16') + cm(232, '2021', '3.8', '1.21') + cm(464, '2024', '3.12', '2.0');
  const row = (y, k, res, cls) => '<div class="abs" style="left:34px;right:34px;top:' + y + 'px;height:150px;border-radius:12px;background:var(--soft)"></div>'
    + inner(60, y + 20, 760, 21, k, 'b8') + inner(60, y + 66, 760, 20, res, cls);
  slides.push({ part: 'p1', sub: 'Why it is hard ② environment build', short: 'Why: build',
    title: 'Each task must restore an old commit’s dependencies,\nso **building environments is expensive**',
    cues: [cue('Later slides', 'SWE-smith cuts this cost with one environment per repository; SWE-rebench, SWE-Universe and V2 with build automation')],
    foot: foot('Commits and versions are illustrative. np.float was removed in numpy 1.24.'),
    body: cardS({ x: 120, y: 352, w: 760, h: 588, d: .2, head: 'Same repository, different commits' },
      sv(40, 96, 680, 200, tl) + inner(40, 330, 680, 20, 'A task starts from the commit at the time the issue was opened', 'b5')
      + inner(40, 380, 680, 20, 'Code at the 2019 commit uses <b>np.float</b>', 'b5'))
      + cardS({ x: 905, y: 352, w: 895, h: 588, d: .4, cls: 'gl', head: 'Building a 2019 task’s environment today' },
        row(86, 'Install the latest versions', 'AttributeError because np.float is gone. Tests fail regardless of the issue', 'b7 am')
        + row(256, 'Restore that commit’s versions', 'Tests run only after building a separate python 3.6 · numpy 1.16 image', 'b7 g')
        + inner(40, 440, 815, 21, 'One image per task → <b>build time and storage</b> grow with the number of tasks', 'b5')) });
}
/* 동기 ③ 테스트 레이블 오류 */
{
  const side = (k, patch, test, res, cls, why) => inner(40, 90, 760, 19, k, 'b7 m') + code(40, 128, 760, patch, 18)
    + inner(40, 250, 760, 19, 'Hidden test', 'b7 m') + code(40, 288, 760, test, 18)
    + inner(40, 410, 760, 24, res, cls) + inner(40, 460, 760, 19, why, 'b5 m');
  slides.push({ part: 'p1', sub: 'Why it is hard ③ test labels', short: 'Why: labels',
    title: 'With wrong test labels a correct fix scores 0\nand **a wrong fix scores 1**',
    cues: [cue('Term', 'A task where a patch aiming only to pass can find a gap like the one on the right is called hackable'),
      cue('Later slides', 'The R2E-Gym audit, SWE-Universe’s hacking detection, V2’s confounder flags and SWE-Gym-Verified address this')],
    foot: foot('Issue: "Raise ValueError when dividing by 0". Code and tests are illustrative.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, head: 'False negative: rejects a correct fix' },
      side('Agent’s correct fix', ['if b == 0:', sp + 'raise ValueError("cannot divide by zero")'], ['assert str(err) == "division by zero"'], 'fail → reward 0', 'b8 am', 'The issue did not specify the message, but the test demands the gold patch’s message'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .4, head: 'False positive: misses a regression' },
        side('Agent’s wrong fix', ['if b == 0: raise ValueError', 'return a // b'], ['divide(1, 0) → ValueError · divide(4, 2) == 2'], 'pass → reward 1', 'b8 am', 'No test catches the regression where divide(1, 2) returns 0 instead of 0.5')) });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. "출처:"로 시작하는 라벨은 문제가 앞 데이터가 아닌 곳에서 왔음을 뜻한다 */
{
  const W = 250, H = 50, CY = 610;
  const RY = { GY: 0, R2: 120, SM: 120, RB: 190, SE: 290, UN: 420, SC: 420, V2: 420, VF: 540 };
  const RL = [['2024-12', 0], ['2025-04', 120], ['2025-05', 190], ['2026-01', 290], ['2026-02', 420], ['2026-11', 540], ['2026 cand.', CY]];
  const ST = { o: ['var(--soft2)', 'var(--soft)'], s: [NEW, 'var(--gs)'], r: [BLUE, 'var(--bs)'], a: [INK, 'var(--soft)'], c: ['var(--soft2)', 'none'] };
  const nd = (id, x, name, sub, k) => { const y = RY[id];
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 22, name, { z: 19, b: 800 }) + T(x + W / 2, y + 43, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = RL.map((r) => T(0, r[1] + 31, r[0], { a: 'start', z: 17, b: 700, c: 'mute' })).join('');
  s += [['GY', 700, 'SWE-Gym', 'human-built environments', 'o'],
    ['R2', 130, 'R2E-Gym', 'commit back-translation', 's'], ['SM', 430, 'SWE-smith', 'env per repo · bug synthesis', 's'], ['SE', 430, 'SERA', 'unexecuted trajectories', 's'],
    ['RB', 1150, 'SWE-rebench', 'LLM recipes · live collection', 'r'],
    ['UN', 860, 'SWE-Universe', 'building agent', 'r'], ['SC', 1140, 'Scale-SWE', 'three agents · trajectories', 'r'], ['V2', 1410, 'SWE-rebench V2', '20 languages · agent setup', 'r'],
    ['VF', 1410, 'SWE-Gym-Verified', 'label audit · execution repro', 'a']].map((a) => nd.apply(null, a)).join('');
  s += [['CodeMidas', 'tasks from source code alone'], ['SWE-Stream', 'staged build · throughput'], ['ProgramGen', 'repo implemented from spec'], ['RepoFactory', 'environment evolution loop'], ['CodeSpecWeave', 'entangled-spec long tasks']]
    .map((c, i) => B(130 + i * 312, CY, 290, H, ST.c[0], ST.c[1], 10, 1) + T(275 + i * 312, CY + 22, c[0], { z: 19, b: 800, c: 'mute' }) + T(275 + i * 312, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  s += T(255, RY.SE + 31, 'Self-play SWE-RL (2025-12)', { z: 17, b: 500, c: 'mute' }) + T(450, RY.UN + 31, 'daVinci-Env · SWE-ZERO→HERO (2026-03~04)', { z: 17, b: 500, c: 'mute' });
  const E = (x1, y1, x2, y2, c) => AR(x1, y1, x2, y2, c, 2.5);
  /* 화살표 라벨: 줄 배열을 20px 간격으로 쓴다 */
  const lab = (x, y, lines, a) => lines.map((t, i) => T(x, y + i * 20, t, { a, z: 16, b: 600 })).join('');
  const DS = 'stroke:var(--mute);stroke-width:2;stroke-dasharray:7 5';
  const e = E(700, 30, 300, 118, NEW) + lab(640, 6, ['only PRs with human issues · tests', '2,438 tasks'], 'end')
    + E(760, 50, 600, 118, NEW) + lab(722, 84, ['env per task · ~200 human hours', 'images 6TB'], 'start')
    + E(555, 170, 555, 288, NEW) + lab(540, 222, ['only repos with passing tests', '$0.52 per trajectory'], 'end')
    + E(950, 25, 1240, 188, BLUE) + lab(1110, 66, ['manual install · 11 repos', 'source: external · SWE-bench eval contamination'], 'start')
    + E(1160, 240, 990, 418, BLUE) + lab(1098, 270, ['Python only · recipes work for 31% of repos', 'source: auto-build in general · yield · verifier · cost'], 'end')
    + E(1265, 240, 1265, 418, BLUE) + lab(1252, 350, ['issue-linked PRs', 'with tests only ·', 'LLM recipes'], 'end')
    + E(1390, 240, 1510, 418, BLUE) + lab(1455, 284, ['Python only · recipes', 'checked on 18 repos'], 'start')
    + E(1535, 470, 1535, 538, INK) + lab(1520, 490, ['no training before/after filter ·', 'judge rates whole tasks', 'source: practice · drop unsolved'], 'end')
    + L(952, 10, 1678, 10, DS) + L(1678, 10, 1678, 565, DS) + AR(1678, 565, 1662, 565, 'var(--mute)', 2) + lab(1665, 196, ['audit target', 'not a limit passed on'], 'end');
  const LG = [['o', 'Origin'], ['s', 'Synthesis branch'], ['r', 'Harvest branch'], ['a', 'Label audit'], ['c', '2026 candidates']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 36; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + T(210, 91, 'Gray text: data without a slide', { a: 'start', z: 17, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: 'Lineage map', title: 'From human-built SWE-Gym came\nsynthesis and **auto-harvest**', short: 'Lineage map',
    cues: [cue('How to read', 'Arrow labels are the previous data’s remaining limits; a label starting with "source:" means the later data’s problem came from an outside event or practice')],
    body: svg(1340, 196, 460, 110, G(.1, lg)) + svg(120, 330, 1680, 660, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:216px;height:196px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 232, w - 104, 20, ex, 'b5')
    + inner(30, 440, w - 60, 20, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: 'Axes ① task side', short: 'Axes: task',
    title: 'Task-side axes: where tasks come from,\n**who builds the environment, how fresh**',
    cues: [cue('Reading the axis band', 'The five-cell band at the top right of data slides shows these five axes, with only the axes that dataset pushed in green')],
    foot: foot('Example boxes are illustrative, drawn from data on later slides.'),
    body: axCard(120, 540, 0, 'Where do task text and gold patches come from?', '<b>Real issue-PR</b>: a human-written issue and its merged fix<br><b>Commit back-translation</b>: writes the issue text backward from the fix<br><b>Synthetic bug</b>: deliberately breaks working code', 'Where they compete: relying less on human records while matching the real task distribution', .2)
      + axCard(690, 540, 1, 'Who writes each repo’s install and test commands?', '<b>Humans</b> install per task<br><b>An LLM</b> writes install recipes<br><b>An agent</b> installs and verifies itself', 'Where they compete: yield · human hours · image storage', .32)
      + axCard(1260, 540, 4, 'Does it keep supplying new tasks to avoid eval contamination?', 'Tasks from PRs merged after a model’s training cutoff are unseen by it<br>A one-off collection becomes contaminated over time', 'Where they compete: continuous collection pipelines', .44) });
  slides.push({ part: 'p1', sub: 'Axes ② verdicts and scale', short: 'Axes: verdict · scale',
    title: 'The other two axes: can test verdicts be trusted,\nand **how large and diverse are the tasks**',
    cues: [],
    foot: foot('Example boxes are illustrative.'),
    body: axCard(120, 825, 2, 'Do F2P/P2P tests pass only correct solutions?', 'Rejecting a correct fix is a <b>false negative</b><br>Passing a regression is a <b>false positive</b>', 'Where they compete: hacking detection · confounder flags · execution-repro audits, or test-free soft verification', .2)
      + axCard(975, 825, 3, 'How many tasks, repositories and languages?', 'A few Python repos → tens of thousands of repos<br>Python only → 20+ languages', 'Where they compete: number of tasks · repos · languages', .32) });
}

mapSlide(PMAPCFG, 'p1', 0, 'SWE datasets changed different pipeline cells,\nfrom **task sources to environments and checks**', 'Pipeline map');

/* ---------- PART 2 출발점 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'SWE-Gym set the base path: real issues with\n**execution environments and trajectories**', 'Origin map');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'SWE-Gym: what changed', short: 'Gym change', ax: [0, 2],
  title: 'SWE-Gym attached to real issues\n**execution environments for training**',
  why: 'The 19,008 SWE-bench train instances have only gold patches and no execution environment, and R2E has just 246 for evaluation. So SWE agent research stays with closed models and scaffold tweaks',
  key: 'Training needs execution environments with dependencies preinstalled and test verdicts; dropping hard-to-install tasks skews the distribution, so environments are installed per task, even by hand',
  head: 'How can evaluation-style issue tasks be used for training?',
  left: ['Previous generation: SWE-bench train task', ln(22, 60, 640, 21, '<b>Issue</b>: a real GitHub issue', 'b5') + ln(22, 116, 640, 21, 'only a <b>gold patch</b>', 'b5')
    + ln(22, 220, 640, 21, 'no execution environment for the agent and no reward signal', 'b8 am')],
  op: 'a training environment per task with runtime and unit tests',
  right: ['SWE-Gym task', ln(22, 60, 660, 21, '<b>Repo snapshot</b>: runtime with human-installed dependencies', 'b8 g') + ln(22, 116, 660, 21, '<b>Issue</b>: a real GitHub issue', 'b5')
    + ln(22, 172, 660, 21, '<b>Verdict</b>: the repository’s unit tests', 'b5') + ln(22, 240, 660, 21, 'the agent edits and runs, leaving trajectories; SFT on successful ones', 'b8 g')],
  foot: foot(pp('gym') + ' §1 · Table 1 · §3.1. Sample contents are illustrative.') });
{
  const bars = hbar(0, 0, 230, 560, 'Verified before', 7.0 / 25, '7.0%', 'var(--soft2)') + hbar(0, 50, 230, 560, 'Verified after', 20.6 / 25, '20.6%', NEW, 1)
    + hbar(0, 112, 230, 560, 'Lite before', 3.0 / 25, '3.0%', 'var(--soft2)') + hbar(0, 162, 230, 560, 'Lite after', 15.3 / 25, '15.3%', NEW, 1);
  slides.push({ part: 'p2', sub: 'SWE-Gym: build', short: 'Gym build', ax: [0, 2],
    title: 'No training envs, so 2,438 were built by hand;\n491 trajectories: **Verified 20.6%**',
    cues: [],
    foot: foot(pp('gym') + ' §3.1 · §4.2 Table 3 · §5.2 · §6. Bars start at 0.'),
    body: flowCard([['real issues · PRs from 11 Python repos', '2,438 tasks · SWE-Gym Lite 230'], ['humans set dependencies per task', '~200 human hours · 10,000 CPU core hours', 1], ['execution verdict by unit tests', '6TB of images released'], ['OpenHands trajectory rejection sampling', 'SFT on 491 successful trajectories']])
      + proof(800, '④ No controlled comparison: same model before and after', sv(40, 84, 920, 200, bars)
        + inner(40, 296, 920, 18, 'Setup: Qwen2.5-Coder-32B-Instruct, OpenHands. No comparison with prior data; the score rose without saturating as trajectories grew to 491', 'b5 m'))
      + tail5('The paper notes too little diversity in repositories, task types and languages, and names automatic environment, test and task generation as next steps. Building took about 200 human hours and the images are 6TB',
        'manual building blocks scale, so later data synthesizes tasks (R2E-Gym · SWE-smith) or automates building (SWE-rebench)') });
}

/* ---------- PART 3 합성 갈래 ---------- */
mapSlide(PMAPCFG, 'p3', 3, 'The synthesis branch **synthesized task sources**\nand even dropped the trajectory filter', 'Synth map');
chg({ part: 'p3', sub: 'R2E-Gym: what changed', short: 'R2E change', ax: [0, 1],
  title: 'From commits without issues, R2E-Gym\ngenerated **tests and issue text**',
  why: 'SWE-Gym can only use PRs with human-written issues and tests, so it stops at 2,438 tasks. Not every commit has a human issue, so most commit history is discarded',
  key: 'Human issues often include failing tests and execution logs, so putting F2P test execution info into the back-translation prompt lets a commit alone yield accurate problem text',
  head: 'How can commits without human issues or tests become tasks?',
  left: ['SWE-Gym task: issue + human tests', ln(22, 60, 640, 21, '<b>Source</b>: PRs linked to issues that change tests', 'b5') + ln(22, 116, 640, 21, '<b>Verdict</b>: human-written tests', 'b5')
    + ln(22, 196, 640, 21, 'commits without issues or tests are dropped', 'b8 am')],
  op: 'commit → tests + issue back-translation (SweGen)', metric: 'Verified, same 400 traj.', B: [28.0, '28.0% (real)'], A: [27.8, '27.8% (synth.)'], keep: 'same 400 trajectories · SWE-bench Verified (model size not given)', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['R2E-Gym task', ln(22, 60, 660, 20, '<b>commit</b>: adds divide-by-zero handling to divide()', 'b5') + code(22, 100, 660, ['def test_divide_zero():  # generated test', sp + 'assert divide(1, 0) is None'], 18)
    + ln(22, 200, 660, 20, '<b>Back-translated issue</b>: "divide(1, 0) crashes with an exception"', 'b8 g') + ln(22, 256, 660, 20, 'a commit alone becomes a task, with no human record', 'b8 g')],
  foot: foot(pp('r2e') + ' §1 · §2. Method name is SweGen as in the HTML body (v1). Commit, test and issue are illustrative. Bars: same values as the build slide (§3.1 Fig. 3). Bars start at 0.') });
{
  const bars = hbar(0, 10, 290, 520, 'Real GitHub issues', 28.0 / 30, '28.0%', 'var(--soft2)') + hbar(0, 80, 290, 520, 'Synthetic problem text', 27.8 / 30, '27.8%', NEW, 1);
  slides.push({ part: 'p3', sub: 'R2E-Gym: build', short: 'R2E build', ax: [0, 1],
    title: 'Back-translating issue-less commits gives, on 400\ntrajectories, **0.2 off real issues**',
    cues: [cue('Later impact', 'INTELLECT-3 built SWE RL environments from R2E-Gym, and Nemotron 3 Nano and Ultra use it as an issue source')],
    foot: foot(pp('r2e') + ' §2 · §3.1 Fig. 3 · Table 1 · Table 3. 0.2 = 28.0 − 27.8. The current abstract on the arXiv page says 8.7K · SYNGEN. Audit: ' + pp('aud') + ' §3 · §4 · Limitations: 2–4 = of the 4 tasks an exploit passed, 2 could not be probed because the declared strategy matched the gold commit; verdicts follow the exploit’s declared strategy. 5.4% = 26 / 485.'),
    body: flowCard([['commit history', 'including commits without human issues'], ['test generation · issue back-translation', 'F2P execution info in the prompt', 1], ['8,135 tasks with environments', 'over 2.5× issue-based collection'], ['training subset of 4,578 tasks', '10 repos not overlapping SWE-bench']])
      + proof(800, '④ Controlled comparison: same 400 trajectories; text varies', sv(40, 92, 920, 140, bars)
        + inner(40, 250, 920, 18, 'Setup: SWE-bench Verified; model size not in the paper. Versus prior data, SWE-Gym 20.6% → R2E-Gym 34.4% (Qwen2.5-Coder-32B) is not controlled: trajectory counts (491 vs 3,321) and teachers differ', 'b5 m'))
      + tail5('No limitations section; the paper notes execution-based verifiers lack tests that separate patches. A 2026 audit (attacker Claude Sonnet 4) found 2–4 of 16 judgeable tasks in a sample of 20 hackable, and judged 26 of 485 (5.4%) R2E-Gym SFT trajectories to be wrong fixes',
        'synthetic problem text works as well as real issues. Audit a sample of public SWE environments for hackability before training') });
}
{
  const many = sv(22, 56, 640, 200, [0, 1, 2].map((i) => B(0, i * 64, 640, 52, 'var(--soft2)', 'var(--soft)', 8) + T(20, i * 64 + 34, 'task ' + (i + 1) + ' · commit ' + ['a1f', '7c0', 'e92'][i], { a: 'start', z: 20, b: 700 }) + T(620, i * 64 + 34, '1 image', { a: 'end', z: 19, b: 600, c: 'mute' })).join(''));
  const MT = ['LM Generation', 'Procedural Modification', 'Combine Bugs', 'PR Mirroring'];
  const one = sv(22, 56, 660, 200, B(0, 0, 660, 190, NEW, 'var(--gs)', 12) + T(20, 34, '1 image for one commit of the repo', { a: 'start', z: 20, b: 800, c: 'g' })
    + MT.map((m, i) => { const x = 20 + (i % 2) * 315, y = 56 + Math.floor(i / 2) * 60; return B(x, y, 300, 48, 'var(--soft2)', 'var(--soft)', 8) + T(x + 150, y + 31, m, { z: 18, b: 700 }); }).join(''));
  chg({ part: 'p3', sub: 'SWE-smith: what changed', short: 'smith change', ax: [1, 3],
    title: 'SWE-smith replaced one environment per task\nwith **one per repository**',
    why: 'Existing data has at most a few thousand tasks from 11 or fewer repos, with images of several TB (SWE-Gym 6TB, R2E-Gym subset 4TB). Making 50k tasks the same way would take 50–150TB',
    key: 'Execution checks not only verify solutions but also find bug candidates that break tests, so build one environment first and synthesize tasks inside it instead of one per task',
    head: 'What if one environment is built first and tasks are synthesized inside it?',
    left: ['SWE-Gym · R2E-Gym: one environment per task', many + ln(22, 272, 640, 21, 'build and store as many images as tasks', 'b8 am')],
    op: 'one environment per repo + bugs synthesized four ways',
    right: ['SWE-smith: many tasks in one environment', one + ln(22, 272, 660, 21, 'synthesized tasks share one image', 'b8 g')],
    foot: foot(pp('smith') + ' Abstract · §1 · §2.1 · §2.2 · Table 2. The paper’s Table 1 splits LM Generation into Modify · Rewrite, counting five types. Commit names are illustrative.') });
}
{
  slides.push({ part: 'p3', sub: 'SWE-smith: build', short: 'smith build', ax: [1, 3],
    title: 'Per-task images cost TBs, so bugs were synthesized;\non 500 trajectories it **led at 28.2%**',
    cues: [cue('Later impact', 'MiniMax-M2 grows tasks with SWE-smith-style commit merging, and the INTELLECT-3 sandbox supports the SWE-smith format')],
    foot: foot(pp('smith') + ' §2.1 · §4 · Table 2 · Table 3 · §6 · audit: ' + pp('aud') + ' §3. 6.9% = 60 / 873.'),
    body: flowCard([['one (repo, commit) environment per repo', 'only repos passing over 80% of their tests', 1], ['synthesize bug candidates', 'LM Generation · Procedural · Combine · PR Mirroring'], ['run to check passing tests now break', 'keep only breaking candidates as tasks', 1], ['128 repos · 50k tasks', '295GB of environment images in total']])
      + proof(800, '④ Controlled comparison: same 32B, same 500 trajectories', stat(40, 92, 420, '28.2%', 'SWE-bench Verified', true) + stat(480, 92, 440, '+8.2% · +0.7%', 'vs SWE-Gym · R2E-Gym (as reported, relative)')
        + inner(40, 230, 920, 18, 'Setup: Qwen2.5-Coder-32B, teachers Claude 3.5 Sonnet (800) and GPT-4o (200) to match prior work. The scaffold, SWE-agent, differs from prior work. At data level: 50k tasks in 295GB vs SWE-Gym’s 2.4k in 6TB; with 5,016 trajectories SWE-agent-LM-32B reaches 40.2%', 'b5 m'))
      + tail5('It is Python-centric (relies on the ast library), demonstrates SFT only, and does not cover RL. It accepts only repos passing over 80% of tests, and a 2026 audit judged 60 of 873 (6.9%) SWE-smith SFT trajectories to be wrong fixes',
        'build one environment per repo and synthesize tasks inside it to cut storage. The requirement of repos with passing tests remains (SERA slide)') });
}
chg({ part: 'p3', sub: 'SERA: what changed', short: 'SERA change', ax: [2, 1], steps: 3,
  title: 'SERA dropped test-execution verdicts\n**altogether**',
  why: 'The SWE-smith approach needs passing tests, valid bug injection and an execution environment, and costs about $0.52 per trajectory. RL needs sandboxes and distributed infrastructure, so recent papers average 12+ authors',
  key: 'A trajectory’s training value lies not in the gold patch but in the skill of reading instructions, exploring the codebase and turning intent into code, so verification can be relaxed to line-level recall or dropped',
  head: 'What if trajectories are made without unit tests?',
  left: ['SWE-smith task: synthetic bug + test verdict', ln(22, 60, 640, 21, '<b>Task</b>: a synthesized bug', 'b5') + ln(22, 116, 640, 21, '<b>Verdict</b>: keep only trajectories that pass unit tests', 'b5')
    + ln(22, 196, 640, 21, 'only repos whose unit tests pass can be used', 'b8 am')],
  op: 'test verdict → none (line-level recall r is an optional filter)', metric: 'Verified, same 32B SFT', B: [25.27, '25.27%'], A: [30.00, '30.00% (r = 1)'], keep: 'Qwen3-32B · teacher Claude 3.7 · same 4,776 samples · 32K', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['SERA trajectory', ln(22, 56, 660, 20, '<b>Task</b>: synthesized in any repo · <b>trajectory</b>: by a teacher', 'b5')
    + ln(22, 104, 660, 20, '<b>recall r</b>: generated patch has 2 of 4 reference lines → r = 0.5', 'b5')
    + Hs(3, '<div class="abs" style="left:22px;right:22px;top:170px;height:140px;border-radius:10px;border:2px solid var(--g)"></div>'
      + ln(44, 182, 620, 20, 'Main SERA-32B: trains even on r = 0 trajectories', 'b8 g') + ln(44, 224, 620, 18, 'r ≥ 0.5 cutoff: only in repo-specialization runs', 'b5 m') + ln(44, 262, 620, 18, 'r = 1: only in the SWE-smith · BugPilot comparison', 'b5 m'))],
  foot: foot(pp('sera') + ' §1 · §2.3 · §2.4 · §3.1 · §4.1 Table 2 · §4.2. Patch line counts are illustrative. Bars: same values as the build slide. Bars start at 0.') });
/* 통념 반례 장: 검증 수준을 바꿔도 SFT 결과가 다르지 않다 */
{
  const LV = [['1st rollout', 'unverified'], ['r = 0', 'unverified'], ['r = 0.25', ''], ['r = 0.75', ''], ['r = 1', 'matches gold']];
  const lv = LV.map((v, i) => B(i * 180, 0, 160, 96, i < 2 ? NEW : 'var(--soft2)', i < 2 ? 'var(--gs)' : 'var(--soft)', 10) + T(i * 180 + 80, 42, v[0], { z: 20, b: 800, c: i < 2 ? 'g' : 'ink' }) + (v[1] ? T(i * 180 + 80, 74, v[1], { z: 17, b: 500, c: 'mute' }) : '')).join('')
    + L(0, 130, 880, 130, 'stroke:var(--mute);stroke-width:2') + L(0, 118, 0, 130, 'stroke:var(--mute);stroke-width:2') + L(880, 118, 880, 130, 'stroke:var(--mute);stroke-width:2')
    + T(440, 176, 'similar scaling curves up to 7,400 samples', { z: 22, b: 800, c: 'g' }) + T(440, 216, 'Kruskal-Wallis H(3) = 7.19, p = .066', { z: 20, b: 700 });
  slides.push({ part: 'p3', sub: 'SERA: counterexample', short: 'SERA counterexample',
    title: 'Belief: SFT trajectories must pass tests →\nSERA: **unverified ones match up to 7,400**',
    cues: [],
    foot: foot(pp('sera') + ' §4.2 · §5.1 Fig. 5 · §9. Curve values appear only in the paper’s figure; the text gives only the test statistic.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ Controlled comparison: only verification level differs' }, sv(60, 96, 880, 240, lv))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: 'Conditions and caveats' }, inner(36, 88, 588, 19, '<b>Model</b>: Qwen3-32B SFT, teacher GLM-4.5-Air, ≤32K', 'b5') + inner(36, 134, 588, 19, '<b>Eval</b>: SWE-bench Verified', 'b5')
        + inner(36, 200, 588, 19, 'p = .066 means no difference was found, not that equivalence is proven', 'b5 m') + inner(36, 276, 588, 19, 'This is an SFT result, not evidence for RL rewards', 'b5 m'))
      + tailN(768, 172, 'Caveats', 'The authors note that once the model saturates on skill learning, verified correct code may be needed again; this was not seen at this scale. It points the same way as OpenCodeReasoning in deck 02 (at equal size, incorrect traces beat correct ones)',
        'even in repos without execution environments, first build and train on unverified SFT trajectories. The main SERA-32B also scaled r = 0 trajectories') });
}
{
  const bars = hbar(0, 10, 230, 560, 'SWE-smith', 25.27 / 32, '25.27% ± 0.61', 'var(--soft2)') + hbar(0, 80, 230, 560, 'SERA (r = 1)', 30.00 / 32, '30.00% ± 1.41', NEW, 1);
  slides.push({ part: 'p3', sub: 'SERA: build', short: 'SERA build', ax: [2, 1],
    title: 'Trajectories needed tests, so recall replaced them;\nat equal size, **4.7 above SWE-smith**',
    cues: [],
    foot: foot(pp('sera') + ' §1 · §4.1 Table 2 · §9. 4.73 = 30.00 − 25.27. 26× and 57× are computed from the paper’s scaling law. Bars start at 0.'),
    body: flowCard([['synthesize tasks in any repo', 'no unit tests needed'], ['teacher generates trajectories', ''], ['compute line-level recall r', 'optional filter', 1], ['200,000+ trajectories', 'main SERA-32B trains down to r = 0', 1]])
      + proof(800, '④ Controlled comparison: 4,776 samples, generation differs', sv(40, 92, 920, 140, bars)
        + inner(40, 250, 920, 18, 'Setup: Qwen3-32B SFT, teacher Claude 3.7, 32K, SWE-bench Verified. Cost is 26× lower than SkyRL and 57× lower than SWE-smith (assuming self-hosted vLLM)', 'b5 m'))
      + tail5('Specialization runs used public repos likely in pretraining (Django · Sympy · Sphinx), so truly private repos were not tested. Evaluation is SWE-bench Verified only, and some 3-seed comparisons have weak power',
        'SFT trajectories for private repos without tests can be made without execution verdicts. But this is an SFT result, not evidence for RL rewards') });
}

/* ---------- PART 4 자동 수확 갈래 ---------- */
mapSlide(PMAPCFG, 'p4', 4, 'The auto-harvest branch handed\n**installation and test writing** to LLMs and agents', 'Harvest map');
chg({ part: 'p4', sub: 'SWE-rebench: what changed', short: 'rebench change', ax: [1, 4],
  title: 'SWE-rebench replaced manual installs\nwith **LLM-written install recipes**',
  why: 'Existing data such as SWE-Gym is tied to manual curation and few repos (11), so interactive training data is scarce. On the eval side, SWE-bench, public since late 2023, is contaminated and scores may be inflated',
  key: 'Dependencies mostly stay compatible within a minor version, so one environment and one LLM-written recipe per version group suffice, and running this continuously supplies both training data and uncontaminated evaluation',
  head: 'How can real PRs keep becoming environments without human work?',
  left: ['SWE-Gym task: installed by humans', ln(22, 60, 640, 21, '<b>Source</b>: real issues from 11 repos', 'b5') + ln(22, 116, 640, 21, '<b>Install</b>: humans set dependencies per task', 'b5')
    + ln(22, 196, 640, 21, 'collected once, so small in scale', 'b8 am')],
  op: 'LLM install recipes + continuous PR collection',
  right: ['SWE-rebench task', ln(22, 56, 660, 20, '<b>Source</b>: continuously collected issue-linked GitHub PRs', 'b5')
    + code(22, 96, 660, ['{"python": "3.9", "install": "pip install -e .",', ' "test_cmd": "pytest tests/"}'], 18)
    + ln(22, 196, 660, 20, 'LLM writes up to 3 recipes and fixes them from error logs', 'b8 g')
    + ln(22, 244, 660, 20, '<b>Metadata</b>: Issue Clarity · Task Complexity · Test Patch Correctness', 'b5')],
  foot: foot(pp('reb') + ' Abstract · §1 · §2.2 · §3.1. Recipe contents are illustrative.') });
{
  const bars = hbar(0, 0, 210, 470, 'PR', 1, 'about 450,000', 'var(--soft2)') + hbar(0, 56, 210, 470, 'after filter', 153400 / 450000, 'about 153,400', 'var(--soft2)') + hbar(0, 112, 210, 470, 'verified tasks', 21336 / 450000, '21,336', NEW, 1);
  slides.push({ part: 'p4', sub: 'SWE-rebench: build', short: 'rebench build', ax: [1, 4],
    title: 'Manual collection was small, so LLM recipes made 21,336\ntasks; **recipes work in 31% of repos**',
    cues: [],
    foot: foot(pp('reb') + ' §2.1 · §2.2 · §2.4 · §3.3 · §4. 31% = share of repos where the recipe worked for at least one task. Bars are proportional to the PR count.'),
    body: flowCard([['collect about 450,000 PRs', '30,000+ repos, issues before 2025-05-01'], ['filter', 'resolved issue · changes tests · 1–15 files'], ['Qwen2.5-72B-Instruct install recipes', 'up to 3 candidates, fixed from error logs', 1], ['execution F2P verdict + LLM metadata', '21,336 tasks · 3,468 repos']])
      + proof(800, '④ No controlled comparison: no training on this data', sv(40, 84, 920, 160, bars) + stat(40, 262, 300, '31%', 'repos where recipes worked', true)
        + inner(360, 270, 560, 18, 'Eval side: comparing scores on new tasks from the same pipeline with SWE-bench Verified shows contamination inflation for some models', 'b5 m'))
      + tail5('Python only. Automatic quality ratings cannot replace human judgment (Test Patch Correctness prediction accuracy 67%), and the recipe prompt was checked on only 18 repos. The authors plan to extend to general PRs not tied to issues and to other languages',
        'auto-building by patching a few recipe candidates has low yield, so later data moved to agents that build and verify (SWE-Universe · V2)') });
}
{
  const loop = flow(0, 0, 400, [['building agent builds the env', ''], ['iterative check: run before/after fix', '', 1], ['in-loop hacking detection', '', 1]], 76)
    + L(400, 122, 446, 122, 'stroke:var(--g);stroke-width:2.5') + L(446, 122, 446, 23, 'stroke:var(--g);stroke-width:2.5') + AR(446, 23, 402, 23, NEW, 2.5) + T(460, 80, 'repeat', { a: 'start', z: 18, b: 700, c: 'g' });
  chg({ part: 'p4', sub: 'SWE-Universe: what changed', short: 'Universe change', ax: [1, 2, 3],
    title: 'SWE-Universe swapped install recipes\nfor **a self-verifying building agent**',
    why: 'The SWE-bench family (SWE-Gym, SWE-rebench, etc.) is Python-centric, and industry pipelines do not disclose details. The paper names low yield, weak verifiers and high cost as problems of auto-building in general',
    key: 'Build success is hard to verify directly, but running a test script shows whether it separates the pre- and post-fix states; only scripts that separate them by actually running code count',
    head: 'What if a trained agent builds the environments?',
    left: ['SWE-rebench etc.: agentless install recipes', ln(22, 60, 640, 21, 'an LLM writes a few recipes and fixes them from error logs', 'b5') + ln(22, 116, 640, 21, 'Python-centric · recipes work for 31% of repos', 'b5')
      + ln(22, 196, 640, 21, 'weak verifier: grepping for a string without running code can pass', 'b8 am')],
    op: 'building agent’s iterative checks + in-loop hacking detection', metric: 'build success rate', B: [82.6, '82.6% (no checks)'], A: [94, '94% (iterative)'], keep: 'same held-out PRs (count not given), build stage', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
    right: ['SWE-Universe environment', sv(22, 56, 560, 200, loop) + ln(22, 272, 660, 20, 'grep-only check scripts fail immediately', 'b8 g')],
    foot: foot(pp('uni') + ' §1 · §2 · §2.1. The grep case is the paper’s example of a weak verifier, not a case from specific data. Bars: same §1 · §2.1 text values as the build slide (not Table 1); the Before bar is before iterative checks (other conditions not given), not the SWE-rebench recipe. Bars start at 0.') });
}
{
  const bars = hbar(0, 10, 250, 560, 'no iterative check', 82.6 / 100, '82.6%', 'var(--soft2)') + hbar(0, 70, 250, 560, 'iterative check', 94 / 100, '94%', NEW, 1);
  slides.push({ part: 'p4', sub: 'SWE-Universe: build', short: 'Universe build', ax: [1, 2, 3],
    title: 'Adding execution checks to block grep-only verifiers\nlifted build success **82.6% → 94%**',
    cues: [],
    foot: foot(pp('uni') + ' §2.1 · §2.2 · Table 1 · §5. The number of held-out PRs in the iterative-check comparison is not in the paper. 4.06% is the paper’s value (success rate with hacking − without). Bars start at 0.'),
    body: flowCard([['GitHub PRs in', 'multilingual repos'], ['building agent writes env · check scripts', 'in-house model Qwen-Next-80A3', 1], ['iterative check · in-loop hacking detection', 'actually runs: fail before fix, pass after', 1], ['807,693 envs · 52,960 repos', 'mid-training · RL environments']])
      + proof(800, '④ Build-stage controlled comparison: ± iterative check', sv(40, 84, 920, 120, bars)
        + inner(40, 206, 920, 18, 'On a 320-PR benchmark, hacking-free success 78.44% (Claude-Opus-4.5 77.81%), 4.06% gap to the with-hacking rate (Opus over 7%)', 'b5')
        + inner(40, 276, 920, 18, 'Training: no controlled comparison against other data. Mid-training: Verified 50.3% → over 61%; Qwen3-Max-Thinking 75.3%', 'b5 m'))
      + tail5('No limitations section. The quality analysis notes that some task descriptions are vague, Docker environments can mismatch requirements, and tests can diverge from descriptions, giving false positives and negatives (quality-judge accuracy 78.72%)',
        'when scaling auto-building, check inside the build loop that verification scripts really run the code') });
}
chg({ part: 'p4', sub: 'Scale-SWE: what changed', short: 'Scale change', ax: [1, 3],
  title: 'For PRs without tests, Scale-SWE had\n**agents add tests and task text**',
  why: 'Existing data is manual (SWE-Gym, 11 repos) or simple LLM or rule-based synthesis (SWE-rebench etc.). Real PRs lack unit tests and have no description or leak the solution',
  key: 'Only if agents build environments, tests and task text by running them in a sandbox do PRs without tests or descriptions become tasks, and task text must be written from the generated tests to stay consistent',
  head: 'How can PRs with neither tests nor descriptions become tasks?',
  left: ['SWE-rebench: only PRs that change tests', ln(22, 60, 640, 21, '<b>Source</b>: PRs linked to resolved issues that include test changes', 'b5') + ln(22, 144, 640, 21, '<b>Environment</b>: LLM install recipe', 'b5')
    + ln(22, 220, 640, 21, 'PRs without tests or descriptions are dropped', 'b8 am')],
  op: 'three-agent sandbox workflow + bundled trajectories', metric: 'Verified, same 30B SFT', B: [54.8, '54.8% (SWE-Gym)'], A: [64.0, '64.0%'], keep: 'Qwen3-30B-A3B-Instruct · same distillation pipeline · OpenHands', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['Scale-SWE task', ln(22, 56, 660, 20, '<b>Env setup agent</b>: installs', 'b5') + ln(22, 100, 660, 20, '<b>Test-writing agent</b>: F2P · P2P tests', 'b5') + ln(22, 144, 660, 20, '<b>Task-text agent</b>: writes from the generated tests', 'b8 g')
    + ln(22, 220, 660, 20, 'each verified task ships with a distilled trajectory', 'b8 g')],
  foot: foot(pp('scale') + ' §1 · §2 · §2.1.4 · §3.2 Table 4. Bars: same values as the build slide; the Before bar is SWE-Gym, not SWE-rebench (SWE-smith 54.6). Per-dataset trajectory counts are not given. Bars start at 0.') });
{
  const bars = hbar(0, 0, 250, 560, 'Base model', 22.0 / 70, '22.0%', 'var(--soft2)') + hbar(0, 50, 250, 560, 'SWE-Gym', 54.8 / 70, '54.8%', 'var(--soft2)')
    + hbar(0, 100, 250, 560, 'SWE-smith', 54.6 / 70, '54.6%', 'var(--soft2)') + hbar(0, 150, 250, 560, 'Scale-SWE', 64.0 / 70, '64.0%', NEW, 1);
  slides.push({ part: 'p4', sub: 'Scale-SWE: build', short: 'Scale build', ax: [1, 3],
    title: 'Many PRs lack tests or text, so agents filled them;\nsame distillation: **9.2 above SWE-Gym**',
    cues: [cue('Position', 'This is where the harvest branch released tasks together with many trajectories. Adoption in 2026 recipes was not confirmed')],
    foot: foot(pp('scale') + ' §2.2 · §2.3 · §3.2 Table 2 · Table 3 · Table 4 · §5. 9.2 = 64.0 − 54.8. Bars start at 0.'),
    body: flowCard([['6M PRs from 5,200 repos', ''], ['env setup · test writing · task text', 'sandbox workflow of three agents', 1], ['accept tasks by rule checks', 'before: P2P pass · F2P fail; after gold: all pass'], ['100k tasks · 71,498 trajectories', 'teacher DeepSeek-V3.2 · OpenHands', 1]])
      + proof(800, '④ Controlled comparison: same distillation, only data differs', sv(40, 80, 920, 200, bars)
        + inner(40, 288, 920, 18, 'Setup: Qwen3-30B-A3B-Instruct SFT, OpenHands, SWE-bench Verified. Per-dataset trajectory counts are not in the paper, and the data table’s counts (491 · 5k · 71k) differ, so they may not match', 'b5 m'))
      + tail5('Python repos only; extending to Java, C, C++ and Rust is listed as future work. Task checks are rule checks plus an expert review of 100 (94 valid), not a full review',
        'do not drop PRs without tests or descriptions; let agents write tests and task text. Trajectory counts were not confirmed equal, so read the 9.2 points with that caveat') });
}
chg({ part: 'p4', sub: 'SWE-rebench V2: what changed', short: 'V2 change', ax: [3, 2],
  title: 'SWE-rebench V2 widened Python harvesting\nto **20 languages, interactive agents**',
  why: 'Training data is small or skewed to a few high-resource languages, and most public resources are eval-first, lacking the prebuilt environments and per-task diagnostics large-scale RL needs. The paper did not quantify the skew',
  key: 'Swapping a few per-language templates (base image · runner · parser) into the same build flow makes it language-agnostic, and an interactive setup agent installs far better than a non-interactive pipeline',
  head: 'How to cover more languages and flag confounders per task?',
  left: ['SWE-rebench task: Python', ln(22, 60, 640, 21, '<b>Language</b>: Python repos', 'b5') + ln(22, 116, 640, 21, '<b>Install</b>: agentless recipe', 'b5')
    + ln(22, 196, 640, 21, 'Python only · recipe checked on just 18 repos', 'b8 am')],
  op: 'interactive setup agent + per-language templates', metric: 'setup pass@1', B: [12.1, '12.1% (one-shot)'], A: [25.8, '25.8%'], keep: 'same Qwen3-Coder-480B · 103 tasks in 10 languages', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
  right: ['SWE-rebench V2 task', ln(22, 56, 660, 20, '<b>Language</b>: Go · Rust · TypeScript · Java etc.', 'b5') + ln(22, 100, 660, 20, '<b>Install</b>: interactive agent writes install · test steps', 'b5')
    + ln(22, 144, 660, 20, '<b>Filter</b>: kept only if all three LLM judges find the issue clear', 'b8 g')
    + code(22, 222, 660, ['overly_restrictive_tests: true', 'underspecified_description: false'], 18)],
  foot: foot(pp('v2') + ' Abstract · §1 · §4.1 · §4.2. The language list and metadata fields are illustrative. Bars: build-slide pass@1 (pass@10 goes 15.7 → 58.8). Bars start at 0.') });
{
  const bars = hbar(0, 0, 250, 560, 'pass@1 non-interactive', 12.1 / 60, '12.1%', 'var(--soft2)') + hbar(0, 50, 250, 560, 'pass@1 interactive', 25.8 / 60, '25.8%', NEW, 1)
    + hbar(0, 112, 250, 560, 'pass@10 non-interactive', 15.7 / 60, '15.7%', 'var(--soft2)') + hbar(0, 162, 250, 560, 'pass@10 interactive', 58.8 / 60, '58.8%', NEW, 1);
  slides.push({ part: 'p4', sub: 'SWE-rebench V2: build', short: 'V2 build', ax: [3, 2],
    title: 'Install automation was Python-only; with agents\ninstall **pass@1 went 12.1% → 25.8%**',
    cues: [cue('Later impact', 'Nemotron 3 Ultra uses it as an SWE SFT issue source together with SWE-Gym, R2E-Gym and SWE-rebench')],
    foot: foot(pp('v2') + ' Abstract · §3.7 · §4.1 Table 2 · §4.2 · §4.3 Table 7 · §5. The paper treats the 120,000+ as lower-confidence because generated task text may leak the solution. Bars start at 0.'),
    body: flowCard([['PRs from repos in 20 languages', '3,617 repos'], ['interactive setup agent', 'per-language templates · install · test steps', 1], ['three LLM judges rate issue clarity', 'calibrated on 1,699 SWE-bench Verified human labels', 1], ['confounder metadata', '32,079 tasks + 120,000+ more']])
      + proof(800, '④ Build-stage comparison: Qwen3-Coder-480B, 103 tasks', sv(40, 80, 920, 200, bars)
        + inner(40, 288, 920, 18, 'Same Qwen3-Coder-480B on 103 tasks in 10 languages. No controlled training comparison (no RL ablation). Diagnostic metadata separates clean from confounded tasks (Gemini pass@3 34.0% vs 4.0%)', 'b5 m'))
      + tail5('With no end-to-end RL ablation, training on filtered vs unfiltered tasks was not compared; the paper leaves this as future work. Only about 20% of repos install in a single attempt',
        'hand installation to interactive agents rather than non-interactive recipes. The filter’s effect on training was first measured by SWE-Gym-Verified on the next slide') });
}

/* ---------- PART 5 레이블 감사 ---------- */
mapSlide(PMAPCFG, 'p5', 5, 'The label audit reopened **the test-check cell**\nand confirmed label errors by execution', 'Audit map');
{
  const r = (y, k, how, res) => '<div class="abs" style="left:22px;right:22px;top:' + y + 'px;height:118px;border-radius:10px;border:2px solid var(--soft2)"></div>'
    + ln(44, y + 10, 620, 20, k, 'b8') + ln(44, y + 46, 620, 18, how, 'b5') + ln(44, y + 80, 620, 18, res, 'b7 g');
  chg({ part: 'p5', sub: 'SWE-Gym-Verified: what changed', short: 'Verified change', ax: [2],
    title: 'SWE-Gym-Verified replaced test checks with\n**LLM suspicion and execution repro**',
    why: 'Task collections accept a task if the gold patch passes the tests. Whether other correct fixes get rewarded is unknown, RL recipes drop unsolved tasks, and LLM judges rate only whole tasks',
    key: 'A good training task rewards exactly the correct fixes; pass rate only says whether reward appears, not whether it is right',
    head: 'How to check that hidden tests pass only correct solutions?',
    left: ['SWE-Gym task: checked with one gold patch', ln(22, 60, 640, 21, '<b>Check</b>: accept the task if the gold patch passes', 'b5')
      + ln(22, 140, 640, 21, 'does not check that other correct fixes pass or wrong fixes fail', 'b8 am')],
    op: 'LLM suspicion + count only errors reproduced by execution', metric: 'gain over base, same 9B RL', B: [1.4, '+1.4 (Orig)'], A: [3.9, '+3.9 (Clean)'], keep: 'Qwen3.5-9B · GRPO 80 steps · same 512 tasks · same difficulty mix', labs: ['Before', 'After', 'Changed', 'Held fixed'], labs5: ['① Where it was stuck', '② Key insight'],
    right: ['SWE-Gym-Verified audit', r(52, 'False negative', 'either LLM family flags "will reject a correct fix"', '→ error if an alternative issue-following fix is rejected when run')
      + r(186, 'False positive', 'both LLMs flag it', '→ error if a regression counterexample to a passing patch runs')],
    foot: foot(pp('ver') + ' Abstract · §1 · §2 · §5.4 Table 2. Tasks with confirmed errors are repaired or removed. Bars: gain over base from the belief slide (average of two benchmarks). Bars start at 0.') });
}
/* 통념 반례 장: 못 푼 과제를 버리는 pass rate 필터 */
{
  const fn = vbars([['never-solved tasks', 74, SUB, '74%', 'amber'], ['sometimes solved', 20, 'var(--soft2)', '20%']], 0, 2.4, 50, 220, 150, 220);
  const gain = vbars([['Orig', 1.4, 'var(--soft2)', '+1.4'], ['Orig+Filter', 0.9, SUB, '+0.9', 'amber'], ['Clean', 3.9, NEW, '+3.9', 'g']], 0, 46, 40, 190, 130, 220);
  slides.push({ part: 'p5', sub: 'SWE-Gym-Verified: counterexample', short: 'Verified counterexample',
    title: 'Belief: dropping unsolved tasks cleans data →\nPaper: **74% of unsolved tasks are label errors**',
    cues: [],
    foot: foot(pp('ver') + ' §5.2 · §5.3 · §5.4 Table 2. Unsolved = the 9B base model solved it 0 of 8 times. Label error = a test rejecting a correct fix (false negative). Gains are the average of two benchmarks.'),
    body: cardS({ x: 120, y: 352, w: 820, h: 400, d: .2, cls: 'gl', head: '④ False-negative rate of original tasks' }, sv(40, 76, 740, 270, fn)
        + inner(510, 110, 270, 18, 'Only verdicts confirmed by both families: 68% vs 13%', 'b5 m') + inner(510, 200, 270, 18, 'Human annotation (PAIChecker): 61% vs 21%', 'b5 m'))
      + cardS({ x: 960, y: 352, w: 840, h: 400, d: .35, cls: 'gl', head: '④ Controlled comparison: same 512 tasks, gain' }, sv(60, 76, 720, 270, gain))
      + tailN(768, 172, 'Caveats', 'Qwen3.5-9B GRPO, 3 seeds, 80 steps. Defective sometimes-solved tasks the filter keeps make up 19.5% of groups receiving gradient, so Orig+Filter, which only drops unsolved tasks, is no better than the original. Verdicts are execution-backed LLM verdicts; humans checked only 105',
        'a pass-rate filter is not a label-quality filter. Instead of dropping unsolved tasks, audit labels by execution repro') });
}
{
  slides.push({ part: 'p5', sub: 'SWE-Gym-Verified: build', short: 'Verified build', ax: [2],
    title: 'Tests were checked with one gold patch; an audit gave\n**2.4 over the original** on 512 tasks',
    cues: [],
    foot: foot(pp('ver') + ' §4 · §5.1 · §5.2 · §5.4 Table 2 · §5.5 · §6. 55% = 1,091 / 2,001. Audit target = usable, deduplicated tasks among SWE-Gym’s 2,438.'),
    body: flowCard([['SWE-Gym 2,438 → audit target 2,265', 'usable · deduplicated'], ['two LLM families suspect assertions', 'FN: either one; FP: both'], ['count only errors reproduced by running', '55% of 2,001 judged tasks are FN', 1], ['repair · remove · replace', '1,087 tasks kept', 1]])
      + proof(800, '④ Controlled comparison: audited (Clean) vs original (Orig)', stat(40, 92, 420, '+2.4 pts', 'SWE-bench Verified-397', true) + stat(480, 92, 440, '+2.7 pts', 'SWE-bench Pro', true)
        + inner(40, 230, 920, 18, 'Setup: Qwen3.5-9B, SWE-agent scaffold, GRPO 80 steps, 3 seeds, same 512 tasks and difficulty distribution. Verified-397 is SWE-bench Verified minus tasks used in development. Gain over base: Clean +3.9 (average of two benchmarks)', 'b5 m'))
      + tail5('One base model, scaffold, RL recipe and task source each. The Clean–Orig gap mixes removal, repair and replacement, and new tests for false positives catch only a quarter of them without visibly changing held-out scores',
        'before training, audit a sample of task tests by execution repro and fix false-negative tasks first. Removing false positives is an open problem') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['Data', 'Year', 'Branch', 'Focus axes', 'Source', 'Scale'];
  const cols = [270, 90, 140, 190, 500, 450];
  const A = [H, ['SWE-Gym', '2024', 'Origin', 'Source · Verify', 'real issues from 11 Python repos', '2,438 tasks, 491 successful trajectories'],
    ['R2E-Gym', '2025', 'Synthesis', 'Source · Build', 'tests generated from commits · issues back-translated', '8,135 tasks (4,578 for training)'],
    ['SWE-smith', '2025', 'Synthesis', 'Build · Scale', 'synthetic bugs in envs of 128 repos', '50k tasks'],
    ['SERA', '2026', 'Synthesis', 'Verify · Build', 'synthetic tasks in any repo + teacher trajectories', '200,000+ trajectories']];
  slides.push({ part: 'p6', sub: 'Summary ① Origin · synthesis', short: 'Summary ①', cues: [],
    title: 'The synthesis branch relied less on human records\nuntil it **dropped execution verdicts too**',
    body: table(120, 352, cols, A, 80, 20, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['SWE-rebench', '2025', 'Harvest', 'Build · Fresh', 'about 450,000 PRs (30,000+ repos)', '21,336 Python tasks'],
    ['SWE-Universe', '2026', 'Harvest', 'Build · Verify · Scale', 'PRs from 52,960 repos', '807,693 environments'],
    ['Scale-SWE', '2026', 'Harvest', 'Build · Scale', '6M PRs (5,200 repos)', '100k tasks, 71,498 trajectories'],
    ['SWE-rebench V2', '2026', 'Harvest', 'Scale · Verify', '3,617 repos, 20 languages', '32,079 tasks + 120,000+'],
    ['SWE-Gym-Verified', '2026', 'Label audit', 'Verify', '2,265 SWE-Gym tasks audited', '1,087 tasks kept']];
  slides.push({ part: 'p6', sub: 'Summary ② harvest · label audit', short: 'Summary ②', cues: [],
    title: 'The harvest branch scaled up with agent-built envs,\nand **audits re-examined label reliability**',
    body: table(120, 352, cols, Bt, 80, 20, (i, j) => j === 3 && i > 0, .2) });
}
{
  const SRC = ['SWE-Gym', 'R2E-Gym', 'SWE-smith', 'SWE-rebench', 'SWE-rebench V2'];
  const M = [['Nemotron 3 Nano', [1, 1, 0, 0, 0], 'Qwen3-Coder-480B trajectories · 3 harnesses'],
    ['Nemotron 3 Ultra', [1, 1, 0, 1, 1], 'MiniMax-M2.5 · Qwen3-Coder-480B trajectories · 4 harnesses · RL uses binary hidden-test reward'],
    ['INTELLECT-3', [0, 1, 2, 0, 0], 'R2E-Gym-based RL environments · 20,000+ images · SWE-Swiss 10.3K for SFT']];
  const cx = (j) => 300 + j * 170;
  let g = SRC.map((s, j) => T(cx(j) + 70, 30, s, { z: 18, b: 700, c: 'mute' })).join('');
  g += M.map((m, i) => { const y = 60 + i * 130;
    return T(0, y + 48, m[0], { a: 'start', z: 21, b: 800 }) + m[1].map((v, j) => B(cx(j), y + 10, 140, 60, v === 1 ? NEW : 'var(--soft2)', v === 1 ? 'var(--gs)' : 'var(--soft)', 8, v === 2)
      + (v ? T(cx(j) + 70, y + 48, v === 1 ? 'used' : 'format support', { z: 18, b: 700, c: v === 1 ? 'g' : 'mute' }) : '')).join('')
      + T(0, y + 104, m[2], { a: 'start', z: 18, b: 500, c: 'mute' }); }).join('');
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026 ① open models', short: 'Adoption: open',
    title: 'Open models mix SWE-Gym, R2E-Gym and\n**SWE-rebench (V2) as issue sources**',
    cues: [cue('So', 'To reproduce open recipes, mix these sources and distill trajectories with several harnesses')],
    foot: foot('Nemotron 3 Nano, 2025, arXiv:2512.20848 · Nemotron 3 Ultra, 2026, arXiv:2606.15007 · INTELLECT-3, 2025, arXiv:2512.16144. Format support = the sandbox accepts that data format.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: 'Issue sources used for SWE training' }, sv(40, 90, 1600, 470, g)) });
}
{
  const rows = [['Lab', 'Tasks', 'How the data is made'],
    ['DeepSeek-V3.2', '24,667', 'millions of issue-PR pairs → env setup agent → accept if ≥1 F2P and 0 P2F'],
    ['GLM-5', '10k+ envs', 'RepoLaunch-based setup pipeline, 9 languages (GLM-4.5 did not disclose task counts)'],
    ['MiniMax-M2', 'closed', 'PRs + linked issues, 10+ languages. Bugs F2P/P2P · features new tests · performance P2P'],
    ['Kimi K2', 'closed', 'mass collection of PRs · issues, 10,000+ concurrent Kubernetes sandboxes'],
    ['Qwen', 'closed', 'Qwen3-Coder: 20,000 environments in parallel · Qwen3-Max-Thinking: SWE-Universe']];
  const fb = (x, t, on) => B(x, 0, 330, 60, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 10) + T(x + 165, 38, t, { z: 20, b: 800, c: on ? 'g' : 'ink' });
  const fr = fb(0, 'collect issue-PR pairs') + AR(332, 30, 408, 30, 'var(--mute)', 2.5) + fb(410, 'env setup agent', 1) + AR(742, 30, 818, 30, 'var(--mute)', 2.5) + fb(820, 'F2P / P2P verdict', 1) + AR(1152, 30, 1228, 30, 'var(--mute)', 2.5) + fb(1230, 'RL environment');
  slides.push({ part: 'p6', sub: 'Adoption, Dec 2026 ② frontier labs', short: 'Adoption: frontier',
    title: 'Frontier labs run the same issue-PR + setup-agent\n**template at their own scale**',
    cues: [cue('How to read', '"closed" means the report gives no SWE task count')],
    foot: foot('DeepSeek-V3.2, 2025, arXiv:2512.02556 · GLM-5, 2026, arXiv:2602.15763 · MiniMax-M2, 2026, arXiv:2605.26494 · Kimi K2, 2025, arXiv:2507.20534 · ' + ref('Qwen3-Coder blog', 'https://qwenlm.github.io/blog/qwen3-coder/') + '.'),
    body: table(120, 352, [280, 200, 1160], rows, 60, 19, (i, j) => j === 1 && i === 1, .2)
      + cardS({ x: 120, y: 752, w: 1680, h: 188, d: .5, cls: 'gl', head: 'Common template' }, sv(60, 96, 1560, 64, fr)) });
}
/* 남은 문제 */
{
  slides.push({ part: 'p6', sub: 'Open problems ① task sources and cost', short: 'Open: cost',
    title: 'One open problem: relying less on human records\nwhile **making envs and trajectories cheap**',
    cues: [cue('So', 'Estimate build yield and trajectory execution cost first; if executed trajectories are expensive, start by training on unexecuted ones')],
    foot: foot('CodeMidas: Scaling Agentic Coding RL Environments from Code Itself, 2026, arXiv:2609.22068 · SWE-Stream, 2026, arXiv:2610.20193 · daVinci-Env, 2026, arXiv:2603.13023 · From SWE-ZERO to SWE-HERO, 2026, arXiv:2604.01496.'),
    body: cardS({ x: 120, y: 352, w: 825, h: 470, d: .2, head: 'CodeMidas: tasks from source code alone' },
      inner(40, 90, 745, 20, 'Without issues, PRs, commits or tests, it removes implemented features to make tasks and builds tests from original execution traces', 'b5')
      + stat(40, 220, 745, '3,185 · 23', 'repos · languages') + stat(40, 340, 745, '5,545', 'RL tasks', true))
      + cardS({ x: 970, y: 352, w: 830, h: 470, d: .4, cls: 'gl', head: 'SWE-Stream: staged build, elastic scheduling' },
        inner(40, 90, 750, 20, 'It verifies and fills in candidates from development history in stages, and raises build throughput with an elastic scheduler', 'b5')
        + stat(40, 220, 750, '1.45×', 'accepted-task throughput vs batch building', true) + stat(40, 340, 750, '80,874', 'tasks (6 languages, 10,728 repos), 118,688 successful trajectories'))
      + inner(120, 846, 1680, 19, 'Same period: daVinci-Env first disclosed a build cost of $891K for 45,320 Docker environments, and $576K for trajectory sampling and difficulty curation', 'b5 m')
      + inner(120, 886, 1680, 19, 'SWE-ZERO→HERO trained first on 300k unexecuted trajectories, then refined on 13k executed ones; SWE-HERO-32B reached 62.2% on SWE-bench Verified', 'b5 m') });
}
{
  const C = [['ProgramGen', 'Implement a whole repo from a spec', ['<b>forward</b>: implement the repo from the spec', '<b>reverse</b>: reimplement a reference program without seeing its source', 'regenerates only parts that fail checks, cutting cost'], null],
    ['RepoFactory', 'Environments that rebuild repos', ['Environment Evolution Loop: improves environments via verifier runs and static metrics, without rollouts'], ['10,159', 'environments']],
    ['CodeSpecWeave', 'Long tasks combining entangled specs', ['filters tests’ false positives and negatives by comparing trajectories of several solvers'], ['4,670', 'tasks']]];
  slides.push({ part: 'p6', sub: 'Open problems ② long-horizon tasks', short: 'Open: long tasks',
    title: 'The next tasks beyond single issues\n**build whole repos from specs**',
    cues: [],
    foot: foot('ProgramGen, 2026, arXiv:2612.03336 · RepoFactory, 2026, arXiv:2611.21152 · CodeSpecWeave, 2026, arXiv:2610.40256.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 588, d: .2 + i * .12, cls: i ? 'gl' : '', head: c[0] },
      inner(30, 90, 480, 22, c[1], 'b8') + sep(160) + c[2].map((t, j) => inner(30, 184 + j * 96, 480, 20, t, 'b5')).join('')
      + (c[3] ? stat(30, 420, 480, c[3][0], c[3][1], true) : ''))).join('') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: 'End', short: 'End', cues: [],
  body: el({ cls: 'end-t' }, 'End') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
