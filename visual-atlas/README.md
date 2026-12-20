# Visual Atlas · 直观图集

**Interactive, single-file field guides that make hard ideas visible.**

Visual Atlas is a growing collection of self-contained HTML guides for physics, mathematics, computer science, biology and beyond. Every guide skips the wall of formulas and the passive video: it breaks a topic into a handful of interactive scenes that you can pause, scrub and rewind, then hands you a slider and lets you discover *why it has to be that way*.

- **Zero dependencies** — one HTML file per guide, no build step, no network calls. Open it by double-clicking, or read it online.
- **Hands-on by default** — every scene auto-plays like a short film, and the moment you touch a slider it freezes into "free exploration" mode so you can experiment.
- **Same visual language** — a dark, glassy canvas stage shared by every guide, so the collection feels like one atlas.

## Live site

**https://phaethix.github.io/ai-lab/**

This directory is the atlas inside [phaethix/ai-lab](https://github.com/phaethix/ai-lab). GitHub Pages publishes this directory as the site root. The two guides below are the worked examples of the format; the relativity guide is the current engine. New explainers go in `guides/<slug>/`.

| # | Guide | Field | Chapters | Link |
|---|-------|-------|----------|------|
| 01 | **Fourth Dimension** (`四维空间`) | Geometry · Higher dimensions | 6 | [guides/fourth-dimension/](https://phaethix.github.io/ai-lab/guides/fourth-dimension/) |
| 02 | **Relativity** (`相对论`) | Physics · Spacetime | 7 | [guides/relativity/](https://phaethix.github.io/ai-lab/guides/relativity/) |

### 01 · Fourth Dimension — *a dimension you can see*

Builds 4D space from the ground up: extruding 0D → 4D while a "dimension ledger" updates, projecting the 16-cell tesseract, slicing 3D and 4D solids (the hypercube's cross-sections run tetrahedron → truncated tetrahedron → octahedron), double rotation in the XY and ZW planes, projections of 4D–7D cubes, the Dalí unfolded net, and a free-exploration view with rotation presets.

### 02 · Relativity — *from a light clock to a black hole*

| # | Scene | What you can play with |
|---|-------|------------------------|
| 00 | Light clock | Change β from 0.05 to 0.95 and watch the photon's diagonal path lengthen; γ = 1/√(1−β²) |
| 01 | Relativity of simultaneity | A 300 m train at β = 0.2–0.6; see the rear light flash before the front one in the platform frame (Δt′ = γvL₀/c² = 0.75 μs at β = 0.6) |
| 02 | Muons reach the ground | β = 0.5–0.999; compare Earth frame (lifetime γτ, 10 km atmosphere) with muon frame (lifetime 2.20 μs, atmosphere contracted to H₀/γ). At β = 0.998, γ = 15.82, lifetime 34.8 μs, thickness 0.63 km, survival ≈ 38% |
| 03 | Mass–energy equivalence | A log-scale mass slider (0.1 g → 1 kg) shows E = mc² in joules, tons of TNT and kWh: 1 g → 9.0×10¹³ J ≈ 21.5 kt TNT |
| 04 | Equivalence principle | Light bending in an accelerating elevator vs. in gravity; gravitational redshift gh/c² ≈ 1.1×10⁻¹³ per km |
| 05 | Curved spacetime | Deflection α = 4GM/(bc²) = 2rₛ/b: 1.75″ at the Sun's limb; Mercury's 43″/century; GW150914 (36 + 29 → 62 M☉, ~3 M☉ radiated) |
| 06 | Black holes | Earth, Sun, Sgr A* and M87* presets; move from 1.05 rₛ to 5 rₛ and watch the hovering clock rate √(1−rₛ/r) |

Deep links are supported, e.g. `?scene=2&frame2=muon&beta2=0.9&manual=1&paused=1` or `?scene=6&preset6=m87&r6=2&manual=1&paused=1`.

## Controls (same in every guide)

| Input | Action |
|-------|--------|
| `Space` | Pause / resume |
| `←` / `→` | Previous / next chapter |
| `1` … `7` | Jump straight to a chapter |
| `R` | Replay from the beginning |
| Click a chapter pill or a progress segment | Jump to that chapter |
| Drag any slider / toggle a segmented button | Freeze auto-play and enter free exploration |

## Repository layout

```
.
├── index.html                     # Atlas landing page (cards linking to every guide)
├── guides/
│   ├── fourth-dimension/
│   │   └── index.html             # 01 · Fourth Dimension (single file)
│   └── relativity/
│       └── index.html             # 02 · Relativity (single file)
├── skills/
│   └── visual-atlas-guide/        # The playbook: design system, workflow, template, QA scripts
│       ├── SKILL.md
│       ├── references/            # design-system.md · workflow.md · checklist.md
│       ├── assets/                # guide-template.html · checks.example.js
│       └── scripts/               # lint-guide.js · shot.js · run-checks.js
└── README.md
```

Every guide lives at `guides/<slug>/index.html` and is fully self-contained: CSS, JavaScript and Canvas drawing are inlined, there are no fonts, images or libraries to fetch. Commands in `skills/visual-atlas-guide/` run from this directory. A guide is served at `https://phaethix.github.io/ai-lab/guides/<slug>/`.

## Adding a new guide

The whole process is written down as a reusable skill in [`skills/visual-atlas-guide/`](skills/visual-atlas-guide/SKILL.md) — the design system (`references/design-system.md`), the step-by-step workflow with commands (`references/workflow.md`), the pre-ship checklist and known pitfalls (`references/checklist.md`), a working starter (`assets/guide-template.html`) and three zero-dependency Node scripts. In short:

1. **Research first.** Cross-check every number in two sources and write a fact sheet before designing scenes — the guide is only as good as its numbers.
2. **Start from the template.** `cp skills/visual-atlas-guide/assets/guide-template.html guides/<slug>/index.html`, then rewrite only the copy, the HUD blocks, `SCENES[]` and the `drawSceneN()` functions; the engine (layout, keyboard, progress, "free exploration" mode, deep links) stays untouched.
3. **Look at screenshots, then run the checks.**
   ```bash
   node skills/visual-atlas-guide/scripts/lint-guide.js guides/<slug>/index.html
   node skills/visual-atlas-guide/scripts/shot.js --url guides/<slug>/index.html --w 375 --h 667 --mobile 1 --q "scene=0&t=3&paused=1" --shot /tmp/shot.png
   node skills/visual-atlas-guide/scripts/run-checks.js --url guides/<slug>/index.html --checks guides/<slug>/tests.js --w 1440 --h 900
   ```
   `run-checks.js` runs a built-in structure suite (chapter nav, progress, keyboard, pause, play button, free-exploration mode, HUD placement, single-line title, overflow) plus your per-guide assertions, and fails on any console error. The relativity guide ships with its own [`guides/relativity/tests.js`](guides/relativity/tests.js) as a full-size example — 25 structure checks + 53 guide assertions (78 in total) at every viewport.
4. **Publish.** Add one card in `index.html`, a row and a scene section in this README, update the accuracy notes, and push `main` on phaethix/ai-lab. Pages deploys this directory to https://phaethix.github.io/ai-lab/.

## Accuracy notes

Numbers shown in the guides are checked against standard references and rounded only for display:

- **Relativity** — muon lifetime 2.1969811 μs and mass 105.658 MeV (PDG); c = 299 792.458 km/s; solar Schwarzschild radius 2.953 km, Earth 8.87 mm; deflection of light at the solar limb 1.75″; Mercury perihelion advance 43″/century; GW150914 masses 36 + 29 → 62 M☉, ~3 M☉ radiated, peak power ≈ 3.6×10⁴⁹ W, detected 2015-09-14; Pound–Rebka (1959–60, 22.5 m tower, fractional shift ≈ 2.5×10⁻¹⁵); Hafele–Keating (1971, eastward −59 ± 10 ns, westward +273 ± 7 ns); GPS net clock correction +38.6 μs/day; Sgr A* rₛ ≈ 1.27×10⁷ km, M87* rₛ ≈ 1.92×10¹⁰ km; photon sphere at 1.5 rₛ.
- **Fourth Dimension** — the tesseract's 16 vertices, 32 edges, 24 squares and 8 cubic cells; the binomial count C(n,k)·2ⁿ⁻ᵏ for n-dimensional hypercubes.

If you spot an error, please open an issue — correctness matters more than polish here.
