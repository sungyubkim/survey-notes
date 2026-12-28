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
  { id: 'cover', tag: '', name: '표지' },
  { id: 'p1', tag: 'PART 1', name: '개요' },
  { id: 'p2', tag: 'PART 2', name: 'grounding' },
  { id: 'p3', tag: 'PART 3', name: '사람 시연' },
  { id: 'p4', tag: 'PART 4', name: '사람 없는 합성' },
  { id: 'p5', tag: 'PART 5', name: '환경 · 검증기' },
  { id: 'p6', tag: 'PART 6', name: '정리' },
  { id: 'end', tag: '', name: '마무리' },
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
/* 세로 막대 묶음: R = [라벨, 값, 색, 값 글자, 강조]. base 아래는 자른다. by는 막대 바닥 y */
const vbars = (R, base, k, x0, gap, bw, by) => { by = by || 380; return R.map((r, i) => { const x = x0 + i * gap, y = by - (r[1] - base) * k;
  return '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + bw + '" height="' + (by - y).toFixed(1) + '" rx="6" style="fill:' + r[2] + '"/>'
    + T(x + bw / 2, y - 14, r[3], { z: 21, b: 800, c: r[4] || 'ink' }) + T(x + bw / 2, by + 34, r[0], { z: 18, b: 700, c: r[4] || 'ink' }); }).join('') + L(x0 - 20, by + 1, x0 + (R.length - 1) * gap + bw + 20, by + 1); };
const sbox = (x, y, w, h, tag, html, on) => '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:14px;background:var(--soft);border:2px solid ' + (on ? 'var(--g)' : 'var(--soft2)') + '">'
  + inner(22, 14, w - 44, 19, tag, on ? 'b8 g' : 'b8 m') + html + '</div>';
const beat = (x, y, w, h, lab, html, d) => cardS({ x, y, w, h, d }, inner(30, 16, w - 60, 18, lab, 'b8 g') + inner(30, 48, w - 60, 19, html, 'b5'));
const tail5 = (y, h, lim, so, sy) => cardS({ x: 120, y, w: 1680, h, d: .5 }, inner(30, 16, 1620, 18, '⑤ 남은 한계', 'b8 m') + inner(30, 46, 1620, 19, lim, 'b5')
  + inner(30, sy || h - 48, 1620, 19, '<b class="g">그래서</b> ' + so, 'b5'));
/* 변화 장: 위쪽 띠에 ①②, 아래에 왼쪽 원천 샘플 · 가운데 바뀐 것 하나 · 오른쪽 이 데이터의 샘플. 단계 0: ①② 띠와 원천 샘플, 1: 바뀐 것, 2: 새 샘플 */
const chg = (o) => {
  if (o.metric) return chgP(o);
  const mid = sv(712, 170, 236, 120, AR(8, 60, 228, 60, NEW, 4));
  slides.push({ part: o.part, sub: o.sub, title: o.title, short: o.short, steps: o.steps || 2, cues: o.cues || [], foot: o.foot, ax: o.ax,
    body: beat(120, 352, 830, o.bh || 140, '① 막힌 점', o.why, .1) + beat(970, 352, 830, o.bh || 140, '② 핵심 통찰', o.key, .15)
      + cardS({ x: 120, y: 352 + (o.bh || 140) + 16, w: 1680, h: 588 - (o.bh || 140) - 16, d: .2, cls: 'gl', head: o.head },
      Hs(0, sbox(26, 80, 686, 572 - (o.bh || 140) - 16 - 104, o.left[0], o.left[1]))
      + Hs(1, mid + inner(718, 96, 224, 20, o.op, 'b8 g') + (o.op2 ? inner(718, 296, 224, 18, o.op2, 'b5 m') : ''))
      + Hs(2, sbox(948, 80, 706, 572 - (o.bh || 140) - 16 - 104, o.right[0], o.right[1], true))) });
};
/* ---------- 파이프라인 지도 (그리는 부품은 tools/deck-common.js의 mapSlide) ----------
 * 과제 한 건이 학습 데이터가 되는 경로. 칸 아래 회색 글자는 축 띠의 축 이름이다. 점선 칸은 일부 데이터에만 있다. */
/* 칸: [x, y, w, h, 이름, 바꾼 PART, 점선, 칸 아래 축 이름] */
const PMAP = {
  screen: [0, 236, 128, 44, '화면 수집', [2], 0], task: [0, 380, 128, 44, '과제 원천', [2, 4, 5], 0, '과제'],
  act: [170, 308, 128, 44, '행동 표기', [2, 3], 0, '행동'], traj: [320, 308, 128, 44, '궤적 생산', [3, 4], 0, '생산자'], reason: [470, 308, 128, 44, '추론 주석', [3], 0, '추론'], verify: [620, 308, 128, 44, '성공 검증', [4, 5], 0, '검증'],
  sft: [794, 178, 128, 44, 'SFT 학습', null, 0], dpo: [944, 178, 128, 44, '교정 DPO', [3], 1],
  env: [794, 438, 128, 44, '실행 환경', [3, 5], 0, '환경'], rl: [944, 438, 128, 44, 'RL 학습', null, 0] };
/* r = 0: [PART 번호, 이름, 바꾼 칸], r = PART 번호: [데이터, 가리키는 칸, 바꾼 것] */
const PNOTES = {
  0: [[2, 'PART 2 grounding', '화면 합성 플랫폼 확대, 행동 표기 통일'], [3, 'PART 3 사람 시연', '사람 궤적에 추론 주석, 교정 DPO'], [4, 'PART 4 사람 없는 합성', '튜토리얼 · 탐색 · 데스크톱으로 과제 생성'], [5, 'PART 5 환경 · 검증기', '과제와 검증기를 함께 생성']],
  2: [['OS-Atlas', ['screen', 'act'], '5개 플랫폼 합성 toolkit, 행동 17 → 10종'], ['Jedi', ['screen', 'task'], 'UI를 아이콘 · 컴포넌트 · 레이아웃으로 분해']],
  3: [['Aguvis', ['act', 'reason'], '스크린샷 + pyautogui + inner monologue'], ['UI-TARS', ['reason', 'dpo'], 'thought + 행동 한 모델, 교정 쌍 DPO'],
    ['OpenCUA', ['traj', 'reason'], '3개 OS 사람 시연, reflective long CoT'], ['UI-TARS-2', ['traj', 'reason', 'env'], 'think-aloud · on-policy 주석, 플라이휠']],
  4: [['AgentTrek', ['task', 'traj'], '웹 튜토리얼을 VLM agent가 재생'], ['OS-Genesis', ['task', 'traj', 'verify'], '탐색 뒤 거꾸로 만든 과제, TRM 가중'], ['ProCUA-SFT', ['task', 'traj'], '문서를 깐 데스크톱, 전제조건 확인']],
  5: [['EvoCUA', ['task', 'verify', 'env'], '과제와 실행 validator를 함께 생성'], ['CUA-Gym', ['verify', 'env'], '상태 생성자와 보상 판정자를 분리']] };
/* 고정 선: 공통 경로에서 SFT · RL로 갈린다. 고리: 모델 rollout을 다시 궤적으로 쓰는 플라이휠(UI-TARS · UI-TARS-2) */
const PWIRES = (() => { const ar = (x1, y1, x2, y2) => AR(x1, y1, x2, y2, 'var(--mute)', 2), ln = (x1, y1, x2, y2) => L(x1, y1, x2, y2, 'stroke:var(--mute);stroke-width:2');
  return B(-20, 110, 1270, 480, 'var(--line)', 'var(--soft)', 20) + T(0, 140, '과제 한 건이 학습 데이터가 되기까지', { a: 'start', z: 17, b: 700, c: 'mute' })
    + ln(128, 258, 146, 258) + ln(128, 402, 146, 402) + ln(146, 258, 146, 402) + ar(146, 330, 169, 330)
    + [[298, 319], [448, 469], [598, 619]].map(([a, b]) => ar(a, 330, b, 330)).join('')
    + ln(748, 330, 770, 330) + ln(770, 200, 770, 460) + ar(770, 200, 793, 200) + ar(770, 460, 793, 460) + ar(922, 200, 943, 200) + ar(922, 460, 943, 460)
    + ln(1008, 482, 1008, 560) + ln(1008, 560, 420, 560) + ar(420, 560, 420, 353) + T(436, 552, '모델 rollout을 다시 궤적으로(플라이휠)', { a: 'start', z: 16, b: 700, c: 'mute' }); })();
const PMAPCFG = { M: PMAP, notes: PNOTES, wires: PWIRES, nx: 1300, ny: 350, z: 18, sub: '파이프라인 지도',
  foot: ['초록 테두리 = 이 deck의 데이터가 바꾼 칸, 번호 = 바꾼 PART. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음. 데이터마다 거치지 않는 칸이 있는 개념도.',
    '초록 테두리 = 이 PART의 데이터가 바꾼 칸, 번호 = 오른쪽 데이터, 흐린 글자 = 다른 PART에서 바꾼 칸. 칸 아래 회색 글자는 축 띠의 축 이름. 점선 칸은 일부 데이터에만 있음.'] };
const ln = (x, y, w, z, html, cls) => inner(x, y, w, z, html, cls || 'b5');
const code = (x, y, w, lines, z) => { z = z || 19; return '<div class="abs" style="left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (lines.length * z * 1.6 + 24) + 'px;border-radius:10px;background:var(--soft)"></div>'
  + lines.map((t, i) => inner(x + 20, y + 12 + i * z * 1.6, w - 40, z, t, 'b7 nw')).join(''); };
const sp = '&nbsp;&nbsp;&nbsp;&nbsp;';
/* 축 띠: 6칸 중 on에 든 칸만 초록 */
const AX = ['행동', '과제', '생산자', '검증', '추론', '환경'];
const AXN = ['관찰 · 행동 공간 통일', '과제 출처', '궤적 생산자', '검증 방식', '추론 주석', '환경 규모 · 리셋'];
const axStrip = (x, y, on, cw) => { cw = cw || 68; return AX.map((a, i) => { const hi = on.indexOf(i) >= 0;
  return B(x + i * (cw + 4), y, cw, 44, hi ? NEW : 'var(--soft2)', hi ? NEW : 'var(--soft)', 6) + T(x + i * (cw + 4) + cw / 2, y + 29, a, { z: a.length > 2 ? 16 : 18, b: hi ? 800 : 600, c: hi ? 'bg' : 'mute' }); }).join(''); };
const axBand = (on) => svg(1360, 214, 440, 92, G(.5, T(0, 20, '깊게 판 축', { a: 'start', z: 18, b: 700, c: 'mute' }) + axStrip(0, 34, on)));
const flowC = (x, y, w, items, gap) => items.map((it, i) => { const yy = y + i * gap, hb = gap - 24, on = it[2] && it[2] !== 'skip';
  return B(x, yy, w, hb, on ? NEW : 'var(--soft2)', on ? 'var(--gs)' : 'var(--soft)', 8, it[2] === 'skip')
    + T(x + 18, yy + (it[1] ? 26 : hb / 2 + 7), it[0], { a: 'start', z: 19, b: 800, c: it[2] === 'skip' ? 'mute' : on ? 'g' : 'ink' })
    + (it[1] ? T(x + 18, yy + 50, it[1], { a: 'start', z: 18, b: 500, c: 'mute' }) : '')
    + (i < items.length - 1 ? AR(x + w / 2, yy + hb, x + w / 2, yy + gap, 'var(--mute)', 2.5) : ''); }).join('');
const flowCard = (items, w) => cardS({ x: 120, y: 352, w: w || 660, h: 400, d: .2, head: '구축 파이프라인' }, sv(30, 80, (w || 660) - 60, 320, flowC(0, 0, (w || 660) - 60, items, 80)));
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
  let s = B(0, 0, 300, 196, 'var(--soft2)', 'var(--bg)', 10) + '<rect x="1" y="1" width="298" height="32" rx="9" style="fill:var(--soft2)"/>' + T(16, 23, '설정', { a: 'start', z: 16, b: 800 })
    + T(20, 72, '다크 모드', { a: 'start', z: 16, b: 600 }) + B(230, 54, 48, 24, o.dark ? NEW : 'var(--soft2)', o.dark ? NEW : 'var(--soft)', 12)
    + '<circle cx="' + (o.dark ? 266 : 242) + '" cy="66" r="8" style="fill:var(--ink)"/>'
    + T(20, 113, '글자 크기', { a: 'start', z: 16, b: 600 }) + L(130, 107, 280, 107, 'stroke:var(--soft2);stroke-width:4') + '<circle cx="' + kx + '" cy="107" r="9" style="fill:var(--ink)"/>'
    + btn(20, '취소', 'cancel') + btn(110, '적용', 'apply') + btn(200, '저장', 'save');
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
slides.push({ part: 'cover', plain: true, title: 'GUI Agent', short: '표지', cues: [],
  body: el({ cls: 'cover-green', rel: true, k: 'wipe' }) + coverBlocks()
    + el({ cls: 'cover-meta', d: .5 }, '2026-12')
    + el({ tag: 'h1', cls: 'cover-title', d: .45, style: 'top:360px;font-size:104px;line-height:1.15' }, 'GUI Agent')
    + el({ x: 128, y: 700, d: .8, cls: 'b7', style: 'font-size:30px;color:var(--k)' }, 'OS-Atlas에서 환경 · 검증기 합성까지 · 핵심 데이터 11개') });

/* ---------- PART 1 개요 ---------- */
{
  const K = [['2024 하반기 · 출발점', '대규모 grounding과 사람 없는 궤적 합성', '화면 요소 위치를 대량으로 모으고, <b class="g">튜토리얼 재생 · 역방향 합성</b>으로 궤적을 만듭니다', [['OS-Atlas', '13M 요소'], ['AgentTrek', '튜토리얼 재생'], ['OS-Genesis', '탐색 후 역합성']]],
    ['2025 · 기준', '사람 시연에 추론을 붙이고 다시 배치', '사람 시연에 <b class="g">반성 CoT</b>를 붙이고, 생성 궤적을 품질에 따라 CT · SFT · RL로 나눕니다', [['Aguvis · UI-TARS', '추론 주석'], ['OpenCUA', 'reflective CoT'], ['UI-TARS-2', '데이터 플라이휠']]],
    ['2026 · 환경 · 검증기', '과제 · 환경 · 검증기를 함께 합성', '과제마다 <b class="bl">실행 검증기</b>를 붙여 RL하거나, 전제조건을 확인한 합성 궤적으로 SFT합니다', [['EvoCUA', '과제 + validator'], ['CUA-Gym', '생성 · 판정 분리'], ['ProCUA-SFT', '완전 합성 SFT']]]];
  slides.push({ part: 'p1', sub: '결론', title: 'GUI 데이터의 경쟁은 이제\n**판정기와 사람 시연의 신뢰도에** 모였습니다', short: '결론',
    cues: [cue('범위', '구조화된 함수 호출은 06 deck, 검색 궤적은 07 deck, 도메인 혼합은 17 deck에서 다룹니다')],
    body: K.map((k, i) => cardS({ x: 120 + i * 570, y: 352, w: 540, h: 424, d: .2 + i * .12, cls: i ? 'gl' : '', head: k[0] },
      inner(30, 86, 480, 25, k[1], 'b8') + inner(30, 160, 480, 20, k[2], 'b5')
      + sep(250) + k[3].map((m, j) => inner(30, 268 + j * 46, 270, 19, m[0], 'b7') + inner(310, 268 + j * 46, 200, 19, m[1], 'b7 m')).join(''))).join('')
      + cardS({ x: 120, y: 796, w: 1680, h: 144, d: .6, cls: 'gl', head: '경쟁의 초점' },
        inner(40, 80, 1600, 22, '성공을 무엇으로 판정하는가(VLM 판정 대 상태 검사기), 그리고 사람 시연이 정말 좋은 감독인가입니다', 'b5')) });
}
/* 동기 ① grounding과 다단계 행동 */
{
  const cmp = [['', 'grounding', '다단계 행동'], ['입력', '스크린샷 + 지시 한 줄', '스크린샷 + 목표 + 앞 step 이력'], ['출력', '좌표 하나', '행동 열과 끝낼 시점'], ['데이터 한 건', '요소 · 위치 쌍', '궤적 (여러 step)'], ['다루는 갈래', 'OS-Atlas · Jedi', '나머지 세 갈래']];
  slides.push({ part: 'p1', sub: '왜 어려운가 ① 두 능력', short: '동기: 두 능력',
    title: 'GUI agent는 요소를 정확히 찍는 grounding과\n**여러 step을 잇는 계획을** 함께 배워야 합니다',
    cues: [cue('이어지는 장', 'Aguvis와 OpenCUA는 grounding 단계를 먼저 학습하고 궤적 단계를 이어 학습합니다')],
    foot: foot('설정 창 · 좌표는 설명용 장난감 예시이고, 이 deck의 샘플은 모두 이 창을 씁니다. 좌표는 창 왼쪽 위 기준 픽셀.'),
    body: cardS({ x: 120, y: 352, w: 540, h: 588, d: .2, head: 'grounding 한 건' }, scrAt(120, 84, { hit: 'save' })
        + inner(40, 300, 460, 19, '<b>지시</b>: "저장 버튼을 누르세요"', 'b5') + code(40, 344, 460, ['click(240, 162)'], 19) + inner(40, 430, 460, 19, '정답이 한 step이라 자동으로 대량 생성할 수 있습니다', 'b5 m'))
      + cardS({ x: 680, y: 352, w: 540, h: 588, d: .3, head: '다단계 과제 한 건' }, scrAt(120, 84, { dark: true, hit: 'save' })
        + inner(40, 300, 460, 19, '<b>목표</b>: "다크 모드를 켜고 저장하세요"', 'b5') + code(40, 344, 460, ['1  click(254, 66)   토글', '2  click(240, 162)  저장', '3  terminate'], 19) + inner(40, 500, 460, 19, '순서와 끝낼 시점까지 맞아야 성공입니다', 'b5 m'))
      + table(1240, 352, [130, 200, 190], cmp, 110, 19, (i, j) => i === 4 && j > 0, .4) });
}
/* 동기 ② 시연 비용과 어긋난 과제 */
{
  const c3 = (x, d, head, what, body, res, on) => cardS({ x, y: 352, w: 540, h: 588, d, head, cls: on ? 'gl' : '' },
    inner(30, 84, 480, 19, what, 'b5') + body + inner(30, 470, 480, 20, res, 'b8 am'));
  slides.push({ part: 'p1', sub: '왜 어려운가 ② 궤적 비용', short: '동기: 궤적 비용',
    title: '사람 시연은 비싸고, 사람 없이 과제를 먼저 쓰면\n**환경에 없는 것을 시킵니다**',
    cues: [cue('이어지는 장', 'AgentTrek · OS-Genesis · ProCUA-SFT가 과제 출처를, UI-TARS · OpenCUA · UI-TARS-2가 사람 시연의 질을 바꿉니다')],
    foot: foot(pp('trek') + ' Table 1 · ' + pp('cua') + ' 부록 A · ' + pp('tars') + ' §4.5 · ' + pp('pro') + ' §1. 파일 이름은 설명용 예시.'),
    body: c3(120, .2, '사람 시연', '사람이 직접 수행하며 화면과 행동을 기록합니다', stat(30, 170, 480, '80 ~ 2,482', '2024년 말 학습용 궤적 데이터의 규모 (AgentTrek Table 1)')
        + inner(30, 330, 480, 19, 'OpenCUA는 데이터 규모가 사람 주석 노력에 묶인다고 적습니다', 'b5 m'), '비싸서 늘리기 어려움')
      + c3(690, .32, '오류 없는 시연', '사람 시연은 처음부터 맞게 수행한 이상적 궤적입니다', code(30, 170, 480, ['1  click(254, 66)', '2  click(240, 162)'], 19)
        + inner(30, 330, 480, 19, 'UI-TARS는 이런 데이터로는 오류에서 회복하는 법을 배우지 못한다고 적습니다', 'b5 m'), '실수 뒤 복구를 배우지 못함')
      + c3(1260, .44, '사람 없이 과제를 먼저 씀', 'LLM이 과제를 쓰고 모델이 실행합니다', code(30, 170, 480, ['과제: "report.docx 제목을 바꾸세요"', '데스크톱: report.docx 없음'], 19)
        + inner(30, 330, 480, 19, 'ProCUA-SFT는 이런 과제가 없는 파일 · 앱을 가리켜 rollout을 낭비한다고 적습니다', 'b5 m'), '실행할 수 없는 과제') });
}
/* 동기 ③ 판정 */
{
  const v = (x, d, head, on, pro, miss, src) => cardS({ x, y: 352, w: x < 1000 ? 540 : 560, h: 588, d, head, cls: on ? 'gl' : '' },
    inner(30, 84, 500, 19, '<b>보는 것</b>: ' + pro, 'b5') + inner(30, 190, 500, 19, '<b class="am">놓치는 것</b>: ' + miss, 'b5') + inner(30, 410, 500, 18, src, 'b5 m'));
  slides.push({ part: 'p1', sub: '왜 어려운가 ③ 판정', short: '동기: 판정',
    title: 'VLM 판정은 화면만 보고 속고, 상태 검사기는\n**최종 상태만 봐서 과정을 놓칩니다**',
    cues: [cue('이어지는 장', 'UI-TARS-2는 VLM 판정을, EvoCUA와 CUA-Gym은 실행 검사기를 택합니다')],
    foot: foot(pp('tars2') + ' §3.3 · ' + pp('gym') + ' §1 · §6. 왼쪽 상황은 설명용 예시.'),
    body: cardS({ x: 120, y: 352, w: 540, h: 588, d: .2, head: '목표: 다크 모드를 켜고 저장' }, scrAt(120, 84, { dark: true, hit: 'apply' })
        + inner(40, 300, 460, 19, 'agent가 토글을 켜고 <b>적용</b>만 누른 뒤 끝냈습니다', 'b5') + code(40, 352, 460, ['config.json  {"dark": false}'], 19)
        + inner(40, 440, 460, 19, '화면은 어둡지만 설정 파일은 저장되지 않았습니다', 'b8 am'))
      + v(680, .32, 'VLM 판정', 0, '마지막 스크린샷과 과제 설명. 정답이나 검증 함수가 없는 과제에도 씁니다', '화면이 성공처럼 보이면 성공으로 판정합니다(false positive)', 'UI-TARS-2의 VLM 판정기는 사람 주석 300개 궤적에서 F1 83.8이고, false positive 비율이 "relatively high"입니다')
      + v(1240, .44, '상태 검사기', 1, '실행 뒤 환경 상태. 위 예에서는 config.json의 dark 값을 읽어 실패로 판정합니다', '최종 상태가 같으면 그 상태를 만든 순서를 구별하지 못하고, 과제마다 검사 코드를 써야 합니다', 'CUA-Gym은 과제 · 상태 · 보상 함수 한 벌을 손으로 만드는 데 몇 시간이 걸린다고 적습니다') });
}
/* 계보도: 라벨은 앞 데이터의 남은 한계. "출처:"는 문제가 외부에서 왔다는 뜻. 점선 화살표는 원문이 앞 데이터를 직접 지목하지 않은 연결 */
{
  const W = 260, H = 56, C = [30, 370, 710, 1050, 1390], RY = [62, 168, 274, 380, 486], CY = 578;
  const ST = { gr: ['var(--mute)', 'var(--soft)'], hu: [NEW, 'var(--gs)'], sy: [INK, 'var(--soft)'], en: [BLUE, 'var(--bs)'], c: ['var(--soft2)', 'none'] };
  const nd = (c, r, name, sub, k) => { const x = C[c], y = RY[r];
    const box = k === 'both' ? B(x, y, W, H, BLUE, 'var(--gs)', 10) + B(x + 5, y + 5, W - 10, H - 10, NEW, 'none', 7) : B(x, y, W, H, ST[k][0], ST[k][1], 10);
    return box + T(x + W / 2, y + 25, name, { z: 20, b: 800 }) + T(x + W / 2, y + 47, sub, { z: 16, b: 500, c: 'mute' }); };
  let s = [[0, 0, 'OS-Atlas', '2024-10 · 13M 요소', 'gr'], [1, 0, 'Aguvis', '2024-12 · 스크린샷 + monologue', 'hu'], [3, 0, 'AgentTrek', '2024-12 · 튜토리얼 재생', 'sy'], [4, 0, 'OS-Genesis', '2024-12 · 탐색 후 역합성', 'sy'],
    [0, 1, 'Jedi', '2025-05 · UI 분해 합성', 'gr'], [1, 1, 'UI-TARS', '2025-01 · native agent', 'hu'],
    [1, 2, 'UI-TARS-2', '2025-09 · 데이터 플라이휠', 'both'], [2, 2, 'OpenCUA', '2025-08 · 반성 CoT 시연', 'hu'],
    [1, 3, 'EvoCUA', '2026-01 · 과제 + validator', 'en'],
    [2, 4, 'CUA-Gym', '2026-05 · 생성 · 판정 분리', 'en'], [3, 4, 'ProCUA-SFT', '2026-06 · 완전 합성 SFT', 'sy']].map((a) => nd.apply(null, a)).join('');
  s += [['ScaleCUA (THUDM)', '검증 과제 24K+'], ['Qwen-CUA', '검증 과제 약 4만'], ['WildAWM', '환경 품질 게이트'], ['NorthCUA', 'Experience Flywheel'], ['CUA-Master', '튜토리얼 영상 seed']]
    .map((c, i) => B(30 + i * 326, CY, 300, 50, ST.c[0], ST.c[1], 10, 1) + T(180 + i * 326, CY + 22, c[0], { z: 18, b: 800, c: 'mute' }) + T(180 + i * 326, CY + 43, c[1], { z: 16, b: 500, c: 'mute' })).join('');
  const lab = (x, y, lines, a) => lines.map((t, i) => T(x, y + i * 19, t, { a, z: 16, b: 600 })).join('');
  const src = (x, y, lines) => lines.map((t, i) => T(x, y + i * 19, t, { a: 'start', z: 16, b: 600, c: 'mute' })).join('');
  const E = (x1, y1, x2, y2, c, dash) => AR(x1, y1, x2, y2, c, 2.5, dash);
  const e = src(C[0], 14, ['출처: 외부 · 오픈 VLM의 grounding 격차,', '데스크톱 grounding 데이터 부재'])
    + src(C[3], 14, ['출처: 외부 ·', '사람 주석 궤적의 비용']) + src(C[4], 14, ['출처: 외부 · 미리 정한', '과제의 다양성 · 품질'])
    /* 1 OS-Atlas → Jedi */
    + E(C[0] + 60, RY[0] + H, C[0] + 60, RY[1] - 2, 'var(--mute)') + lab(C[0] + 72, RY[0] + H + 17, ['웹 구조 기반 짧은 지칭 ·', 'ScreenSpot 포화(약 90%)'], 'start')
    /* 2 OS-Atlas ⇢ Aguvis */
    + E(C[0] + W, RY[0] + 28, C[1] - 2, RY[0] + 28, NEW, 1) + src(C[1] + 4, 14, ['← grounding만 학습 ·', '계획은 GPT-4o planner'])
    /* 3 Aguvis ⇢ UI-TARS */
    + E(C[1] + 210, RY[0] + H, C[1] + 210, RY[1] - 2, NEW, 1) + lab(C[1] + 198, RY[0] + H + 17, ['역주석 thought ·', '오류 없는 궤적뿐'], 'end')
    /* 4 UI-TARS → UI-TARS-2 */
    + E(C[1] + 210, RY[1] + H, C[1] + 210, RY[2] - 2, NEW) + lab(C[1] + 198, RY[1] + H + 17, ['사후 오류 교정은 offline ·', 'RL은 향후 과제'], 'end')
    /* 5 Aguvis → OpenCUA */
    + E(C[1] + W, RY[0] + 44, C[2] + 70, RY[2] - 2, NEW) + lab(C[2] + 70, RY[1] + 14, ['CoT에 반성 ·', '상태 변화 인식 없음'], 'start')
    /* 6 AgentTrek ⇢ OpenCUA */
    + E(C[3] + 60, RY[0] + H, C[2] + 210, RY[2] - 2, NEW, 1) + lab(C[3] + 40, RY[1] + 14, ['웹 전용(127개 사이트) ·', '데스크톱 궤적 없음'], 'start')
    /* 7 OpenCUA → ProCUA-SFT */
    + E(C[2] + W, RY[2] + 40, C[3] + 60, RY[4] - 2, INK) + lab(C[3] + 30, RY[3] + 14, ['사람 주석 규모 한계 ·', '단일 앱 위주 시연'], 'start')
    /* 8 OS-Genesis ⇢ ProCUA-SFT */
    + E(C[4] + 130, RY[0] + H, C[3] + 220, RY[4] - 2, INK, 1) + lab(C[4] + 60, RY[2] + 14, ['같은 문제의 다른 해법 ·', '원문 인용 없음'], 'start')
    /* 9 UI-TARS-2 ⇢ EvoCUA */
    + E(C[1] + 130, RY[2] + H, C[1] + 130, RY[3] - 2, BLUE, 1) + lab(C[1] + 118, RY[2] + H + 17, ['GUI-General 보상은', 'VLM ORM(F1 83.8)'], 'end')
    /* 10 OpenCUA ⇢ EvoCUA */
    + E(C[2] + 30, RY[2] + H, C[1] + W - 20, RY[3] - 2, BLUE, 1) + lab(C[2] + 44, RY[2] + H + 20, ['정적 사람 시연 모방'], 'start')
    /* 11 EvoCUA → CUA-Gym */
    + E(C[1] + W, RY[3] + 40, C[2] + 50, RY[4] - 2, BLUE) + lab(C[1] + W - 10, RY[4] + 22, ['앱 범위 좁음 ·', '환경 확장이 다음 과제'], 'end')
    /* 12 OpenCUA → CUA-Gym */
    + E(C[2] + 200, RY[2] + H, C[2] + 200, RY[4] - 2, BLUE) + lab(C[2] + 188, RY[3] + 20, ['모방 대상만 ·', '결과 보상 없음'], 'end');
  const LG = [['gr', 'grounding 코퍼스'], ['hu', '사람 시연 · 주석'], ['sy', '사람 없는 궤적 합성'], ['en', '환경 · 검증기 합성']];
  const lg = LG.map((g, i) => { const x = (i % 2) * 230, y = Math.floor(i / 2) * 36; return B(x, y, 28, 24, ST[g[0]][0], ST[g[0]][1], 6) + T(x + 38, y + 19, g[1], { a: 'start', z: 17, b: 600 }); }).join('')
    + L(0, 88, 40, 88, 'stroke:var(--mute);stroke-width:2.5;stroke-dasharray:8 6') + T(50, 94, '점선: 원문이 앞 데이터를 지목하지 않음', { a: 'start', z: 16, b: 600, c: 'mute' });
  slides.push({ part: 'p1', sub: '계보도', title: 'GUI 데이터는 네 갈래로 자랐고 2026년에는\n**환경 · 검증기 합성으로** 옮겨 갔습니다', short: '계보도',
    cues: [cue('읽는 법', '라벨은 앞 데이터의 남은 한계이고, "출처: 외부"는 문제가 앞 데이터가 아닌 곳에서 왔다는 뜻입니다. 이중 테두리 UI-TARS-2는 두 갈래에 걸칩니다')],
    foot: foot('라벨 근거: Jedi §1, Aguvis §1, UI-TARS §4.4 · §4.5, UI-TARS-2 §2.4, OpenCUA §1 · §5 · Table 2, ProCUA-SFT §1, EvoCUA §1, CUA-Gym §1 · §5. 점선 2 · 3 · 6 · 9 · 10번은 내용은 이어지지만 원문이 앞 데이터를 직접 지목하지 않음.'),
    body: svg(1330, 192, 470, 110, G(.1, lg)) + svg(120, 312, 1680, 630, G(.15, s) + G(.3, e)) });
}
/* 차별점 축 */
{
  const axCard = (x, w, i, def, ex, rival, d) => cardS({ x, y: 352, w, h: 588, d, head: AXN[i] },
    sv(30, 84, w - 60, 50, axStrip(0, 0, [i], 66)) + inner(30, 146, w - 60, 21, def, 'b7')
    + '<div class="abs" style="left:30px;right:30px;top:216px;height:226px;border-radius:12px;background:var(--soft)"></div>' + inner(52, 232, w - 104, 19, ex, 'b5')
    + inner(30, 464, w - 60, 19, rival, 'b5 m'));
  slides.push({ part: 'p1', sub: '차별점 축 ① 문제 쪽', short: '축: 문제 쪽',
    title: '문제 쪽 세 축은 관찰 · 행동 통일, 과제 출처,\n**환경 규모입니다**',
    cues: [cue('축 띠 읽는 법', '데이터 장 오른쪽 위의 여섯 칸 띠는 이 장과 다음 장의 여섯 축이고, 그 데이터가 깊게 판 축만 초록으로 칠합니다')],
    body: axCard(120, 540, 0, '무엇을 보고 어떤 이름으로 행동하는가', 'HTML · a11y tree 텍스트<br>→ <b>스크린샷 하나</b><br>tap · click · press<br>→ <b>click(x, y) 하나</b>', '경쟁 지점: 플랫폼을 넘어 데이터를 한데 모으기', .2)
      + axCard(690, 540, 1, '과제를 어디서 얻는가', '<b>사람 작성</b><br><b>튜토리얼</b>: 웹 문서의 단계<br><b>탐색 후 역합성</b>: 관찰한 전이<br><b>환경 명세</b>: 실제 문서를 깐 데스크톱', '경쟁 지점: 다양하면서 실행 가능하게', .32)
      + axCard(1260, 540, 5, '몇 개의 VM · 앱을 함께 돌리고 되돌리는가', 'VM 수천 대 (UI-TARS-2)<br>데스크톱 앱 16개 + mock 웹앱 94개 (CUA-Gym)', '경쟁 지점: RL 처리량과 앱 범위', .44) });
  slides.push({ part: 'p1', sub: '차별점 축 ② 학습 쪽', short: '축: 학습 쪽',
    title: '학습 쪽 세 축은 궤적 생산자, 검증 방식,\n**추론 주석입니다**',
    cues: [],
    body: axCard(120, 540, 2, '궤적을 누가 만드는가', '<b>사람</b>: 시연 · 주석<br><b>교사 모델</b>: GPT-4o · Kimi-K2.5의 rollout<br><b>현재 정책</b>: 학습 중인 모델의 rollout', '경쟁 지점: 비용과 분포 일치', .2)
      + axCard(690, 540, 3, '성공을 무엇으로 판정하는가', 'VLM 판정 (화면)<br>trajectory reward model (1~5점)<br>실행 상태 검사기 (코드)', '경쟁 지점: 보상 신뢰도', .32)
      + axCard(1260, 540, 4, '행동마다 생각을 붙이는가', 'inner monologue (Aguvis)<br>→ reflective long CoT (OpenCUA)<br>→ think-aloud (UI-TARS-2)', '경쟁 지점: 오류 복구를 얼마나 담는가', .44) });
}

mapSlide(PMAPCFG, 'p1', 0, 'GUI 데이터는 화면 · 과제 원천부터 검증 · 환경까지\n**파이프라인의 다른 칸**을 바꿨습니다', '파이프라인 지도');

/* ---------- PART 2 grounding 코퍼스 ---------- */
mapSlide(PMAPCFG, 'p2', 2, 'grounding 갈래는 **화면 수집과 행동 표기**를 넓혀\n출발점을 만들었습니다', 'grounding 지도');
/* 논문마다 첫 장(변화 장) 위쪽에 ① 막힌 점과 ② 핵심 통찰, 마지막 장에 ④ 근거(조건 포함)와 ⑤ 남은 한계를 둔다 */
chg({ part: 'p2', sub: 'OS-Atlas: 변화', short: 'OS-Atlas 변화', ax: [0, 5], bh: 170,
  title: 'OS-Atlas는 웹 · 모바일에 몰린 grounding을\n**데스크톱까지 넓히고** 행동 이름을 맞췄습니다',
  why: '오픈 VLM agent는 grounding과 OOD 상황에서 GPT-4o 같은 상용 모델에 뒤처집니다. 공개 grounding 코퍼스는 웹 · 모바일에 몰려 데스크톱 스크린샷이 사실상 없고, 데이터셋마다 같은 행동을 tap · click처럼 달리 적어 섞으면 성능이 떨어집니다',
  key: 'GUI는 플랫폼이 달라도 같은 설계 원리를 따르므로, 데스크톱까지 덮는 대규모 grounding 사전학습과 행동 이름 통일이 OOD 일반화를 정한다고 봤습니다',
  head: '데스크톱까지 덮는 grounding 데이터를 만들려면?',
  left: ['원천: 웹 · 모바일 grounding (SeeClick 등)', ln(22, 60, 640, 20, '<b>스크린샷</b>: 웹페이지 · 모바일 화면', 'b5') + ln(22, 108, 640, 20, '<b>행동 이름</b>: 데이터셋마다 tap · click · press', 'b5')
    + ln(22, 190, 640, 21, '데스크톱 화면이 사실상 없음', 'b8 am')],
  op: '5개 플랫폼 합성 toolkit + 행동 종류 17 → 10', metric: 'OSWorld, planner 고정', B: [9.21, '9.21 (SeeClick)'], A: [14.63, '14.63'], keep: 'planner GPT-4o 고정, grounding 모델만 교체(사람 72.36)',
  right: ['OS-Atlas 샘플 (데스크톱)', scrAt(22, 52, { hit: 'save' }) + ln(346, 64, 330, 19, '<b>지시</b>: "저장 버튼"', 'b5') + code(346, 112, 330, ['click(240, 162)'], 18)
    + ln(346, 186, 330, 19, '모바일의 tap도 같은 click으로 적음', 'b8 g')],
  foot: foot(pp('atlas') + ' 초록 · §1 · §3 · §5.3. 화면과 좌표는 설명용 예시. 막대는 구축 장 ④ 아래 줄의 OSWorld 비교이고 0에서 시작.') });
{
  const bars = vbars([['Qwen2-VL-7B', 42.89, 'var(--soft2)', '42.89'], ['OS-Atlas-Base-7B', 82.47, NEW, '82.47', 'g']], 0, 1.6, 120, 330, 200, 200);
  slides.push({ part: 'p2', sub: 'OS-Atlas: 구축', short: 'OS-Atlas 구축', ax: [0, 5],
    title: '데스크톱 grounding이 없어 합성하자\n같은 7B의 **ScreenSpot이 82.47로** 올랐습니다',
    cues: [],
    foot: foot(pp('atlas') + ' 초록 · §4.2 Table 2 · §4.3 Table 3 · §5.3. ScreenSpot은 planner 없는 standard 설정 평균. 사전학습 제거 · 행동 통일 제거 ablation은 그림(Fig. 4 · 5)에만 수치가 있음.'),
    body: flowCard([['플랫폼별 합성 toolkit', 'Windows · Linux · MacOS · Android · web'], ['스크린샷과 요소 위치 수집', '', 1], ['요소를 지시문과 짝지음', 'grounding 예제', 1], ['GUI 요소 1,300만 개 이상', '공개 최대 크로스 플랫폼 grounding 코퍼스']])
      + proof(800, '④ 통제 비교: 같은 Qwen2-VL-7B에 grounding 사전학습만 더함', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'OSWorld에서 GPT-4o planner를 고정하고 grounding만 바꾸면 SeeClick 9.21 → OS-Atlas-Base-7B 14.63입니다(사람 72.36)', 'b5 m'))
      + tail5(768, 172, '한계 절은 없습니다. 원문은 ScreenSpot이 데이터 규모 효과를 잘 잡지 못해 더 어려운 benchmark와 지표가 필요하다고 적습니다. 데스크톱용 agent 미세조정 데이터는 없고(웹 7k, 데스크톱 0), 계획은 GPT-4o planner에 맡겨 OSWorld 14.63으로 사람과 차이가 큽니다',
        'grounding 데이터는 ScreenSpot만 보지 말고 planner를 고정한 agent 과제로 효과를 확인합니다') });
}
chg({ part: 'p2', sub: 'Jedi: 변화', short: 'Jedi 변화', ax: [0, 1], bh: 170,
  title: 'Jedi는 짧은 지칭 grounding을\n**레이아웃 · 세밀 조작 지시로** 바꿨습니다',
  why: 'OS-Atlas 같은 웹 구조 기반 데이터는 거친 요소 인식만 주고, benchmark는 짧은 referring expression이라 ScreenSpot-v2가 약 90%에서 포화했습니다. 슬라이더 · 문자 단위 선택 같은 세밀 조작은 다루지 않고, 사람 주석 데이터(Aguvis, UI-TARS)는 비싸 늘리기 어렵습니다',
  key: 'grounding을 아이콘 · 컴포넌트 · 레이아웃으로 나눠 각각 합성하면 세밀한 조작과 레이아웃 이해를 담은 데이터를 늘릴 수 있고, 섞으면 새 인터페이스로 조합 일반화한다고 봤습니다',
  head: '짧은 지칭 너머의 grounding을 가르치려면?',
  left: ['OS-Atlas 샘플', scrAt(22, 52, { hit: 'save' }) + ln(346, 64, 320, 19, '<b>지시</b>: "저장 버튼"', 'b5') + code(346, 112, 320, ['click(240, 162)'], 18)
    + ln(346, 186, 320, 19, '요소 이름만 맞히면 됨', 'b8 am')],
  op: '아이콘 · 컴포넌트 · 레이아웃으로 분해해 합성', metric: 'OSWorld, planner 고정', B: [17.0, '17.0 (Aguvis-72B)'], A: [27.0, '27.0 (Jedi-7B)'], keep: 'planner GPT-4o 고정, grounding 모델만 교체(크기는 다름)',
  right: ['Jedi 샘플', scrAt(22, 52, { sld: .3, drag: .7 }) + ln(346, 52, 340, 18, '<b>레이아웃</b>: "적용 오른쪽 버튼" → click(240, 162)', 'b5')
    + ln(346, 120, 340, 18, '<b>세밀 조작</b>: "글자 크기를 70%로" → drag(175, 107 → 235, 107)', 'b5') + ln(346, 196, 340, 18, '위치 관계와 연속 값을 지시에 담음', 'b8 g')],
  foot: foot(pp('jedi') + ' 초록 · §1 · §2.2. 지시와 좌표는 설명용 예시. 막대는 구축 장 ④와 같은 값이고, Before 막대는 OS-Atlas가 아니라 Aguvis-72B. 막대는 0에서 시작.') });
{
  const hb = hbar(0, 0, 250, 560, 'GPT-4o 단독', 5 / 51, '5.0', 'var(--soft2)') + hbar(0, 44, 250, 560, '+ Aguvis-72B', 17 / 51, '17.0', 'var(--soft2)') + hbar(0, 88, 250, 560, '+ Jedi-7B', 27 / 51, '27.0', NEW, 1)
    + hbar(0, 146, 250, 560, 'o3 단독', 23 / 51, '23.0', 'var(--soft2)') + hbar(0, 190, 250, 560, '+ Jedi-7B', 1, '51.0', NEW, 1);
  slides.push({ part: 'p2', sub: 'Jedi: 구축', short: 'Jedi 구축', ax: [0, 1],
    title: '짧은 지칭만 배워 UI를 분해 합성하자\n**OSWorld가 5.0에서 27.0으로** 올랐습니다',
    cues: [],
    foot: foot(pp('jedi') + ' 초록 · §3.1 Table 5 · §3.2 Table 6 · §4.2 · §7. 27.0은 4회 평균. 막대는 51을 끝으로 한 비례.'),
    body: flowCard([['과제를 세 관점으로 분해', '아이콘 · 컴포넌트 · 레이아웃'], ['관점마다 합성', '코드 렌더링 · 역공학 · 디자인 원본', 1], ['섞어서 학습', 'Jedi 400만 예제', 1], ['OSWorld-G로 평가', '정밀 주석 564개']])
      + proof(800, '④ 통제 비교: planner 고정, grounding 모델만 교체 (OSWorld)', sv(40, 80, 920, 240, hb)
        + inner(40, 326, 920, 18, '같은 backbone: Qwen2.5-VL-7B의 OSWorld-G 31.4가 Jedi-7B에서 54.1. 데이터를 10~100%로 늘려도 포화 조짐이 없습니다', 'b5 m'))
      + tail5(768, 172, '수행할 수 없는 지시를 거절하는 모델링은 여전히 어렵습니다(OSWorld-G 거절 항목 Jedi-7B 7.4, Qwen2.5-VL-7B 0.0). 인터넷 이미지 · 영상에서 스크린샷을 뽑는 확장은 자원 제약으로 남겼고, agent 성능은 GPT-4o · o3 planner에 기댑니다',
        '범용 모델의 GUI 성능이 낮으면 planner를 두고 grounding 전문 데이터부터 보강합니다') });
}

/* ---------- PART 3 사람 시연 · 주석 ---------- */
mapSlide(PMAPCFG, 'p3', 3, '사람 시연 갈래는 **궤적에 추론 주석**을 붙이고\n교정 쌍까지 학습했습니다', '사람 시연 지도');
chg({ part: 'p3', sub: 'Aguvis: 변화', short: 'Aguvis 변화', ax: [0, 4], bh: 170,
  title: 'Aguvis는 HTML · a11y tree 관찰을\n**스크린샷과 inner monologue로** 바꿨습니다',
  why: '기존 agent는 HTML · a11y tree 텍스트에 기대 관찰이 4K 토큰을 넘고, 플랫폼마다 행동 공간이 달라 함께 학습하지 못합니다. grounding 모델은 계획을 상용 LLM에 맡기고(원문은 UGround · OmniParser를 지목, OS-Atlas도 GPT-4o planner), 추론 없이 저수준 행동만 냅니다',
  key: '관찰을 스크린샷 하나로, 행동을 pyautogui 하나로 통일하면 플랫폼별 데이터를 모아 학습할 수 있고, 행동 앞에 사후 설명이 아닌 예측형 inner monologue를 붙여야 계획이 학습된다고 봤습니다',
  head: '텍스트 관찰 없이 화면만 보고 계획하게 하려면?',
  left: ['원천: 텍스트 관찰 agent 궤적', code(22, 56, 640, ['&lt;input type="checkbox" id="dark"&gt;', '&lt;button id="save"&gt;저장&lt;/button&gt;', '… (4K 토큰 이상)', 'action: click(id="save")'], 18)
    + ln(22, 222, 640, 20, '추론 없이 행동만 있음', 'b8 am')],
  op: '스크린샷 + pyautogui + inner monologue', metric: 'AndroidControl Low step SR, 7B', B: [69.1, '69.1 (제거)'], A: [80.5, '80.5'], keep: 'Aguvis-7B 학습 데이터에서 monologue만 뺌',
  right: ['Aguvis 궤적 한 step', scrAt(22, 52, { hit: 'tog' }) + code(346, 52, 340, ['생각: 다크 모드부터', '켜야 한다', 'pyautogui.click(254, 66)'], 18)
    + ln(346, 196, 340, 18, '행동 앞에 다음 행동을 예측하는 생각', 'b8 g')],
  foot: foot(pp('aguvis') + ' §1 · §2.2 · §2.3. 생각과 좌표는 설명용 예시. 막대는 구축 장 ④와 같은 값이고, Before 막대는 텍스트 관찰 궤적이 아니라 monologue만 뺀 Aguvis 데이터. 막대는 0에서 시작.') });
{
  const tb = mtab([['지표 (Aguvis-7B)', '전체', 'monologue 제거'], ['AndroidControl Low step SR', '80.5', '69.1'], ['ScreenSpot', '84.4', '79.3']], [0, 520, 680], 920, (i, j) => i > 0 && j === 1);
  slides.push({ part: 'p3', sub: 'Aguvis: 구축', short: 'Aguvis 구축', ax: [0, 4],
    title: '추론 없는 궤적에 monologue를 붙이자\n빼면 **80.5가 69.1로** 떨어집니다',
    cues: [],
    foot: foot(pp('aguvis') + ' §2.3 · §4.2 Table 6 · §4.3 Table 7 · Table 8 · §4.5 · 부록 Table 10 · 11. 플랫폼 통합 ablation(웹+모바일 58.5 대 웹만 53.1)은 궤적 수도 35K 대 6K로 달라 통제가 아님.'),
    body: flowCard([['공개 grounding 데이터 통합', 'grounding split 1.036M'], ['공개 궤적 데이터 통합', '웹 · 모바일 planning split 35K'], ['GPT-4o가 step마다 monologue 생성', '정답 행동을 보고 작성 · 사람 평가 86.7% 일치', 1], ['grounding → planning 2단계 학습', '', 1]])
      + proof(800, '④ 통제 비교: Aguvis-7B 학습 데이터에서 monologue만 뺌', sv(40, 90, 920, 160, tb))
      + tail5(768, 172, 'ScreenSpot 오류 50개 중 40%는 모호한 지시, 60%는 grounding 오류이고, 모델은 모호할 때 거절하지 못합니다. 궤적이 웹 · 모바일뿐이라 Aguvis-72B 단독 OSWorld는 10.26%이고, monologue는 GPT-4o가 정답 행동을 보고 만든 것입니다',
        'GUI 궤적에는 행동 앞에 추론을 붙여 학습합니다') });
}
chg({ part: 'p3', sub: 'UI-TARS: 변화', short: 'UI-TARS 변화', ax: [0, 2, 4], bh: 170,
  title: 'UI-TARS는 GPT-4o를 감싼 framework를\n**thought와 행동을 내는 한 모델로** 바꿨습니다',
  why: '당시 agent는 상용 모델을 프롬프트 workflow로 감싸 과제가 바뀌면 깨지고 경험으로 배우지 못합니다(외부). 정답 행동을 보고 thought를 역주석하면 인과 없는 false positive가 생기고(원문은 ActRe를 지목), 오프라인 데이터는 오류 없는 궤적뿐이라 오류 복구를 못 가르칩니다',
  key: 'native agent의 능력은 데이터로 정해지므로 지각 · 통일 행동 · System-2 thought 데이터를 갖추고, 수백 대 VM에서 모델 자신의 오류와 그 교정 쌍을 반복해서 모아야 한다고 봤습니다',
  head: 'framework 없이 한 모델이 보고 생각하고 행동하게 하려면?',
  left: ['원천: framework agent', ln(22, 60, 640, 20, '<b>계획</b>: GPT-4o + 전문가 프롬프트', 'b5') + ln(22, 108, 640, 20, '<b>행동</b>: 별도 grounding 모델', 'b5') + ln(22, 156, 640, 20, '<b>학습 데이터</b>: 오류 없는 시연', 'b5')
    + ln(22, 222, 640, 20, '과제나 화면이 바뀌면 깨짐', 'b8 am')],
  op: '한 모델이 thought + 행동, 자기 오류의 교정 쌍', metric: 'OSWorld, 같은 72B', B: [18.8, '18.8 (SFT만)'], A: [22.7, '22.7 (+ 반성 DPO)'], keep: '같은 SFT 모델에 반성 DPO 단계만 더함',
  right: ['UI-TARS 반성 샘플', scrAt(22, 52, { dark: true, hit: 'save' }) + code(346, 52, 340, ['오류 step: click(150, 162)', '교정 thought: 적용만 됐다.', '저장을 눌러야 한다', '교정 step: click(240, 162)'], 18)
    + ln(346, 210, 340, 18, '자기 실수와 교정이 한 쌍', 'b8 g')],
  foot: foot(pp('tars') + ' 초록 · §1 · §2.2 · §4.4 · §4.5. thought와 좌표는 설명용 예시. 막대는 구축 장 ④의 72B이고(7B는 17.7 → 18.7), Before 막대는 framework agent가 아니라 같은 모델의 SFT만. 막대는 0에서 시작.') });
{
  const C4 = [['지각', '스크린샷의 요소 설명 · 캡션 · 상태 전이'], ['통일 행동 trace', '플랫폼 공통 행동 공간의 대규모 궤적'], ['System-2 thought', '과제 분해 · 반성 · milestone 인식'], ['온라인 반성 궤적', '수백 대 VM에서 수집 · 필터 · 교정']];
  slides.push({ part: 'p3', sub: 'UI-TARS: 데이터', short: 'UI-TARS 데이터', ax: [0, 2, 4],
    title: 'UI-TARS는 네 종류 데이터를 모으고\n**마지막 하나를 VM 루프로 계속** 늘렸습니다',
    cues: [cue('규모', '세 단계 학습 전체가 약 50B 토큰이고, 데이터 종류별 양은 따로 공개하지 않았습니다')],
    foot: foot(pp('tars') + ' §4.1 ~ §4.5 · §4.6.'),
    body: C4.map((c, i) => cardS({ x: 120 + i * 425, y: 352, w: 400, h: 300, d: .2 + i * .1, cls: i === 3 ? 'gl' : '', head: c[0] }, inner(30, 100, 340, 20, c[1], 'b5'))).join('')
      + cardS({ x: 120, y: 672, w: 1680, h: 268, d: .6, cls: 'gl', head: '온라인 반성 루프' }, sv(60, 96, 1560, 120,
        [['VM에서 궤적 수집', 0], ['규칙 · VLM · 사람으로 필터', 1], ['사람이 오류 step을 찾아 교정', 1], ['오류 · 교정 쌍으로 학습 (DPO)', 1], ['다음 반복에 다시 수집', 0]]
          .map((b, i) => B(i * 316, 20, 280, 64, b[1] ? NEW : 'var(--soft2)', b[1] ? 'var(--gs)' : 'var(--soft)', 8) + T(i * 316 + 140, 58, b[0], { z: 19, b: 800, c: b[1] ? 'g' : 'ink' }) + (i < 4 ? AR(i * 316 + 282, 52, i * 316 + 314, 52, 'var(--mute)', 2.5) : '')).join(''))) });
}
{
  const bars = vbars([['72B SFT', 18.8, 'var(--soft2)', '18.8'], ['72B DPO', 22.7, NEW, '22.7', 'g'], ['7B SFT', 17.7, 'var(--soft2)', '17.7'], ['7B DPO', 18.7, NEW, '18.7', 'g']], 10, 10, 60, 220, 150, 200);
  slides.push({ part: 'p3', sub: 'UI-TARS: 구축', short: 'UI-TARS 구축', ax: [0, 2, 4],
    title: '오류 복구를 못 배워 교정 쌍을 DPO하자\n**72B가 18.8에서 22.7로** 올랐습니다',
    cues: [],
    foot: foot(pp('tars') + ' §1 · §5.4 Table 9 · §5.5 · §6. OSWorld 15 step 기준. 세로축은 10에서 자름.'),
    body: cardS({ x: 120, y: 352, w: 660, h: 400, d: .2, head: 'headline (통제 비교 아님)' }, stat(40, 90, 580, '24.6', 'UI-TARS-72B-DPO OSWorld (50 step)', true) + stat(40, 220, 580, '46.6', 'UI-TARS-72B-SFT AndroidWorld') + inner(40, 340, 580, 18, '비교: Claude Computer-Use OSWorld 14.9(15 step)', 'b5 m'))
      + proof(800, '④ 통제 비교: 같은 SFT 모델에 반성 DPO 단계만 더함 (OSWorld)', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, '지각 · 행동 trace · thought 데이터 각각의 ablation은 없습니다', 'b5 m'))
      + tail5(768, 172, '단일 샘플에서는 System-2 thought가 System-1보다 약간 낮고 BoN 16 · 64에서야 앞서, 저자는 reinforced fine-tuning을 다음 방향으로 듭니다. 반성 데이터는 사람이 오류 step을 찾아 고쳐야 하며, 결론은 능동 · 평생 학습을 앞으로의 과제로 둡니다',
        '오류 복구가 약하면 모델 자신의 실패 궤적에서 교정 쌍을 만들어 선호 학습합니다') });
}
chg({ part: 'p3', sub: 'OpenCUA: 변화', short: 'OpenCUA 변화', ax: [2, 4], bh: 170,
  title: 'OpenCUA는 Aguvis식 CoT를\n**반성을 담은 reflective long CoT로** 바꿨습니다',
  why: '공개 GUI 데이터는 grounding(Jedi 등) · 모바일 · 웹(AgentTrek 등) 한 영역에 머물고, 사람 시연을 대규모로 모을 공개 인프라가 없습니다. 자기 데이터로도 state-action 쌍만 학습하면 27K 궤적에서 OSWorld 4.4%에 그칩니다',
  key: 'state-action 쌍만으로는 규모를 늘려도 이득이 작고, step마다 상태 변화 인식 · 반성 · 계획을 담은 reflective long CoT를 붙여야 규모 효과가 난다고 봤습니다. Aguvis식 CoT에는 이 반성이 없습니다',
  head: '사람 데스크톱 시연에서 규모 효과를 얻으려면?',
  left: ['Aguvis 궤적 한 step', code(22, 56, 640, ['생각: 다크 모드부터 켜야 한다', 'click(254, 66)'], 19) + ln(22, 186, 640, 20, '앞 행동의 결과를 돌아보지 않음', 'b8 am')],
  op: '3개 OS 사람 시연 + L3 → L2 → L1 CoT', metric: 'OSWorld, 같은 7B', B: [11.5, '11.5 (Aguvis식 CoT)'], A: [15.3, '15.3'], keep: '같은 Qwen2-VL-7B · 같은 궤적(Win · Mac 14K + Ubuntu 3K)',
  right: ['AgentNet 한 step', ln(22, 56, 660, 18, '<b>L3 관찰</b>: 화면은 어둡지만 저장 버튼 테두리가 그대로', 'b5') + ln(22, 104, 660, 18, '<b>L2 생각</b>: 앞 클릭은 적용만 했다. 저장해야 한다', 'b5')
    + ln(22, 152, 660, 18, '<b>L1 행동</b>: click(240, 162)', 'b5') + ln(22, 210, 660, 19, '상태 변화 인식과 반성이 행동 앞에', 'b8 g')],
  foot: foot(pp('cua') + ' 초록 · §1 · §3 · §3.1. L3 관찰 · L2 반성과 계획 · L1 행동은 원문 §3.1의 위계. 내용은 설명용 예시. 막대는 구축 장 ④와 같은 값(L2만은 13.1)이고 0에서 시작.') });
{
  const bars = vbars([['Aguvis식 CoT', 11.5, 'var(--soft2)', '11.5'], ['L2만', 13.1, 'var(--soft2)', '13.1'], ['reflective long CoT', 15.3, NEW, '15.3', 'g']], 8, 18, 80, 280, 180, 200);
  slides.push({ part: 'p3', sub: 'OpenCUA: 구축', short: 'OpenCUA 구축', ax: [2, 4],
    title: '행동만 배우면 4.4%라 반성 CoT를 붙이자\n같은 조건에서 **11.5가 15.3으로** 올랐습니다',
    cues: [],
    foot: foot(pp('cua') + ' 초록 · §2.3 · §3.3 · §5 Table 6 · 부록 A. 22,625 = Windows 12K · macOS 5K · Ubuntu 5K(§2.3, ProCUA 원문은 22.5K로 표기). 세로축은 8에서 자름. Pass@n 비교는 OpenCUA-Qwen2-7B.'),
    body: flowCard([['사람 시연 수집 도구', 'Windows · macOS · Ubuntu'], ['AgentNet 22,625 과제', '200개 이상 앱 · 웹사이트', 1], ['시연을 state-action 쌍으로', ''], ['reflective long CoT 합성', 'L3 관찰 → L2 반성 · 계획 → L1 행동', 1]])
      + proof(800, '④ 통제 비교: 같은 7B · 같은 궤적, CoT만 다름 (OSWorld)', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'Qwen2-VL-7B, Win · Mac 14K + Ubuntu 3K. headline: OpenCUA-72B OSWorld-Verified 45.0%(Pass@1, 당시 공개 모델 최고). 이 72B recipe에는 실제 환경 rollout 궤적도 섞었습니다', 'b5 m'))
      + tail5(768, 172, '데이터 규모가 사람 주석 노력에 묶이고, 주석자는 단축키 · 스크립트 같은 가장 효율적인 방법을 쓰지 않을 수 있으며, 동의를 받는 과정에서 선택 편향이 생깁니다. Pass@1과 Pass@16 차이(15 step 16.9 → 34.6)가 커서 초기 조건에 민감합니다',
        '사람 시연을 쓸 때는 행동마다 반성 · 계획을 담은 CoT를 붙여 학습합니다') });
}
chg({ part: 'p3', sub: 'UI-TARS-2: 변화', short: 'UI-TARS-2 변화', ax: [2, 4, 5], bh: 170,
  title: 'UI-TARS-2는 사후 오류 교정 주석을\n**think-aloud와 on-policy 주석으로** 바꿨습니다',
  why: 'UI-TARS의 사후 오류 교정 주석은 실패한 뒤에야 약점을 드러내는 offline 방식이라 비효율적이고, 공개 데이터는 빨리 고갈되며(특히 중국어 앱), 추론이 빠진 행동 데이터는 겉모습만 흉내 내게 합니다. UI-TARS가 향후 과제로 둔 multi-turn RL은 보상이 희소해 불안정하고, GUI 조작만으로는 파일 · 터미널 작업을 못 합니다',
  key: '데이터는 모델과 함께 자라야 한다고 봤습니다. 최신 모델의 궤적을 검증 결과에 따라 SFT와 CT로 다시 배치하고, on-policy 주석과 검증 가능한 RL 과제로 보충하면 데이터가 고갈되지 않습니다',
  head: '사람 감독을 모델의 현재 분포에 맞추려면?',
  left: ['UI-TARS 반성 데이터', ln(22, 60, 640, 20, '<b>순서</b>: agent가 끝까지 실행한 뒤', 'b5') + ln(22, 108, 640, 20, '사람이 오류 step을 찾아 교정', 'b5')
    + ln(22, 190, 640, 20, 'offline: 실패 뒤에야 약점이 드러남', 'b8 am')],
  op: '작업 중 생각을 말로 · 모델 후보를 그 자리에서 수정',
  right: ['UI-TARS-2 주석 두 가지', ln(22, 56, 660, 19, '<b>think-aloud (CT용)</b>: 사람이 작업하며 생각을 음성으로 말함', 'b5')
    + ln(22, 120, 660, 19, '<b>interactive (SFT용)</b>: 모델이 낸 후보 행동을 사람이 수락하거나 고침', 'b5') + ln(22, 204, 660, 19, '모든 감독이 on-policy', 'b8 g')],
  foot: foot(pp('tars2') + ' 초록 · §1 · §2.4.1 · §2.4.2. 녹화한 행동에 추론을 사후로 붙이는 시도는 효과가 없었다고 원문이 적음(수치 없는 pilot).') });
{
  const box = (x, y, w, t, sub, c, f, tc) => B(x, y, w, 70, c, f, 10) + T(x + w / 2, y + (sub ? 30 : 42), t, { z: 20, b: 800, c: tc || 'ink' }) + (sub ? T(x + w / 2, y + 56, sub, { z: 16, b: 500, c: 'mute' }) : '');
  const fw = box(0, 0, 300, 'CT (continual pre-training)', '', 'var(--soft2)', 'var(--soft)') + AR(300, 35, 360, 35, 'var(--mute)', 2.5)
    + box(362, 0, 220, 'SFT', '', NEW, 'var(--gs)', 'g') + AR(582, 35, 642, 35, 'var(--mute)', 2.5) + box(644, 0, 260, 'multi-turn RL', '', BLUE, 'var(--bs)', 'blue')
    + AR(774, 70, 774, 196, 'var(--mute)', 2.5) + box(644, 198, 330, '최신 모델이 새 궤적 생성', '', 'var(--soft2)', 'var(--soft)')
    + box(330, 198, 260, 'V(s) = 1 → SFT로', '검증 통과', NEW, 'var(--gs)', 'g') + box(0, 198, 280, 'V(s) = 0 → CT로', '미통과도 버리지 않음', 'var(--soft2)', 'var(--soft)')
    + AR(644, 233, 592, 233, NEW, 2.5)
    + L(700, 268, 700, 300, 'stroke:var(--mute);stroke-width:2.5') + L(700, 300, 140, 300, 'stroke:var(--mute);stroke-width:2.5') + AR(140, 300, 140, 270, 'var(--mute)', 2.5)
    + AR(460, 198, 472, 72, NEW, 2) + AR(140, 198, 150, 72, 'var(--mute)', 2);
  slides.push({ part: 'p3', sub: 'UI-TARS-2: 플라이휠', short: 'UI-TARS-2 플라이휠', ax: [2, 4, 5],
    title: 'GUI-SDK 환경에서 만든 궤적을\n**검증 결과로 SFT와 CT에 나눠** 다시 씁니다',
    cues: [cue('규모', 'VM이 수천 대라고만 밝히고 궤적 수와 과제 수는 공개하지 않았습니다')],
    foot: foot(pp('tars2') + ' §2.2 · §2.3. 출발점은 Seed1.6 사전학습 checkpoint. V(s)는 검증 함수 값.'),
    body: cardS({ x: 120, y: 352, w: 1060, h: 588, d: .2, cls: 'gl', head: '데이터 플라이휠 (반복마다)' }, sv(40, 100, 980, 320, fw)
        + inner(40, 440, 980, 19, '최신 RL 모델이 만든 궤적이 다음 반복의 CT · SFT 데이터가 되어, 사람 주석만으로는 모자란 양을 모델이 채웁니다', 'b5'))
      + cardS({ x: 1200, y: 352, w: 600, h: 588, d: .4, head: 'hybrid GUI-SDK 환경' },
        inner(36, 90, 528, 19, '브라우저로 받은 파일을 셸 명령으로 바로 처리하도록 GUI와 터미널이 <b>파일 시스템을 공유</b>합니다', 'b5')
        + inner(36, 230, 528, 19, 'VM 수천 대를 하나의 sandbox로 묶어 RL rollout을 돌립니다', 'b5')
        + inner(36, 350, 528, 19, '앞 장 ①의 "GUI 조작만으로는 파일 · 터미널 작업을 못 함"에 대한 답이고, 플라이휠의 궤적이 이 환경에서 나옵니다', 'b5 m')) });
}
{
  const tb = mtab([['benchmark', '마지막 SFT', 'RL 후'], ['Online-Mind2Web', '83.7', '88.2'], ['OSWorld (학습 초점 밖)', '43.0', '47.5'], ['AndroidWorld', '64.6', '73.3']], [0, 360, 520], 600, (i, j) => i > 0 && j === 2);
  slides.push({ part: 'p3', sub: 'UI-TARS-2: 구축', short: 'UI-TARS-2 구축', ax: [2, 4, 5],
    title: '정적 데이터가 고갈돼 플라이휠과 RL로 가자\n**OSWorld도 43.0에서 47.5로** 올랐습니다',
    cues: [],
    foot: foot(pp('tars2') + ' §2.5 · §3.2 · Table 1 · §3.3. GUI-SDK 비교: BrowseComp-zh SDK 켬 50.5 · GUI만 32.1, BrowseComp-en 29.6 · 7.0.'),
    body: cardS({ x: 120, y: 352, w: 820, h: 400, d: .2, cls: 'gl', head: '④ 통제 비교: 마지막 반복의 SFT 대비 RL 후' }, sv(40, 84, 740, 200, tb)
        + inner(40, 300, 740, 18, '데이터 플라이휠 자체(재배치 유무)의 ablation은 없습니다', 'b5 m'))
      + cardS({ x: 960, y: 352, w: 840, h: 400, d: .35, head: 'VLM 보상으로도 RL이 됐다 (조건부)' },
        inner(36, 84, 768, 19, '정답도 검증 함수도 없는 GUI-General 과제는 UI-TARS-2 자신을 생성형 ORM으로 써서 보상을 줬습니다. ORM은 사람 주석 300개 궤적에서 F1 83.8이고 false positive 비율이 높지만, 수동 점검에서 뚜렷한 reward hacking은 보이지 않았습니다', 'b5')
        + inner(36, 270, 768, 19, '<b>단서</b>: 같은 과제에서 결정적 검증기와 맞바꾼 통제 비교가 없고, reward hacking 판단은 수동 점검입니다', 'b5 m'))
      + tail5(768, 172, '한계 절은 없습니다. GUI-General 보상은 false positive가 높은 VLM ORM이고, RL 과제는 대부분 브라우저 과제(GUI-General 690개 사이트)이며, 궤적 수와 과제 수를 공개하지 않았습니다',
        '생성 궤적은 버리지 말고 검증 결과에 따라 학습 단계를 나눠 다시 넣습니다') });
}

/* ---------- PART 4 사람 없는 궤적 합성 ---------- */
mapSlide(PMAPCFG, 'p4', 4, '사람 없는 합성 갈래는 **과제 원천과 궤적 생산**을\n사람 없이 바꿨습니다', '합성 지도');
chg({ part: 'p4', sub: 'AgentTrek: 변화', short: 'AgentTrek 변화', ax: [1, 2, 3], bh: 170,
  title: 'AgentTrek은 사람 주석 궤적을\n**웹 튜토리얼 재생 궤적으로** 바꿨습니다',
  why: '목표 · 관찰 · 추론 · grounded 행동을 담은 궤적은 온라인에 거의 없고, 기존 방식은 비싼 사람 주석에 기대 규모를 키우지 못합니다(외부). 2024년 말 학습용 궤적 데이터는 80~2,482개이고 중간 추론을 담은 것이 없습니다',
  key: '인터넷 튜토리얼은 단계별 지시를 이미 담고 있으므로, 과제 명세로 바꿔 VLM agent가 실제 웹에서 따라 하게 하면 목표만 줄 때보다 성공 궤적을 훨씬 많이 얻는다고 봤습니다',
  head: '사람 주석 없이 궤적을 대량으로 얻으려면?',
  left: ['원천: 사람 주석 웹 궤적', ln(22, 60, 640, 20, '<b>규모</b>: RUSS 80 · WebLINX 969 · GUIAct 2,482개', 'b5') + ln(22, 108, 640, 20, '<b>수집</b>: 사람이 과제를 쓰고 직접 수행', 'b5')
    + ln(22, 190, 640, 20, '중간 추론이 없고 늘리기 비쌈', 'b8 am')],
  op: '튜토리얼 → 단계 명세 → VLM agent가 재생', metric: '재생 성공률, 같은 400과제', B: [15.78, '15.78% (상위 목표만)'], A: [52, '52%'], keep: '같은 400과제 · 같은 재생 agent, 안내 방식만 다름',
  right: ['AgentTrek 궤적', ln(22, 56, 660, 18, '<b>튜토리얼</b>: "설정에서 다크 모드를 켜고 저장하세요"', 'b5') + ln(22, 100, 660, 18, '<b>명세</b>: 1 설정 열기 · 2 토글 켜기 · 3 저장', 'b5')
    + ln(22, 144, 660, 18, '<b>재생</b>: VLM agent가 실제 웹에서 실행', 'b5') + ln(22, 204, 660, 19, 'VLM 평가기가 통과시킨 궤적만 채택', 'b8 g')],
  foot: foot(pp('trek') + ' 초록 · §1 · Table 1. 튜토리얼 내용은 설명용 예시. 막대는 구축 장 ④의 구축 단계 비교이고, Before 막대는 사람 주석 궤적이 아니라 상위 목표만 준 재생. 막대는 0에서 시작.') });
{
  const hb = hbar(0, 10, 230, 600, '상위 목표만', .1578, '15.78% (63개)', 'var(--soft2)') + hbar(0, 76, 230, 600, '튜토리얼 단계', .52, '52% (208개)', NEW, 1);
  slides.push({ part: 'p4', sub: 'AgentTrek: 구축', short: 'AgentTrek 구축', ax: [1, 2, 3],
    title: '사람 주석이 비싸 튜토리얼을 재생하자\n**성공률이 15.78%에서 52%로** 올랐습니다',
    cues: [],
    foot: foot(pp('trek') + ' 초록 · §2.2 Table 2 · §4 · Fig. 7 · Table 4. 400과제 = 208 / 0.52. 규모는 §4의 10,398개 성공 궤적(같은 원문 다른 곳은 "nearly 5,000 verified trajectories"로 적음).'),
    body: flowCard([['튜토리얼형 텍스트 수집 · 필터', '분류 모델'], ['단계별 과제 명세로 변환', '', 1], ['VLM agent가 실제 웹에서 재생', '127개 사이트', 1], ['VLM 평가기로 검증', 'GPT-4o · 사람 판정 대비 정확도 84.0%']])
      + proof(800, '④ 구축 단계 통제 비교: 같은 400과제, 안내 방식만 다름', sv(40, 84, 920, 130, hb)
        + inner(40, 224, 920, 18, '학습 비교: AgentTrek 전체로 학습하면 MM-Mind2Web cross-domain step SR 45.0%로, 사람 주석 Mind2Web 학습 split의 47.7%에 다가갑니다(두 데이터의 양은 맞추지 않음)', 'b5 m')
        + inner(40, 296, 920, 18, 'headline: Qwen2.5-32B-Instruct + AgentTrek WebArena 22.40%. 고품질 궤적 하나에 0.55달러', 'b5 m'))
      + tail5(768, 172, '저자는 웹사이트 변화에 대한 적응과 지금 11개 과제 범주를 넘는 확장을 향후 과제로 둡니다. 데이터는 웹 전용(127개 사이트)이라 데스크톱 궤적이 없고, GPT-4o 평가기의 정확도는 84.0%입니다',
        '목표만 주고 궤적을 합성하기보다 단계 안내가 있는 원천을 먼저 찾습니다') });
}
chg({ part: 'p4', sub: 'OS-Genesis: 변화', short: 'OS-Genesis 변화', ax: [1, 3], bh: 170,
  title: 'OS-Genesis는 미리 정한 과제를\n**탐색 뒤 거꾸로 만든 과제로** 바꿨습니다',
  why: '궤적 수집은 비싼 사람 주석이나, 미리 정한 과제를 모델이 실행하는 합성에 기댑니다(외부). 미리 정한 상위 과제는 다양성과 규모를 묶고 중간 단계 오류 · 목표 불일치로 불완전한 궤적을 남깁니다. 같은 실험의 Task-Driven 기준선은 1K 궤적으로 AndroidWorld 6.25%입니다',
  key: '과제를 먼저 정하면 환경과 어긋나므로, 먼저 환경과 상호작용해 관찰한 상태 전이에서 과제를 거꾸로 만들어야 실행 가능하고 다양한 과제가 된다고 봤습니다',
  head: '환경과 어긋나지 않는 과제를 얻으려면?',
  left: ['앞 방식: 미리 정한 과제 실행', ln(22, 60, 640, 20, '<b>과제</b>: "고대비 테마를 켜세요" (먼저 작성)', 'b5') + ln(22, 108, 640, 20, '<b>실행</b>: GPT-4o가 화면에서 수행', 'b5')
    + ln(22, 190, 640, 20, '앱에 그런 옵션이 없으면 중간에 실패', 'b8 am')],
  op: '탐색 → 전이마다 low-level 지시 → 상위 과제 연결', metric: 'AndroidWorld, 같은 7B', B: [6.25, '6.25% (Task-Driven)'], A: [17.41, '17.41%'], keep: '같은 Qwen2-VL-7B · 같은 궤적 수(1K) · GPT-4o 실행',
  right: ['OS-Genesis 과제', scrAt(22, 52, { dark: true, hit: 'tog' }) + ln(346, 52, 340, 18, '<b>관찰한 전이</b>: click(254, 66) → 화면이 어두워짐', 'b5')
    + ln(346, 118, 340, 18, '<b>low-level</b>: "다크 모드 토글을 누르세요"', 'b5') + ln(346, 166, 340, 18, '<b>high-level</b>: "화면을 다크 모드로 바꾸세요"', 'b5')
    + ln(346, 220, 340, 18, '실제로 일어난 전이에서 만듦', 'b8 g')],
  foot: foot(pp('gen') + ' 초록 · §1 · §3.2: low-level 과제마다 그것을 포함할 법한 high-level 과제 하나를 연결. 과제 내용은 설명용 예시. 막대는 구축 장 ④와 같은 값(Self-Instruct 1.5K는 9.82)이고 0에서 시작.') });
{
  const bars = vbars([['Task-Driven (1K)', 6.25, 'var(--soft2)', '6.25'], ['Self-Instruct (1.5K)', 9.82, 'var(--soft2)', '9.82'], ['OS-Genesis (1K)', 17.41, NEW, '17.41', 'g']], 0, 7.5, 60, 300, 200, 170);
  slides.push({ part: 'p4', sub: 'OS-Genesis: 구축', short: 'OS-Genesis 구축', ax: [1, 3],
    title: '미리 정한 과제가 어긋나 탐색 뒤 거꾸로 만들자\n**6.25%가 17.41%로** 올랐습니다',
    cues: [],
    foot: foot(pp('gen') + ' §3.2 · §3.3 · §4.2 Table 1 · §5.3 · §5.4 Fig. 7 · Fig. 8 · Limitations. 평균 6.4 step. TRM 기준은 Completion · Coherence.'),
    body: flowCard([['사람 없이 탐색', 'CLICK · TYPE · SCROLL로 (전, 행동, 후) 수집'], ['전이마다 low-level 지시', 'GPT-4o', 1], ['low-level마다 상위 과제 하나 연결', '', 1], ['상위 과제를 다시 실행 · TRM 가중', '1~5점, 불완전한 궤적도 씀']])
      + proof(800, '④ 통제 비교: 같은 7B · 같은 궤적 수, 과제 출처만 다름', sv(40, 70, 920, 230, bars)
        + inner(40, 290, 920, 18, 'Qwen2-VL-7B · GPT-4o 실행 · AndroidWorld. 조건부 통념 후보: 사람이 쓴 AndroidControl 과제 500개를 같은 방식으로 실행한 데이터보다도 높습니다(수치는 Fig. 7 그림에만). 사람이 모은 궤적 1K 대비는 80% 이상 유지에 그칩니다', 'b5 m'))
      + tail5(768, 172, '탐색 · 실행 · 보상 모델이 모두 GPT-4o에 기댑니다(오픈 VLM은 온라인 탐색을 못 함). 성공 궤적 수가 실행 모델 능력에 묶이고, 데이터를 늘리면 성능이 포화하며, 사람 궤적 대비 성능은 80% 수준에 머뭅니다',
        '과제는 먼저 쓰지 말고 환경에서 실제로 일어난 전이에서 만듭니다') });
}
chg({ part: 'p4', sub: 'ProCUA-SFT: 변화', short: 'ProCUA 변화', ax: [1, 2], bh: 170,
  title: 'ProCUA-SFT는 AgentNet 사람 시연을\n**전제조건을 확인한 합성 과제로** 바꿨습니다',
  why: '가장 큰 공개 사람 시연 AgentNet으로 UI-TARS-1.5-7B를 이어 학습하면 OSWorld가 떨어집니다. 원인은 단일 앱 위주(중앙값 17 step), 앱 간 과제 부재, 주석 잡음입니다. LLM이 과제를 쓰면 없는 파일 · 앱을 가리켜 rollout을 낭비합니다(OS-Genesis와 같은 문제, 원문 인용 없음)',
  key: '품질은 과제가 지금 데스크톱에서 실제로 수행 가능한지와 깔린 실제 문서의 복잡도가 정하고, 한 VLM이 과제 생성 · 판정 · 실행을 모두 맡으면 계획자와 실행자의 능력 차이가 없어진다고 봤습니다',
  head: '사람 없이 데스크톱 SFT 궤적을 만들려면?',
  left: ['원천: AgentNet 사람 시연 (OpenCUA)', ln(22, 60, 640, 20, '<b>과제</b>: 단일 앱 위주, 중앙값 17 step', 'b5') + ln(22, 108, 640, 20, '<b>주석</b>: crowd-sourced 시연', 'b5')
    + ln(22, 190, 640, 20, '앱을 넘나드는 과제가 없음', 'b8 am')],
  op: '실제 문서를 깐 데스크톱 + 전제조건 확인 + 한 VLM', metric: 'OSWorld, 1 epoch 이어 학습', B: [10.0, '8~10 (AgentNet)'], A: [45.0, '45.0'], keep: 'UI-TARS-1.5-7B(시작 26.3)에 같은 설정으로 이어 학습',
  right: ['ProCUA 과제', ln(22, 56, 660, 18, '<b>데스크톱</b>: SpreadsheetBench 표 · Zenodo10K 발표 자료', 'b5') + ln(22, 100, 660, 18, '<b>목표</b>: "sales.xlsx의 합계를 report.pptx 표로 옮기세요"', 'b5')
    + ln(22, 144, 660, 18, '<b>전제조건</b>: 두 파일과 Calc · Impress가 있는가 → 통과', 'b5') + ln(22, 204, 660, 19, 'Kimi-K2.5 하나가 생성 · 판정 · 실행', 'b8 g')],
  foot: foot(pp('pro') + ' 초록 · §1 · §3 · §3.2 · §3.3 · §4 Fig. 2. 파일 이름은 설명용 예시. 막대는 통념 반례 장과 같은 값(AgentNet 막대는 최고값 10.0)이고 0에서 시작.') });
/* 통념 반례 단독 장 */
{
  const bars = vbars([['UI-TARS-1.5-7B', 26.3, 'var(--soft2)', '26.3'], ['+ AgentNet', 10.0, SUB, '8~10', 'amber'], ['+ ProCUA', 45.0, NEW, '45.0', 'g']], 0, 6, 60, 260, 180, 330);
  slides.push({ part: 'p4', sub: 'ProCUA-SFT: 통념 반례', short: 'ProCUA 반례',
    title: '통념: 사람 시연이 SFT의 상한입니다 →\nProCUA: 이어 학습에선 **사람 시연이 26.3%를 8~10%로** 깎습니다',
    cues: [],
    foot: foot(pp('pro') + ' 초록 · §1 · §4 Fig. 2(a)(b) · §3.2 · ' + pp('gen') + ' §5.4 · ' + pp('trek') + ' Fig. 7 · ' + pp('cua') + ' §3. AgentNet 막대는 최고값 10.0.'),
    body: cardS({ x: 120, y: 352, w: 860, h: 588, d: .2, cls: 'gl', head: '④ 통제 비교: 같은 설정으로 1 epoch 이어 학습 (OSWorld)' }, sv(40, 80, 780, 380, bars)
        + inner(40, 486, 780, 19, '<b class="g">그래서</b> 사람 시연 SFT 데이터는 이미 GUI 학습을 마친 모델에 붙이기 전에 짧은 이어 학습으로 전이부터 확인합니다', 'b5'))
      + cardS({ x: 1000, y: 352, w: 800, h: 588, d: .35, head: '통념의 출처와 단서' },
        inner(36, 80, 728, 19, '<b>통념</b>: OS-Genesis는 사람 데이터를 gold standard로 두고, AgentTrek은 사람 주석 Mind2Web을 따라잡을 기준으로 둡니다', 'b5')
        + inner(36, 180, 728, 19, '<b>단서 1</b>: 하이퍼파라미터(32k packing · batch 512 · lr 2e-5)는 같지만 1 epoch의 step 수가 AgentNet 750, ProCUA 약 4,800으로 다릅니다. 원문은 비슷한 step에서 ProCUA가 원 성능(26.3%)을 회복한다고만 적습니다', 'b5 m')
        + inner(36, 310, 728, 19, '<b>단서 2</b>: ProCUA는 OSWorld 설정을 시드로 쓰고, 저자도 OSWorld와 앱 분포가 맞는 것을 이점의 원인으로 듭니다', 'b5 m')
        + inner(36, 412, 728, 19, '<b>같은 방향</b>: OpenCUA도 CoT 없이 state-action만 학습하면 4.4%라고 보고합니다', 'b5 m')) });
}
{
  const bars = vbars([['행동 집합별', 24.9, 'var(--soft2)', '24.9'], ['다양화 없음', 27.3, 'var(--soft2)', '27.3'], ['앱 조합 round-robin', 30.9, NEW, '30.9', 'g']], 20, 12, 80, 280, 180, 200);
  slides.push({ part: 'p4', sub: 'ProCUA-SFT: 구축', short: 'ProCUA 구축', ax: [1, 2],
    title: '사람 시연이 성능을 깎아 데스크톱에서 합성하자\n앱 조합 다양화가 **27.3을 30.9로** 올렸습니다',
    cues: [],
    foot: foot(pp('pro') + ' 초록 · §3.2 · §3.3 · §4 Fig. 2(c) · §5.2 · §6. 세로축은 20에서 자름. Nemotron 3 Nano Omni 학습에 ProCUA 일부가 들어갔다는 것은 저자 서술.'),
    body: flowCard([['시드 세 곳', 'SpreadsheetBench 912 · Zenodo10K 약 1만 · OSWorld 설정'], ['목표 생성 · 전제조건 판정', 'Kimi-K2.5', 1], ['같은 모델이 실행', 'terminate로 스스로 성공 표시'], ['93K 궤적 → step 단위 3.1M 샘플', '앱 조합 2,484개', 1]])
      + proof(800, '④ 통제 비교: 같은 111,862궤적 풀 · 약 700 step, 뽑는 방식만 다름', sv(40, 60, 920, 260, bars)
        + inner(40, 326, 920, 18, 'AgentNet 대비 비교는 앞 장', 'b5 m'))
      + tail5(768, 172, '한계 절은 없습니다. 성공 여부는 외부 검증기 없이 실행 모델의 terminate 자가 표시뿐이고, 단일 앱 궤적(LO Impress 13.3% · LO Calc 10.5% · Chrome 9.7%)에 쏠려 있습니다. 저자는 더 강한 VLM, OS 플랫폼 추가, 외부 reward model을 다음 반복의 조건으로 둡니다',
        '합성 과제는 rollout 전에 전제조건을 확인하고, 앱 조합으로 균형을 맞춰 뽑습니다') });
}

/* ---------- PART 5 환경 · 검증기 합성 ---------- */
mapSlide(PMAPCFG, 'p5', 5, '환경 · 검증기 갈래는 **과제와 검증기를 함께** 만들어\nRL 환경을 넓혔습니다', '환경 지도');
chg({ part: 'p5', sub: 'EvoCUA: 변화', short: 'EvoCUA 변화', ax: [1, 3, 5], bh: 190,
  title: 'EvoCUA는 텍스트로만 만든 과제를\n**실행 validator와 짝지은 과제로** 바꿨습니다',
  why: 'UI-TARS-2의 GUI-General 보상은 false positive가 높은 VLM 판정이고, 텍스트로만 합성한 과제에는 수행할 수 없어도 그럴듯한 계획을 냅니다(원문은 보상 해킹 · 정확한 신호 부재로 적고 UI-TARS-2를 지목하지 않음). 고정 데이터 모방은 수익이 체감합니다(출처: UI-TARS-2 · OpenCUA를 기반으로 둔 뒤의 일반 문제)',
  key: '과제 지시와 실행 가능한 validator를 함께 만들어 실제 sandbox에서 돌려 확인하면(generation-as-validation) 보상의 모호함이 사라지고, 실패 궤적은 오류 지점의 교정 쌍으로 바꿔 쓸 수 있다고 봤습니다',
  head: '보상이 모호하지 않은 과제를 대량으로 만들려면?',
  left: ['앞 방식: 텍스트로만 합성한 과제', ln(22, 60, 640, 20, '<b>과제</b>: "고대비 테마를 켜세요"', 'b5') + ln(22, 108, 640, 20, '<b>판정</b>: 자연어 기준', 'b5')
    + ln(22, 190, 640, 20, '옵션이 없어도 그럴듯한 계획을 냄', 'b8 am')],
  op: 'sandbox에서 과제와 validator를 함께 생성 · 실행 확인',
  right: ['EvoCUA 과제', ln(22, 56, 660, 19, '<b>지시</b>: "다크 모드를 켜고 저장하세요"', 'b5') + code(22, 100, 660, ['def validate(vm):', sp + 'return read_config(vm)["dark"] is True'], 18)
    + ln(22, 210, 660, 19, 'validator가 sandbox에서 실제로 돌아야 채택', 'b8 g')],
  foot: foot(pp('evo') + ' 초록 · §1 · §3. validator 코드는 설명용 예시.') });
{
  const inc = [['통일 행동 공간', 4.84], ['cold start', 2.62], ['RFT', 3.13], ['offline DPO', 3.21], ['한 번 더 반복', 1.90]];
  const hb = inc.map((r, i) => hbar(0, i * 52, 230, 120, r[0], r[1], '+' + r[1].toFixed(2), r[0] === 'RFT' || r[0] === 'offline DPO' ? NEW : BLUE, r[0] === 'RFT' || r[0] === 'offline DPO')).join('');
  slides.push({ part: 'p5', sub: 'EvoCUA: 구축', short: 'EvoCUA 구축', ax: [1, 3, 5],
    title: '정적 모방이 막혀 검증된 경험을 합성하자\n단계를 쌓을 때마다 **OSWorld가 올랐습니다**',
    cues: [],
    foot: foot(pp('evo') + ' 초록 · §3.3 · §5.2 · §6.3.1 Table 3 · §6.4 Table 5 · §7 · §9. 단계 합계 15.70 = 4.84 + 2.62 + 3.13 + 3.21 + 1.90. UI-TARS-2 53.1은 EvoCUA의 표기(UI-TARS-2 원문 초록은 47.5).'),
    body: flowCard([['과제 + validator 합성 엔진', '수만 개 검증 가능 과제', 1], ['비동기 sandbox rollout', '수만 개 궤적'], ['성공 궤적 → RFT', '', 1], ['실패 → 오류 지점 교정 쌍 → DPO', 'step 단위 offline', 1]])
      + proof(800, '④ 통제 비교: 같은 32B, 단계별 누적 이득 (OSWorld %p)', sv(40, 78, 920, 260, hb)
        + inner(40, 336, 920, 18, 'Qwen3-VL-32B-Thinking 기준. OpenCUA-72B에 RFT만 반복: 20k +2.61 · 226k +6.79 · 1M +8.12. headline: EvoCUA-32B OSWorld-Verified 56.7%(OpenCUA-72B 45.0, UI-TARS-2 53.1)', 'b5 m'))
      + tail5(768, 172, 'online RL은 시간 제약으로 예비 실험만 했고, 저자는 남은 격차를 합성 궤적만으로 하는 offline 학습의 한계로 돌립니다. 결정적 sampling에서도 환경 잡음으로 성공률이 흔들려 다음 연구는 environment scaling을 우선해야 한다고 적고, 50 step을 넘는 궤적이 드뭅니다',
        '검증기를 붙인 합성 과제에서는 실패 궤적도 교정 쌍으로 바꿔 씁니다') });
}
chg({ part: 'p5', sub: 'CUA-Gym: 변화', short: 'CUA-Gym 변화', ax: [3, 5], bh: 190,
  title: 'CUA-Gym은 VLM 판정 과제를\n**생성자와 판정자를 나눈 튜플로** 바꿨습니다',
  why: 'RLVR 튜플(지시, 환경 상태, 보상 함수) 하나를 손으로 만들면 몇 시간이 걸립니다. 수작업 benchmark는 앱이 적고 VLM 판정 데이터는 보상 잡음이 있으며, OpenCUA 같은 지도 데이터는 결과 보상이 없어 RL에 못 씁니다(CUA-Gym의 지적, OpenCUA ⑤ 밖). EvoCUA 같은 검증 가능 데이터는 앱 범위가 좁습니다',
  key: '같은 명세에서 상태를 만드는 Generator와 명세만 보고 보상 함수를 쓰는 Discriminator를 나눠, 보상 함수가 실행으로 초기 · 정답 상태를 구별할 때까지 반복하면 보상 해킹 없이 튜플을 늘린다고 봤습니다',
  head: '보상이 믿을 만한 RL 튜플을 넓은 앱에서 만들려면?',
  left: ['앞 방식: VLM 판정 과제 (Gym-Anything 등)', ln(22, 60, 640, 20, '<b>지시</b>: "다크 모드를 켜고 저장하세요"', 'b5') + ln(22, 108, 640, 20, '<b>판정</b>: 마지막 스크린샷을 VLM이 봄', 'b5')
    + ln(22, 190, 640, 20, '화면만 바뀌어도 성공 판정', 'b8 am')],
  op: 'Generator가 상태, Discriminator가 보상 함수',
  right: ['CUA-Gym 튜플', ln(22, 52, 660, 18, '<b>초기 · 정답 상태</b> (Generator): dark=false · dark=true', 'b5') + code(22, 92, 660, ['def reward(state):  # Discriminator', sp + 'return state.config["dark"] is True'], 18)
    + ln(22, 206, 660, 19, '초기 0 · 정답 1을 실행으로 구별해야 채택', 'b8 g')],
  foot: foot(pp('gym') + ' 초록 · §1 · §2. Discriminator는 과제 명세만 보고 보상 함수를 씀. 상태와 코드는 설명용 예시.') });
{
  const tb = mtab([['모델', 'SFT warm-up', 'RL 후'], ['Qwen3.5-35B-A3B', '54.5', '62.1'], ['Qwen3.5-397B-A17B', '62.2', '72.6'], ['WebArena (A3B)', '40.8', '44.5']], [0, 300, 480], 560, (i, j) => i > 0 && j === 2);
  slides.push({ part: 'p5', sub: 'CUA-Gym: 구축', short: 'CUA-Gym 구축', ax: [3, 5],
    title: '검증 가능 데이터가 좁아 생성과 판정을 나누자\n같은 출발점에서 **튜플이 많을수록 높습니다**',
    cues: [],
    foot: foot(pp('gym') + ' 초록 · §3.1 · §4.1 Fig. 9 · §4.2 Fig. 10 · §6. OSWorld-Verified 기준. RL 세트 10,858 튜플, SFT warm-up은 Claude-Sonnet-4-6 rollout 궤적 3,578개.'),
    body: flowCard([['주제 명세', ''], ['Generator: 초기 · 정답 상태', '', 1], ['Discriminator: 명세만 보고 보상 함수', '실행으로 두 상태를 구별할 때까지 반복', 1], ['LLM 다수결 · agent rollout 필터', '32,112 튜플 · 환경 110개 (데스크톱 16 + mock 웹앱 94)']])
      + proof(800, '④ 통제 비교: 같은 SFT 초기점 · 하이퍼파라미터, GSPO 튜플 수만 다름', inner(40, 84, 920, 22, '1.4K &lt; 3K &lt; <b class="g">12K</b>, 12K가 가장 높고 포화 조짐이 없습니다', 'b5')
        + inner(40, 130, 920, 18, '수치는 Fig. 9 그림에만 있습니다(Qwen3.5-35B-A3B)', 'b5 m')
        + sv(40, 170, 560, 200, tb) + inner(640, 176, 300, 18, '환경 수 비교는 RL이 아니라 SFT distillation으로 쟀습니다. 3K 궤적 고정에서 환경 10 → 80개는 "modest", 80개에서 3K → 6K는 "substantially larger"', 'b5 m'))
      + tail5(768, 172, '보상이 최종 환경 상태만 검사해 과정을 보지 못하고, 보상 해킹은 줄었을 뿐 없어지지 않았습니다. mock 웹앱은 인증 · 외부 연동 · 지연 · 드문 서버 오류를 재현하지 않고, 큰 RL 실행은 seed 하나입니다. 서론의 "궤적 양만으로는 환경 다양성을 대신할 수 없다"는 측정으로 직접 확인되지 않습니다',
        'RL 데이터는 보상 함수를 상태를 만든 agent와 다른 agent가 쓰게 하고 실행으로 검사합니다') });
}

/* ---------- PART 6 정리 ---------- */
{
  const H = ['데이터', '연도', '갈래', '깊게 판 축', '원천', '규모'];
  const cols = [200, 80, 170, 220, 560, 410];
  const A = [H, ['OS-Atlas', '2024', 'grounding', '행동 · 환경', '5개 플랫폼 합성 toolkit', 'GUI 요소 1,300만 개 이상'],
    ['Jedi', '2025', 'grounding', '행동 · 과제', '코드 렌더링 · 역공학 · 디자인 원본', '400만 예제'],
    ['Aguvis', '2024', '사람 시연', '행동 · 추론', '공개 데이터 통합 + GPT-4o monologue', 'grounding 1.036M · 궤적 35K'],
    ['UI-TARS', '2025', '사람 시연', '행동 · 생산자 · 추론', '지각 · 행동 trace · VM 온라인 궤적', '약 50B 토큰'],
    ['OpenCUA', '2025', '사람 시연', '생산자 · 추론', '3개 OS 사람 시연 + 반성 CoT', '22,625 과제'],
    ['UI-TARS-2', '2025', '사람 시연 · 환경', '생산자 · 추론 · 환경', '플라이휠 · think-aloud · on-policy 주석', 'VM 수천 대 (데이터 수 비공개)']];
  slides.push({ part: 'p6', sub: '요약표 ① grounding · 사람 시연', short: '요약 ①', cues: [],
    title: 'grounding과 사람 시연 갈래는\n**행동 통일과 추론 주석을** 깊게 팠습니다',
    foot: foot('AgentNet 22,625 과제는 OpenCUA §2.3 기준. UI-TARS 50B 토큰은 세 단계 학습 전체.'),
    body: table(120, 352, cols, A, 76, 19, (i, j) => j === 3 && i > 0, .2) });
  const Bt = [H, ['AgentTrek', '2024', '사람 없는 합성', '과제 · 생산자 · 검증', '웹 튜토리얼 재생', '성공 궤적 10,398개'],
    ['OS-Genesis', '2024', '사람 없는 합성', '과제 · 검증', '탐색 후 역합성 + TRM 가중', '비교 실험 1K 궤적 (전체 미보고)'],
    ['ProCUA-SFT', '2026', '사람 없는 합성', '과제 · 생산자', '실제 문서 데스크톱 · Kimi-K2.5', '93K 궤적 · 3.1M step 샘플'],
    ['EvoCUA', '2026', '환경 · 검증기', '과제 · 검증 · 환경', '과제 + validator 합성 · sandbox rollout', '수만 개 과제'],
    ['CUA-Gym', '2026', '환경 · 검증기', '검증 · 환경', 'Generator · Discriminator 분리 생성', '32,112 튜플 · 환경 110개']];
  slides.push({ part: 'p6', sub: '요약표 ② 합성 · 환경', short: '요약 ②', cues: [],
    title: '사람 없는 합성과 환경 갈래는\n**과제 출처와 검증 방식을** 깊게 팠습니다',
    foot: foot('EvoCUA는 정확한 과제 수를 밝히지 않고 "tens of thousands of instances"로만 적음(§3.3).'),
    body: table(120, 352, cols, Bt, 84, 19, (i, j) => j === 3 && i > 0, .2) });
}
{
  const COL = ['사람 시연', '모델 궤적 SFT', '검증 가능 과제', 'online RL'];
  const M = [['OpenCUA-72B', [1, 1, 0, 0], '45.0 V'], ['UI-TARS-2', [1, 1, 1, 1], '47.5'], ['EvoCUA-32B', [0, 1, 1, 0], '56.7 V'], ['ScaleCUA (THUDM)', [0, 0, 1, 1], '68.7'],
    ['Qwen-CUA', [0, 1, 1, 1], '86.2 V'], ['CUA-Master', [0, 1, 1, 1], '80.2 V'], ['NorthCUA-Pro', [0, 1, 1, 1], '88.6 V']];
  const cx = (j) => 270 + j * 160;
  let g = COL.map((s, j) => T(cx(j) + 70, 24, s, { z: 17, b: 700, c: 'mute' })).join('') + T(cx(4) + 50, 24, 'OSWorld', { z: 17, b: 700, c: 'mute' });
  g += M.map((m, i) => { const y = 40 + i * 58;
    return T(0, y + 34, m[0], { a: 'start', z: 19, b: 800 }) + m[1].map((v, j) => B(cx(j), y + 8, 140, 42, v ? NEW : 'var(--soft2)', v ? 'var(--gs)' : 'var(--soft)', 8)
      + (v ? T(cx(j) + 70, y + 35, '사용', { z: 17, b: 700, c: 'g' }) : '')).join('') + T(cx(4) + 50, y + 35, m[2], { z: 19, b: 700 }); }).join('');
  slides.push({ part: 'p6', sub: '2026년 12월 채택 현황', short: '채택 현황',
    title: '2026년 하반기 공개 recipe는 모두\n**검증 가능 과제로 online RL을** 합니다',
    cues: [cue('recipe 비율 미공개', 'GLM-5V-Turbo는 요소 인식 → grounding → 단일 행동 → 궤적 예측의 계층형 GUI 데이터를, Kimi K2.5는 GUI 행동만으로 OSWorld-Verified 63.3을 보고하지만 데이터 구성 비율은 밝히지 않았습니다')],
    foot: foot('V = OSWorld-Verified. ScaleCUA(THUDM)는 원문이 "OSWorld"로만 표기, UI-TARS-2 47.5는 OSWorld. 백본과 step 예산이 달라 점수끼리 직접 비교하지 않음. 빈칸 = 원문에서 확인하지 못함. ScaleCUA arXiv:2607.11185 · Qwen-CUA arXiv:2608.02352 · CUA-Master arXiv:2611.03126 · NorthCUA arXiv:2611.02102 · GLM-5V-Turbo arXiv:2604.26752 · Kimi K2.5 arXiv:2602.02276.'),
    body: cardS({ x: 120, y: 352, w: 1180, h: 588, d: .2, head: '공개 보고서의 GUI 데이터 구성' }, sv(40, 84, 1100, 460, g))
      + cardS({ x: 1320, y: 352, w: 480, h: 588, d: .4, cls: 'gl', head: '읽는 법' },
        inner(32, 86, 416, 19, '2026년 하반기 네 recipe는 모두 검증 가능 과제와 online RL을 씁니다', 'b5')
        + inner(32, 196, 416, 19, 'SFT 쪽에서는 ProCUA-SFT 일부가 Nemotron 3 Nano Omni 학습에 들어갔습니다(ProCUA 저자 서술)', 'b5 m')
        + inner(32, 330, 416, 19, '<b class="g">그래서</b> 새 GUI 데이터는 과제와 함께 실행 검증기를 내야 지금 recipe에 바로 들어갑니다', 'b5')) });
}
/* 남은 문제 */
{
  const cc = (x, w, d, head, p1, p2, st, on) => cardS({ x, y: 532, w, h: 408, d, head, cls: on ? 'gl' : '' },
    inner(30, 80, w - 60, 19, '<b>① 막힌 점</b>: ' + p1, 'b5') + inner(30, 186, w - 60, 19, '<b>② 핵심 통찰</b>: ' + p2, 'b5') + (st ? inner(30, 330, w - 60, 18, st, 'b5 m') : ''));
  slides.push({ part: 'p6', sub: '남은 문제 ① 판정의 빈틈', short: '남은 문제: 판정',
    title: '남은 문제 하나는 상태 검사기가 놓치는 과정과\n**mock 환경 밖의 실제 앱입니다**',
    cues: [],
    foot: foot('SCALECUA: Scaling Computer Use Agents with Verifiable Task Synthesis and Efficient Online RL, 2026, arXiv:2607.11185 · Agent World Model in the Wild, 2026, arXiv:2610.26828. ScaleCUA 68.7은 원문 표기 "OSWorld".'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: '이어받는 한계' },
        inner(40, 76, 1600, 19, '<b>CUA-Gym ⑤</b>: 최종 상태만 검사하고 mock 웹앱은 인증 · 외부 연동을 재현하지 않습니다. <b>ProCUA-SFT ⑤</b>: 외부 검증기 없이 실행 모델의 자가 표시로만 거릅니다', 'b5'))
      + cc(120, 830, .3, 'ScaleCUA (THUDM) · 2026-07', '검증 가능한 데이터가 부족하고 online RL이 비효율적입니다', 'docker와 반복 상호작용하는 다중 agent 루프로 검증 가능 과제 24K+와 RL 과제 약 3K를 만들고, 학습 경계의 과제에 rollout을 몰아줍니다', 'Qwen3.5-9B OSWorld 68.7%')
      + cc(970, 830, .4, 'WildAWM · 2026-10', '기존 환경 합성은 GUI · MCP · CLI 중 한 인터페이스에만 특화합니다', 'GUI · MCP · CLI 공통 환경을 오픈 모델만으로 합성하고, 이종 agent rollout · cross-judge 일관성 · 반사실 probe로 검증기 신뢰도를 게이트합니다', '장기 환경-과제 쌍 341개로 OOD benchmark 8개에서 이득', 1)
      + '' });
  slides.push({ part: 'p6', sub: '남은 문제 ② 어려운 과제의 성공 궤적', short: '남은 문제: 성공 궤적',
    title: '다른 하나는 가장 어려운 workflow의\n**성공 궤적을 얻는 것입니다**',
    cues: [cue('그래서', '어려운 과제의 성공률이 0에 머물면 과제를 쪼개거나 중간 상태에서 다시 시작하는 seed 방식을 검토합니다')],
    foot: foot('NorthCUA Technical Report, 2026, arXiv:2611.02102 · CUA-Master, 2026, arXiv:2611.03126 · Qwen-CUA, 2026, arXiv:2608.02352. 점수는 모두 OSWorld-Verified.'),
    body: cardS({ x: 120, y: 352, w: 1680, h: 160, d: .15, head: '이어받는 한계' },
        inner(40, 76, 1600, 19, '<b>EvoCUA ⑤</b>: 50 step을 넘는 학습 궤적이 드물어 긴 과제에서 이득이 줄고, 저자는 environment scaling을 다음 우선순위로 둡니다', 'b5'))
      + [['NorthCUA · 2026-11', '가장 어려운 workflow에서는 성공 궤적이 여전히 드뭅니다', '경험의 생산과 사용을 함께 설계해(Experience Flywheel) skill 축적과 milestone checkpoint로 어려운 과제의 성공 궤적을 만듭니다', 'NorthCUA-Pro 88.6 · 장기 SFT 약 3,000 궤적'],
        ['CUA-Master · 2026-11', '상호작용 데이터의 다양성 · 통제성 · 신뢰성이 부족합니다', '튜토리얼 영상 seed를 능력 primitive로 쪼개 primitive K개 · 앱 N개로 재조립하고, 실패 rollout은 VM 스냅샷으로 되감아 다시 시도합니다', 'Qwen-3.5-27B 80.2'],
        ['Qwen-CUA · 2026-08', '상호작용 경험을 대량으로 얻는 데 비용이 큽니다', 'CUA-Gym의 환경 · 과제 설계를 기반으로 검증 가능 과제 약 4만 개를 만들고 SFT 혼합과 RL 과제 분포를 반복마다 다시 맞춥니다', '397B-A17B 86.2']]
        .map((c, i) => cardS({ x: 120 + i * 570, y: 532, w: 540, h: 408, d: .3 + i * .1, cls: i ? 'gl' : '', head: c[0] },
          inner(30, 76, 480, 18, '<b>① 막힌 점</b>: ' + c[1], 'b5') + inner(30, 160, 480, 18, '<b>② 핵심 통찰</b>: ' + c[2], 'b5') + inner(30, 336, 480, 18, c[3], 'b5 m'))).join('') });
}

/* ---------- 마무리 ---------- */
slides.push({ part: 'end', plain: true, title: '마무리', short: '마무리', cues: [],
  body: el({ cls: 'end-t' }, '끝') });

/* 데이터 장마다 오른쪽 위에 축 띠를 붙인다 */
slides.forEach((sl) => { if (sl.ax) { sl.body += axBand(sl.ax); delete sl.ax; } });

window.DECK = { parts: PARTS, slides };
