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
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: '출발점' },
  { id: 'p3', tag: 'PART 3', name: '합성 갈래' },
  { id: 'p4', tag: 'PART 4', name: '자동 수확' },
  { id: 'p5', tag: 'PART 5', name: '레이블 감사' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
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
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">그래서</b> ' + so, 'b5'));
const tail5 = (lim, so, sy) => tailN(768, 172, '⑤ 남은 한계', lim, so, sy);
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 앞 데이터의 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플을 같은 가로선에 둔다.
 * 단계 0: ①② 띠와 앞 샘플, 1: 바뀐 것, 2: 새 샘플. 오른쪽 상자 안의 Hs(3, …)는 단계 3에 나온다 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps || 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, 140, '① 막힌 점', o.why, .1) + beat(970, 352, 830, 140, '② 핵심 통찰', o.key, .15)
      + cardS({ x: 120, y: 508, w: 1680, h: 432, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, 336, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g') + (o.op2 ? inner(718, 296, 224, 18, o.op2, 'b5 m') : ''))
      + Hs(2, sbox(948, 80, 706, 336, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 과제 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  issue: [0, 236, 128, 44, '이슈 · PR', [2, 4], 0, '원천 · 신선도'], synth: [0, 380, 128, 44, '합성 과제', [3], 0, '규모'],
  env: [170, 308, 128, 44, '실행 환경', [2, 3, 4], 0, '구축'], test: [320, 308, 128, 44, '테스트 · 문장', [3, 4], 0], check: [470, 308, 128, 44, '테스트 검증', [4, 5], 0, '검증'],
  traj: [644, 178, 128, 44, '교사 궤적', [2, 3, 4], 0], tfilt: [794, 178, 128, 44, '궤적 거름', [3], 1], sft: [944, 178, 128, 44, 'SFT 학습', null, 0],
  reward: [644, 438, 128, 44, '테스트 보상', [5], 0], rl: [794, 438, 128, 44, 'RL 학습', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 출발점', '실제 이슈에 학습용 실행 환경'], [3, 'PART 3 합성 갈래', '합성 과제, 테스트 판정 제거'], [4, 'PART 4 자동 수확', 'LLM · agent가 설치와 테스트 작성'], [5, 'PART 5 레이블 감사', '테스트 판정 오류를 실행으로 확인']],
  2: [['SWE-Gym', ['issue', 'env', 'traj'], '이슈 2,438개에 실행 환경, 궤적 491개']],
  3: [['R2E-Gym', ['synth', 'test'], 'commit에서 테스트 생성, 이슈 문장 역번역'], ['SWE-smith', ['synth', 'env'], '저장소당 환경 하나, 버그 합성'], ['SERA', ['traj', 'tfilt'], '테스트 판정 없이 궤적, recall은 선택']],
  4: [['SWE-rebench', ['issue', 'env'], 'PR 지속 수집, LLM 설치 레시피'], ['SWE-Universe', ['env', 'check'], 'building agent의 반복 검증, hacking 탐지'],
    ['Scale-SWE', ['issue', 'test', 'traj'], '테스트 없는 PR에 agent가 테스트 · 문장'], ['SWE-rebench V2', ['issue', 'env'], '20개 언어, 대화형 setup agent']],
  5: [['SWE-Gym-Verified', ['check', 'reward'], 'LLM 의심 + 실행 재현으로 레이블 감사']] };
/* 고정 선: 공통 경로에서 SFT · RL로 갈린다. 고리: 검증이 실패하면 설치를 다시 고친다(SWE-Universe의 building agent) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '과제 한 건이 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 258, 146, 258) + ln(128, 402, 146, 402) + ln(146, 258, 146, 402) + ar(146, 330, 169, 330)
    + [[298, 319], [448, 469]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(598, 330, 620, 330) + ln(620, 200, 620, 460) + ar(620, 200, 643, 200) + ar(620, 460, 643, 460) + ar(772, 200, 793, 200) + ar(922, 200, 943, 200) + ar(772, 460, 793, 460)
    + ln(534, 308, 534, 274) + ln(534, 274, 234, 274) + ar(234, 274, 234, 307) + T(250, 264, '검증이 실패하면 설치를 다시 고침', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 데이터가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 데이터가 바꾼 칸, 번호 = 오른쪽 데이터, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음.'] };
/* 샘플 안의 줄: 글자 크기 z, 색 class */
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
/* 샘플 안의 코드 블록: 줄 배열을 회색 판 위에 쓴다 */
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
const sp = '&nbsp;&nbsp;&nbsp;&nbsp;';
/* 이 글꼴은 숫자 사이 공백이 좁아 숫자 나열이 붙어 보이므로 공백을 두 칸으로 넓힌다 */
const ns = (t) => t.replace(/ /g, '&nbsp;&nbsp;');
/* 축 띠: 5칸 중 on에 든 칸만 초록 */
const AX = ['원천', '구축', '검증', '규모', '신선도'];
const AXN = ['과제 원천', '환경 구축 자동화 · 비용', '검증 신호 신뢰도', '규모와 언어 다양성', '신선도와 오염 방지'];
const axStrip = (x, y, on, cw) => { cw = cw || 84; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1360, 214, 440, 92, G(.5, T(0, 20, '깊게 판 축', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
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
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: '구축 파이프라인' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 80)));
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
slides.push({ part: 'cover', plain: true, title: 'SWE Agent', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'SWE Agent')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'SWE-Gym에서 수십만 환경과 레이블 감사까지 · 핵심 데이터 9개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['출발점 · 2024', '사람이 깐 실행 환경', '실제 이슈마다 <b class="g">의존성을 손으로</b> 설치했습니다', [['SWE-Gym', '2,438과제']]],
    ['합성 갈래 · 2025~2026', '고정 환경 안에서 과제 합성', '사람이 쓴 이슈 없이 <b class="g">과제를 만들어</b> 냅니다', [['R2E-Gym', 'commit 역번역'], ['SWE-smith', '버그 합성'], ['SERA', '실행 판정 없는 궤적']]],
    ['자동 수확 갈래 · 2025~2026', '실제 PR을 환경으로', '2026년에는 <b class="g">agent가 환경을 짓는</b> 방식이 표준입니다', [['SWE-rebench', 'LLM 설치 레시피'], ['SWE-Universe', '807,693환경'], ['Scale-SWE · V2', '궤적 동봉 · 20개 언어']]]];
  slides.push({ part: 'p1', sub: '결론', title: 'SWE 데이터는 합성과 자동 수확으로 갈라졌고\n이제 **보상 레이블의 신뢰도를 두고** 경쟁합니다', short: '결론',
    cues: [cue('범위', '함수 단위 코드는 02 deck, terminal harness로 바꾼 SWE 데이터와 OpenThoughts-Agent는 05 deck, 도메인 혼합은 17 deck에서 다룹니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 90, 480, 26, k[1], 'b8') + inner(30, 134, 480, 20, k[2], 'b5')
      + sep(206) + k[3].map((m, j) => inner(30, 222 + j * 48, 220, 19, m[0], 'b7') + inner(250, 222 + j * 48, 270, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: '2026년 12월' },
        inner(40, 80, 1600, 22, '경쟁의 초점이 규모에서 <b class="g">보상 레이블의 신뢰도</b>(hacking 탐지 · 레이블 감사)와 <b class="g">이슈 단위를 넘는 장기 과제</b>로 옮겨 갔습니다', 'b5')) });
}
/* 동기 ① SWE 과제의 세 요소 */
{
  const blk = (y, n, t) => inner(36, y, 680, 19, '①②③'[n - 1] + ' ' + t, 'b7 m');
  const left = blk(84, 1, '저장소 스냅샷 (실행 가능한 환경)') + code(36, 122, 680, ['mathutil/ @ commit 3f2a · 의존성 설치됨', 'ops.py:  def divide(a, b): return a / b', 'tests/test_ops.py'], 18)
    + blk(278, 2, '자연어 과제 (이슈 문장)') + inner(36, 316, 680, 20, '"divide(1, 0)을 부르면 ZeroDivisionError로 죽습니다. 0으로 나누면 None을 돌려주세요"', 'b5')
    + blk(420, 3, '테스트 판정 (오른쪽 표)');
  const rows = [['테스트', '고치기 전', '고친 뒤', '종류'], ['test_divide_zero', '<span class="am">실패</span>', '<span class="g">통과</span>', '<b class="g">F2P</b>'],
    ['test_divide', '통과', '<span class="g">통과</span>', 'P2P'], ['test_add', '통과', '<span class="g">통과</span>', 'P2P']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 과제의 세 요소', short: '동기: 세 요소',
    title: 'SWE 과제 하나는 저장소·이슈 문장과\n**F2P/P2P 테스트 판정으로** 이루어집니다',
    cues: [cue('의미', 'SWE 데이터는 문제와 정답이 아니라, 이 셋을 실제로 돌릴 수 있는 실행 환경입니다'),
      cue('이어지는 장', 'SWE-Gym이 세 요소를 학습용으로 처음 갖췄습니다')],
    foot: foot('저장소 · 이슈 · 테스트는 설명용 예시. F2P = 고치기 전 실패, 고친 뒤 통과. P2P = 고치기 전후 모두 통과.'),
    body: cardS({ x: 120, y: 352, w: 760, h: 588, d: .2, head: '과제 한 건' }, left)
      + table(905, 352, [270, 190, 190, 205], rows, 62, 20, null, .35)
      + cardS({ x: 905, y: 640, w: 895, h: 300, d: .5, cls: 'gl', head: '보상' },
        inner(40, 92, 815, 21, 'F2P가 모두 통과하고 P2P도 모두 계속 통과하면', 'b5') + inner(40, 132, 815, 30, '보상 1', 'b8 g')
        + inner(40, 200, 815, 21, 'P2P가 하나라도 깨지면 이슈를 고쳤어도 보상 0', 'b5 m')) });
}
/* 동기 ② 환경 구축 비용 */
{
  const cm = (x, yr, py, np) => B(x, 30, 196, 150, 'var(--soft2)', 'var(--soft)', 10) + T(x + 98, 70, 'commit · ' + yr, { z: 20, b: 800 }) + T(x + 98, 112, 'python ' + py, { z: 19, b: 600, c: 'mute' }) + T(x + 98, 146, 'numpy ' + np, { z: 19, b: 600, c: 'mute' });
  const tl = cm(0, '2019', '3.6', '1.16') + cm(232, '2021', '3.8', '1.21') + cm(464, '2024', '3.12', '2.0');
  const row = (y, k, res, cls) => '<div class="abs" style="left:34px;right:34px;top:' + y + 'px;height:150px;border-radius:12px;background:var(--soft)"></div>'
    + inner(60, y + 20, 760, 21, k, 'b8') + inner(60, y + 66, 760, 20, res, cls);
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 환경 구축', short: '동기: 구축',
    title: '과제마다 과거 commit의 의존성을 복원해야 해서\n**환경 구축이 비쌉니다**',
    cues: [cue('이어지는 장', 'SWE-smith는 저장소당 환경 하나로, SWE-rebench · SWE-Universe · V2는 구축 자동화로 이 비용을 줄입니다')],
    foot: foot('commit과 버전은 설명용 예시. np.float는 numpy 1.24에서 삭제됨.'),
    body: cardS({ x: 120, y: 352, w: 760, h: 588, d: .2, head: '같은 저장소, 다른 commit' },
      sv(40, 96, 680, 200, tl) + inner(40, 330, 680, 20, '과제는 이슈가 열린 시점의 commit에서 시작합니다', 'b5')
      + inner(40, 380, 680, 20, '2019 commit의 코드는 <b>np.float</b>를 씁니다', 'b5'))
      + cardS({ x: 905, y: 352, w: 895, h: 588, d: .4, cls: 'gl', head: '2019 과제의 환경을 오늘 만들면' },
        row(86, '최신 버전을 설치', 'np.float가 없어 AttributeError. 이슈와 무관하게 테스트가 실패합니다', 'b7 am')
        + row(256, '그 commit의 버전을 복원', 'python 3.6 · numpy 1.16 이미지를 따로 빌드해야 테스트가 돕니다', 'b7 g')
        + inner(40, 440, 815, 21, '과제마다 이미지 하나 → 과제 수만큼 <b>빌드 시간과 저장 용량</b>이 듭니다', 'b5')) });
}
/* 동기 ③ 테스트 레이블 오류 */
{
  const side = (k, patch, test, res, cls, why) => inner(40, 90, 760, 19, k, 'b7 m') + code(40, 128, 760, patch, 18)
    + inner(40, 250, 760, 19, '숨은 테스트', 'b7 m') + code(40, 288, 760, test, 18)
    + inner(40, 410, 760, 24, res, cls) + inner(40, 460, 760, 19, why, 'b5 m');
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ 테스트 레이블', short: '동기: 레이블',
    title: '테스트 레이블이 틀리면 올바른 수정이 0점,\n**틀린 수정이 1점을** 받습니다',
    cues: [cue('용어', '통과만 노리는 patch가 오른쪽 같은 빈틈을 찾을 수 있는 과제를 hackable 과제라 부릅니다'),
      cue('이어지는 장', 'R2E-Gym 감사, SWE-Universe의 hacking 탐지, V2의 교란 요인 표시, SWE-Gym-Verified가 이 문제를 다룹니다')],
    foot: foot('이슈: "0으로 나누면 ValueError를 내 주세요". 코드와 테스트는 설명용 예시.'),
    body: cardS({ x: 120, y: 352, w: 830, h: 588, d: .2, head: '거짓 음성: 올바른 수정을 거부' },
      side('agent의 올바른 수정', ['if b == 0:', sp + 'raise ValueError("cannot divide by zero")'], ['assert str(err) == "division by zero"'], '실패 → 보상 0', 'b8 am', '이슈는 메시지를 정하지 않았는데 테스트는 정답 patch의 메시지를 요구합니다'))
      + cardS({ x: 970, y: 352, w: 830, h: 588, d: .4, head: '거짓 양성: 회귀를 놓침' },
        side('agent의 틀린 수정', ['if b == 0: raise ValueError', 'return a // b'], ['divide(1, 0) → ValueError · divide(4, 2) == 2'], '통과 → 보상 1', 'b8 am', 'divide(1, 2)가 0.5 대신 0을 돌려주는 회귀를 어떤 테스트도 보지 않습니다')) });
}
/* 계보도: 행은 시기, 화살표 라벨은 앞 데이터의 남은 한계. "출처:"로 시작하는 라벨은 문제가 앞 데이터가 아닌 곳에서 왔음을 뜻한다 */
{
  const W = 250, H = 50, CY = 610;
  const RY = { GY: 0, R2: 120, SM: 120, RB: 190, SE: 290, UN: 420, SC: 420, V2: 420, VF: 540 };
  const RL = [['2024-12', 0], ['2025-04', 120], ['2025-05', 190], ['2026-01', 290], ['2026-02', 420], ['2026-11', 540], ['2026 후보', CY]];
  const ST = { o: ['var(--soft2)', 'var(--soft)'], s: [NEW, 'var(--gs)'], r: [BLUE, 'var(--bs)'], a: [INK, 'var(--soft)'], c: ['var(--soft2)', 'none'] };
  const nd = (id, x, name, sub, k) => { const y = RY[id];
    return B(x, y, W, H, ST[k][0], ST[k][1], 10) + T(x + W / 2, y + 22, name, { z: 19, b: 800 }) + T(x + W / 2, y + 43, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = RL.map((r) => T(0, r[1] + 31, r[0], { a: 'start', z: 17, b: 700, c: 'mute' })).join('');
  s += [['GY', 700, 'SWE-Gym', '사람이 깐 환경', 'o'],
    ['R2', 130, 'R2E-Gym', 'commit 역번역', 's'], ['SM', 430, 'SWE-smith', '저장소당 환경 · 버그 합성', 's'], ['SE', 430, 'SERA', '실행 판정 없는 궤적', 's'],
    ['RB', 1150, 'SWE-rebench', 'LLM 설치 레시피 · 지속 수집', 'r'],
    ['UN', 860, 'SWE-Universe', 'building agent', 'r'], ['SC', 1140, 'Scale-SWE', '세 agent · 궤적 동봉', 'r'], ['V2', 1410, 'SWE-rebench V2', '20개 언어 · 대화형 setup', 'r'],
    ['VF', 1410, 'SWE-Gym-Verified', '레이블 감사 · 실행 재현', 'a']].map((a) => nd.apply(null, a)).join('');
  s += [['CodeMidas', '소스 코드만으로 과제'], ['SWE-Stream', '단계적 구축 · 처리량'], ['ProgramGen', '명세에서 저장소 구현'], ['RepoFactory', '환경 진화 루프'], ['CodeSpecWeave', '얽힌 명세 장기 과제']]
    .map((c, i) => B(130 + i * 312, CY, 290, H, ST.c[0], ST.c[1], 10, 1) + T(275 + i * 312, CY + 22, c[0], { z: 19, b: 800, c: 'mute' }) + T(275 + i * 312, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  s += T(255, RY.SE + 31, 'Self-play SWE-RL (2025-12)', { z: 17, b: 500, c: 'mute' }) + T(450, RY.UN + 31, 'daVinci-Env · SWE-ZERO→HERO (2026-03~04)', { z: 17, b: 500, c: 'mute' });
  const E = (x1, y1, x2, y2, c) => AR(x1, y1, x2, y2, c, 2.5);
  /* 화살표 라벨: 줄 배열을 20px 간격으로 쓴다 */
  const lab = (x, y, lines, a) => lines.map((t, i) => T(x, y + i * 20, t, { a, z: 16, b: 600 })).join('');
  const DS = 'stroke:var(--mute);stroke-width:2;stroke-dasharray:7 5';
  const e = E(700, 30, 300, 118, NEW) + lab(640, 6, ['사람이 쓴 이슈 · 테스트가 있는 PR만', '2,438과제'], 'end')
    + E(760, 50, 600, 118, NEW) + lab(722, 84, ['과제마다 환경 · 약 200 사람 시간', '이미지 6TB'], 'start')
    + E(555, 170, 555, 288, NEW) + lab(540, 222, ['통과하는 테스트가 있는 저장소만', '궤적당 $0.52'], 'end')
    + E(950, 25, 1240, 188, BLUE) + lab(1110, 66, ['수작업 설치 · 저장소 11개', '출처: 외부 · SWE-bench 평가 오염'], 'start')
    + E(1160, 240, 990, 418, BLUE) + lab(1098, 270, ['Python 한정 · 레시피 작동 저장소 31%', '출처: 자동 구축 일반 · 수율 · verifier · 비용'], 'end')
    + E(1265, 240, 1265, 418, BLUE) + lab(1252, 350, ['issue 연결 ·', '테스트 있는 PR만', 'LLM 레시피'], 'end')
    + E(1390, 240, 1510, 418, BLUE) + lab(1455, 284, ['Python만 · 레시피는', '18개 저장소로만 검증'], 'start')
    + E(1535, 470, 1535, 538, INK) + lab(1520, 490, ['필터 전후 학습 비교 없음 ·', 'judge는 과제 통째로 판정', '출처: 관행 · 못 푼 과제 버리기'], 'end')
    + L(952, 10, 1678, 10, DS) + L(1678, 10, 1678, 565, DS) + AR(1678, 565, 1662, 565, 'var(--mute)', 2) + lab(1665, 196, ['감사 대상', '한계 계승 아님'], 'end');
  const LG = [['o', '출발점'], ['s', '합성 갈래'], ['r', '자동 수확 갈래'], ['a', '레이블 감사'], ['c', '2026 후보']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 210, y = Math.floor(i / 2) * 36; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6, g[0] === 'c') + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + T(210, 91, '회색 글자: 장이 없는 데이터', { a: 'start', z: 17, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: '사람이 깐 SWE-Gym에서 합성 갈래와\n**자동 수확 갈래가** 갈라졌습니다', short: '계보도',
    cues: [cue('읽는 법', '화살표 라벨은 앞 데이터의 남은 한계이고, "출처:"로 시작하는 라벨은 뒤 데이터의 문제가 외부 사건이나 관행에서 왔다는 뜻입니다')],
    body: svg(1340, 196, 460, 110, G(.1, lg)) + svg(120, 330, 1680, 660, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i])) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:216px;height:196px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 232, w - 104, 20, ex, 'b5')
    + inner(30, 440, w - 60, 20, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 과제 쪽', short: '축: 과제',
    title: '과제 쪽 세 축은 과제를 어디서 얻고\n**환경을 누가 짓고, 얼마나 새로운가**입니다',
    cues: [cue('축 띠 읽는 법', '데이터 장 오른쪽 위의 다섯 칸 띠는 이 다섯 축이고, 그 데이터가 깊게 판 축만 초록으로 칠합니다')],
    foot: foot('예시 상자의 내용은 뒤 장의 데이터에서 가져온 설명용 예.'),
    body: axCard(120, 540, 0, '과제 문장과 정답 patch를 어디서 얻는가', '<b>실제 issue-PR</b>: 사람이 쓴 이슈와 병합된 수정<br><b>commit 역번역</b>: 수정에서 이슈 문장을 거꾸로 씀<br><b>합성 버그</b>: 멀쩡한 코드를 일부러 망가뜨림', '경쟁 지점: 사람 기록에 덜 기대면서 실제 과제 분포를 닮게', .2)
      + axCard(690, 540, 1, '저장소별 설치와 테스트 명령을 누가 만드는가', '<b>사람</b>이 과제마다 설치<br><b>LLM</b>이 설치 레시피를 씀<br><b>agent</b>가 설치하고 스스로 검증', '경쟁 지점: 수율 · 사람 시간 · 이미지 저장 용량', .32)
      + axCard(1260, 540, 4, '새 과제를 계속 공급해 평가 오염을 피하는가', '모델 학습 시점 뒤에 병합된 PR로 만든 과제는 모델이 본 적이 없음<br>한 번 모으고 끝내면 시간이 지나며 오염됨', '경쟁 지점: 지속 수집 파이프라인', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 판정과 규모', short: '축: 판정 · 규모',
    title: '나머지 두 축은 테스트 판정을 믿을 수 있고\n**과제가 얼마나 크고 다양한가**입니다',
    cues: [],
    foot: foot('예시 상자의 내용은 설명용 예.'),
    body: axCard(120, 825, 2, 'F2P/P2P 테스트가 맞는 해답만 통과시키는가', '올바른 수정을 거부하면 <b>거짓 음성</b><br>회귀를 통과시키면 <b>거짓 양성</b>', '경쟁 지점: hacking 탐지 · 교란 요인 표시 · 실행 재현 감사, 또는 테스트 없는 soft verification', .2)
      + axCard(975, 825, 3, '과제 · 저장소 · 언어가 얼마나 많은가', 'Python 저장소 몇 개 → 수만 개 저장소<br>Python 하나 → 20개 언어 이상', '경쟁 지점: 과제 수 · 저장소 수 · 언어 수', .32) });
}

mapSlide(PMAPCFG, 'p1', 0, 'SWE 데이터는 과제 원천부터 실행 환경 · 검증까지\n**파이프라인의 다른 칸**을 바꿨습니다', '파이프라인 지도');

/* ---------- PART 2 출발점 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'SWE-Gym은 실제 이슈에 **실행 환경과 궤적**을 붙여\n기본 경로를 만들었습니다', '출발점 지도');
/* 논문마다 첫 장(변화 장)의 위쪽 띠에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'SWE-Gym: 변화', short: 'Gym 변화', ax: [0, 2],
  title: 'SWE-Gym은 실제 이슈에\n**학습용 실행 환경을** 붙였습니다',
  why: 'SWE-bench train 19,008건은 해답 patch만 있고 실행 환경이 없으며, R2E는 평가용 246건뿐입니다. 그래서 SWE agent 연구가 비공개 모델과 scaffold 개선에 머뭅니다',
  key: '학습에는 의존성을 미리 깐 실행 환경과 테스트 판정이 필요하고, 설치가 까다로운 과제를 빼면 분포가 치우치므로 과제마다 손으로라도 환경을 깝니다',
  head: '평가용 이슈 과제를 학습에 쓰려면?',
  left: ['앞 세대: SWE-bench train 과제', ln(22, 60, 640, 21, '<b>이슈</b>: 실제 GitHub 이슈', 'b5') + ln(22, 116, 640, 21, '<b>정답 patch</b>만 있음', 'b5')
    + ln(22, 220, 640, 21, 'agent가 돌아다닐 실행 환경과 보상 신호가 없음', 'b8 am')],
  op: '과제마다 실행 런타임 · 단위 테스트를 갖춘 학습 환경',
  right: ['SWE-Gym 과제', ln(22, 60, 660, 21, '<b>저장소 스냅샷</b>: 의존성을 사람이 설치한 실행 환경', 'b8 g') + ln(22, 116, 660, 21, '<b>이슈</b>: 실제 GitHub 이슈', 'b5')
    + ln(22, 172, 660, 21, '<b>판정</b>: 저장소 단위 테스트', 'b5') + ln(22, 240, 660, 21, 'agent가 편집 · 실행하며 궤적을 남기고, 성공 궤적으로 SFT', 'b8 g')],
  foot: foot(pp('gym') + ' §1 · Table 1 · §3.1. 샘플 내용은 설명용 예시.') });
{
  const bars = hbar(0, 0, 230, 560, 'Verified 학습 전', 7.0 / 25, '7.0%', 'var(--soft2)') + hbar(0, 50, 230, 560, 'Verified 학습 후', 20.6 / 25, '20.6%', NEW, 1)
    + hbar(0, 112, 230, 560, 'Lite 학습 전', 3.0 / 25, '3.0%', 'var(--soft2)') + hbar(0, 162, 230, 560, 'Lite 학습 후', 15.3 / 25, '15.3%', NEW, 1);
  slides.push({ part: 'p2', sub: 'SWE-Gym: 구축', short: 'Gym 구축', ax: [0, 2],
    title: '학습 환경이 없어 2,438과제를 손으로 깔자\n491 궤적으로 **Verified가 20.6%로** 올랐습니다',
    cues: [],
    foot: foot(pp('gym') + ' §3.1 · §4.2 Table 3 · §5.2 · §6. 막대는 0부터 그림.'),
    body: flowCard([['11개 Python 저장소의 실제 이슈 · PR', '2,438과제 · SWE-Gym Lite 230'], ['과제마다 의존성을 사람이 설정', '약 200 사람 시간 · 10,000 CPU core 시간', 1], ['단위 테스트로 실행 판정', '이미지 6TB 공개'], ['OpenHands 궤적 rejection sampling', '성공 궤적 491개로 SFT']])
      + proof(800, '④ 통제 비교 없음: 같은 모델의 학습 전후', sv(40, 84, 920, 200, bars)
        + inner(40, 296, 920, 18, '조건: Qwen2.5-Coder-32B-Instruct, OpenHands. 앞 데이터 대비 비교는 없고, 궤적 수를 491개까지 늘리는 동안 점수가 포화 없이 올랐습니다', 'b5 m'))
      + tail5('저장소 수 · 과제 유형 · 언어의 다양성이 부족하다고 원문이 밝히고, 자동 환경 생성 · 테스트 생성 · 과제 생성을 다음 단계로 꼽습니다. 구축에 약 200 사람 시간이 들었고 이미지가 6TB입니다',
        '사람 손 구축은 규모를 막으므로, 다음 데이터는 과제를 합성하거나(R2E-Gym · SWE-smith) 구축을 자동화합니다(SWE-rebench)') });
}

/* ---------- PART 3 합성 갈래 ---------- */
mapSlide(PMAPCFG, 'p3', 3, '합성 갈래는 **과제 원천을 합성으로** 바꾸고\n궤적 거름까지 없앴습니다', '합성 지도');
chg({ part: 'p3', sub: 'R2E-Gym: 변화', short: 'R2E 변화', ax: [0, 1],
  title: 'R2E-Gym은 이슈 없는 commit에서\n**테스트와 이슈 문장을** 만들었습니다',
  why: 'SWE-Gym은 사람이 쓴 이슈와 테스트가 있는 PR만 쓸 수 있어 2,438과제에서 막힙니다. 사람 이슈는 모든 commit에 있지 않아 commit 이력 대부분을 버립니다',
  key: '사람 이슈에는 실패 테스트와 실행 기록이 흔히 들어 있으므로, F2P 테스트 실행 정보를 역번역 프롬프트에 넣으면 commit만으로도 정확한 문제 문장을 쓸 수 있습니다',
  head: '사람이 쓴 이슈와 테스트가 없는 commit도 과제로 쓰려면?',
  left: ['SWE-Gym 과제: 이슈 + 사람 테스트', ln(22, 60, 640, 21, '<b>원천</b>: 이슈에 연결되고 테스트가 바뀐 PR', 'b5') + ln(22, 116, 640, 21, '<b>판정</b>: 사람이 쓴 테스트', 'b5')
    + ln(22, 196, 640, 21, '이슈나 테스트가 없는 commit은 버림', 'b8 am')],
  op: 'commit에서 테스트 생성 + 실행 정보로 이슈 역번역 (SweGen)', metric: 'Verified, 같은 400 궤적', B: [28.0, '28.0% (실제 이슈)'], A: [27.8, '27.8% (합성 문장)'], keep: '같은 400 궤적 · SWE-bench Verified(모델 크기는 원문에 없음)',
  right: ['R2E-Gym 과제', ln(22, 60, 660, 20, '<b>commit</b>: divide()에 0 나눗셈 처리 추가', 'b5') + code(22, 100, 660, ['def test_divide_zero():  # 생성한 테스트', sp + 'assert divide(1, 0) is None'], 18)
    + ln(22, 200, 660, 20, '<b>역번역한 이슈</b>: "divide(1, 0)이 예외로 죽습니다"', 'b8 g') + ln(22, 256, 660, 20, '사람 기록 없이 commit만으로 과제가 됨', 'b8 g')],
  foot: foot(pp('r2e') + ' §1 · §2. 방법 이름은 HTML 본문(v1)의 SweGen. commit · 테스트 · 이슈는 설명용 예시. 막대는 구축 장 ④와 같은 값(§3.1 Fig. 3)이고 0에서 시작.') });
{
  const bars = hbar(0, 10, 290, 520, '실제 GitHub 이슈', 28.0 / 30, '28.0%', 'var(--soft2)') + hbar(0, 80, 290, 520, '합성 문제 문장', 27.8 / 30, '27.8%', NEW, 1);
  slides.push({ part: 'p3', sub: 'R2E-Gym: 구축', short: 'R2E 구축', ax: [0, 1],
    title: '사람 이슈가 없는 commit을 역번역하자\n같은 400 궤적에서 **실제 이슈와 0.2점 차이**입니다',
    cues: [cue('이후 영향', 'INTELLECT-3가 R2E-Gym으로 SWE RL 환경을 만들고, Nemotron 3 Nano · Ultra가 이슈 원천으로 씁니다')],
    foot: foot(pp('r2e') + ' §2 · §3.1 Fig. 3 · Table 1 · Table 3. 0.2 = 28.0 − 27.8. arXiv 초록 페이지의 현재 초록은 8.7K · SYNGEN. 감사는 ' + pp('aud') + ' §3 · §4 · Limitations: 2~4 = exploit가 통과한 4개 중 2개는 선언 전략이 정답 commit과 같아 probe할 수 없었음, 판정은 exploit의 선언 전략 기준. 5.4% = 26 / 485.'),
    body: flowCard([['commit 이력', '사람 이슈가 없는 commit 포함'], ['테스트 생성 · 이슈 역번역', 'F2P 실행 정보를 프롬프트에 넣음', 1], ['실행 환경 8,135과제', '이슈 기반 수집보다 2.5배 넘게 많음'], ['학습용 부분집합 4,578과제', 'SWE-bench와 겹치지 않는 10개 저장소']])
      + proof(800, '④ 통제 비교: 같은 400 궤적, 문제 문장만 다름', sv(40, 92, 920, 140, bars)
        + inner(40, 250, 920, 18, '조건: SWE-bench Verified, 모델 크기는 원문에 없음. 앞 데이터 대비 SWE-Gym 20.6% → R2E-Gym 34.4%(Qwen2.5-Coder-32B)는 궤적 수(491 대 3,321)와 교사가 달라 통제 비교가 아닙니다', 'b5 m'))
      + tail5('원문에 한계 절은 없고, 실행 기반 verifier는 patch를 가르는 테스트가 부족하다고 적습니다. 2026 감사(공격자 Claude Sonnet 4)는 표본 20개 중 판정 가능한 16개의 2~4개를 hackable로 봤고, R2E-Gym SFT 궤적에서 판정한 485건 중 26건(5.4%)을 틀린 수정으로 판정했습니다',
        '합성 문제 문장은 실제 이슈만큼 쓸 수 있습니다. 공개 SWE 환경은 학습 전에 표본을 뽑아 hackability를 감사합니다') });
}
{
  const many = sv(22, 56, 640, 200, [0, 1, 2].map((i) => B(0, i * 64, 640, 52, 'var(--soft2)', 'var(--soft)', 8) + T(20, i * 64 + 34, '과제 ' + (i + 1) + ' · commit ' + ['a1f', '7c0', 'e92'][i], { a: 'start', z: 20, b: 700 }) + T(620, i * 64 + 34, '이미지 1개', { a: 'end', z: 19, b: 600, c: 'mute' })).join(''));
  const MT = ['LM Generation', 'Procedural Modification', 'Combine Bugs', 'PR Mirroring'];
  const one = sv(22, 56, 660, 200, B(0, 0, 660, 190, NEW, 'var(--gs)', 12) + T(20, 34, '저장소 한 commit의 이미지 1개', { a: 'start', z: 20, b: 800, c: 'g' })
    + MT.map((m, i) => { const x = 20 + (i % 2) * 315, y = 56 + Math.floor(i / 2) * 60; return B(x, y, 300, 48, 'var(--soft2)', 'var(--soft)', 8) + T(x + 150, y + 31, m, { z: 18, b: 700 }); }).join(''));
  chg({ part: 'p3', sub: 'SWE-smith: 변화', short: 'smith 변화', ax: [1, 3],
    title: 'SWE-smith는 과제마다 환경 하나를\n**저장소당 환경 하나로** 바꿨습니다',
    why: '기존 데이터는 많아야 수천 건 · 저장소 11개 이하이고 이미지가 수 TB입니다(SWE-Gym 6TB, R2E-Gym 부분집합 4TB). 같은 방식으로 50k과제를 만들면 50~150TB가 듭니다',
    key: '실행 검증은 해답을 검증할 뿐 아니라 테스트를 깨는 버그 후보도 찾아 주므로, 과제마다 환경을 짓는 대신 환경을 먼저 하나 짓고 그 안에서 과제를 합성하면 됩니다',
    head: '환경을 먼저 하나 만들고 그 안에서 과제를 합성하면?',
    left: ['SWE-Gym · R2E-Gym: 과제마다 환경 하나', many + ln(22, 272, 640, 21, '과제 수만큼 이미지를 빌드하고 저장함', 'b8 am')],
    op: '저장소당 환경 하나 + 버그를 네 전략으로 합성',
    right: ['SWE-smith: 환경 하나에 과제 여러 개', one + ln(22, 272, 660, 21, '합성 과제들이 이미지 하나를 함께 씀', 'b8 g')],
    foot: foot(pp('smith') + ' Abstract · §1 · §2.1 · §2.2 · Table 2. 원문 Table 1은 LM Generation을 Modify · Rewrite로 나눠 다섯 유형으로 셈. commit 이름은 설명용 예시.') });
}
{
  slides.push({ part: 'p3', sub: 'SWE-smith: 구축', short: 'smith 구축', ax: [1, 3],
    title: '과제마다 이미지라 수 TB가 들어 버그를 합성하자\n같은 500 궤적에서 **28.2%로** 앞섰습니다',
    cues: [cue('이후 영향', 'MiniMax-M2가 SWE-smith식 commit merging으로 과제를 늘리고, INTELLECT-3 sandbox가 SWE-smith 형식을 지원합니다')],
    foot: foot(pp('smith') + ' §2.1 · §4 · Table 2 · Table 3 · §6 · 감사는 ' + pp('aud') + ' §3. 6.9% = 60 / 873.'),
    body: flowCard([['저장소마다 (저장소, commit) 환경 한 번', '기존 테스트의 80% 넘게 통과하는 저장소만', 1], ['버그 후보 합성', 'LM Generation · Procedural · Combine · PR Mirroring'], ['실행해 통과하던 테스트가 깨지는지 확인', '깨진 후보만 과제로 남김', 1], ['128개 저장소 · 50k과제', '환경 이미지 전체 295GB']])
      + proof(800, '④ 통제 비교: 같은 32B, 같은 500 궤적', stat(40, 92, 420, '28.2%', 'SWE-bench Verified', true) + stat(480, 92, 440, '+8.2% · +0.7%', 'SWE-Gym · R2E-Gym 대비 (원문 표기는 상대 차이)')
        + inner(40, 230, 920, 18, '조건: Qwen2.5-Coder-32B, 교사 Claude 3.5 Sonnet 800건 · GPT-4o 200건으로 앞 연구와 맞춤. scaffold는 SWE-agent로 앞 연구와 다릅니다. 데이터 수준으로는 50k과제 이미지 295GB 대 SWE-Gym 2.4k과제 6TB이고, 궤적 5,016개면 SWE-agent-LM-32B가 40.2%입니다', 'b5 m'))
      + tail5('Python 중심이고(ast 라이브러리에 의존) SFT만 시연했으며 RL은 다루지 않았습니다. 테스트의 80% 넘게 통과하는 저장소만 받고, 2026 감사는 SWE-smith SFT 궤적에서 판정한 873건 중 60건(6.9%)을 틀린 수정으로 판정했습니다',
        '환경은 저장소당 하나만 짓고 과제는 그 안에서 합성해 저장 용량을 줄입니다. 테스트가 통과하는 저장소라는 전제는 남습니다(SERA 장)') });
}
chg({ part: 'p3', sub: 'SERA: 변화', short: 'SERA 변화', ax: [2, 1], steps: 3,
  title: 'SERA는 테스트 실행 판정을\n**아예 없앴습니다**',
  why: 'SWE-smith 방식은 통과하는 테스트 · 유효한 버그 주입 · 실행 환경이 있어야 하고 궤적 하나가 약 $0.52입니다. RL은 sandbox와 분산 인프라가 필요해 최근 논문 저자가 평균 12명 이상입니다',
  key: '궤적의 학습 가치는 정답 patch가 아니라 지시를 해석하고 코드베이스를 탐색해 의도를 코드로 옮기는 기술에 있으므로, 검증을 줄 단위 recall로 낮추거나 없애도 됩니다',
  head: '단위 테스트 없이 궤적을 만들면?',
  left: ['SWE-smith 과제: 합성 버그 + 테스트 판정', ln(22, 60, 640, 21, '<b>과제</b>: 합성한 버그', 'b5') + ln(22, 116, 640, 21, '<b>판정</b>: 단위 테스트를 실행해 통과한 궤적만 채택', 'b5')
    + ln(22, 196, 640, 21, '단위 테스트가 통과하는 저장소만 쓸 수 있음', 'b8 am')],
  op: '테스트 실행 판정 → 판정 없음(줄 단위 recall r은 선택적 필터)', metric: 'Verified, 같은 32B SFT', B: [25.27, '25.27%'], A: [30.00, '30.00% (r = 1)'], keep: 'Qwen3-32B · 교사 Claude 3.7 · 같은 4,776샘플 · 32K',
  right: ['SERA 궤적', ln(22, 56, 660, 20, '<b>과제</b>: 아무 저장소에서 합성 · <b>궤적</b>: teacher가 생성', 'b5')
    + ln(22, 104, 660, 20, '<b>recall r</b>: 기준 patch 4줄 중 생성 patch가 2줄 포함 → r = 0.5', 'b5')
    + Hs(3, '<div class="abs" style="left:22px;right:22px;top:170px;height:140px;border-radius:10px;border:2px solid var(--g)"></div>'
      + ln(44, 182, 620, 20, '주력 SERA-32B: r = 0 궤적까지 그대로 학습', 'b8 g') + ln(44, 224, 620, 18, 'r ≥ 0.5 컷오프: 저장소 특화 실험에서만', 'b5 m') + ln(44, 262, 620, 18, 'r = 1: SWE-smith · BugPilot 통제 비교에서만', 'b5 m'))],
  foot: foot(pp('sera') + ' §1 · §2.3 · §2.4 · §3.1 · §4.1 Table 2 · §4.2. patch 줄 수는 설명용 예시. 막대는 구축 장 ④와 같은 값이고 0에서 시작.') });
/* 통념 반례 장: 검증 수준을 바꿔도 SFT 결과가 다르지 않다 */
{
  const LV = [['첫 rollout', '검증 없음'], ['r = 0', '검증 없음'], ['r = 0.25', ''], ['r = 0.75', ''], ['r = 1', '정답과 일치']];
  const lv = LV.map((v, i) => B(i * 180, 0, 160, 96, i < 2 ? NEW : 'var(--soft2)', i < 2 ? 'var(--gs)' : 'var(--soft)', 10) + T(i * 180 + 80, 42, v[0], { z: 20, b: 800, c: i < 2 ? 'g' : 'ink' }) + (v[1] ? T(i * 180 + 80, 74, v[1], { z: 17, b: 500, c: 'mute' }) : '')).join('')
    + L(0, 130, 880, 130, 'stroke:var(--mute);stroke-width:2') + L(0, 118, 0, 130, 'stroke:var(--mute);stroke-width:2') + L(880, 118, 880, 130, 'stroke:var(--mute);stroke-width:2')
    + T(440, 176, '7,400샘플까지 scaling 곡선이 비슷함', { z: 22, b: 800, c: 'g' }) + T(440, 216, 'Kruskal-Wallis H(3) = 7.19, p = .066', { z: 20, b: 700 });
  slides.push({ part: 'p3', sub: 'SERA: 통념 반례', short: 'SERA 반례',
    title: '통념: SFT 궤적은 테스트를 통과해야 합니다 →\nSERA: 7,400개까지 **검증 없는 궤적도 차이가 없습니다**',
    cues: [],
    foot: foot(pp('sera') + ' §4.2 · §5.1 Fig. 5 · §9. 곡선 값은 원문 그림에만 있고 본문에는 검정 통계만 있음.'),
    body: cardS({ x: 120, y: 352, w: 1000, h: 400, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 모델 · 교사, 궤적의 검증 수준만 다름' }, sv(60, 96, 880, 240, lv))
      + cardS({ x: 1140, y: 352, w: 660, h: 400, d: .35, head: '조건과 단서' }, inner(36, 88, 588, 19, '<b>모델</b>: Qwen3-32B SFT, 교사 GLM-4.5-Air, 32K 이하 궤적', 'b5') + inner(36, 134, 588, 19, '<b>평가</b>: SWE-bench Verified', 'b5')
        + inner(36, 200, 588, 19, 'p = .066은 차이를 찾지 못했다는 뜻이고 동등성 증명이 아닙니다', 'b5 m') + inner(36, 276, 588, 19, 'SFT 단계 결과이고 RL 보상의 근거는 아닙니다', 'b5 m'))
      + tailN(768, 172, '단서', '저자는 모델이 기술 학습에서 포화하면 검증된 정답 코드가 다시 필요할 수 있다고 적고, 이 규모에서는 확인하지 못했습니다. 02 deck의 OpenCodeReasoning(같은 크기면 오답 trace가 정답 trace보다 높음)과 같은 방향입니다',
        '실행 환경이 없는 저장소에서도 SFT 궤적은 검증 없이 먼저 만들어 학습해 봅니다. 주력 SERA-32B도 r = 0 궤적을 키웠습니다') });
}
{
  const bars = hbar(0, 10, 230, 560, 'SWE-smith', 25.27 / 32, '25.27% ± 0.61', 'var(--soft2)') + hbar(0, 80, 230, 560, 'SERA (r = 1)', 30.00 / 32, '30.00% ± 1.41', NEW, 1);
  slides.push({ part: 'p3', sub: 'SERA: 구축', short: 'SERA 구축', ax: [2, 1],
    title: '테스트가 있어야 궤적을 만들어 recall로 바꾸자\n같은 양에서 **SWE-smith보다 4.7점** 높았습니다',
    cues: [],
    foot: foot(pp('sera') + ' §1 · §4.1 Table 2 · §9. 4.73 = 30.00 − 25.27. 26배 · 57배는 원문 scaling law로 산출한 값. 막대는 0부터 그림.'),
    body: flowCard([['아무 저장소에서 과제 합성', '단위 테스트가 필요 없음'], ['teacher가 궤적 생성', ''], ['줄 단위 recall r 계산', '선택적 필터', 1], ['200,000+ 궤적', '주력 SERA-32B는 r = 0까지 학습', 1]])
      + proof(800, '④ 통제 비교: 같은 4,776샘플, 생성 방식만 다름', sv(40, 92, 920, 140, bars)
        + inner(40, 250, 920, 18, '조건: Qwen3-32B SFT, 교사 Claude 3.7, 32K, SWE-bench Verified. 비용은 SkyRL 대비 26배 · SWE-smith 대비 57배 낮습니다(vLLM 자가 호스팅 전제)', 'b5 m'))
      + tail5('특화 실험은 사전학습에 들어갔을 공개 저장소(Django · Sympy · Sphinx)라 진짜 비공개 저장소에서는 확인하지 못했습니다. 평가는 SWE-bench Verified뿐이고, 3 seed 비교 일부는 검정력이 약합니다',
        '테스트가 없는 비공개 저장소도 SFT 궤적은 실행 판정 없이 만들 수 있습니다. 다만 SFT 궤적의 결과이고 RL 보상의 근거는 아닙니다') });
}

/* ---------- PART 4 자동 수확 갈래 ---------- */
mapSlide(PMAPCFG, 'p4', 4, '자동 수확 갈래는 **설치와 테스트 작성**을\nLLM과 agent에 맡겼습니다', '수확 지도');
chg({ part: 'p4', sub: 'SWE-rebench: 변화', short: 'rebench 변화', ax: [1, 4],
  title: 'SWE-rebench는 사람의 설치 작업을\n**LLM이 쓰는 설치 레시피로** 바꿨습니다',
  why: 'SWE-Gym 같은 기존 데이터는 수작업 큐레이션과 적은 저장소(11개)에 묶여 대화형 학습 데이터가 부족합니다. 평가 쪽은 2023년 말부터 공개된 SWE-bench가 오염되어 점수가 부풀 수 있습니다',
  key: '같은 minor 버전 안에서는 의존성 호환이 대체로 유지되므로 버전 그룹마다 환경 하나와 LLM이 쓴 설치 레시피로 충분하고, 이 흐름을 계속 돌리면 학습 데이터와 오염 없는 평가를 함께 공급합니다',
  head: '실제 PR을 사람 손 없이 계속 환경으로 바꾸려면?',
  left: ['SWE-Gym 과제: 사람이 설치', ln(22, 60, 640, 21, '<b>원천</b>: 11개 저장소의 실제 이슈', 'b5') + ln(22, 116, 640, 21, '<b>설치</b>: 과제마다 사람이 의존성 설정', 'b5')
    + ln(22, 196, 640, 21, '한 번 모으고 끝나 규모가 작음', 'b8 am')],
  op: 'LLM 설치 레시피 + PR 지속 수집',
  right: ['SWE-rebench 과제', ln(22, 56, 660, 20, '<b>원천</b>: 이슈에 연결된 GitHub PR을 계속 수집', 'b5')
    + code(22, 96, 660, ['{"python": "3.9", "install": "pip install -e .",', ' "test_cmd": "pytest tests/"}'], 18)
    + ln(22, 196, 660, 20, 'LLM이 레시피 후보를 최대 3개 쓰고 오류 로그로 고침', 'b8 g')
    + ln(22, 244, 660, 20, '<b>메타데이터</b>: Issue Clarity · Task Complexity · Test Patch Correctness', 'b5')],
  foot: foot(pp('reb') + ' Abstract · §1 · §2.2 · §3.1. 레시피 내용은 설명용 예시.') });
{
  const bars = hbar(0, 0, 210, 470, 'PR', 1, '약 450,000', 'var(--soft2)') + hbar(0, 56, 210, 470, '필터 후 후보', 153400 / 450000, '약 153,400', 'var(--soft2)') + hbar(0, 112, 210, 470, '검증된 과제', 21336 / 450000, '21,336', NEW, 1);
  slides.push({ part: 'p4', sub: 'SWE-rebench: 구축', short: 'rebench 구축', ax: [1, 4],
    title: '수작업 수집이 작아 LLM 레시피로 PR을 수확하자\n21,336과제, 레시피 작동은 **저장소 31%**입니다',
    cues: [],
    foot: foot(pp('reb') + ' §2.1 · §2.2 · §2.4 · §3.3 · §4. 31% = 과제 하나 이상에서 레시피가 작동한 저장소 비율. 막대는 PR 수에 대한 비례.'),
    body: flowCard([['PR 약 450,000개 수집', '30,000+ 저장소, 2025-05-01 이전 이슈'], ['필터', '해결된 이슈 · 테스트 변경 포함 · 1~15개 파일'], ['Qwen2.5-72B-Instruct 설치 레시피', '후보 최대 3개, 오류 로그로 수정', 1], ['실행 F2P 판정 + LLM 메타데이터', '21,336과제 · 3,468개 저장소']])
      + proof(800, '④ 통제 비교 없음: 이 데이터로 학습한 실험이 없음', sv(40, 84, 920, 160, bars) + stat(40, 262, 300, '31%', '레시피가 작동한 저장소', true)
        + inner(360, 270, 560, 18, '평가 쪽: 같은 파이프라인의 새 과제와 SWE-bench Verified 점수를 비교해 일부 모델의 오염 부풀림을 보입니다', 'b5 m'))
      + tail5('Python만 다룹니다. 자동 품질 평가는 사람 판단을 대신하지 못하고(Test Patch Correctness 예측 정확도 67%), 설치 레시피 프롬프트는 18개 저장소로만 검증했습니다. 앞으로 issue에 묶이지 않은 일반 PR과 다른 언어로 넓히겠다고 적습니다',
        '레시피 후보 몇 개로 고치는 자동 구축은 수율이 낮아, 이후 데이터는 agent가 짓고 검증하는 구축(SWE-Universe · V2)으로 넘어갔습니다') });
}
{
  const loop = flow(0, 0, 400, [['building agent가 환경 구축', ''], ['반복 검증: 수정 전후 실행', '', 1], ['루프 내 hacking 탐지', '', 1]], 76)
    + L(400, 122, 446, 122, 'stroke:var(--g);stroke-width:2.5') + L(446, 122, 446, 23, 'stroke:var(--g);stroke-width:2.5') + AR(446, 23, 402, 23, NEW, 2.5) + T(460, 80, '반복', { a: 'start', z: 18, b: 700, c: 'g' });
  chg({ part: 'p4', sub: 'SWE-Universe: 변화', short: 'Universe 변화', ax: [1, 2, 3],
    title: 'SWE-Universe는 설치 레시피를\n**스스로 검증하는 building agent로** 바꿨습니다',
    why: 'SWE-bench 계열(SWE-Gym · SWE-rebench 등)은 Python 중심이고 산업계 파이프라인은 세부를 공개하지 않습니다. 원문은 자동 구축 일반의 문제로 낮은 수율 · 약한 verifier · 높은 비용을 듭니다',
    key: '빌드 성공을 직접 검증하기는 어렵지만 테스트 스크립트는 수정 전후 상태를 가르는지 돌려 보면 알 수 있고, 이때 코드를 실제로 실행해 가르는 스크립트만 인정합니다',
    head: '환경을 짓는 일을 학습된 agent에게 맡기면?',
    left: ['SWE-rebench 등: agentless 설치 레시피', ln(22, 60, 640, 21, 'LLM이 레시피 후보를 몇 개 쓰고 오류 로그로 고침', 'b5') + ln(22, 116, 640, 21, 'Python 중심 · 레시피 작동 저장소 31%', 'b5')
      + ln(22, 196, 640, 21, '약한 verifier: 코드를 돌리지 않고 grep으로 문자열만 확인해도 통과할 수 있음', 'b8 am')],
    op: '학습된 building agent의 반복 검증 + 루프 내 hacking 탐지', metric: '구축 성공률', B: [82.6, '82.6% (검증 없음)'], A: [94, '94% (반복 검증)'], keep: '같은 held-out PR(수는 원문에 없음)에서 구축 단계 비교',
    right: ['SWE-Universe 환경', sv(22, 56, 560, 200, loop) + ln(22, 272, 660, 20, 'grep만 하는 검증 스크립트는 즉시 실패 처리', 'b8 g')],
    foot: foot(pp('uni') + ' §1 · §2 · §2.1. grep 예는 원문이 든 약한 verifier의 예이고 특정 데이터의 사례가 아님. 막대는 구축 장 ④와 같은 §1 · §2.1 본문 값(Table 1 아님)이고, Before 막대는 SWE-rebench 레시피가 아니라 반복 검증 전 설정(다른 조건은 원문에 없음). 막대는 0에서 시작.') });
}
{
  const bars = hbar(0, 10, 250, 560, '반복 검증 없음', 82.6 / 100, '82.6%', 'var(--soft2)') + hbar(0, 70, 250, 560, '반복 검증', 94 / 100, '94%', NEW, 1);
  slides.push({ part: 'p4', sub: 'SWE-Universe: 구축', short: 'Universe 구축', ax: [1, 2, 3],
    title: 'grep만 하는 verifier를 막으려 실행 검증을 넣자\n구축 성공률이 **82.6%에서 94%로** 올랐습니다',
    cues: [],
    foot: foot(pp('uni') + ' §2.1 · §2.2 · Table 1 · §5. 반복 검증 비교의 held-out PR 수는 원문에 없음. 4.06%는 원문 값(hacking 포함 성공률 − hacking 없는 성공률). 막대는 0부터 그림.'),
    body: flowCard([['GitHub PR 입력', '다국어 저장소'], ['building agent가 환경 · 검증 스크립트 작성', '자체 학습 모델 Qwen-Next-80A3', 1], ['반복 검증 · 루프 내 hacking 탐지', '수정 전 실패 · 수정 후 통과를 실제로 실행', 1], ['807,693환경 · 52,960개 저장소', 'mid-training · RL 환경']])
      + proof(800, '④ 구축 단계 통제 비교: held-out PR, 반복 검증 유무', sv(40, 84, 920, 120, bars)
        + inner(40, 206, 920, 18, '320개 PR 벤치마크에서 hacking 없는 성공률 78.44%(Claude-Opus-4.5 77.81%), hacking 포함과의 차이 4.06%(Opus는 7% 초과)', 'b5')
        + inner(40, 276, 920, 18, '학습은 통제 비교 없음(다른 데이터 대비): mid-training에서 Verified 50.3% → 61% 이상, Qwen3-Max-Thinking 75.3%', 'b5 m'))
      + tail5('원문에 한계 절은 없습니다. 품질 분석에서 일부 과제 설명이 모호하고, Docker 환경이 요구 사항과 맞지 않으며, 테스트가 과제 설명과 어긋나 거짓 양성 · 거짓 음성을 낼 수 있다고 적습니다(quality-judge 정확도 78.72%)',
        '자동 구축 규모를 키울 때는 검증 스크립트가 코드를 실제로 실행하는지 구축 루프 안에서 검사합니다') });
}
chg({ part: 'p4', sub: 'Scale-SWE: 변화', short: 'Scale 변화', ax: [1, 3],
  title: 'Scale-SWE는 테스트 없는 PR에도\n**agent가 테스트와 문제 문장을** 붙였습니다',
  why: '기존 데이터는 수작업(SWE-Gym, 저장소 11개)이거나 단순한 LLM · 규칙 기반 합성(SWE-rebench 등)입니다. 실제 PR은 단위 테스트가 부족하고 설명이 없거나 해답을 흘립니다',
  key: '환경 · 테스트 · 문제 문장을 agent가 sandbox에서 직접 실행하며 만들어야 테스트나 설명이 없는 PR도 과제가 되고, 문제 문장은 생성된 테스트를 보고 써야 어긋나지 않습니다',
  head: '테스트도 설명도 없는 PR을 과제로 쓰려면?',
  left: ['SWE-rebench 과제: 테스트가 바뀐 PR만', ln(22, 60, 640, 21, '<b>원천</b>: 해결된 이슈에 연결되고 테스트 변경을 포함한 PR', 'b5') + ln(22, 144, 640, 21, '<b>환경</b>: LLM 설치 레시피', 'b5')
    + ln(22, 220, 640, 21, '테스트나 설명이 없는 PR은 버림', 'b8 am')],
  op: '세 agent로 나눈 sandbox workflow + 궤적 동봉', metric: 'Verified, 같은 30B SFT', B: [54.8, '54.8% (SWE-Gym)'], A: [64.0, '64.0%'], keep: 'Qwen3-30B-A3B-Instruct · 같은 증류 파이프라인 · OpenHands',
  right: ['Scale-SWE 과제', ln(22, 56, 660, 20, '<b>환경 설정 agent</b>: 설치', 'b5') + ln(22, 100, 660, 20, '<b>테스트 작성 agent</b>: F2P · P2P 테스트', 'b5') + ln(22, 144, 660, 20, '<b>문제 문장 합성 agent</b>: 생성된 테스트를 보고 씀', 'b8 g')
    + ln(22, 220, 660, 20, '검증된 과제마다 증류한 궤적을 함께 공개', 'b8 g')],
  foot: foot(pp('scale') + ' §1 · §2 · §2.1.4 · §3.2 Table 4. 막대는 구축 장 ④와 같은 값이고, Before 막대는 SWE-rebench가 아니라 SWE-Gym(SWE-smith는 54.6). 데이터셋별 궤적 수는 원문에 없음. 막대는 0에서 시작.') });
{
  const bars = hbar(0, 0, 250, 560, '기저 모델', 22.0 / 70, '22.0%', 'var(--soft2)') + hbar(0, 50, 250, 560, 'SWE-Gym', 54.8 / 70, '54.8%', 'var(--soft2)')
    + hbar(0, 100, 250, 560, 'SWE-smith', 54.6 / 70, '54.6%', 'var(--soft2)') + hbar(0, 150, 250, 560, 'Scale-SWE', 64.0 / 70, '64.0%', NEW, 1);
  slides.push({ part: 'p4', sub: 'Scale-SWE: 구축', short: 'Scale 구축', ax: [1, 3],
    title: '테스트 · 설명 없는 PR이 많아 agent가 채우자\n같은 증류로 **SWE-Gym보다 9.2점** 높았습니다',
    cues: [cue('위치', '자동 수확 갈래에서 과제와 대량 궤적을 함께 공개한 지점입니다. 2026 recipe 채택은 확인하지 못했습니다')],
    foot: foot(pp('scale') + ' §2.2 · §2.3 · §3.2 Table 2 · Table 3 · Table 4 · §5. 9.2 = 64.0 − 54.8. 막대는 0부터 그림.'),
    body: flowCard([['5,200개 저장소의 PR 600만 개', ''], ['환경 설정 · 테스트 작성 · 문제 문장 합성', '세 agent의 sandbox workflow', 1], ['규칙 검사로 과제 채택', '수정 전 P2P 통과 · F2P 실패, 정답 뒤 모두 통과'], ['100k과제 · 궤적 71,498', '교사 DeepSeek-V3.2 · OpenHands', 1]])
      + proof(800, '④ 통제 비교: 같은 증류 파이프라인, 데이터만 다름', sv(40, 80, 920, 200, bars)
        + inner(40, 288, 920, 18, '조건: Qwen3-30B-A3B-Instruct SFT, OpenHands, SWE-bench Verified. 데이터셋별 궤적 수는 원문에 없고, 데이터 표의 궤적 수(491 · 5k · 71k)가 달라 같지 않을 수 있습니다', 'b5 m'))
      + tail5('Python 저장소만 다루고, Java · C · C++ · Rust로 넓히는 일을 향후 과제로 적습니다. 과제 검증은 규칙 검사와 100건 전문가 검사(94건 유효)이고 전수 검사가 아닙니다',
        '테스트나 설명이 없는 PR도 버리지 말고 agent가 테스트와 문제 문장을 만들어 과제로 씁니다. 궤적 수 통제가 확인되지 않아 9.2점은 단서와 함께 읽습니다') });
}
chg({ part: 'p4', sub: 'SWE-rebench V2: 변화', short: 'V2 변화', ax: [3, 2],
  title: 'SWE-rebench V2는 Python 수확을\n**20개 언어와 대화형 agent로** 넓혔습니다',
  why: '학습용 데이터가 작거나 소수 고자원 언어에 치우치고, 공개 자원 대부분이 평가 우선이라 대규모 RL에 필요한 사전 빌드 환경과 과제별 진단이 없습니다. 원문은 편중을 비율로 재지 않았습니다',
  key: '같은 구축 흐름에 언어별 템플릿 몇 개(base 이미지 · runner · parser)만 바꿔 끼우면 언어 불문으로 넓어지고, 대화형 setup agent가 비대화형 파이프라인보다 설치를 훨씬 잘 해냅니다',
  head: '언어를 넓히고 과제마다 교란 요인을 표시하려면?',
  left: ['SWE-rebench 과제: Python', ln(22, 60, 640, 21, '<b>언어</b>: Python 저장소', 'b5') + ln(22, 116, 640, 21, '<b>설치</b>: agentless 레시피', 'b5')
    + ln(22, 196, 640, 21, 'Python만 · 레시피는 18개 저장소로만 검증', 'b8 am')],
  op: '대화형 setup agent + 언어별 템플릿', metric: '설치 pass@1', B: [12.1, '12.1% (비대화형)'], A: [25.8, '25.8% (대화형)'], keep: '같은 Qwen3-Coder-480B · 10개 언어 103과제',
  right: ['SWE-rebench V2 과제', ln(22, 56, 660, 20, '<b>언어</b>: Go · Rust · TypeScript · Java 등', 'b5') + ln(22, 100, 660, 20, '<b>설치</b>: 대화형 setup agent가 설치 · 테스트 절차 합성', 'b5')
    + ln(22, 144, 660, 20, '<b>필터</b>: LLM judge 셋이 모두 이슈 명세가 충분하다고 볼 때만 남김', 'b8 g')
    + code(22, 222, 660, ['overly_restrictive_tests: true', 'underspecified_description: false'], 18)],
  foot: foot(pp('v2') + ' Abstract · §1 · §4.1 · §4.2. 언어 목록과 메타데이터 필드는 설명용 예시. 막대는 구축 장 ④의 pass@1(pass@10은 15.7 → 58.8)이고 0에서 시작.') });
{
  const bars = hbar(0, 0, 250, 560, 'pass@1 비대화형', 12.1 / 60, '12.1%', 'var(--soft2)') + hbar(0, 50, 250, 560, 'pass@1 대화형', 25.8 / 60, '25.8%', NEW, 1)
    + hbar(0, 112, 250, 560, 'pass@10 비대화형', 15.7 / 60, '15.7%', 'var(--soft2)') + hbar(0, 162, 250, 560, 'pass@10 대화형', 58.8 / 60, '58.8%', NEW, 1);
  slides.push({ part: 'p4', sub: 'SWE-rebench V2: 구축', short: 'V2 구축', ax: [3, 2],
    title: '설치 자동화가 Python에 머물러 agent로 바꾸자\n설치 pass@1이 **12.1%에서 25.8%로** 올랐습니다',
    cues: [cue('이후 영향', 'Nemotron 3 Ultra가 SWE SFT 이슈 원천으로 SWE-Gym · R2E-Gym · SWE-rebench와 함께 씁니다')],
    foot: foot(pp('v2') + ' Abstract · §3.7 · §4.1 Table 2 · §4.2 · §4.3 Table 7 · §5. 120,000+는 생성한 문제 문장에 해답이 샐 수 있어 원문이 낮은 신뢰도 자원으로 둠. 막대는 0부터 그림.'),
    body: flowCard([['20개 언어 저장소의 PR', '3,617개 저장소'], ['대화형 setup agent', '언어별 템플릿 · 설치 · 테스트 절차', 1], ['LLM judge 셋의 이슈 명확성 판정', 'SWE-bench Verified 사람 annotation 1,699건으로 보정', 1], ['교란 요인 메타데이터', '32,079과제 + 추가 120,000+']])
      + proof(800, '④ 구축 단계 통제 비교: 같은 Qwen3-Coder-480B, 10개 언어 103과제', sv(40, 80, 920, 200, bars)
        + inner(40, 288, 920, 18, '학습 통제 비교 없음(RL 학습 ablation 없음). 진단 메타데이터는 깨끗한 과제와 교란 과제를 가릅니다(Gemini pass@3 34.0% 대 4.0%)', 'b5 m'))
      + tail5('end-to-end RL 학습 ablation이 없어 필터한 과제와 필터하지 않은 과제로 학습을 비교하지 못했고, 원문은 이를 향후 과제로 남깁니다. 저장소의 약 20%만 단일 시도로 설치됩니다',
        '설치는 비대화형 레시피보다 대화형 agent에게 맡깁니다. 필터가 학습에 주는 효과는 다음 장의 SWE-Gym-Verified가 처음 쟀습니다') });
}

/* ---------- PART 5 레이블 감사 ---------- */
mapSlide(PMAPCFG, 'p5', 5, '레이블 감사는 **테스트 검증 칸**을 다시 열어\n레이블 오류를 실행으로 확인했습니다', '감사 지도');
{
  const r = (y, k, how, res) => '<div class="abs" style="left:22px;right:22px;top:' + y + 'px;height:118px;border-radius:10px;border:2px solid var(--soft2)"></div>'
    + ln(44, y + 10, 620, 20, k, 'b8') + ln(44, y + 46, 620, 18, how, 'b5') + ln(44, y + 80, 620, 18, res, 'b7 g');
  chg({ part: 'p5', sub: 'SWE-Gym-Verified: 변화', short: 'Verified 변화', ax: [2],
    title: 'SWE-Gym-Verified는 테스트 확인을\n**LLM 의심과 실행 재현으로** 바꿨습니다',
    why: '과제 모음은 정답 patch가 테스트를 통과하는지만 보고 과제를 받습니다. 다른 올바른 수정이 보상을 받는지는 모르고, RL recipe는 못 푼 과제를 버리며, LLM judge는 과제를 통째로만 판정합니다',
    key: '좋은 학습 과제는 테스트가 정확히 올바른 수정에만 보상을 주는 과제이고, pass rate는 보상이 나오는지만 알려 줄 뿐 그 보상이 맞는지는 알려 주지 않습니다',
    head: '숨은 테스트가 정말 맞는 해답만 통과시키는지 확인하려면?',
    left: ['SWE-Gym 과제: 정답 patch 하나로 확인', ln(22, 60, 640, 21, '<b>확인</b>: 정답 patch가 테스트를 통과하면 과제 채택', 'b5')
      + ln(22, 140, 640, 21, '다른 올바른 수정이 통과하는지, 틀린 수정이 걸러지는지는 보지 않음', 'b8 am')],
    op: 'LLM 의심 + 실행으로 재현된 오류만 인정', metric: '기저 대비 상승, 같은 9B RL', B: [1.4, '+1.4 (Orig)'], A: [3.9, '+3.9 (Clean)'], keep: 'Qwen3.5-9B · GRPO 80 step · 같은 512과제 · 같은 난이도 분포',
    right: ['SWE-Gym-Verified 감사', r(52, '거짓 음성', '두 LLM family 중 하나라도 "올바른 수정을 거부할 것"이라 지적', '→ 이슈를 따르는 대안 수정을 실행해 거부되면 오류')
      + r(186, '거짓 양성', '두 LLM이 모두 지적', '→ 통과 patch의 회귀 반례가 실행으로 확인되면 오류')],
    foot: foot(pp('ver') + ' Abstract · §1 · §2 · §5.4 Table 2. 오류가 확인된 과제는 수리하거나 제거. 막대는 통념 반례 장의 기저 대비 상승(두 벤치마크 평균)이고 0에서 시작.') });
}
/* 통념 반례 장: 못 푼 과제를 버리는 pass rate 필터 */
{
  const fn = vbars([['한 번도 못 푼 과제', 74, SUB, '74%', 'amber'], ['가끔 푼 과제', 20, 'var(--soft2)', '20%']], 0, 2.4, 50, 220, 150, 220);
  const gain = vbars([['Orig', 1.4, 'var(--soft2)', '+1.4'], ['Orig+Filter', 0.9, SUB, '+0.9', 'amber'], ['Clean', 3.9, NEW, '+3.9', 'g']], 0, 46, 40, 190, 130, 220);
  slides.push({ part: 'p5', sub: 'SWE-Gym-Verified: 통념 반례', short: 'Verified 반례',
    title: '통념: 못 푼 과제는 버리면 깨끗해집니다 →\n이 논문: 못 푼 과제의 **74%가 레이블 오류**입니다',
    cues: [],
    foot: foot(pp('ver') + ' §5.2 · §5.3 · §5.4 Table 2. 못 푼 과제 = 9B 기저 모델이 8번 중 한 번도 못 푼 과제. 레이블 오류 = 올바른 수정을 거부하는 테스트(거짓 음성). 상승폭은 두 벤치마크 평균.'),
    body: cardS({ x: 120, y: 352, w: 820, h: 400, d: .2, cls: 'gl', head: '④ 원본 과제의 거짓 음성 비율' }, sv(40, 76, 740, 270, fn)
        + inner(510, 110, 270, 18, '두 family가 모두 확인한 판정만: 68% 대 13%', 'b5 m') + inner(510, 200, 270, 18, '사람 annotation(PAIChecker): 61% 대 21%', 'b5 m'))
      + cardS({ x: 960, y: 352, w: 840, h: 400, d: .35, cls: 'gl', head: '④ 통제 비교: 같은 512과제 · 난이도, 기저 대비 상승' }, sv(60, 76, 720, 270, gain))
      + tailN(768, 172, '단서', 'Qwen3.5-9B GRPO, 3 seed, 80 step 결과입니다. 필터가 남긴 가끔 푼 결함 과제가 gradient를 받는 그룹의 19.5%를 차지해, 못 푼 과제만 버린 Orig+Filter는 원본보다 높지 않습니다. 판정은 실행으로 뒷받침한 LLM 판정이고 사람은 105건만 확인했습니다',
        'pass rate 필터는 레이블 품질 필터가 아닙니다. 못 푼 과제를 버리지 말고 실행 재현으로 레이블을 감사합니다') });
}
{
  slides.push({ part: 'p5', sub: 'SWE-Gym-Verified: 구축', short: 'Verified 구축', ax: [2],
    title: '정답 patch 하나로만 테스트를 확인해 감사하자\n같은 512과제에서 **원본보다 2.4점** 높았습니다',
    cues: [],
    foot: foot(pp('ver') + ' §4 · §5.1 · §5.2 · §5.4 Table 2 · §5.5 · §6. 55% = 1,091 / 2,001. 감사 대상 = SWE-Gym 2,438개 중 사용 가능 · 중복 제거된 과제.'),
    body: flowCard([['SWE-Gym 2,438 → 감사 대상 2,265', '사용 가능 · 중복 제거'], ['두 LLM family가 assertion을 의심', '거짓 음성은 하나라도, 거짓 양성은 둘 다'], ['실행으로 재현된 오류만 인정', '판정한 2,001과제의 55%가 거짓 음성', 1], ['수리 · 제거 · 교체', '1,087과제 유지', 1]])
      + proof(800, '④ 통제 비교: 감사된 과제(Clean) 대 원본(Orig)', stat(40, 92, 420, '+2.4점', 'SWE-bench Verified-397', true) + stat(480, 92, 440, '+2.7점', 'SWE-bench Pro', true)
        + inner(40, 230, 920, 18, '조건: Qwen3.5-9B, SWE-agent scaffold, GRPO 80 step, 3 seed, 같은 512과제 · 같은 난이도 분포. Verified-397은 개발에 쓴 과제를 뺀 SWE-bench Verified입니다. 기저 대비 상승은 Clean +3.9점(두 벤치마크 평균)입니다', 'b5 m'))
      + tail5('기저 모델 · scaffold · RL recipe · 과제 원천이 하나씩입니다. Clean과 Orig 차이에는 제거 · 수리 · 교체가 섞여 있고, 거짓 양성을 잡는 새 테스트는 거짓 양성의 4분의 1만 잡으며 held-out 점수를 눈에 띄게 바꾸지 못했습니다',
        '학습 전에 과제 표본의 테스트를 실행 재현으로 감사해 거짓 음성 과제부터 고칩니다. 거짓 양성을 없애는 법은 남은 문제입니다') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '원천', '규모'];
  const cols = [270, 90, 140, 190, 500, 450];
  const A = [H, ['SWE-Gym', '2024', '출발점', '원천 · 검증', '11개 Python 저장소의 실제 이슈', '2,438과제, 성공 궤적 491'],
    ['R2E-Gym', '2025', '합성', '원천 · 구축', 'commit에서 테스트 생성 · 이슈 역번역', '8,135과제 (학습 4,578)'],
    ['SWE-smith', '2025', '합성', '구축 · 규모', '128개 저장소 환경 안의 합성 버그', '50k과제'],
    ['SERA', '2026', '합성', '검증 · 구축', '아무 저장소의 합성 과제 + teacher 궤적', '200,000+ 궤적']];
  slides.push({ part: 'p6', sub: '요약표 ① 출발점 · 합성 갈래', short: '요약 ①', cues: [],
    title: '합성 갈래는 사람 기록 의존을 줄이다가\n**실행 판정까지 없앴습니다**',
    body: table(120, 352, cols, A, 80, 20, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['SWE-rebench', '2025', '자동 수확', '구축 · 신선도', 'PR 약 450,000개 (30,000+ 저장소)', '21,336 Python 과제'],
    ['SWE-Universe', '2026', '자동 수확', '구축 · 검증 · 규모', '52,960개 저장소의 PR', '807,693환경'],
    ['Scale-SWE', '2026', '자동 수확', '구축 · 규모', 'PR 600만 개 (5,200개 저장소)', '100k과제, 궤적 71,498'],
    ['SWE-rebench V2', '2026', '자동 수확', '규모 · 검증', '3,617개 저장소, 20개 언어', '32,079과제 + 120,000+'],
    ['SWE-Gym-Verified', '2026', '레이블 감사', '검증', 'SWE-Gym 감사 대상 2,265개', '1,087과제 유지']];
  slides.push({ part: 'p6', sub: '요약표 ② 자동 수확 · 레이블 감사', short: '요약 ②', cues: [],
    title: '자동 수확 갈래는 agent 구축으로 규모를 키웠고\n**감사가 레이블 신뢰도를** 다시 물었습니다',
    body: table(120, 352, cols, Bt, 80, 20, (i, j) => j === 3 && i > 0, .2) });
}
{
  const SRC = ['SWE-Gym', 'R2E-Gym', 'SWE-smith', 'SWE-rebench', 'SWE-rebench V2'];
  const M = [['Nemotron 3 Nano', [1, 1, 0, 0, 0], 'Qwen3-Coder-480B 궤적 · harness 3개'],
    ['Nemotron 3 Ultra', [1, 1, 0, 1, 1], 'MiniMax-M2.5 · Qwen3-Coder-480B 궤적 · harness 4개 · RL은 숨은 테스트 이진 보상'],
    ['INTELLECT-3', [0, 1, 2, 0, 0], 'R2E-Gym 기반 RL 환경 · 이미지 20,000+ · SFT에 SWE-Swiss 10.3K']];
  const cx = (j) => 300 + j * 170;
  let g = SRC.map((s, j) => T(cx(j) + 70, 30, s, { z: 18, b: 700, c: 'mute' })).join('');
  g += M.map((m, i) => { const y = 60 + i * 130;
    return T(0, y + 48, m[0], { a: 'start', z: 21, b: 800 }) + m[1].map((v, j) => B(cx(j), y + 10, 140, 60, v === 1 ? NEW : 'var(--soft2)', v === 1 ? 'var(--gs)' : 'var(--soft)', 8, v === 2)
      + (v ? T(cx(j) + 70, y + 48, v === 1 ? '사용' : '형식 지원', { z: 18, b: 700, c: v === 1 ? 'g' : 'mute' }) : '')).join('')
      + T(0, y + 104, m[2], { a: 'start', z: 18, b: 500, c: 'mute' }); }).join('');
  slides.push({ part: 'p6', sub: '2026년 12월 채택 ① 공개 모델', short: '채택: 공개',
    title: '공개 모델은 SWE-Gym·R2E-Gym·SWE-rebench(V2)를\n**이슈 원천으로 섞어** 씁니다',
    cues: [cue('그래서', '공개 recipe를 재현하려면 이 원천들을 섞고, 궤적은 harness 여러 개로 증류합니다')],
    foot: foot('Nemotron 3 Nano, 2025, arXiv:2512.20848 · Nemotron 3 Ultra, 2026, arXiv:2606.15007 · INTELLECT-3, 2025, arXiv:2512.16144. 형식 지원 = sandbox가 그 데이터 형식을 받음.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 588, d: .2, cls: 'gl', head: 'SWE 학습에 쓴 이슈 원천' }, sv(40, 90, 1600, 470, g)) });
}
{
  const rows = [['랩', '과제 수', '데이터를 만드는 방식'],
    ['DeepSeek-V3.2', '24,667', '수백만 issue-PR 쌍 → 환경 설정 agent → F2P 1개 이상 · P2F 0이면 채택'],
    ['GLM-5', '10k+ 환경', 'RepoLaunch 기반 설정 파이프라인, 9개 언어 (GLM-4.5는 과제 수 비공개)'],
    ['MiniMax-M2', '비공개', 'PR + 연결 이슈, 10개 이상 언어. 버그 F2P/P2P · 기능 새 테스트 · 성능 P2P'],
    ['Kimi K2', '비공개', 'PR · 이슈 대량 수집, Kubernetes sandbox 동시 10,000+'],
    ['Qwen', '비공개', 'Qwen3-Coder: 환경 20,000개 병렬 · Qwen3-Max-Thinking: SWE-Universe']];
  const fb = (x, t, on) => B(x, 0, 330, 60, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 10) + T(x + 165, 38, t, { z: 20, b: 800, c: on ? 'g' : 'ink' });
  const fr = fb(0, 'issue-PR 쌍 수집') + AR(332, 30, 408, 30, 'var(--mute)', 2.5) + fb(410, '환경 설정 agent', 1) + AR(742, 30, 818, 30, 'var(--mute)', 2.5) + fb(820, 'F2P / P2P 판정', 1) + AR(1152, 30, 1228, 30, 'var(--mute)', 2.5) + fb(1230, 'RL 환경');
  slides.push({ part: 'p6', sub: '2026년 12월 채택 ② frontier 랩', short: '채택: frontier',
    title: 'frontier 랩은 issue-PR 쌍과 설정 agent라는\n**같은 틀을 자체 규모로** 돌립니다',
    cues: [cue('읽는 법', '"비공개"는 보고서에 SWE 과제 수가 없는 경우입니다')],
    foot: foot('DeepSeek-V3.2, 2025, arXiv:2512.02556 · GLM-5, 2026, arXiv:2602.15763 · MiniMax-M2, 2026, arXiv:2605.26494 · Kimi K2, 2025, arXiv:2507.20534 · ' + ref('Qwen3-Coder 블로그', 'https://qwenlm.github.io/blog/qwen3-coder/') + '.'),
    body: table(120, 352, [280, 200, 1160], rows, 60, 19, (i, j) => j === 1 && i === 1, .2)
      + cardS({ x: 120, y: 752, w: 1680, h: 188, d: .5, cls: 'gl', head: '공통 틀' }, sv(60, 96, 1560, 64, fr)) });
}
/* 남은 문제 */
{
  slides.push({ part: 'p6', sub: '남은 문제 ① 과제 원천과 비용', short: '남은 문제: 비용',
    title: '남은 문제 하나는 사람 기록에 덜 기대며\n**환경과 궤적을 싸게 만드는 것입니다**',
    cues: [cue('그래서', '구축 수율과 궤적 실행 비용을 먼저 견적하고, 실행 궤적이 비싸면 실행 없는 궤적부터 학습해 봅니다')],
    foot: foot('CodeMidas: Scaling Agentic Coding RL Environments from Code Itself, 2026, arXiv:2609.22068 · SWE-Stream, 2026, arXiv:2610.20193 · daVinci-Env, 2026, arXiv:2603.13023 · From SWE-ZERO to SWE-HERO, 2026, arXiv:2604.01496.'),
    body: cardS({ x: 120, y: 352, w: 825, h: 470, d: .2, head: 'CodeMidas: 소스 코드만으로 과제' },
      inner(40, 90, 745, 20, 'issue · PR · commit · 테스트 없이 구현된 기능을 떼어 과제로 만들고, 원본 실행 기록으로 테스트를 만듭니다', 'b5')
      + stat(40, 220, 745, '3,185 · 23', '저장소 수 · 언어 수') + stat(40, 340, 745, '5,545', 'RL 과제', true))
      + cardS({ x: 970, y: 352, w: 830, h: 470, d: .4, cls: 'gl', head: 'SWE-Stream: 단계적 구축과 탄력적 스케줄링' },
        inner(40, 90, 750, 20, '개발 이력에서 후보를 단계적으로 검증 · 보완하고, 탄력적 스케줄러로 구축 처리량을 올립니다', 'b5')
        + stat(40, 220, 750, '1.45배', '일괄 구축 대비 채택 과제 처리량', true) + stat(40, 340, 750, '80,874', '과제 (6개 언어, 10,728개 저장소), 성공 궤적 118,688'))
      + inner(120, 846, 1680, 19, '같은 시기: daVinci-Env는 45,320개 Docker 환경의 구축 비용 $891K, 궤적 샘플링 · 난이도 큐레이션 $576K를 처음 공개했습니다', 'b5 m')
      + inner(120, 886, 1680, 19, 'SWE-ZERO→HERO는 실행 없는 궤적 300k로 먼저 학습하고 실행 기반 궤적 13k로 다듬어 SWE-HERO-32B가 SWE-bench Verified 62.2%를 냈습니다', 'b5 m') });
}
{
  const C = [['ProgramGen', '명세에서 저장소 전체를 구현', ['<b>forward</b>: 명세에서 저장소를 구현', '<b>reverse</b>: 소스를 보지 않고 참조 프로그램을 다시 구현', '검증에 실패한 부분만 재생성해 비용을 줄임'], null],
    ['RepoFactory', '저장소를 처음부터 다시 만드는 환경', ['Environment Evolution Loop: rollout 없이 검증기 실행과 정적 지표로 환경을 개선'], ['10,159', '환경']],
    ['CodeSpecWeave', '얽힌 명세를 결합한 장기 과제', ['여러 solver의 궤적을 대조해 테스트의 거짓 양성 · 거짓 음성을 거름'], ['4,670', '과제']]];
  slides.push({ part: 'p6', sub: '남은 문제 ② 장기 과제', short: '남은 문제: 장기',
    title: '이슈 단위를 넘는 다음 과제는\n**저장소 전체를 명세에서 짓게** 합니다',
    cues: [],
    foot: foot('ProgramGen, 2026, arXiv:2612.03336 · RepoFactory, 2026, arXiv:2611.21152 · CodeSpecWeave, 2026, arXiv:2610.40256.'),
    body: C.map((c, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 588, d: .2 + i * .12, cls: i ? 'gl' : '', head: c[0] },
      inner(30, 90, 480, 22, c[1], 'b8') + sep(160) + c[2].map((t, j) => inner(30, 184 + j * 96, 480, 20, t, 'b5')).join('')
      + (c[3] ? stat(30, 420, 480, c[3][0], c[3][1], true) : ''))).join('') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
