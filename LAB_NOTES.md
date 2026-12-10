# Turnip Works Desk (Turnip Almanac until 2026-11-29) — lab notes

## 2026-11-13 — named, first prototype

Harry: "let's name the separate project that is the desk side of turnip works and build a prototype" (then away). Design source: wiki `projects/3d-vtt/product-directions/the-other-half/` (rounds 1–2, orientation axes, Figma field report).

**Name: Almanac** (Fauna's pick; "the Desk" was the working name). A farmer's almanac is the dated, seasonal book of rules of thumb and records kept beside the field. Time-indexed fits "right = arrow of time"; it sits next to Turnip Works without punning on it. Rename = search/replace.

Built (static, no build step; `index.html` + `data.js` + `assets/`), published privately at https://claude.ai/artifact/67SWoHciTjLVJG3agAFia8 :
- Own camera on a DOM world (no tldraw: licence). Van Wijk–Nuij fly-to (d3 interpolateZoom formula, rho √2). Scroll pans, pinch / ctrl-scroll zooms (Figma convention; a notched mouse wheel zooms).
- **Semantic zoom by on-screen size**, per node: far / mid / near. Each zoomable thing owns only its own tagged descendants (`ownLodEls`); CSS descendant selectors leaked a parent's level into nested things (sheet near hid the builder label; book mid hid entry text). Found by Gemini blind read.
- Geography (generated, stable): Shelf (3 sourcebooks; every rule has one home) → campaign overmap (places = TW type icons, "Open table in Turnip Works") → sheets as lane heads (4 PCs) + NPC and thread lanes → session columns S1–S5 → **Now** line → S6 prep column (ideas dashed, "unsettled") + Inbox.
- **Builder is a region on the sheet** (scaled 0.2625): zoom in, scroll down through steps; every choice rewrites the sheet live. The Spirits step's slot is always reserved; without Shaman it's a labelled crease that keeps picks, so anchors never move.
- **Sheet = replay of a change list** (OCF-shaped): chargen choices + levels taken in sessions. "As of" chips scrub Start/S1…S5/Now.
- **Provenance threads**: hover/tap a number → curves to its sources (rules on the shelf, builder steps, level-up cards in session cells); off-screen ends become clickable pills that fly there.
- Edge arrows with pictures appear only when the view is mostly empty (coverage < 10%). Back/forward history, ⌘K / jump palette over everything, pins in the bar, double-click empty space = loose note (localStorage).
- `{{id}}` in session notes = link chip to that thing's home + automatic "Mentioned in S#" backlinks on rules, places, people.
- Shared visual language: TW's status sprites (conditions) and building-type icons, cropped/copied into `assets/`.
- Sample rules are original ("Low Fields", tiny 2d6 game), not any published system.

Checks: Playwright walk desktop 1400×900 + iPhone 13, zero console errors, no horizontal scroll at 390. Gemini blind reads ×3 (`agy-run`, isolated folder): round 1 found the mojibake (no charset locally), the LOD nesting bug, stacked thread pills, Shelf label on the books; round 3 found phone LOD thresholds too high (sheet details + builder steps hidden at 390 px). All fixed; numeric checks confirm (entry text, builder steps, conditions visible; Hareling on Pell → Speed 25→35).

Not done / open:
- Harry's open question from 11/10: do health and conditions live on the Desk (prototype assumes yes) or does TW stay authority?
- No relay/TW seat link; "Open table in Turnip Works" is a plain link. No OCF evaluation yet (Titterpig print → OCF pack compiler is the candidate).
- No book import (pdf.js text-first plan from 11/11 not wired). No multi-user, no GM secrecy (Figma field report says that's optional).
- Fiction-time lens, retcon scars, ground line: deliberately not built (Harry: trellises, not grids).

## 2026-11-13 (later) — renamed Turnip Almanac; Harry's Simplified Shadowrun 2e as the sample book

Harry: "How about turnip alminac. So it should also go ahead and include the full rule set for char gen and char sheets and everything using simplified shadowrun pdf as its sample doc." Repo moved to `projects/web/turnip-almanac/`.

- **The book is the real PDF** (`books/ssr2-v2.1.pdf`, Harry's own v2.1 from the 11/06 revision session; `build_rules_pdf.py` in `~/Documents/Codex/2026-11-06-hey-if-you-look-thru-my/` is its source). pdf.js 3.11.174 from cdnjs, main-thread worker (worker script loaded as a plain script so `pdfjsWorker` exists); pages render only at near zoom, 1300 or 2400 px wide by on-screen size.
- **The print**: `books/ssr2-print.json`, 32 sections with page + rect, generated from the build's own `layout-audit.json` (tables by first row; p.3–4 sections by heading runs). Each section's one home is a region on the real page; the index cards beside the pages are views.
- **The rig** `rigs/ssr2.js`: every p.1–2 table as data, chargen prices (attr 7/25, skill bands 1/2/3, 10–12 = 4 karma), metatypes, human racial bonuses, Essence → Magic cap, two free contacts, best-outfit armor, Actions/rigging, Health 3+Body, cash, karma log replay, warnings, and the dice (pool vs TN 6 − attribute, modified rule of six, bonuses at 3/5/7). Open points are listed in `RIG.interpretations` and shown at the foot of the builder.
- **Party = Harry's four sample builds re-costed to 2.1** (Ork 15 not 20, attr +1 7 not 10): Tusk 99, Clutch 100, Ember 100, Quill 100; karma spends in sessions (Tusk Guns → 10 at S3, etc.). As-of S2 shows Guns 10 (9 + smartlink) before the karma buy.
- Builder steps: name, metatype (+ reserved human-bonus panel), attributes, skills, magic (reserved spells/projection slot), cyberware (+ skillwire skill), gear, vehicles, deck & chips grid, circles, lifestyle. Every step shows points used and left.
- Fly-to rule: tall things are fitted by width and entered at the top. Roll results toast at the die and go to the sheet's roll log.

Checks: Playwright walk (fly, builder clicks, karma scrub, rolls, threads, palette) + iPhone 13: zero errors, no horizontal scroll. Gemini blind read: roll feedback was off-screen (→ toast), road lines through place labels (→ label backing); dock overlap at screen bottom is canvas cropping, left as is.

## 2026-11-13 (evening) — Harry's first-glance feedback: one tight cluster, nothing hides on zoom, a real quickbar

Harry's notes (abridged): the map is the anchor and should be huge, with every character on its left edge; use a real open map; stop changing *what* is shown when zooming (he couldn't find the builder for minutes); tall sheets ruin the rows; a big obvious "build a new character" place above the party; big readable text *over* small-scale detail instead of swapping; a tight cluster, not an endless vertical string; and the bottom bar was "quicklinks hidden behind Jump", so replace it with a real quickbar. Rules: Shaman summons free and pays for astral, Hermetic the reverse; skillwires drop racial bonuses and keep cyber; TNs can reach 0.

- **Layout** (world units): rulebook (index + 2×2 pages) | party column of six seats, sheets 3860×940 | **Seattle map 9000×8008** | session columns. People and thread rows sit under the seats, still on the map's left edge. The launcher sits above the party and straddles onto the map. Empty seats are dashed buttons.
- **Map**: central Seattle rendered from OSM *data* (one Overpass query, no tile server; a sub-agent did it): `assets/map/map-6000.webp` 1.3 MB plus `map.js` with the six places' fractional coordinates. Attribution is on the map.
- **No LOD swapping at all.** Every element is always drawn. Headline labels (`label()`) fade by on-screen size; labels that sit *over* content (the builder headline, page numbers, the map title) fade sooner and reach 0. Pages are always drawn at 1300 px and sharpened to 2600 px when close.
- **Sheets** are wide rows: identity/budget/ledger | attributes & skills/derived/damage/rolls | gear, ware & magic | **builder** (11 steps in 5 fixed columns at scale 0.30, under a 150-px CHARACTER BUILDER label). The fixed columns never rebalance, and reserved slots keep their size.
- **Quickbar** (replaces the nav bar): runner chips (damage dots, Actions, wound TN). A chip opens damage boxes plus its six best skills and Soak, each rollable. There is also **Round order** (Actions, then Coordination, then Palming, from p.3) and a free **Dice** pool. Jump moved to the title badge's ⌕ and ⌘K or /.
- Fly rules: a character lands on its name and skills (first 1790 px); a builder step lands on that step, from its fixed column offset. viewFor leaves room for the quickbar.

Checks: Playwright walk (overview, map, place, sheet, builder, step, book, region, launcher → new runner → builder name → Elf = 15 pts, quickbar roll + popover stays open, round order, free dice, session, NPC, threads), iPhone 13: zero errors, no horizontal scroll, phone bar 118 px. Gemini blind read: on the overview it named every region (rulebook, party with launcher and empty seats, map with all six places, sessions, quickbar). Fixed from its reads: the toast lost its CSS in the reassembly; the popover closed on roll (detached-target check); left-edge row names showed inside sheets. False reports, measured and left: "clipped place note", "missing Soak button".

## 2026-11-13 (night) — tight clusters at every scale; build mode; summons; buttons vs information

Harry's second round of feedback:
- **Golden ratio at every scale.** The sheet is 2100 × 1300 in two bands:
  - top: identity | attributes & skills | portrait;
  - bottom: combat, rolls and damage | gear, ware & magic | summons;
  - the builder is a small box in the bottom-left corner (scale 0.11; 4 packed columns plus All done; tallest 2743 of 2860).

  The whole cluster is 1.43:1.
- **Party on the map's right edge.** The map is now exactly the six seats' height.
- **Sessions are compact cards** (Harry: "every cell being almost entirely deadspace"). Each card's notes are grouped by who, with a portrait chip; karma sits under its runner. Cards are 3 to a row, in time order. People and threads are compact cards listing the sessions they appear in. The row grid, column washes, now line and rulers are gone; S6 carries a "Now" badge.
- **Build mode.** Tab and Shift+Tab fly between steps. A two-ended thread joins the step to its rule on the page and to the part of the sheet it writes. An **All done** step shows whether the build is legal and how many points are left; Esc or Done leaves.
- **Portraits.** The 27 TW runner tokens are ranked by archetype and metatype. Drag-and-drop an image onto a portrait, or onto empty canvas for art. Images are shrunk to 720 px JPEGs in localStorage.
- **Screen UI is paid for in blood; the canvas is cheap.** The bottom bar, title badge and help card are gone. The quickbar is TW's: one line of text at the top centre (`/`, ⌘K) that jumps or runs commands (`tusk guns`, `roll 6 tn 4`, `damage tusk 2`, `heal tusk`, `new runner`, `round order`, `summon`). Round order (a Next/New turn tracker), the dice tray and help are cards on the canvas.
- **Summons** (rules p.2): a summoner gets a Summon button and a picker of the 10 types. The roll is Magic vs 6 − Mental; a spirit's rating is the successes, an elemental's is successes + 2. The summon gets a little card in the sheet with buttons for damage, heal, take Drain and release. Sample shaman **Moss** sits in seat 5 with a City Spirit.
- **Buttons vs information.** Every pressable thing is a raised keycap with an ochre edge and a ledge, and it presses down. Information sits flat on tinted panels with no borders. Selected choices sink in and fill.
- **Tools roll their skill:** weapons, cyber weapons, medkit, deck, vehicles, spells, circles (Network and Etiquette) and lifestyle (Etiquette). The roll label names the tool.
- **Threads are drawn on the canvas** in world units: translucent, no labels, and the far-end dot flies you there.
- **Bugs fixed.** Firefox grabbed the map image when dragging (fixed with `draggable=false` plus a `dragstart` guard; Firefox pan is verified). Every circle showed as "Contact" because the level name overwrote the circle name.

## 2026-11-24 — SRD 5.2.1 bestiary and magic items (branch `srd-bestiary`)

The SRD print stopped at p.203. It now covers pp. 204–364. The generator is `build/srd/bestiary.py` (PyMuPDF on the reader's PDF; rows in reading order, fonts tell the parts). It writes `rigs/srd-bestiary.js`, the pp. 204–364 entries of `books/srd-print.json`, and the print line inlined in `campaign-srd.js`.
- **Counts.** All 331 stat blocks parse. The "CR n (XP" line count is 327: four wyrmlings and Young White Dragon print "CR 3 (700 XP; …)", which the new count includes. All 258 magic items parse, plus 85 rules sections and tables around them. Nothing is unparsed. Giant Fly (inside the Figurine) has no actions in the book; it lives with the other creatures (`home`). One PDF typo is read as printed: Young White Dragon's Int save "2".
- **Ids.** `srd-mon-<slug>`, `srd-item-<slug>` (the campaign's slug rule); rules are `srd-magic-items-…` and `srd-monsters-…`, with tables ending `-table`. A block that runs on into the next column or page carries `cont`, drawn as regions `<id>~2`.
- **Words.** Monster lines are composed from numbers. Item and rules lines (339) were written by two sub-agents to the house style and checked: no run of more than four book words. They live in `build/srd/summaries.json`. A 6-word overlap scan of everything new finds only type lines, language lines and game terms (as in P-65).
- **Canvas.** Monsters A–Z and Animals are `cards: true` parts. Beside its pages, each creature has a stat card in place of a slip: every number that rolls is a keycap, every name goes to its region, and spell names link to the spell. Cards are fitted by width + transform, because a CSS zoom change measured ~8 ms per read on this page. There are three arrangements, so short blocks fill their paper (≥77% full; 12 of 331 are under 80%). Fits are cached per creature. Cards are drawn after first paint: those in view first, the rest in 10 ms slices (done ~10 s after a cold first visit). Off-screen cards and chapter blocks use `content-visibility: auto`. Magic Items slips carry kind, rarity and attunement (`tag`, `slipH`).
- **Play.** Each card has "+ Add to S<n>" (and the quickbar: `monster goblin`, `add 3 goblin`, `damage goblin 4`). The monster files under the session being prepared (`state.foes`). The session card lists them with Hit Points and ± keycaps, and they join the round order with d20 + Initiative. Monster rolls go through toast → log → `logPush` as the GM's, so the Turnip Works desk link sends them. A natural 20 doubles the next damage roll's dice.
- **Engine bug fixed on the way.** `persist()` rewrote the whole saved record, dropping session notes, pockets and the log that other writers keep there (a roll after a note edit lost the note). `store.set` now merges; this is on `desk` too.
- **Load** (headless Chromium on hearth, 1400×900, first/repeat visit). `main` srd.html: 5.6/3.9 s. This branch: 6.1/4.7 s. Other tables are unchanged (index 4.4/3.0 s both).
- **Checks.** walk4, scan_layout (all five tables, Chromium + Firefox), and phone.py (srd, index, brp) all pass. A bestiary scan finds 331 cards drawn and nothing outside its card, in both engines. New slips: none overflow. Walks at 1400×900 and iPhone 13 (fly, open a card, roll, add, round order, reload keeps the monsters): zero errors, page scroll width 390 at 390 px.
- **Open.** ~950 older SRD slips already overflow by 2–27 px (pre-existing, not touched). `tests/builds.js` ember costs 91 on main too.

## 2026-11-29 — renamed Turnip Works Desk ("the Desk"); moved to turnipworks.net

Harry: Turnip Almanac becomes **Turnip Works Desk**, short form "the Desk" (its sibling Turnip Works becomes Turnip Works
Table, on another track). Repo renamed on GitHub to **giblfiz/turnip-works-desk** (the old URL redirects; the private
archive keeps its name; the local directory is still `projects/web/turnip-almanac`).
- **Renamed:** page titles, landing page, Start here / blank desk welcome, rule-gap notes ("the Desk decides"), README,
  SPEC, CLAUDE.md, NOTICE-EP2, GENERALIZING, DESK-PROTOCOL prose, file headers, the snapshot's `app` name.
- **Kept on purpose:** every storage key and IndexedDB name (`turnip-almanac-*`: renaming strands saved tables and stored
  books), `window.almanac` (tests), and the desk link's wire names (`info.src: "almanac"`, window `turnip-almanac:<cid>`,
  `BroadcastChannel('turnip-almanac')`, `<meta name="tw-almanac">`, TW branch `almanac-desk`).
- **Hosting.** desk.turnipworks.net = main (`deploy/site.sh --install` → /var/www/turnip-works-desk, deploy/nginx-desk.conf);
  desk-dev.turnipworks.net = the desk branch (`--install-desk` → /var/www/turnip-works-desk-dev, noindex, TW_HOME =
  table-desklink.turnipworks.net). The Turnip Works almanac-desk branch build moved from desk. to
  **table-desklink.turnipworks.net** (same tree /var/www/tw-desk and relay :8099; its Open the desk now points at desk-dev).
  One-level hyphenated names only: Universal SSL covers *.turnipworks.net, not two levels down.
  almanac(-desk).implausible.enterprises 301 to desk(-dev).turnipworks.net with path and query (deploy/nginx-redirects.conf).
- **Gotcha:** saved tables live per origin, so what a browser saved on almanac.implausible.enterprises does not follow
  the redirect (linked desk tables do: their store is on the TW server).
- **Checked:** curl 200 + titles on every host, 301s keep /shadowrun/?x=1 and /fifth-edition/; Playwright: 0 console
  errors on desk.turnipworks.net/shadowrun/ and desk-dev front page; desk link end to end (new table on table-desklink →
  Open the desk → desk-dev blank desk linked as GM → pick Shadowrun → table linked, TW deskPage set, "tusk guns" roll
  landed in TW chat with its verdict).

## 2026-11-29 — looks per genre; the fantasy look, three variants (branch `theme-fantasy`)

Harry: the pulp/paper look "doesn't look good… the ripped paper thing was a really cool idea… just not quite right"; new
direction is a look per game genre, starting with fantasy on the SRD table, like a classic fantasy sourcebook (his
reference: his own Homebrewery PDF, Path of the Destroyer).

- **Theme layer.** A table declares its genre in its scripts file (`<!-- genre: fantasy -->` in `src/scripts-srd.html`);
  `build.sh` writes it into the head script, which sets `<html data-style="fantasy" data-variant="…">` before anything
  draws. A genre's looks are kept per genre (`turnip-almanac-look:fantasy`); `?look=` picks one for a visit (leather,
  parchment, candle or a/b/c; pulp and classic on any table) and follows later picks. Options and the tuner both list
  the looks. Other tables keep the old key and pulp: pixel-compared against the branch before (no visible change).
- **A theme is CSS**: `src/theme-<name>.css` (custom properties, font faces, textures, treatments), plus one engine hook:
  `--lbl-cap` caps region headlines (world units; the foot stays put) and a headline that is fading sheds its slip.
- **Fantasy** (`src/theme-fantasy.css`, `assets/themes/fantasy/`): parchment, maroon Mr Eaves small caps over a gold rule,
  Bookinsanity body, Scaly Sans green zebra lists and green note boxes, gold bars at the foot of pages, drop caps, the
  classic stat block on every monster card (cream page, orange bars, red tapered rules, red labels). Keys: small maroon
  keys with a gilt rim and a ledge; large choices are raised parchment tiles; chosen sinks (gold, or maroon for tiles).
  Variants differ only in desk and card chrome, never in sizes, so they share one set of fits:
  A leather (oxblood desk), B all parchment (book-like), C candlelit (charcoal desk, warm vignette per card and on the view).
- **Fonts: the Homebrewery's CC BY-SA 4.0 Remakes** (Solbera and Ners). The standalone CSS was *not* usable as is: its
  "MrJeeves" and "ScalySansSmallCaps" are the commercial Mrs Eaves SC (Emigre) and Scala Sans Caps (Majoor) by their own
  name tables. Textures are ours (generated; the Homebrewery parchment's origin is unstated). `assets/themes/fantasy/NOTICE.md`.
- **Preview** without touching the live tables: `deploy/preview.sh fantasy srd` → https://desk.turnipworks.net/preview/fantasy/
  (nginx `location ^~ /preview/` → `/var/www/almanac-preview/`, noindex; own saved table, `srd-sample:preview`).

Checks: scan_layout OK on all three looks and on index (Chromium + Firefox); walk4 zero errors; phone.py ALL PASS on
leather and candle (pc-mira species); no horizontal scroll at 390; zero console errors locally and on the public preview.
First load (median of 3, cold): before 4.06 s load / 6.38 s settled; A 3.61 / 4.71, B 3.61 / 4.63, C 3.64 / 4.80 (no
paper masks to draw). Screens: `~/exchange/from-fauna/turnip-works-desk/screens/2026-11-29-fantasy-looks/`.
Open: leather texture is the stone's grain dyed (image quota ran out); the overview on a phone still sits low (as before).

## 2026-11-30 — panning the fifth-edition table is laggy (branch `perf`)

Harry, on his PC: dragging the fantasy table is laggy; responsiveness and load are "pretty important". Also: a dropped world
map picture is forced square.

**Pre-registered before measuring** (what I expect the top cost of a drag to be, with my confidence):
- 55%: paint + raster of everything on screen at every frame. `#world` is moved by a transform set from script, with no
  `will-change`, so it is probably not its own compositor layer; each pan frame repaints the candlelit look's textured,
  multiplied card backgrounds, gradients and wide shadows.
- 25%: style recalc over ~40,000 elements when `#vp` gains and loses `moving` at the start and end of every gesture
  (a hitch at the start and one 220 ms after the end, rather than steady per-frame cost).
- 15%: script in the frame loop (`labelPass` over every headline, `drawThreads`, edge arrows) at every frame.
- 5%: something else. pdf.js should not matter on the preview (no copy opened there); checked separately with a copy.
Expected drag p95 at 4× CPU throttle: 60–120 ms at overview.

**Measured** (`tests/perf.py`: Chromium on hearth's GPU, 1920x1080, CPU throttled through CDP; rAF frame intervals over a
3-second drag; long tasks from PerformanceObserver; a Chromium trace summed by event). Before = `theme-fantasy`, after = `perf`.

| scenario | 4x before p50/p95 (long tasks, worst) | 4x after | 6x before | 6x after |
|---|---|---|---|---|
| drag, overview | 92 / 1795 ms (7, 2.05 s); 10 frames in 3 s | 16.7 / 16.8 (5, 0.10 s) | 16.7 / 2043 (4, 3.1 s); 8 frames | 16.7 / 16.8 (5, 0.16 s) |
| drag, mid zoom over the bestiary | 16.7 / 45 (4, 1.15 s) | 16.7 / 16.7 (3, 0.07 s) | 16.7 / 33 (3, 1.44 s) | 16.7 / 16.8 (8, 0.14 s) |
| drag, close over a sheet | 16.7 / 16.8 (2, 0.19 s) | 16.7 / 16.8 (2, 0.06 s) | 16.7 / 16.8 (2, 0.28 s) | 16.7 / 16.8 (2, 0.10 s) |
| wheel zoom in and out | 16.7 / 16.8 (5, 0.70 s) | 16.7 / 50 (8, 0.53 s) | 16.7 / 33 (6, 1.06 s) | 16.7 / 83 (8, 0.29 s) |
| first load (median of 5), 1x / 4x | load 3.56 / 11.56 s, settled 19.6 / 31.4 s | 3.45 / 11.58 s, 19.5 / 31.9 s | | |

**What it was** (the pre-registration was wrong: not pixels; style, layout and layerization over ~40,000-56,000 elements):
1. The grabbing cursor: `#vp.panning { cursor: grabbing }` changed an inherited property on the canvas root, so the start
   and end of every drag restyled every element (0.37 s each on hearth, ~1.5 s at 4x). Now the cursor lives on a sheet
   (`#panshield`) shown only during a mouse drag (it also stops hover re-hit-testing under a moving pointer).
2. One visible `<select>` (the log's speaker) made Chromium lay out and repaint the whole table at every frame the canvas
   moved (found by bisecting the world's children; ~3 ms layout + ~17 ms paint a frame on hearth). The speaker is now a
   row of keys (E9), chosen one sunk.
3. Layerization: with ~56,000 elements every repaint or transform change re-layerizes every paint chunk (~10-12 ms a frame
   on hearth, mostly the book). The world's transform is now carried by a held Web Animation (equal keyframes, fill
   forwards; `setWorldTransform`), which goes to the compositor without layerizing and keeps the whole world painted
   (no cull-rect repaints at the edges). Idle CPU measured the same with it held. `#world` has `will-change: transform`.
4. Chapter blocks on `content-visibility: auto` were laid out and repainted whole whenever a pan brought one back
   (a 0.65 s frame at 4x over the bestiary). They stay `auto` while the table is being built (the sheets' fitting) and
   become ordinary content once fonts are in and the page is idle (`html.settled`).
5. The fantasy look's close-in shadow switch set `--card-sh`, an inherited custom property, restyling every element inside
   every card when the zoom crossed the line (0.5 s); it now sets `box-shadow` itself.
6. Headline fades: any repaint pays the full layerization, so during a zoom (wheel, pinch, flight) fades are redrawn at
   most every 300 ms and once when the zoom rests (`LBL_EVERY`). That is why the wheel's p95 rose (a fade frame costs
   ~35-50 ms at 4x, ~7% of frames) while its worst frames fell (0.70 s → 0.17 s at 4x). Left open: the remaining
   per-repaint cost is ~84 compositor layers (Overlap) times the book's chunks; cutting that would make zoom frames cheap.

**Map** (Harry's ruling): a picture dropped on a blank map keeps its shape: the map keeps its width (9225) and its height
follows the picture (2:1 → 4613, 1:2 → 18450); places keep their fractions; only the map's bottom edge, the attribution
on it and the places move. The party, the book and the history card are laid out from the nominal height and stay put.
The shape is saved (`mapAspect`); older saves take it from the picture when it loads.

Checks: walk4 (zero errors, Firefox pan), scan_layout on index, srd, brp (Chromium + Firefox), phone.py on srd and index
ALL PASS, builds.js as before (ember 91 pre-existing); srd walk on 1400x900, iPhone 13 and Firefox: zero console errors,
log speaker keys work, rects follow the camera, no horizontal scroll; deep zoom to 14x on index (pulp) and srd: no crash.

## 2026-11-30 — the fifth-edition shelf as a tree (branch `layout-trees`, off `theme-fantasy`)

Harry, after "I love this" on the fantasy look: our cards outrank the book's pages ("the Titterpig summaries … way more
important"), "trees everywhere" with white space ("we effectively have infinite space"), "truly different scales" by
importance ("classes are more important in most ways than monsters"); then the fan-out rule: every group holds 4–12
things (6–12 is the sweet spot), at every level, and lots of space between groups, a little between cards.
- **Engine (src/app.js, "the shelf as a tree").** A rig may publish `window.SHELF({ print, R, book })` → a tree of
  `{ t, kids, w?, lead?, pages? }` nodes and `{ e, card?, h?, band?, tag? }` entries. The engine (1) normalises the fan-out:
  a group over 12 splits into 2–3 neighbours or a group of bands, cut where the band changes (challenge, level, school,
  letter); a group under 4 joins its smaller neighbour; under 4 groups, the biggest splits; titles come from the bands,
  else first–last names for alphabetical runs, else "(1 of 2)"; (2) sizes headings bottom-up (2.6 × the cards' title size,
  or 0.075 × the side of the group's area, at most one ×2.6 step over its kids; siblings share one size); (3) packs every
  node with one packer: rows of columns in reading order, a column may stack small groups (masonry), rows broken by
  least squares for an even edge, shapes kept within 0.45–3.2 (pages exempt); (4) each section gets its pages under it as a
  band of thumbnails at 0.27 (one ×2.6 step under a slip's text); (5) the book region keeps the old footprint (≤ 40% of
  the map, ≤ PX − 2000 wide) and the cluster is scaled into it, so the map, party, sessions and history do not move.
  Tables without SHELF keep the chapter blocks (E2a), unchanged; `?shelf=chapters` shows them on the srd table too.
- **Our tree (rigs/srd-shelf.js).** Five sections: Character creation and classes (Making a character; Classes, one
  big card per class with its level table and subclass, its slips in groups under it; How species work; The species;
  Backgrounds; Feats), Playing the game (Abilities and tests; Actions and exploration; Combat; Damage and healing;
  Conditions; Rules glossary; the GM's toolbox), Spells (How spells work; cantrips; 1st–9th level, each by school),
  Bestiary (Reading a stat block; Beasts with the book's Animals folded in; Celestials and fiends; Constructs, oozes and
  plants; Dragons by family; Elementals and fey; Giants and humanoids; Monstrosities; Aberrations and undead; within a
  type by challenge), Equipment and magic items (three mundane groups, How magic items work, five rarities by kind).
  Equipment, magic items and the toolbox were sections of their own first: from the overview their names could not be
  read (two were ~300 units wide), so they joined bigger ones. All 1932 print entries are placed (checked).
- **Weights (R2).** Character and rules sections 1.27; class cards 1200×1560 at 1.27; conditions 1.27 inside; monsters
  0.62 (a stat card is 800×1000: without it the bestiary was half the book); the toolbox 0.79 inside its section.
- **Class cards** (rigs/srd-ui.js): numbers, a level table (features, subclass features in italics, every progression
  column the class has), subclass line; fitted by width + transform, the fit kept per class and look (localStorage
  `turnip-almanac-classfit:<look>`), first fit in idle time after the fonts (a CSS-zoom fit cost ~1.4 s of forced layout).
- **Own art hook.** `window.OWN_ART = { id: url }` (print id `srd-mon-…`/`srd-spell-…`/`srd-wizard`, or the rig's id):
  slips, stat cards and class cards show it when present (`artImg()` in the engine). Nothing loads it yet: the art pass
  adds its own script line.
- **Measured** (world units; the map is 9225 wide): book 6974 × 4324 (was 7380 × 4400). Text ladder in the bestiary:
  section heading 142 → type 35–54 → subgroup 13 → card title 4.8 → page print 0.57; classes: 146 → 91 → 35 → class card
  title 13 → slip titles ~3. Stat card 66 wide (was 140), slip 42–54 (was ~140), page 36 (was 153), class card 204.
  Deeper zoom reaches all of it (a page reads at ~12× of 14).
- **Checks.** scan_layout OK on all five tables (Chromium, Firefox); walk4 zero errors; phone.py: index, brp, lb, ep2 (`pc-vesna bg bg`)
  pass; srd fails "long press on the map makes a note" exactly as `theme-fantasy` does (pre-existing on that table).
  DOM check: 356 headings, none wider than its box or over a card; page scroll width 390 at 390 px; zero console errors
  (desktop, iPhone 13). Load (headless Chromium, 1400×900, DCL): theme-fantasy 3.3–3.9 s cold / 1.6–1.9 s warm; this
  branch 3.8–4.3 / 1.7–2.3.
- **Open.** The pages strip is per section (a creature type's pages are not one run); "Lifestyle and services (2 of 2)
  and buying magic" is the kind of name a merge after a split makes; monsters at 0.62 is a guess at "classes outrank
  monsters"; a group heading's size follows its extent, so small groups (How species work) carry smaller headings.
## 2026-11-30 — Our own art for the SRD table (branch art-fantasy, off theme-fantasy)
- **Why:** the SRD 5.2.1 has no art (Harry, 11-30, "nice to have"). One house style: sourcebook interior spot illustration,
  dip-pen ink and hatching under a restrained warm wash, floating on the page. Generated with Gemini's image tool (agy-run,
  subscription), our own briefs, original designs only, diverse people for the classes. `assets/art/srd/` (README, LOG).
- **Transparent, not multiply:** the generator paints a "photographed paper" that is not flat (grey-blue shading 215-255),
  which showed as a pale box on parchment. Post-processing fits a quadratic paper surface to the sure-paper pixels and
  takes it out by colour-to-alpha, plus a 4% edge fade; anything lighter than the paper becomes the card's own parchment.
- **Data:** `window.OWN_ART` keyed by print-index ids (`srd-wizard`, `srd-mon-<id>`, `section-<slug>` with `chapter`).
  Minimal rendering, a no-op without the data: a picture at the right of a slip (`slipHtml`), at the right of a stat
  card's header (`statCardHtml`, sized in em so it keeps its share at any fit; the cached fits self-correct), a vignette at
  the right of a chapter heading. The layout-trees helper is meant to do the real placement.
- **Done:** 8 of 12 classes. The image quota ran out at 17:37 (resets ~22:20). Prepared and not yet run: 4 classes,
  30 monsters, 7 vignettes (`/home/giblfiz/research/srd-art/`: shots.py, b03-b10 briefs; `queue.sh b03 … b10`, then
  review.sh per batch, accept.py, build_index.py).
Checks: scan_layout OK on srd.html (Chromium + Firefox), zero console errors; contact sheet and an in-app slip in
`~/exchange/from-fauna/turnip-works-desk/art/2026-11-30-srd-art/`.

## 2026-11-30 — fantasy-next: perf + layout-trees + art-fantasy merged, then Harry's follow-ups (branch `fantasy-next`)

Merged in that order off `theme-fantasy`. Conflicts: notes (both kept; the tree became P-69), style.css (both blocks),
src/app.js and rigs/srd-ui.js (two art hooks, see below); built html never hand-merged, rebuilt with ./build.sh.
- **One art hook** (src/app.js): `window.OWN_ART` in the art helper's format (`id → { src, w, h, kind, credit[, chapter] }`;
  a bare URL also read). `ownArt(...ids)`, `artImg(cls, ...ids)`, `vigArt/vigImg(title, id)`. Placement is the renderer's:
  vignettes stand in the heading band of a section or group on the tree (`art:` on the node in rigs/srd-shelf.js, else
  `section-<slug>`, else a matching `chapter`; each picture once), 4.5 headings tall with the space reserved by the packer;
  a class's picture at its class card's top right (`.cltop` flex; class fits cached apart with/without art, key `classfit2`);
  a creature's in its stat card header; a slip's at its right. No cover crops, no rounded boxes: the WebP sits on the paper.
  Art present today: 8 class pictures. No monster pictures or vignettes exist yet (quota); the hooks were checked with
  stand-ins (class pictures under `section-*` keys via a routed index.js): they land beside "Classes" and "Bestiary".
- **perf's `.chapblk` trick** still holds: tree sections are `.chapblk.secblk`. But a drag over the bestiary measured p95
  117 ms at 4x (layerize 1.07 s, paint 0.72 s): small stat cards on `content-visibility: auto` came back on screen by the
  dozen. `html.settled .bookcard { content-visibility: visible }` → p95 16.8 ms.
- **White space** (H): `GROUP_GAP = 2` (gaps between groups at every level, the page band and the sections, were 1×
  their heading size); cards keep their small gap.
- **Names** (H): generated names read plainly ("challenge 1–2", "levels 1–5", letter tabs "A–C", schools joined); the rest
  by hand in rigs/srd-shelf.js (`SHELF_NAMES`, `shelfNames`, applied via `tree.names`): "Levels and tiers", "Services and
  buying magic", "Beasts, challenge 0, B–G", "Features at levels 1–5". Counts only after small (depth ≥ 3) groups of cards.
- **Zoom** (not fixed): wheel p95 67–83 ms at 4x (perf's branch measured 83 today). Cause found: Chromium will not merge
  the world's sparse paint chunks into the animated world layer, so each becomes an "Overlap" layer (69–98); each fade
  repaint re-layerizes them all. Hiding the region tabs (`.rt`) cut layers 98 → 69 but did not move p95; reverted. A real
  fix moves headline fades onto the compositor (labels in their own layer, opacity by held animation): not cheap.
- **Measured** (tests/perf.py, 4x, hearth): drag p95 overview / bestiary / sheet 16.8 / 16.8 / 16.8 ms (perf: 16.7 / 16.8 /
  16.7); load 12.2 s vs perf 11.7 s. Unthrottled first load (median of 5, 1400×900): theme-fantasy 3.47 s, perf 3.49 s,
  fantasy-next 3.88 s (+0.41 s, the tree's own cost).
- **Checks.** scan_layout OK on all five tables (Chromium + Firefox); walk4 zero errors, Firefox pan; phone.py index ALL
  PASS; srd ALL PASS once the table has settled (20 s), but in the first ~15 s on a phone the class and stat card fits
  (46 long tasks, 6.5 s; perf's branch 27, 4.2 s) make the flick, double-tap and long-press checks miss (layout-trees
  misses two the same way). No horizontal scroll at 390; zero console errors desktop and iPhone 13.
  Screens: `~/exchange/from-fauna/turnip-works-desk/screens/2026-11-30-fantasy-next/`.

## 2026-12-02 — Performance audit & lightweight-shells direction (audit only, no code changes)

Profiled `/preview/fantasy/` (`fantasy-next` `ff02229`) in headless Chromium (1× and 4× CPU) to see why the full open-source SRD still feels slow to load and heavy when zoomed out. Full breakdown and prioritized plan live in `docs/PERFORMANCE.md`.
- **Key findings:** (1) Settled DOM is **60,752 nodes** (331 monster stat cards = 34,595 / 57%, 1,589 slips = 10,133, 364 pages incl. 2,154 `.region` + 2,154 `.rt` = 6,492, 4 sheets incl. builders = 4,344, 12 class cards = 3,605). (2) Cold load is 3.88 s / 13.6 s settled at 1× (**14.55 s / 52.2 s** at 4×, 35.2 s of long tasks). `fitSections()`/`fitCard()`/`fitCell()` still use CSS `zoom` (~1.5 s at 1× before paint, then repeated after `fonts.ready`), `pdf.min.js` (320 KB CDN) blocks load, and `statIdle` never pauses during gestures (early drag at t = 0.8–3.8 s drops to **~3 FPS**, 300 ms p50 / 767 ms p95 at 4×). (3) Wheel zoom hits 83 ms p95 / 717 ms max from **98 compositor layers** (88 `Overlap`, triggered by nested scales + `.rt` opacity transitions + `.lbl` mutations inside `#world`). (4) Sticky-note drag mutates `left`/`top` inside `#world` (**~6 FPS** at 4×, ~30 FPS at 1×). (5) `contentCoverage()` scans all 4,873 `nodes` every frame (3.85 ms at 4×) and `#world`'s `subtree: true` MutationObserver fires `knobsAll` (23 ms at 4×) on every stat-card insertion.
- **Harry's direction (12-02):** Stay on HTML/CSS (no WebGL/WebGPU, no pre-rendered overview screenshots/tiles while iterating). Do the **good-sense hygiene fixes** first (pause background queues on gesture, finish `CSS zoom` → `transform: scale()`, defer `pdf.min.js`, kill per-frame/observer waste, shared hover tooltip for `.rt`), and use **lightweight live shells** (hydrate stat cards, builders, and page regions only near readable zoom) to cut the 60k DOM weight cleanly.

## 2026-12-02 — perf-2: section 1 and the live shells, built and measured (branch `perf-2`, off `fantasy-next`)

The audit's plan (docs/PERFORMANCE.md, Gemini's pass with Harry), built item by item. **Host:** hearth shared the day with
a ~600% video render (load 10-20); every number below is under `nice -n -10` (the render slowed a little while tests ran).
Unniced, 4x numbers were 1.5-2x worse and noisy. **Baseline reproduced** on `fantasy-next` (2f52e4d, same art), 4x:
load 12.6-14.1 s (audit 14.55), early drag p50 375-483 / p95 759-802 ms (audit 300/767), wheel p95 83 (83.3), 94-103
layers (98-101), 60,788 DOM nodes (60,752 + the new art). "Settled" here = no long task for 5 s and html.settled:
63-67 s (audit 52 s by its own definition).

| 4x CPU (nice -10) | before (fantasy-next) | after (perf-2) |
|---|---|---|
| first paint (FCP) / load event | 0.45 s / 12.6-14.1 s | 0.36 s / 4.0 s (the table is built just after the first paint) |
| long tasks to settled / settled | 167-212, 42-48 s / 63-67 s | 67, 13 s / 47 s |
| early drag p50/p95, 0.8 s after load (table built before load) | 375-483 / 759-802 ms | 16.7 / 16.8 ms (two runs) |
| early drag, 0.8 s after the table exists (built after first paint) | (same as above) | 16.7 / 103 ms (one run; the first frames after the build) |
| drag overview / bestiary / sheet p95 | 16.8 / 16.8 / 16.8 | 16.7 / 16.7 / 16.8 |
| wheel zoom p95 (max) | 83 (750) | 50-65 (550) |
| sticky-note drag p50/p95 | 16.7 / 203 (ecf4764; on fantasy-next a note could not be dragged) | 16.7 / 16.8 |
| DOM nodes at overview / compositor layers | 60,788 / 94-103 | 22,347 / 53-69 |

**Section 1, item by item** (4x, niced, alternating before/after runs):
- Pause background queues under gestures: early drag p50 1083 → 33 ms and 967 → 17 ms (two pairs); p95 still 320-1400
  ms from load-time tasks that no queue owns. Paid.
- Notes on a transform: 203 → 297 ms p95 (plain transform still layerized the table and hit-tested every frame) — did
  not pay alone; with a held Web Animation and #panshield during the drag: 66.7, and 16.8 with the shells. Paid.
- contentCoverage → contentCovers (sorted list, stops at the answer): 9.3 ms → 0.008 ms a frame at 4x (in-page
  microbenchmark, same answers over the map, a page and empty space). Grid writes skipped in looks without a grid;
  knob observer narrowed to the world's and cards' own children (stops the 23 ms knobsAll on every stat card drawn).
  End-to-end wheel/drag differences were inside the noise. Kept (they cost nothing).
- `.rt` made on first hover/flash: −2,154 nodes, layers 94 → 53 at overview, 98 → 69 over the bestiary. Wheel p95
  inside the noise on its own. Kept.
- pdf.js on demand, pulp-only chew/paper: first paint 0.74 → 0.48 s; load within noise. Kept. Not done: trimming the
  Google Fonts request (Libre Baskerville and Inter are the fantasy faces' fallback glyphs, so the request stays and
  dropping 4 unused families saves only CSS bytes) and `font-display: swap` (a visible font flash for no measured gain).
- CSS zoom → width + transform in fitSections/fitCard/fitCell, section fits kept in localStorage: the biggest load win
  (cold load at 1x 7.1 → 2.4 s; 4x 32 → 17 s with the old storm; longest task 20.9 → 4.9 s). fitInto (SSR summons)
  keeps zoom. Fits come out within a few per cent of the zoom fits, so some sheet/session/builder lines wrap at a
  different word (pixel diffs 4-12% on those views; the same contents at the same places). Not done: caching shelfTree
  (~0.3 s at 1x; deferred).
- Nginx immutable caching/gzip: not touched (live config; noted for Harry).

**Section 2, live shells.** Stat cards: far away, the card's own box + its real header + one element painting the rest
(lines as strokes of their colour, keys as blocks of their face, rules), shapes read from a hidden off-screen measuring
card; drawn in full at ~90 px near the view, back to a shell under ~45 px / far, in quiet moments; flyTo, the quickbar's
`monster goblin` / `add 3 goblin`, add-to-session and dice draw the card in full first. Header does not move at the
hand-over (0.00 per mille). Builders: cells kept (ids, boxes), contents painted from a measured full draw; mounted at
~150 px, on a press or in use (Tab, flights to steps). Regions: attached near reading size or when anything reads a
region node's `el` (flights, threads, search). Lessons: (1) any change in the world, or a transform changing anywhere,
costs a layerization of the table (~35-100 ms at 4x), so nothing hydrates under a gesture below ~260 px and measuring
boxes keep their classes and never carry a transform between frames; (2) measuring at overview size (5 px cards) was
a full measure per frame; (3) switching all chapter blocks to visible at "settled" was a 4 s task: now one block per
quiet moment.

**Other fixes on the way.** A note could not be dragged by its grip in any look (the ⋯ button covered it). Seven
section vignettes re-encoded 1200 → 1000 px (2.10 → 1.32 MB, transparency kept). The table is built after a first
paint (requestAnimationFrame + timer), so the quickbar and the desk show at once.

**Checks.** scan_layout OK on all five tables (Chromium + Firefox); walk4 zero errors, Firefox pan; phone.py srd
(`pc-mira species species`) and index ALL PASS; zero console errors and no horizontal scroll at 390 px on all five
(desktop and iPhone 13); shell and builder checks (/tmp scripts: hydrate/dehydrate, commands, dice, add, cells don't
move) pass on all tables. Under 4x CPU, phone.py's flick, double-tap and long press still miss in the first ~40 s on
both fantasy-next and perf-2 (pass after that): touch pans at builder zoom still layerize every frame on a 3x phone.
**Open:** settled DOM 22.3k, not under 20k: the 1,589 slips (10.1k) and 12 class cards (3.6k) are not shells yet
(Harry, 12-02: shells for everything at that scale — next); wheel p95 50-65 ms (headline fades repaint 53-69 layers:
compositor fades, the audit's deferred item).

### 2026-12-02 (later) — live shells generalized (Harry: "That's not just monster cards. That's things at that scale.")
`liveShells(kind)` in src/app.js: one pass (lsPass, frame loop) hydrates items near the view past a kind's inPx (under a
gesture only past busyPx), one quiet-moment sweep (lsFar) puts far/small ones back; flyTo, search, the quickbar and
back-links hydrate first (lsHydrate). `freezeKind`: an item is built as before; going far, its contents are kept and
replaced by shellOf (shapes painted by one element, pictures at their places and crops, big text kept real) or a kind's
own cheaper shell; coming near, the kept contents go back exactly. Users: slips (title and picture kept, text and page tab
as lines and a tab, 40/22 px), class cards (30/16), sheets outside the builder (300/170, pinned while their builder or a
thread is in use, names and big numbers kept real), stat cards and builders on their own hooks. Session, people and
table cards (~700 elements together) are left as they are. Lessons: the sweep reads in idle slices and writes in ~120 ms
chunks (one world change per slice was ~800 repaints; one write of everything was a 6 s stall; reading the viewport
between writes laid the table out per item); it starts only after the table has settled. scan_layout draws sheets in
full before scanning (almanac.lsHydrate).
Final 4x (nice -10, quiet host, 7b59c65): first paint 0.34 s, load 3.8 s, early drag 16.7 / 33 ms, drags 16.7-16.8,
wheel p95 67 (max 583), note 16.8, DOM at overview 13.3k (was 60.8k; 22.3k with stat-card shells only), layers 53/69,
long tasks to settled 181 / 24.6 s (was 167-212 / 42-48 s), longest task 2.5 s (was 7-8 s), "settled" by the strict
5-s-quiet metric 76 s (was 63-67 s: the sweep spreads its chunks over the first minute).

## 2026-12-02 — Harry's notes: blur, our card first, no zoom cap, save keys (branch `notes-1202`, off `perf-2` + `interp-cards`)
**Blur (item 0): real, and perf-2 caused it.** An instant zoom (setView 3x then 14x over the dragon cards, 1x screen)
rested as an upscaled bitmap on perf-2, still so 10 s later (sharpness 341), crisp on fantasy-next (1010). Flights into the
book did not show it here (headless Chromium 1208 on Linux, Chrome 158 on summerhome, 1x and 4x CPU, software raster);
the zoom did. Mechanism, from Chromium's cc/layers/picture_layer_impl.cc: the world rides a held Web Animation (since
`perf`); an animating layer keeps its raster scale unless the ideal grows 1.5x under narrow conditions, and when it does
re-pick one for a layer bigger than the screen it caps it near one device pixel per layer pixel; a `will-change:
transform` layer keeps its raster scale too. fantasy-next's `moving` class toggle on #vp at rest sometimes shook it loose;
perf-2 removed the toggle. Tried (jump test, 14x / 40x): re-create the animation at rest (83, worse); plain transform
keeping will-change (117); class toggle on #vp (727 once, 107-166 on repeats); new keyframes rounded to device pixels
(7); a 1-px change of the layer's bounds (650 / 31); `will-change: opacity` or a 3D transform at rest (crisp 2814 / 1093,
but drags 0.35-0.8 s and wheel 0.9-2.5 s p95 at 4x). Kept: `restWorld()` after 600 ms still, only when the world is drawn
past one device pixel per world unit: animation dropped, transform on the style, `#world.rest` drops will-change (2814 /
1093, crisp). Farther out the cap does not bite and the animation stays (book-level jumps 0.12-0.5x crisp). Cost (perf.py,
srd, hearth, same afternoon): 4x CPU, perf-2 → this branch: drag overview 66.7 → 76.6 ms p95 (same mechanism, noise),
bestiary 16.8 → 66.6, sheet 16.8 → 16.8, wheel 66.7 → 816; 1x CPU: bestiary 16.8 → 29.2 p95 (max 66 → 400), sheet max
33 → 183, wheel p95 33.3 → 33.3 (max 400 → 233). That is one long paint of the whole table when a gesture starts after
resting close in (the world becomes a layer again): ~0.2-0.4 s at 1x, ~0.9 s at 4x. Also found: a transformed element is
drawn at its left/top rounded to the pixel but measured unrounded, ~0.4 world units on the book's chapter blocks:
invisible at 1x, hundreds of pixels at 2,000x. place() now writes whole pixels.
**Our card first (item 1).** `flyTo(id)` goes to `idx-<id>` when the print id has a card of ours; a card's links to
itself (its "page N", its name) and a thread's far end go to the book (`flyTo(id, true)`); double-click/tap still goes
into the thing under the pointer. Search lists the book's regions (kind rule) and now lands on our cards; `monster troll`
already went to the stat card. All 710 rule targets of the links drawn on the table have a card. Spells: levels first,
"Cantrips (level 0)" leading, "How spells work" last.
**No zoom cap (item 2).** MAX_S 14 → min(12,000, 24,000 / devicePixelRatio). Chromium draws the world to 14,000x on a 2x
screen and nothing at 17,000x. A page wider on screen than its 2,400-px render gets a detail canvas in screen space
(#pagedet, over the world, under threads and the quickbar), drawn for the resting view and hidden on any move; at most
4096² px (~64 MB) and 8192 a side. Inside the world, a canvas past ~1,500x was drawn with its top-left cut away (same
pixel rounding), so it is not inside. A page flashing after a jump waits for its detail, so the highlight shows. A jump to
a passage now fits the region (Burning Hands: 14 → 94x; Minor Illusion's region 47x).
**Save keys (item 3).** On stat cards the check key and the save key are one width (4.4em), one column; "save" is inside
the save key above its die, bold when proficient; 8 px between them. The sheet's abilities are a different pattern (the
number is outside a bare ⚄ key, with a ● for proficiency): left as is.

## 2026-12-03 — the speed tuner, a dev build (branch `speed-tuner`, off `notes-1202` 0e4351f; preview /preview/speed/)
Harry: load and early drag "much improved"; "the fully zoomed out view is still very slow" (drag and wheel, on his PC);
"Let's get a tuner up in here … dials for how aggressively we drop page elements, and maybe a tick or two for fix 2 & 3".
**Built.** A Speed panel (Options → Speed tuner…, or the quickbar command `speed`), saved under `turnip-almanac-speed`,
overridden by `?speed={json}` (tests/perf.py `--speed`); everything applies live. A readout (bottom left, on by default,
click opens the panel): frame p50/p95 over 2 s from rAF, dropped frames, DOM count, full / shell / in-picture items,
world units per screen px. Dials: cards full at (stat-card px, default 90; every kind keeps its proportion), while moving
only past (260), near = screen plus (0.5 screens), shells come back after (400 ms) in batches of (120 ms). Ticks: plain
far-away cards under a slip size (fix 2; texture → one flat layer of its average colour, multiplied, so each card keeps its
colour; class on the world's children, never #world), the book as one picture under 700 px (fix 3; `+` sheets, session
and people cards and the map), hold the picture until a zoom stops, how the insides hide (opacity 0 on their own layers /
content-visibility / visibility), sharp at rest (restWorld, default off), camera held animation / plain transform.
**The picture** is a canvas drawn from the live layout (no screenshots): every element's own background colour (texture
multiplied by its average), the painted shells' shapes parsed back out of their greekOf gradients, slip text lines,
pictures and page canvases, and text (word lines where readable at that scale, bars where not). ~67k draw operations
for the book, read once in an idle moment after settling; redrawn 1.5 s after a change in its content (changes inside a
live-shell item are ignored: a stat card's damage does not redraw it). Screen diff against the DOM at the same view (1600×1000):
overview 0.8 mean abs (0.45% of pixels off by >24); book filling the screen (forced) 3.7 / 3.0%; half the book 7.6 / 8%.
It is often sharper than the DOM there (the held animation's raster scale); group headings the DOM drew too faint to see
show in the picture.
**Measured (perf.py, srd, hearth headless GPU, 4x CPU, overview; `wheel-overview` is new: wheel in then out at the full
zoom-out; two runs where two numbers):** drag p95 16.8 ms in every config except plain transform (66.7, 34 frames over
20 ms). Wheel: all off p95 478/252, max 1050/1017, 27/39 frames in 3.4 s; plain only 924/870 (worse: the restyle at the
crossing); picture only 50/67, max 217/200, 138/140 frames; plain + picture 67/208; + sharp 229; + plain transform 250;
content-visibility hiding 100 (longest task 1.35 s); no hold 110, max 1100. Final defaults (picture on, plain off): wheel alone p95 47/50, max 250/217, ~147
frames; after a drag in the same page p95 217/207 with one 1.17 s stall (twice): not yet explained (suspect the sweep putting
pictured items back to shells, allowed since e9f8285 in opacity mode). Bestiary (mid zoom) unchanged: drag p95 16.7 → 16.8, wheel 66.6 → 66.7. Main dial (plain + picture): 40 px wheel
p95 75 max 450, 300 px p95 50 max 217 (one run each, inside the noise). Swapping the book back from the picture, one jump
at 4x: content-visibility on the region 1.4-1.9 s; classes on the sections instead 0.65-0.9 s; opacity 0 on section
layers 0.3-0.43 s, the same as the jump with no picture (0.3-0.5 s).
**summerhome (M1 Max, Metal, Chromium 1208 headed, 120 Hz, 1600×1000), overview, all off vs defaults+plain:** dpr 1 drag
p95 9.8/9.8 vs 9.7/10.1 (max 18-34 vs 17); wheel p95 9.6/16.7 vs 9.5/10.2, max 542/517 vs 110/108, frames 299/247 vs
369/355. dpr 2: drag the same; wheel max 500/341 vs 135/125, frames 170/133 vs 336/348. A strong GPU drags the overview
fine either way; Harry's drag slowness did not reproduce here or headless (his GPU is the open variable: the readout on
his PC is the instrument for that).
**Lessons.** A class on a region with a `> :not(.x)` child rule restyled the whole region (15k elements) at every swap.
`--ignore-gpu-blocklist` is what gives Playwright's Chromium the M1 over ssh (without it: SwiftShader). Stat-card shells
paint ~200 gradient layers each (~66k for the bestiary): the likeliest raster cost on a weak GPU, and the next lead.

## 2026-12-03 (later) — drag-lag readout; the motion picture (branch `speed-tuner`, preview /preview/speed/)
**Lag readout** (4610429). Harry: "I'm able to get my mouse to outrun the drag": latency, not frame rate. At each frame of
a drag: ms = the frame's time minus the hardware time of the newest pointer event it shows (frames with no new event count
as 0: the hand is still), px = the hand's speed over the last events × that. Live and p95 in the readout; almanac.lag().
A Playwright drag cannot outrun the page (each synthetic move waits until handled), so headless numbers understate it.
**Round 2 held** (Harry wants to talk strategy first): pictures at every tree level and one-image shell outlines are in
`git stash@{0}` and `/home/giblfiz/projects/web/speed-tuner-round2-wip.patch`, not committed.
**Motion picture** (Harry: "one big blurry image that drags in smoothly, and then it gets drawn properly as it sits").
One canvas of the whole world, ≤4096 px on its long side (4096 × 2968 on the SRD table, ~49 MB), drawn by the region
pictures' drawer from each world child (its own paper, then picModel of its insides), in idle slices after settling
(~10 s on hearth at 1x) and again when a child changes (live-shell swaps do not count). Headlines are their own small
canvases, given the live label's opacity when a gesture starts. It sits under #world in its own layer on its own held
animation. A drag, wheel or pinch starting farther out than 0.5 world units per px puts #world at opacity 0 and the frame
loop waits; after 150 ms with no move and no finger down #world comes back and the picture stays under it two frames +
120 ms more. Missing tiles therefore show the picture: no flash frame in the screencast checks (largest mean difference
from both the picture and the final view 0.07-1.7 /255).
Measured (lag readout p95 ms / px, p50 ms; "sharp" = first screencast frame equal to the final view after release;
Bestiary, Monstrosities). hearth 4x: 0.6 u/px off 13/12 (11), on 4/4 (3); 2 u/px off 13/13 (12), on 11/8 (3); 8 u/px off
12/12 (11), on 11/7 (3). Sharp after release with it on: 1.4-1.6 s at 4x, 0.54-1.18 s at 1x (off: 0.06 s, or 1.5 s at 0.6
where cards are drawn in full after the drag). summerhome (M1 Max, headed, 1x): lag p95 7-8 ms off and 6-8 on, sharp
0.29-0.56 s on. Neither machine reproduces Harry's lag (headless input waits for each event), so his PC decides.
The time to sharp is the frame loop's deferred passes and the table's raster once it is visible again; the region
pictures (book / sheets) no longer matter during far-out gestures, only for that redraw at rest and closer than 0.5.
**Stale picture fixed** (H: after adding a character and changing portraits a drag showed "who used to be there").
Causes: changes inside live-shell items (sheets, cards) were ignored, moves (style left/top) were not observed, and every
change redrew the whole canvas 1.5 s later. Now: units = each world child, but the book is its paper plus each section;
two hooks: (1) a MutationObserver on #world's subtree with childList, text and style/class/src/value/checked/open
attributes (the picture is a picture of the DOM, so a change that reaches the screen goes through it), ignoring
live-shell swaps (mpQuiet around hydrate/dehydrate/write and the SRD stat card's shell/render), the zoom passes'
transient classes, headline fades and page-region attachment; (2) lsSet, the one path every saved-state write takes
(persist, pockets, notes, the log, monsters, the map, history), which compares each unit's fingerprint (box, element
count, text length, picture sources) for changes (1) cannot see (form values, canvases). A changed unit's old and new
boxes are repainted (clip, clear, redraw the units under them) in idle time (timeout 250 ms); a change outside the
canvas rebuilds it. Safety net at gesture start: pending changes in or near the view are painted synchronously; one
that needs a whole book section read (>4,000 elements) keeps the real table for that gesture. Checked: a new
character, a portrait and a session monster's damage show in the picture mid-drag 40 ms after the change and 1 s after.
**A picture from the first frame** (H: "a brand new table is one where we can probably use a sort of default picture").
On load, in order: this browser's own last picture (IndexedDB `turnip-almanac-motion`, per campaign and look, WebP,
saved ~4 s after a redraw settles), else the shipped default (`tools/motion-default`, run by deploy/preview.sh and
site.sh: renders the default campaign in headless Chromium, writes motion-<campaign>.webp (~210 KB, 4096×3153) + .json
fingerprint, and names it in <meta name="motion-default">, so a table without one requests nothing), else the old build.
A picture is adopted only if the look and every book unit's box match; other units whose box moved, and all units
outside the book when the saved state differs, are repainted after settling (until then the safety net paints any near
a gesture). Time to motion picture (hearth headless, from navigation): 1x none 10.0 s, shipped 2.4 s, own 1.8 s, own
with a changed table 1.9 s; 4x 40.4 s → 8.5 / 10.4 / 8.2 s (load + decode 2.4-4.6 s of it). Public: fresh 3.7 s, returning 2.4 s.
Fleet first failed on walk4: the shipped-picture request 404s on tables without one (console errors); fixed by the meta.

## 2026-12-10 — the big merge: `combined` = speed-tuner + desk, one dev build (desk-dev.turnipworks.net)
Harry: "go ahead and do the big merge … everything merged together into one run, and I'll do some testing."
**Branch `combined`** off `speed-tuner` (80463b8, which already held srd-bestiary, theme-fantasy, layout-trees,
art-fantasy, fantasy-next, perf, perf-2, notes-1202, interp-cards, fleet-test, the speed tuner and the motion picture),
with `desk` (5fab8df: the desk link, the blank desk and Start here, desk-dev hosting) merged in. The persist() merge fix
was already in on both sides (d221880 = bec68d7) and so was the five-table front page (7223f0f).
**Conflicts and how they went.** build.sh: speed-tuner's genre line and build-after-first-paint wrapper kept; orient.js
goes in at top level before the wrapper (window.ORIENT exists before the table builds). deploy/site.sh: desk's side (a
superset: TW_HOME, the blank desk as the dev front page), with speed-tuner's motion-default step after it. style.css: both
blocks. app.js: the store comment (speed-tuner's), Options menu (Speed tuner… and Turnip Works table… both), and the two
end blocks one after the other, desk's test handles added to window.almanac with Object.assign. Built pages rebuilt.
**Interactions, checked in code and live.** Desk-link updates reach the motion picture through its existing hooks:
logPush (rolls and chat both ways) writes with lsSet and redraws the log card (the #world MutationObserver); the store's
merge writes with lsSet; a newer server copy reloads. Live: a TW chat landed in the Desk log 0.2 s after it was said and
the motion picture repainted 0.7-1.0 s later (pend back to 0); a drag at the overview then showed the picture with it.
**New:** the pawn buttons and the snapshot read a sheet that is a live shell from its kept contents in an inert document
(twSheetOf: nothing loads, nothing on the canvas changes); an ask draws the sheet in full first (lsHydrate, as flyTo).
Before this a shelled sheet gave a pawn no buttons. Checked with the sheets as shells: 4 pawns with 39-51 buttons, and an
ask for Mira's Strength check answered by her sheet ("d20 −1 → 16", info.button = the ask id).
**Desk link end to end** (table-desklink, new table → `tw.desk.open()` → desk-dev blank desk linked as the GM, token out
of the address → Fifth edition → the table linked, fantasy look (candle), TW deskPage set → Mira's roll in TW chat with its
verdict → TW chat in the Desk log → party on the table → ask answered). Zero console errors.
**Retired previews:** /preview/fantasy/, /preview/fantasy-trees/, /preview/speed/ on desk.turnipworks.net 302 to
desk-dev's /fifth-edition/ (deploy/nginx-desk.conf; only those three locations added; the live tables untouched).
**Checked:** all five tables and the blank desk on desk-dev load with zero console errors; `speed` opens the tuner;
Start here reads well in the fantasy look. Fleet (tools/fleet-test, desk-dev, 5 tables): PASS 16/16 main, 5/5 WebKit;
one MIXED (phone, Lady Blackbird: double-tap and long-press failed on summerhome, passed on thor).
**Harness lesson:** with the Turnip Works page (WebGL) open in the same headless Chromium, the Desk popup sometimes
stopped answering for minutes (twice, never with TW closed): close the TW page once the desk is paired and act for the
table through the relay's GET API.
