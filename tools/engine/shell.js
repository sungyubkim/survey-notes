/* 셸 JS. window.DECK = { parts: [{ id, tag, name }], slides: [{ part, sub, title, short, foot, body, cues: [{ k, h, s, e }], note, steps, plain }] }를 읽어
 * reveal.js의 장으로 만들고, 상단 바(파트 탭 · 진행 막대) · 해설 패널 · 테마 · 슬라이드쇼를 붙인다.
 * 단계: 장마다 steps개의 빈 fragment를 두고 reveal.js의 fragment 이동을 단계로 쓴다. 단계 b에서 data-b <= b인 요소에 .on을 붙인다.
 * 바깥 약속(검사 도구 · 사이트가 쓴다): window.__deck = { go(s, b, anim), state() → { s, b }, maxB(i), NS }, 주소 #s=N 또는 #s=N,B(N은 1부터),
 * 전체 장표는 #ov(body.ovOpen). 테마 저장 키 localStorage 'explainer-theme', 요소 #stage · #stage .slide.active · #tabs · #pbody · #panel · #bar. */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const D = window.DECK, PARTS = D.parts, META = window.DECK_META || {};
  const EN = document.documentElement.lang === 'en';
  const UI = EN
    ? { cover: 'Cover', prevPart: 'Previous part ([)', prev: 'Previous (←)', grid: 'Overview (G)', next: 'Next (→)', nextPart: 'Next part (])', notes: 'Notes', notesT: 'Toggle notes panel (N)',
        theme: 'Light/dark (T)', ov: 'Grid', show: 'Slides', showT: 'Full-screen slideshow (F)', exit: 'Exit', start: ' start', now: 'Now', ovHelp: 'Click a slide to open it · G or Esc to close', hint: '<b>←/→</b> move · <b>G</b> overview · <b>N</b> notes · <b>Esc</b> exit' }
    : { cover: '표지로', prevPart: '이전 파트 ([)', prev: '이전 (←)', grid: '전체 장표 (G)', next: '다음 (→)', nextPart: '다음 파트 (])', notes: '해설', notesT: '해설 패널 켜기/끄기 (N)',
        theme: '밝게/어둡게 (T)', ov: '전체 장표', show: '슬라이드쇼', showT: '전체 화면 슬라이드쇼 (F)', exit: '슬라이드쇼 종료', start: ' 처음으로', now: '지금', ovHelp: '장을 누르면 그 장으로 갑니다 · G 또는 Esc로 닫기', hint: '<b>←/→</b> 이동 · <b>G</b> 전체 장표 · <b>N</b> 해설 · <b>Esc</b> 종료' };
  const pad = (n) => String(n).padStart(2, '0');
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  const rich = (t) => t.replace(/\*\*(.+?)\*\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
  const plain = (t) => t.replace(/\*\*/g, '').replace(/\n/g, ' ');
  const stage = $('#stage');
  const brand = (META.title || '') + (META.date ? ' · ' + META.date : '');

  /* 장 만들기 */
  D.slides.forEach((s, i) => {
    const part = PARTS.find((p) => p.id === s.part) || {};
    const sec = document.createElement('section');
    sec.className = 'slide'; sec.dataset.part = s.part; sec.dataset.steps = s.steps || 0; sec.dataset.title = s.short || plain(s.title || '');
    if (s.plain) sec.dataset.plain = '1';
    let h = '<div class="brand">' + brand + '</div>';
    if (!s.plain) {
      h += '<div class="chip rise" data-b="0">' + (part.tag ? part.tag + '  ' : '') + '<span>' + (s.sub || part.name || '') + '</span></div>';
      h += '<h2 class="h1 rise" data-b="0" style="--d:.07s">' + rich(s.title || '') + '</h2>';
    }
    h += s.body || '';
    if (s.foot) h += '<div class="foot rise" data-b="0" style="--d:.4s">' + s.foot + '</div>';
    h += '<div class="pageno">' + pad(i + 1) + ' / ' + pad(D.slides.length) + '</div>';
    for (let k = 0; k < (s.steps || 0); k++) h += '<span class="fragment" data-fragment-index="' + k + '"></span>';
    sec.innerHTML = h;
    stage.appendChild(sec);
  });
  const slides = $$('#stage > section'), NS = slides.length;
  const maxB = (i) => +(slides[i].dataset.steps || 0);
  let S = 0, B = 0;

  /* 테마 */
  const applyTheme = (t) => { document.documentElement.dataset.theme = t; };
  const saved = store.get('explainer-theme');
  if (saved) applyTheme(saved);
  else if (!document.documentElement.dataset.theme) applyTheme(matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const toggleTheme = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; applyTheme(t); store.set('explainer-theme', t); };

  /* 배치: 해설 패널이 켜져 있으면 오른쪽과 아래 띠 가운데 무대가 더 크게 보이는 쪽을 고른다 */
  const clamp = (lo, v, hi) => Math.max(lo, Math.min(hi, v));
  function fit() {
    const b = document.body, show = b.classList.contains('show'), open = b.classList.contains('pOpen') && !show;
    const W = innerWidth, H = innerHeight - (show ? 0 : 52);
    let pm = 'none', pw = 0, ph = 0, pf = 15;
    if (open) {
      pw = clamp(260, W * 0.22, 420); ph = clamp(150, H * 0.24, 230);
      const ks = Math.min((W - pw) / 1920, H / 1080), kb = Math.min(W / 1920, (H - ph) / 1080);
      if (ks >= kb) { pm = 'side'; ph = 0; pf = clamp(12.5, pw / 400 * 15, 16); } else { pm = 'bottom'; pw = 0; pf = clamp(12.5, ph / 190 * 14, 16); }
    } else { pw = 0; ph = 0; }
    b.dataset.pm = pm;
    b.style.setProperty('--panelw', pw + 'px'); b.style.setProperty('--panelh', ph + 'px'); b.style.setProperty('--pf', pf + 'px');
    if (window.Reveal && Reveal.isReady()) Reveal.layout();
  }

  /* 단계 표시 */
  function setOn(sec, b, entering) {
    const els = sec.querySelectorAll('[data-b]');
    if (entering) { els.forEach((x) => x.classList.remove('on')); void sec.offsetWidth; }
    els.forEach((x) => x.classList.toggle('on', b >= +x.dataset.b));
  }
  function renderPanel() {
    const s = D.slides[S], part = PARTS.find((p) => p.id === s.part) || {};
    $('#pcap').textContent = pad(S + 1) + ' / ' + pad(NS) + '  ·  ' + (part.name || '');
    $('#ptit').textContent = s.short || plain(s.title || '');
    const multi = maxB(S) > 0;
    $('#pbody').innerHTML = (s.cues || []).filter((c) => (c.s || 0) <= B && (c.e == null || B < c.e))
      .map((c) => '<div class="cue' + (multi && c.s === B && B > 0 ? ' now' : '') + '"><span class="lb2" data-now="' + UI.now + '">' + c.k + '</span>' + c.h + '</div>').join('')
      + (s.note ? '<div class="note">' + s.note + '</div>' : '');
  }
  const groups = PARTS.map((p) => ({ p, ix: slides.map((_, i) => i).filter((i) => slides[i].dataset.part === p.id) })).filter((g) => g.ix.length);
  function markBar() {
    $('#pg').innerHTML = '<b>' + pad(S + 1) + '</b> / ' + pad(NS);
    $$('#tabs .tab').forEach((t) => {
      const g = groups[+t.dataset.g], k = g.ix.indexOf(S), done = g.ix.filter((i) => i <= S).length;
      t.classList.toggle('cur', k >= 0);
      t.querySelector('.trk i').style.width = (100 * done / g.ix.length) + '%';
    });
  }
  function sync(entering) {
    const ix = Reveal.getIndices();
    S = ix.h; B = ix.f == null || ix.f < 0 ? 0 : ix.f + 1;
    B = Math.min(B, maxB(S));
    slides.forEach((sec, i) => sec.classList.toggle('active', i === S));
    setOn(slides[S], B, entering);
    renderPanel(); markBar();
    try { history.replaceState(null, '', '#s=' + (S + 1) + (B ? ',' + B : '')); } catch (e) {}
  }
  function go(s, b, anim) {
    s = clamp(0, s, NS - 1); b = clamp(0, b, maxB(s));
    if (!anim) stage.classList.add('noanim');
    Reveal.slide(s, 0, b - 1);
    sync(true);
    if (!anim) { void stage.offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('noanim'))); }
  }
  const partStep = (d) => { const gi = groups.findIndex((g) => g.ix.includes(S)), t = groups[clamp(0, gi + d, groups.length - 1)]; go(t.ix[0], 0, true); };


  /* 전체 장표: 모든 장을 격자로 줄여 보이고, 누르면 그 장으로 간다. reveal.js의 한 줄짜리 overview 대신 쓴다 */
  let ovBuilt = false;
  function buildOv() {
    const ov = $('#ov'); let h = '<div class="ovh"><b>' + UI.ov + '</b><span>' + UI.ovHelp + '</span></div><div class="ovg">';
    slides.forEach((sec, i) => { h += '<button class="ovc" data-i="' + i + '"><div class="ovt"><section class="slide">' + sec.innerHTML + '</section></div><span>' + pad(i + 1) + '  ' + sec.dataset.title + '</span></button>'; });
    ov.innerHTML = h + '</div>';
    ov.querySelectorAll('.ovt [data-b]').forEach((x) => x.classList.add('on'));
    ov.querySelectorAll('.ovt .fragment').forEach((x) => x.remove());
    ov.querySelectorAll('.ovc').forEach((b) => (b.onclick = () => { closeOv(); go(+b.dataset.i, 0, true); }));
    ovBuilt = true;
  }
  const isOv = () => document.body.classList.contains('ovOpen');
  function toggleOv() {
    if (isOv()) return closeOv();
    if (!ovBuilt) buildOv();
    document.body.classList.add('ovOpen'); ovScale();
    $$('#ov .ovc').forEach((b, i) => b.classList.toggle('cur', i === S));
    const c = $('#ov .ovc.cur'); if (c) c.scrollIntoView({ block: 'center' });
  }
  function ovScale() { const t = $('#ov .ovt'); if (t) $('#ov').style.setProperty('--ovk', t.clientWidth / 1920); }
  function closeOv() { document.body.classList.remove('ovOpen'); }

  /* 상단 바 */
  function buildBar() {
    groups.forEach((g, gi) => {
      const t = document.createElement('div'); t.className = 'tab'; t.dataset.g = gi;
      t.innerHTML = '<button class="tbn" title="' + g.p.name + UI.start + '"><span>' + (g.p.tag ? '<span class="tg">' + g.p.tag + '</span>' : '') + g.p.name + '</span><span class="trk"><i></i></span></button>';
      t.querySelector('.tbn').onclick = (e) => { go(g.ix[0], 0, true); e.currentTarget.blur(); };
      $('#tabs').appendChild(t);
    });
    const set = (id, title, text, f) => { const b = $(id); if (title) b.title = title; if (text) b.textContent = text; b.onclick = (e) => { f(); e.currentTarget.blur(); }; };
    set('#home', UI.cover, null, () => go(0, 0, true));
    set('#cPrev', UI.prevPart, null, () => partStep(-1)); set('#cNext', UI.nextPart, null, () => partStep(1));
    set('#bPrev', UI.prev, null, () => Reveal.prev()); set('#bNext', UI.next, null, () => Reveal.next());
    set('#pg', UI.grid, null, () => toggleOv());
    set('#bNar', UI.notesT, UI.notes, togglePanel); set('#bTheme', UI.theme, null, toggleTheme);
    set('#bOv', UI.grid, UI.ov, () => toggleOv()); set('#bShow', UI.showT, UI.show, toggleShow);
  }
  function togglePanel() {
    const b = document.body; b.classList.toggle('pOpen'); store.set('explainer-panel', b.classList.contains('pOpen') ? '1' : '0');
    $('#bNar').classList.toggle('on', b.classList.contains('pOpen')); fit();
  }
  let hintTimer = 0;
  const hint = (h) => { const e = $('#hint'); e.innerHTML = h; e.classList.add('on'); clearTimeout(hintTimer); hintTimer = setTimeout(() => e.classList.remove('on'), 2200); };
  function toggleShow() {
    const b = document.body, on = !b.classList.contains('show');
    b.classList.toggle('show', on); $('#bShow').textContent = on ? UI.exit : UI.show;
    try { if (on && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); else if (!on && document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
    if (on) hint(UI.hint);
    fit();
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('show')) toggleShow(); });

  /* 시작 */
  if (store.get('explainer-panel') === '0') document.body.classList.remove('pOpen');
  $('#bNar').classList.toggle('on', document.body.classList.contains('pOpen'));
  buildBar(); fit();
  window.__deck = { go: (s, b, a) => go(s, b, !!a), state: () => ({ s: S, b: B }), maxB, NS };
  const m = /#s=(\d+)(?:,(\d+))?/.exec(location.hash);
  Reveal.initialize({
    width: 1920, height: 1080, margin: 0, minScale: 0.05, maxScale: 4, center: false, embedded: true,
    controls: false, progress: false, slideNumber: false, hash: false, history: false, respondToHashChanges: false,
    transition: 'fade', transitionSpeed: 'fast', backgroundTransition: 'none', viewDistance: 9999, mobileViewDistance: 9999, /* 모든 장을 배치해 둔다. deck-common이 열 때 모든 장의 수식 위치를 재서 크기 라벨을 단다 */ pdfSeparateFragments: false,
    keyboard: { 71: () => toggleOv(), 78: togglePanel, 84: toggleTheme, 70: toggleShow, 219: () => partStep(-1), 221: () => partStep(1),
      38: () => go(B > 0 ? S : S - 1, 0, false), 40: () => go(S + 1, 0, true), 27: () => { if (isOv()) closeOv(); else if (document.body.classList.contains('show')) toggleShow(); } },
  }).then(() => {
    Reveal.on('slidechanged', () => sync(true));
    Reveal.on('fragmentshown', () => sync(false));
    Reveal.on('fragmenthidden', () => sync(false));
    addEventListener('resize', () => { fit(); if (isOv()) ovScale(); });
    go(m ? +m[1] - 1 : 0, m && m[2] ? +m[2] : 0, true);
  });
})();
