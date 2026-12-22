/* 한 쪽씩 넘기기: 메인 화면을 뺀 모든 화면은 스크롤하지 않고 책처럼 한 쪽씩 보입니다.
   - 장(sheet): 절 하나, 문제 하나, 목차처럼 혼자 화면을 차지하는 덩어리. 아래 SHEETS가 화면마다 무엇이 장인지 정합니다.
   - 쪽(page): 장이 화면보다 길면 브라우저의 다단(CSS columns)이 화면 높이로 잘라 옆으로 늘어놓고, 그 안에서 옆으로 옮겨 갑니다.
   방향키 · Space · PageUp/PageDown · 아래 막대의 버튼 · 손가락으로 밀기로 넘깁니다. 모양은 style.css의 'pager'에 있습니다. */
(function () {
  const $$ = (s, r) => Array.from(r.querySelectorAll(s));
  const SHEETS = ['.ch-intro', '.toc', '.prose > .sec', '.practice-top', '.problems > .prob', '.sheet', '.pf-list',
    '.pf-all', '.pf-page', '.page-head', '.exam-cards', '#builder', '#history', '.qnav', '.paper > .prob', '.result-hero', '#by-unit', '.atl-grid', '.wrap > .empty'].join(',');
  const LEADS = '.part-head, .range-head, .exam-group, .unit-lead, .pf-crumb'; // a heading above several sheets opens the first one
  const CONTENTS = '.toc, .practice-top, .qnav, .page-head';        // where the middle button of the bar leads
  const GAP = 64; // = column-gap in style.css
  const reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  let main = null, bar = null, hooks = {}, on = false;
  let sheets = [], i = 0, n = 0, pages = 1, back = null; // sheet, page in it, its page count, where "contents" was opened from
  let key = '', hash = '', returned = false;

  const cur = () => sheets[i];
  const findSheets = () => $$(SHEETS, main).filter((s) => !s.parentElement.closest(SHEETS));
  const step = () => cur().getBoundingClientRect().width + GAP;
  // the place is kept with the browser's history entry (back button, reload) and per route (tabs of a unit)
  const places = {};
  const kept = () => (history.state && history.state.pg) || null;
  const setState = (st) => { try { history.replaceState(st, ''); } catch (e) { /* sandboxed or too many calls: the place is not kept */ } };
  function remember() {
    if (location.hash !== hash) return; // already on the way to another page: that history entry is not ours
    places[key] = [i, n];
    const k = kept();
    if (!k || k[0] !== i || k[1] !== n) setState({ pg: [i, n] });
  }

  // Only the branch of the page that holds the current sheet is displayed; its ancestors lose their own spacing.
  function isolate() {
    $$('.pg-off, .pg-up, .pg-on', main).forEach((e) => e.classList.remove('pg-off', 'pg-up', 'pg-on'));
    cur().classList.add('pg-on');
    for (let e = cur(); e !== main; e = e.parentElement) {
      if (e !== cur()) e.classList.add('pg-up');
      for (const s of e.parentElement.children) if (s !== e && !s.matches('#tabs, .exam-bar, .ch-plate')) s.classList.add('pg-off');
    }
  }
  // Nothing on a page may scroll sideways or be taller than the page: what is still too big after wrapping is scaled to fit.
  function fit() {
    const W = cur().clientWidth, H = cur().clientHeight, size = `${W}x${H}`;
    const inner = (e) => (e.matches('.tbl-wrap') ? e.firstElementChild : e);
    const scale = (list, ratio) => {
      const todo = list.filter((e) => e.fitted !== size && e.offsetWidth);
      todo.forEach((e) => { inner(e).style.zoom = ''; });
      const z = todo.map(ratio); // measure everything first, then change it: one layout instead of one per formula
      todo.forEach((e, k) => { e.fitted = size; if (z[k] < 0.995) inner(e).style.zoom = z[k]; });
    };
    // a piece of a formula that cannot be broken, wider than the line it stands in
    scale($$('.base', cur()), (e) => { let b = e.parentElement; while (getComputedStyle(b).display === 'inline') b = b.parentElement; return b.closest('table') ? 1 : b.clientWidth / e.offsetWidth; });
    scale($$('.tbl-wrap', cur()), (e) => e.clientWidth / e.scrollWidth);
    scale($$('.katex-display', cur()), (e) => (H - 40) / e.offsetHeight);
    // a map that nearly fits becomes one picture, a longer one is cut above an arrow (style.css)
    scale($$('.lm-graph', cur()), (e) => { const z = (H - 160) / e.offsetHeight; return z < 0.75 ? 1 : z; });
  }
  // the numbers under a simulation are written again on every move
  function fitOut(o) {
    if (o && o.scrollWidth > o.clientWidth) $$('.katex', o).forEach((e) => { const z = (o.clientWidth - 32) / e.offsetWidth; if (z < 1) e.style.zoom = z; });
  }
  function draw() {
    const name = (cur().querySelector('.sec-title') || cur().querySelector('h1, h2, h3, .prob-no') || cur()).cloneNode(true);
    name.querySelectorAll('.katex-mathml, .ko-t, .lm-tn, small, .en').forEach((e) => e.remove());
    const no = name.matches('.sec-title') && /\d/.test(name.firstElementChild.textContent) ? name.firstElementChild.textContent : '';
    const t = cur().matches('.ch-intro') ? '단원 소개' : cur().matches('.toc') ? '목차' : cur().matches('.practice-top') ? '문제 고르기' : cur().matches('.qnav') ? '문항 이동'
      : cur().matches('.prob') ? `문제 ${name.textContent.trim()}` : (name.matches('.sec-title') ? name.lastElementChild : name).textContent.trim();
    bar.querySelector('.pager-name').innerHTML = `${no ? '<b></b>' : ''}<span></span>`;
    if (no) bar.querySelector('.pager-name b').textContent = no;
    bar.querySelector('.pager-name span').textContent = t;
    bar.querySelector('.pager-no').textContent = `${n + 1} / ${pages}`;
    bar.querySelector('.pager-line').style.transform = `scaleX(${(i + (n + 1) / pages) / sheets.length})`;
    const prev = bar.querySelector('[data-pg="-1"]'), next = bar.querySelector('[data-pg="1"]');
    prev.disabled = !i && !n && !edge(-1);
    next.disabled = i === sheets.length - 1 && n === pages - 1 && !edge(1);
    $$('.toc a', main).forEach((a) => a.classList.toggle('active', !!cur().id && a.dataset.target === cur().id));
  }
  const count = () => { pages = Math.max(1, Math.round((cur().scrollWidth - cur().clientWidth) / step()) + 1); };
  // how much of the last page is used
  function tail() {
    const last = $$(':scope > *', cur()).reverse().find((e) => e.offsetWidth), box = cur().getBoundingClientRect();
    const r = last ? [...last.getClientRects()].pop() : box;
    return (r.bottom - box.top) / box.height;
  }
  // Safe to call at any time: finds the sheets again (cards are rebuilt when answered) and keeps the place.
  function refresh() {
    if (!on) return;
    sheets = findSheets();
    if (!sheets.length) return;
    i = Math.max(0, Math.min(i, sheets.length - 1));
    if (!cur().classList.contains('pg-on') || main.querySelectorAll('.pg-on').length > 1) isolate();
    if (hooks.shown) hooks.shown(cur());
    cur().classList.remove('snug');
    fit();
    cur().scrollLeft = 0;
    count();
    if (pages > 1 && tail() < 0.16) { // one stray line or button on the last page: close the gaps so that it fits on the page before
      const p = pages;
      cur().classList.add('snug');
      count();
      if (pages === p) cur().classList.remove('snug');
    }
    n = Math.max(0, Math.min(n, pages - 1));
    cur().scrollLeft = n * step();
    remember();
    draw();
  }
  let queued = false;
  function later() { if (queued || !on) return; queued = true; requestAnimationFrame(() => { queued = false; refresh(); }); }

  function slide(d) {
    if (!reduced && cur().animate) cur().animate([{ opacity: 0, transform: `translateX(${d * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'cubic-bezier(.2,.75,.25,1)' });
  }
  // past the first or the last page: the previous or the next unit (the links at the foot of the page)
  const edge = (d) => main.querySelector(`.ch-next > a:${d < 0 ? 'first' : 'last'}-child[data-route]`);
  function move(d) {
    back = null;
    if (n + d >= 0 && n + d < pages) n += d;
    else if (sheets[i + d]) { i += d; n = d < 0 ? 1e6 : 0; }
    else { const a = edge(d); if (a) hooks.go(a.dataset.route, d); return; }
    refresh();
    slide(d);
  }
  // open the page that holds an element
  function show(el) {
    let k = sheets.findIndex((s) => s.contains(el));
    if (k < 0) k = sheets.findIndex((s) => el.compareDocumentPosition(s) & (Node.DOCUMENT_POSITION_FOLLOWING | Node.DOCUMENT_POSITION_CONTAINED_BY));
    if (k < 0) return;
    const d = k < i ? -1 : 1;
    i = k; n = 0; hash = location.hash;
    refresh();
    const r = el.getClientRects()[0];
    if (r && el !== cur()) { n = Math.floor((r.left - cur().getBoundingClientRect().left + 1) / step()); refresh(); }
    slide(d);
  }
  function contents() {
    const k = Math.max(0, sheets.findIndex((s) => s.matches(CONTENTS)));
    if (i === k && back) { [i, n] = back; back = null; } else { back = [i, n]; i = k; n = 0; }
    refresh();
    slide(i === k ? -1 : 1);
  }

  // place: 'start' | 'end' | 'last' (where the reader was on this page before)
  function mount(paged, route, place) {
    on = paged;
    document.body.classList.toggle('paged', on);
    if (!on) return;
    key = route; hash = location.hash;
    back = null;
    const all = findSheets();
    $$(LEADS, main).reverse().forEach((h) => { const s = all.find((x) => h.compareDocumentPosition(x) & Node.DOCUMENT_POSITION_FOLLOWING); if (s) s.prepend(h); });
    [i, n] = place === 'end' ? [1e6, 1e6] : (place === 'last' && (kept() || places[key])) || [0, 0];
    returned = place === 'last' && !!kept();
    refresh();
  }

  function init(el, h) {
    main = el; hooks = h;
    document.body.insertAdjacentHTML('beforeend', `<nav class="pager" aria-label="쪽 넘기기"><i class="pager-line" aria-hidden="true"></i>
      <button type="button" data-pg="-1" aria-label="이전 쪽">←</button>
      <button type="button" class="pager-mid" data-pg="0" title="목차 열기 · 닫기"><span class="pager-name"></span><span class="pager-no" aria-live="polite"></span></button>
      <button type="button" data-pg="1" aria-label="다음 쪽">→</button></nav>`);
    bar = document.querySelector('.pager');
    bar.addEventListener('click', (e) => { const b = e.target.closest('[data-pg]'); if (b) { if (+b.dataset.pg) move(+b.dataset.pg); else contents(); } });

    let turned = 0;
    document.addEventListener('keydown', (e) => {
      if (!on || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input:not([type="checkbox"]), textarea, select, canvas') || document.querySelector('.modal, .drawer')) return;
      const space = e.key === ' ' && !e.target.closest('button, a, summary, input');
      const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown' || (space && !e.shiftKey) ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp' || space ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      if (e.repeat && e.timeStamp - turned < 140) return; // a held key: readable speed, and browsers block a page that navigates too often
      turned = e.timeStamp;
      move(d);
    });
    // fingers: a sideways swipe turns the page (a slider or a simulation keeps its own drag)
    let t0 = null;
    main.addEventListener('touchstart', (e) => { t0 = e.touches.length === 1 && !e.target.closest('input, textarea, canvas:not(.ch-plate canvas)') ? e.touches[0] : null; }, { passive: true });
    main.addEventListener('touchend', (e) => {
      if (!on || !t0) return;
      const t = e.changedTouches[0], dx = t.clientX - t0.clientX, dy = t.clientY - t0.clientY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) move(dx < 0 ? 1 : -1);
    }, { passive: true });

    // anything that changes the length of the page: opened solutions, translations, rebuilt cards, a started simulation, a resized window
    new MutationObserver((ms) => {
      if (ms.some((m) => !m.target.closest || !m.target.closest('.sim, .exam-bar, [data-timer-inline]'))) later();
      if (on) new Set(ms.map((m) => m.target.closest && m.target.closest('.sim-out'))).forEach(fitOut);
    }).observe(main, { childList: true, subtree: true });
    ['click', 'input', 'change'].forEach((ev) => document.addEventListener(ev, later));
    document.addEventListener('toggle', later, true);
    window.addEventListener('resize', later);
    // moving the focus with Tab can pull a page half into view: settle on the page that holds the focus
    main.addEventListener('focusin', (e) => {
      if (!on || !cur() || !cur().contains(e.target)) return;
      requestAnimationFrame(() => { const at = Math.round(cur().scrollLeft / step()); if (at !== n || cur().scrollLeft % step()) { n = at; refresh(); } });
    });
  }
  window.Pager = { init, mount, show, refresh: later, kept: () => on && returned, forget: () => setState(null), get on() { return on; },
    // for tools/pagecheck.mjs
    get at() { return { route: key, i, n, pages, sheets: sheets.length, sheet: cur() }; }, open: (k) => { i = k; n = 0; refresh(); } };
})();
