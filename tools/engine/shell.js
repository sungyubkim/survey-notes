/* 셸 JS. window.DECK = { parts: [{ id, tag, name }], slides: [{ part, sub, title, short, foot, body, cues: [{ k, h, s, e }], note, steps, plain }] }를 읽어
 * reveal.js의 장으로 만들고, 목차 사이드바 · 컨트롤 막대 · 접히는 해설 · 테마 · 슬라이드쇼를 붙인다.
 * 화면 배치는 shell.css가 body class(tocOpen 목차, pOpen 해설, show 슬라이드쇼)로 정한다. 여기서는 class를 바꾼 뒤 Reveal.layout()으로 배율만 다시 맞춘다.
 * 단계: 장마다 steps개의 빈 fragment를 두고 reveal.js의 fragment 이동을 단계로 쓴다. 단계 b에서 data-b <= b인 요소에 .on을 붙인다.
 * 바깥 약속(검사 도구 · 사이트 · deck-common이 쓴다): window.__deck = { go(s, b, anim), state() → { s, b }, maxB(i), NS }, 주소 #s=N 또는 #s=N,B(N은 1부터),
 * 요소 #stage · #stage .slide.active · #viewport · #tabs(목차) · #bar · #bPrev · #bNext · #bTheme · #bShow · #panel · #pbody · #ov(body.ovOpen) · #hint, 슬라이드쇼 body.show,
 * localStorage 'explainer-theme'(테마), 'explainer-panel'(해설을 접으면 '0'). 목차 열림 상태는 저장하지 않는다. */
(function () {
  'use strict';
  const D = window.DECK, PARTS = D.parts, META = window.DECK_META || {};
  const body = document.body, root = document.documentElement;
  const byId = (id) => document.getElementById(id);
  const two = (n) => (n < 10 ? '0' : '') + n;
  const within = (v, hi) => Math.max(0, Math.min(hi, v));
  const prefs = {
    read: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    write: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* 저장을 막은 브라우저에서는 지금 화면에만 적용한다 */ } },
  };
  const UI = root.lang === 'en'
    ? { toc: 'Contents', tocT: 'Show/hide contents', prev: 'Previous (←)', grid: 'Overview (G)', next: 'Next (→)', notes: 'Notes', notesT: 'Show/hide notes (N)',
        theme: 'Light/dark (T)', ov: 'Grid', show: 'Slides', showT: 'Full-screen slideshow (F)', exit: 'Exit', now: 'Now', ovHelp: 'Click a slide to open it · G or Esc to close', hint: '<b>←/→</b> move · <b>G</b> overview · <b>N</b> notes · <b>Esc</b> exit' }
    : { toc: '목차', tocT: '목차 열기/닫기', prev: '이전 (←)', grid: '전체 장표 (G)', next: '다음 (→)', notes: '해설', notesT: '해설 펼치기/접기 (N)',
        theme: '밝게/어둡게 (T)', ov: '전체 장표', show: '슬라이드쇼', showT: '전체 화면 슬라이드쇼 (F)', exit: '슬라이드쇼 종료', now: '지금', ovHelp: '장을 누르면 그 장으로 갑니다 · G 또는 Esc로 닫기', hint: '<b>←/→</b> 이동 · <b>G</b> 전체 장표 · <b>N</b> 해설 · <b>Esc</b> 종료' };
  const rich = (t) => t.replace(/\*\*(.+?)\*\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
  const plain = (t) => t.replace(/\*\*/g, '').replace(/\n/g, ' ');
  const attr = (t) => t.replace(/"/g, '&quot;');
  const partOf = (s) => PARTS.find((p) => p.id === s.part) || {};
  const stage = byId('stage');

  /* 장 만들기. deck 제목과 날짜는 장마다 두지 않고 컨트롤 막대에 한 번 둔다 */
  const slides = D.slides.map((s, i) => {
    const sec = document.createElement('section'), part = partOf(s);
    sec.className = 'slide'; sec.dataset.part = s.part; sec.dataset.steps = s.steps || 0; sec.dataset.title = s.short || plain(s.title || '');
    if (s.plain) sec.dataset.plain = '1';
    const head = s.plain ? '' : '<div class="chip rise" data-b="0">' + (part.tag ? '<b>' + part.tag + '</b><i></i>' : '') + '<span>' + (s.sub || part.name || '') + '</span></div>'
      + '<h2 class="h1 rise" data-b="0" style="--d:.07s">' + rich(s.title || '') + '</h2>';
    const tail = (s.foot ? '<div class="foot rise" data-b="0" style="--d:.4s">' + s.foot + '</div>' : '')
      + (s.plain ? '' : '<div class="pageno"><b>' + two(i + 1) + '</b> / ' + two(D.slides.length) + '</div>');
    const frags = Array.from({ length: s.steps || 0 }, (_, k) => '<span class="fragment" data-fragment-index="' + k + '"></span>').join('');
    sec.innerHTML = head + (s.body || '') + tail + frags;
    stage.appendChild(sec);
    return sec;
  });
  const NS = slides.length;
  const maxB = (i) => D.slides[i].steps || 0;
  let S = 0, B = 0;

  /* 테마 */
  const setTheme = (t) => { root.dataset.theme = t; };
  setTheme(prefs.read('explainer-theme') || root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  const toggleTheme = () => { const t = root.dataset.theme === 'dark' ? 'light' : 'dark'; setTheme(t); prefs.write('explainer-theme', t); };

  /* 배치: class를 바꾼 뒤 reveal.js가 #viewport 크기를 다시 읽게 한다 */
  const isOv = () => body.classList.contains('ovOpen');
  const relayout = () => { if (window.Reveal && Reveal.isReady()) Reveal.layout(); if (isOv()) ovScale(); };
  const flip = (cls, on) => { body.classList.toggle(cls, on); relayout(); };
  const wide = matchMedia('(min-width:1200px)');

  /* 단계 표시 */
  function setOn(sec, b, entering) {
    const els = sec.querySelectorAll('[data-b]');
    if (entering) { els.forEach((x) => x.classList.remove('on')); void sec.offsetWidth; }
    els.forEach((x) => x.classList.toggle('on', b >= +x.dataset.b));
  }
  function fillPanel() {
    const s = D.slides[S], part = partOf(s), multi = maxB(S) > 0, ph = byId('panel').firstChild;
    ph.querySelector('.pc').textContent = two(S + 1) + ' / ' + two(NS) + '  ·  ' + (part.name || '');
    ph.querySelector('.pt').textContent = slides[S].dataset.title;
    const html = (s.cues || []).filter((c) => (c.s || 0) <= B && (c.e == null || B < c.e))
      .map((c) => '<div class="cue' + (multi && c.s === B && B > 0 ? ' now' : '') + '"><span class="lb2" data-now="' + UI.now + '">' + c.k + '</span>' + c.h + '</div>');
    if (s.note) html.push('<div class="note">' + s.note + '</div>');
    byId('pbody').innerHTML = html.join('');
  }

  /* 목차: 파트 행과, 지금 파트 아래에만 펼치는 장 행. 파트 행을 누르면 그 파트 첫 장, 장 행을 누르면 그 장으로 간다 */
  const groups = PARTS.map((p) => ({ p, ix: slides.map((_, i) => i).filter((i) => slides[i].dataset.part === p.id) })).filter((g) => g.ix.length);
  function buildToc() {
    const row = (i) => '<button class="ts" data-i="' + i + '" title="' + attr(slides[i].dataset.title) + '"><span class="tsn">' + two(i + 1) + '</span><span class="tst">' + slides[i].dataset.title + '</span></button>';
    const tabs = byId('tabs');
    tabs.innerHTML = groups.map((g) => '<div class="grp"><button class="tp-row" data-i="' + g.ix[0] + '" title="' + attr(g.p.name) + '">'
      + (g.p.tag ? '<span class="tg">' + g.p.tag + '</span>' : '') + '<span class="tp">' + g.p.name + '</span><span class="tn"></span></button>' + g.ix.map(row).join('') + '</div>').join('');
    tabs.onclick = (e) => {
      const btn = e.target.closest('button[data-i]');
      if (!btn) return;
      btn.blur(); jump(+btn.dataset.i, 0, true);
      if (!wide.matches) flip('tocOpen', false);
    };
  }
  function markToc() {
    byId('pg').innerHTML = '<b>' + two(S + 1) + '</b> / ' + two(NS);
    [...byId('tabs').children].forEach((grp, gi) => {
      const ix = groups[gi].ix;
      grp.classList.toggle('cur', ix.includes(S));
      grp.querySelector('.tn').textContent = ix.filter((i) => i <= S).length + '/' + ix.length;
    });
    const toc = byId('toc');
    let cur = null;
    toc.querySelectorAll('.ts').forEach((t) => { const on = +t.dataset.i === S; t.classList.toggle('cur', on); if (on) cur = t; });
    /* scrollIntoView는 사이트의 iframe 바깥 페이지까지 스크롤하므로 목차 칸의 scrollTop만 옮긴다 */
    if (cur && (cur.offsetTop < toc.scrollTop || cur.offsetTop + cur.offsetHeight > toc.scrollTop + toc.clientHeight)) toc.scrollTop = cur.offsetTop - toc.clientHeight / 3;
  }

  function sync(entering) {
    const ix = Reveal.getIndices();
    S = ix.h; B = ix.f == null || ix.f < 0 ? 0 : ix.f + 1;
    B = Math.min(B, maxB(S));
    slides.forEach((sec, i) => sec.classList.toggle('active', i === S));
    setOn(slides[S], B, entering);
    fillPanel(); markToc();
    try { history.replaceState(null, '', '#s=' + (S + 1) + (B ? ',' + B : '')); } catch (e) {}
  }
  /* anim이 거짓이면 등장 효과 없이 바로 그 단계의 모습으로 둔다(검사 도구와 주소 열기) */
  function jump(s, b, anim) {
    s = within(s, NS - 1); b = within(b, maxB(s));
    stage.classList.toggle('noanim', !anim);
    Reveal.slide(s, 0, b - 1);
    sync(true);
    if (anim) return;
    void stage.offsetWidth;
    requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove('noanim')));
  }
  const partStep = (d) => { const gi = groups.findIndex((g) => g.ix.includes(S)), t = groups[within(gi + d, groups.length - 1)]; jump(t.ix[0], 0, true); };

  /* 전체 장표: 모든 장을 격자로 줄여 보이고, 누르면 그 장으로 간다. reveal.js의 한 줄짜리 overview 대신 쓴다. 처음 열 때 한 번 채운다 */
  function fillOv() {
    const ov = byId('ov');
    const cells = slides.map((sec, i) => '<button class="ovc" data-i="' + i + '"><div class="ovt"><section class="slide">' + sec.innerHTML + '</section></div><span>' + two(i + 1) + '  ' + sec.dataset.title + '</span></button>');
    ov.innerHTML = '<div class="ovh"><b>' + UI.ov + '</b><span>' + UI.ovHelp + '</span></div><div class="ovg">' + cells.join('') + '</div>';
    ov.querySelectorAll('.ovt [data-b]').forEach((x) => x.classList.add('on'));
    ov.querySelectorAll('.ovt .fragment').forEach((x) => x.remove());
    ov.onclick = (e) => { const c = e.target.closest('.ovc'); if (c) { closeOv(); jump(+c.dataset.i, 0, true); } };
  }
  function toggleOv() {
    if (isOv()) return closeOv();
    if (!byId('ov').firstChild) fillOv();
    body.classList.add('ovOpen'); ovScale();
    byId('ov').querySelectorAll('.ovc').forEach((c, i) => c.classList.toggle('cur', i === S));
    const c = byId('ov').querySelector('.ovc.cur'); if (c) c.scrollIntoView({ block: 'center' });
  }
  function ovScale() { const t = byId('ov').querySelector('.ovt'); if (t) byId('ov').style.setProperty('--ovk', t.clientWidth / 1920); }
  function closeOv() { body.classList.remove('ovOpen'); }

  /* 해설 · 슬라이드쇼 */
  function togglePanel() {
    flip('pOpen');
    const open = body.classList.contains('pOpen');
    prefs.write('explainer-panel', open ? '1' : '0'); byId('bNar').classList.toggle('on', open);
  }
  let hintTimer = 0;
  const hint = (h) => { const e = byId('hint'); e.innerHTML = h; e.classList.add('on'); clearTimeout(hintTimer); hintTimer = setTimeout(() => e.classList.remove('on'), 2200); };
  function toggleShow() {
    const on = !body.classList.contains('show');
    body.classList.toggle('show', on); byId('bShow').textContent = on ? UI.exit : UI.show;
    try { if (on && root.requestFullscreen) root.requestFullscreen(); else if (!on && document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
    if (on) hint(UI.hint);
    relayout();
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && body.classList.contains('show')) toggleShow(); });
  function onEsc() {
    if (isOv()) closeOv();
    else if (!wide.matches && body.classList.contains('tocOpen')) flip('tocOpen', false);
    else if (body.classList.contains('show')) toggleShow();
  }

  /* 컨트롤 막대 */
  const wire = (id, title, text, act) => { const b = byId(id); b.title = title; if (text) b.textContent = text; b.onclick = (e) => { act(); e.currentTarget.blur(); }; };
  wire('bToc', UI.tocT, UI.toc, () => flip('tocOpen'));
  wire('bPrev', UI.prev, null, () => Reveal.prev()); wire('bNext', UI.next, null, () => Reveal.next());
  wire('pg', UI.grid, null, toggleOv);
  wire('bNar', UI.notesT, UI.notes, togglePanel); wire('bTheme', UI.theme, null, toggleTheme);
  wire('bOv', UI.grid, UI.ov, toggleOv); wire('bShow', UI.showT, UI.show, toggleShow);
  byId('brand').textContent = (META.title || '') + (META.date ? ' · ' + META.date : '');
  const ph = byId('panel').firstChild;
  ph.title = UI.notesT; ph.querySelector('.pk').textContent = UI.notes; ph.onclick = togglePanel;

  /* 시작: 해설은 접어 둔 기록이 없으면 펼치고, 목차는 넓은 창에서만 연다 */
  if (prefs.read('explainer-panel') === '0') body.classList.remove('pOpen');
  byId('bNar').classList.toggle('on', body.classList.contains('pOpen'));
  body.classList.toggle('tocOpen', wide.matches);
  wide.addEventListener('change', () => flip('tocOpen', wide.matches));
  body.addEventListener('click', (e) => { if (e.target === body && !wide.matches && body.classList.contains('tocOpen')) flip('tocOpen', false); });
  buildToc();
  window.__deck = { go: (s, b, a) => jump(s, b, !!a), state: () => ({ s: S, b: B }), maxB, NS };
  const m = /#s=(\d+)(?:,(\d+))?/.exec(location.hash);
  Reveal.initialize({
    width: 1920, height: 1080, margin: 0, minScale: 0.05, maxScale: 4, center: false, embedded: true,
    controls: false, progress: false, slideNumber: false, hash: false, history: false, respondToHashChanges: false,
    transition: 'fade', transitionSpeed: 'fast', backgroundTransition: 'none', viewDistance: 9999, mobileViewDistance: 9999, /* 모든 장을 배치해 둔다. deck-common이 열 때 모든 장의 수식 위치를 재서 크기 라벨을 단다 */ pdfSeparateFragments: false,
    keyboard: { 71: toggleOv, 78: togglePanel, 84: toggleTheme, 70: toggleShow, 219: () => partStep(-1), 221: () => partStep(1),
      38: () => jump(B > 0 ? S : S - 1, 0, false), 40: () => jump(S + 1, 0, true), 27: onEsc },
  }).then(() => {
    Reveal.on('slidechanged', () => sync(true));
    Reveal.on('fragmentshown', () => sync(false));
    Reveal.on('fragmenthidden', () => sync(false));
    addEventListener('resize', relayout);
    jump(m ? +m[1] - 1 : 0, m && m[2] ? +m[2] : 0, true);
  });
})();
