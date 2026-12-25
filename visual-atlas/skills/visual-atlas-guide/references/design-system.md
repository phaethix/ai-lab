# Visual Atlas — editorial scientific-print design system

Visual Atlas uses **Ivory Press × Cobalt Ink × Vermilion Signals**:
a warm-paper editorial spread that behaves like a science magazine, Swiss poster and
museum instrument plate. The page should feel printed—not like a dark app shell or a
stack of dashboard cards.

Every guide keeps the same engine and interaction contract. What changes between topics
is the **scientific figure grammar**: a loss curve, attention matrix, memory tape,
causal loop or timeline is drawn as the primary object rather than poured into a generic
card.

The concrete visual implementation is `assets/guide-template.html`. This document is
the source of truth when extending that template.

---

## 1. Visual thesis

1. **Editorial scientific print, not dashboard chrome.** Warm paper, dark ink, strong
   serif display typography and a few saturated spot colours create the page. The stage
   is an open printed plate, not a glass console.
2. **One shout per scene.** One number, word or shape owns the plate and is
   nameable in five seconds. Its cap-height or stroke is at least 3× the next element.
   Page grids, ghost chapter numerals, black title bars, formula cards and legends are
   captions. If they compete, delete them. The copy column asks; the plate answers,
   and the answer is larger than the question.
3. **Composition before containers.** Use open fields, strong axes, large geometry,
   direct labels, crop marks and ink rules. A panel is justified only when two regions
   must be separated; it is never the default way to draw a token, node, step or value.
4. **One manipulable parameter per scene.** Use one slider or one 2–4 option segmented
   control. Controls support the figure; never turn a scene into a form.
5. **Colour is semantic.** Cobalt is input/query, jade is computation/cache/state,
   saffron is reference/target, and vermilion is output/action/error. Colour never
   rotates merely to decorate a scene.
6. **The figure must survive without copy.** Remove the labels and the direction,
   topology and active relation must still be readable from position, size, line weight
   and hatching.
7. **Motion expresses causality.** A pulse travels only along a real connection; a mask
   closes before its weight disappears; a cache cell fills when K/V is written.
8. **Print hierarchy, not UI shadows.** Depth comes from scale jump, whitespace, ink
   rules, solid fields and registration marks. Glow, blur, glass, gradient title text
   and ambient motion are prohibited.

---

## 2. Tokens

### 2.1 Colour

Use the light editorial palette by default. Do not introduce a dark theme inside the
same guide.

```css
:root{
  /* Warm paper, ink and rules */
  --paper:#f2eee4;
  --paper-2:#fbf8ef;
  --paper-3:#e6dfd1;
  --ink:#171a17;
  --ink-soft:#3f453e;
  --muted:#60665d;
  --dim:#7c8177;
  --rule:rgba(23,26,23,.17);
  --rule-strong:rgba(23,26,23,.42);
  --grid:rgba(23,26,23,.065);

  /* Semantic spot colours */
  --input:#315fda;       /* cobalt: input, query, evidence */
  --compute:#148d7e;     /* jade: computation, cache, state */
  --reference:#d6a23c;   /* saffron: reference, target, history */
  --error:#e55c3d;       /* vermilion: output, action, risk */

  /* Engine compatibility: one dominant semantic role per scene */
  --accent:#315fda;
  --accent-rgb:49,95,218;

  --font-display:"Songti SC","STSong","Noto Serif CJK SC","Source Han Serif SC",Georgia,serif;
  --font-sans:"PingFang SC","Noto Sans CJK SC","Avenir Next",sans-serif;
  --font-mono:"SFMono-Regular","Cascadia Code","Menlo","Consolas",monospace;
}
```

Allocate roughly **72% warm paper, 18% ink, 10% spot colour**. Use at most three data
hues in one figure. When a fourth category is unavoidable, differentiate it by shape,
position, line pattern or neutral tint before adding another hue.

`SCENES[i].accent` remains an engine compatibility field. Set it to the scene's one
dominant semantic role and keep the same meaning across the guide.

Never use colour alone for a state that must be read precisely. Pair it with
position, stroke, hatching, labels or a legend.

### 2.2 Typography

| Role | Family | Size / weight |
|---|---|---|
| Scene title | Chinese serif display stack | desktop 46–64 px / 700; mobile 30–38 px / 700 |
| Lead paragraph | sans stack | desktop 16–18 px / 400; mobile ≥ 13.5 px / 400 |
| Body / inspector | sans stack | ≥ 13 px; line-height 1.7–1.85 |
| Explanatory figure label | sans or mono | ≥ 12 px; line-height 1.4 |
| Formula | mono stack | 14–17 px / 600 |
| Plate shout | display or mono | 64–120 px, or a shape filling ≥ 40% of the plate |
| Supporting readout | mono stack | 18–28 px / 600, tabular numerals; never the same size as the shout |
| Metadata / kicker | mono stack | ≥ 11 px, high tracking |

Rules:

- Titles are solid ink. `.hl` uses the scene's semantic accent and one thick editorial
  underline; never gradient text, glow or outline type.
- Use a dramatic scale jump between the title, key readout and labels. Do not create
  hierarchy by shrinking everything else to 8–10 px.
- Body copy is never below **13 px**. Explanatory figure labels are never below
  **12 px**. If they do not fit, remove secondary annotations or switch to a compact
  composition—do not reduce the type.
- Limit each plate to one English kicker and one concise Chinese title. Avoid chains of
  bilingual micro-labels.
- Use tabular numerals and align units and decimal places consistently.
- Body line length is 28–38 CJK characters. Keep formulas on one prominent line with a
  quieter second line for context.

### 2.3 Grid, spacing and shape

- Base rhythm: **8 px**. Use 4 px only for fine optical adjustments.
- Desktop grid: 12 columns, 24 px gutter, maximum content 1480 px, side margin
  `clamp(24px, 4vw, 64px)`.
- Allowed radii: plate/region `0–2 px`; interactive control `0–2 px`; a true floating
  dialog may use `4 px`. Avoid pill shapes except compact metadata.
- Use at least 24 px of internal plate margin. Strong elements should breathe; the
  figure should not look squeezed into every corner.
- Allow at most **one inset data region** inside the main plate. Nodes, tokens, matrix
  cells and vector bins are marks, not cards.

### 2.4 Surfaces and depth

- Page background: flat warm paper (`--paper`).
- Stage plate: flat raised paper (`--paper-2`) with generous margin. No page-wide
  grid, no ghost chapter numeral, no black title bar inside the plate. A plot may
  draw its own axis; that grid belongs to the data, not the page.
- Small HUD ticket: raised paper with a 1.5 px ink border and an optional hard offset
  paper-shadow (`8px 8px 0 var(--paper-3)`). No blurred shadow.
- Use solid ink fields for strong contrast; use 8–16% spot-colour tint for quiet
  context. Hatching or halftone-like stripes may encode frozen/disabled/background
  cells.
- Prohibited: dark dashboard backgrounds, aurora blobs, glass blur, glow, neon
  outlines, gradient panels, gradient titles, noise overlays and ambient floating
  particles. Floating drawers may use one neutral shadow only.

---

## 3. Page skeleton and contract

Keep the existing DOM hooks and z-order. Decorative legacy layers may be removed; the
required hooks must remain.

```html
<body>
  <div class="bg-grid" aria-hidden="true"></div>
  <canvas id="stage" aria-label="…交互式原理动画舞台"></canvas>

  <header class="topbar">
    <a class="brand" href="../../" title="返回 Visual Atlas">…</a>
    <nav class="chapter-nav" id="chapterNav" aria-label="…">…</nav>
    <div class="top-actions">
      <span class="status-pill"><i></i><span id="statusText">自动播放</span></span>
      <button class="icon-btn" id="replayBtn">↺</button>
    </div>
  </header>

  <section class="copy" id="copy" data-scene="00">
    <div class="copy-inner" id="copyInner">…</div>
  </section>

  <div class="stage-dock" id="stageDock">…</div>
  <footer class="bottombar">…</footer>
</body>
```

`lint-guide.js` enforces the shell hooks, brand back-link, Chinese language, viewport,
title/description, single-screen overflow, inline script compilation and chapter counts.
Do not rename or remove those hooks while restyling.

---

## 4. Page composition

### 4.1 Editorial spread

The visual target is a spread, not a dashboard:

- The copy column reads like an opening essay: a large section numeral in very light
  ink or outline sits behind the title, the headline is oversized, facts form a ruled
  ledger and the formula is a pull-quote rather than a boxed card.
- The stage reads like a scientific plate: registration block at top, plate number,
  strong figure title, a large open data field and small crop marks. The drawing itself
  should look complete even without the HUD.
- Avoid equal visual weight in every region. One title, one numeric value and one figure
  should dominate; labels and controls recede.

### 4.2 Responsive shell geometry

Preserve the existing checks and mobile/landscape behavior:

| Mode | Condition | Top bar | Copy column | Dock bottom | Bottom bar |
|---|---|---|---|---|---|
| Desktop | vw ≥ 1024, vh > 560 | 68–74 px | fixed left, vertically centred, width `min(37vw, 560px)` | ~88 px | 72–76 px |
| Desktop short | vw ≥ 1024, vh ≤ 820 | 68–74 px | top aligned, tighter vertical rhythm; readable type stays ≥ 13 px | ~88 px | 72–76 px |
| Mobile | vw < 1024 and not compact | 60 px | left/right 16 px, natural flow | ~68 px | 64 px |
| Compact landscape | vh ≤ 560 and vw ≥ 640 | 52 px | left, width `min(36vw, 300px)` | ~57 px | 54 px |

At phone widths, if copy and dock leave less than about 200 px for the plate, move
secondary facts/formula details to the inspector or shorten nonessential copy. Never
ellipsize instructions or shrink explanatory text.

Stage rectangle:

```text
desktop: sx = max(0.40·vw, copy.right + 16);  sy = 76;  sw = vw − sx − max(18, 0.025·vw)
compact: sx = max(0.37·vw, copy.right + 8);   sy = 54;  sw = vw − sx − 12
mobile:  sx = 14;  sy = max(60, copy.bottom + 10);  sw = vw − 28
bottom = vh − dockBottom − hudH - 10;  h = max(80, bottom − sy)
```

Draw only inside `b = {x,y,w,h}`. Keep at least 16 px internal margin, derive sizes from
`b.w`/`b.h`, and clip anything that can overflow.

---

## 5. Scientific figure grammar

Choose one primary grammar before drawing. The figure can combine that grammar with
small readouts, but it must not combine unrelated metaphors into equal-weight boxes.

### 5.1 Matrix / heat field

- Use a true rectilinear grid with row and column labels where dimensions matter.
- Use a sequential one-hue scale for nonnegative values or a cobalt–paper–vermilion
  diverging scale around zero, with a direct legend.
- Masked/frozen cells use neutral fill plus diagonal hatching; active cells use the
  semantic role. Never render a matrix as rounded tiles.
- Label shape (`T×T`, `L×T`, `d×k`), active row/column and the inspected value.

### 5.2 Vector / loss / probability strip

- A vector is one contiguous row or column of equal cells aligned to a baseline.
- A probability distribution is a set of horizontal bars aligned on one common origin,
  with direct probability labels and one highlighted candidate.
- A loss curve requires axes, ticks, units or scale labels, the current point and a
  direct annotation. A curve without scale is decoration.

### 5.3 Causal loop or signal wiring

- Use a large closed path when the mechanism is a loop (training feedback, tool calling,
  alignment). Put stages at meaningful bends; keep the central payload large.
- Use orthogonal connectors or deliberate curves with arrowheads pointing in the data
  flow. Active and inactive paths differ in ink weight and colour, not glow.
- Runtime boundaries, frozen base models and safety gates are framing regions or
  operator marks, not ordinary peer nodes.

### 5.4 Token strip / memory tape / timeline

- Tokens are adjacent rectangles or crop cuts along a continuous sentence.
- Cache is a layer×time field that visibly grows with sequence length; architecture
  comparisons use physical widths or counts.
- A timeline is one or several meaningful axes with tick marks, stems and direct labels;
  do not make a chain of equal pills.
- A comparison uses aligned baselines, the same scale and direct values.

### 5.5 Annotations

- At most three primary callouts per figure. Each uses a thin leader and ≥ 12 px text.
- Prefer direct labels over boxed legends.
- Let one oversized value, word or shape act as the visual anchor; avoid dozens of
  micro-labels competing at the same weight.

### 5.6 Hatching and texture

- Hatching may distinguish frozen, masked, historical or unavailable states.
- Draw it as 1 px parallel ink lines clipped inside a mark. Keep patterns sparse enough
  that numeric labels remain readable.
- No random noise, paper grain image, glow or gradient texture.

---

## 6. Components

### Top bar

- Raised warm paper or page paper, a 2 px ink bottom rule and a small solid spot-colour
  registration block.
- Brand mark 32–36 px; name 14–16 px / 700 with optional English meta ≥ 11 px.
- `.chapter-nav`: editorial index, not pills. Active item uses full ink, 700 weight and
  a 4 px semantic underline; inactive items use muted ink.
- `.status-pill`: static 6 px square marker + text ≥ 11 px. No blinking.
- `.icon-btn`: 36–40 px, 1.5 px ink/rule border, 1–2 px radius, no shadow.

### Copy column

- `.copy::before` may carry a 120–180 px chapter numeral at 5–8% ink behind the copy.
- `.eyebrow`: 11–12 px mono/sans, semantic accent, one line, preceded by a 28–40 px
  ink rule.
- `.title`: serif display, 46–64 px desktop / 30–38 px mobile, 700, line-height
  1.02–1.12, solid ink, single line ≤ 12 CJK characters. `.hl` is accent-coloured with
  a thick editorial underline.
- `.lead`: sans, 16–18 px desktop / ≥ 13.5 px mobile, line-height 1.75–1.85, ink-soft;
  `.key` is full ink at 600.
- `.facts .stats`: ruled ledger; values 26–40 px mono 600, labels ≥ 12 px. Use a 3 px
  ink top rule or vertical separators, not cards around each stat. Exactly one `.w`
  value carries the dominant semantic accent.
- `.formula-card`: open pull-quote—no enclosing box. Use a 5 px semantic left bar or
  ink top rule, warm raised-paper field or transparent paper, formula 14–17 px mono,
  helper text ≥ 12 px.
- `.aside`: 13–14 px, 1.7 line-height, muted ink, introduced by an ink top rule and a
  short editorial label rather than a bordered card.

### HUD dock

- Lab tabs are underlined editorial tabs; active tab may invert to ink with paper text.
- `.hud`: raised paper ticket, 1.5 px ink border, 0–2 px radius, optional 8 px hard
  offset paper shadow. No blur or glow.
- `.range`: 120–170 px, 3 px track, 16 px square/diamond thumb or compact circular thumb,
  semantic fill.
- `.range-val`: mono 12–14 px / 600, tabular numerals, right aligned.
- `.segmented`: rectangular control with 1.5 px ink border. Active option uses solid
  ink or the semantic role with readable paper text—not a pale translucent pill.
- `.ctrl-label`: always visible, 12 px muted ink, including on mobile. Never show a
  value without its label.

### Bottom bar

- Raised paper with a 2 px ink top rule.
- Play button is a solid ink square/circle with paper icon; prev/next are square ink-rule
  buttons. No glow.
- `.progress`: thick rule with a semantic fill; active segment has a strong 4 px cap.
  Completed/future segments differ by ink weight.
- `.now`: index 11–12 px mono + label ≥ 12 px.

### Drawers and terms

- Flat raised-paper sheet with ink rule, 2 px radius, one neutral shadow; no blur.
- Use `role="dialog"`, `aria-labelledby`, focus-on-open and focus-return.
- Terms are real buttons/keyboard stops with thick underline on hover/focus.

---

## 7. Canvas primitive contract

The shipped helpers in `assets/guide-template.html` are plumbing, not a layout mandate.
Their visual defaults must express the editorial print system:

| Helper | Contract |
|---|---|
| `panel` | Only a real plate/partition. Default raised paper, 1 px ink rule, radius ≤ 2. Never stack three. |
| `line` / `arrow` / `ring` | Ink rule, axis, tick, leader or causal connector. Use 1–2 px strokes and consistent arrowheads. |
| `pill` / `badge` | Compact status label only; radius 0–2. Active state is solid ink or semantic fill, not a translucent glow. |
| `nodeBox` | Small discrete operator/node; bold 3–4 px semantic side bar, ink outline, raised-paper fill. Never use it for every stage. |
| `bar` | Solid spot-colour fill on a neutral ink-rule track. Square ends; no rounded capsules by default. |
| `vectorCells` / `vector` | Contiguous rectilinear heat strip with ink dividers and direct values. |
| `matrix` | True cell grid with row/column context, sequential/diverging scale and hatch support. |
| `pipelineLane` | Ticked rail for genuinely linear phases. Stages are numbered ports/stems, not peer cards. |
| `txt` / `fitText` / `wrapLines` | Strong type hierarchy and alignment. Truncate only nonessential metadata; never essential instructions. |
| `editorialPlate` | Open paper plate with ink rules, registration block, crop marks, faint grid and a returned safe drawing rectangle. |
| `hatchRect` | Diagonal ink hatching clipped inside a mark for frozen, masked or unavailable cells. |

The implementation may keep `glow` as a deprecated no-op for engine compatibility, but
new guides must not call it. `dot` and `ring` are data markers only.

Canvas text follows the same minimums as DOM text: explanatory labels ≥ 12 px, body
≥ 13 px, primary readouts 26–44 px. A 9 px label scattered across a plate is a visual
failure even when it technically fits.

---

## 8. Scene copy format

| Slot | Limit | Rule |
|---|---|---|
| `nav` | 2–4 CJK chars | chapter index and `.now` label |
| `eyebrow` | ~22 chars | `NN · 领域 · 本幕概念` |
| `title` | ≤ 12 CJK chars, one line | conclusion first; no `<br>`; serif 700; `.hl` is accent + thick underline |
| `lead` | 60–110 chars, 2–3 sentences | phenomenon → mechanism → what to watch; 1–2 `.key` spans; concrete numbers with units |
| `facts` | 3–4 stats (+ optional formula) | live values use ids and `setText()`; exactly one `.w`; labels ≥ 12 px |
| `formula-card` | main ≤ 30 chars, sub ≤ 60 chars | open pull-quote; mono formula; helper ≥ 12 px |
| `aside` | ≤ 40 chars, one sentence | takeaway, not summary |
| `duration` | 22–28 s | 24 s default; 26 s for the richest scenes |

Use significant figures justified by the control and consistent units. Simplified Chinese
is the reader-facing language; English is limited to brand metadata, formulas and
technical identifiers.

---

## 9. Motion

| Thing | Contract |
|---|---|
| Scene duration | 22–28 s; auto-advance, last → first |
| Auto parameter sweep | cosine `min + (max−min)·(0.5 − 0.5·cos(2π·t/T))`, T = 14–22 s |
| Auto segmented cycle | every 5–6 s, first option first |
| Copy enter | 180–240 ms opacity/translate ≤ 8 px; no scale/blur |
| HUD enter/leave | opacity only or ≤ 6 px translate, 160–220 ms |
| Canvas motion | continuous functions of `t`; ease only causal transitions |
| `dt` clamp | `Math.min(0.05, dt)` |
| Reduced motion | CSS transitions disabled; first rendered frame should be stable and legible |

Motion direction encodes the data path: a signal moves input→operator→output; a matrix
row highlights only when Softmax is applied; a cache cell fills when K/V is stored; a
tool action crosses the Runtime gate before the external tool fires. No ambient drift,
blinking dots, breathing glows or random motion.

`eff*()` remains the single source of truth:
`return state.manualHold ? state.x : autoFormula(t);`

---

## 10. Interaction and accessibility

| Input | Behaviour |
|---|---|
| `Space` | toggle play/pause; status `已暂停` ↔ `自动播放` |
| `←` / `→` | previous/next scene, wrapping |
| `1` … `N` | jump to scene |
| `R` | play from scene 0 |
| chapter / progress | jump to scene |
| slider input | freeze current values, set manual state, show `自由探索` |
| segmented click | freeze current values, set option, show `自由探索` |

`goToScene()` resets `sceneTime = 0` and `manualHold = false`; auto-advance only runs
when `!state.manualHold`.

Required URL parameters: `scene`, `t`, `paused`, `manual`, plus one per control. Any
control parameter implies manual mode.

Accessibility:

- semantic buttons, visible labels, `aria-label` on icon buttons and Canvas;
- `role="group"` and `aria-pressed`/`aria-current` where appropriate;
- focus-visible outline 2–3 px in the scene accent;
- drawers use `role="dialog"`, `aria-labelledby` and return focus;
- decorative marks use `aria-hidden="true"`.

---

## 11. Aesthetic gate

Review screenshots only after the last code change:

1. **5-second focal object.** A fresh reader can name the one primary object/relation.
   Two tied panels fail.
2. **Textless structure.** Conceal labels. Direction, grouping, active state and topology
   remain recognizable from the marks.
3. **Grayscale hierarchy.** Convert to grayscale. The primary figure remains the strongest
   mass, active state remains identifiable and chrome recedes.
4. **Print-poster test.** Crop out browser-like controls in your mind. Does the remaining
   frame look like a designed science-magazine poster/plate? If it looks like a generic
   dashboard, a slide deck or a SaaS settings screen, redesign the composition rather
   than changing another colour.

Quantitative failures:

- dark console background, glass/glow/gradient styling or uniform card grid;
- body text below 13 px or explanatory text below 12 px;
- more than one inset region, three simultaneous data hues or three tied focal objects;
- a figure whose geometry could be swapped with another topic after changing its title;
- more than three annotations competing with the main data path;
- missing axes, units, dimensions, input/output or active-state indication;
- important labels clipped, or a third progress indicator competing with navigation.
