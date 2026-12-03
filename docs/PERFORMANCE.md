# Performance: loading faster and running lighter (2026-12-02; audit & direction, not built)

Audit of the full open-source SRD 5.2.1 build on `fantasy-next` (`ff02229`, `/preview/fantasy/`), measured in headless Chromium on `hearth` (ANGLE/EGL, 1920×1080, 1× and 4× CPU throttle).

## What the measurements showed
- **Cold load & settle:** 3.88 s load / 13.6 s settled (1× CPU); **14.55 s load / 52.2 s settled** (4× CPU, 84 long tasks totaling 35.2 s of main-thread blocking).
- **Early drag (t = 0.8–3.8 s after load, 4× CPU):** **300 ms p50 / 767 ms p95 (~3 FPS)**. Settled pan is 16.8 ms p95, because `tests/perf.py` waits for settle first; a real visitor drags straight into the background build storm.
- **Wheel zoom (settled, 4× CPU):** **83.3 ms p95 / 717 ms max** (2.0 s blocked in a 3 s zoom), driven by **98–101 compositor layers** (88 `Overlap`) re-layerizing across **60,752 DOM nodes**.
- **Sticky-note drag:** 33 ms p50 / 50 ms p95 (1×); **150 ms p50 / 167 ms p95 (~6 FPS)** at 4×, because `dragNote` mutates `left`/`top` inside `#world`.
- **DOM weight (60,752 total settled):**
  - 331 monster stat cards: **34,595 (57.0%)**
  - 1,589 rulebook slips: **10,133 (16.7%)**
  - 364 page frames (incl. 2,154 `.region` + 2,154 `.rt` tooltip spans = 4,308): **6,492 (10.7%)**
  - 4 character sheets (incl. 4 always-mounted builders = 2,296): **4,344 (7.2%)**
  - 12 class cards: **3,605 (5.9%)**
  - Everything else (sessions, people, map, table, labels, knobs, HUD): **1,583 (2.6%)**
- **Why zoomed-out is slow and zoomed-in feels fine:** Deep zoom only rasterizes a handful of visible cards and disables shadows (`#vp.close`); overview zoom puts all 60,752 nodes and 98 layers inside the viewport at once.
- **Tech stack verdict:** Vanilla JS + HTML DOM + CSS composited on the GPU via Web Animation. Traces show virtually zero GPU raster bottleneck; the cost is main-thread layout, style, layerization, and DOM count. **Do not move to WebGL/WebGPU** — wrong tool for a text/button/form-heavy desk.

## Direction (Harry, 2026-12-02)
Prefer **lightweight live shells** (staying in HTML/CSS, mounting heavy card/builder/region internals only when zoomed near or interacted with) over pre-rendered overview screenshots/tiles. It stays 100% live while layout, looks, and art are still evolving, avoids a second rendering/baking pipeline, and aligns with E1 the same way PDF pages already sharpen on zoom.

## 1. Good sense at any time (do first — simplifies code, zero design lock-in)
- **Pause background queues while moving:** gate `statIdle()`, `cellIdle()`, and `fitClass()` on `if (isMoving || ptrs.size || anim || fling) return;` so early drag stays at 60 FPS.
- **Finish moving CSS `zoom` → `width + transform: scale()`:** `fitSections()`, `fitCard()`, `fitCell()`, and `fitInto()` still use `style.zoom` (~280 forced full-page relayouts before FCP = 1.5 s at 1×, then repeated after `fonts.ready`). Match `fitStat`/`fitClass`, and cache `fitSections` + `shelfTree()` in `localStorage`.
- **Defer & trim load-time work:** load `pdf.min.js` (320 KB CDN) only when a PDF exists in IndexedDB or is opened; drop the 6 unused Google Fonts from fantasy tables and switch fantasy `@font-face` from `font-display: block` → `swap`; skip pulp-only `makeChew()` (90 ms) and `paperWatch()` ResizeObserver when `STYLE() !== 'pulp'`.
- **Kill per-frame & observer waste:**
  - `contentCoverage()` (`src/app.js:1473`): check the 6 top-level landmark boxes instead of scanning all 4,873 `nodes` every frame (`3.85 ms → <0.01 ms` at 4×).
  - Replace `#vp.moving` DOM class toggle with a plain JS boolean (`.moving` has no CSS rules left).
  - Skip `vp.style.backgroundSize/Position` updates in Fantasy theme (`background-image: none`).
  - Replace `#world`'s `MutationObserver({ subtree: true })` (`knobsAll`, 23 ms at 4×) with explicit `attachKnob(el)` calls in `placeSheet`, `layoutSessions`, `layoutPeople`, and `makeArt`.
  - Drag sticky notes/art with `transform: translate3d()`, committing `left`/`top` on `pointerup`.
  - Replace the 2,154 permanent `.rt` tooltip spans with one shared hover tooltip.
  - Nginx: `Cache-Control: public, max-age=31536000, immutable` on `?v=<hash>` assets; enable `gzip_types` for JS/CSS/JSON.

## 2. Structural lightening: lightweight live shells (next, once good-sense fixes land)
Keep the campaign live HTML (~5k nodes) and stop mounting ~41,000 sub-pixel DOM nodes at overview zoom:
- **331 monster stat cards (34.6k → ~1k live nodes):** render a styled 3-node parchment shell (name, type/CR/AC/HP summary) from afar; hydrate full interactive stat-block DOM when a card intersects the viewport above readable screen size (~80–120 px), dehydrating far off-screen cards back to shells.
- **4 character builders (2.3k nodes):** mount the 10-step builder DOM when zoomed near or clicked instead of at initial boot (eliminates all 40 `cellIdle` passes at load).
- **2,154 page `.region` overlays (4.3k nodes):** attach regions to a `.pagef` only when that page approaches reading zoom or is targeted by `flyTo` / a thread.

## 3. Premature optimization right now (defer)
- **Pre-rendered overview screenshot / tile pyramid** (Harry rejected in favor of live shells while iterating).
- **Canvas/WebGL/WebGPU card renderer** (two rendering paths to keep in sync; wrong tool for text/UI).
- **Build-time pre-computed fit tables via headless Chromium** (fragile while card CSS, fonts, and art slots are still changing).
- **Splitting fading `.lbl` headlines into a separate camera-synced overlay tree** (only revisit if wheel zoom still stutters after removing `.rt` spans and `.pnumlbl` fades).

## Built (2026-12-02, branch `perf-2`; details and numbers in LAB_NOTES 12-02 "perf-2")
Section 1 done except nginx caching (live config, left for Harry), the Google Fonts trim and `font-display: swap` (no
gain: two of the families are the fantasy faces' fallback glyphs) and the shelfTree cache (~0.3 s). Section 2 done, then
generalized (Harry: "things at that scale"): one engine mechanism, liveShells, used by slips, class cards, sheets, stat
cards and builders; page regions attach near reading size.
At 4x CPU: load event 13 → 4 s, first paint 0.45 → 0.36 s, long tasks before settling 42 → 13 s, early drag p95 ~800 →
17 ms, wheel p95 83 → 50-65 ms, note drag p95 203 → 17 ms, DOM 60.8k → 13.3k (22.3k before the generalization), layers 94-103 → 53-69.

## Speed tuner (2026-12-03, branch `speed-tuner`, dev build at /preview/speed/)
Harry's dials for the overview: see LAB_NOTES 12-03. At 4x CPU the overview drag was already 16.8 ms p95 headless; the
wheel zoom from the overview was the slow gesture (p95 250-480 ms, 1 s stalls), and drawing the book as one canvas far
away (fix 3) took it to 50-67 ms p95. Plain far-away cards (fix 2) made it worse headless and showed no gain on the M1:
off by default, left as a tick for Harry's GPU.
