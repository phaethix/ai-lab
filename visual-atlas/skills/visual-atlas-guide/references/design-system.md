# Visual Atlas — design system & format specification

This is the "house style" every guide in the collection follows. The reference implementations are
`guides/relativity/index.html` (v2 engine, 7 scenes) and `assets/guide-template.html` (same engine, 2 demo scenes).
`guides/fourth-dimension/index.html` is the older v1 engine: it shares the tokens, top bar, copy column and bottom bar,
but its scene controls differ — do not copy from it for new work.

---

## 1. Design principles

1. **One idea per scene.** A scene is a 22–28 s silent film with narration on the left and a canvas on the right.
2. **One manipulable parameter per scene.** A slider (continuous) or a segmented button (2–4 discrete modes). Never a form.
3. **Numbers first, formulas second.** The lead states the phenomenon with concrete numbers; the formula card explains it.
4. **Auto-play is the default, free exploration is one touch away.** Any slider/segment interaction freezes the auto animation (`manualHold`) and the status pill reads `自由探索`.
5. **The canvas is the hero.** Copy column ≤ 37 vw; the stage gets the rest. Draw inside the stage rectangle only.
6. **Every scene ends with a sentence.** The `aside` is the one-line takeaway the reader should remember.
7. **Same shell everywhere.** Top bar, copy slots, HUD dock, bottom bar, keyboard map, status strings and URL parameters are identical in every guide — only the scenes change.

---

## 2. Tokens

```css
--bg:#05070f;  --ink:#f2f5ff;  --muted:#98a3c4;  --dim:#6f7a9c;
--line:rgba(255,255,255,.10);  --glass:rgba(9,14,29,.72);
--accent:#ffc857;  --accent-rgb:255,200,87;        /* set per scene by renderCopy() */
--font-sans:"Bahnschrift","Segoe UI","Microsoft YaHei UI","Microsoft YaHei","PingFang SC","Noto Sans SC",sans-serif;
--font-mono:"Cascadia Code","SFMono-Regular","Consolas","Liberation Mono",monospace;
```

Canvas palette (`C` object in JS): `gold #ffc857`, `cyan #5ee0ff`, `mint #72f1d0`, `amber #ffb454`,
`rose #ff8f6b`, `violet #a78bfa`, `white #f3f6ff`, `dim #8792b4`, `blue #6f8cff`, `red #ff6b6b`, `green #7ee787`.

**Scene accent rotation** (pick in order, never the same accent on two consecutive scenes):
`#ffc857` → `#5ee0ff` → `#72f1d0` → `#ffb454` → `#a78bfa` → `#ff8f6b`.
`renderCopy(index)` writes `--accent` and `--accent-rgb` on `<html>`, so the top-bar pill, progress fill,
range thumb, status dot, `.hl` title gradient and `.w` stat all follow the current scene automatically.

**Background** (body, fixed): three radial gradients (blue `rgba(52,60,140,.30)` top-right, warm `rgba(255,170,80,.07)` bottom-left,
violet `rgba(120,86,255,.10)` bottom-right) over `linear-gradient(155deg,#05070f,#080b19 46%,#05070f)`;
plus fixed `.bg-aurora` (two blurred drifting blobs), `.bg-grid` (34 px dot grid, masked ellipse), `.grain` (SVG noise, opacity .055, z 60).

**Surfaces**: panels on canvas = `rgba(8,13,28,.55)` fill + 1 px `rgba(255,255,255,.075)` stroke, radius 16–18.
Glass cards (formula/fact/HUD) = `linear-gradient(160deg,rgba(255,255,255,.055),rgba(255,255,255,.018))` or `var(--glass)`, radius 14–16, `backdrop-filter: blur(12–18px)`.

---

## 3. Page skeleton (required DOM hooks)

Order matters: canvas first (z 1), copy column (z 10), HUD dock (z 20), top bar and bottom bar (z 30).

```html
<body>
  <div class="bg-aurora"></div><div class="bg-grid"></div>
  <canvas id="stage"></canvas><div class="grain"></div>

  <header class="topbar">
    <a class="brand" href="../../" title="返回 Visual Atlas">…<div class="brand-text"><strong>指南名</strong><span>TOPIC · FIELD GUIDE</span></div></a>
    <nav class="chapter-nav" id="chapterNav">  <!-- one button per scene: data-scene="0..n-1", <i>00</i><span>两字标签</span> -->
    <div class="top-actions"><span class="status-pill"><i></i><span id="statusText">自动播放</span></span>
      <button class="icon-btn" id="replayBtn">↺</button></div>
  </header>

  <section class="copy" id="copy"><div class="copy-inner" id="copyInner">
    <p class="eyebrow"><span id="eyebrowText"></span></p>
    <h1 class="title" id="title"></h1>
    <p class="lead" id="lead"></p>
    <div class="facts" id="facts"></div>      <!-- filled per scene from SCENES[i].facts -->
    <p class="aside" id="aside"></p>
  </div></section>

  <div class="stage-dock" id="stageDock">     <!-- one .scene-ui.hud per scene that has controls; omit for HUD-less scenes -->
    <div class="scene-ui hud" data-scene="0">…range…</div>
  </div>

  <footer class="bottombar">
    <div class="transport"><button class="play-btn" id="playBtn">▶/⏸</button>
      <div class="now"><span id="nowIndex">00</span><span id="nowName">…</span></div></div>
    <div class="progress" id="progress"></div>   <!-- .seg buttons are created from SCENES in JS -->
    <div class="nav-arrows"><button class="arrow-btn" id="prevBtn">←</button><button class="arrow-btn" id="nextBtn">→</button></div>
  </footer>
```

`lint-guide.js` enforces every hook listed above, the `a.brand[href="../../"]` back-link, `<html lang="zh-CN">`, viewport meta,
title, meta description and `html,body{overflow:hidden}`.

---

## 4. Layout geometry

| Mode | Condition | Top bar | Copy column | Dock bottom | Bottom bar | Hidden |
|---|---|---|---|---|---|---|
| Desktop | vw ≥ 1024, vh > 560 | 74 px | fixed, left `clamp(24px,4.6vw,84px)`, vertically centred (`top:50%`, `translateY(-47%)`), width `min(37vw,570px)` | 92 px | 78 px | status pill < 1180 px |
| Desktop short | vw ≥ 1024, vh ≤ 820 | 74 px | `top:90px`, no transform, tighter type (lead 14.2/1.76, title margin 12/13, aside 12 px, formula-sub 10.5 px) | 92 px | 78 px | — |
| Mobile | vw < 1024 and not compact | 60 px | `left/right 18px`, `top:70px`, natural flow | 74 px | 66 px | chapter nav, aside, `.ctrl-label`, `.now`, brand sub-line; formula card + `.fact-row:nth-child(n+4)` when vh ≤ 700; copy top 64 px when vh ≤ 700 |
| Compact landscape | vh ≤ 560 and vw ≥ 640 | 52 px | left `clamp(18px,3vw,40px)`, `top:62px`, width `min(38vw,340px)` | 62 px | 56 px | `.facts`, aside, brand sub-line, status pill |

**Stage rectangle** (`layoutAll()`): the canvas is full-viewport; scenes receive `b = layout.stage`:

```
desktop: sx = max(0.40·vw, copy.right + 16);  sy = 78;  sw = vw − sx − max(18, 0.025·vw)
compact: sx = max(0.37·vw, copy.right + 8);   sy = 56;  sw = vw − sx − 12
mobile:  sx = 14;  sy = max(60, copy.bottom + 10);  sw = vw − 28
bottom = vh − dockBottom − hudH − 10;  h = max(80, bottom − sy)
```

The dock (`#stageDock`) is pinned to the same `sx / sw` and `dockBottom` so the HUD always sits under the stage, never under the copy.
`layoutAll()` must be called on `goToScene()`, `resize`, `load` and `document.fonts.ready` (the HUD height changes per scene and on font load).

**Canvas-safe drawing rules**

- Draw inside `b` only; clip (`c.save(); rr(...); c.clip(); … c.restore()`) when a scene's geometry can exceed the panel (orbits, arcs, trails).
- Derive every size from `b.w` / `b.h` with `clamp()`: radii `clamp(min(w*0.16..0.22, h*0.30), 22, 104)`, labels 9–11.5 px, primary readouts 16–24 px mono 600.
- Handle three stage shapes: desktop `w≈0.55·vw, h≈0.7·vh`; mobile `w≈vw−28, h≈120–260`; compact `w≈0.6·vw, h≈200–280`.
  Prefer horizontal layouts (dial + readout to its right) and fall back to stacked layouts when `w < 560`.
- Panel title/badge sits at `(b.x+16, b.y+14)` with a 24 px badge; keep drawing content below `b.y+44`.

---

## 5. Components

### Top bar
- `.brand`: mark 35 px (29 mobile, 28 compact) + name `15px / 700 / ls .14em` + sub-line mono `8.5px / ls .16em` (e.g. `RELATIVITY · FIELD GUIDE`). The mark is a 40×40 SVG; dots use `var(--accent)` so they follow the scene.
- `.chapter-nav`: centred pill, `rgba(10,15,30,.46)`, radius 999, buttons `padding 8px 13px`, `12.5px`, index `<i>` mono `9.5px`; active = `rgba(accent,.15)` fill + inset ring `rgba(accent,.38)` + bold; active index in accent.
- `.status-pill`: mono `9.5px`, `ls .14em`, 6 px dot glowing in accent, blinking 2.6 s; text is exactly `自动播放` / `已暂停` / `自由探索`.
- `.icon-btn` (replay): 38 px circle, hover rotates −35°.

### Copy column
- `.eyebrow`: mono `10.5px`, `ls .2em`, uppercase, accent, 30 px rule before. Format: `NN · 领域 · 本幕概念`.
- `.title`: `clamp(24px,2.4vw,36px)`, weight 800, `lh 1.15`, `ls -.035em`, **single line, `white-space:nowrap`**; the key phrase is wrapped in `<span class="hl">` (white→accent gradient text). Never use `<br>`.
- `.lead`: `clamp(14px,1.08vw,15.8px)`, `lh 1.9`, colour `#a9b3d2`; key numbers/terms in `<span class="key">` (weight 600, `#eef2ff`).
- `.facts .stats`: grid, `gap 10px`, 4 columns by default, `.three` = 3 columns; each `.stat` has a 1 px top rule, mono value `clamp(15px,1.42vw,21px)` (`.four` → 19 px), 10.5 px dim label with `ls .06em`; one stat gets `.w` (accent value + accent-tinted label) — it marks the punchline.
- `.formula-card`: mono main formula `clamp(13px,1.15vw,16.5px)` with optional `<span class="dim">` secondary form; `.formula-sub` 11 px note with 2–3 anchor values, `<b>` in accent mono.
- `.fact-card` / `.fact-row`: key–value rows (`11.5px`, mono bold value, `.hl` accent row for the punchline) — use instead of stats when a scene needs 4–6 discrete numbers.
- `.aside`: `12.5px/1.75`, `#7e89ab`, 1 px accent left border. One sentence.

### HUD dock
- `.scene-ui.hud`: glass pill, `padding 10px 16px`, radius 16, centred under the stage, fade/slide 0.35 s.
- `.range`: 150 px wide (104 mobile, 110 compact), 4 px track filled with accent up to `--p`, 16 px white thumb with 3 px accent border and glow; `--p` is written by `syncHUD()`.
- `.range-val`: mono 12 px 600 accent, right-aligned, `min-width 54px`, echoes the slider value (same rounding as the slider step).
- `.segmented`: 2–4 buttons, radius 999, active = `#eef2ff` fill with `#07101c` text and bold.
- `.ctrl-label`: 10.5 px dim label before a control (hidden on mobile; rely on the readout/`aria-label` there).

### Bottom bar
- `.transport`: play button 40 px (36 mobile, 34 compact) with `.ico-play`/`.ico-pause` swapped by `body.paused`; `.now` = mono index in accent + `12.5px` scene name.
- `.progress`: flex row of `.seg` buttons (28 px tall, 2 px track at `top:13px`, 8 px gap, max-width 720 px); `.seg-fill` width = scene progress; completed scenes 100 %, current scene glows in accent.
- `.nav-arrows`: two 38 px circles.

### Canvas primitives (already in the engine; reuse, don't reinvent)
`rr`, `panel(c,x,y,w,h,{r,fill,stroke})`, `txt(c,str,x,y,{size,weight,mono,color,align,baseline,alpha})`,
`glow(c,x,y,r,color,a)`, `dot(c,x,y,r,color,a,halo)`, `line(c,x1,y1,x2,y2,color,w,dash,cap)`, `arrow`, `ring(c,x,y,r,color,w,a,dash)`,
`badge(c,x,y,label,color,align,size)`. Colour helpers: `hexRgb`, `rgba(hex,a)`, `sup(n)`, `sci(x,d)`.

### Landing page (`index.html`)
Scrollable, same tokens. Sticky top bar: brand, nav (`AI` · `算法` · `系统设计` in one pill, `其他` apart), GitHub link. Hero is the title only — no usage copy, no stats. The three primary sections are reserved lanes (`#ai`, `#algorithms`, `#systems`). Existing guides sit under `#rest`, grouped by field (数学, 物理). A guide card keeps the thumbnail, kicker, title, one-line description and the open pill. Footer is the source link only. A new guide is a card in the matching lane or field.

---

## 6. Scene copy format

| Slot | Limit | Rule |
|---|---|---|
| `nav` | 2–3 CJK chars | chapter pill and `.now` label (`光钟`, `同时性`, `μ 子`, `质能`, `等效原理`, `弯曲时空`, `黑洞`) |
| `eyebrow` | ~20 chars | `NN · 领域 · 本幕概念` (`02 · 狭义相对论 · 时间膨胀与长度收缩`) |
| `title` | ≤ 12 CJK chars, one line | conclusion first, no `<br>`, highlight the surprising half in `<span class="hl">` |
| `lead` | 60–110 chars, 2–3 sentences | phenomenon → mechanism → what to watch; 1–2 `<span class="key">`; concrete numbers with units |
| `facts` | 3–4 stats (+ optional formula card) | live values carry `id="fNName"` and are updated by `setText()` inside `drawSceneN`; exactly one `.w` |
| `formula-card` | main ≤ 30 chars, sub ≤ 60 chars | main formula in mono; sub gives 2–3 anchor values that calibrate intuition |
| `aside` | ≤ 40 chars, one sentence | the takeaway, not a summary |
| `duration` | 22–28 s | 24 s is the default rhythm; 26 s for the two richest scenes |

Numbers: keep 3–4 significant figures in copy, display with the precision the slider can justify (β → 2 decimals,
γ → 2 decimals, lifetimes → 1 decimal, km → 2 decimals). Use `μs`, `km`, `M☉`, `rₛ` (subscript `ₛ` in HTML, `r<sub>s</sub>` in canvas/HTML mixes),
`×10¹²` via `sci()`, thousands separated by thin/narrow spaces only if already used in the guide. Be consistent inside a guide.

Language: Simplified Chinese for all reader-facing copy; English only in the brand sub-line (`RELATIVITY · FIELD GUIDE`) and mono meta labels.

---

## 7. Motion & timing

| Thing | Value |
|---|---|
| Scene duration | 22–28 s (`SCENES[i].duration`), auto-advance to next scene, last → first |
| Auto parameter sweep | cosine `min + (max−min)·(0.5 − 0.5·cos(2π·t/T))`, T = 14–22 s |
| Auto segmented cycle | every 5–6 s (e.g. `Math.floor(t/5.2) % 2`), first option first |
| Copy enter | `copyIn .62s cubic-bezier(.2,.75,.2,1)` (opacity + translateY 16 px) |
| HUD enter/leave | opacity + translate 0.35 s |
| Canvas motion | continuous functions of `t`; use `easeOutCubic` / `easeInOutCubic` for staged reveals, `tri(p)` for ping-pong |
| dt clamp | `Math.min(0.05, dt)` so tab-switch spikes don't jump the animation |
| Reduced motion | landing page disables CSS animation via `@media (prefers-reduced-motion:reduce)`; canvas guides do not implement it yet (keep motion gentle, no flashing) |

`eff*()` functions are the single source of truth for parameters: `return state.manualHold ? state.x : autoFormula(t)`.
`drawSceneN` reads `eff*()` only, so auto and manual modes share one code path.

---

## 8. Interaction contract (identical in every guide)

| Input | Behaviour |
|---|---|
| `Space` | toggle `state.playing`; status `已暂停` ↔ `自动播放` (ignored when focus is in an input/button) |
| `←` / `→` | previous / next scene (wraps) |
| `1` … `N` | jump to scene N (only keys ≤ number of scenes) |
| `R` | `playing = true` + go to scene 0 |
| chapter pill / progress segment | go to that scene |
| play button, prev/next arrows, replay button | same as keyboard |
| slider `input` | `freezeParams()` → set `state.<param>` → `manualHold = true` → status `自由探索` |
| segmented click | `freezeParams()` → set `state.<param>` → `manualHold = true` → `syncHUD()` |

`goToScene()` always resets `sceneTime = 0` and `manualHold = false`; the auto-advance check is
`if (!state.manualHold && state.sceneTime >= duration) goToScene(scene + 1)`.
`freezeParams()` snapshots every animated parameter of the current scene so the picture does not jump when the user takes over.

**URL parameters** (deep links + tests): `scene=0..N-1`, `t=<seconds>`, `paused=1`, `manual=1`, plus one parameter per control
(`beta0`, `beta2`, `frame2`, `logM3`, `mass5`, `r6`, `preset6` …). Any control parameter implies `manual=1`.

**Accessibility**: `button type="button"` everywhere, `aria-label` on icon buttons, sliders and segmented groups,
`role="group"` on segmented controls, `:focus-visible` outline in accent, `aria-hidden="true"` on decorative SVG,
canvas `aria-label` describing the animation, `title` tooltips with the keyboard shortcut.
