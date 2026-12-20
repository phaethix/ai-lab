---
name: visual-atlas-guide
description: Build, extend and publish a Visual Atlas field guide in phaethix/ai-lab at visual-atlas/. A guide is one self-contained Chinese HTML/Canvas file at visual-atlas/guides/SLUG/index.html; the landing page is visual-atlas/index.html. Live site https://phaethix.github.io/ai-lab/. Use when asked to add a topic guide, add or revise scenes, restyle a guide to the Visual Atlas design system, verify a guide with headless Chrome, or update the atlas landing page and README.
agent_created: true
---

# Visual Atlas Guide

Produce one more guide in the Visual Atlas collection: a single self-contained HTML file whose scenes auto-play like a short film, freeze into free exploration the moment the reader touches a slider, and explain a hard idea with verified numbers. The collection shares one shell (top bar, copy column, canvas stage, HUD dock, bottom bar, keyboard map, URL deep links) and one dark glass visual language.

## When to use

- "Add a guide about X" / "用同样可视化的方式展示 X" for any field (math, CS, biology, astronomy, economics …).
- "Add a scene / change a number / fix the layout in guides/<slug>/index.html".
- "Make it look like the relativity / fourth-dimension guide", "reuse the Visual Atlas style".
- "Push this guide to the repo / update the landing page / README".
- Reviewing or refactoring an existing guide against the house style.

## Repository map

The git repository is `phaethix/ai-lab`. The atlas root is `visual-atlas/`. Run the commands in this skill from `visual-atlas/`. Live site: https://phaethix.github.io/ai-lab/ — Pages publishes `visual-atlas/` as the site root.

```
visual-atlas/                       # atlas root
├── index.html                      # landing page: guide cards, stats, "接下来" list
├── README.md                       # live table, scene summaries, layout, how to add, accuracy notes
├── guides/
│   ├── fourth-dimension/index.html # legacy v1 engine (style reference only, do not copy controls from it)
│   └── relativity/index.html       # reference v2 engine, 7 scenes
└── skills/visual-atlas-guide/      # this skill (scripts, references, template)
```

A new guide is `guides/<slug>/index.html` (slug = lowercase-hyphen, e.g. `topology`, `turing`, `evolution`), plus one card in `index.html` and one row in `README.md`.

## Non-negotiables

1. **Single file, zero dependencies.** Inline CSS, JS and Canvas drawing. No external scripts, fonts, images, iframes or `@import`; icons are inline SVG, textures are `data:` URIs. It must work by double-clicking the file offline.
2. **Chinese copy, English meta only.** All reader-facing text is Simplified Chinese; the brand sub-line (`RELATIVITY · FIELD GUIDE`) and mono labels stay English.
3. **Accuracy before beauty.** Research first, cross-check every displayed number in two sources, keep full-precision constants in code and derive display rounding. If a number is wrong, the guide is wrong.
4. **6–8 scenes, 22–28 s each** (7 is typical). One concept per scene, one manipulable parameter (a slider or a 2–4 option segmented button), one HUD-less "breathing" scene somewhere in the middle.
5. **Shared shell, untouched engine.** Start from `assets/guide-template.html`; edit only copy, `SCENES[]`, `state`/`eff*()`/`freezeParams()`/`syncHUD()` cases, `drawSceneN()`, the HUD blocks and the boot parameters. Keep the top bar, copy slots, layout, keyboard map, status strings (`自动播放` / `已暂停` / `自由探索`) and URL parameters identical to the template.
6. **Brand links home.** The top-left brand is `<a class="brand" href="../../" title="返回 Visual Atlas">` (from `guides/<slug>/index.html` that is the atlas landing page) and the canvas carries an `aria-label`.
7. **Title is one line.** ≤ 12 CJK characters, no `<br>`, the surprising half wrapped in `<span class="hl">`. The eyebrow follows `NN · 领域 · 本幕概念`.
8. **Live numbers live in the DOM.** Every readout has an id (`f0Gamma`, `f2Life` …) and is written with `setText()` from `drawSceneN`; static `facts` HTML carries the same default values.
9. **Auto-play freezes on touch.** Slider/segment interaction calls `freezeParams()` and sets `manualHold = true`; `goToScene()` resets it. `eff*()` returns the frozen value in manual mode.
10. **Every stage size works.** Draw only inside `b = {x,y,w,h}`, derive sizes from `b.w`/`b.h` with `clamp()`, clip geometry that can overflow, and check desktop, tablet, phone and landscape-phone screenshots.
11. **Publish only after gates pass**: `lint-guide.js` → screenshots looked at → `run-checks.js` at four viewports → live Pages URL returns 200.

## Workflow

| Phase | Do | Gate |
|---|---|---|
| 1 Research | Search 2–3 sources per concept, cross-check every number, write the fact sheet (value in code, display rounding, source A/B) | every constant traces to the fact sheet |
| 2 Spec | Fill the scene table: key, nav, eyebrow, title, accent, lead, stats ids, formula, aside, duration, visual, parameter + auto sweep, readouts | table complete enough to transcribe |
| 3 Build | Copy `assets/guide-template.html` → `guides/<slug>/index.html`; rewrite copy, HUD, `SCENES`, `eff*()`, `drawSceneN` | `node scripts/lint-guide.js guides/<slug>/index.html` → OK |
| 4 Visual QA | `shot.js` at 1440×900, 1366×768, 1024×768, 375×667, 390×844, 844×390; look at every image; fix; re-shoot after the last change | no overlap/clipping, `NO_CONSOLE_ERRORS`, `sw ≤ iw` |
| 5 Interaction QA | `run-checks.js` (structure) at 4 viewports + guide `tests.js`; auto-advance wrap; deep links | `RESULT: all N checks passed` |
| 6 Publish | Add landing card, README row/section/accuracy notes, commit, push `main` on phaethix/ai-lab. Pages deploys `visual-atlas/` to https://phaethix.github.io/ai-lab/ | live URL 200 and clean |
| 7 Bookkeeping | Update workspace memory; fold new pitfalls into `references/checklist.md`; update template if the engine changed | — |

Detailed commands, viewport matrix, landing-card snippet and README structure: `references/workflow.md`.

## Starting a new guide

```bash
cp skills/visual-atlas-guide/assets/guide-template.html guides/<slug>/index.html
node skills/visual-atlas-guide/scripts/lint-guide.js guides/<slug>/index.html
node skills/visual-atlas-guide/scripts/run-checks.js --url guides/<slug>/index.html --checks skills/visual-atlas-guide/assets/checks.example.js
```

Then edit, in order: `<title>`/description/brand → `#chapterNav` buttons and `.scene-ui` HUD blocks → `SCENES[]` → `state` + `eff*()` + `freezeParams()` + `syncHUD()` cases + `drawSceneN()` + `draw()` switch + URL params → per-guide `guides/<slug>/tests.js` (copy `assets/checks.example.js`).

## Scene anatomy

```js
// SCENES[i]
{ key:'muon', nav:'μ 子', eyebrow:'02 · 狭义相对论 · 时间膨胀与长度收缩', accent:'#72f1d0',
  title:'高速的 μ 子，<span class="hl">为何能到地面</span>',
  lead:'…现象 + <span class="key">关键数字</span>…',          // 60–110 chars
  facts:`<div class="stats three">…id="f2Life"…</div>
         <div class="formula-card"><div class="formula-main">…</div><div class="formula-sub">…</div></div>`,
  aside:'…一句话点题…', duration:26 }

// auto vs manual value
function effBeta2() { return state.manualHold ? state.beta2 : 0.998; }

// draw: pure function of (t, b), updates readouts
function drawScene2(c, t, b) {
  const beta = clamp(effBeta2(), 0.5, 0.999);
  setText('f2Gamma', (1 / Math.sqrt(1 - beta * beta)).toFixed(2));
  panel(c, b.x, b.y, b.w, b.h, { r: 18 });
  …draw only inside b…
}
```

- HUD block: `<div class="scene-ui hud" data-scene="2">` containing `.range[data-control]` + `<output id="out2">`, or `.segmented[data-control]` with `button[data-val]`. Omit the block for a HUD-less scene.
- HUD cases in `syncHUD()`: `case 'beta2': v = effBeta2(); out = v.toFixed(3); break;` and `ctrl === 'frame2' ? effFrame2() : …` for segmented groups.
- Deep links: add `if (qNum('beta2') != null) { state.beta2 = clamp(…); manualFromQuery = true; }` in the boot block.
- Colours: `C.gold/cyan/mint/amber/rose/violet`, helpers `rgba(hex,a)`, `dot`, `line`, `ring`, `panel`, `txt`, `badge`, `glow`, `arrow`. Rotate scene accents `#ffc857 → #5ee0ff → #72f1d0 → #ffb454 → #a78bfa → #ff8f6b`.

## Tools

All scripts are zero-dependency Node (≥ 22) and live in `skills/visual-atlas-guide/scripts/` (run from the repo root).

| Script | Purpose | Example |
|---|---|---|
| `lint-guide.js` | static contract: shell, purity (no external resources), inline JS compiles, DOM hooks, back-link, chapter/`SCENES` counts | `node …/lint-guide.js guides/<slug>/index.html` |
| `shot.js` | headless Chrome screenshot + console errors + optional `--eval`; accepts paths or URLs, `--w --h --mobile --q --wait --scroll --shot` | `node …/shot.js --url guides/<slug>/index.html --w 375 --h 667 --mobile 1 --q "scene=2&t=3&paused=1&manual=1" --shot /tmp/s2.png` |
| `run-checks.js` | STRUCTURE suite (nav, progress, keyboard, pause, play button, manualHold, HUD placement, single-line title, overflow) + `--checks <file.js>` guide assertions; `--no-structure` for legacy pages | `node …/run-checks.js --url guides/<slug>/index.html --checks guides/<slug>/tests.js --w 1440 --h 900` |

`tests.js` / `--checks` files are function bodies evaluated in the page with helpers `sleep, $, $$, txt(id), key(k, code), setRange(control, value), seg(control, value), nav(i), ok(name, cond, info)`. Assert exact display strings; when a check fails, recompute by hand before editing code. See `assets/checks.example.js`.

## References

- `references/design-system.md` — tokens, page skeleton, layout geometry and breakpoints, every component's sizes, canvas primitives, copy format table, motion/timing, interaction contract, accessibility.
- `references/workflow.md` — phase-by-phase commands: research/fact sheet, scene spec table, build options, screenshot matrix, checks, publishing and Pages verification, landing card snippet.
- `references/checklist.md` — pre-ship checklist (accuracy, structure, visual, interaction, publishing) and a table of real pitfalls with causes and fixes.
- `assets/guide-template.html` — working 2-scene starter with the full engine (validated by lint and the structure suite); copy it for every new guide.
- `assets/checks.example.js` — example per-guide assertions for the template; `guides/relativity/tests.js` is the full-size example (53 guide assertions covering every slider, toggle and boundary value of the relativity guide).

## Quality bar

A guide ships when a reader can open it cold, watch one scene, grab the slider, and explain the idea to someone else with the numbers on screen — and every one of those numbers survives a hand recalculation. Polish means: nothing overlaps, nothing is clipped at 375 px, the title never wraps, the HUD never covers the copy, and the console stays silent.
