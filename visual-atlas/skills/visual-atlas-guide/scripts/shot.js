#!/usr/bin/env node
/**
 * shot.js — headless-Chrome screenshot + console-error probe for any URL (file:// or https://).
 * Zero dependencies: talks to Chrome over the DevTools protocol with Node's built-in WebSocket (Node >= 22).
 *
 * Usage:
 *   node scripts/shot.js --url <path-or-url> [options]
 *
 * Options:
 *   --url <path|url>   guide html path or full URL (required; path is converted to a file:// URL)
 *   --w <px>           viewport width  (default 1440)
 *   --h <px>           viewport height (default 900)
 *   --mobile 1         emulate a mobile viewport (default 0)
 *   --q "a=1&b=2"      query string appended to the URL (deep links: scene=2&t=3&paused=1&manual=1 ...)
 *   --wait <ms>        wait after navigation before evaluating (default 1600)
 *   --eval "<js>"      evaluate an expression in the page and print the result
 *   --scroll <px|bottom>  scroll the window before the screenshot (e.g. --scroll bottom for the landing page)
 *   --shot <file.png>  save a screenshot
 *   --chrome <path>    Chrome/Chromium/Edge executable (auto-detected by default)
 *
 * Prints: METRICS {...}, EVAL: ..., SHOT: path, then console errors or NO_CONSOLE_ERRORS.
 * Exit code 1 when console errors / exceptions were captured, 0 otherwise.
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
  const cands = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'
  ].filter(Boolean);
  for (const c of cands) if (fs.existsSync(c)) return c;
  throw new Error('Chrome/Chromium not found. Pass --chrome <path> or set CHROME_PATH.');
}
function toUrl(u) {
  if (/^(https?|file):\/\//i.test(u)) return u;
  return pathToFileURL(path.resolve(u)).href;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));
const width = parseInt(opt.w || '1440', 10), height = parseInt(opt.h || '900', 10), mobile = opt.mobile === '1' || opt.mobile === true;
const port = 9300 + Math.floor(Math.random() * 500);
const profile = path.join(os.tmpdir(), 'va_shot_' + port + '_' + Date.now());

(async () => {
  if (!opt.url) { console.error('missing --url <path-or-url>'); process.exit(2); }
  const url = toUrl(String(opt.url)) + (opt.q ? ((String(opt.url).includes('?') ? '&' : '?') + opt.q) : '');
  const chrome = findChrome();
  const child = spawn(chrome, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--mute-audio',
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
    else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') logs.push('LOG: ' + m.params.entry.text + ' ' + (m.params.entry.url || ''));
  };
  const send = (method, params = {}) => new Promise((r, j) => { const id = ++seq; pending.set(id, { r, j }); ws.send(JSON.stringify({ id, method, params })); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile, screenWidth: width, screenHeight: height });
  await send('Page.navigate', { url }); await sleep(opt.wait ? parseInt(opt.wait, 10) : 1600);
  if (opt.eval) {
    const r = await send('Runtime.evaluate', { expression: String(opt.eval), returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) console.log('EVAL_ERR:', (r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text);
    else console.log('EVAL:', typeof r.result.value === 'string' ? r.result.value : JSON.stringify(r.result.value));
    await sleep(250);
  }
  if (opt.scroll) {
    const expr = opt.scroll === 'bottom'
      ? "document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,document.documentElement.scrollHeight);window.scrollY+'/'+document.documentElement.scrollHeight"
      : `document.documentElement.style.scrollBehavior='auto';window.scrollTo(0,${parseInt(opt.scroll, 10)});window.scrollY`;
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true }); console.log('SCROLL:', r.result.value); await sleep(350);
  }
  const met = await send('Runtime.evaluate', { expression: `JSON.stringify({iw:innerWidth,ih:innerHeight,sw:document.documentElement.scrollWidth,bw:document.body.scrollWidth,sh:document.documentElement.scrollHeight})`, returnByValue: true });
  console.log('METRICS:', met.result.value);
  if (opt.shot) { const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true }); fs.writeFileSync(path.resolve(String(opt.shot)), Buffer.from(shot.data, 'base64')); console.log('SHOT:', path.resolve(String(opt.shot))); }
  console.log(logs.length ? logs.join('\n') : 'NO_CONSOLE_ERRORS');
  try { ws.close(); } catch (e) { }
  child.kill(); await sleep(300); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { }
  process.exit(logs.length ? 1 : 0);
})().catch(e => { console.error('FATAL', e.message || e); process.exit(2); });
