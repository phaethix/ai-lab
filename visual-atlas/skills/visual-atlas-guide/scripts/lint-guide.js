#!/usr/bin/env node
/**
 * lint-guide.js — static checks for a Visual Atlas guide (single HTML file).
 *
 * Usage:
 *   node scripts/lint-guide.js <path/to/guides/<slug>/index.html>
 *
 * Checks:
 *   - document shell (doctype, lang="zh-CN", viewport, title, description)
 *   - single-file purity: no external scripts/styles/images/fonts/@import
 *   - every inline <script> compiles (new Function)
 *   - required DOM hooks and the back-link to the atlas (href="../../")
 *   - single-screen layout contract (html,body overflow hidden)
 *   - at least two chapters in #chapterNav, matching data-scene indexes
 * Exit code 0 = all checks passed, 1 = at least one failure.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const file = process.argv[2];
if (!file) { console.error('usage: node scripts/lint-guide.js <guide.html>'); process.exit(2); }
const abs = path.resolve(file);
if (!fs.existsSync(abs)) { console.error('file not found: ' + abs); process.exit(2); }
const html = fs.readFileSync(abs, 'utf8');
const lines = html.split(/\r?\n/);
const lineOf = idx => html.slice(0, idx).split('\n').length;

const fails = [], warns = [];
const fail = (name, info = '') => fails.push({ name, info });
const warn = (name, info = '') => warns.push({ name, info });
const pass = [];

function check(name, cond, info = '') { if (cond) pass.push(name); else fail(name, info); }

/* ---------- 1. shell ---------- */
check('doctype html', /^<!DOCTYPE html>/i.test(html.trim()));
check('lang="zh-CN"', /<html[^>]*\slang="zh-CN"/i.test(html));
check('viewport meta', /<meta[^>]+name="viewport"[^>]+width=device-width/i.test(html));
const tm = html.match(/<title>([^<]*)<\/title>/i);
check('<title> present', !!(tm && tm[1].trim().length > 3), tm ? tm[1] : 'missing');
check('meta description', /<meta[^>]+name="description"[^>]+content="[^"]{20,}"/i.test(html));

/* ---------- 2. purity: no external resources ---------- */
const externalPatterns = [
  [/<script[^>]+\bsrc\s*=/i, '<script src=...>'],
  [/<link[^>]+rel=["']?stylesheet/i, '<link rel="stylesheet">'],
  [/<link[^>]+rel=["']?(preconnect|preload|dns-prefetch|icon)["']?[^>]*href=["']https?:/i, 'remote <link>'],
  [/@import\s+(url\()?["']?https?:/i, '@import of remote CSS'],
  [/url\(\s*["']?https?:\/\//i, 'url(http...) in CSS'],
  [/<img[^>]+src=["']https?:/i, 'remote <img>'],
  [/<iframe/i, '<iframe>'],
  [/<img[^>]+src=["'](?!data:)/i, '<img> pointing to a file (inline as SVG/canvas or data: URI instead)']
];
externalPatterns.forEach(([re, label]) => {
  const m = html.match(re);
  check('no ' + label, !m, m ? 'line ' + lineOf(m.index) : '');
});
// remote <a href> is allowed (e.g. GitHub link), but report for awareness
const remoteAnchors = (html.match(/<a[^>]+href=["']https?:/gi) || []).length;
if (remoteAnchors > 1) warn('remote anchors', remoteAnchors + ' external <a href> links (allowed, keep them few)');

/* ---------- 3. inline scripts compile ---------- */
const scriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
let m, scriptCount = 0, jsBytes = 0;
while ((m = scriptRe.exec(html))) {
  scriptCount++;
  jsBytes += m[1].length;
  try { new Function(m[1]); pass.push('inline script #' + scriptCount + ' compiles'); }
  catch (e) { fail('inline script #' + scriptCount + ' compiles', String(e.message).slice(0, 140)); }
}
check('has inline script', scriptCount > 0, scriptCount + ' found');
if (jsBytes < 4000) warn('inline script size', jsBytes + ' bytes — is this a real guide?');

/* ---------- 4. required DOM hooks ---------- */
const hooks = [
  ['stage canvas', /<canvas[^>]+id="stage"/],
  ['copy column', /id="copy"/],
  ['title', /<h1[^>]+id="title"/],
  ['chapter nav', /id="chapterNav"/],
  ['progress bar', /id="progress"/],
  ['play button', /id="playBtn"/],
  ['prev/next buttons', /id="prevBtn"[\s\S]*?id="nextBtn"/],
  ['now index/name', /id="nowIndex"[\s\S]*?id="nowName"/],
  ['stage dock', /id="stageDock"/],
  ['status text', /id="statusText"/],
  ['replay button', /id="replayBtn"/]
];
hooks.forEach(([name, re]) => check('hook: ' + name, re.test(html)));

// brand must be a link back to the atlas root
const brand = html.match(/<a[^>]+class="brand"[^>]*>|<div[^>]+class="brand"[^>]*>/);
check('brand is a link back to ../../', !!(brand && /^<a\b/.test(brand[0]) && /href="\.\.\/\.\.\/"/.test(brand[0])), brand ? brand[0].slice(0, 80) : 'no .brand element');
check('brand links to the atlas with title', /class="brand"[^>]*href="\.\.\/\.\.\/"|href="\.\.\/\.\.\/"[^>]*class="brand"/.test(html));

/* ---------- 5. single-screen layout contract ---------- */
check('html,body overflow hidden (single-screen)', /html\s*,\s*body\s*\{[^}]*overflow\s*:\s*hidden/i.test(html) || /html,body\{[^}]*overflow:hidden/i.test(html));
if (!/prefers-reduced-motion/.test(html)) warn('prefers-reduced-motion', 'not handled — recommended for the atlas landing page / CSS animations');

/* ---------- 6. chapters declared ---------- */
const nav = html.match(/<nav[^>]+id="chapterNav"[^>]*>([\s\S]*?)<\/nav>/);
if (nav) {
  const idx = [...nav[1].matchAll(/data-scene="(\d+)"/g)].map(x => Number(x[1]));
  check('chapter nav has >= 2 chapters', idx.length >= 2, idx.length + ' buttons');
  check('chapter indexes are 0..n-1', idx.every((v, i) => v === i), idx.join(','));
  const sceneBlock = html.match(/const SCENES\s*=\s*\[([\s\S]*?)\n\s*\];/);
  const sceneKeys = sceneBlock ? [...sceneBlock[1].matchAll(/^\s+key:\s*'([a-z0-9_-]+)'/gim)].map(x => x[1]) : [];
  if (sceneKeys.length) {
    check('SCENES count matches chapter nav', sceneKeys.length === idx.length, 'SCENES=' + sceneKeys.length + ' nav=' + idx.length);
    const uiCount = (html.match(/class="scene-ui hud" data-scene="/g) || []).length;
    check('HUD panels <= chapters (0 HUD allowed)', uiCount <= idx.length, uiCount + ' panels for ' + idx.length + ' chapters');
  } else warn('SCENES array not detected', 'could not count key: \'...\' entries inside const SCENES = [ ... ];');
} else fail('chapter nav block', 'no <nav id="chapterNav">');

/* ---------- 7. copy hygiene ---------- */
const titleBlock = html.match(/title:\s*'([^']*)'|title:\s*"([^"]*)"/g) || [];
const titlesWithBr = titleBlock.filter(t => /<br\s*\/?>/i.test(t));
check('no <br> inside scene titles', titlesWithBr.length === 0, titlesWithBr.slice(0, 2).join(' | '));
check('every scene declares a duration', (html.match(/duration:\s*\d+/g) || []).length >= 2, (html.match(/duration:\s*\d+/g) || []).length + ' durations');
check('every scene declares an accent', (html.match(/accent:\s*'#[0-9a-f]{6}'/gi) || []).length >= 2);

/* ---------- report ---------- */
const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`lint-guide: ${path.basename(path.dirname(abs))}/${path.basename(abs)}  (${kb} KB, ${lines.length} lines, ${scriptCount} inline script, ${jsBytes} B JS)`);
if (warns.length) warns.forEach(w => console.log('  WARN  ' + w.name + (w.info ? '  [' + w.info + ']' : '')));
if (fails.length) {
  fails.forEach(f => console.log('  FAIL  ' + f.name + (f.info ? '  [' + f.info + ']' : '')));
  console.log(`  ${pass.length} passed, ${fails.length} failed`);
  process.exit(1);
}
console.log(`  OK — ${pass.length} checks passed` + (warns.length ? `, ${warns.length} warning(s)` : ''));
process.exit(0);
