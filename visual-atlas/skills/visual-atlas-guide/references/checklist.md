# Pre-ship checklist & known pitfalls

Run through this list before every push. Each item exists because it was missed at least once.

## A. Content & accuracy

- [ ] Every number on screen is in the fact sheet with two sources, and is computed in code from a full-precision constant (no hand-typed derived values).
- [ ] Display rounding matches the slider step and the copy (`0.60`, `15.82`, `34.8 μs`, `0.63 km`); the same quantity reads identically in the copy column, the HUD readouts and the canvas.
- [ ] Frame-dependent statements say which frame they refer to (Earth frame vs muon frame, platform vs train, far observer vs hovering clock).
- [ ] The counter-intuitive point is stated explicitly (e.g. "no one's clock is 'really' slow — both frames agree on who reaches the ground").
- [ ] Copy numbers in `SCENES[i].lead` / `facts` static HTML equal the values the default state produces; the aside is one sentence.

## B. Structure & engine contract

- [ ] `node skills/visual-atlas-guide/scripts/lint-guide.js guides/<slug>/index.html` → `OK`, 0 failures.
- [ ] Brand is `<a class="brand" href="../../">` and opens `visual-atlas/index.html` (https://phaethix.github.io/ai-lab/ when served).
- [ ] `#chapterNav` buttons are `data-scene="0..N-1"` in order and match `SCENES.length`.
- [ ] Every scene has `key`, `nav`, `eyebrow`, `accent`, `title`, `lead`, `facts` (or empty), `aside`, `duration`. `accent` is the scene's one dominant semantic colour (input/compute/reference/error), not part of a decorative rotation.
- [ ] A scene without controls has **no** `.scene-ui` block (allowed and tested); a scene with controls has exactly one `.scene-ui.hud[data-scene="i"]`.
- [ ] Each slider has a matching `<output id="outN">` and a `syncHUD()` case; each segmented group has `data-control` and a `syncHUD()` case.
- [ ] `freezeParams()` snapshots every animated parameter of the scene; `eff*()` returns the frozen value when `manualHold` is true.
- [ ] Status strings are exactly `自动播放`, `已暂停`, `自由探索`.
- [ ] Keyboard: Space, ←, →, 1..N, R all work and do not fire while typing in an input or pressing Space/Enter on a focused button.
- [ ] Deep-link parameters (`scene`, `t`, `paused`, `manual`, control params) parse at boot; control params imply `manual=1`.

## C. Visual QA (look at screenshots after the last change)

- [ ] The guide uses **Ivory Press × Cobalt Ink × Vermilion Signals**: warm paper `#F2EEE4`, raised paper `#FBF8EF`, ink `#171A17`, cobalt `#315FDA`, jade `#148D7E`, saffron `#D6A23C` and vermilion `#E55C3D`. No dark dashboard shell remains.
- [ ] The page reads like an editorial scientific spread: oversized Chinese serif title, dramatic type scale, ruled fact ledger, open formula pull-quote, paper stage plate, registration block and crop marks.
- [ ] One primary figure owns roughly 55–75% of the stage. Internal regions are open fields, axes, loops, tapes, matrices or vector strips—not one generic panel primitive repeated everywhere.
- [ ] Semantic colours are stable: cobalt input/query, jade compute/cache/state, saffron reference/target, vermilion output/action/error. Each figure uses ≤ 3 data hues and a legend/pattern where colour alone would be ambiguous.
- [ ] No dark console, neon/glowing outlines, `backdrop-filter`, coloured shadows, aurora blobs, grain overlays, gradient panels or gradient title text. Any shadow is a crisp hard paper offset on a small ticket, or one neutral shadow on a floating drawer.
- [ ] The stage uses at most one inset data region; matrices, vectors, loops, timelines, memory tapes and plots each have distinct geometry rather than identical rounded cards.
- [ ] Every comparison has the required chart grammar: axes/ticks/units for plots, dimensions and value scale for matrices, labeled input/operator/output for flows, and a ticked axis for timelines.
- [ ] Layout follows an 8 px rhythm; plate/region/control radii are 0–2 px, with at most 4 px on a true floating dialog.
- [ ] Desktop 1440×900 and laptop 1366×768: one oversized figure dominates, copy aligns with the plate title, and there are no large dead regions or competing focal objects.
- [ ] Tablet 1024×768: HUD fits, copy column does not collide with the stage.
- [ ] Phone 375×667 and 390×844: copy flows, the primary figure remains readable, HUD controls and labels remain visible, and no instructional text is replaced by ellipsis. If space is tight, move secondary facts/formula detail to the inspector instead of shrinking type.
- [ ] Compact 844×390: copy left / stage right, no clipped HUD, facts and aside hidden as designed.
- [ ] Second states of every toggle/preset (earth ↔ muon, earth ↔ M87*, mode A ↔ B) are checked too, not only the default.
- [ ] No text label collides with another label, a symbol, a panel border or the HUD; no text is cut at the stage edge.
- [ ] Body copy is ≥ 13 px and every explanatory Canvas/DOM label is ≥ 12 px; primary readouts use tabular numerals and remain distinguishable in grayscale.
- [ ] Motion is causal: data travels along its path, mask/cache/weight changes occur at the represented step, and there are no blinking status dots, pulsing halos or ambient drifts.
- [ ] **Aesthetic gate A — 5-second focal object:** name the one primary object/relation from a fresh screenshot in five seconds; a second tied focal panel is a failure.
- [ ] **Aesthetic gate A2 — dominance:** the shout (number, word or shape) is at least 3× the next mark. Ghost numerals, title bars, page grids and formula cards do not tie with it.
- [ ] **Aesthetic gate B — textless structure:** temporarily hide/cross out labels; direction, grouping and topology remain recognizable from the drawing alone.
- [ ] **Aesthetic gate C — grayscale hierarchy:** convert the screenshot to grayscale; the primary figure still wins contrast, active state remains identifiable, and chrome recedes.
- [ ] **Aesthetic gate D — print-poster test:** mentally crop away browser controls; does the remaining frame look like a designed science-magazine poster/plate? If it still reads as a dashboard, slide or settings screen, recompose rather than recolour.
- [ ] `METRICS` shows `sw ≤ iw` (no horizontal overflow) at every viewport; console output is `NO_CONSOLE_ERRORS`.

## D. Interaction QA

- [ ] `run-checks.js` STRUCTURE suite passes at 1440×900, 1024×768, 375×667, 844×390.
- [ ] Guide checks (`--checks guides/<slug>/tests.js`) pass at 1440×900 and at least one mobile viewport.
- [ ] Each slider tested at min, default and max (or 2–3 representative values); each segmented option tested; boundary values (β→0.999, r→1.05 rₛ, log-scale ends) produce finite, sensible readouts (no `NaN`, `Infinity`, `0.00`).
- [ ] Auto-advance wraps from the last scene to scene 00; leaving a scene resets `自由探索` back to `自动播放`.
- [ ] Deep links reproduce the expected scene, parameter, active segmented button and readouts.
- [ ] `R` and the replay button restart from scene 00 in playing state.

## E. Repository & publishing

- [ ] Landing page `index.html`: card added under its field. Extra topics go in the `更多` menu, not a new top-level item. No empty placeholder cards, no usage copy. Card link works (`guides/<slug>/`). Thumbnail animation has a `prefers-reduced-motion` guard.
- [ ] `README.md`: one new row in the guides table. No usage, controls, build steps, or accuracy notes.
- [ ] Commit message names the topic and the number of scenes. Push `main` on `phaethix/ai-lab`.
- [ ] `gh api repos/phaethix/ai-lab/pages/builds` shows `built` for the pushed commit; https://phaethix.github.io/ai-lab/ , the guide URL and one deep link return 200; live smoke screenshot is clean.
- [ ] Old URLs: GitHub Pages does **not** redirect after a repository rename — mention the new URL wherever the old one was shared.

---

## Pitfalls encountered in real builds

| Symptom | Cause | Fix |
|---|---|---|
| Page reads as a generic dashboard or settings screen | dark shell, nested low-contrast cards, uniform node rows and tiny labels create app chrome instead of an editorial figure | switch to the warm-paper Ivory Press shell; give one oversized figure the scene and use open fields, ink rules and spot colour |
| Every process diagram looks like the same row of rounded cards | one generic panel/pipeline helper is used for matrices, vectors, flows and timelines | choose the grammar first (`matrix`, `vectorStrip`, causal loop, memory tape, `timelineAxis`) and treat panels only as real partitions |
| Layout is technically clean but feels dead or under art-directed | every region has the same scale, weight and border; there is no title/value/figure hierarchy | create one dramatic scale jump, one large accent field, strong top/bottom rules and generous paper margins; remove boxes before adding decoration |
| The page is busy and the point does not land | grid, ghost numerals, black title bars, labels and the figure all shout at once | delete page chrome first; leave one number, word or shape at ≥ 3× the next mark; captions stay ≥ 12 px but visually quiet |
| A figure looks polished but teaches nothing | labels, curves, bars or nodes are present without axes, values, dimensions or a causal path | add the missing input/operator/output, scale/legend and direct annotation; delete decoration that encodes nothing |
| Mobile screenshot is simultaneously empty and crowded | the stage inherits fixed height while copy, stats, tabs and HUD keep their desktop density | move secondary facts/formula detail to the inspector, simplify annotations, and preserve ≥ 12 px explanatory text and a readable primary figure |
| Selected states are a pale translucent pill | hover and active styles promote surface fill instead of information state | use a solid ink/semantic block with paper text, or a 3–4 px ink underline plus a strong border |
| Matrix looks like a decorative tiled grid | cells have invented rounded shapes and no dimensions/value scale | draw a true rectilinear grid with row/column context, sequential/diverging legend and hatch for frozen cells |
| A grayscale screenshot loses the main point | hue carry all structure or more than three colours compete | keep the primary topology in position/line weight/hatching; reserve semantic colour for the active relation only |
| Δt′ reads `750.52 μs` instead of `0.75 μs` | mixed km/s with metres (`L₀ = 300 m` fed into a formula using km) | convert once (`L0_KM = 0.3`) or work in SI; assert the displayed string in checks |
| A moving object walks out of the stage panel | travel time not bounded by panel width | scale length to panel (`Lp = w * 0.48`), clamp travel time, anchor at the emission point |
| Light flash appears at the wrong end of the train | sign error in front/rear endpoints and wrong anchor | anchor both endpoints at the emission point `xc`; `rear = xc + v·t − halfLen`, `front = xc + v·t + halfLen` |
| Mobile scene 2: dial overlaps the survival bar | fixed vertical positions in a 120 px stage | switch to two readout rows instead of a dial when the column is narrow; budget `relY` vs `barY` explicitly |
| Landscape 844×390: relation card overlaps the survival bar | same layout reused without measuring | compute `showRel` from measured free space (`relY < barY − gap`) and hide the card when it does not fit |
| Phone with `vh ≤ 700`: stage squeezed to nothing | copy column too tall (formula card + 4 fact rows) | `@media (max-width:1023px) and (max-height:700px)`: hide `.formula-card`, hide `.fact-row:nth-child(n+4)` |
| Arc / orbit drawn outside the panel | geometry not clipped | `c.save(); rr(c, b.x, b.y, b.w, b.h, r); c.clip(); …; c.restore();` |
| Label clipped at the right stage edge | fixed right alignment | right-align only when `w ≥ 64 px` available, else place left/above |
| Title and value label overlap on a narrow ruler | title drawn unconditionally | draw the title only when `w ≥ 560` |
| Light clock too small / path triangle incomplete | radius from fixed constant | derive from `clamp(min(w·0.2, h·0.3), 22, 104)` and draw the full path + the travelled portion |
| Structure suite: "chapter nav switches every scene" fails on a scene | that scene has no HUD → zero `.scene-ui.active` is **correct** | allow 0 active HUDs when no `.scene-ui[data-scene="i"]` exists |
| Check fails with a value slightly off (`11.8` vs `11.81`, `1.0` vs `1.00`, `30.9%` vs `21.8%`) | expectation typed from memory, not computed | recompute by hand (√(1−1/1.05) = 21.8 %), then assert the exact display string |
| `node -e "…$$('…')…"` breaks with a PID error | bash expands `$$` inside double quotes | write scripts with the editor/heredoc (single-quoted), never inline `$$` in double quotes |
| Screenshot after `window.scrollTo` shows the top | `scroll-behavior:smooth` animates the scroll | set `document.documentElement.style.scrollBehavior='auto'` before scrolling (`shot.js --scroll bottom` does this) |
| Screenshot of a fresh page is unstyled / mid-animation | shot taken before fonts and first frame | wait ≥ 1500 ms for local files, ≥ 2500 ms for the live site; engine re-runs `layoutAll()` on `document.fonts.ready` |
| `git push` hangs or fails to connect | dead global proxy (`127.0.0.1:7897`) | per-command `-c http.proxy="$https_proxy" -c https.proxy="$https_proxy"` and `-c credential.helper= -c credential.helper='!gh auth git-credential'` |
| `gh repo view --json hasPages` → Unknown JSON field | field does not exist | `gh api repos/<owner>/<repo>/pages --jq '{status,html_url}'` |
| `gh repo view --json repositoryTopics` → null / jq error | no topics set yet | `gh repo edit <repo> --add-topic a --add-topic b` or `gh api -X PUT repos/<owner>/<repo>/topics -f names[]=…` |
| Pages status `errored` right after a rename / big push, then `building`, then `built` | build for the previous commit failed during the rename; the new commit builds fine | check `pages/builds` list for the latest commit; re-run the HTTP checks after it reports `built` |
| Old Pages URL returns 404 after `gh repo rename` | Pages does not redirect the old `owner.github.io/old-name/` path | publish the new URL (README, landing page, wherever it was shared); optionally keep a redirect repo |
| `README`/HTML size changes by ~2 KB after a scripted edit | CRLF → LF conversion on rewrite | harmless; write with `newline='\n'` consistently and re-run lint |
| Earth-frame "thickness" readout stays `10.0 km` when β changes | correct physics: 10 km is the proper thickness in the Earth frame; the muon frame shows H₀/γ | keep it, and say so in the copy/note so it does not look like a bug |
