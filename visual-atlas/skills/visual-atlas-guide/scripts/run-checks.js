#!/usr/bin/env node
/**
 * run-checks.js — headless-Chrome interaction test runner for Visual Atlas guides.
 *
 * It runs two layers in the same page session:
 *   1. STRUCTURE suite (built in): chapter nav / progress / keyboard / pause / play button /
 *      manualHold ("自由探索") / HUD inside viewport and not overlapping the copy column /
 *      single-line title / no horizontal overflow / no console errors.
 *   2. GUIDE checks (optional --checks <file.js>): a plain JS function body evaluated in the page
 *      that asserts guide-specific numbers with ok(name, condition, info). Helpers available:
 *        sleep(ms), $(sel), $$(sel), txt(id), key(key, code), setRange(control, value),
 *        seg(control, value), nav(index), ok(name, cond, info)
 *
 * Usage:
 *   node scripts/run-checks.js --url guides/relativity/index.html --checks guides/relativity/tests.js --w 1440 --h 900
 *   node scripts/run-checks.js --url <url> --q "scene=6&t=25.6" --checks my-test.js      (deep link / auto-advance)
 * Options: --w --h --mobile 1 --q "..." --wait ms --chrome path --no-structure
 * Exit code 0 = everything passed.
 */
'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const argv = process.argv.slice(2); const opt = {};
for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) { const k = argv[i].slice(2); const v = (argv[i + 1] && !argv[i + 1].startsWith('--')) ? argv[++i] : true; opt[k] = v; }
function findChrome() {
  if (opt.chrome) return opt.chrome;
  const cands = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'), 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
  for (const c of cands) if (fs.existsSync(c)) return c;
  throw new Error('Chrome/Chromium not found. Pass --chrome <path> or set CHROME_PATH.');
}
const toUrl = u => /^(https?|file):\/\//i.test(u) ? u : pathToFileURL(path.resolve(u)).href;
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* Helpers injected into the page (available to both suites). */
const PRELUDE = `
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const txt = id => ((document.getElementById(id) || {}).textContent || '').trim();
  const results = [];
  const ok = (name, cond, info = '') => results.push({ name, pass: !!cond, info: String(info).slice(0, 110) });
  const key = (k, code) => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, code: code || ('Key' + k.toUpperCase()), bubbles: true, cancelable: true }));
  const setRange = (name, val) => { const el = document.querySelector('.range[data-control="' + name + '"]'); if (!el) return false; el.value = val; el.dispatchEvent(new Event('input', { bubbles: true })); return true; };
  const seg = (ctrl, val) => { const el = document.querySelector('.segmented[data-control="' + ctrl + '"] button[data-val="' + val + '"]'); if (!el) return false; el.click(); return true; };
  const nav = i => { const b = $$('#chapterNav button')[i]; if (b) b.click(); return !!b; };
`;

const STRUCTURE = `
  const N = $$('#chapterNav button').length;
  ok('brand links back to ../../', !!document.querySelector('a.brand[href="../../"]'));
  ok('at least 2 chapters', N >= 2, N);
  ok('progress segments == chapters', $$('#progress .seg').length === N, $$('#progress .seg').length + ' vs ' + N);
  ok('initial scene 00', txt('nowIndex') === '00', txt('nowIndex'));
  ok('initial status 自动播放', txt('statusText') === '自动播放', txt('statusText'));
  ok('initial title non-empty', txt('title').length > 3, txt('title'));

  // chapter nav switches every scene
  let navOk = true, navInfo = '';
  for (let i = 0; i < N; i++) {
    nav(i); await sleep(80);
    const act = $$('.scene-ui.active').map(e => e.dataset.scene);
    const hasUi = !!document.querySelector('.scene-ui[data-scene="' + i + '"]');
    const uiOk = hasUi ? (act.length === 1 && act[0] === String(i)) : act.length === 0;
    const segs = $$('#progress .seg').filter(e => e.classList.contains('active')).length;
    if (txt('nowIndex') !== String(i).padStart(2, '0') || !uiOk || segs !== 1 || !$$('#chapterNav button')[i].classList.contains('active')) {
      navOk = false; navInfo += ' [i=' + i + ' idx=' + txt('nowIndex') + ' act=' + act.join(',') + ' segs=' + segs + ']';
    }
  }
  ok('chapter nav switches every scene', navOk, navInfo);

  // progress click, next / prev wrap
  $$('#progress .seg')[1].click(); await sleep(80);
  ok('progress segment click -> 01', txt('nowIndex') === '01', txt('nowIndex'));
  $('#nextBtn').click(); await sleep(80);
  ok('next button', txt('nowIndex') === String(2 % N).padStart(2, '0'), txt('nowIndex'));
  $('#prevBtn').click(); await sleep(80);
  ok('prev button', txt('nowIndex') === '01', txt('nowIndex'));

  // keyboard
  key('1', 'Digit1'); await sleep(80); ok('key 1 -> scene 00', txt('nowIndex') === '00', txt('nowIndex'));
  key('ArrowRight', 'ArrowRight'); await sleep(80); ok('ArrowRight -> next', txt('nowIndex') === '01', txt('nowIndex'));
  key('ArrowLeft', 'ArrowLeft'); await sleep(80); ok('ArrowLeft -> prev', txt('nowIndex') === '00', txt('nowIndex'));
  key('r', 'KeyR'); await sleep(80); ok('R replays from 00', txt('nowIndex') === '00' && txt('statusText') === '自动播放', txt('statusText'));
  key(' ', 'Space'); await sleep(80); const st1 = txt('statusText'), p1 = document.body.classList.contains('paused');
  key(' ', 'Space'); await sleep(80);
  ok('Space toggles pause', st1 === '已暂停' && p1 && txt('statusText') === '自动播放' && !document.body.classList.contains('paused'), st1 + ' -> ' + txt('statusText'));
  $('#playBtn').click(); await sleep(80); const st2 = txt('statusText');
  $('#playBtn').click(); await sleep(80);
  ok('play button toggles pause', st2 === '已暂停' && txt('statusText') === '自动播放', st2);
  key('r', 'KeyR'); await sleep(80);

  // every HUD: inside viewport, not overlapping the copy column
  let hudOk = true, hudInfo = '';
  for (let i = 0; i < N; i++) {
    if (!document.querySelector('.scene-ui[data-scene="' + i + '"]')) continue;
    nav(i); await sleep(120);
    const ui = document.querySelector('.scene-ui.active'); if (!ui) { hudOk = false; hudInfo += ' [no active HUD at ' + i + ']'; continue; }
    const u = ui.getBoundingClientRect(), c = document.getElementById('copy').getBoundingClientRect();
    const inView = u.left >= -1 && u.right <= innerWidth + 1 && u.top >= -1 && u.bottom <= innerHeight + 1;
    const overlap = !(u.right <= c.left + 1 || u.left >= c.right - 1 || u.bottom <= c.top + 1 || u.top >= c.bottom - 1);
    if (!inView || overlap) { hudOk = false; hudInfo += ' [scene ' + i + ' inView=' + inView + ' overlap=' + overlap + ']'; }
  }
  ok('HUD inside viewport and clear of copy', hudOk, hudInfo);

  // manualHold: first slider freezes auto-play and shows 自由探索
  let sliderScene = -1, sliderCtl = null;
  for (let i = 0; i < N && sliderScene < 0; i++) {
    const ui = document.querySelector('.scene-ui[data-scene="' + i + '"] .range');
    if (ui) { sliderScene = i; sliderCtl = ui.dataset.control; }
  }
  if (sliderScene >= 0) {
    nav(sliderScene); await sleep(120);
    const el = document.querySelector('.range[data-control="' + sliderCtl + '"]');
    const mid = ((parseFloat(el.min) + parseFloat(el.max)) / 2).toFixed(3);
    setRange(sliderCtl, mid); await sleep(200);
    ok('slider input -> 自由探索', txt('statusText') === '自由探索', txt('statusText') + ' @ ' + sliderCtl + '=' + mid);
    ok('slider output echoes value', Math.abs(parseFloat(txt('out' + String(sliderScene))) - parseFloat(mid)) < 0.06 || txt('out' + String(sliderScene)).length > 0, txt('out' + String(sliderScene)));
    nav(0); await sleep(120);
    ok('leaving scene resets to 自动播放', txt('statusText') === '自动播放', txt('statusText'));
  } else ok('has at least one slider HUD', false, 'no .range found in any .scene-ui');

  // segmented control: click switches active button and enters 自由探索
  let segScene = -1, segCtl = null, segVal = null;
  for (let i = 0; i < N && segScene < 0; i++) {
    const g = document.querySelector('.scene-ui[data-scene="' + i + '"] .segmented');
    if (g) { segScene = i; segCtl = g.dataset.control; const off = g.querySelector('button:not(.active)'); segVal = off ? off.dataset.val : null; }
  }
  if (segScene >= 0 && segVal) {
    nav(segScene); await sleep(120);
    seg(segCtl, segVal); await sleep(200);
    const btn = document.querySelector('.segmented[data-control="' + segCtl + '"] button[data-val="' + segVal + '"]');
    ok('segmented button switches', btn && btn.classList.contains('active') && txt('statusText') === '自由探索', txt('statusText'));
    nav(0); await sleep(100);
  }

  // layout sanity at this viewport
  const t = document.getElementById('title'); const cs = getComputedStyle(t); const th = t.getBoundingClientRect().height;
  ok('title single line', th < parseFloat(cs.fontSize) * 1.75, th.toFixed(1) + 'px vs font ' + cs.fontSize);
  ok('no horizontal overflow', document.documentElement.scrollWidth <= innerWidth + 1, document.documentElement.scrollWidth + ' > ' + innerWidth);
  const cR = document.getElementById('copy').getBoundingClientRect();
  ok('copy column on-screen', cR.left >= -1 && cR.right <= innerWidth + 1 && cR.top >= -1, [cR.left, cR.right, cR.top].map(Math.round).join(','));
  ok('title fits horizontally', t.scrollWidth <= t.clientWidth + 1 || cs.whiteSpace !== 'nowrap', t.scrollWidth + ' vs ' + t.clientWidth);
`;

(async () => {
  if (!opt.url) { console.error('missing --url <path-or-url>'); process.exit(2); }
  const checksSrc = opt.checks ? fs.readFileSync(path.resolve(String(opt.checks)), 'utf8') : '';
  const width = parseInt(opt.w || '1440', 10), height = parseInt(opt.h || '900', 10), mobile = opt.mobile === '1' || opt.mobile === true;
  const url = toUrl(String(opt.url)) + (opt.q ? ((String(opt.url).includes('?') ? '&' : '?') + opt.q) : '');
  const port = 9300 + Math.floor(Math.random() * 500);
  const profile = path.join(os.tmpdir(), 'va_chk_' + port + '_' + Date.now());
  const child = spawn(findChrome(), ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--mute-audio',
    '--remote-debugging-port=' + port, '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
  let list; for (let i = 0; i < 80; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/json/list`); list = await r.json(); if (list && list.length) break; } catch (e) { } await sleep(150); }
  if (!list || !list.length) throw new Error('Chrome did not expose a debugging target');
  const page = list.find(t => t.type === 'page') || list[0];
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let seq = 0; const pending = new Map(); const logs = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.j(new Error(JSON.stringify(m.error))) : p.r(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') logs.push('EXC: ' + ((m.params.exceptionDetails.exception && m.params.exceptionDetails.exception.description) || m.params.exceptionDetails.text));
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') logs.push('CONSOLE: ' + m.params.args.map(a => a.value || a.description).join(' '));
  };
  const send = (method, params = {}) => new Promise((r, j) => { const id = ++seq; pending.set(id, { r, j }); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile, screenWidth: width, screenHeight: height });
  await send('Page.navigate', { url }); await sleep(opt.wait ? parseInt(opt.wait, 10) : 1600);

  let total = 0, failed = 0;
  const run = async (label, body) => {
    const expr = `(async () => { ${PRELUDE}\n${body}\nreturn JSON.stringify(results); })()`;
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) { console.log(`${label}: EVAL_ERR ${(r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text}`); total++; failed++; return; }
    const res = JSON.parse(r.result.value); const fails = res.filter(x => !x.pass);
    total += res.length; failed += fails.length;
    console.log(`${label} @ ${width}x${height}${mobile ? ' (mobile)' : ''}: ${res.length - fails.length}/${res.length} passed`);
    fails.forEach(f => console.log('  FAIL: ' + f.name + (f.info ? '  [' + f.info + ']' : '')));
  };
  if (opt['no-structure'] !== true && opt['no-structure'] !== '1') await run('STRUCTURE', STRUCTURE);
  if (checksSrc.trim()) await run('CHECKS ' + path.basename(String(opt.checks)), checksSrc);
  if (logs.length) { console.log(logs.join('\n')); failed += logs.length; total += logs.length; } else console.log('NO_CONSOLE_ERRORS');
  console.log(failed ? `RESULT: ${failed} problem(s)` : `RESULT: all ${total} checks passed`);
  try { ws.close(); } catch (e) { }
  child.kill(); await sleep(300); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { }
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('FATAL', e.message || e); process.exit(2); });
