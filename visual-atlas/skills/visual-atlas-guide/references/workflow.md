# Workflow — from a topic to a published guide

Follow the phases in order. Each phase ends with a gate; do not start the next phase until the gate passes.
Bash paths are relative to the atlas root, `visual-atlas/` (the folder containing `index.html`, `guides/` and `README.md`). Run them from that directory. Git commands run from the ai-lab checkout. The live site is https://phaethix.github.io/ai-lab/ — Pages publishes `visual-atlas/` as the site root.

```
Phase 1 Research ─► fact sheet (every number sourced)
Phase 2 Spec     ─► scene table (6–8 rows: copy, visuals, parameter, readouts)
Phase 3 Build    ─► guides/<slug>/index.html  (template or parts)   gate: lint-guide.js
Phase 4 Visual QA─► screenshots × 5 viewports, fix defects           gate: all screenshots clean
Phase 5 Interact.─► run-checks.js structure + per-guide checks       gate: 0 failures, no console errors
Phase 6 Publish  ─► landing card, README, commit, push, Pages check  gate: live URLs 200 + smoke test
Phase 7 Log      ─► memory / README accuracy notes
```

---

## Phase 0 — Environment

- **Node ≥ 22** (global `fetch` + `WebSocket` are used by the CDP scripts), **Python 3** (optional helpers), **Chrome/Chromium/Edge** installed.
  `shot.js` / `run-checks.js` auto-detect Chrome on Windows/macOS/Linux; override with `--chrome <path>` or `CHROME_PATH`.
- **GitHub CLI** authenticated (`gh auth status`). If a proxy is required for GitHub, pass it per command instead of changing global config:
  `git -c http.proxy="$https_proxy" -c https.proxy="$https_proxy" -c credential.helper= -c credential.helper='!gh auth git-credential' push origin main`
  and use `gh api` for Pages status (`gh api repos/phaethix/ai-lab/pages --jq '{status,html_url}'`).
- Keep the repository checkout clean; do work in a temp folder for scratch files (`parts/`, screenshots) and never commit them.
- `visual-atlas/` contains the atlas landing page; guides live in `guides/<slug>/index.html`.

---

## Phase 1 — Research & fact sheet (never skip)

Accuracy is the product. A beautiful scene with a wrong number is worse than no scene.

1. **Collect** with 2–3 targeted searches per concept (Wikipedia for the canonical statement, a primary/authoritative source for the number:
   PDG for particle data, NASA/ESA for astronomy, NIST/CODATA for constants, original papers for classic experiments, Britannica/大学教材 for definitions).
2. **Cross-check every number that will appear on screen** against at least two independent sources; prefer the primary one when they disagree.
3. **Fix the precision now**: store the full-precision constant (e.g. muon lifetime `2.1969811 μs`, `c = 299792.458 km/s`, `GM☉/c² = 1.4766 km` → `rₛ = 2.953 km`)
   and decide the display rounding (`34.8 μs`, `15.82`, `0.63 km`). Display rounding must be derivable from the constant in code, not typed by hand.
4. **Write the fact sheet** before designing scenes:

```markdown
| # | Quantity | Value used in code | Display | Source A | Source B | Check |
|---|----------|--------------------|---------|----------|----------|-------|
| 1 | muon mean lifetime | MU_TAU = 2.1969811 μs | 2.20 μs | PDG | Wikipedia | ✓ |
| 2 | γ at β=0.998 | 1/sqrt(1-0.998²) = 15.82 | 15.82 | computed | … | ✓ |
```

5. **List the classic pitfalls** for the topic (e.g. relativity: "which frame?", "relativity of simultaneity", "gravitational vs kinematic time dilation sign")
   and make sure at least one scene addresses each, or the aside mentions it.
6. **Gate**: every constant in `SCENES`/`drawScene*`/`setText` traces back to a row of the fact sheet.

---

## Phase 2 — Content spec (scene table)

Design 6–8 scenes (7 is the sweet spot; 6–8 chapters ≈ 3 minutes). One scene = one concept + one manipulable parameter + one visual metaphor.

| # | key | nav | eyebrow | title (with `.hl`) | accent | lead (≤110 chars) | stats (ids) | formula card | aside | duration | visual | parameter (control, range, auto sweep) | readouts (ids) |
|---|-----|-----|---------|--------------------|--------|-------------------|-------------|--------------|-------|----------|--------|----------------------------------------|----------------|

Rules of thumb learned from the two published guides:

- Open with the most familiar object (a light clock, a tesseract) and end with the most spectacular (a black hole).
- Order by conceptual dependency, not by historical chronology; put one **HUD-less "breathing" scene** in the middle (pure observation, no controls).
- A scene with a **frame toggle** (segmented control) is worth two static scenes: let the reader switch reference frames / modes and watch the same quantity stay consistent.
- A scene with a **log-scale slider** (e.g. mass 0.1 g → 1 kg) communicates orders of magnitude better than any table.
- Give every live number a stable DOM id (`f0Beta`, `f2Life` …) and update it in `drawSceneN` with `setText()`; never compute display strings in HTML only.
- Decide the auto sweep: which parameter oscillates (period 14–22 s) and which segmented control cycles (every 5–6 s).
- Gate: the table is complete enough that writing `SCENES[]` is transcription, not invention.

---

## Phase 3 — Build

### Option A — start from the template (recommended)

```bash
cp skills/visual-atlas-guide/assets/guide-template.html guides/<slug>/index.html
```

Then edit only, in this order:

1. `<title>`, `<meta name="description">`, brand text + mark, `aria-label`s.
2. `#chapterNav` buttons (one per scene, `data-scene="0..n-1"`), `#stageDock` `.scene-ui` blocks (omit blocks for HUD-less scenes).
3. `SCENES[]` — copy, `facts` HTML with live ids, `accent`, `duration`.
4. `state` + `eff*()` + `freezeParams()` + `syncHUD()` cases + `drawSceneN(c, t, b)` + `draw()` switch + URL param parsing at the bottom.
5. Keep the engine (helpers, layout, navigation, tick, events) untouched. If you must change the engine, change the template too.

### Option B — assemble from parts (used for large guides)

Write `part1.html` (head + CSS + DOM), `part2.js` … `partN.js` in a temp folder and concatenate into the single HTML file with a tiny Python/Node script.
Replace one scene by editing only its part file, then rebuild. Always run a syntax check after every rebuild:

```bash
node -e "const fs=require('fs');const h=fs.readFileSync('guides/<slug>/index.html','utf8');const m=h.match(/<script>([\s\S]*?)<\/script>/);new Function(m[1]);console.log('JS syntax OK')"
```

### Scene function contract

```js
function drawSceneN(c, t, b) {      // c: 2D context, t: sceneTime (s), b: {x,y,w,h} stage rect
  const v = effX();                 // effective parameter (auto or manual)
  setText('fNValue', …);            // update live readouts every frame (cheap, cached by setText)
  panel(c, b.x, b.y, b.w, b.h, {r: 18});
  … draw only inside b …
}
```

- Deterministic: the same `t` must always produce the same frame (no `Math.random()`; pre-generate random samples once, e.g. an array of lifetimes).
- No DOM reads in draw loops (except cached `layout`), no allocations that grow with `t`.
- Guard against extreme slider values (β→0, β→0.999, r→1.05 rₛ): clamp, avoid `0/0`, `log(0)`, division by `1−β²`.
- Format numbers through helpers (`sci`, `fmtKm`, `toFixed`) so 1 g → `9.0×10¹³ J` never renders as `90000000000000`.

### Gate

```bash
node skills/visual-atlas-guide/scripts/lint-guide.js guides/<slug>/index.html   # exit 0
```

---

## Phase 4 — Visual QA loop (screenshots)

Screenshots are cheap; blind spots are expensive. Take screenshots, **look at every one**, fix, re-shoot.

Viewport matrix (minimum):

| Name | Size | `--mobile` | What it catches |
|---|---|---|---|
| Desktop | 1440×900 | 0 | overall composition, stage proportions |
| Laptop | 1366×768 | 0 | desktop-short media query (`vh ≤ 820`) |
| Tablet | 1024×768 | 0 | edge of desktop layout / HUD width |
| Phone | 375×667 | 1 | mobile flow, tiny stage height (`vh ≤ 700` hides formula card) |
| Phone tall | 390×844 | 1 | mobile with roomier stage |
| Landscape phone | 844×390 | 1 | compact side-by-side layout (`vh ≤ 560 && vw ≥ 640`) |

Commands (deep links freeze a representative moment of the scene):

```bash
S=skills/visual-atlas-guide/scripts
node $S/shot.js --url guides/<slug>/index.html --w 1440 --h 900 --q "scene=2&t=3&paused=1&manual=1&frame2=earth" --shot /tmp/s2_d.png
node $S/shot.js --url guides/<slug>/index.html --w 375  --h 667 --mobile 1 --q "scene=2&t=3&paused=1&manual=1&frame2=muon" --shot /tmp/s2_m.png
```

`shot.js` prints `METRICS` (viewport / scroll width — `sw > iw` means horizontal overflow) and console errors, and exits non-zero on errors.
Shoot each scene at least once on desktop and once on the phone (and compact for scenes with dense HUDs); check the **second state** of
frame toggles / presets (earth vs muon, earth vs M87*) because geometry changes with the mode.

While looking at a screenshot, ask in this order:

1. Does the drawing sit inside the stage panel with breathing room? (clipping, elements touching panel edges)
2. Do any labels collide with each other, with symbols, with the panel border, or with the HUD?
3. Is anything unreadable at this size (font < 9 px, dim colour on dark, overlapping glow)?
4. Does the picture match the copy numbers in the left column (same value, same rounding)?
5. Does the composition look intentional (centred / aligned / balanced), not accidental?

Fix, rebuild, re-shoot the same frame. Record recurring defects in `checklist.md`.

### Gate
Every scene × desktop + phone (and compact where dense) has been looked at after the **last** code change; `NO_CONSOLE_ERRORS` everywhere.

---

## Phase 5 — Interaction QA (headless checks)

Two layers: the built-in STRUCTURE suite (same for all guides) and guide-specific checks (assert the numbers).

```bash
S=skills/visual-atlas-guide/scripts
G=guides/<slug>/index.html
node $S/run-checks.js --url $G --w 1440 --h 900
node $S/run-checks.js --url $G --w 1024 --h 768
node $S/run-checks.js --url $G --w 375  --h 667 --mobile 1
node $S/run-checks.js --url $G --w 844  --h 390 --mobile 1
node $S/run-checks.js --url $G --checks guides/<slug>/tests.js --w 1440 --h 900
```

`tests.js` is a function body (see `assets/checks.example.js` for the template, `guides/relativity/tests.js` for a full-size 53-assertion example) using `nav(i)`, `setRange(control, value)`, `seg(control, value)`,
`txt(id)`, `key()`, `ok(name, cond, info)`. Assert **exact display strings** (e.g. `txt('f2Life') === '2.20 μs'`), because
they are what the reader sees; when an assertion fails, first recompute by hand — sometimes the expectation is wrong, sometimes the code is.
Cover: each slider at 2–3 values (min, default, max), each segmented option, one HUD-less scene, one boundary value (β = 0.999, r = 1.05 rₛ).

Also verify the dynamic behaviours the structure suite cannot see:

```bash
# auto-advance: start near the end of the last scene and confirm wrap to scene 00
node $S/shot.js --url $G --q "scene=6&t=25.6" --wait 600 \
  --eval "(async()=>{const a=document.getElementById('nowIndex').textContent;await new Promise(r=>setTimeout(r,1700));return a+' -> '+document.getElementById('nowIndex').textContent})()"
# deep links: open a scene with parameters and confirm the initial state
node $S/shot.js --url $G --q "scene=2&frame2=muon&beta2=0.9&manual=1&paused=1" --eval "document.getElementById('f2Life').textContent"
```

### Gate
`RESULT: all N checks passed` at all four viewports, auto-advance wraps, deep links reproduce the state, `NO_CONSOLE_ERRORS`.

---

## Phase 6 — Publish

1. **Landing card** — add one `.card` in `index.html` under `#math`, `#physics`, or a new field. Link that field from the top nav. Topics beyond AI, 算法, 系统设计, 数学 and 物理 go in the `更多` menu (`.nav-menu`); the menu stays hidden while it has no links. Do not add empty placeholder cards or usage copy.

```html
<a class="card" href="guides/<slug>/">
  <div class="card-thumb">
    <span class="card-no">03 / FIELD</span><span class="card-tag">N 章 · 约 3 分钟</span>
    <svg viewBox="0 0 200 160" fill="none" aria-hidden="true">…small motif, 1–2 CSS animations…</svg>
  </div>
  <div class="card-body">
    <div class="card-kicker">领域 · 子领域</div>
    <h3>标题</h3>
    <p>两句话：它回答什么问题 + 你能亲手玩什么。</p>
    <div class="chips"><span>章 1</span>…<span>章 6</span></div>
    <div class="card-foot"><span class="meta">KEYWORDS · N SCENES</span><span class="open">打开指南 →</span></div>
  </div>
</a>
```

2. **README** — add a row to the guides table, a short section describing the scenes (table of scenes for physics-style guides),
   and add the new constants to *Accuracy notes*.
3. **Commit** one coherent change per guide:

```bash
# from the ai-lab checkout
git add visual-atlas/guides/<slug> visual-atlas/index.html visual-atlas/README.md
git commit -m "Add <topic> guide: N scenes, checks and landing card"
git push origin main
```

4. **Verify Pages** — build is asynchronous (tens of seconds; the first build after a repo rename or a large commit can show `errored`
   and then succeed on the next commit, so check the build list, not only the status field):

```bash
gh api repos/phaethix/ai-lab/pages/builds --jq '.[0:3][] | {status, commit: (.commit[0:7]), error: (.error.message // "")}'
for u in "https://phaethix.github.io/ai-lab/" "https://phaethix.github.io/ai-lab/guides/<slug>/"; do
  curl -s -o /dev/null -w "%{http_code} $u\n" --max-time 25 "$u"; done
```

5. **Live smoke test** — load the deployed page in headless Chrome and confirm title / links / console:

```bash
node $S/shot.js --url "https://phaethix.github.io/ai-lab/guides/<slug>/" --q "scene=0&t=2" --shot /tmp/live.png --wait 2500
```

6. **Gate**: live URL returns 200, `<title>` and the back-link `../../` are present in the served HTML, the smoke screenshot is clean.

---

## Phase 7 — Bookkeeping

- Append a short note to the workspace memory log: what was built, key constants, test counts, repo state, anything non-obvious.
- If the build revealed a new failure mode or a better convention, update `references/checklist.md`, `references/design-system.md`
  and — when the engine changed — `assets/guide-template.html`, then re-run lint + structure checks on the template.
- When adding a new field, put it in the matching landing section (AI, 算法, 系统设计, or 其他) and update the README scope sentence.
