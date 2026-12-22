#!/usr/bin/env node
// 한 쪽씩 보기 검사: 분야의 모든 화면을 열어 장(sheet)마다 쪽 밖으로 나간 것 · 안쪽 스크롤 · 빈 쪽 · 너무 작게 줄인 수식을 찾는다.
// 풀이 · 접힌 설명은 닫힌 채로 한 번, 모두 펼친 채로 한 번 본다. 메인 화면(home)은 스크롤이 있으므로 보지 않는다.
// 사용법: node tools/pagecheck.mjs <분야> [너비x높이 …]     먼저 tools/build.sh. 문제가 없으면 종료코드 0
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const [field, ...sizes] = process.argv.slice(2);
const SIZES = (sizes.length ? sizes : ['360x600', '800x360', '1100x650', '1560x830']).map((s) => s.split('x').map(Number));
const root = path.resolve(import.meta.dirname, '..');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- 화면 안에서 도는 부분 ----
async function inPage(routes) {
  const out = [], zooms = [], stray = []; let nSheets = 0, nPages = 0;
  const frame = () => new Promise((r) => setTimeout(r, 0));
  const look = (route, state) => {
    const { sheet: s, pages, i } = Pager.at;
    const box = s.getBoundingClientRect(), W = box.width, step = W + 64, left = box.left - s.scrollLeft;
    const at = `${route} · 장 ${i + 1}${s.id ? ` #${s.id}` : ''}${state}`;
    const used = new Array(pages).fill(0);
    const bad = new Set();
    // the page itself must stand between the bars, not under them
    const top = Math.max(0, ...['.site-header', '#tabs', '.exam-bar'].map((q) => document.querySelector(q)).filter((e) => e && e.offsetHeight).map((e) => e.getBoundingClientRect().bottom));
    const foot = document.querySelector('.pager').getBoundingClientRect().top;
    if (box.top < top - 1 || box.bottom > foot + 1) bad.add(`막대에 가림 위 ${Math.round(top - box.top)}px · 아래 ${Math.round(box.bottom - foot)}px`);
    for (const e of s.querySelectorAll('*')) {
      if (e.closest('.katex-mathml, svg *') || (e.closest('.katex-html') && !e.matches('.base')) || !e.checkVisibility({ visibilityProperty: true })) continue;
      const cs = e.matches('.base') ? null : getComputedStyle(e);
      if (cs && cs.position === 'absolute' && e.matches('.sr-only')) continue;
      const name = `${e.tagName.toLowerCase()}.${String(e.className.baseVal ?? e.className).split(' ')[0]} “${e.textContent.trim().slice(0, 24)}”`;
      if (cs && cs.overflow !== 'visible' && !e.matches('svg, textarea, input, select, canvas') && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)) bad.add(`안쪽 스크롤 ${name}`);
      for (const r of e.getClientRects()) {
        if (!r.width || !r.height) continue;
        const c = Math.floor((r.left - left + 2) / step);
        if (c >= 0 && c < pages) used[c] = Math.max(used[c], (r.bottom - box.top) / box.height);
        if (r.right > left + c * step + W + 2) bad.add(`옆으로 넘침 ${Math.round(r.right - left - c * step - W)}px ${name}`);
        if (r.bottom > box.bottom + 2 || r.top < box.top - 2) bad.add(`아래로 넘침 ${Math.round(r.bottom - box.bottom)}px ${name}`);
      }
      if (e.style && e.style.zoom && +e.style.zoom < 0.7) zooms.push(`${(+e.style.zoom).toFixed(2)} ${at} ${name}`);
    }
    used.forEach((u, k) => { if (!u) bad.add(`빈 쪽 ${k + 1}/${pages}`); });
    if (pages > 1 && used[pages - 1] < 0.12) stray.push(`${at} ${pages}쪽 ${used[pages - 1].toFixed(2)} “${[...s.querySelectorAll('*')].filter((e) => !e.children.length && e.getClientRects().length && e.getClientRects()[0].left > left + (pages - 1) * step - 5 && !e.closest('.katex-mathml')).map((e) => e.textContent.trim()).join(' ').slice(0, 60)}”`);
    [...bad].slice(0, 3).forEach((b) => out.push(`${at}: ${b}`));
    nSheets++; nPages += pages;
  };
  for (const route of routes) {
    // the exam pages open only through their buttons
    const press = { 'exam-live': 'exam-start', result: 'exam-submit' }[route];
    if (press) {
      const b = document.querySelector(`[data-act="${press}"]`);
      if (!b) continue;
      b.click(); document.querySelector('[data-act="modal-ok"]').click();
    } else location.hash = route;
    for (let t = 0; t < 400 && !(press === 'exam-submit' ? /^result-/ : { test: (r) => r === route }).test(Pager.at.route); t++) await frame();
    if (Pager.at.route !== route && !/^result-/.test(Pager.at.route)) { out.push(`${route}: 화면이 열리지 않음`); continue; }
    if (document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1) out.push(`${route}: 화면 전체가 스크롤됨`);
    for (let k = 0; k < Pager.at.sheets; k++) {
      Pager.open(k);
      if (Pager.at.sheet.querySelector('.sim')) { await new Promise((r) => setTimeout(r, 60)); Pager.open(k); }
      look(route, '');
      const s = Pager.at.sheet;
      const closed = [...s.querySelectorAll('details:not([open])')];
      closed.forEach((d) => { d.open = true; });
      const pid = s.matches('.problems > .prob') && s.dataset.pid;
      if (pid) {
        const mc = s.querySelector('.choice:not([disabled])'), num = s.querySelector('[data-role="num"]:not([readonly])');
        if (mc) mc.click();
        if (num) { num.value = '1'; num.dispatchEvent(new Event('input', { bubbles: true })); }
        const b = s.querySelector('[data-act="check"], [data-act="reveal"]'); if (b) b.click();
      }
      if (closed.length || pid) { Pager.open(k); [...Pager.at.sheet.querySelectorAll('details:not([open])')].forEach((d) => { d.open = true; }); Pager.open(k); look(route, ' (펼침)'); }
    }
  }
  return { out, zooms, stray, nSheets, nPages };
}

async function run([w, h]) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pagecheck-')), errors = [];
  const ch = spawn(process.env.CHROME || 'google-chrome-stable', ['--headless=new', '--no-first-run', '--mute-audio', '--allow-file-access-from-files', '--disable-ipc-flooding-protection', `--user-data-dir=${tmp}`, '--remote-debugging-port=0', 'about:blank'], { stdio: 'ignore' });
  try {
    let port; for (let i = 0; i < 100 && !port; i++) { await wait(100); try { port = fs.readFileSync(`${tmp}/DevToolsActivePort`, 'utf8').split('\n')[0]; } catch { /* starting */ } }
    const tabs = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json());
    const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
    let id = 0; const done = {};
    ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.id) done[m.id](m); if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text).slice(0, 200)); };
    const send = (method, params = {}) => new Promise((r) => { done[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
    const js = async (x) => { const m = await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true }); if (m.result.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description || 'eval'); return m.result.result.value; };
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); // 움직이는 도중을 재지 않게
    await send('Page.navigate', { url: `file://${encodeURI(root)}/${field}/index.html#review` });
    for (let i = 0; i < 100 && !(await js('!!window.__APP && document.readyState === "complete"')); i++) await wait(200);
    await js('document.fonts.ready.then(() => 1)');
    const routes = await js(`(() => { const A = __APP; return ['formulas','proofs','exams','exam-live','result','review', ...A.BOOKS.map((b) => b.key), ...(A.SIMS.length ? ['lab'] : []), ...(A.ATLAS ? ['atlas'] : []), ...A.CH.flatMap((c) => [c.id, c.id + '-practice', c.id + '-formulas', c.id + '-proofs']), ...A.PROOFS.map((p) => 'pf-' + p.pid)]; })()`);
    const sum = { out: [], zooms: [], stray: [], nSheets: 0, nPages: 0 };
    for (let k = 0; k < routes.length; k += 12) { const r = await js(`(${inPage})(${JSON.stringify(routes.slice(k, k + 12))})`); for (const f in sum) sum[f] = Array.isArray(sum[f]) ? sum[f].concat(r[f]) : sum[f] + r[f]; }
    return { w, h, ...sum, out: sum.out.concat(errors.map((e) => `JS 오류 ${e}`)) };
  } finally { ch.kill(); await wait(200); fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
}
let bad = 0;
for (const r of await Promise.all(SIZES.map(run))) {
  bad += r.out.length;
  console.log(`== ${field} ${r.w}x${r.h} · 장 ${r.nSheets} · 쪽 ${r.nPages} · 문제 ${r.out.length} · 0.7배 아래로 줄인 것 ${r.zooms.length} · 끝 쪽이 거의 빈 장 ${r.stray.length}`);
  r.out.slice(0, +process.env.MAX || 12).forEach((x) => console.log('  ' + x));
  if (process.env.STRAY) r.stray.slice(0, +process.env.STRAY).forEach((x) => console.log('  빈약 ' + x));
  if (process.env.ZOOM) r.zooms.sort().slice(0, +process.env.ZOOM).forEach((x) => console.log('  줄임 ' + x));
}
process.exit(bad ? 1 : 0);
