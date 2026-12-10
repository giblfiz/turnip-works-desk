
(() => {
'use strict';
// Turnip Works Desk ("the Desk"; Turnip Almanac until 2026-11-29). One tight cluster: book | party | the map (the anchor) | sessions.
// Nothing changes what it shows when you zoom. Big headline labels sit over regions and fade only once
// they are bigger than the detail under them.
const C = window.CAMPAIGN, R = window.RIG;
// an illustrated edition (books/<sys>-art.js): its art regions join the book's index, and the table expects that file
if (window.BOOK_ART?.[C.book.id]) { const A = window.BOOK_ART[C.book.id]; C.print = [...(C.print || []), ...A.art]; if (A.file) C.book.file = 'books/' + A.file; if (A.pages) C.book.pages = A.pages; }
const $ = (s, r = document) => r.querySelector(s);
const vp = $('#vp'), world = $('#world');
// ---- the speed tuner's settings (dev build, H, 3 Dec: "let me fiddle with the dial and figure out what feels right").
// Read once here, so the camera, the live shells and the frame loop see them from the first frame; the panel (near the
// end of this file, openSpeed) changes them live. A ?speed={json} in the address overrides the saved ones (tests).
const SPEED_KEY = 'turnip-almanac-speed';
const SPEED_DEF = { hud: true, fullAt: 90, busyAt: 260, near: 0.5, backAfter: 400, chunk: 120,
  plain: false, plainAt: 30, pic: true, picAt: 700, picMore: false, picHold: true, picHide: 'op', motion: true, motionAt: 0.5, restMs: 150, sharp: false, cam: 'anim' };
const SPEED = (() => { let o = {}; try { o = JSON.parse(localStorage.getItem(SPEED_KEY) || '{}'); } catch {}
  try { const q = new URLSearchParams(location.search).get('speed'); if (q) o = { ...o, ...JSON.parse(q) }; } catch {}
  return { ...SPEED_DEF, ...o }; })();
// (storage keys and IndexedDB names keep 'turnip-almanac' for good: the app's old name; renaming them would lose saved tables)
const STORE_KEY = C.id ? `turnip-almanac-2:${C.id}` : 'turnip-almanac-2';   // one saved table per campaign
let FROZEN = false;   // set while going back in history, so nothing on the way out overwrites the restored record
const lsSet = (k, v) => { if (!FROZEN) localStorage.setItem(k, v); if (typeof MP !== 'undefined' && MP) mpStateWrote(); };   // (MP: the speed tuner's motion picture checks what the write changed)
const store = {
  get() { try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch { return {}; } },
  // merge into the saved record: persist() names only its own keys, and must not drop what the other writers keep there
  // (session notes, pockets, the log, the GM's monsters); before this, a roll after a note edit lost the note
  set(v) { try { lsSet(STORE_KEY, JSON.stringify({ ...this.get(), ...v })); } catch {} },
};
// Linked to a Turnip Works table, the server holds this campaign's record (see THE STORE below). Ask for it at once, before
// the canvas is built, so a newer copy from elsewhere lands with one quick reload at load time, not a jump later.
const twEarly = (() => { try {
  const K = 'turnip-almanac-tw:' + (C.id || 'ssr'); let L = JSON.parse(localStorage.getItem(K) || 'null');
  const m = location.hash.match(/[#&]tw=([^&]+)/);
  if (m) {   // a pairing link (TW's "Open the desk"): record it now and take the seat token out of the address bar
    const o = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')))));
    L = L && L.cid === o.c ? { ...L } : { pawns: {}, rev: 0, synced: null };
    Object.assign(L, { relay: String(o.r).replace(/\/$/, ''), cid: o.c, token: o.s, areaHint: o.a || null, page: o.p || null, on: true, fresh: true });
    localStorage.setItem(K, JSON.stringify(L));
    const q = new URLSearchParams(location.hash.slice(1)); q.delete('tw'); history.replaceState(null, '', location.pathname + location.search + (q.toString() ? '#' + q : ''));
  }
  if (!L?.on) return null;
  if (sessionStorage.getItem('tw-reloaded')) { sessionStorage.removeItem('tw-reloaded'); return null; }
  return fetch(`${L.relay}/c/${L.cid}/desk/store?seat=${encodeURIComponent(L.token)}`, { cache: 'no-store' }).then(r => r.ok ? r.json() : { rev: 0 }).then(g => {
    const raw = localStorage.getItem(STORE_KEY) || '{}', theirs = JSON.stringify(g.state || {});
    if (g.rev && g.rev !== L.rev && theirs !== raw && (raw === '{}' || raw === L.synced || !L.rev)) {   // nothing of ours unsaved: take theirs
      localStorage.setItem(STORE_KEY, theirs); const cur = JSON.parse(localStorage.getItem(K) || '{}');
      localStorage.setItem(K, JSON.stringify({ ...cur, rev: g.rev, synced: theirs }));
      sessionStorage.setItem('tw-reloaded', '1'); location.reload(); return 'reloading';
    }
    return g;
  }).catch(() => null);
} catch { return null; } })();
const saved = store.get();
const state = { notes: saved.notes || null, pins: saved.pins || ['map', 'now'], live: saved.live || {}, choices: saved.choices || {}, rolls: saved.rolls || {}, extra: saved.extra || [], portraits: saved.portraits || {}, art: saved.art || [], done: saved.done || {}, summons: saved.summons || {}, vis: saved.vis || {}, mapImg: saved.mapImg || '', mapAspect: saved.mapAspect || 0, order: saved.order || null, removed: saved.removed || [], rollCount: saved.rollCount || {}, adv: saved.adv || {}, checks: saved.checks || {}, summonPick: {}, asof: {}, build: null };
let dirty = true;
let openPop = null;
const qdice = { pool: 4, tn: 4 };
const persist = () => store.set({ notes: state.notes, pins: state.pins, live: state.live, choices: state.choices, rolls: state.rolls, extra: state.extra, portraits: state.portraits, art: state.art, done: state.done, summons: state.summons, order: state.order, removed: state.removed, rollCount: state.rollCount, adv: state.adv, checks: state.checks, mapImg: state.mapImg, mapAspect: state.mapAspect, vis: state.vis });

const nodes = {};
const lodNodes = new Set();                       // kept for the engine; nothing registers LOD any more
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
// left/top in whole pixels: the browser draws a transformed element at its offset rounded to the pixel (in its parent's
// units) while measuring it unrounded; at deep zoom that gap was ~0.4 world units, hundreds of screen pixels (2 Dec)
function place(e, x, y, w, h) { e.style.left = Math.round(x) + 'px'; e.style.top = Math.round(y) + 'px'; if (w != null) e.style.width = w + 'px'; if (h != null) e.style.height = h + 'px'; }
let nodesVer = 0;   // bumped whenever a node is registered (contentCovers keeps its own list of boxes by it)
function reg(id, o) { o.id = id; nodes[id] = o; nodesVer++; if (o.el) o.el.dataset.id = id; return o; }
function add(parent, cls, x, y, w, h, html) { const e = el('div', 'n ' + cls, html); place(e, x, y, w, h); parent.appendChild(e); return e; }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// headline label: big readable text laid over a region; fades as it grows past readable
const labels = [];
function label(parent, text, x, y, size, opts = {}) {
  const e = add(parent, 'lbl' + (opts.over ? ' over' : '') + (opts.cls ? ' ' + opts.cls : ''), x, y, opts.w ?? null, null, esc(text));
  e.style.fontSize = size + 'px'; if (opts.align) e.style.textAlign = opts.align;
  labels.push({ e, size: size * (opts.k || 1), over: !!opts.over, fade: opts.fade || null, ww: opts.w != null ? opts.w * (opts.k || 1) : null, s0: size, y0: y, k: opts.k || 1, region: !opts.over && !opts.cls });
  if (!opts.over && !opts.cls) labelsTheme(labels.at(-1)); return e;
}
// a look may cap the region headlines (CSS --lbl-cap on the root, in world units): a capped headline keeps its foot where
// it was, so it still sits just above the thing it names (H, 29 Nov: the headlines "fight each other")
let labelCap = null;
function labelsTheme(one) {
  if (!one || labelCap == null) labelCap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lbl-cap')) || Infinity;
  const cap = labelCap; for (const l of one ? [one] : labels) { if (!l.region) continue; const s = Math.min(l.s0, cap);
    l.e.style.fontSize = s + 'px'; l.e.style.top = (l.y0 + (l.s0 - s) * 0.86) + 'px'; l.size = s * l.k; l.ww = null; l._o = null; }
}

const printIndex = Object.fromEntries(C.print.map(p => [p.id, p]));
const placeIndex = Object.fromEntries(C.places.map(p => [p.id, p]));
const npcIndex = Object.fromEntries(C.npcs.map(p => [p.id, p]));
function titleOf(id) { return printIndex[id]?.title || placeIndex[id]?.name || npcIndex[id]?.name || nodes[id]?.title || id; }
const backlinks = {};
function linkify(text, fromId) {
  return esc(text).replace(/\{\{([\w-]+)\}\}/g, (_, id) => {
    (backlinks[id] = backlinks[id] || []).push(fromId);
    const g = placeIndex[id]?.icon; const pg = printIndex[id] ? ` <small>p.${printIndex[id].page}</small>` : '';
    return `<span class="chip" data-go="${id}">${g ? `<img src="${g}" alt="">` : ''}${esc(titleOf(id))}${pg}</span>`;
  });
}

// ------------------------------------------------------------------ geometry (world units)
// Tight clusters at every scale, about the golden ratio: the whole canvas, each sheet (2100 × 1300), the builder block.
const MAP_ART = C.mapArt ? (C.print || []).find(p => p.id === C.mapArt) : null;
// the campaign map: the book's own map art (cut from the reader's copy once it is open), else the street map
const MAP = C.mapBlank ? { width: 9000, height: 8000, src: state.mapImg || '', attribution: 'Your own map, kept in this browser', alt: 'Your world map' } : MAP_ART ? { width: MAP_ART.rect[2], height: MAP_ART.rect[3], src: '', attribution: `Map: ${C.book.fullTitle || C.book.title}, cut from your copy`, alt: 'The map from the book' } : (window.MAPMETA || { width: 9000, height: 8000 });
const HISTW = 1300;   // the history card's width (it lives far left of the map)
const SW = 2100, SH = 1300, RH = SH + 60, SLOTS = 6;       // party: six seats down the map's right edge
const rowsTop = 40;
const pcRowY = i => rowsTop + i * RH;
const MH = rowsTop + SLOTS * RH;
const MW = Math.round(MH * (MAP.width / MAP.height));
const PX = MW + 160;                                        // party column x, on the map's right edge

// ------------------------------------------------------------------ the map: the anchor
const mapEl = add(world, 'map' + (C.mapBlank ? ' blankmap' : ''), 0, 0, MW, MH, `<img class="mapimg" src="${MAP.src || ''}" alt="${esc(MAP.alt || 'Street map of central Seattle')}" draggable="false" ${MAP.src ? '' : 'hidden'}>${MAP_ART ? `<div class="mapwait">The map comes from your copy of the book.<br>Open it on the book above.</div>` : C.mapBlank && !state.mapImg ? `<div class="mapwait">Your world map goes here.<br>Drop a picture of it on this spot.</div>` : ''}`);
reg('map', { el: mapEl, title: `Campaign map · ${C.mapTitle || 'Seattle'}`, kind: 'map', icon: 'assets/type-OFC.png', box: { x: 0, y: 0, w: MW, h: MH } });
// A picture dropped on a blank map keeps its own shape (H, 30 Nov: "dropping a world map forces it to a square"): the map
// keeps its width and its height follows the picture. Nothing lies below the map, so only the map's bottom edge moves;
// places keep their fractions of the map (so they move with the picture they were put on), the party, the book and the
// history card keep their places (they are laid out from the nominal height MH, never from the picture).
let MAPH = C.mapBlank && state.mapImg && state.mapAspect ? Math.round(MW * state.mapAspect) : MH;
const mapPlaces = [];
label(world, C.mapTitle || 'Seattle · the sprawl', 560, 520, 520, { cls: 'onmap', over: true });   // on the world, not the map: the map's torn edge must not cut it
const mapAttrib = add(mapEl, 'attrib', MW - 1500, MAPH - 110, 1440, 80, esc(MAP.attribution || 'Map data © OpenStreetMap contributors, ODbL'));
C.places.forEach(p => {
  const pt = p.fx != null ? { fx: p.fx, fy: p.fy } : (MAP.points || {})[p.key] || { fx: p.x / 1400, fy: p.y / 1000 };
  const x = pt.fx * MW, y = pt.fy * MAPH;
  const e = add(mapEl, 'place', x - 220, y - 220, 440, null, `<img class="pi" src="${p.icon}" alt=""><div class="pn">${esc(p.name)}</div><div class="pnote">${esc(p.note)}</div><a class="tw" href="https://turnipworks.net/" target="_blank" rel="noopener">Open table in Turnip Works ↗</a><div class="backs"></div>`);
  reg(p.id, { el: e, title: p.name, kind: 'place', icon: p.icon, box: { x: x - 220, y: y - 220, w: 440, h: 640 } }); mapPlaces.push({ id: p.id, e, fy: pt.fy });
});
if (MAPH !== MH) mapEl.style.height = MAPH + 'px', nodes.map.box.h = MAPH;
if (C.mapBlank && state.mapImg && !state.mapAspect) { const im = mapEl.querySelector('.mapimg'), take = () => { if (im.naturalWidth) { state.mapAspect = im.naturalHeight / im.naturalWidth; setMapShape(state.mapAspect); persist(); } };
  im.complete ? setTimeout(take) : im.addEventListener('load', take, { once: true }); }
function setMapShape(aspect) {
  MAPH = Math.round(MW * aspect); mapEl.style.height = MAPH + 'px'; nodes.map.box.h = MAPH;
  mapAttrib.style.top = (MAPH - 110) + 'px';
  mapPlaces.forEach(({ id, e, fy }) => { const y = fy * MAPH; e.style.top = (y - 220) + 'px'; nodes[id].box = { ...nodes[id].box, y: y - 220 }; });
  updateBounds(); dirty = true;
}

// ------------------------------------------------------------------ the shelf: the book, its index beside its real pages
const BK = C.book, PW = 1000, PH = Math.round(PW * BK.ph / BK.pw), PG = 60;
// The book is a cluster of chapter blocks (a squarified treemap in a golden box), each block an index column beside its
// pages, scaled as a whole to fill its cell (E2, E6). The whole book is sized against the map so the map stays the
// anchor (H, 14 Nov: "why is this thing 5 times bigger than the map?"): pages shrink, chapters get fading headlines (E1).
// an entry lives in the part its page is in, unless it names another home (a creature printed inside an item's
// description lives with the other creatures); a part with cards: true holds a card per entry instead of a slip
// (the bestiary's stat cards: the rig fills them, see statCards in rigs/srd-ui.js)
const allParts = (BK.parts || [{ title: BK.fullTitle || BK.title, from: 1, to: BK.pages }]).map(pt => ({ ...pt,
  n: pt.to - pt.from + 1, entries: [...C.print.filter(p => !p.home && p.page >= pt.from && p.page <= pt.to && p.kind !== 'art'), ...C.print.filter(p => p.home === pt.title)] }));
// reference parts cluster with the book (golden); adventure parts run in play order as a strip below the map (H, 14–15 Nov)
const parts = allParts.filter(pt => pt.kind !== 'adventure'), advParts = allParts.filter(pt => pt.kind === 'adventure');
const ICW0 = 316, IRH0 = 150, IGAP = 10, HEADH = 120, PPAD = 30;
const CARDW = 800, CARDH = 1010;   // a card slot (cards: true parts): about a page's shape, a little smaller
allParts.forEach(pt => { pt.sw = pt.cards ? CARDW : ICW0; pt.sh = pt.cards ? CARDH : pt.slipH || IRH0; });   // slipH: a part whose slips carry more (an item's kind and rarity)
// an index slip: the entry's name, its one line, an optional tag (an item's kind and rarity), and its page
// our own art: ONE hook for every table (H, 30 Nov). window.OWN_ART is a table's optional art index (assets/art/<table>/index.js):
//   id -> { src, w, h, kind, credit[, chapter] }   (a bare URL string is read as { src })
// ids are the print ids the table already uses (srd-wizard for a class, srd-mon-aboleth for a creature), or section-<slug>
// for a vignette, whose `chapter` names the heading it belongs to. Absent, nothing changes. Where a picture goes is the
// renderer's call: the tree shelf puts vignettes beside section and group headings (renderShelf), the rig puts a class's
// at the top right of its class card and a creature's in its stat card's header; a slip with art carries it at its right.
const ownArt = (...ids) => { const A = window.OWN_ART; if (!A) return null; for (const id of ids) { const a = id && A[id]; if (a) return typeof a === 'string' ? { src: a } : a; } return null; };
const artTag = (a, cls) => a ? `<img class="ownart ${cls}" src="${esc(a.src)}"${a.w ? ` width="${a.w}" height="${a.h}"` : ''} alt="" loading="lazy" decoding="async" draggable="false">` : '';
const artImg = (cls, ...ids) => artTag(ownArt(...ids), cls);
const artSlug = t => String(t).toLowerCase().replace(/[\u2019']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// a heading's vignette: the id the tree names (node.art), else section-<slug of the heading>, else the entry whose chapter is it
const vigArt = (title, id) => { const A = window.OWN_ART; if (!A || !title && !id) return null; const lc = String(title || '').toLowerCase();
  return ownArt(id, 'section-' + artSlug(title)) || Object.values(A).find(a => a && typeof a === 'object' && a.chapter && a.chapter.toLowerCase() === lc) || null; };
const vigImg = (title, id) => artTag(vigArt(title, id), 'ownvig');
function slipHtml(p) { return `${artImg('slipart', p.id)}<h3>${esc(p.title)}</h3><div class="t">${esc(p.text)}</div><div class="pg"><span class="chip" data-go="${p.id}">page ${p.page}</span>${p.tag ? ` <span class="stag">${esc(p.tag)}</span>` : ''} <span class="backs"></span></div>`; }
function partNatural(n, m, c, ic, stack = false, ICW = ICW0, IRH = IRH0) {   // natural size (u = 1) of a chapter block: c page columns, ic index columns,
  const rows = Math.ceil(n / c), ih = ic ? Math.ceil(m / ic) * IRH : 0;   // the index beside the pages, or stacked below them
  if (stack) return { w: PPAD * 2 + Math.max(c * (PW + PG) - PG, ic * (ICW + IGAP) - IGAP), h: HEADH + rows * (PH + PG) - PG + (ic ? 40 + ih - IGAP : 0) + PPAD, rows, stack };
  return { w: PPAD * 2 + (ic ? ic * (ICW + IGAP) + 40 : 0) + c * (PW + PG) - PG, h: HEADH + Math.max(rows * (PH + PG) - PG, ih - IGAP) + PPAD, rows, stack };
}
const natArea = pt => { let best = 1e18; for (let c = 1; c <= pt.n; c++) { const ic = pt.entries.length ? Math.max(1, Math.ceil(pt.entries.length * pt.sh / ((Math.ceil(pt.n / c)) * (PH + PG)))) : 0; const d = partNatural(pt.n, pt.entries.length, c, ic, false, pt.sw, pt.sh); best = Math.min(best, d.w * d.h); } return best; };
parts.forEach(pt => pt.area = natArea(pt));
const INTERP = { title: 'Where this book is open', interp: true, area: 0 };
// where the book is open, the Desk decides: a rig may give plain strings (one line each) or titled entries { t, rule, why }
function interpOne(i) {
  if (i === 'credit') return `<div class="fit"><h3>Credit and licence</h3><p class="rule">${esc(R.credit)}</p></div>`;
  const x = R.interpretations[i];
  return `<div class="fit"><h3>${esc(x.t)}</h3><p class="rule">${esc(x.rule)}</p>${x.why ? `<p class="why"><b>Why.</b> ${esc(x.why)}</p>` : ''}</div>`;
}
function interpList(a) {
  return `<div class="t">${(a || []).map(x => typeof x === 'string' ? `<p>${esc(x)}</p>` : `<p><b>${esc(x.t)}.</b> ${esc(x.rule)}${x.why ? ` <i>Why: ${esc(x.why)}</i>` : ''}</p>`).join('')}</div>`;
}
// size: at most ~40% of the map's area (the map is MW × MH, laid out above), never larger than the natural size
const BOOK_TOP = 300;   // the strip with the book's own title
const natTotal = parts.reduce((t, pt) => t + pt.area, 0);
INTERP.area = (R.interpretations?.length && typeof R.interpretations[0] === 'object') ? (R.interpretations.length + (R.credit ? 1 : 0)) * 1150 * 900 * 1.35 : 1700 * 800;   // one card per decision when titled   // its natural size: readable when the pages are
const bookArea = Math.min((natTotal + INTERP.area) * 1.08, 0.40 * MW * MH);
// ordered golden treemap: split the chapter list (in reading order) in two and the box along its longer side, choosing
// the split whose cells come out nearest the golden ratio; recurse. Reading order runs left→right, top→bottom.
const PHI = 1.618, dev = (w, h) => { const a = Math.max(w, h) / Math.min(w, h); return a >= PHI ? a / PHI : PHI / a; };
function goldenSplit(items, x, y, w, h) {
  // the score depends only on the aspect ratio, so memoise on (range, aspect): a few thousand calls, not millions
  const pre = [0]; items.forEach(i => pre.push(pre.at(-1) + i.area)); const memo = new Map();
  function best(i, j, asp) {   // asp = w / h of the box holding items[i..j)
    const key = i + ',' + j + ',' + Math.round(Math.log(asp) * (items.length > 12 ? 14 : 40)); const hit = memo.get(key); if (hit) return hit;
    let r;
    if (j - i === 1) r = { score: dev(asp, 1), plan: null };
    else { r = null; const tot = pre[j] - pre[i];
      for (let k = i + 1; k < j; k++) { const f = (pre[k] - pre[i]) / tot;
        for (const horiz of [true, false]) {
          const aA = horiz ? asp * f : asp / f, aB = horiz ? asp * (1 - f) : asp / (1 - f);
          const l = best(i, k, aA), rr = best(k, j, aB), score = Math.max(l.score, rr.score) + 0.15 * (l.score + rr.score);
          if (!r || score < r.score) r = { score, plan: { k, f, horiz } };
        } } }
    memo.set(key, r); return r;
  }
  const cells = [];
  (function place(i, j, x, y, w, h) {
    const r = best(i, j, w / h); if (!r.plan) { cells.push({ i: items[i], x, y, w, h }); return; }
    const { k } = r.plan, f = (pre[k] - pre[i]) / (pre[j] - pre[i]);
    if (r.plan.horiz) { place(i, k, x, y, w * f, h); place(k, j, x + w * f, y, w * (1 - f), h); }
    else { place(i, k, x, y, w, h * f); place(k, j, x, y + h * f, w, h * (1 - f)); }
  })(0, items.length, x, y, w, h);
  return { cells, score: best(0, items.length, w / h).score };
}
// try a few orders (reading order, largest first, and swaps of neighbours) and keep the best-shaped
function goldenLayout(items, x, y, w, h) {
  let order = [...items].sort((a, b) => b.area - a.area), cur = goldenSplit(order, x, y, w, h);
  const read = goldenSplit(items, x, y, w, h); if (read.score <= cur.score * 1.05) { order = [...items]; cur = read; }
  for (let pass = 0; pass < (order.length > 12 ? 0 : 1); pass++) for (let t = 0; t + 1 < order.length; t++) {   // big books: the size order alone
    const o = [...order]; [o[t], o[t + 1]] = [o[t + 1], o[t]]; const r = goldenSplit(o, x, y, w, h);
    if (r.score < cur.score - 1e-6) { order = o; cur = r; } }
  return { ...cur, order };
}
// the book's own outline may flex (1.0–2.2) if that lets every chapter come out nearer golden; it must leave room for the
// help card and the launcher above the map's right end (PX − 1900)
// ------------------------------------------------------------------ the shelf as a tree (H, 30 Nov)
// A rig may organise its book as a tree (window.SHELF, e.g. rigs/srd-shelf.js): sections → groups → entries, and the
// book's own pages as a strip of small thumbnails under each section. Scale says how important a thing is, in steps
// you can see (R1: about ×2.6 a level; R2: a weight per node for importance inside a level): section headings over
// group headings over card titles over the pages' print. White space is structure (R4): wide gaps between groups, a
// narrow one between cards, all of it scaled with the level. Fan-out (H, 30 Nov): every group holds 4–12 things;
// a bigger group is split into bands (by challenge, letter, level), a smaller one joins a neighbour.
// Nothing here hides anything on zoom (E1): the whole tree is drawn at its true size, and the book region as a whole
// keeps its old footprint (≤ 40% of the map) so the landmarks stay where they were; detail is reached by zooming.
const FAN_LO = 4, FAN_HI = 12, PHI2 = 2.618, HEAD_K = 0.075;
// white space between groups, in their headings' sizes (H, 30 Nov: "lots of white space between groups, and then a little
// white space between cards… we don't want it to be blocked"): doubled from 1 after the first look; cards keep their small gap
const GROUP_GAP = 2;
const isLeafN = n => n.kids.every(k => k.e);
const cntN = n => n.e ? 1 : n.kids.reduce((a, k) => a + cntN(k), 0);
// generated names read plainly (H, 30 Nov: not "CR 0: Baboon to Goat"): a band range ("challenge 1–2", "levels 1–5"), the
// bands themselves when few ("illusion and necromancy"), letter tabs for an alphabetical run ("A–C"); a rig may still
// replace any of them by hand (tree.names, applied after this)
const capF = t => t ? t[0].toUpperCase() + t.slice(1) : t;
const letterOf = n => (String(n).match(/[A-Za-z0-9]/) || ['?'])[0].toUpperCase();
const letterTab = (na, nb) => { const a = letterOf(na), b = letterOf(nb); return a === b ? a : `${a}–${b}`; };
function bandTitle(list, nameOf, parentT = '') {
  const a = list[0], b = list.at(-1), ba = a.band, bb = b.band;
  if (ba && bb && ba !== bb) { const pa = ba.split(' '), pb = bb.split(' ');
    if (pa.length > 1 && pa[0] === pb[0]) return `${pa[0] === 'level' ? 'levels' : pa[0]} ${pa.slice(1).join(' ')}–${pb.slice(1).join(' ')}`;
    const ds = [...new Set(list.map(x => x.band))];
    return ds.length <= 3 ? joinNames(ds).toLowerCase() : `${ba} to ${bb}`.toLowerCase(); }
  return (ba && !parentT.includes(ba) ? ba + ', ' : '') + letterTab(nameOf(a.e), nameOf(b.e));
}
// names for the parts of a split: by band (challenge, level, school) when the bands tell them apart, by first and last
// name when the list is alphabetical, else by number ("Becoming a warlock (2 of 2)": a run in the book's own order)
function partTitles(chunks, nameOf, parentT, promoted) {
  const all = chunks.flat(), names = all.map(x => nameOf(x.e)), sorted = names.filter((n, i) => i && names[i - 1].localeCompare(n) <= 0).length >= 0.8 * (names.length - 1);   // mostly alphabetical
  const letters = all.every(x => (x.band || '').length === 1);   // a run of one-letter bands reads better by its first and last names
  const bandsTell = !(letters && sorted) && chunks.every(c => c[0].band);   // (a band shared by two parts adds their first and last names)
  const byNames = c => letterTab(nameOf(c[0].e), nameOf(c.at(-1).e));
  const uniq = ts => ts.map((t, i) => ts.indexOf(t) < i ? `${t}, continued` : t);   // two tabs on one letter: the second continues it
  if (!bandsTell && sorted) return uniq(chunks.map(c => promoted ? `${parentT}, ${byNames(c)}` : byNames(c)));
  return uniq(chunks.map((c, i) => bandsTell ? (promoted ? `${parentT}, ${bandTitle(c, nameOf, parentT)}` : capF(bandTitle(c, nameOf, parentT)))
    : promoted ? `${parentT} (${i + 1} of ${chunks.length})` : `Part ${i + 1} of ${chunks.length}`));
}
// k nearly equal runs, each cut moved to the nearest place the band changes (a challenge rating, a letter) when one is near
function chunkList(list, k) {
  const n = list.length, cuts = [0];
  for (let i = 1; i < k; i++) { const t = Math.round(i * n / k), win = Math.floor(n / k / 3); let best = t;
    for (let d = 0; d <= win; d++) { if (t - d > cuts.at(-1) && list[t - d].band !== list[t - d - 1].band) { best = t - d; break; } if (t + d < n && list[t + d].band !== list[t + d - 1].band) { best = t + d; break; } }
    cuts.push(Math.max(cuts.at(-1) + 1, best)); }
  cuts.push(n); const out = cuts.slice(1).map((c, i) => list.slice(cuts[i], c)).filter(c => c.length);
  if (out.some(c => c.length > FAN_HI || (c.length < FAN_LO && n >= FAN_LO * k)) && Math.ceil(n / k) <= FAN_HI) return Array.from({ length: k }, (_, i) => list.slice(Math.round(i * n / k), Math.round((i + 1) * n / k)));
  return out;
}
const joinNames = names => { const L = names.map((s, i) => i && /^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s); return L.length < 2 ? L[0] : L.slice(0, -1).join(', ') + ' and ' + L.at(-1); };
function shelfNorm(node, nameOf) {
  if (node.e || isLeafN(node)) return node;
  // a node holding loose entries beside groups: the loose ones form a group of their own
  if (node.kids.some(k => k.e)) node.kids = [{ t: node.t, kids: node.kids.filter(k => k.e) }, ...node.kids.filter(k => !k.e)];
  let out = node.kids.map(k => shelfNorm(k, nameOf));
  const chunkNode = (lf) => { const n = lf.kids.length, k = n > 144 ? Math.min(FAN_HI, Math.max(FAN_LO, Math.ceil(n / 72))) : Math.max(FAN_LO, Math.ceil(n / FAN_HI));
    const cs = chunkList(lf.kids, k), ts = partTitles(cs, nameOf, lf.t, false); return shelfNorm({ ...lf, kids: cs.map((c, i) => ({ t: ts[i], kids: c, _base: '' })) }, nameOf); };
  // 1. a group of more than 12: split it into 2–3 neighbours when there is room beside it, else into a group of bands
  out = out.flatMap(k => { if (!isLeafN(k) || k.kids.length <= FAN_HI) return [k]; const parts = Math.ceil(k.kids.length / FAN_HI);
    if (parts <= 3 && out.length - 1 + parts <= FAN_HI) { const cs = chunkList(k.kids, parts), base = k._base ?? (k._names ? '' : k.t), ts = partTitles(cs, nameOf, base, !!base);
      return cs.map((c, i) => ({ ...k, t: ts[i], kids: c, _names: null, _base: base })); }
    return [chunkNode(k)]; });
  // 2. a group of fewer than 4 joins the smaller of its neighbours (when the two together hold no more than 12)
  for (let guard = 0; guard < 99; guard++) {
    const i = out.findIndex(k => isLeafN(k) && k.kids.length < FAN_LO); if (i < 0) break;
    const cand = [i - 1, i + 1].filter(j => j >= 0 && j < out.length && isLeafN(out[j]) && out[j].kids.length + out[i].kids.length <= FAN_HI && !out[j].lead && !out[i].lead)
      .sort((a, b) => out[a].kids.length - out[b].kids.length);
    if (!cand.length) break; const j = cand[0], [a, b] = i < j ? [out[i], out[j]] : [out[j], out[i]];
    const names = [...(a._names || [a.t]), ...(b._names || [b.t])];
    out.splice(Math.min(i, j), 2, { ...a, t: joinNames(names), _names: names, kids: [...a.kids, ...b.kids] });
  }
  // 3. fewer than 4 groups: split the biggest (of 8 or more) in two, until there are 4
  for (let guard = 0; guard < 6 && out.length < FAN_LO; guard++) {
    const big = out.filter(k => isLeafN(k) && k.kids.length >= 8).sort((a, b) => b.kids.length - a.kids.length)[0]; if (!big) break;
    const i = out.indexOf(big), cs = chunkList(big.kids, 2), base = big._base ?? (big._names ? '' : big.t), ts = partTitles(cs, nameOf, base, !!base);
    out.splice(i, 1, ...cs.map((c, j) => ({ ...big, t: ts[j], kids: c, _names: null, _base: base })));
  }
  // 4. still under 4, all small: one group of them all (no more than 15)
  if (out.length < FAN_LO && out.every(isLeafN) && out.reduce((a, k) => a + k.kids.length, 0) <= 15 && !node.lead) return { ...node, kids: out.flatMap(k => k.kids) };
  // 4b. still under 4, but 16 or more things: four bands of them all, in order (named by their band: the school, the challenge)
  if (out.length < FAN_LO && out.every(isLeafN) && !node.lead) { const all = out.flatMap(k => k.kids);
    if (all.length >= 16) { const cs = chunkList(all, FAN_LO), ts = partTitles(cs, nameOf, '', false); out = cs.map((c, i) => ({ t: ts[i], kids: c, _base: '' })); } }
  // 5. more than 12 groups: gather neighbours under shared headings
  if (out.length > FAN_HI) { const k = Math.ceil(out.length / FAN_HI), per = Math.ceil(out.length / k), g = [];
    for (let i = 0; i < out.length; i += per) { const s = out.slice(i, i + per); g.push({ t: s.length > 1 ? `${s[0].t} to ${s.at(-1).t}` : s[0].t, kids: s, _gath: true }); } out = g; }
  return { ...node, kids: out };
}
// where the 4–12 rule could not be met (reported to the console and kept on window.almanac.shelfReport)
function shelfAudit(node, path = [], out = []) {
  if (node.e) return out; const n = node.kids.length, p = [...path, node.t].join(' › ');
  if (n < FAN_LO || n > FAN_HI) out.push(`${p}: ${n} ${isLeafN(node) ? 'items' : 'groups'}`);
  if (!isLeafN(node)) node.kids.forEach(k => shelfAudit(k, [...path, node.t], out)); return out;
}

// sizes in natural units (px of each thing's own layout); a node's weight multiplies everything under it
// tp: the title's size on that kind of thing, so a group's heading can sit one level (×2.6) above its cards' titles
function shelfLayout(root, K, PAGE, vigOf = () => 0) {
  const est = (t, hs) => (t.length + 4) * hs * 0.62;   // (+ its count)   // a heading's width in its display face (generous)
  const paretoA = (opts, lo = 0.45, hi = 3.2) => { const ok = opts.filter(o => o.w / o.h >= lo && o.w / o.h <= hi); if (ok.length) opts = ok;
    opts.sort((a, b) => a.w - b.w || a.h - b.h); const o = []; for (const x of opts) if (!o.length || x.h < o.at(-1).h - 1e-6) o.push(x);
    if (o.length <= 40) return o; const s = []; for (let i = 0; i < 40; i++) s.push(o[Math.round(i * (o.length - 1) / 39)]); return [...new Set(s)]; };
  const headOf = (t, hs, w) => { const lines = Math.min(6, Math.max(1, Math.ceil(est(t, hs) / Math.max(w, 1)))); return lines * hs * 1.18 + hs * 0.38; };
  // a heading with a vignette (our own art for that section or group, vigOf → its aspect): the picture stands at the right
  // of the heading band, VIG headings tall, so it reads when the group fills the screen; the band is as tall as the picture
  const VIG = 4.5, vigD = (node, hs) => { const a = node.t ? vigOf(node) : 0; return a ? { h: VIG * hs, w: VIG * hs * a, gap: 0.6 * hs } : null; };
  const band = (node, hs, w) => { const v = vigD(node, hs), tw = v ? Math.max(w - v.w - v.gap, 0.4 * w) : w, th = headOf(node.t, hs, tw);
    return { hh: v ? Math.max(th, v.h + 0.35 * hs) : th, th, tw, v }; };
  const vw = (node, hs) => { const v = vigD(node, hs); return v ? v.w + v.gap : 0; };
  const dimsOf = (en, wt) => { const k = K[en.card || 'slip'] || K.slip, ew = (en.w || 1) * wt; return { w: k.w * ew, h: (en.h || k.h) * ew, tp: k.tp * ew }; };
  // heading sizes first. A heading is readable when its parent fills the screen: it follows the group's extent (HEAD_K of
  // the side of its area), stays well above its kids' headings and its lead card's title, and sibling groups share one
  // size (the largest their own size allows): a heading's size says its level, not how many things it holds (R1)
  function measure(node, wt) {
    if (isLeafN(node)) { const d = node.kids.map(en => dimsOf(en, wt)), n = d.length, cw = Math.max(...d.map(x => x.w)), ch = Math.max(...d.map(x => x.h));
      node._area = n * cw * ch * 1.2; node._hs = node.t ? Math.max(PHI2 * Math.max(...d.map(x => x.tp)), HEAD_K * Math.sqrt(node._area)) : 0; return node._area; }
    const lead = node.lead ? dimsOf(node.lead, wt) : null;
    const ka = node.kids.reduce((a, k) => a + measure(k, wt * (k.w || 1)), 0) + (lead ? lead.w * lead.h : 0);
    node._area = ka * 1.35; const kh = Math.max(...node.kids.map(k => k._hs || 0)); node._kh = kh;
    node._hs = node.t ? Math.max(1.6 * kh, lead ? PHI2 * lead.tp : 0, Math.min(PHI2 * kh, HEAD_K * Math.sqrt(node._area))) : 0;   // at most one level (×2.6) over its kids
    const lv = kh; if (node !== root) node.kids.forEach(k => { if (k.t) k._hs = Math.max(k._hs, Math.min(lv, Math.sqrt(k._area * 1.618) / 6, k._kh ? PHI2 * k._kh : Infinity)); });
    return node._area;
  }
  // one packer for every level: kids keep their order; a row holds columns, and a column may stack small kids that fit
  // the row's height together (masonry in reading order); rows are broken to keep the right edge even
  function pack(kids, G, justify) {
    const allH = [...new Set(kids.flatMap(k => k.opts.map(o => Math.round(o.h))))].sort((a, b) => a - b);
    const Hs = allH.length <= 18 ? allH : Array.from({ length: 18 }, (_, i) => allH[Math.round(i * (allH.length - 1) / 17)]), res = [];
    for (const H of Hs) for (const m of [1, 2, 3]) {
      const lim = m === 1 ? H : (H - (m - 1) * G) / m;
      const pick = kids.map(k => k.opts.filter(o => o.h <= lim + 0.5).sort((a, b) => a.w - b.w)[0] || k.opts.filter(o => o.h <= H + 0.5).sort((a, b) => a.w - b.w)[0] || k.opts.reduce((a, o) => o.h < a.h ? o : a));
      const cols = []; for (let i = 0; i < pick.length; i++) { const c = cols.at(-1);
        if (m > 1 && c && c.h + G + pick[i].h <= H + 0.5 && pick[i].h < H * 0.75) { c.items.push(pick[i]); c.h += G + pick[i].h; c.w = Math.max(c.w, pick[i].w); }
        else cols.push({ items: [pick[i]], w: pick[i].w, h: pick[i].h }); }
      if (m > 1 && cols.length === pick.length) continue;   // nothing stacked: same as m = 1
      const ws = cols.map(c => c.w), n = ws.length, maxW = Math.max(...ws), sumW = ws.reduce((a, b) => a + b, 0) + G * (n - 1);
      for (let t = 0; t <= 15; t++) {
        const Wm = maxW * Math.pow(sumW / maxW, t / 15) + 0.5, best = [0], prev = [0];
        for (let i = 1; i <= n; i++) { best[i] = Infinity;
          for (let j = i - 1; j >= 0; j--) { const rw = ws.slice(j, i).reduce((a, b) => a + b, 0) + G * (i - j - 1); if (rw > Wm && i - j > 1) break;
            const c = best[j] + (i === n ? 0 : (Wm - rw) ** 2) + Wm * Wm * 0.02; if (c < best[i]) { best[i] = c; prev[i] = j; } } }
        const rows = []; for (let i = n; i > 0; i = prev[i]) rows.unshift([prev[i], i]);
        const rw = rows.map(([a, b]) => ws.slice(a, b).reduce((s, x) => s + x, 0) + G * (b - a - 1)), rh = rows.map(([a, b]) => Math.max(...cols.slice(a, b).map(c => c.h)));
        const w = Math.max(...rw), h = rh.reduce((a, b) => a + b, 0) + G * (rows.length - 1);
        res.push({ w, h, put: (x, y, out) => { let yy = y; rows.forEach(([a, b], r) => {
          // a row a little short of the widest is spread to meet it (an even right edge); a much shorter one stays packed left
          const slack = w - rw[r], sp = b - a > 1 && (justify || slack < 0.25 * w) ? slack / (b - a - 1) : 0; let xx = x;
          for (let i = a; i < b; i++) { let cy = yy; for (const o of cols[i].items) { o.put(xx, cy, out); cy += o.h + G; } xx += cols[i].w + G + sp; }
          yy += rh[r] + G; }); } });
      }
    }
    return res;
  }
  function leaf(node, wt, depth, strip = node.strip) {
    const dims = node.kids.map(en => dimsOf(en, wt));
    const cw = Math.max(...dims.map(d => d.w)), ch = Math.max(...dims.map(d => d.h)), n = node.kids.length;
    const g = 0.06 * Math.min(cw, ch * 1.3), hs = node._hs || 0, opts = [];
    for (let c = 1; c <= n; c++) { const rows = Math.ceil(n / c); if (c > 1 && Math.ceil(n / (c - 1)) === rows) continue; if (node.cols && c !== node.cols) continue;   // a node may fix its columns
      const gw = c * cw + (c - 1) * g, w = Math.max(gw, node.t ? Math.min(est(node.t, hs) + vw(node, hs), gw * 3) : 0), bd = node.t ? band(node, hs, w) : null, hh = bd ? bd.hh : 0, h = hh + rows * ch + (rows - 1) * g;
      opts.push({ w, h, put: (x, y, out) => { out.push({ k: 'group', node, x, y, w, h, depth, hs, hh, bd, leaf: true });
        node.kids.forEach((en, i) => { const d = dims[i]; out.push({ k: 'entry', en, x: x + (i % c) * (cw + g), y: y + hh + Math.floor(i / c) * (ch + g), w: d.w, h: d.h, wt: (en.w || 1) * wt }); }); } }); }
    return { hs, opts: paretoA(opts, strip ? 0 : 0.45, strip ? 1e9 : 3.2) };
  }
  function lay(node, wt, depth, strip = node.strip) {
    if (isLeafN(node)) return leaf(node, wt, depth, strip);
    const kids = node.kids.map(k => lay(k, wt * (k.w || 1), depth + 1, strip || k.strip));
    if (node.lead) kids.unshift(leaf({ t: '', kids: [node.lead] }, wt, depth + 1));
    const kh = Math.max(...kids.map(k => k.hs)), hs = node._hs || 0, G = GROUP_GAP * kh, pad = depth === 1 ? 0.7 * hs : 0;   // between groups: twice their heading's size
    const res = pack(kids, G, false).map(p => { const w0 = Math.max(p.w, node.t ? Math.min(est(node.t, hs) + vw(node, hs), p.w) : 0), bd = node.t ? band(node, hs, w0) : null, hh = bd ? bd.hh : 0;
      return { w: w0 + 2 * pad, h: hh + p.h + 2 * pad, put: (x, y, out) => { out.push({ k: 'group', node, x, y, w: w0 + 2 * pad, h: hh + p.h + 2 * pad, depth, hs, hh, bd, pad }); p.put(x + pad, y + pad + hh, out); } }; });
    return { hs, opts: paretoA(res, strip ? 0 : 0.45, strip ? 1e9 : 3.2) };
  }
  // the root: sections, each with its pages under it
  measure(root, 1);
  const secs = root.kids.map(s => {
    const L = lay(s, s.w || 1, 1), pg = s.pages ? s.pages.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i)) : [];
    if (!pg.length) return L;
    const pn = shelfNorm({ t: 'The book’s pages', strip: true, kids: [{ t: 'The book’s pages', strip: true, kids: pg.map(n => ({ e: 'page-' + n, card: 'page', band: 'p. ' + n })) }] }, e => e);
    const pnode = pn.kids.length === 1 ? { ...pn.kids[0], strip: true } : pn; measure(pnode, PAGE); const P = lay(pnode, PAGE, 2);
    // section = its tree, then a quiet band of its pages under it, as wide as the tree
    const opts = L.opts.map(o => { const pad = 0.7 * L.hs, inner = o.w - 2 * pad, p = P.opts.filter(q => q.w <= Math.max(inner, P.opts[0].w)).sort((a, b) => a.h - b.h)[0] || P.opts[0], gap = 0.45 * GROUP_GAP * L.hs;
      return { w: Math.max(o.w, p.w + 2 * pad), h: o.h + gap + p.h, put: (x, y, out) => { o.put(x, y, out); const g = out.find(q => q.k === 'group' && q.node === s); g.h += gap + p.h; g.w = Math.max(g.w, p.w + 2 * pad);
        const i0 = out.length; p.put(x + pad, y + o.h - pad + gap, out); out.slice(i0).forEach(q => q.pages = true); out[i0].band = true; } }; });
    return { hs: L.hs, opts: paretoA(opts) };
  });
  return { secs, rootOpts: (W, Hh) => {
    // the sections as one cluster: the same packer, then the shape that lets the whole be largest in the book's box
    const G = 0.8 * GROUP_GAP * Math.max(...secs.map(s => s.hs));
    return pack(secs, G, true).map(p => ({ ...p, k: Math.min(W / p.w, Hh / p.h), put: out => p.put(0, 0, out) })).sort((a, b) => b.k - a.k)[0];
  } };
}
const SHELF_T = typeof window.SHELF === 'function' && !/[?&]shelf=chapters\b/.test(location.search) ? window.SHELF({ print: C.print, R, book: BK }) : null;
const PAGE_K = 0.27;            // the book's pages on a tree shelf: L4, about a ×2.6 step under our cards (H, 30 Nov)
const CLASSW = 1200, CLASSH = 1560;   // a class card (the rig fills it: rigs/<sys>-ui.js)
function shelfTree() {
  const nameOf = id => printIndex[id]?.title || id;
  const tree = shelfNorm(SHELF_T, nameOf);
  // hand-written names (H, 30 Nov): the rig may rename any heading the fan-out made ("Gaining levels (2 of 2)")
  if (typeof SHELF_T.names === 'function') { const rn = (n, parent) => { if (n.e) return; if (parent && n.t) { const t = SHELF_T.names(n.t, parent.t, n, parent); if (t) n.t = t; } n.kids.forEach(k => rn(k, n)); }; rn(tree, null); }
  // where the book is open: one card per decision when the rig gives titled entries (H, 2 Dec: white space, and why), else one card
  const IA = R.interpretations || [], titled = IA.length && typeof IA[0] === 'object';
  tree.kids.push({ t: '', w: 1.27, kids: titled ? [{ t: 'Where this book is open, the Desk decides', cols: 5, kids: [...IA.map((_, i) => ({ e: 'interp-' + i, card: 'interp', i })), ...(R.credit ? [{ e: 'interp-credit', card: 'interp', i: 'credit' }] : [])] }] : [{ e: 'interp', card: 'interp' }] });
  const report = shelfAudit({ ...tree, kids: tree.kids.slice(0, -1) });
  // vignettes (our own art): a node may name its picture (art: 'section-…'); else a picture whose id or chapter matches its
  // heading. Each picture is shown once, on the first (highest) heading that claims it
  const vigs = new Map(), taken = new Set(), walkT = (n, f) => { if (n.e) return; f(n); n.kids.forEach(k => walkT(k, f)); };
  walkT(tree, n => { const a = n !== tree && n.art && ownArt(n.art); if (a && !taken.has(a.src)) { vigs.set(n, a); taken.add(a.src); } });
  walkT(tree, n => { const a = n !== tree && !vigs.has(n) && n.t && vigArt(n.t); if (a && !taken.has(a.src)) { vigs.set(n, a); taken.add(a.src); } });
  if (report.length) console.info('shelf fan-out outside 4–12:', report);
  const K = { slip: { w: ICW0, h: IRH0 - IGAP, tp: 19 }, stat: { w: CARDW, h: CARDH - IGAP, tp: 44 }, class: { w: CLASSW, h: CLASSH, tp: 80 }, interp: titled ? { w: 1150, h: 900, tp: 34 } : { w: 1700, h: 900, tp: 34 }, page: { w: PW, h: PH, tp: 70 } };
  const L = shelfLayout(tree, K, PAGE_K, n => { const a = vigs.get(n); return a ? (a.w && a.h ? a.w / a.h : 16 / 9) : 0; });
  // the book region keeps its old footprint (at most 40% of the map, no wider than the room left of the launcher), so the
  // map, the party and the sessions do not move; the tree inside it is reached by zooming
  const area = 0.40 * MW * MH, W = Math.min(Math.sqrt(area * PHI), PX - 2000), H = area / W;
  const best = L.rootOpts(W - 80, H - BOOK_TOP - 40), out = []; best.put(out);
  return { tree, out, vigs, k: best.k, K, bookW: Math.round(best.w * best.k + 80), bookH: Math.round(best.h * best.k + BOOK_TOP + 40), report };
}
let bookW, bookH, cells, TL = null;
if (SHELF_T) { TL = shelfTree(); bookW = TL.bookW; bookH = TL.bookH; cells = []; }
else {
const SHELF_KEY = 'turnip-almanac-shelf:' + [C.id, Math.round(bookArea), PX, ...parts.map(p => p.title + p.n + p.entries.length + (p.cards ? 'c' : '') + (p.slipH || ''))].join('|');
const shelfSaved = (() => { try { return JSON.parse(localStorage.getItem(SHELF_KEY) || 'null'); } catch { return null; } })();
if (shelfSaved) { bookW = shelfSaved.w; bookH = shelfSaved.h; const byT = Object.fromEntries([...parts, INTERP].map(p => [p.title, p])); cells = shelfSaved.cells.map(c => ({ ...c, i: byT[c.t] })); }
else { let bestL = null;
  const w0 = Math.min(Math.sqrt(bookArea * PHI), PX - 2000), order = goldenLayout([...parts, INTERP], 40, BOOK_TOP, w0 - 80, bookArea / w0 - 40).order;
  for (let asp = 1.0; asp <= 2.21; asp += 0.1) {
    const w = Math.min(Math.sqrt(bookArea * asp), PX - 2000), h = bookArea / w;
    const L = goldenSplit(order, 40, BOOK_TOP, w - 80, h - 40);
    const sc = L.score + 0.3 * dev(w, h + BOOK_TOP);   // the book itself should be near golden too
    if (!bestL || sc < bestL.sc) bestL = { sc, L, w, h };
  }
  bookW = Math.round(bestL.w); bookH = Math.round(bestL.h + BOOK_TOP); cells = bestL.L.cells;
  try { localStorage.setItem(SHELF_KEY, JSON.stringify({ w: bookW, h: bookH, cells: cells.map(c => ({ t: c.i.title, x: c.x, y: c.y, w: c.w, h: c.h })) })); } catch {} }
}
const U0 = TL ? TL.k : Math.min(1, Math.sqrt(bookArea / ((natTotal + INTERP.area) * 1.08)));   // the shelf's overall scale
const BX = 0, BY = -bookH - 260, CGAP = 40;
const bk = add(world, 'bk', BX, BY, bookW, bookH, `<div class="bhead"><img src="${BK.icon || 'assets/genre-modern.png'}" alt=""><div><h2>${esc(BK.fullTitle || BK.title)}</h2><div class="t">${esc(BK.sub)} · the rules this campaign runs on</div></div></div>`);
reg(BK.id, { el: bk, title: BK.fullTitle || BK.title, kind: 'book', icon: BK.icon || 'assets/genre-modern.png', box: { x: BX, y: BY, w: bookW, h: bookH } });
label(world, 'The rulebook', BX, BY - 420, 300);
const pageFrames = [];
if (TL) renderShelf(TL);
// draw the tree shelf: each section a paper panel at the shelf's one scale (k); inside it every group heading, card and
// page sits at its own weight (a transform), so a size on screen always says the level (R1, R2)
function renderShelf(T) {
  const k = T.k, ox = 40, oy = BOOK_TOP, WB = (x, y, w, h) => ({ x: BX + ox + x * k, y: BY + oy + y * k, w: w * k, h: h * k });
  const slug = t => t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  let cur = null, c0 = null, path = [];
  const used = new Set(), uid = id => { let u = id, n = 2; while (used.has(u)) u = id + '-' + n++; used.add(u); return u; };
  for (const q of T.out) {
    if (q.k === 'group' && q.depth === 1) {
      const sec = !q.leaf;
      cur = add(bk, sec ? 'chapblk secblk' : 'shelfloose', ox + q.x * k, oy + q.y * k, q.w, q.h, ''); cur.style.transformOrigin = '0 0'; cur.style.transform = `scale(${k})`; c0 = q;
      if (!sec) continue;
      path = [q.node.t];
      const bd = q.bd, h = add(cur, 'ghead g1', q.pad, q.pad + (bd ? bd.hh - bd.th : 0), bd?.v ? bd.tw : q.w - 2 * q.pad, null, esc(q.node.t)); h.style.fontSize = q.hs + 'px';
      if (bd?.v) add(cur, 'shelfvig', q.w - q.pad - bd.v.w, q.pad, bd.v.w, bd.v.h, artTag(T.vigs.get(q.node), 'vigimg'));
      reg(uid('sec-' + slug(q.node.t)), { el: cur, title: q.node.t, kind: 'chapter', box: WB(q.x, q.y, q.w, q.h) });
      // the section's name over it, big from afar and fading as you go in (E1): L1 is what the overview reads (R5)
      const b = WB(q.x, q.y, q.w, q.h), L = q.node.t.length, size = Math.min(b.h * 0.26, b.w * 1.7 / Math.max(6, L > 14 ? Math.ceil(L * 0.6) : L));   // a long name may take two lines
      label(world, q.node.t, b.x, b.y + b.h / 2 - size * 0.55, size, { over: true, w: b.w, align: 'center', cls: 'chaplbl', fade: [30, 70] });   // gone by the time the section's own heading reads
      continue;
    }
    const lx = q.x - c0.x, ly = q.y - c0.y;
    if (q.k === 'group') {
      if (q.band) { const p = q.hs * 0.5, e = add(cur, 'pageband', lx - p, ly - p, q.w + 2 * p, q.h + 2 * p, ''); }
      if (!q.node.t) continue;
      path = [...path.slice(0, q.depth - 1), q.node.t];
      const n = cntN(q.node), bd = q.bd, pd = q.pad || 0, e = add(cur, `ghead g${Math.min(q.depth, 4)}${q.pages ? ' gpages' : ''}`, lx + pd, ly + pd + (bd ? bd.hh - bd.th : 0), bd?.v ? bd.tw : q.w - 2 * pd, null,
        `${esc(q.node.t)}${q.pages || !q.leaf || q.depth < 3 ? '' : ` <small>${n}</small>`}`);   // a count only on a small group of cards (after a big heading it was noise: "Classes 375")
      e.style.fontSize = q.hs + 'px';
      if (bd?.v) add(cur, 'shelfvig', lx + q.w - pd - bd.v.w, ly + pd, bd.v.w, bd.v.h, artTag(T.vigs.get(q.node), 'vigimg'));
      if (!q.pages) reg(uid('grp-' + slug(path.join(' '))), { el: e, title: path.slice(1).join(' › '), kind: 'group', box: WB(q.x, q.y, q.w, q.h) });
      continue;
    }
    const en = q.en, kk = T.K[en.card || 'slip'], nw = kk.w, nh = en.h || kk.h, box = WB(q.x, q.y, q.w, q.h);
    let e;
    if (en.card === 'page') { const n = +en.e.slice(5);
      e = add(cur, 'pagef', lx, ly, PW, PH, `<div class="ph">${n}</div><div class="cv"></div>`);
      label(e, String(n), PW - 170, 20, 200, { cls: 'pnumlbl', over: true, k: k * q.wt });
      pageFrames.push(reg('page-' + n, { el: e, title: `${BK.title} · page ${n}`, kind: 'page', box, n }));
    } else if (en.card === 'interp') {
      e = add(cur, 'card interpcard' + (en.i != null ? ' interp1' : ''), lx, ly, nw, nh, en.i != null ? interpOne(en.i) : `<div class="fit"><h3>Where this book is open, the Desk decides</h3>${interpList(R.interpretations)}</div>`);
      requestAnimationFrame(() => fitCard(e)); document.fonts?.ready.then(() => fitCard(e));
    } else { const p = printIndex[en.e]; if (!p) continue; const card = en.card === 'stat' || en.card === 'class';
      e = add(cur, 'entry card' + (card ? ' bookcard' : '') + (en.card === 'class' ? ' classcard' : ''), lx, ly, nw, nh, slipHtml(en.tag ? { ...p, tag: en.tag } : p));
      if (card) e.dataset.pid = p.id;
      reg('idx-' + p.id, { el: e, title: p.title, kind: 'index', box });
    }
    if (q.wt !== 1) { e.style.transformOrigin = '0 0'; e.style.transform = `scale(${q.wt})`; }
  }
}
cells.forEach(cell => {
  const cx = cell.x + CGAP / 2, cy = cell.y + CGAP / 2, cw = cell.w - CGAP, chh = cell.h - CGAP, pt = cell.i;
  if (pt.interp) { const e = add(bk, 'card interpcard', cx, cy, cw / U0, chh / U0, `<div class="fit"><h3>Where this book is open, the Desk decides</h3>${interpList(R.interpretations)}</div>`); e.style.transformOrigin = '0 0'; e.style.transform = `scale(${U0})`; requestAnimationFrame(() => fitCard(e)); document.fonts?.ready.then(() => fitCard(e)); return; }
  // the block's own layout: the page-column count and index-column count that let it fill its cell at the largest scale
  let best = null; const m = pt.entries.length, ICW = pt.sw, IRH = pt.sh;
  // the index wraps into as many columns as it needs to stay no taller than the pages beside it (H, 16 Nov: a long
  // index next to one page left a tall strip of nothing); among those, the layout that fills the cell at the largest scale
  // Two arrangements: the index beside the pages (wide cells) or stacked below them (tall cells); the block may also
  // grow (to 2.5×) as well as shrink, and the one that fills the most of its cell wins (H, 16 Nov: a tall cell held a
  // small page and a few slips in a sea of paper).
  // scored by the area the pages and slips actually cover, so a long index beside short pages (or the reverse) loses
  const content = pt.n * PW * PH + m * ICW * (IRH - IGAP);
  for (const stack of [false, true]) for (let c = 1; c <= pt.n; c++) for (let ic = m ? 1 : 0; ic <= (m ? Math.min(m, 16) : 0); ic++) {
    const d = partNatural(pt.n, m, c, ic, stack, ICW, IRH), u = Math.min(cw / d.w, chh / d.h, 2.5), fill = u * u * content / (cw * chh);
    if (!best || fill > best.fill + 1e-6) best = { c, ic, u, d, fill };
  }
  const { c, ic, u, d } = best, stack = d.stack;
  // justify: spread what is left of the cell into the gaps, so the block fills its cell (no dead margin, E6)
  const ex = cw / u - d.w, ey = chh / u - d.h;
  const gx = stack ? ex / (c + 1) : c > 1 || ic ? ex / ((c - 1) + (ic ? 1 : 0) + 2) : ex / 2, gy = stack ? ey / (d.rows + (ic ? 2 : 1)) : d.rows > 1 ? ey / (d.rows + 1) : ey / 2;
  const blk = add(bk, 'chapblk', cx, cy, cw / u, chh / u, `<div class="chaphead"><b>${esc(pt.title)}</b> <span>pages ${pt.from}–${pt.to}</span>${vigImg(pt.title)}</div>`);
  blk.style.transformOrigin = '0 0'; blk.style.transform = `scale(${u})`;
  pt.box = { x: BX + cx, y: BY + cy, w: cw, h: chh };
  reg('part-' + pt.from, { el: blk, title: pt.title, kind: 'chapter', box: pt.box });
  const W = (x, y, w, h) => ({ x: BX + cx + x * u, y: BY + cy + y * u, w: w * u, h: h * u });
  const x0 = PPAD + gx, y0 = HEADH, pagesBottom = y0 + gy + d.rows * (PH + PG + gy) - PG;
  const ixW = ic * (ICW + IGAP) - IGAP, ix0 = stack ? (cw / u - ixW) / 2 : x0, iy0 = stack ? pagesBottom + 40 + gy * 0.5 : y0;
  pt.entries.forEach((p, i) => {
    // beside: fill columns top to bottom; stacked: fill rows left to right
    const per = Math.ceil(m / ic), col = stack ? i % ic : Math.floor(i / per), row = stack ? Math.floor(i / ic) : i % per;
    const x = ix0 + col * (ICW + IGAP), y = iy0 + row * IRH;
    const ce = add(blk, 'entry card' + (pt.cards ? ' bookcard' : ''), x, y, ICW, IRH - IGAP, slipHtml(p));
    if (pt.cards) ce.dataset.pid = p.id;
    reg('idx-' + p.id, { el: ce, title: p.title, kind: 'index', box: W(x, y, ICW, IRH - IGAP) });
  });
  const px0 = stack ? PPAD + gx : x0 + (ic ? ic * (ICW + IGAP) + 40 + gx : 0);
  for (let n = pt.from; n <= pt.to; n++) {
    const k = n - pt.from, px = px0 + (k % c) * (PW + PG + gx), py = y0 + gy + Math.floor(k / c) * (PH + PG + gy);
    const pf = add(blk, 'pagef', px, py, PW, PH, `<div class="ph">${n}</div><div class="cv"></div>`);
    label(pf, String(n), PW - 170, 20, 200, { cls: 'pnumlbl', over: true, k: u });
    pageFrames.push(reg('page-' + n, { el: pf, title: `${BK.title} · page ${n}`, kind: 'page', box: W(px, py, PW, PH), n }));
  }
  // the chapter's headline: big over the block, fading as its pages become readable (E1)
  if (parts.length > 1) { const size = Math.min(chh * 0.32, cw * 1.7 / Math.max(6, pt.title.length)); label(world, pt.title, BX + cx, BY + cy + chh / 2 - size * 0.55, size, { over: true, w: cw, align: 'center', cls: 'chaplbl' }); }
});
// the adventure strip: below the map and the party, left to right in the book's order, at the book's own page scale
let ADV_BOTTOM = 0;
if (advParts.length) {
  const SWID = PX + SW, ay0 = MH + 700, u = U0, gap = 120; let x = 0, y = ay0, rowH = 0;
  label(world, 'The adventure', 0, ay0 - 640, 420);
  advParts.forEach(pt => {
    // the same rule as the chapter blocks: one index column if it fits within ~20% of the pages' height, else as many as needed
    const m = pt.entries.length, ICW = ICW0, IRH = IRH0; let ic = m ? 1 : 0; while (ic && ic < m && Math.ceil(m / ic) * IRH - IGAP > PH * 1.2) ic++;
    const d = partNatural(pt.n, m, pt.n, ic), w = d.w * u, h = d.h * u;
    if (x > 0 && x + w > SWID) { x = 0; y += rowH + gap; rowH = 0; }
    const blk = add(world, 'chapblk advblk', x, y, d.w, d.h, `<div class="chaphead"><b>${esc(pt.title)}</b> <span>pages ${pt.from}–${pt.to}</span>${vigImg(pt.title)}</div>`);
    blk.style.transformOrigin = '0 0'; blk.style.transform = `scale(${u})`;
    reg('part-' + pt.from, { el: blk, title: pt.title, kind: 'chapter', box: { x, y, w, h } });
    const W = (px, py, pw, ph) => ({ x: x + px * u, y: y + py * u, w: pw * u, h: ph * u }), x0 = PPAD;
    pt.entries.forEach((p, i) => { const per = Math.ceil(m / ic), cx = x0 + Math.floor(i / per) * (ICW + IGAP), cy = HEADH + (i % per) * IRH;
      const ce = add(blk, 'entry card', cx, cy, ICW, IRH - IGAP, slipHtml(p));
      reg('idx-' + p.id, { el: ce, title: p.title, kind: 'index', box: W(cx, cy, ICW, IRH - IGAP) }); });
    const px0 = x0 + (ic ? ic * (ICW + IGAP) + 40 : 0);
    for (let n = pt.from; n <= pt.to; n++) { const px = px0 + (n - pt.from) * (PW + PG), py = HEADH;
      const pf = add(blk, 'pagef', px, py, PW, PH, `<div class="ph">${n}</div><div class="cv"></div>`);
      label(pf, String(n), PW - 170, 20, 200, { cls: 'pnumlbl', over: true, k: u });
      pageFrames.push(reg('page-' + n, { el: pf, title: `${BK.title} · page ${n}`, kind: 'page', box: W(px, py, PW, PH), n })); }
    const size = Math.min(h * 0.3, w * 1.7 / Math.max(6, pt.title.length)); label(world, pt.title, x, y + h / 2 - size * 0.55, size, { over: true, w, align: 'center', cls: 'chaplbl' });
    x += w + gap; rowH = Math.max(rowH, h);
  });
  ADV_BOTTOM = y + rowH;
}
// each entry's region on its page; an entry that runs on into the next column or page (a long stat block) draws
// those parts too, as regions of the same name (ids <id>~2, ~3), so the reader sees the whole of it
// Regions are live shells too (2026-12-02): a region draws nothing until hovered or highlighted, so its element is put
// on its page only when the page nears reading size (~120 px on screen) or when anything asks for it (a flight, a
// thread, a search result: reading the node's `el` attaches its page's regions). Pages far away or small give theirs
// back in a quiet moment. 2,154 elements on the fifth-edition table were on every page from the start.
const pageRegions = new Map();   // page node → [{ id, node, x, y, w, h, cls, rt }], and page._rg: attached
function attachRegions(pf) {
  pf._rgT = performance.now(); if (pf._rg) return; pf._rg = true;
  for (const r of pageRegions.get(pf) || []) { const re = add(pf.el, r.cls, r.x, r.y, r.w, r.h, ''); re.dataset.rt = r.rt; re.dataset.id = r.id; r.node._el = re; }
}
function detachRegions(pf) {
  if (!pf._rg) return; const L = pageRegions.get(pf) || [];
  if (L.some(r => r.node._el && (r.node._el.classList.contains('hl') || r.node._el.matches(':hover')))) return;
  pf._rg = false; for (const r of L) { r.node._el?.remove(); r.node._el = null; }
}
C.print.forEach(p => [[p.page, p.rect], ...(p.cont || [])].forEach(([pg, rect], i) => {
  const k = PW / BK.pw, [x, y, w, h] = rect, pf = nodes['page-' + pg]; if (!pf) return;
  const u = pf.box.w / PW, id = i ? `${p.id}~${i + 1}` : p.id;
  const node = { id, title: p.title, kind: i ? 'rule part' : 'rule', sub: `p.${pg}`, text: p.text, lazy: true, _el: null, box: { x: pf.box.x + (x * k - 6) * u, y: pf.box.y + (y * k - 6) * u, w: (w * k + 12) * u, h: (h * k + 12) * u } };
  Object.defineProperty(node, 'el', { get() { attachRegions(pf); return this._el; }, set(v) { this._el = v; }, enumerable: false, configurable: true });
  if (!pageRegions.has(pf)) pageRegions.set(pf, []);
  pageRegions.get(pf).push({ id, node, x: x * k - 6, y: y * k - 6, w: w * k + 12, h: h * k + 12, cls: 'region' + (i ? ' cont' : ''), rt: p.title + (i ? ' (continued)' : '') });
  nodes[id] = node; nodesVer++;
}));
// in the frame loop: pages near reading size get their regions; in a quiet moment, far or small ones give them back
const REG_IN = 120, REG_OUT = 60;
let regT = 0;
function regionsPass() {
  const vw = W(), vh = H(); let far = 0;
  for (const pf of pageRegions.keys()) { const b = pf.box, x0 = (b.x - cam.x) * cam.s, y0 = (b.y - cam.y) * cam.s, w = b.w * cam.s, h = b.h * cam.s;
    const near = x0 < vw * 1.5 && y0 < vh * 1.5 && x0 + w > -vw * 0.5 && y0 + h > -vh * 0.5;
    if (!pf._rg) { if (near && w >= REG_IN) attachRegions(pf); }
    else if (w < REG_OUT || !near) far++; }
  if (far && !regT) regT = setTimeout(regionsFar, 600);
}
function regionsFar() { regT = 0; if (busyMoving()) { regT = setTimeout(regionsFar, 400); return; }
  const vw = W(), vh = H(), now = performance.now();
  for (const pf of pageRegions.keys()) { if (!pf._rg || now - pf._rgT < 8000) continue; const b = pf.box, x0 = (b.x - cam.x) * cam.s, y0 = (b.y - cam.y) * cam.s, w = b.w * cam.s, h = b.h * cam.s;
    if (w < REG_OUT || !(x0 < vw * 1.5 && y0 < vh * 1.5 && x0 + w > -vw * 0.5 && y0 + h > -vh * 0.5)) detachRegions(pf); }
}

// ------------------------------------------------------------------ party: sheets as rows down the map's left edge
const clone = o => JSON.parse(JSON.stringify(o));
const PCS = [...C.pcs, ...state.extra].filter(p => !state.removed.includes(p.id));
// the party's order, top to bottom (H, 14 Nov: a new one goes on top and pushes the rest down; a removed one closes the gap)
if (!state.order) state.order = [...PCS].sort((a, b) => (a.slot ?? 99) - (b.slot ?? 99)).map(p => p.id);
state.order = state.order.filter(id => PCS.some(p => p.id === id)); PCS.forEach(p => { if (!state.order.includes(p.id)) state.order.push(p.id); });
PCS.forEach(p => p.slot = state.order.indexOf(p.id));
const pcById = Object.fromEntries(PCS.map(p => [p.id, p]));
function choicesOf(pc) { return state.choices[pc.id] || (state.choices[pc.id] = clone(pc.choices || R.blank(''))); }
const sheetEls = {};
/*@RIG-UI@*/
const resolveSrc = (pc, id) => id.startsWith('B:') ? `b-${pc.id}-${id.slice(2)}` : id;
// builder: fixed columns, so nothing ever moves when a choice opens a step
function stepper(pc, path, v, min, max, lab) {
  return `<div class="stepper"><button data-act="inc" data-pc="${pc.id}" data-path="${path}" data-d="-1" data-min="${min}" data-max="${max}" ${v <= min ? 'disabled' : ''} aria-label="Lower ${lab}">−</button><output>${v}</output><button data-act="inc" data-pc="${pc.id}" data-path="${path}" data-d="1" data-min="${min}" data-max="${max}" ${v >= max ? 'disabled' : ''} aria-label="Raise ${lab}">+</button></div>`;
}
function builderInner(pc, S, full = builderLive(pc)) {
  if (typeof BAREA === 'undefined')
    return BCOLS.map((col, i) => `<div class="bcol" style="left:${30 + i * (BIW + BGAP)}px;width:${BIW}px">${col.map(k => stepHtml(pc, S, k)).join('')}</div>`).join('');
  // golden cells (E2 at the builder's scale): the steps, in Tab order, split into cells near the golden ratio, each cell
  // sized by how much its step holds. The cells never move; a step's contents are scaled and reflowed to fill its own cell.
  // A builder far away is a shell: its cells for real (their paper, edges and ids), each painted inside by one element
  // where its contents are (see "builders as live shells" below).
  const g = bGeo[pc.id], geo = g && g.sig === bSig(pc) ? g.cells : null;
  return builderCells().map(c => { const h = stepHtml(pc, S, c.i.k), at = `style="left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px"`;
    if (full) return h.replace(/^<div class="bstep"([^>]*)>/, `<div class="bstep cell"$1 ${at}><div class="bfit">`) + '</div>';
    const bg = geo?.[c.i.k]; if (!geo && bGeoAsk) bGeoAsk(); return h.match(/^<div class="bstep"[^>]*>/)[0].replace(/^<div class="bstep"([^>]*)>/, `<div class="bstep cell"$1 ${at}><div class="bfit bshell${bg ? '' : ' est'}"${bg ? ` style="background:${bg}"` : ''}></div></div>`); }).join('');
}
// ---- builders as live shells (2026-12-02, docs/PERFORMANCE.md §2). A builder (~570 elements, and ~40 cells to fit) is
// drawn in full only when it nears readable size (~150 px on screen), when it is clicked, or while it is the builder in
// use (Tab, a flight to a step). Far away its cells are shells: each cell's own box, painted inside with the shapes its
// contents make (text as strokes of their colour, keys as blocks of their face), measured from a full draw out of sight
// in quiet moments after load, again whenever the choices or the look change. Nothing on the sheet moves when it fills.
const bMounted = new Set(), bGeo = {};
const bSig = pc => STYLE() + ':' + (document.documentElement.dataset.variant || '') + ':' + JSON.stringify(choicesOf(pc));
function builderLive(pc) { return typeof BAREA === 'undefined' || bMounted.has(pc.id) || state.build?.pc === pc.id; }
function builderMount(pc, on = true) {
  if (!pc || (on ? bMounted.has(pc.id) : !bMounted.has(pc.id))) return;
  if (on) bMounted.add(pc.id); else { if (state.build?.pc === pc.id) return; bGeoTake(pc); bMounted.delete(pc.id); }
  renderSheet(pc);
}
// the painted shapes inside an element, in its own (unscaled) units: what a shell draws instead of its contents
// whether an element is drawn at all (a hint at opacity 0, a hidden part)
function unseen(e, root) { for (let x = e; x && x !== root; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.opacity === '0' || cs.visibility === 'hidden' || cs.display === 'none') return true; } return false; }
function greekOf(root, skip = null) {
  const R = root.getBoundingClientRect(), k = R.width / (root.offsetWidth || 1) || 1, L = [], B = [], F = [], ox = root.clientLeft, oy = root.clientTop;
  const at = r => [(r.left - R.left) / k - ox, (r.top - R.top) / k - oy, r.width / k, r.height / k].map(v => Math.round(v * 10) / 10);
  const rgb = s => { const m = /rgba?\(([^)]+)\)/.exec(s || ''); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return v.length >= 3 && (v[3] ?? 1) > 0.05 ? v : null; };
  const css = (v, a = 1) => `rgba(${v[0]},${v[1]},${v[2]},${+((v[3] ?? 1) * a).toFixed(2)})`;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let t; (t = walk.nextNode());) { const e = t.parentElement; if (!t.data.trim() || skip?.some(x => x.contains(e)) || unseen(e, root)) continue; const cs = getComputedStyle(e), c = rgb(cs.color); if (!c) continue;
    const fs = parseFloat(cs.fontSize), rg = document.createRange(); rg.selectNodeContents(t);
    for (const r of rg.getClientRects()) { if (r.width < 0.5) continue; const [x, y, w, h] = at(r), lh = fs * (fs >= 20 ? 0.5 : 0.42), last = L[L.length - 1], bar = { x, y: y + h * 0.5 - lh * 0.45, w, h: lh, c: css(c, e.closest('button, .opt') ? 0.35 : fs >= 20 ? 0.6 : 0.42) };
      if (last && last.c === bar.c && Math.abs(last.y - bar.y) < 1 && bar.x - (last.x + last.w) < fs * 0.7 && bar.x >= last.x) last.w = bar.x + bar.w - last.x; else L.push(bar); } }
  root.querySelectorAll('*').forEach(e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return; const cs = getComputedStyle(e), [x, y, w, h] = at(r);
    const stops = cs.backgroundImage.includes('gradient') && !/px$/.test(cs.backgroundSize) ? [...cs.backgroundImage.matchAll(/rgba?\(([^)]+)\)/g)].map(m => m[1].split(/[ ,/]+/).filter(Boolean).map(Number)).filter(v => (v[3] ?? 1) > 0.05) : [];
    const bg = stops.length ? [0, 1, 2].map(i => Math.round(stops.reduce((t, c) => t + c[i], 0) / stops.length * 0.9)) : rgb(cs.backgroundColor);   // a gradient face: its stops averaged
    if (bg) (e.matches('button, .opt, .chip') ? B : F).push({ x, y, w, h, c: css(bg) });
    const bb = parseFloat(cs.borderBottomWidth), bc = rgb(cs.borderBottomColor); if (bb > 0 && bc && cs.borderBottomStyle !== 'none') F.push({ x, y: y + h - bb, w, h: bb, c: css(bc) }); });
  const lay = o => `linear-gradient(${o.c},${o.c}) ${o.x}px ${Math.round(o.y * 10) / 10}px / ${o.w}px ${Math.round(o.h * 10) / 10}px no-repeat`;
  return [...L.map(lay), ...B.map(lay), ...F.map(lay)].join(',');
}
// a mounted builder's shapes, kept for its shell (it is about to go)
function bGeoTake(pc) { const box = sheetEls[pc.id]; if (!box) return; const cells = {};
  box.querySelectorAll('.binner > .bstep.cell').forEach(c => { const f = c.querySelector(':scope > .bfit'); if (f && !f.classList.contains('bshell')) cells[c.dataset.id.split('-').pop()] = greekOf(c); });
  bGeo[pc.id] = { sig: bSig(pc), cells }; }
// measuring a builder out of sight: drawn in full in a box off screen, its cells fitted in quiet moments (cellIdle), then
// read; its shell on the sheet is redrawn from what was read
let bMeas = null, bAskT = 0;
const bGeoAsk = () => { if (!bAskT) bAskT = setTimeout(() => { bAskT = 0; bMeasure(); }, 1200); };   // a shell drawn from no shapes asks for them
(document.fonts?.ready || Promise.resolve()).then(() => setTimeout(bMeasure, 1500));
function bMeasure() {
  if (bMeas || typeof BAREA === 'undefined') return;
  const pc = PCS.find(p => !builderLive(p) && bGeo[p.id]?.sig !== bSig(p)); if (!pc) return;
  const S = sheetOf(pc), box = document.createElement('div'); box.className = 'bmeasure'; box.setAttribute('aria-hidden', 'true');
  box.style.cssText = `position:fixed;left:-30000px;top:0;visibility:hidden;width:${BREG.w}px;height:${BREG.h}px;contain:strict;pointer-events:none`;
  box.innerHTML = `<div class="builder" style="left:0;top:0;width:${BREG.w}px;height:${BREG.h}px"><div class="binner" style="width:${BINNER.w}px;height:${BINNER.h}px;transform:scale(${BK_K})">${builderInner(pc, S, true)}</div></div>`;
  document.body.appendChild(box); const cells = [...box.querySelectorAll('.bstep.cell')];
  cells.forEach(c => { cellIdleQ.add(c); }); if (!cellIdleT) cellIdleT = setTimeout(cellIdle, 50);
  bMeas = { pc, box, cells, sig: bSig(pc) };
}
function bMeasureDone() {
  const m = bMeas; if (!m || m.cells.some(c => cellIdleQ.has(c))) return; bMeas = null;
  m.cells.forEach(c => { const f = c.querySelector(':scope > .bfit'); if (f?.dataset.zf) f.style.transform = `scale(${f.dataset.zf})`; });
  if (m.sig === bSig(m.pc) && !builderLive(m.pc)) { const geo = {}; m.cells.forEach(c => { geo[c.dataset.id.split('-').pop()] = greekOf(c); }); bGeo[m.pc.id] = { sig: m.sig, cells: geo };
    // only the builder's insides are redrawn; the step nodes follow their new cells
    const bi = sheetEls[m.pc.id]?.querySelector('.binner'); if (bi) { bi.innerHTML = builderInner(m.pc, sheetOf(m.pc), false); bi.querySelectorAll('.bstep[data-id]').forEach(e => { if (nodes[e.dataset.id]) nodes[e.dataset.id].el = e; }); } }
  m.box.remove(); setTimeout(bMeasure, 300);
}
// every frame the view moved: a builder near and big enough is drawn in full; far or small ones go back in a quiet moment
// ---- live shells, for anything at that scale (H, 2 Dec: "that's not just monster cards, that's things at that scale").
// A kind is a set of canvas items, each with a far form (its shell) and a near form (its full self):
//   { name, items: () => [el], box: el => world box, inPx, outPx, busyPx, isShell(el), hydrate(el), dehydrate(el),
//     pinned?(el), prep?(el) (made ready while still a shell, from prepPx on screen, at rest) }
// Every frame the view moved, items near the view and at least inPx wide on screen are hydrated, nearest the middle
// first, within a time budget (under a gesture only those past busyPx: any change in the world costs a repaint of the
// table in that frame); in a quiet moment, items under outPx or well off screen go back to shells, a batch at a time.
// Anything that aims at an item (flyTo: flights, the quickbar, search, threads' quick-follow) hydrates it first.
// The usual kind is freezeKind: the item is built in full as before; going far, its contents are kept as they are
// and replaced by one element painting their shapes (greekOf) plus its pictures; coming near, they are put back.
const LS = [];
function liveShells(kind) { kind.busyPx = kind.busyPx || 260; LS.push(kind); return kind; }
const lsNear = (x0, y0, w, h, vw, vh, m) => x0 < vw * (1 + m) && y0 < vh * (1 + m) && x0 + w > -vw * m && y0 + h > -vh * m;
let lsFarT = 0, lsWaitT = 0; const lsPend = [];
function lsPass() {
  const vw = W(), vh = H(), busy = busyMoving(), todo = []; let far = false, wait = false;
  if (LS.length !== speedKindsN) speedKinds();
  for (const K of LS) { for (const el of K.items()) { if (el._picR === undefined) el._picR = el.closest('.picroot'); if (el._picR?._picOn) continue; const b = K.box(el); if (!b) continue;
    const x0 = (b.x - cam.x) * cam.s, y0 = (b.y - cam.y) * cam.s, w = b.w * cam.s, h = b.h * cam.s, near = lsNear(x0, y0, w, h, vw, vh, SPEED.near);
    if (K.isShell(el)) {
      if (near && w >= K.inPx) { if (!busy || w >= K.busyPx) todo.push([Math.hypot(x0 + w / 2 - vw / 2, y0 + h / 2 - vh / 2), K, el, true]); else wait = true; }
      else if (K.prep && near && w >= K.prepPx && !K.ready(el)) { if (!busy) todo.push([Math.hypot(x0 + w / 2 - vw / 2, y0 + h / 2 - vh / 2), K, el, false]); else wait = true; }
    } else if (!far && (w < K.outPx || !lsNear(x0, y0, w, h, vw, vh, SPEED.near + 0.5))) far = true; } }
  if (todo.length) { todo.sort((a, b) => a[0] - b[0]); const t0 = performance.now(), budget = busy ? 6 : 14;
    for (const [, K, el, full] of todo) { if (performance.now() - t0 > budget) { dirty = true; break; } mpQuiet(el); full ? K.hydrate(el) : K.prep(el); } }
  if (far && !lsFarT) lsFarT = setTimeout(lsFar, SPEED.backAfter);
  if (wait && !lsWaitT) lsWaitT = setTimeout(() => { lsWaitT = 0; dirty = true; }, 260);   // come back when the canvas rests
}
const settledAll = () => document.documentElement.classList.contains('settled');
// (only once the table has settled, so the first seconds after load stay free; in idle slices of at most ~20 ms)
function lsFar() { lsFarT = 0; if (busyMoving() || !settledAll()) { lsFarT = setTimeout(lsFar, settledAll() ? 300 : 800); return; }
  (window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 12 }), 30)))(dl => {
    if (busyMoving()) { lsFarT = setTimeout(lsFar, 300); return; }
    // a kind that can (freezeKind) reads its shells first, slice by slice, changing nothing, and they are all put in at
    // the end in one go: every change in the world is a repaint of the table, so 1,600 slips one slice at a time were
    // ~800 frames of it
    const vw = W(), vh = H(), t0 = performance.now(), budget = Math.min(20, Math.max(4, dl.timeRemaining())); let more = false;
    for (const K of LS) for (const el of K.items()) { if (K.isShell(el) || el._lsPend || (el._picR?._picOn && SPEED.picHide === 'cv') || el.contains(document.activeElement) || K.pinned?.(el)) continue; const b = K.box(el); if (!b) continue;
      const x0 = (b.x - cam.x) * cam.s, y0 = (b.y - cam.y) * cam.s, w = b.w * cam.s, h = b.h * cam.s;
      if (w < K.outPx || !lsNear(x0, y0, w, h, vw, vh, SPEED.near + 0.5)) { if (performance.now() - t0 > budget) { more = true; break; }
        if (K.read) { K.read(el); lsPend.push(el); } else { mpQuiet(el); K.dehydrate(el); } } }
    if (more && lsPend.length < 2000) { lsFarT = setTimeout(lsFar, 30); return; }
    // put them in, those still far (a pending one that came near again is dropped)
    // (the viewport is read once, before: reading it between writes would lay the table out again for every item; the
    // writes go in chunks of ~120 ms, so a big sweep is a few repaints, not one long stall)
    const flush = () => { if (busyMoving()) { lsFarT = setTimeout(flush, 300); return; } const t1 = performance.now();
      while (lsPend.length && performance.now() - t1 < SPEED.chunk) { const el = lsPend.shift(), K = el._lsKind, b = K.box(el);
        if (b && !K.isShell(el) && !el.contains(document.activeElement) && (b.w * cam.s < K.outPx || !lsNear((b.x - cam.x) * cam.s, (b.y - cam.y) * cam.s, b.w * cam.s, b.h * cam.s, vw, vh, SPEED.near + 0.5))) { mpQuiet(el); K.write(el); }
        el._lsPend = null; }
      lsFarT = setTimeout(lsPend.length ? flush : lsFar, lsPend.length ? 60 : 30); if (!lsPend.length && !more) { clearTimeout(lsFarT); lsFarT = 0; } };
    flush();
  }, { timeout: 1000 });
}
// the live-shell item an element belongs to, drawn in full (before a flight, a command or a thread aims at it)
function lsHydrate(e) { for (let x = e; x && x !== world; x = x.parentElement) if (x._lsKind) { if (x._lsKind.isShell(x)) { mpQuiet(x); x._lsKind.hydrate(x); } } }
// a kind that keeps an item's contents as they are while it is far (see above)
function freezeKind(o) {
  const K = { inPx: 90, outPx: 45, ...o, isShell: el => !!(o.root ? o.root(el) : el)?._lsHtml && (o.root ? o.root(el) : el)._lsShell === (o.root ? o.root(el) : el).firstElementChild,
    read(el) { const r = o.root ? o.root(el) : el; if (r) el._lsPend = { r, first: r.firstElementChild, html: r.innerHTML, sh: o.shell ? o.shell(r) : shellOf(r, o.bigAt) }; },
    write(el) { const p = el._lsPend; if (!p) return; el._lsPend = null; if (p.r.firstElementChild !== p.first || !p.r.isConnected) return; p.r._lsHtml = p.html; p.r.innerHTML = p.sh; p.r._lsShell = p.r.firstElementChild; },
    dehydrate(el) { K.read(el); K.write(el); },
    hydrate(el) { const r = o.root ? o.root(el) : el; if (!r || r._lsShell !== r.firstElementChild) return; r.innerHTML = r._lsHtml; r._lsHtml = null; r._lsShell = null; o.after?.(el); } };
  const items = o.items; K.items = () => { const L = items(); for (const el of L) el._lsKind = K; return L; };
  return liveShells(K);
}
// an item's shell: its shapes painted by one element, its pictures kept (at the same places)
function shellOf(root, bigAt = 0.035) {
  const R = root.getBoundingClientRect(), k = R.width / (root.offsetWidth || 1) || 1, ox = root.clientLeft, oy = root.clientTop;
  // big text (a name, a title: lines taller than ~3.5% of the item's width) can be read while the item is still small,
  // so it stays real text, at its place and scale, styled as it was
  const big = [], walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let t; (t = walk.nextNode());) { if (!t.data.trim()) continue; const e = t.parentElement; if (big.some(x => x.contains(e))) continue;
    const rg = document.createRange(); rg.selectNodeContents(t); const r0 = rg.getClientRects()[0]; if (!r0 || r0.height / k < bigAt * root.offsetWidth) continue;
    if (e.querySelector('img, button, input, select') || e.closest('button, label, .opt') || unseen(e, root)) continue; big.push(e); }
  const texts = big.map(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e), sc = (r.width / (e.offsetWidth || 1)) / k, c = e.cloneNode(true);
    c.removeAttribute('class'); c.removeAttribute('data-go'); c.removeAttribute('data-rule-of'); c.removeAttribute('tabindex'); c.removeAttribute('role'); c.removeAttribute('contenteditable');
    c.className = 'lstext'; ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'textTransform', 'fontVariantCaps', 'color', 'textAlign', 'whiteSpace', 'textShadow', 'paddingLeft', 'paddingTop', 'paddingRight', 'paddingBottom', 'boxSizing'].forEach(p => c.style[p] = cs[p]);
    const imp = (p, v) => c.style.setProperty(p, v, 'important');
    imp('position', 'absolute'); imp('left', ((r.left - R.left) / k - ox) + 'px'); imp('top', ((r.top - R.top) / k - oy) + 'px'); imp('width', e.offsetWidth + 'px'); imp('height', e.offsetHeight + 'px'); imp('margin', '0');
    if (sc !== 1) imp('transform', `scale(${sc})`); imp('transform-origin', '0 0');
    return c.outerHTML; }).join('');
  // (a picture cropped by its frame, a close-up portrait say, keeps its crop: it sits in a box the size of that frame)
  const imgs = [...root.querySelectorAll('img')].filter(i => i.getClientRects().length).map(i => { const r = i.getBoundingClientRect(), L = v => v / k;
    let a = i.parentElement; while (a && a !== root && getComputedStyle(a).overflow === 'visible') a = a.parentElement;
    const c = a && a !== root ? a.getBoundingClientRect() : R, cx = Math.max(c.left, R.left), cy = Math.max(c.top, R.top);
    return `<div class="lsimg" style="position:absolute !important;left:${L(cx - R.left) - ox}px !important;top:${L(cy - R.top) - oy}px !important;width:${L(Math.min(c.right, R.right) - cx)}px !important;height:${L(Math.min(c.bottom, R.bottom) - cy)}px !important;overflow:hidden !important;margin:0 !important;padding:0 !important"><img src="${esc(i.getAttribute('src') || '')}" alt="" draggable="false" style="position:absolute !important;left:${L(r.left - cx)}px !important;top:${L(r.top - cy)}px !important;width:${L(r.width)}px !important;height:${L(r.height)}px !important;max-width:none !important;margin:0 !important"></div>`; }).join('');
  return `<div class="lshell" aria-hidden="true" style="background:${greekOf(root, big)}"></div>${imgs}${texts}`;
}
// builders: their own kind (cells kept, contents painted; drawn in full on approach, on a press or while in use)
const B_IN = 150, B_OUT = 80;
const BK_KIND = { name: 'builder', inPx: B_IN, outPx: B_OUT, busyPx: 2.5 * B_IN,
  items: () => PCS.map(pc => { const e = sheetEls[pc.id]?.querySelector('.builder'); if (e) { e._pc = pc; e._lsKind = BK_KIND; } return e; }).filter(Boolean),
  box: el => { const sb = nodes[el._pc.id]?.box; return sb && { x: sb.x + BREG.x, y: sb.y + BREG.y, w: BREG.w, h: BREG.h }; },
  isShell: el => !bMounted.has(el._pc.id) && state.build?.pc !== el._pc.id, hydrate: el => builderMount(el._pc), dehydrate: el => builderMount(el._pc, false),
  pinned: el => state.build?.pc === el._pc.id };
if (typeof BAREA !== 'undefined') LS.push(BK_KIND);
// a press on a builder shell draws it in full at once
document.addEventListener('pointerdown', ev => { const b = ev.target.closest?.('.builder'); if (!b || !b.querySelector('.bshell')) return; const id = b.dataset.id?.replace(/^builder-/, ''); if (pcById[id]) builderMount(pcById[id]); }, true);
let _bcells = null;
function builderCells() {
  if (_bcells) return _bcells; const G = 34;
  _bcells = goldenSplit(ORDER.map(k => ({ k, area: BAREA[k] || 1 })), G / 2, G / 2, BINNER.w - G, BINNER.h - G).cells.map(c => ({ ...c, x: c.x + G / 2, y: c.y + G / 2, w: c.w - G, h: c.h - G }));
  return _bcells;
}
// fill one builder cell: try 1–6 columns for its lists and keep the count that lets the contents be largest (E6, E7)
// step + item count → { N, z }: shared by every sheet, so a click re-checks instead of re-searching. A fit is in world units
// (independent of the screen), so it is kept across visits too.
const STYLE = () => document.documentElement.dataset.style || 'classic';
const CELLFIT_KEY = 'turnip-almanac-cellfit:' + (C.id || 'ssr') + ':' + STYLE() + ':' + (typeof BAREA === 'undefined' ? '' : Object.values(BAREA).join(','));
const cellFit = new Map((() => { try { return JSON.parse(localStorage.getItem(CELLFIT_KEY) || '[]'); } catch { return []; } })());
let cellFitSave = 0; const saveCellFit = () => { clearTimeout(cellFitSave); cellFitSave = setTimeout(() => { try { localStorage.setItem(CELLFIT_KEY, JSON.stringify([...cellFit])); } catch {} }, 800); };
// (a generator: each step is one layout of the cell, so quiet-moment fitting runs in slices that are never long tasks;
// fitCell runs it to the end at once)
function fitCell(cell) { if (cellCur?.c === cell) cellCur = null; cellIdleQ.delete(cell); for (const _ of fitCellSteps(cell)); }
function* fitCellSteps(cell) {
  const f = cell.querySelector(':scope > .bfit'); if (!f) return; const box = cell.getBoundingClientRect(); if (!box.height) return;
  const W = cell.clientWidth, lists = [...f.querySelectorAll('.opts, .rows')], n = lists.reduce((t, l) => t + l.children.length, 0);
  const key = STYLE() + ':' + cell.dataset.id.split('-').pop() + ':' + n;   // fits depend on the look's fonts
  const wide = () => [...f.querySelectorAll('.opt, .row, .q, .stepper')].some(e => e.scrollWidth > e.clientWidth + 1);
  // the search changes only the width (a layout); the scale is applied once, at the end (a transform changed between
  // frames sends the next one through a layerization of the whole table). Heights are compared in the cell's own units.
  const CH = cell.offsetHeight, meas = !!cell.closest('.bmeasure');
  const set = (N, z) => { lists.forEach(l => l.style.setProperty('--cols', N)); f.style.width = (W / z) + 'px'; f.style.minHeight = ''; f._z = z; };
  const fits = () => f.offsetHeight * f._z <= CH * 0.985 && !wide();
  function* zoomFor(N, lo = 0.2, hi = 2.4, it = 8) { for (let i = 0; i < it; i++) { const m = (lo + hi) / 2; set(N, m); if (fits()) lo = m; else hi = m; yield; } return lo; }
  const finish = (N, z) => { set(N, z); f.style.transformOrigin = '0 0'; if (!meas) f.style.transform = `scale(${z})`; f.style.minHeight = (box.height / box.width * W / z) + 'px'; f.dataset.z = z.toFixed(2); f.dataset.zf = z; f.dataset.cols = N; cellFit.set(key, { N, z }); saveCellFit(); };
  const c = cellFit.get(key);
  if (c) { set(c.N, c.z); if (fits() && f.offsetHeight * c.z >= CH * 0.93 || c.z >= 2.39 && fits()) return finish(c.N, c.z);
    return finish(c.N, yield* zoomFor(c.N, c.z * 0.7, Math.min(2.4, c.z * 1.3), 6)); }
  let best = 0, N = 1, drops = 0; const maxN = lists.length ? Math.min(6, Math.max(...lists.map(l => l.children.length))) : 1;
  for (let k = 1; k <= maxN; k++) { const z = yield* zoomFor(k); if (z > best * 1.03) { best = z; N = k; drops = 0; } else if (++drops >= 2) break; }
  finish(N, best);
}
// portraits: an uploaded image, else the Turnip Works runner token that best fits the build
// summons: one at a time; a tiny sheet inside the summoner's sheet (rules p.2)
function fitInto(box, inner, max = 3) {
  if (!box || !inner || !box.clientWidth) return; const W = box.clientWidth, H = box.clientHeight; let lo = 0.15, hi = max;
  for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; inner.style.zoom = m; inner.style.width = (W / m) + 'px';
    const r = inner.getBoundingClientRect(), b = box.getBoundingClientRect(); if (r.height <= b.height * 0.98 && inner.scrollWidth <= inner.clientWidth + 3) lo = m; else hi = m; }
  inner.style.zoom = lo; inner.style.width = (W / lo) + 'px';
}
const isToken = src => /assets\/tokens\//.test(src || '');
// fill every section: scale its contents (CSS zoom) until they exactly fill the box, so no sheet carries dead space
// builder cells: a cell whose fit is cached (this visit or an earlier one) fits now; the rest are fitted in idle moments
// after the page is up (a first visit to a big rules system measured 6 s of cell fitting at load)
let cellIdleQ = new Set(), cellIdleT = 0, cellCur = null;
function cellIdle() { cellIdleT = 0; const ric = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 12 }), 60));
  ric(dl => { if (busyMoving()) { cellIdleT = setTimeout(cellIdle, 120); return; } const t0 = performance.now();
    while (performance.now() - t0 < 8 && (cellCur || cellIdleQ.size)) {
      if (!cellCur) { const c = cellIdleQ.values().next().value; if (!c.isConnected) { cellIdleQ.delete(c); continue; } cellCur = { c, it: fitCellSteps(c) }; }
      if (cellCur.it.next().done) { cellIdleQ.delete(cellCur.c); cellCur = null; } }
    if (cellIdleQ.size) cellIdleT = setTimeout(cellIdle, 30); else if (bMeas) bMeasureDone(); }, { timeout: 800 }); }
// Every fit here sets a width and a transform (scale), not CSS zoom: a zoom change restyled the fitted block's whole
// subtree and relaid out far beyond it (~280 forced layouts before the first paint of the fifth-edition table, ~1.5 s at
// 1x); a width change relays out only the block. What is drawn is the same: the contents are laid out at W / z and scaled
// by z. A sheet section's fit is also kept (per look, section, width and contents), so a later draw checks it with two
// layouts instead of searching with eleven.
const SECFIT_KEY = 'turnip-almanac-secfit:' + (C.id || 'ssr');
const secFit = new Map((() => { try { return JSON.parse(localStorage.getItem(SECFIT_KEY) || '[]'); } catch { return []; } })());
let secFitSave = 0; const saveSecFit = () => { clearTimeout(secFitSave); secFitSave = setTimeout(() => { try { localStorage.setItem(SECFIT_KEY, JSON.stringify([...secFit].slice(-400))); } catch {} }, 800); };
function fitSections(box) {
  box.querySelectorAll('.bstep.cell').forEach(c => { if (c.querySelector(':scope > .bshell')) return; const f = c.querySelector(':scope > .bfit'), n = [...(f?.querySelectorAll('.opts, .rows') || [])].reduce((t, l) => t + l.children.length, 0);
    if (cellFit.has(STYLE() + ':' + c.dataset.id.split('-').pop() + ':' + n) || state.build?.pc && c.closest(`[data-id="${state.build.pc}"]`)) fitCell(c); else { cellIdleQ.add(c); if (!cellIdleT) cellIdleT = setTimeout(cellIdle, 50); } });
  box.querySelectorAll('.main > section:not(.sP):not(.sS)').forEach(sec => {
    let f = sec.querySelector(':scope > .fit');
    if (!f) { f = document.createElement('div'); f.className = 'fit'; while (sec.firstChild) f.appendChild(sec.firstChild); sec.appendChild(f); }
    const sr = sec.getBoundingClientRect(); if (!sr.height) return;
    const W = sec.clientWidth;
    // a 'dense' section (a long spell list, say) may shrink much further: it is read by zooming in, like any detail (H, 16 Nov)
    let lo = sec.classList.contains('dense') ? 0.04 : 0.45, hi = 2.6;
    const wide = () => [...f.querySelectorAll('.acol, .sk, .ahead, .budget > div, .der > div, .list > div, .track, .asof, .roll, .grid4, .der, .budget')].some(e => e.scrollWidth > e.clientWidth + 1) || [...f.querySelectorAll('.sk .k, .ahead .an')].some(k => { const r = k.getBoundingClientRect(), p2 = k.closest('.sk, .ahead').getBoundingClientRect(); return r.right > p2.right + 0.5; });
    const set = z => { f.style.transform = `scale(${z})`; f.style.width = (W / z) + 'px'; };
    const ok = z => { set(z); return f.getBoundingClientRect().height <= sr.height * 0.98 && !wide(); };
    const key = [STYLE(), sec.className, W, Math.round(sec.clientHeight), f.textContent.length, f.getElementsByTagName('*').length].join('|'), c = secFit.get(key);
    if (c && ok(c) && (c * 1.02 > hi || !ok(c * 1.02))) { set(c); f.dataset.z = c.toFixed(2); return; }
    for (let i = 0; i < 11; i++) { const mid = (lo + hi) / 2; if (ok(mid)) lo = mid; else hi = mid; }
    set(lo); f.dataset.z = lo.toFixed(2); secFit.delete(key); secFit.set(key, lo); saveSecFit();
  });
}
// advancement (H, 14 Nov: "how experience gets spent … comes up in every system"): the campaign's own log for a character,
// then what was added at this table, each entry filed under a session. The rig says what an entry can hold.
function karmaOf(pc) { return [...(pc.karma || []), ...(state.adv[pc.id] || [])].sort((a, b) => a.s - b.s); }
// the session advancement is filed under: the latest one played
function advSession() { let L; try { L = allSessions(); } catch { L = C.sessions; } return Math.max(0, ...L.filter(x => !x.prep).map(x => x.n)); }
function advEntry(pc, n = advSession()) { const L = state.adv[pc.id] = state.adv[pc.id] || []; let e = L.find(x => x.s === n);
  if (!e) { e = { s: n, id: `adv-${pc.id}-${n}` }; L.push(e); } return e; }
// after an advancement change: the sheet, and the session card it is filed under
function refreshAdv(pc, n) { persist(); renderSheet(pc); const x = (typeof sessionEls !== 'undefined' ? sessionEls : []).find(q => q.s.n === n); if (x) { renderSessionCard(x); fitCard(x.card); } }
function sheetOf(pc) { return R.compute(choicesOf(pc), karmaOf(pc), state.asof[pc.id] ?? 99); }

function placeSheet(pc, slot) {
  if (sheetEls[pc.id]) { sheetEls[pc.id].remove(); }
  const e = add(world, 'sheet', PX, pcRowY(slot), SW, SH); sheetEls[pc.id] = e; pc.slot = slot;
  reg(pc.id, { el: e, title: '', kind: 'character', icon: 'assets/tool-pawns.png', box: { x: PX, y: pcRowY(slot), w: SW, h: SH } });
  renderSheet(pc);
}

// the launcher: above the party, straddling the map's top-right corner
const launch = add(world, 'launch', PX - 1900, -900, SW + 1900, 760, `<button class="launchbtn" data-act="newpc"><span class="plus">+</span><span><b>Build a new ${WORDS.char}</b><small>Opens a blank sheet in the next empty seat and takes you to its builder.</small></span></button>`);
reg('launch', { el: launch, title: `Build a new ${WORDS.char}`, kind: 'action', icon: 'assets/tool-pawns.png', box: { x: PX - 1900, y: -900, w: SW + 1900, h: 760 } });
label(world, 'The party', PX, -1240, 300);

PCS.forEach((pc, i) => placeSheet(pc, pc.slot ?? i));
function emptySeats() { const n = state.order.length; return [...Array(Math.max(0, SLOTS - n)).keys()].map(i => n + i); }
const seatEls = {};
function renderSeats() {
  Object.values(seatEls).forEach(e => e.remove());
  for (const k in seatEls) delete seatEls[k];
  emptySeats().forEach(i => { const e = add(world, 'seat', PX, pcRowY(i), SW, SH, `<button class="seatbtn" data-act="newpc" data-slot="end"><span class="plus">+</span> Empty seat · build a new ${WORDS.char} here</button>`); seatEls[i] = e; });
}
renderSeats();
function newRunner(where) {
  // the launcher puts a new one on top (just under the button) and pushes the rest down; an empty seat adds it there
  const id = 'pc-x' + Date.now().toString(36), top = where !== 'end';
  const pc = { id, player: '', archetype: `New ${WORDS.char}`, choices: null, karma: [] };
  state.extra.push({ id, player: '', archetype: `New ${WORDS.char}`, choices: null, karma: [] });
  if (top) state.order.unshift(id); else state.order.push(id);
  PCS.push(pc); pcById[id] = pc; placeSheet(pc, state.order.indexOf(id)); historyNote(`Added a new ${WORDS.char}`); layoutParty(); persist();
  return id;
}
// put every sheet in its seat (sheets slide: see .sheet in the CSS), then the empty seats after them
function layoutParty() {
  state.order.forEach((id, i) => { const pc = pcById[id], e = sheetEls[id]; if (!pc || !e) return; pc.slot = i;
    e.style.top = pcRowY(i) + 'px'; if (nodes[id]) nodes[id].box = { x: PX, y: pcRowY(i), w: SW, h: SH }; if (typeof renderPocketTab === 'function' && pocketTabs[id]) renderPocketTab(pc); });
  renderSeats(); dirty = true;
}
function removePc(id) {
  const pc = pcById[id]; if (!pc) return; pushUndo();
  const nm = choicesOf(pc).name || `the new ${WORDS.char}`;
  state.order = state.order.filter(x => x !== id); state.removed.push(id); PCS.splice(PCS.indexOf(pc), 1); delete pcById[id];
  sheetEls[id]?.remove(); delete sheetEls[id]; pocketTabs[id]?.remove(); delete pocketTabs[id]; delete nodes[id];
  if (state.build?.pc === id) state.build = null;
  historyNote(`Removed ${nm} from the party`); layoutParty(); persist(); renderTable?.();
  toast({ msg: `Removed ${nm}`, note: '⌘Z or the History card brings them back.' });
}
// (sessions3)
let persistExtra = () => {};

// ------------------------------------------------------------------ pockets: a free-paste spot on every major thing
// Paste (⌘V) with the pointer over a pocket, drop an image on it, or click it to type. Scraps are text or pictures.
state.pockets = saved.pockets || {};
const persistPockets = () => { persistExtra(); try { const o = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); o.pockets = state.pockets; o.sessx = state.sessx; o.prepN = state.prepN; o.threadx = state.threadx; lsSet(STORE_KEY, JSON.stringify(o)); } catch {} };
function pocketHtml(owner, label = 'Pocket') {
  const items = state.pockets[owner] || [];
  return `<div class="pocket" data-pocket="${owner}"><div class="ph2">${esc(label)} <span class="pk">paste, drop, or click to type</span></div><div class="scraps">${items.map(it => it.kind === 'img'
    ? `<span class="scrap img" data-scrap="${it.id}"><img src="${it.src}" alt="" draggable="false"><button class="x" data-unscrap="${owner}|${it.id}" aria-label="Remove">✕</button></span>`
    : `<span class="scrap txt ed" data-scrap="${it.id}" data-owner="${owner}" tabindex="0">${renderNote(it.text, it.id, new Set())}</span>`).join('')}</div></div>`;
}
function addScrap(owner, it) { (state.pockets[owner] = state.pockets[owner] || []).push({ id: 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), ...it }); persistPockets(); refreshPocket(owner); }
function refreshPocket(owner) {
  if (pcById[owner]) { renderPocketTab(pcById[owner]); return; }
  if (/^s\d+$/.test(owner)) { const x = sessionEls.find(q => 's' + q.s.n === owner); if (x) { renderSessionCard(x); return; } }
  if (pEls[owner]) { pEls[owner].querySelector('.pocket')?.replaceWith(el('div', '', pocketHtml(owner)).firstElementChild); layoutPeople(); }
}
const pocketTabs = {};
function renderPocketTab(pc) {
  const y = pcRowY(pc.slot);
  let t = pocketTabs[pc.id]; if (!t) { t = add(world, 'pockettab', PX + SW + 30, y, 180, SH, ''); pocketTabs[pc.id] = t; }
  place(t, PX + SW + 30, y, 180, SH); t.innerHTML = pocketHtml(pc.id, 'Pocket') + `<button class="rmpc" data-rmpc="${pc.id}" title="Remove from the party (undo brings them back)">Remove</button>`;
}
PCS.forEach(renderPocketTab);
const _newRunner = newRunner; newRunner = function (slot) { const id = _newRunner(slot); if (id) { renderPocketTab(pcById[id]); layoutParty(); } return id; };

// ------------------------------------------------------------------ sessions: compact, editable cards; the next one waits as a ghost
const SCW = 1000, SGAP = 60, SCOLS = 3;
const SX = PX + SW + 240, SY = 40;
state.sessx = saved.sessx || []; state.prepN = saved.prepN || C.prep.n; state.threadx = saved.threadx || [];
state.snotes = saved.snotes || null; state.smeta = saved.smeta || {}; state.npcx = saved.npcx || [];
const allSessions = () => [...C.sessions, ...state.sessx, { ...C.prep, n: state.prepN, title: state.prepN === C.prep.n ? C.prep.title : 'Next session', date: 'planned', prep: true }];
if (!state.snotes) { state.snotes = {}; allSessions().forEach(s => { state.snotes[s.n] = []; Object.entries(C.cells).forEach(([who, row]) => (row[s.n] || []).forEach((t, j) => state.snotes[s.n].push({ id: `c-${who}-${s.n}-${j}`, who, text: t }))); }); }
persistExtra = () => { persist(); try { const o = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); Object.assign(o, { snotes: state.snotes, smeta: state.smeta, npcx: state.npcx, pockets: state.pockets, sessx: state.sessx, prepN: state.prepN, threadx: state.threadx }); lsSet(STORE_KEY, JSON.stringify(o)); } catch {} };
state.npcx.forEach(n => { if (!npcIndex[n.id]) { C.npcs.push(n); npcIndex[n.id] = n; } });
state.threadx.forEach(t => { if (!C.threads.find(x => x.id === t.id)) C.threads.push(t); });
// ------------------------------------------------------------------ sessions: compact, editable cards; notes grouped by who
// Notes are plain text with two marks: @name links a runner, person or place (and makes a new person if nobody matches),
// [[Title]] links anything by its title (a rule, a place). The seed text's {{id}} marks still render.
function knownNames() {
  return [...PCS.map(pc => ({ id: pc.id, name: choicesOf(pc).name })), ...C.npcs.map(n => ({ id: n.id, name: n.name })), ...C.places.map(p => ({ id: p.id, name: p.name }))].filter(x => x.name);
}
function matchMention(words) {
  // the longest run of words after @ that starts a known name; else nothing
  const names = knownNames().map(x => ({ ...x, l: x.name.toLowerCase() }));
  for (let n = Math.min(4, words.length); n >= 1; n--) {
    const ph = words.slice(0, n).join(' ').toLowerCase().replace(/_/g, ' ');
    const hit = names.filter(x => x.l === ph || x.l.startsWith(ph + ' ') || (n === 1 && x.l.startsWith(ph) && ph.length >= 3)).sort((a, b) => a.l.length - b.l.length)[0];
    if (hit) return { ...hit, used: n };
  }
  return null;
}
function titleMatch(t) { t = t.toLowerCase(); const n = Object.values(nodes).find(n => n.title && n.title.toLowerCase() === t && ['rule', 'place', 'person', 'character', 'thread', 'session'].includes(n.kind)); return n?.id || C.print.find(p => p.title.toLowerCase() === t)?.id || null; }
function chipFor(id, label) { const g = placeIndex[id]?.icon; const pg = printIndex[id] ? ` <small>p.${printIndex[id].page}</small>` : ''; return `<span class="chip" data-go="${id}" data-mark="${esc(label)}">${g ? `<img src="${g}" alt="">` : ''}${esc(label)}${pg}</span>`; }
function renderNote(text, fromId, mentions) {
  let h = esc(text);
  h = h.replace(/\{\{([\w-]+)\}\}/g, (_, id) => { mentions.add(id); return chipFor(id, titleOf(id)); });
  h = h.replace(/\[\[([^\]]+)\]\]/g, (m, t) => { const id = titleMatch(t.replace(/&amp;/g, '&')); if (!id) return `<span class="unlinked">${t}</span>`; mentions.add(id); return chipFor(id, titleOf(id)); });
  h = h.replace(/@([A-Za-z][\w'’-]*(?:[ _][A-Za-z][\w'’-]*){0,3})/g, (m, run) => {
    const words = run.split(/[ _]/), hit = matchMention(words);
    if (!hit) return `<span class="unlinked">@${words[0]}</span>${words.length > 1 ? ' ' + words.slice(1).join(' ') : ''}`;
    mentions.add(hit.id); const rest = words.slice(hit.used).join(' ');
    return chipFor(hit.id, hit.name) + (rest ? ' ' + rest : '');
  });
  return h;
}
// leaving an edit: chips back to marks, unknown @names become new people
function textOf(el) {
  const c = el.cloneNode(true);
  c.querySelectorAll('.chip[data-go]').forEach(ch => { const id = ch.dataset.go, n = nodes[id]; const isName = pcById[id] || npcIndex[id] || placeIndex[id];
    ch.replaceWith(isName ? '@' + (titleOf(id)) : `[[${titleOf(id)}]]`); });
  return c.innerText.replace(/ /g, ' ').trim();
}
function adoptMentions(text) {
  let made = false;
  (text.match(/@([A-Za-z][\w'’-]*(?:[ _][A-Za-z][\w'’-]*){0,3})/g) || []).forEach(m => {
    const words = m.slice(1).split(/[ _]/); if (matchMention(words)) return;
    const name = words[0][0].toUpperCase() + words[0].slice(1);
    const n = { id: 'npc-x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, text: 'Met in play. Click to add who they are.', icon: null };
    C.npcs.push(n); npcIndex[n.id] = n; state.npcx.push(n); made = true;
  });
  return made;
}
const subjOf = id => pcById[id] ? { name: choicesOf(pcById[id]).name || `New ${WORDS.char}`, icon: portraitOf(pcById[id], sheetOf(pcById[id])).src, go: id } : npcIndex[id] ? { name: npcIndex[id].name, icon: state.portraits[id] || npcIndex[id].icon, go: id } : C.threads.find(t => t.id === id) ? { name: C.threads.find(t => t.id === id).name, icon: null, go: id, thread: true } : { name: 'Table notes', icon: null, go: null, general: true };
const mentionsBy = {};                                   // subject id -> Set of note ids that mention it
function renderSessionCard(x, measuring) {
  const s = x.s, card = x.card, meta = state.smeta[s.n] || {};
  const groups = [];
  (state.snotes[s.n] || []).forEach(n => { let g = groups.find(q => q.who === n.who); if (!g) groups.push(g = { who: n.who, notes: [] }); g.notes.push(n); });
  PCS.forEach(pc => { const ks = karmaOf(pc).filter(k => k.s === s.n && (k.award || advanceText(k))); if (!ks.length) return; let g = groups.find(q => q.who === pc.id); if (!g) groups.push(g = { who: pc.id, notes: [] }); g.karma = ks; });
  const order = id => pcById[id] ? 0 : npcIndex[id] ? 1 : C.threads.find(t => t.id === id) ? 2 : 3;
  groups.sort((a, b) => order(a.who) - order(b.who));
  const title = meta.title ?? s.title, recap = meta.recap ?? (s.recap || 'Ideas sit here, unsettled, until the table makes them true.');
  card.innerHTML = `<div class="fit">
    <div class="shead"><div class="snum">S${s.n}${s.prep ? '?' : ''}</div><div><h2 class="ed" data-sedit="title" data-s="${s.n}" tabindex="0">${esc(title)}</h2><div class="date">${esc(s.date)}</div></div>${s.prep ? '<span class="nowtag">Now</span>' : ''}</div>
    <div class="recap ed" data-sedit="recap" data-s="${s.n}" tabindex="0">${esc(recap)}</div>
    <div class="sgroups"></div>
    <button class="btn addnote" data-addnote="${s.n}" data-who="">+ Note</button>${pocketHtml('s' + s.n)}</div>`;
  const gEl = card.querySelector('.sgroups');
  groups.forEach(g => {
    const sj = subjOf(g.who);
    const ge = el('div', 'sgroup' + (sj.thread ? ' thread' : ''), `<div class="sgh" ${sj.go ? `data-go="${sj.go}"` : ''}>${sj.icon ? `<span class="sgimg"><img src="${sj.icon}" alt="" draggable="false"></span>` : `<span class="tdot">${sj.general ? '✎' : '?'}</span>`}<b>${esc(sj.name)}</b></div>`);
    (g.karma || []).forEach(k => {
      const buys = advanceText(k);
      const e = el('div', 'snote karma', `${k.award ? `<span class="kk">${WORDS.xp || 'Karma'} +${k.award}</span> ` : `<span class="kk">${WORDS.xpVerb || 'Advanced'}</span> `}${buys ? `<b>${esc(buys)}</b>` : ''}${k.note ? ` <span class="e">${esc(k.note)}</span>` : ''}`);
      ge.appendChild(e); reg(k.id, { el: e, title: `${sj.name} · karma S${s.n}${buys ? ': ' + buys : ''}`, kind: 'karma', sub: `S${s.n}` });
    });
    g.notes.forEach(n => { const ms = new Set(); const e = el('div', 'snote ed' + (s.prep ? ' idea' : ''), renderNote(n.text, n.id, ms)); e.dataset.note = n.id; e.dataset.s = s.n; e.tabIndex = 0; ge.appendChild(e);
      ms.add(g.who); ms.forEach(id => (mentionsBy[id] = mentionsBy[id] || new Set()).add(n.id));
      reg(n.id, { el: e, title: e.textContent.slice(0, 70), kind: s.prep ? 'idea' : 'note', sub: `S${s.n} · ${sj.name}` }); });
    if (g.who) { const add = el('button', 'btn addnote sm', '+'); add.dataset.addnote = s.n; add.dataset.who = g.who; add.title = `Add a note about ${sj.name}`; ge.appendChild(add); }
    gEl.appendChild(ge);
  });
  if (measuring) { const f = card.querySelector('.fit'); f.style.transform = 'none'; f.style.width = (SCW - 68) + 'px'; } else fitCard(card);
}
function fitCard(card) {
  const f = card.querySelector(':scope > .fit'); if (!f || !card.offsetHeight) return;
  const W = card.clientWidth - 68, Hh = card.clientHeight - 60; let lo = 0.5, hi = 2.2;
  const cr = card.getBoundingClientRect(), k = cr.height / card.offsetHeight || 1;
  f.style.transformOrigin = '0 0';
  for (let i = 0; i < 10; i++) { const mid = (lo + hi) / 2; f.style.transform = `scale(${mid})`; f.style.width = (W / mid) + 'px'; if (f.getBoundingClientRect().height / k <= Hh) lo = mid; else hi = mid; }
  f.style.transform = `scale(${lo})`; f.style.width = (W / lo) + 'px';
}
let sessionEls = [], ghostS = null, sy = SY;
function layoutSessions() {
  sessionEls.forEach(x => x.card.remove()); ghostS?.remove(); sessionEls = [];
  const list = allSessions();
  list.forEach(s => { if (!state.snotes[s.n]) state.snotes[s.n] = []; const card = add(world, 'card scard' + (s.prep ? ' prep' : ''), 0, 0, SCW, null, ''); sessionEls.push({ s, card }); });
  sessionEls.forEach(x => { renderSessionCard(x, true); });
  sy = SY;
  const slots = [...sessionEls, { ghost: true }];
  for (let r = 0; r * SCOLS < slots.length; r++) {
    const row = slots.slice(r * SCOLS, r * SCOLS + SCOLS);
    const h = Math.max(700, ...row.filter(x => !x.ghost).map(x => x.card.offsetHeight)) + 160;
    row.forEach((x, c) => { const bx = SX + c * (SCW + SGAP);
      if (x.ghost) { ghostS = add(world, 'ghost', bx, sy, SCW, Math.min(h, 900), `<button class="ghostbtn" data-newsession="1"><span class="plus">+</span><span>S${state.prepN + 1}<small>Play S${state.prepN}: its prep card becomes the record, and a fresh prep card opens here.</small></span></button>`); return; }
      place(x.card, bx, sy, SCW, h); x.box = { x: bx, y: sy, w: SCW, h };
      reg('s' + x.s.n, { el: x.card, title: `S${x.s.n} · ${x.s.title}`, kind: 'session', box: x.box }); renderSessionCard(x); });
    sy += h + SGAP;
  }
  const last = sessionEls[sessionEls.length - 1];
  nodes.now = { id: 'now', el: last.card, title: 'Now · next session', kind: 'now', icon: 'assets/tool-build.png', box: last.box };
  updateBounds();
}
label(world, 'Sessions', SX, SY - 330, 260);

// editing in place: click a note, a title or a recap. Enter saves, Shift+Enter breaks a line, Esc cancels.
let editing = null;
function startEdit(e) {
  if (editing?.el === e) return; if (editing) endEdit(true);
  const raw = e.dataset.note ? (state.snotes[e.dataset.s].find(n => n.id === e.dataset.note)?.text ?? '') : e.dataset.scrap ? ((state.pockets[e.dataset.owner] || []).find(q => q.id === e.dataset.scrap)?.text ?? '') : null;
  editing = { el: e, before: e.innerHTML };
  if (raw != null) { const tmp = el('div', '', renderNote(raw, '', new Set())); e.textContent = textOf(tmp); }
  e.contentEditable = 'true'; e.classList.add('editing'); e.focus();
  const r = document.createRange(); r.selectNodeContents(e); r.collapse(false); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
}
function endEdit(save) {
  const ed = editing; if (!ed) return; editing = null; const e = ed.el; e.contentEditable = 'false'; e.classList.remove('editing');
  const s = +e.dataset.s, x = sessionEls.find(q => q.s.n === s);
  if (e.dataset.scrap) { const list = state.pockets[e.dataset.owner] || [], it = list.find(q => q.id === e.dataset.scrap); const t2 = e.innerText.replace(/\u00a0/g, ' ').trim(); if (it) { if (t2) it.text = t2; else list.splice(list.indexOf(it), 1); } adoptMentions(t2); persistPockets(); refreshPocket(e.dataset.owner); return; }
  if (!save) { e.innerHTML = ed.before; return; }
  const text = e.innerText.replace(/ /g, ' ').trim();
  if (e.dataset.pedit) { const id = e.dataset.pid, o = npcIndex[id] || C.threads.find(t => t.id === id); if (o) { o[e.dataset.pedit] = text || o[e.dataset.pedit]; const x2 = state.npcx.find(q => q.id === id) || state.threadx.find(q => q.id === id); if (x2) x2[e.dataset.pedit] = o[e.dataset.pedit]; }
    persistExtra(); layoutPeople(); sessionEls.forEach(q => renderSessionCard(q)); return; }
  if (e.dataset.sedit) { state.smeta[s] = { ...(state.smeta[s] || {}), [e.dataset.sedit]: text }; }
  else { const list = state.snotes[s], n = list.find(q => q.id === e.dataset.note); if (n) { if (text) n.text = text; else list.splice(list.indexOf(n), 1); } }
  const made = adoptMentions(text);
  persistExtra(); renderSessionCard(x); if (made) layoutPeople(); }
document.addEventListener('click', ev => {
  if (ev.target.closest('[data-newsession]')) { const n = state.prepN, meta = state.smeta[n] || {};
    state.sessx.push({ n, title: meta.title || (n === C.prep.n ? C.prep.title : `Session ${n}`), date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }), recap: meta.recap || '' });
    state.prepN = n + 1; state.snotes[n + 1] = state.snotes[n + 1] || []; persistExtra(); layoutSessions(); layoutPeople(); flyTo('s' + (n + 1)); return; }
  const un = ev.target.closest('[data-unscrap]'); if (un) { const [o, id] = un.dataset.unscrap.split('|'); state.pockets[o] = (state.pockets[o] || []).filter(q => q.id !== id); persistPockets(); refreshPocket(o); return; }
  const gp = ev.target.closest('[data-newperson], [data-newthread]');
  if (gp) { const isP = !!gp.dataset.newperson, o = { id: (isP ? 'npc-x' : 'th-x') + Date.now().toString(36), name: isP ? 'New person' : 'New thread', text: isP ? 'Click to say who they are.' : 'What does the table keep asking?', icon: null };
    if (isP) { C.npcs.push(o); npcIndex[o.id] = o; state.npcx.push(o); } else { C.threads.push(o); state.threadx.push(o); }
    persistExtra(); layoutPeople(); const h = pEls[o.id]?.querySelector('h2.ed'); if (h) { flyTo(o.id); setTimeout(() => startEdit(h), 700); } return; }
  const pk = ev.target.closest('.pocket'); if (pk && !ev.target.closest('.scrap, .chip, button')) { const o = pk.dataset.pocket; addScrap(o, { kind: 'text', text: '' }); const e = [...document.querySelectorAll(`[data-pocket="${o}"] .scrap.txt`)].pop(); if (e) startEdit(e); return; }
  const add = ev.target.closest('[data-addnote]');
  if (add) { const s = +add.dataset.addnote, n = { id: `c-x${Date.now().toString(36)}`, who: add.dataset.who || '', text: '' }; state.snotes[s].push(n);
    const x = sessionEls.find(q => q.s.n === s); renderSessionCard(x); const e = x.card.querySelector(`[data-note="${n.id}"]`); if (e) startEdit(e); return; }
  const ed = ev.target.closest('.ed'); if (ed && !ev.target.closest('.chip') && !ed.isContentEditable) { startEdit(ed); return; }
  if (editing && !ev.target.closest('.editing')) endEdit(true);
});
document.addEventListener('keydown', ev => { if (!editing || ev.target !== editing.el) return;
  if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); endEdit(true); } else if (ev.key === 'Escape') { ev.preventDefault(); endEdit(false); }
  ev.stopPropagation(); }, true);

// people, threads and the inbox: a column of their own beside the sessions, so neither pushes the other
const SBW = SCOLS * SCW + (SCOLS - 1) * SGAP;
const PCX = SX + SBW + 140, PCW = 1100;
const IBX = PCX;
const ib = add(world, 'inbox', PCX, SY, PCW, 700, `<div class="ih"><h2>Inbox</h2>Loose notes land here. Drag them where they belong, or leave them. Paste text anywhere (⌘V) to make one.</div>`);
reg('inbox', { el: ib, title: 'Inbox · loose notes', kind: 'inbox', box: { x: PCX, y: SY, w: PCW, h: 700 } });
label(world, 'People and threads', PCX, SY + 760, 160);
const pEls = {}; let ghostP = null, ghostT = null, py = SY + 990;
function personCard(p) {
  return `<div class="pch">${p.kind === 'npc' ? `<div class="pport" data-portrait="${p.o.id}">${(state.portraits[p.o.id] || p.o.icon) ? `<img src="${state.portraits[p.o.id] || p.o.icon}" alt="" draggable="false">` : '<span class="pdrop">Drop a picture</span>'}</div>` : '<span class="tdot big">?</span>'}<div><div class="num">${p.kind === 'npc' ? 'Person' : 'Thread'}</div><h2 class="ed" data-pedit="name" data-pid="${p.o.id}" tabindex="0">${esc(p.o.name)}</h2><div class="t ed" data-pedit="text" data-pid="${p.o.id}" tabindex="0">${esc(p.o.text || '')}</div></div></div><div class="backs"></div>${pocketHtml(p.o.id)}`;
}
function layoutPeople() {
  const pts = [...C.npcs.map(n => ({ o: n, kind: 'npc' })), ...C.threads.map(t => ({ o: t, kind: 'thread' }))];
  let y = SY + 990;
  pts.forEach(p => { let e = pEls[p.o.id];
    if (!e) { e = add(world, 'card pcard', PCX, 0, PCW, null, ''); reg(p.o.id, { el: e, title: p.o.name, kind: p.kind === 'npc' ? 'person' : 'thread', icon: p.o.icon, box: null }); pEls[p.o.id] = e; }
    e.style.height = ''; e.innerHTML = personCard(p); nodes[p.o.id].title = p.o.name;
    const h = e.offsetHeight; place(e, PCX, y, PCW, h); nodes[p.o.id].box = { x: PCX, y, w: PCW, h }; y += h + SGAP; });
  ghostP?.remove(); ghostT?.remove();
  ghostP = add(world, 'ghost', PCX, y, (PCW - SGAP) / 2, 300, `<button class="ghostbtn" data-newperson="1"><span class="plus">+</span><span>Person</span></button>`);
  ghostT = add(world, 'ghost', PCX + (PCW + SGAP) / 2, y, (PCW - SGAP) / 2, 300, `<button class="ghostbtn" data-newthread="1"><span class="plus">+</span><span>Thread</span></button>`);
  py = y + 360; refreshBacks(); updateBounds();
}
function updateBounds() { const top = Math.min(BY - 700, -3700), left = -HISTW - 360; Object.assign(BOUNDS, { x: left, y: top, w: PCX + PCW + 200 - left, h: Math.max(MH, MAPH, py, sy, ADV_BOTTOM) - top + 120 }); }
const BOUNDS = {};
// editing a person's or thread's name and words
document.addEventListener('focusout', () => {}, true);
const colX = i => SX + (i % SCOLS) * (SCW + SGAP), colW = SCW, colGap = SGAP, nS = C.sessions.length;
layoutSessions(); layoutPeople();

PCS.forEach(pc => { nodes[pc.id].title = choicesOf(pc).name || `New ${WORDS.char}`; });
function refreshBacks() {
  Object.entries(mentionsBy).forEach(([id, set]) => { const ss = [...new Set([...set].map(nid => { for (const s of allSessions()) if ((state.snotes[s.n] || []).some(n => n.id === nid)) return s.n; return null; }).filter(Boolean))].sort((a, b) => a - b);
    [nodes['idx-' + id], nodes[id]].forEach(t => { if (t?.el && typeof lsHydrate === 'function' && LS.length) lsHydrate(t.el); const b = t?.el?.querySelector('.backs'); if (b) b.innerHTML = ss.length ? 'In sessions ' + ss.map(n => `<span class="chip" data-go="s${n}">S${n}</span>`).join(' ') : ''; }); });
}
refreshBacks();
// loose notes
let dragNote = null;
function makeNote(nt) {
  const e = add(world, 'loose', nt.x, nt.y, null, null, `<div class="grip"><button class="nmenu" aria-label="Note menu: picture, who can see it" title="Picture · who can see it">⋯</button><span class="dots"></span><span class="nvis"></span><button class="ndel" aria-label="Delete note">✕</button></div><div class="nimg" hidden><img alt=""></div><div class="body" contenteditable="true" spellcheck="false"></div><div class="rsz" title="Drag to resize"></div>`);
  e.querySelector('.body').textContent = nt.text || '';
  e.querySelector('.body').addEventListener('input', ev => { nt.text = ev.target.textContent; nodes[nt.id].title = nt.text.slice(0, 60) || 'Note'; persist(); });
  e.querySelector('.grip .ndel').addEventListener('click', () => { e.remove(); state.notes = state.notes.filter(n => n !== nt); delete nodes[nt.id]; historyNote('Deleted a note'); persist(); });
  e.querySelector('.grip .nmenu').addEventListener('click', ev => { ev.stopPropagation(); openNoteMenu(nt, e); });
  // drop a picture on a note to put it in the note
  e.addEventListener('dragover', ev => { if ([...(ev.dataTransfer?.items || [])].some(i => i.type.startsWith('image/'))) { ev.preventDefault(); ev.stopPropagation(); } });
  e.addEventListener('drop', ev => { const f = [...(ev.dataTransfer?.files || [])].find(f => f.type.startsWith('image/')); if (!f) return; ev.preventDefault(); ev.stopPropagation(); noteImage(nt, e, f); });
  showNoteExtras(nt, e);
  e.querySelector('.grip').addEventListener('pointerdown', ev => { if (ev.target.closest('button')) return; ev.stopPropagation(); dragNote = { nt, e, sx: ev.clientX, sy: ev.clientY, ox: nt.x, oy: nt.y }; });
  if (!nt.w) { const k = nt.k || 1; nt.w = 330 * k; nt.h = 180 * k; }   // a free rectangle: made at the zoom you were at, then any size and shape
  reg(nt.id, { el: e, title: (nt.text || 'Note').slice(0, 60), kind: 'loose note', box: { x: nt.x, y: nt.y, w: nt.w, h: nt.h } });
  requestAnimationFrame(() => sizeNote(nt, e));
  return e;
}
// a note's menu (H, 14 Nov): a picture, and who can see it. Visibility is recorded with the note now; it is enforced once
// the table has more than one seat (see docs/VISIBILITY.md for the open design: owner / group / table, groups from play).
function showNoteExtras(nt, e) {
  const img = e.querySelector('.nimg img'); if (nt.img) img.src = nt.img;
  const v = nt.vis?.mode || 'all', who = (nt.vis?.who || []).map(id => choicesOf(pcById[id] || {}).name).filter(Boolean);
  e.querySelector('.nvis').textContent = v === 'gm' ? 'GM only' : v === 'me' ? 'Only me' : v === 'some' ? (who.join(', ') || 'Nobody yet') : '';
  e.classList.toggle('private', v !== 'all');
}
async function noteImage(nt, e, file) {
  try { const r = await shrinkImage(file); nt.img = r.src; if (!nt.w || nt.h < nt.w * 0.6) nt.h = Math.max(nt.h, nt.w * r.h / r.w + nt.w * 0.25); showNoteExtras(nt, e); sizeNote(nt, e); historyNote('Put a picture in a note'); persist(); }
  catch { toast({ msg: 'That file is not a picture' }); }
}
let noteMenu = null;
function openNoteMenu(nt, e) {
  noteMenu?.remove(); const m = noteMenu = document.createElement('div'); m.className = 'notemenu'; m.setAttribute('role', 'menu');
  const v = nt.vis?.mode || 'all', who = new Set(nt.vis?.who || []);
  m.innerHTML = `<label class="nmrow keyb">${nt.img ? 'Change the picture' : 'Add a picture'}<input type="file" accept="image/*" hidden></label>${nt.img ? '<button class="nmrow keyb" data-nm="rmimg">Take the picture out</button>' : ''}
    <div class="nmh">Who can see it</div>
    <div class="nmseg">${[['all', 'Everyone'], ['gm', 'GM only'], ['me', 'Only me'], ['some', 'Some players']].map(([k, n]) => `<button data-nm="vis" data-v="${k}" class="${v === k ? 'sel' : ''}" aria-pressed="${v === k}">${n}</button>`).join('')}</div>
    ${v === 'some' ? `<div class="nmseg">${PCS.map(pc => `<button data-nm="who" data-v="${pc.id}" class="${who.has(pc.id) ? 'sel' : ''}">${esc(choicesOf(pc).name || WORDS.Char)}${pc.player ? ` <small>${esc(pc.player)}</small>` : ''}</button>`).join('')}</div>` : ''}
    <div class="nmfoot">Kept with the note now; enforced once more than one seat joins the table.</div>`;
  document.body.appendChild(m);
  const r = e.querySelector('.grip').getBoundingClientRect();
  m.style.left = Math.max(12, Math.min(innerWidth - m.offsetWidth - 12, r.left)) + 'px'; m.style.top = Math.min(innerHeight - m.offsetHeight - 12, r.bottom + 6) + 'px';
  m.querySelector('input[type=file]').addEventListener('change', ev => { const f = ev.target.files?.[0]; if (f) noteImage(nt, e, f); m.remove(); });
  m.addEventListener('click', ev => { const b = ev.target.closest('[data-nm]'); if (!b) return; ev.stopPropagation();
    if (b.dataset.nm === 'rmimg') { delete nt.img; historyNote('Took a picture out of a note'); m.remove(); }
    if (b.dataset.nm === 'vis') { nt.vis = { mode: b.dataset.v, who: nt.vis?.who || [] }; historyNote(`Note visible to: ${b.textContent}`); }
    if (b.dataset.nm === 'who') { const w = new Set(nt.vis?.who || []); w.has(b.dataset.v) ? w.delete(b.dataset.v) : w.add(b.dataset.v); nt.vis = { mode: 'some', who: [...w] }; historyNote('Changed who can see a note'); }
    showNoteExtras(nt, e); sizeNote(nt, e); persist(); if (m.isConnected) openNoteMenu(nt, e); });
}
document.addEventListener('pointerdown', ev => { if (noteMenu && !ev.target.closest('.notemenu, .nmenu')) { noteMenu.remove(); noteMenu = null; } }, true);
if (!state.notes) state.notes = [
  { id: 'n-1', x: IBX + 60, y: SY + 300, text: 'Ask Clutch’s player whether Clutch keeps the BigBeatle or trades up to a GunBug.' },
  { id: 'n-2', x: IBX + 440, y: SY + 420, text: 'Grey paid ¥4,000 each. Where did that money come from?' },
];
state.notes.forEach(makeNote);
// ------------------------------------------------------------------ at the table: round order and a dice tray, ON the canvas
const TBX = SX, TBY = -1340, TBW = (SBW - 2 * SGAP) / 3, TBH = 900;
label(world, 'At the table', TBX, TBY - 760, 640);
const roundCard = add(world, 'card tablecard', TBX, TBY, TBW, TBH, '');
reg('round', { el: roundCard, title: 'Round order', kind: 'table', icon: 'assets/tool-build.png', box: { x: TBX, y: TBY, w: TBW, h: TBH } });
const diceCard = add(world, 'card tablecard', SX + TBW + SGAP, TBY, TBW, TBH, '');
const logCard = add(world, 'card tablecard logcard', SX + 2 * (TBW + SGAP), TBY, TBW, TBH, '');
reg('dice', { el: diceCard, title: 'Dice tray', kind: 'table', box: { x: SX + TBW + SGAP, y: TBY, w: TBW, h: TBH } });
reg('log', { el: logCard, title: 'Log · rolls and chat', kind: 'table', box: { x: SX + 2 * (TBW + SGAP), y: TBY, w: TBW, h: TBH } });
// START HERE (H, 21 Nov): the orientation every desk starts with (src/orient.js), on this table as one paper where the
// old "Getting around" card stood: this table's game (and the others, to change to), the rulebook, your seat, the
// Turnip Works link, how the desk works. Its foot stays where the old card's was; it grows upward.
const GAME_ID = C.book.id.replace(/^book-/, ''), START_X = PX - 2500, START_W = 2400, START_FOOT = -1060;
const helpCard = add(world, 'card helpcard startcard', START_X, START_FOOT - 1600, START_W, null, '');
const startLabel = label(world, 'START HERE', START_X, START_FOOT - 1600 - 1260, 1150);
reg('help', { el: helpCard, title: 'Start here · how the desk works', kind: 'help', box: { x: START_X, y: START_FOOT - 1600, w: START_W, h: 1600 } });
function renderStart() {
  const O = window.ORIENT; if (!O) return; let T = null; try { T = tw; } catch {}
  const role = (() => { try { return localStorage.getItem('turnip-almanac-role') || 'gm'; } catch { return 'gm'; } })();
  let cs = 'local'; try { cs = copyState; } catch {}   // (declared further down: the first draw comes before it)
  const copy = cs === 'open' ? 'Your copy of this table’s book is open in this browser.' : cs === 'local' ? '' : 'This table’s book is not open in this browser yet: see the rulebook, above the map.';
  const c = { where: 'table', game: GAME_ID, role, copy, cmds: WORDS.helpCommands, linked: T?.on ? { tableName: T.tableName, seatName: T.seatName, role: T.role } : null };
  helpCard.innerHTML = `<div class="ostart"><section>${O.S.pick(c)}</section><section>${O.S.book(c)}</section><section>${O.S.seat(c)}</section><section>${O.S.tw(c)}</section><section><h2>How the desk works</h2>${O.S.how(c)}</section></div>`;
  requestAnimationFrame(() => { const h = helpCard.offsetHeight, y = START_FOOT - h; place(helpCard, START_X, y, START_W, null); startLabel.style.top = (y - 1260) + 'px'; nodes.help.box = { x: START_X, y, w: START_W, h }; });
}
renderStart();
// a game picked on Start here: that game's table, with the Turnip Works link carried along (and the table told)
document.addEventListener('click', async ev => { const b = ev.target.closest('.startcard [data-pick]'); if (!b) return;
  const e = window.ORIENT.GAMES.flatMap(g => g.editions).find(x => x.slug === b.dataset.pick); if (!e || e.slug === window.ORIENT.GAMES.find(g => g.id === GAME_ID)?.editions[0].slug) return;
  let url = window.ORIENT.tablePage(e), T = null; try { T = tw; } catch {}
  if (T?.on) { try { await twDo('desk.page', { page: e.slug }); } catch {} url += '#tw=' + btoa(unescape(encodeURIComponent(JSON.stringify({ r: T.relay, c: T.cid, a: T.area, s: T.token, p: T.page })))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  location.assign(url); });
document.addEventListener('click', ev => { const r = ev.target.closest('.startcard [data-role]'); if (!r) return; try { localStorage.setItem('turnip-almanac-role', r.dataset.role); } catch {} renderStart(); });
document.addEventListener('click', ev => { if (ev.target.closest('.startcard [data-twnew]')) twOpen(); });
let turn = { round: 1, at: 0 };
function toast(rec, at) {
  const t = $('#toast'); t.innerHTML = rec.msg ? `<div class="roll"><b>${esc(rec.msg)}</b>${rec.note ? `<span class="tn">${esc(rec.note)}</span>` : ''}</div>` : rollHtml(rec);
  const r = at?.getBoundingClientRect?.(); t.style.left = (r ? Math.max(180, Math.min(W() - 180, r.left + r.width / 2)) : W() / 2) + 'px'; t.style.top = (r ? Math.max(130, r.top) : 150) + 'px';
  t.hidden = false; t.style.opacity = 1; clearTimeout(t._h); t._h = setTimeout(() => { t.style.opacity = 0; setTimeout(() => t.hidden = true, 300); }, 2800);
}
var tableReady = false;
// the log: every roll and every line of chat, in order (Harry, 13 Nov)
state.log = saved.log || [];
function logPush(e) { state.log.push({ t: Date.now(), ...e }); if (state.log.length > 400) state.log.splice(0, state.log.length - 400); try { const o = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); o.log = state.log; lsSet(STORE_KEY, JSON.stringify(o)); } catch {} renderLog(true); }
let logSpeaker = 'gm';
function speakerOf(id) { if (id === 'gm' || !id) return { name: 'GM', icon: null }; const pc = pcById[id]; return pc ? { name: choicesOf(pc).name || WORDS.Char, icon: portraitOf(pc, sheetOf(pc)).src } : { name: id, icon: null }; }
function renderLog(stick) {
  const list = logCard.querySelector('.loglist'), atEnd = !list || list.scrollTop + list.clientHeight >= list.scrollHeight - 8;
  const fmt = t => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const rows = state.log.map(e => { const sp = speakerOf(e.who);
    const face = sp.icon ? `<span class="lface"><img src="${sp.icon}" alt="" draggable="false"></span>` : `<span class="lface gm">${esc(sp.name.slice(0, 2))}</span>`;
    return e.kind === 'roll' ? `<div class="lrow roll-e${e.ext ? ' ext' : ''}">${face}<div class="lbody"><span class="lt">${fmt(e.t)}</span>${e.rec?.ext ? `<div class="roll"><b>${esc(e.rec.label)}</b><span class="tn">${esc(e.rec.expr || '')}</span><span class="dd">${(e.rec.rolls || []).map(v => `<i>${esc(String(v))}</i>`).join('')}</span><span class="verdict">${esc(String(e.rec.total))}${e.rec.verdict ? ' · ' + esc(e.rec.verdict) : ''}</span></div>` : rollHtml(e.rec)}</div></div>`
      : `<div class="lrow chat-e">${face}<div class="lbody"><span class="lt">${fmt(e.t)}</span><b>${esc(sp.name)}</b> ${renderNote(e.text, '', new Set())}</div></div>`; }).join('');
  // who is speaking: a row of keys, not a <select>. A visible <select> anywhere on the canvas made Chromium lay out and
  // repaint the whole table at every frame of a pan (measured 2026-11-30: ~3 ms layout + ~17 ms paint a frame on hearth)
  if (!PCS.some(pc => pc.id === logSpeaker)) logSpeaker = 'gm';
  const opts = [['gm', 'GM'], ...PCS.map(pc => [pc.id, choicesOf(pc).name || WORDS.Char])].map(([v, n]) => `<button class="${v === logSpeaker ? 'sel' : ''}" data-logwho="${v}" aria-pressed="${v === logSpeaker}">${esc(n)}</button>`).join('');
  const had = logCard.querySelector('.loginput'), draft = had ? had.value : '';
  logCard.innerHTML = `<h3>Log <span class="sub3">rolls and chat</span></h3><div class="loglist scrolly">${rows || '<div class="none">Nothing yet. Rolls land here; so does anything said below or with <i>say</i> in the quickbar.</div>'}</div>
    <div class="seg logwho" role="group" aria-label="Who is speaking">${opts}</div><div class="logsay"><input class="loginput" placeholder="Say something… (@names link)" aria-label="Say something" value="${esc(draft)}"><button class="btn" data-logsend="1">Say</button></div>`;
  const l2 = logCard.querySelector('.loglist'); if (stick || atEnd) l2.scrollTop = l2.scrollHeight;
}
function say(text, who) { text = (text || '').trim(); if (!text) return; adoptMentions(text); logPush({ kind: 'chat', who: who || logSpeaker, text }); }
document.addEventListener('click', ev => { if (ev.target.closest('[data-logsend]')) { const i = logCard.querySelector('.loginput'); say(i.value); logCard.querySelector('.loginput').focus({ preventScroll: true }); } });
document.addEventListener('click', ev => { const k = ev.target.closest?.('[data-logwho]'); if (!k) return; logSpeaker = k.dataset.logwho;
  logCard.querySelectorAll('[data-logwho]').forEach(b => { const on = b.dataset.logwho === logSpeaker; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); }); });
document.addEventListener('keydown', ev => { if (ev.target.closest?.('.loginput') && ev.key === 'Enter') { ev.preventDefault(); say(ev.target.value); logCard.querySelector('.loginput')?.focus({ preventScroll: true }); } });
function renderQuick() { if (tableReady) renderTable(); }
document.addEventListener('click', ev => {
  const ts = ev.target.closest('[data-ts]'); if (ts) { trayStep(ts.dataset.ts, +ts.dataset.d); renderTable(); return; }
  const tr = ev.target.closest('[data-troll]'); if (tr) { trayRoll(tr); return; }
  const tn = ev.target.closest('[data-turn]'); if (tn) { const n = initiative().length; if (tn.dataset.turn === 'next') { turn.at++; if (turn.at >= n) { turn.at = 0; turn.round++; } } else turn = { round: turn.round + 1, at: 0 }; renderTable(); }
});
tableReady = true; renderTable(); renderLog(true);

// ------------------------------------------------------------------ the quickbar: one line of text at the top, like Turnip Works
const qb = $('#qbar'), qin = $('#qbar textarea'), qres = $('#qres');
let qrows = [], qhi = 0; const qhist = [];
function runnerWord(w) { w = w.toLowerCase(); return PCS.find(pc => (choicesOf(pc).name || '').toLowerCase().startsWith(w) && w.length >= 2); }
function commandsFor(q) {
  const out = [], ws = q.trim().toLowerCase().split(/\s+/).filter(Boolean); if (!ws.length) return out;
  const nums = ws.map(Number).filter(n => !isNaN(n));
  const pcw = ws.map(runnerWord).find(Boolean);
  out.push(...rigCommands(q, ws, nums, pcw));
  if (('new ' + WORDS.char).startsWith(q.trim().toLowerCase()) && q.trim().length >= 3) out.push({ k: 'cmd', t: `Build a new ${WORDS.char}`, run: () => { const id = newRunner(); if (id) setTimeout(() => flyTo(`b-${id}-name`), 60); } });
  if (ws[0] === 'build' && pcw) out.push({ k: 'cmd', t: `Open ${choicesOf(pcw).name}’s builder`, run: () => flyTo(`b-${pcw.id}-name`) });
  if (['round', 'initiative', 'order', 'init'].some(w => w.startsWith(ws[0]) && ws[0].length >= 3)) out.push({ k: 'cmd', t: 'Round order', run: () => flyTo('round') });
  if (ws[0] === 'say' && ws.length > 1) { const rest = q.trim().slice(3).trim(), first = rest.split(/\s+/)[0], who = first.endsWith(':') ? runnerWord(first.slice(0, -1)) : null, txt = who ? rest.slice(first.length).trim() : rest;
    out.push({ k: 'cmd', t: `Say “${txt.slice(0, 60)}”${who ? ' as ' + choicesOf(who).name : ''}`, run: () => say(txt, who ? who.id : 'gm') }); }
  if (['log', 'chat', 'history'].some(w => w.startsWith(ws[0]) && ws[0].length >= 3)) out.push({ k: 'cmd', t: 'Log · rolls and chat', run: () => flyTo('log') });
  if (['dice', 'tray'].some(w => w.startsWith(ws[0]) && ws[0].length >= 3)) out.push({ k: 'cmd', t: 'Dice tray', run: () => flyTo('dice') });
  if (['everything', 'overview', 'all'].some(w => w.startsWith(ws[0]) && ws[0].length >= 3)) out.push({ k: 'cmd', t: 'Show everything', run: overview });
  if (ws[0] === 'back') out.push({ k: 'cmd', t: 'Back', run: goBack });
  if ('speed'.startsWith(ws[0]) && ws[0].length >= 3) out.push({ k: 'cmd', t: 'Speed tuner (dev): dials for how much the table draws far away', run: () => openSpeed() });
  return out;
}
const KIND_SEC = { chapter: 'Rules', group: 'Rules', character: 'People', person: 'People', thread: 'Threads', place: 'Places', rule: 'Rules', session: 'Sessions', step: 'Builder', note: 'Notes', idea: 'Notes', karma: 'Notes', 'loose note': 'Notes', map: 'Places', book: 'Rules', table: 'At the table', action: 'At the table', help: 'At the table' };
function searchFor(q) {
  q = q.trim().toLowerCase(); const out = [];
  const all = Object.values(nodes).filter(n => n.title && KIND_SEC[n.kind] && (n.lazy || n.el));
  const score = n => { const t = (n.title + ' ' + (n.sub || '') + ' ' + (n.text || '')).toLowerCase(); if (!q) return ['character', 'map', 'book', 'session', 'thread', 'person', 'table'].includes(n.kind) ? 1 : 0;
    const i = n.title.toLowerCase().indexOf(q); if (i === 0) return 3; if (i > 0) return 2; return q.split(/\s+/).every(w => t.includes(w)) ? 1 : 0; };
  all.map(n => [score(n), n]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 10).forEach(([, n]) => out.push({ k: KIND_SEC[n.kind], t: n.title, sub: n.sub, icon: n.icon, run: () => flyTo(n.id) }));
  return out;
}
function qrender() {
  const tt = $('#toast'); tt.hidden = true;
  const q = qin.value; qrows = [...commandsFor(q), ...searchFor(q)]; qhi = Math.min(qhi, Math.max(0, qrows.length - 1));
  let last = null;
  qres.innerHTML = qrows.map((r, i) => { const sec = r.k === 'cmd' ? 'Commands' : r.k; const h = sec !== last ? `<div class="qsec">${esc(sec)}</div>` : ''; last = sec;
    return `${h}<div class="qrow${i === qhi ? ' on' : ''}" data-qi="${i}">${r.icon ? `<img src="${r.icon}" alt="">` : `<span class="qdot"></span>`}<span>${esc(r.t)}${r.sub ? ` <small>${esc(r.sub)}</small>` : ''}</span></div>`; }).join('') || '<div class="qsec">Nothing by that name</div>';
  qres.hidden = false; qb.classList.add('open');
}
function qclose() { qres.hidden = true; qb.classList.remove('open'); qin.value = ''; qin.blur(); fitBar(); }
function qrun(i) { const r = qrows[i]; if (!r) return; if (qin.value.trim()) qhist.unshift(qin.value.trim()); qclose(); r.run(); }
function fitBar() { qin.style.height = '20px'; qin.style.height = Math.min(120, qin.scrollHeight) + 'px'; }
function openPal() { qin.focus(); qrender(); }
qin.addEventListener('focus', qrender);
qin.addEventListener('input', () => { qin.value = qin.value.replace(/\n/g, ' '); qhi = 0; fitBar(); qrender(); });
qin.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { ev.preventDefault(); qclose(); }
  else if (ev.key === 'Enter') { ev.preventDefault(); qrun(qhi); }
  else if (ev.key === 'ArrowDown') { ev.preventDefault(); qhi = Math.min(qrows.length - 1, qhi + 1); qrender(); }
  else if (ev.key === 'ArrowUp') { ev.preventDefault(); if (!qin.value && qhist.length) { qin.value = qhist[0]; qrender(); } else { qhi = Math.max(0, qhi - 1); qrender(); } }
  ev.stopPropagation();
});
// voice: the browser's own speech recognition (Web Speech API), shown only where the browser has it, as in Turnip Works.
// What is heard is the query, as if typed, updating as it is heard. The browser asks for the microphone itself, once;
// its speech service may send the audio to its maker.
(() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (typeof SR !== 'function') return;
  const mic = document.createElement('button'); mic.type = 'button'; mic.id = 'qmic'; mic.setAttribute('aria-label', 'Speak'); mic.setAttribute('aria-pressed', 'false'); mic.title = 'Speak';
  mic.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v4"/></svg>';
  let rec = null; const done = () => { rec = null; mic.classList.remove('on'); mic.setAttribute('aria-pressed', 'false'); };
  mic.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); });
  mic.addEventListener('click', ev => {
    ev.stopPropagation(); if (rec) { try { rec.stop(); } catch {} return; }
    qin.blur(); qrender();
    const r = rec = new SR(); r.lang = navigator.language || 'en-US'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
    r.onresult = e => { if (rec !== r) return; qin.value = [...e.results].map(x => x[0]?.transcript || '').join(' ').replace(/[.?!,]+$/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); qhi = 0; fitBar(); qrender(); };
    r.onerror = e => { if (rec !== r) return; if (e?.error === 'not-allowed' || e?.error === 'service-not-allowed') toast({ msg: 'The microphone is off for this site', note: "Turn it on in the browser's site settings." }); done(); };
    r.onend = () => { if (rec === r) done(); };
    mic.classList.add('on'); mic.setAttribute('aria-pressed', 'true'); try { r.start(); } catch { done(); }
  });
  qb.insertBefore(mic, qb.querySelector('kbd'));
})();
qres.addEventListener('click', ev => { const r = ev.target.closest('[data-qi]'); if (r) qrun(+r.dataset.qi); });
document.addEventListener('pointerdown', ev => { if (!ev.target.closest('#qbar, #qres') && !qres.hidden) qclose(); });

const lanes = [];
// ---- build mode: Tab / Shift+Tab fly step to step; a live thread joins the step to its rule and to the sheet
function setBuild(pcId, key) {
  if (!pcById[pcId] || !ORDER.includes(key)) return;
  const was = state.build?.pc;
  state.build = { pc: pcId, key };
  if (!bMounted.has(pcId)) builderMount(pcById[pcId]);
  if (was && was !== pcId && sheetEls[was]) sheetEls[was].querySelector('.builder')?.classList.remove('active');
  sheetEls[pcId].querySelector('.builder')?.classList.add('active');
  dirty = true;
}
function endBuild(finish) {
  const b = state.build; if (!b) return;
  if (finish) { state.done[b.pc] = true; persist(); }
  state.build = null; const pc = pcById[b.pc];
  renderSheet(pc); dirty = true;
  if (finish) flyTo(pc.id);
}
function stepOfEl(e) { const st = e?.closest?.('.bstep[data-id]'); if (!st) return null; const id = st.dataset.id; const key = id.split('-').pop(); return { pc: id.slice(2, id.length - key.length - 1), key }; }
document.addEventListener('keydown', ev => {
  if (!state.build || ev.target.closest?.('#qbar')) return;
  if (ev.target.closest?.('.loose')) return;
  if (ev.key === 'Tab') {
    ev.preventDefault(); ev.stopPropagation();
    const i = ORDER.indexOf(state.build.key), j = Math.max(0, Math.min(ORDER.length - 1, i + (ev.shiftKey ? -1 : 1)));
    if (j !== i) { document.activeElement?.blur?.(); flyTo(`b-${state.build.pc}-${ORDER[j]}`); }
  } else if (ev.key === 'Escape') { ev.preventDefault(); endBuild(false); }
}, true);
document.addEventListener('focusin', ev => { const st = stepOfEl(ev.target); if (st) setBuild(st.pc, st.key); });

// ---- threads: drawn on the canvas in world units, so they scale with everything else
const wsvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); wsvg.setAttribute('class', 'wthreads'); world.appendChild(wsvg);
function worldRect(e) {
  let x = e; while (x && !x.getClientRects().length) x = x.parentElement; if (!x) return null;
  const r = x.getBoundingClientRect(); return { x: cam.x + r.left / cam.s, y: cam.y + r.top / cam.s, w: r.width / cam.s, h: r.height / cam.s };
}
function nearPt(r, to) { return [Math.max(r.x, Math.min(r.x + r.w, to[0])), Math.max(r.y, Math.min(r.y + r.h, to[1]))]; }
function drawThreads() {
  let d = '';
  const link = (eA, eB, goB, cls = '') => {
    const A = eA && worldRect(eA), B = eB && worldRect(eB); if (!A || !B) return;
    const ca = [A.x + A.w / 2, A.y + A.h / 2], cb = [B.x + B.w / 2, B.y + B.h / 2];
    const [x0, y0] = nearPt(A, cb), [x1, y1] = nearPt(B, ca);
    const len = Math.hypot(x1 - x0, y1 - y0), lift = Math.min(900, 60 + len * 0.12), mx = (x0 + x1) / 2, my = Math.min(y0, y1) - lift;
    const w = Math.max(2, Math.min(6, len * cam.s / 300)) / cam.s;   // stroke and dots sized on screen, so a close view is not covered by them
    d += `<path class="${cls}" style="stroke-width:${w}px" d="M${x0},${y0} Q${mx},${my} ${x1},${y1}"/><circle class="${cls}" cx="${x0}" cy="${y0}" r="${w * 2.2}"/><circle class="${cls} far" ${goB ? `data-go="${goB}"` : ''} cx="${x1}" cy="${y1}" r="${w * 2.6}"><title>Fly there</title></circle>`;
    if (goB) ends.push({ id: goB, x0, y0, x1, y1, B, cls });
  };
  const ends = [];
  if (threadSrc) {
    const box = sheetEls[threadSrc.pcId], vEl = box?.querySelector(`.main [data-prov="${threadSrc.key}"]`);
    if (vEl) (box._prov[threadSrc.key] || []).forEach(id => { const n = nodes[id]; if (n?.el) link(vEl, n.el, id); });
  }
  if (state.build) {
    const { pc, key } = state.build, box = sheetEls[pc];
    const stepEl = box?.querySelector(`[data-id="b-${pc}-${key}"]`), rule = STEP_RULE[key];
    link(stepEl, nodes[rule]?.el, rule, 'build');
    link(stepEl, box?.querySelector('.main ' + STEP_SHEET[key]), pc, 'build');
  }
  if (d !== wsvg._d) { wsvg.innerHTML = d; wsvg._d = d; }
  threadsSvg.innerHTML = '';
  // quick-follow: one small button per thread end, never on top of what the thread starts from (H, 14 Nov). An end on
  // screen gets its button just outside the far thing, on the side the thread arrives from; an end off screen gets it
  // on the screen's edge, where the straight line towards it leaves the screen.
  const vw = W(), vh = H(), top = 64, m = 14, used = [], tag = e => { const n = nodes[e.id]; if (!n) return '';
    if (n.kind === 'rule') return `p.${printIndex[e.id]?.page ?? ''} · ${n.title}`; if (n.kind === 'step') return n.title.replace(/^.*· builder: /, 'Builder · ');
    if (n.kind === 'character') return 'The sheet'; return n.title || ''; };
  let html = '';
  ends.forEach(e => {
    const sx0 = (e.x0 - cam.x) * cam.s, sy0 = (e.y0 - cam.y) * cam.s, sx1 = (e.x1 - cam.x) * cam.s, sy1 = (e.y1 - cam.y) * cam.s;
    let x, y, cls = '';
    if (sx1 > m && sx1 < vw - m && sy1 > top && sy1 < vh - m) {
      const bx0 = (e.B.x - cam.x) * cam.s, by0 = (e.B.y - cam.y) * cam.s, bx1 = bx0 + e.B.w * cam.s, by1 = by0 + e.B.h * cam.s;
      // above the far thing when there is room, else below it; centred on the thread's end
      x = sx1; y = by0 - 18 > top ? by0 - 18 : by1 + 18; if (by1 - by0 > vh * 0.7) { y = sy1; x = sx1 < (bx0 + bx1) / 2 ? bx0 - 12 : bx1 + 12; cls = sx1 < (bx0 + bx1) / 2 ? ' left' : ' right'; }
    } else {
      const dx = sx1 - sx0, dy = sy1 - sy0; let t = 1;
      if (dx) t = Math.min(t, dx > 0 ? (vw - m - sx0) / dx : (m - sx0) / dx); if (dy) t = Math.min(t, dy > 0 ? (vh - m - sy0) / dy : (top - sy0) / dy);
      x = sx0 + dx * Math.max(0, t); y = sy0 + dy * Math.max(0, t); cls = ' edge';
    }
    x = Math.max(m + 60, Math.min(vw - m - 60, x)); y = Math.max(top + 12, Math.min(vh - m - 12, y));
    while (used.some(u => Math.abs(u.x - x) < 150 && Math.abs(u.y - y) < 30)) y += 32;
    used.push({ x, y });
    const ang = Math.atan2(sy1 - y, sx1 - x) * 180 / Math.PI;
    html += `<button class="tend${e.cls ? ' ' + e.cls : ''}${cls}" data-go="${e.id}" style="left:${x}px;top:${y}px" title="Fly there"><span>${esc(tag(e))}</span><i style="transform:rotate(${ang.toFixed(0)}deg)">➜</i></button>`;
  });
  if (tends._h !== html) { tends.innerHTML = html; tends._h = html;
    // keep each button wholly on screen (its width is known only once drawn)
    tends.querySelectorAll('.tend').forEach(b => { const r = b.getBoundingClientRect(), dx = r.left < m ? m - r.left : r.right > vw - m ? vw - m - r.right : 0; if (dx) b.style.left = (parseFloat(b.style.left) + dx) + 'px'; }); }
}

// ---- portraits and art: drop an image, upload one, or take a Turnip Works token
function shrinkImage(file, max = 720) {
  return new Promise((res, rej) => {
    if (!file || !/^image\//.test(file.type)) return rej(new Error('not an image'));
    const fr = new FileReader();
    fr.onload = () => { const im = new Image(); im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      res({ src: c.toDataURL('image/jpeg', 0.84), w: c.width, h: c.height }); }; im.onerror = rej; im.src = fr.result; };
    fr.onerror = rej; fr.readAsDataURL(file);
  });
}
function setPortrait(id, src) {
  state.portraits[id] = src; persist();
  if (pcById[id]) renderSheet(pcById[id]);
  else document.querySelectorAll(`[data-portrait="${id}"] img`).forEach(i => i.src = src);
}
function makeArt(a) {
  const e = add(world, 'artcard', a.x, a.y, a.w, null, `<div class="grip"><button aria-label="Remove image">✕</button></div><img src="${a.src}" alt="" draggable="false"><div class="rsz" title="Drag to resize"></div>`);
  e.querySelector('.grip button').addEventListener('click', () => { e.remove(); state.art = state.art.filter(x => x !== a); delete nodes[a.id]; persist(); });
  e.querySelector('.grip').addEventListener('pointerdown', ev => { if (ev.target.closest('button')) return; ev.stopPropagation(); dragNote = { nt: a, e, sx: ev.clientX, sy: ev.clientY, ox: a.x, oy: a.y }; });
  reg(a.id, { el: e, title: 'Image', kind: 'art', box: { x: a.x, y: a.y, w: a.w, h: a.w * (a.ih || 1) } });
}
state.art.forEach(makeArt);
document.addEventListener('dragstart', ev => { if (ev.target.closest?.('#world')) ev.preventDefault(); });   // Firefox: never drag the map image
document.addEventListener('dragover', ev => { if ([...(ev.dataTransfer?.types || [])].includes('Files')) { ev.preventDefault(); ev.target.closest?.('[data-portrait]')?.classList.add('dropping'); } });
document.addEventListener('dragleave', ev => ev.target.closest?.('[data-portrait]')?.classList.remove('dropping'));
document.addEventListener('drop', async ev => {
  const file = ev.dataTransfer?.files?.[0]; if (!file) return; ev.preventDefault();
  document.querySelectorAll('.dropping').forEach(x => x.classList.remove('dropping'));
  // a table with no street map (C.mapBlank): a picture dropped on the map becomes the map, kept in this browser
  if (C.mapBlank && ev.target.closest?.('.map') && !ev.target.closest?.('[data-pocket], .place')) {
    let big; try { big = await shrinkImage(file, 2600); } catch { return; }
    state.mapImg = big.src; state.mapAspect = big.h / big.w; setMapShape(state.mapAspect);
    const im = mapEl.querySelector('.mapimg'); im.src = big.src; im.hidden = false; mapEl.querySelector('.mapwait')?.remove();
    historyNote('Put in a world map'); persist(); return; }
  let img; try { img = await shrinkImage(file); } catch { return; }
  const pk = ev.target.closest?.('[data-pocket]'); if (pk) { addScrap(pk.dataset.pocket, { kind: 'img', src: img.src }); return; }
  const slot = ev.target.closest?.('[data-portrait]');
  if (slot) { setPortrait(slot.dataset.portrait, img.src); return; }
  const wx = cam.x + ev.clientX / cam.s, wy = cam.y + ev.clientY / cam.s, w = Math.max(300, 420 / cam.s * 0.6);
  const a = { id: 'art-' + Date.now().toString(36), x: wx - w / 2, y: wy - w * img.h / img.w / 2, w, ih: img.h / img.w, src: img.src };
  state.art.push(a); makeArt(a); persist();
});
document.addEventListener('change', async ev => {
  const inp = ev.target.closest?.('input[data-upload]'); if (!inp) return;
  try { const img = await shrinkImage(inp.files[0]); setPortrait(inp.dataset.upload, img.src); } catch {}
});
document.addEventListener('click', ev => {
  const t = ev.target.closest('[data-tok]'); if (t) { setPortrait(t.dataset.pc, t.dataset.tok); return; }
  if (ev.target.closest('[data-act="finish"]')) return;
  const st = stepOfEl(ev.target); if (st) setBuild(st.pc, st.key);
});

// web fonts arrive after first paint and run a little larger: fit everything again once they are in
document.fonts?.ready.then(() => { PCS.forEach(pc => fitSections(sheetEls[pc.id])); sessionEls.forEach(x => fitCard(x.card)); renderTable(); });

// ---- keys mapped to what people already know (Harry, 13 Nov)
//   ⌘[ / ⌘]  back / forward      ⌘Z / ⇧⌘Z  undo / redo a change to a sheet
//   ⌘C  copy the thing under the pointer (or the last roll)      ⌘V  paste an image (portrait or art) or text (a note)
//   Tab / ⇧Tab  next / previous builder step      Esc  close the quickbar, leave the builder
let lastPt = { x: 0, y: 0 }, lastRollAt = 0;
window.addEventListener('pointermove', ev => { lastPt = { x: ev.clientX, y: ev.clientY }; }, { passive: true });
const undo = [], redo = [];
function snap() { return JSON.stringify({ choices: state.choices, live: state.live, summons: state.summons, done: state.done, asof: state.asof, order: state.order, removed: state.removed, adv: state.adv, checks: state.checks }); }
function pushUndo() { undo.push(snap()); if (undo.length > 60) undo.shift(); redo.length = 0; }
function restore(json) { const o = JSON.parse(json); const party = JSON.stringify([o.order, o.removed]) !== JSON.stringify([state.order, state.removed]);
  Object.assign(state, { choices: o.choices, live: o.live, summons: o.summons, done: o.done, asof: o.asof, order: o.order || state.order, removed: o.removed || state.removed, adv: o.adv || state.adv, checks: o.checks || state.checks }); persist();
  if (party) { location.reload(); return; } PCS.forEach(renderSheet); }
function doUndo() { if (!undo.length) return; redo.push(snap()); restore(undo.pop()); }
function doRedo() { if (!redo.length) return; undo.push(snap()); restore(redo.pop()); }
const editable = t => t?.closest?.('textarea, select, [contenteditable="true"], [contenteditable=""], input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=color]):not([type=button]):not([type=file])');
document.addEventListener('keydown', ev => {
  const mod = ev.metaKey || ev.ctrlKey;
  if (mod && (ev.key === '[' || ev.key === ']')) { ev.preventDefault(); ev.stopPropagation(); ev.key === '[' ? goBack() : goFwd(); return; }
  if (editable(ev.target)) return;
  if (mod && ev.key.toLowerCase() === 'z') { ev.preventDefault(); ev.shiftKey ? doRedo() : doUndo(); return; }
  if (mod && ev.key.toLowerCase() === 'y') { ev.preventDefault(); doRedo(); return; }
  if (mod && ev.key.toLowerCase() === 'c' && !String(window.getSelection?.() || '')) {
    ev.preventDefault();
    let text = '';
    const rolls = Object.values(state.rolls).map(a => a?.[0]).filter(Boolean);
    if (Date.now() - lastRollAt < 8000 && rolls.length) { const r = $('#toast').textContent || ''; text = r; }
    if (!text) { const hit = document.elementFromPoint(lastPt.x, lastPt.y)?.closest('[data-id]'); const n = hit && nodes[hit.dataset.id];
      text = n ? [n.title, n.sub, n.text].filter(Boolean).join(' · ') : hit?.textContent?.trim().slice(0, 400) || ''; }
    if (text) navigator.clipboard?.writeText(text).catch(() => {});
  }
}, true);
document.addEventListener('click', ev => { if (ev.target.closest('[data-act="roll"], [data-troll], [data-act="sum-pick"]')) lastRollAt = Date.now(); }, true);
document.addEventListener('paste', async ev => {
  if (editable(ev.target)) return;
  const items = [...(ev.clipboardData?.items || [])], img = items.find(i => i.type.startsWith('image/'));
  ev.preventDefault();
  const pocket = document.elementFromPoint(lastPt.x, lastPt.y)?.closest('[data-pocket]');
  if (pocket) { if (img) { try { const pic = await shrinkImage(img.getAsFile()); addScrap(pocket.dataset.pocket, { kind: 'img', src: pic.src }); } catch {} }
    else { const t = ev.clipboardData?.getData('text/plain'); if (t) addScrap(pocket.dataset.pocket, { kind: 'text', text: t.slice(0, 2000) }); } return; }
  if (img) {
    let pic; try { pic = await shrinkImage(img.getAsFile()); } catch { return; }
    const slot = document.elementFromPoint(lastPt.x, lastPt.y)?.closest('[data-portrait]');
    if (slot) { setPortrait(slot.dataset.portrait, pic.src); return; }
    const wx = cam.x + lastPt.x / cam.s, wy = cam.y + lastPt.y / cam.s, w = Math.max(300, 250 / cam.s);
    const a = { id: 'art-' + Date.now().toString(36), x: wx - w / 2, y: wy - w * pic.h / pic.w / 2, w, ih: pic.h / pic.w, src: pic.src };
    state.art.push(a); makeArt(a); persist(); return;
  }
  const text = ev.clipboardData?.getData('text/plain'); if (!text) return;
  const k = Math.max(0.85 / MAX_S, Math.min(60, 0.85 / cam.s)); const nt = { id: 'n-' + Date.now().toString(36), x: cam.x + lastPt.x / cam.s - 165 * k, y: cam.y + lastPt.y / cam.s - 40 * k, k, text: text.slice(0, 2000) };
  state.notes.push(nt); makeNote(nt); persist();
});
document.getElementById('qback')?.addEventListener('click', () => goBack());

// ---- resize: drag the corner of a sticky note or a picture to scale it (Harry, 13 Nov)
document.addEventListener('pointerdown', ev => {
  const h = ev.target.closest?.('.rsz'); if (!h) return;
  ev.preventDefault(); ev.stopPropagation();
  const card = h.parentElement, id = card.dataset.id, isNote = card.classList.contains('loose');
  const rec = isNote ? state.notes.find(n => n.id === id) : state.art.find(a => a.id === id); if (!rec) return;
  const r0 = card.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY;
  const k0 = isNote ? (rec.k || 1) : rec.w, w0 = rec.w || 330, h0 = rec.h || 180;
  const move = e => {
    const grow = Math.max((r0.width + (e.clientX - x0)) / r0.width, (r0.height + (e.clientY - y0)) / r0.height);
    const f = Math.max(0.15, grow);
    if (isNote) { rec.w = Math.max(8 / cam.s, w0 + (e.clientX - x0) / cam.s); rec.h = Math.max(8 / cam.s, h0 + (e.clientY - y0) / cam.s); sizeNote(rec, card); nodes[id].box = { ...nodes[id].box, w: rec.w, h: rec.h }; }
    else { rec.w = Math.max(40, k0 * f); card.style.width = rec.w + 'px'; nodes[id].box = { ...nodes[id].box, w: rec.w, h: rec.w * (rec.ih || 1) }; }
  };
  const up = () => { window.removeEventListener('pointermove', move, true); window.removeEventListener('pointerup', up, true); persist(); };
  window.addEventListener('pointermove', move, true); window.addEventListener('pointerup', up, true);
}, true);

// ---- sticky notes are free rectangles; their text always fills them (Harry, 13 Nov)
function sizeNote(nt, e) {
  e.style.transform = ''; e.style.width = nt.w + 'px'; e.style.height = nt.h + 'px';
  const gh = Math.max(3, Math.min(nt.h * 0.14, nt.w * 0.14, 90)), grip = e.querySelector('.grip'), body = e.querySelector('.body'), rz = e.querySelector('.rsz');
  grip.style.height = gh + 'px'; grip.querySelector('.ndel').style.fontSize = (gh * 0.55) + 'px'; grip.querySelector('.dots').style.transform = `scale(${gh / 26})`;
  const pic = e.querySelector('.nimg'), has = !!nt.img, txt = (nt.text || '').trim(), ih = has ? (nt.h - gh) * (txt ? 0.62 : 0.84) : 0;
  if (pic) { pic.hidden = !has; if (has) { pic.style.top = gh + 'px'; pic.style.height = ih + 'px'; } }
  e.querySelectorAll('.grip .nmenu, .grip .nvis').forEach(b => b.style.fontSize = (gh * 0.55) + 'px');
  body.style.top = (gh + ih) + 'px'; body.style.height = (nt.h - gh - ih) + 'px'; body.style.padding = (gh * 0.35) + 'px ' + (gh * 0.45) + 'px';
  if (rz) { rz.style.width = rz.style.height = Math.max(4, gh * 0.85) + 'px'; }
  fitNoteText(e);
}
function fitNoteText(e) {
  const body = e.querySelector('.body'); if (!body) return;
  const empty = !body.textContent.trim();
  if (empty) { body.style.fontSize = Math.max(2, Math.min(body.clientHeight * 0.2, body.clientWidth * 0.08)) + 'px'; return; }
  let lo = 1, hi = Math.max(4, body.clientHeight);
  for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; body.style.fontSize = mid + 'px';
    if (body.scrollHeight <= body.clientHeight + 1 && body.scrollWidth <= body.clientWidth + 1) lo = mid; else hi = mid; }
  body.style.fontSize = lo + 'px';
}
document.addEventListener('input', ev => { const n = ev.target.closest?.('.loose'); if (n) fitNoteText(n); });

// ------------------------------------------------------------------ camera
const cam = { x: 0, y: 0, s: 0.2 };
// No practical zoom cap (H, 2 Dec: "I should be able to go all the way in… the B on Burning Hands the size of the
// screen"). Was 14. A letter of book print is ~0.4 world units, so it fills a 1600-px screen near s ≈ 4,000 and a
// 2560-px one near 6,400. Chromium stopped drawing the world past ~30,000 device pixels per world unit (measured 2 Dec:
// pages and cards drawn at 14,000× on a 2× screen, nothing at 17,000×), so the cap is 24,000 device px, at most 12,000×.
const MIN_S = 0.02, MAX_S = Math.min(12000, 24000 / Math.max(1, devicePixelRatio || 1));
function W() { return vp.clientWidth; } function H() { return vp.clientHeight; }
// `moving`: the camera changed in the last 220 ms. A plain flag (it was a class on #vp; no style rule reads it any more,
// and toggling a class on the canvas root is a style pass over the whole table).
let moving = false, movingT = 0;
// Background work (drawing and fitting cards, builder cells, class cards) waits while a gesture or flight is under way:
// every change inside the world costs a repaint and a commit of the whole table, so a queue that kept running under a
// drag in the first seconds after load made that drag run at ~3 frames a second at 4x CPU (2026-12-02 audit).
function busyMoving() { return moving || ptrs.size > 0 || !!anim || !!fling || !!dragNote; }
// The world's transform is carried by a held Web Animation (two equal keyframes, filling forwards), not by its inline
// style (2026-11-30, Harry: "dragging is laggy"). In Chromium a style change sends every frame through layerization, a
// pass over every painted piece of the table (~12 ms a frame on hearth, ~45 ms at 4x CPU throttle, mostly the book),
// and a resting composited layer repaints its edges whenever a pan moves its cull rect; an animated transform goes to the
// compositor directly and is painted whole once. A held animation with equal keyframes costs nothing while nothing
// moves (idle CPU measured the same). getBoundingClientRect and getComputedStyle see the animated value, so every reader
// of positions is unaffected.
// At rest, close in, the world is drawn without the animation (H, 2 Dec: after a flight the view stayed "an upscaled
// bitmap" for 10-12 s on the perf-2 preview). Chromium keeps an animating layer's raster scale, and when it does pick a
// new one for a layer bigger than the screen it caps it near one device pixel per layer pixel
// (PictureLayerImpl::AdjustRasterScaleForTransformAnimation); a `will-change: transform` layer keeps its raster scale too.
// Measured: an instant zoom 3x → 14x over the dragon cards rested blurry 10 s on (perf-2); fantasy-next's `moving` class
// toggle on #vp at rest had hidden it there only sometimes. So once the camera has been still for REST_MS and the world
// is drawn at more than one device pixel per world unit, the animation is dropped, the transform goes on the style and
// `#world.rest` drops will-change: drawn at the scale it rests at. The next move makes a new animation. Farther out (the
// overview, the book's whole shelf) the cap does not bite, and re-promoting the whole table there cost 4x-CPU drags
// ~70 ms p95, so the world stays on its animation. Rejected (2 Dec, measured): re-creating the animation at rest, new
// keyframes at rest, a class toggle on #vp (all still blurry); `will-change: opacity` or a 3D transform at rest (crisp,
// but ~1,200 compositor layers and 0.9-2.5 s wheel frames).
const REST_MS = 600;
let worldAnim = null, worldT = '', restT = 0;
function setWorldTransform(t) {
  worldT = t; if (typeof MP !== 'undefined' && MP.showing) mpTransform(t);
  if (!world.animate || !worldReady || SPEED.cam === 'plain') { if (worldAnim) { worldAnim.cancel(); worldAnim = null; } world.classList.remove('rest'); world.style.transform = t; return; }
  clearTimeout(restT); restT = setTimeout(restWorld, REST_MS);
  const kf = [{ transform: t }, { transform: t }];
  if (worldAnim && worldAnim.playState !== 'idle') worldAnim.effect.setKeyframes(kf);
  else { world.classList.remove('rest'); worldAnim = world.animate(kf, { duration: 1e9, fill: 'forwards' }); }
}
function restWorld() {
  if (!worldAnim || !SPEED.sharp) return;
  if (busyMoving()) { clearTimeout(restT); restT = setTimeout(restWorld, REST_MS); return; }
  if (cam.s * Math.max(1, devicePixelRatio || 1) <= 1) return;
  world.style.transform = worldT; world.classList.add('rest'); worldAnim.cancel(); worldAnim = null;
}
let worldReady = false; setTimeout(() => { worldReady = true; }, 0);
function apply() {
  // close in, the filters would be computed over pictures tens of thousands of pixels wide and the browser runs out of
  // graphics memory (H, 16 Nov: "zoomed in a bunch and it crashed"); past this scale only texture and shading remain
  vp.classList.toggle('close', cam.s * Math.min(3, devicePixelRatio || 1) > 1.3);   // in device pixels: a phone's 3× screen gets there sooner
  moving = true; clearTimeout(movingT); movingT = setTimeout(() => { moving = false; dirty = true; }, 220);   // a pass at rest (deep page detail waits for it)
  setWorldTransform(`translate(${-cam.x * cam.s}px, ${-cam.y * cam.s}px) scale(${cam.s})`);
  detailHide();   // the deep page detail is drawn for one resting view only
  // the canvas grid follows the camera, in looks that draw one (the fantasy looks draw none: no style to touch)
  if (vpGrid()) { let step = 40; while (step * cam.s < 18) step *= 5; while (step * cam.s > 90) step /= 5;
    const g = step * cam.s; vp.style.backgroundSize = `${g}px ${g}px`; vp.style.backgroundPosition = `${-cam.x * cam.s % g}px ${-cam.y * cam.s % g}px`; }
  dirty = true;
}
let vpGridK = null, vpGridOn = true;
function vpGrid() { const R = document.documentElement, k = R.dataset.style + ':' + (R.dataset.variant || '');
  if (k !== vpGridK) { vpGridK = k; vpGridOn = getComputedStyle(vp).backgroundImage !== 'none'; } return vpGridOn; }
function zoomAt(sx, sy, f) {
  const ns = Math.min(MAX_S, Math.max(MIN_S, cam.s * f));
  const wx = cam.x + sx / cam.s, wy = cam.y + sy / cam.s;
  cam.s = ns; cam.x = wx - sx / ns; cam.y = wy - sy / ns; apply();
}
const view = () => [cam.x + W() / 2 / cam.s, cam.y + H() / 2 / cam.s, W() / cam.s];   // center + world width
function setView([cx, cy, w]) { cam.s = W() / w; cam.x = cx - w / 2; cam.y = cy - H() / 2 / cam.s; apply(); }
// van Wijk & Nuij smooth zoom-pan (as in d3.interpolateZoom, rho = sqrt 2)
function interpZoom(p0, p1) {
  const rho = 2, rho2 = 4, rho4 = 16;   // wider than van Wijk's √2: a link pulls well back so you see where you are going (Harry, 13 Nov)
  const [ux0, uy0, w0] = p0, [ux1, uy1, w1] = p1, dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy;
  let i, S;
  if (d2 < 1e-12) { S = Math.log(w1 / w0) / rho; i = t => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(rho * t * S)]; }
  else { const d1 = Math.sqrt(d2), b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1), b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1),
    r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0), r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1); S = (r1 - r0) / rho;
    i = t => { const s = t * S, c0 = Math.cosh(r0), u = w0 / (rho2 * d1) * (c0 * Math.tanh(rho * s + r0) - Math.sinh(r0)); return [ux0 + u * dx, uy0 + u * dy, w0 * c0 / Math.cosh(rho * s + r0)]; }; }
  i.duration = Math.abs(S) * 1000; return i;
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let anim = null;
const hist = { back: [], fwd: [] };
function flyToView(target, record = true) {
  if (record) { hist.back.push(view()); hist.fwd = []; syncHist(); }
  const from = view(); if (anim) cancelAnimationFrame(anim.raf);
  if (reduced) { setView(target); return; }
  const it = interpZoom(from, target), dur = Math.min(2600, Math.max(800, it.duration * 1.1)), t0 = performance.now();
  const ease = t => 1 - Math.pow(1 - t, 3);   // fast out, slow in: the pull-back takes ~20% of the flight, the dive the rest, easing to a stop (Harry, 13 Nov)
  const step = now => { const t = Math.min(1, (now - t0) / dur); setView(it(ease(t))); if (t < 1) anim = { raf: requestAnimationFrame(step) }; else anim = null; };
  anim = { raf: requestAnimationFrame(step) };
}
function boxOf(id) {
  const n = nodes[id]; if (!n) return null;
  if (n.box) return n.box;
  // nested things (cell notes, builder steps): measure on screen, convert to world
  let e = n.el; while (e && !e.getClientRects().length) e = e.parentElement;
  if (!e) return null; const r = e.getBoundingClientRect();
  return { x: cam.x + r.left / cam.s, y: cam.y + r.top / cam.s, w: r.width / cam.s, h: r.height / cam.s };
}
function viewFor(b, pad = 1.18) { const eh = Math.max(240, H() - 70); const w = Math.max(b.w * pad, b.h * pad * W() / eh, W() / MAX_S); return [b.x + b.w / 2, b.y + b.h / 2 - 35 * w / W(), w]; }
// Our card first (H, 2 Dec: "Minor Illusion" on a dragon's card took him to the book's page). A link to a rule, spell,
// item, condition, monster or class feature goes to OUR card for it (the tree's slip, stat card or class card) when there
// is one; that card's own "page N" goes on to the book. `page` asks for the book's region itself (a card's own page link,
// a thread's far end).
function cardFor(id) { const c = 'idx-' + id; return printIndex[id] && nodes[c] ? c : null; }
function flyTo(id, page = false) {
  if (!page) id = cardFor(id) || id;
  if (id.startsWith('b-') || id.startsWith('builder-')) { flyToBuilder(id); return; }
  const ne = nodes[id]?.el; if (ne) lsHydrate(ne);
  let b = boxOf(id);
  if (!b) return;
  if (nodes[id]?.kind === 'character') b = { ...b, w: b.w + 210 };   // the sheet and its pocket tab
  flash(id);
  flyToView(viewFor(b, 1.06));
}
const BSCALE = BK_K;
function flyToBuilder(id) {
  const pcId = id.replace(/^b-|^builder-/, '').replace(new RegExp('-(' + ORDER.join('|') + ')$'), '');
  const sb = nodes[pcId].box, bx = sb.x + BREG.x, by = sb.y + BREG.y;
  if (id.startsWith('builder-')) { flash(id); flyToView(viewFor({ x: bx, y: by, w: BREG.w, h: BREG.h }, 1.06)); return; }
  const e = sheetEls[pcId].querySelector(`[data-id="${id}"]`); if (!e) return;
  let x, y, w, h;
  if (e.classList.contains('cell')) { x = bx + e.offsetLeft * BK_K; y = by + e.offsetTop * BK_K; w = e.offsetWidth * BK_K; h = e.offsetHeight * BK_K; }
  else { const col = e.parentElement; x = bx + col.offsetLeft * BK_K; y = by + (col.offsetTop + e.offsetTop) * BK_K; w = BIW * BK_K; h = Math.min(e.offsetHeight * BK_K, w * H() / W() * 1.3); }
  setBuild(pcId, id.split('-').pop());
  flash(id); flyToView(viewFor({ x, y, w, h }, 1.08));
}
function flash(id) { const e = nodes[id]?.el; if (!e) return; if (e.dataset.rt) regionTab(e); e.classList.add('hl'); setTimeout(() => { e.classList.remove('hl'); dirty = true; }, 1800); }
// A region's name tab (shown on hover and while it is highlighted) is made the first time it is needed: one span per
// region on every page was 2,154 always-present elements on the fifth-edition table, each with its own fade.
function regionTab(re) {
  if (re._rt) return; re._rt = 1; const t = document.createElement('span'); t.className = 'rt rt0'; t.textContent = re.dataset.rt; re.appendChild(t);
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.remove('rt0')));   // born hidden, so it fades in as before
}
world.addEventListener('pointerover', ev => { const re = ev.target.closest?.('.region'); if (re?.dataset.rt) regionTab(re); });
function overview() { flyToView(viewFor(BOUNDS, 1.02)); }
function syncHist() { const b = document.getElementById('qback'); if (b) b.hidden = !hist.back.length; }
function goBack() { if (!hist.back.length) return; hist.fwd.push(view()); flyToView(hist.back.pop(), false); syncHist(); }
function goFwd() { if (!hist.fwd.length) return; hist.back.push(view()); flyToView(hist.fwd.pop(), false); syncHist(); }

// ------------------------------------------------------------------ semantic zoom pass
function bumpLod() { dirty = true; }
function lodPass() {
  for (const n of lodNodes) {
    if (!n.el.isConnected) { lodNodes.delete(n); continue; }
    const sw = n.box.w * cam.s, z = sw < n.lod[0] ? 'far' : sw < n.lod[1] ? 'mid' : 'near';
    if (n._z === z) continue;
    n._z = z; n.el.dataset.z = z;
    if (!n.lodEls) n.lodEls = ownLodEls(n.el);
    for (const e of n.lodEls) {
      const c = e.classList, show = c.contains('f') ? z === 'far' : c.contains('m') ? z !== 'far' : c.contains('nr') ? z === 'near' : z !== 'near';
      c.toggle('lodoff', !show);
    }
  }
}

// ------------------------------------------------------------------ rulers, edge arrows, threads
const rulerT = $('#rulerT'), rulerL = $('#rulerL'), arrowsEl = $('#arrows');
function rulers() {}
const anchors = [
  { id: 'a-book', label: 'Rulebook', icon: 'assets/genre-modern.png', target: BK.id },
  { id: 'a-map', label: 'Map', icon: 'assets/type-OFC.png', target: 'map' },
  { id: 'a-party', label: 'Party', icon: 'assets/tool-pawns.png', target: 'party', box: { x: PX, y: -900, w: SW, h: SLOTS * RH + 900 } },
  { id: 'a-sessions', label: 'Sessions', icon: 'assets/tool-build.png', target: 's1', box: { x: SX, y: SY, w: SBW, h: py - SY } },
  { id: 'a-table', label: 'At the table', icon: 'assets/tool-build.png', target: 'round', box: { x: SX, y: TBY, w: SBW, h: TBH } },
  { id: 'a-history', label: 'History', icon: 'assets/tool-build.png', target: 'history' },
];
arrowsEl.innerHTML = anchors.map(a => `<div class="arrow" data-anchor="${a.id}" tabindex="0" role="button" style="opacity:0;pointer-events:none"><img src="${a.icon}" alt=""><span>${a.label}</span><span class="dir">➜</span></div>`).join('');
// whether at least `frac` of the screen is covered by real things (not bands/zones). The sum is the same as before
// (every node with a box, nested ones counted too), but it stops as soon as the answer is known, over a list kept with
// the biggest boxes first: it was a pass over every node (~4,900 on the fifth-edition table) at every frame.
let covList = [], covVer = -1;
function contentCovers(frac) {
  if (covVer !== nodesVer) { covVer = nodesVer; covList = Object.values(nodes).filter(n => n.box && n.kind !== 'zone' && n.kind !== 'now').sort((a, b) => b.box.w * b.box.h - a.box.w * a.box.h); }
  const vw = W(), vh = H(), need = frac * vw * vh; let area = 0;
  for (const n of covList) { const b = n.box; if (!b || nodes[n.id] !== n) continue;
    const x0 = Math.max(0, (b.x - cam.x) * cam.s), y0 = Math.max(0, (b.y - cam.y) * cam.s);
    const x1 = Math.min(vw, (b.x + b.w - cam.x) * cam.s), y1 = Math.min(vh, (b.y + b.h - cam.y) * cam.s);
    if (x1 > x0 && y1 > y0 && (area += (x1 - x0) * (y1 - y0)) >= need) return true; }
  return false;
}
function edgeArrows() {
  const lost = !contentCovers(0.1), vw = W(), vh = H(), cx = vw / 2, cy = vh / 2, inset = 54;
  const pts = [];
  anchors.forEach(a => {
    const e = arrowsEl.querySelector(`[data-anchor="${a.id}"]`), b = a.box || nodes[a.target].box;
    const sx = (b.x + b.w / 2 - cam.x) * cam.s, sy = (b.y + b.h / 2 - cam.y) * cam.s;
    const onScreen = (b.x + b.w - cam.x) * cam.s > 0 && (b.x - cam.x) * cam.s < vw && (b.y + b.h - cam.y) * cam.s > 0 && (b.y - cam.y) * cam.s < vh;
    if (!lost || onScreen) { e.style.opacity = 0; e.style.pointerEvents = 'none'; return; }
    const dx = sx - cx, dy = sy - cy, k = Math.min((vw / 2 - inset - 60) / Math.abs(dx || 1e-6), (vh / 2 - inset) / Math.abs(dy || 1e-6));
    let px = cx + dx * k, py = cy + dy * k;
    pts.forEach(p => { if (Math.abs(p[0] - px) < 150 && Math.abs(p[1] - py) < 44) py += py < cy ? 46 : -46; }); pts.push([px, py]);
    e.style.left = px + 'px'; e.style.top = py + 'px'; e.style.opacity = 1; e.style.pointerEvents = 'auto';
    e.querySelector('.dir').style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
  });
}
arrowsEl.addEventListener('click', ev => { const a = ev.target.closest('[data-anchor]'); if (!a) return; const an = anchors.find(x => x.id === a.dataset.anchor);
  if (an.box) flyToView(viewFor(an.box, 1.05)); else flyTo(an.target); });
arrowsEl.addEventListener('keydown', ev => { if (ev.key === 'Enter') ev.target.click(); });

const threadsSvg = $('#threads'), tends = $('#tends');
let threadSrc = null;       // { pcId, key, pinned }
// ------------------------------------------------------------------ frame loop
function labelPass() {
  const vw = W();
  for (const l of labels) { const f = l.size * cam.s; const lo = l.fade ? l.fade[0] : l.over ? 40 : 70, hi = l.fade ? l.fade[1] : l.over ? 110 : 260; const end = l.over ? 0 : 0.05;
    let o = f <= lo ? 0.9 : f >= hi ? end : 0.9 - (f - lo) / (hi - lo) * (0.9 - end);
    // a headline over content also fades once the thing it names fills most of the screen: by then you are inside it
    if (l.over && o > 0) { if (l.ww == null && l.e.isConnected) l.ww = l.e.getBoundingClientRect().width / cam.s || 0; const sw = (l.ww || 0) * cam.s;
      if (sw > 0.5 * vw) o *= Math.max(0, 1 - (sw - 0.5 * vw) / (0.3 * vw)); }
    if (l._o !== o) { l.e.style.opacity = o.toFixed(2); l.e.style.visibility = o < 0.01 ? 'hidden' : ''; if (l.region) l.e.classList.toggle('fading', o < 0.8); l._o = o; } }
}
// While the zoom is changing (a wheel, a pinch, a flight), the headline fades are redrawn at most every LBL_EVERY ms
// and once more when the zoom rests. Any repaint on this canvas costs a pass over every painted piece of the table
// (~10 ms on hearth, ~35 ms at 4x CPU throttle); redrawing fades at every zoom frame made a wheel zoom stutter
// (2026-11-30). A pan does not change any fade, so pans never pay it. Nothing shown changes, only when a fade updates.
const LBL_EVERY = 300;
let lblS = 0, lblT = 0, lblWait = false;
function frame(now) {
  if (typeof MP !== 'undefined' && MP.on) { requestAnimationFrame(frame); return; }   // the table is see-through while the motion picture carries the view
  if (dirty) { dirty = false;
    const zooming = cam.s !== lblS && now - lblT < LBL_EVERY;
    if (zooming) lblWait = true;
    else { labelPass(); if (typeof knobsPass === 'function') knobsPass(); lblS = cam.s; lblT = now; lblWait = false; }
    edgeArrows(); drawThreads(); pagesPass(); regionsPass(); lsPass(); speedPass(); }
  else if (lblWait) dirty = true;   // come back for the fades once the interval has passed
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------------ input
let pan = null, pinch = null; const ptrs = new Map();
// a mouse drag shows this sheet (the grabbing cursor, and no hover churn underneath); see #panshield in style.css
const panShield = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'panshield', hidden: true }));
const interactive = t => t.closest('button, input, select, textarea, label, a, [contenteditable], .chip, .tend, .arrow, [data-go], .opt, [data-act], [data-tok], .portrait, [data-rule-of]');
const typing = t => t.closest('input, select, textarea, [contenteditable]');
// Touch (H, 14 Nov, on a phone): the canvas is covered in buttons, so a finger pans from anywhere; a drag that moved is a
// pan, never a press. Two fingers pinch; lifting one hands the pan to the other. A flick coasts. Double-tap zooms into
// the thing (or in, on empty canvas); a long press on empty canvas makes a note. The page itself never zooms.
let suppressClickUntil = 0, fling = null, lastTap = null, press = null;
const stopFling = () => { if (fling) { cancelAnimationFrame(fling.raf); fling = null; } };
function startPan(ev) { pan = { sx: ev.clientX, sy: ev.clientY, cx: cam.x, cy: cam.y, moved: false, touch: ev.pointerType !== 'mouse', hist: [{ t: performance.now(), x: ev.clientX, y: ev.clientY }],
  scrolly: ev.pointerType !== 'mouse' ? ev.target.closest?.('.scrolly') : null, st: 0 }; if (pan.scrolly) pan.st = pan.scrolly.scrollTop; }
vp.addEventListener('pointerdown', ev => {
  stopFling();
  // a new first finger means no other finger is down: drop any pointer whose 'up' never arrived (a page canvas swapped
  // out under a finger can lose it), or a stale entry would make every later pinch look like three fingers
  if (ev.isPrimary) { ptrs.clear(); pinch = null; }
  ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 }; pan = null; clearTimeout(press?.t); press = null;
    if (anim) { cancelAnimationFrame(anim.raf); anim = null; } return; }
  if (ptrs.size > 2) return;
  if (dragNote) return;
  const touch = ev.pointerType !== 'mouse';
  if (touch ? typing(ev.target) : interactive(ev.target)) return;
  startPan(ev);
  if (touch && !interactive(ev.target) && !ev.target.closest('[data-id]:not([data-id="map"])')) {
    press = { x: ev.clientX, y: ev.clientY, t: setTimeout(() => { if (pan && !pan.moved) { pan = null; suppressClickUntil = performance.now() + 500; newNoteAt(press.x, press.y); } press = null; }, 550) };
  }
});
window.addEventListener('pointermove', ev => {
  if (ptrs.has(ev.pointerId)) ptrs.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
  if (pinch && ptrs.size === 2) { mpStart(); const [a, b] = [...ptrs.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    cam.x -= (cx - pinch.cx) / cam.s; cam.y -= (cy - pinch.cy) / cam.s; zoomAt(cx, cy, d / pinch.d); pinch = { d, cx, cy }; suppressClickUntil = performance.now() + 400; return; }
  // a note or picture being dragged rides on a held Web Animation of its transform (as the world does, see
  // setWorldTransform: it goes to the compositor without a pass over the whole table); its left/top are written once,
  // on release. Moving left/top at every frame relaid out, repainted and re-layerized the table (~6 fps at 4x CPU).
  if (dragNote) { const n = dragNote; n.nt.x = n.ox + (ev.clientX - n.sx) / cam.s; n.nt.y = n.oy + (ev.clientY - n.sy) / cam.s;
    const kf = [{ transform: `translate(${n.nt.x - n.ox}px, ${n.nt.y - n.oy}px)` }]; kf.push(kf[0]);
    if (!n.lift) { n.lift = true; if (ev.pointerType === 'mouse') panShield.hidden = false;
      n.anim = n.e.animate ? n.e.animate(kf, { duration: 1e9, fill: 'forwards' }) : null; }
    if (n.anim) n.anim.effect.setKeyframes(kf); else n.e.style.transform = kf[0].transform;
    nodes[n.nt.id].box = { ...nodes[n.nt.id].box, x: n.nt.x, y: n.nt.y }; return; }
  if (!pan) return;
  const dx = ev.clientX - pan.sx, dy = ev.clientY - pan.sy;
  if (!pan.moved && Math.hypot(dx, dy) < (pan.touch ? 9 : 4)) return;
  if (pan.moved && MP) MP.lastMove = performance.now();
  if (!pan.moved) { pan.moved = true; mpStart(); clearTimeout(press?.t); press = null; if (!pan.touch) panShield.hidden = false; if (anim) { cancelAnimationFrame(anim.raf); anim = null; } }
  // a list that can scroll takes vertical drags first
  if (pan.scrolly && pan.scrolly.scrollHeight > pan.scrolly.clientHeight + 2) { const k = pan.scrolly.getBoundingClientRect().height / pan.scrolly.offsetHeight || 1;
    const want = pan.st - dy / k, clamped = Math.max(0, Math.min(pan.scrolly.scrollHeight - pan.scrolly.clientHeight, want)); pan.scrolly.scrollTop = clamped;
    if (clamped === want || Math.abs(dx) < Math.abs(dy)) return; }
  cam.x = pan.cx - dx / cam.s; cam.y = pan.cy - dy / cam.s; apply();
  pan.hist.push({ t: performance.now(), x: ev.clientX, y: ev.clientY }); if (pan.hist.length > 6) pan.hist.shift();
});
const up = ev => {
  const wasPinch = !!pinch; ptrs.delete(ev.pointerId); clearTimeout(press?.t); press = null;
  if (ptrs.size < 2) pinch = null;
  if (dragNote) { const n = dragNote; dragNote = null; if (n.lift) { place(n.e, n.nt.x, n.nt.y); n.anim?.cancel(); n.e.style.transform = ''; panShield.hidden = true; } persist(); }
  if (wasPinch && ptrs.size === 1) { const [id, p] = [...ptrs.entries()][0]; startPan({ clientX: p.x, clientY: p.y, pointerType: 'touch', target: document.body }); pan.moved = true; return; }
  if (pan?.moved) {
    suppressClickUntil = performance.now() + 350;
    if (pan.touch) { const h = pan.hist, a = h[0], z = h.at(-1), dt = z.t - a.t;
      if (dt > 0 && performance.now() - z.t < 80) { let vx = (z.x - a.x) / dt, vy = (z.y - a.y) / dt;   // px per ms
        if (Math.hypot(vx, vy) > 0.25) { let last = performance.now();
          const step = now => { const t = now - last; last = now; cam.x -= vx * t / cam.s; cam.y -= vy * t / cam.s; apply(); const f = Math.pow(0.94, t / 16); vx *= f; vy *= f;
            fling = Math.hypot(vx, vy) > 0.02 ? { raf: requestAnimationFrame(step) } : null; };
          fling = { raf: requestAnimationFrame(step) }; } } }
  } else if (pan?.touch && ptrs.size === 0) {
    // a tap: two within 320 ms and 30 px make a double-tap
    const now = performance.now(), x = ev.clientX, y = ev.clientY;
    if (lastTap && now - lastTap.t < 320 && Math.hypot(x - lastTap.x, y - lastTap.y) < 30) { lastTap = null; suppressClickUntil = now + 350; doubleTapAt(ev.target, x, y); }
    else lastTap = { t: now, x, y };
  }
  pan = null; panShield.hidden = true;
};
window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
// a drag or pinch that moved must not also press whatever it started on
document.addEventListener('click', ev => { if (performance.now() < suppressClickUntil) { ev.preventDefault(); ev.stopImmediatePropagation(); } }, true);
// the page never zooms (iOS Safari gesture events); only the canvas does
['gesturestart', 'gesturechange', 'gestureend'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
// only multi-finger moves (iOS would zoom the page); cancelling a one-finger move makes Android drop the tap's click
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
function doubleTapAt(target, x, y) {
  const hit = target.closest?.('[data-id]'), id = hit?.dataset.id;
  if (id && nodes[id] && nodes[id].kind !== 'zone' && id !== 'map' && !hit.dataset.band) { const b = target.closest('.builder'); flyTo(b ? b.dataset.id : id, true); return; }   // into the thing itself, not to our card for it
  const f = 2.2, s0 = cam.s, x0 = cam.x, y0 = cam.y, t0 = performance.now(), wx = x0 + x / s0, wy = y0 + y / s0;
  const step = now => { const t = Math.min(1, (now - t0) / 260), e = 1 - Math.pow(1 - t, 3), s = s0 * Math.pow(f, e); cam.s = Math.min(MAX_S, s); cam.x = wx - x / cam.s; cam.y = wy - y / cam.s; apply(); if (t < 1) anim = { raf: requestAnimationFrame(step) }; else anim = null; };
  anim = { raf: requestAnimationFrame(step) };
}
vp.addEventListener('wheel', ev => {
  { const sc = ev.target.closest?.('.scrolly'); if (sc && !ev.ctrlKey && !ev.metaKey && sc.scrollHeight > sc.clientHeight + 2) { ev.preventDefault(); sc.scrollTop += ev.deltaY / cam.s; return; } }
  ev.preventDefault(); if (anim) { cancelAnimationFrame(anim.raf); anim = null; } mpStart();
  const mouseWheel = ev.deltaMode === 1 || (ev.deltaX === 0 && Math.abs(ev.deltaY) >= 50 && Number.isInteger(ev.deltaY));
  if (ev.ctrlKey || ev.metaKey) zoomAt(ev.clientX, ev.clientY, Math.exp(-ev.deltaY * 0.01));
  else if (mouseWheel && !ev.shiftKey) zoomAt(ev.clientX, ev.clientY, Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.05 : 0.0018)));
  else { cam.x += (ev.shiftKey && !ev.deltaX ? ev.deltaY : ev.deltaX) / cam.s; cam.y += (ev.shiftKey && !ev.deltaX ? 0 : ev.deltaY) / cam.s; apply(); }
}, { passive: false });
vp.addEventListener('dblclick', ev => {
  if (interactive(ev.target) || performance.now() < suppressClickUntil) return;
  const hit = ev.target.closest('[data-id]');
  const id = hit?.dataset.id;
  if (id && nodes[id] && !['zone'].includes(nodes[id].kind) && !hit.dataset.band) {
    // the deepest meaningful thing: a builder region on a sheet, else the node
    const b = ev.target.closest('.builder'); flyTo(b ? b.dataset.id : id, true); return;
  }
  newNoteAt(ev.clientX, ev.clientY);
});
function newNoteAt(sx, sy) {
  const wx = cam.x + sx / cam.s, wy = cam.y + sy / cam.s;
  const k = Math.max(0.85 / MAX_S, Math.min(60, 0.85 / cam.s)); const nt = { id: 'n-' + Date.now().toString(36), x: wx - 110 * k, y: wy - 20 * k, k, text: '' };
  state.notes.push(nt); const e = makeNote(nt); persist();
  e.querySelector('.body').focus({ preventScroll: true });
}
document.addEventListener('click', ev => {
  const go = ev.target.closest('[data-go]');
  if (go && !ev.target.closest('.opt:not(.sel)')) { ev.preventDefault(); ev.stopPropagation(); const id = go.dataset.go, own = nodes['idx-' + id]?.el;
    // a thread's far end, and a card's links to itself (its "page N", its name), go to the book's page
    flyTo(id, !!(go.closest('.tend, circle.far') || (own && own.contains(go)))); return; }
  const act = ev.target.closest('[data-act]'); if (act && act.tagName === 'BUTTON' && !act.disabled) { doAct(act); return; }
  // a skill's (or any stat's) name goes to its rule, with the thread drawn; its number shows where the number came from
  const nm = ev.target.closest('.main [data-rule-of]');
  if (nm && !pan?.moved) { const pcId = nm.closest('.sheet[data-id]')?.dataset.id || nm.closest('[data-id]').dataset.id, key = nm.dataset.ruleOf, box = sheetEls[pcId];
    const rule = (box?._prov?.[key] || []).find(id => printIndex[id]); document.querySelectorAll('.pv.pinned').forEach(x => x.classList.remove('pinned'));
    const pv = box?.querySelector(`.main .pv[data-prov="${key}"]`); threadSrc = { pcId, key, pinned: true }; pv?.classList.add('pinned'); dirty = true;
    if (rule) flyTo(rule); return; }
  const v = ev.target.closest('.main .pv[data-prov]');
  if (v) { const pcId = v.closest('[data-id]').dataset.id; const same = threadSrc && threadSrc.pinned && threadSrc.pcId === pcId && threadSrc.key === v.dataset.prov;
    document.querySelectorAll('.pv.pinned').forEach(x => x.classList.remove('pinned'));
    threadSrc = same ? null : { pcId, key: v.dataset.prov, pinned: true }; if (threadSrc) v.classList.add('pinned'); dirty = true; return; }
  if (threadSrc?.pinned && !pan) { threadSrc = null; document.querySelectorAll('.pv.pinned').forEach(x => x.classList.remove('pinned')); dirty = true; }
}, true);
document.addEventListener('pointerover', ev => { const v = ev.target.closest?.('.main .pv[data-prov]'); if (v && !threadSrc?.pinned) { threadSrc = { pcId: v.closest('[data-id]').dataset.id, key: v.dataset.prov }; dirty = true; } });
document.addEventListener('pointerout', ev => { const v = ev.target.closest?.('.main .pv[data-prov]'); if (v && threadSrc && !threadSrc.pinned) { threadSrc = null; dirty = true; } });
document.addEventListener('focusin', ev => { const v = ev.target.closest?.('.main .pv[data-prov]'); if (v) { threadSrc = { pcId: v.closest('[data-id]').dataset.id, key: v.dataset.prov }; dirty = true; } });
// ---- builder and sheet actions: every control writes the choices object, then the sheet is recomputed
function getPath(o, path) { return path.split('.').reduce((a, k) => a == null ? a : a[k], o); }
function setPath(o, path, v) { const ks = path.split('.'), last = ks.pop(); const t = ks.reduce((a, k) => (a[k] = a[k] ?? {}), o); if (v === null || v === '' || (v === 0 && ks.length)) delete t[last]; else t[last] = v; }
function doAct(a) {
  if (a.dataset.act === 'finish') { endBuild(true); return; }
  if (a.dataset.act === 'newpc') { const id = newRunner(a.dataset.slot); if (id) { setTimeout(() => flyTo(`b-${id}-name`), 60); setTimeout(() => sheetEls[id]?.querySelector('input[data-act="name"]')?.focus({ preventScroll: true }), 2700); } return; }
  const pc = pcById[a.dataset.pc]; if (!pc) return;
  if (!['roll', 'rollchars', 'croll'].includes(a.dataset.act)) historyNote(`${choicesOf(pc).name || `A new ${WORDS.char}`}: ${(a.getAttribute('aria-label') || a.dataset.label || a.querySelector('b')?.textContent || a.textContent || a.dataset.act).trim().replace(/\s+/g, ' ').slice(0, 60)}`);
  const ch = choicesOf(pc), act = a.dataset.act, path = a.dataset.path;
  if (!RIG_NO_UNDO.has(act)) pushUndo();
  if (rigAct(act, a, pc, ch)) return;
  if (act === 'inc') { const v = (getPath(ch, path) ?? (path.startsWith('skills.') ? 1 : 0)) + +a.dataset.d; setPath(ch, path, Math.max(+a.dataset.min, Math.min(+a.dataset.max, v))); }
  else if (act === 'set') { const v = a.dataset.v; setPath(ch, path, getPath(ch, path) === v ? null : v); }
  else if (act === 'flag') { setPath(ch, path, getPath(ch, path) ? null : 1); }
  else if (act === 'toggle') { const arr = getPath(ch, path) || []; const v = a.dataset.v; const max = +a.dataset.max || 99;
    setPath(ch, path, arr.includes(v) ? arr.filter(x => x !== v) : (arr.length >= max ? [...arr.slice(1), v] : [...arr, v])); }
  else if (act === 'asof') { state.asof[pc.id] = +a.dataset.v; renderSheet(pc); return; }
  persist(); renderSheet(pc);
}
document.addEventListener('input', ev => {
  const i = ev.target.closest('input[data-act="name"], input[data-act="player"]'); if (!i) return; const pc = pcById[i.dataset.pc]; const ch = choicesOf(pc);
  if (i.dataset.act === 'player') { pc.player = i.value; const x = state.extra.find(e => e.id === pc.id); if (x) x.player = i.value; persist(); box_who(pc); return; }
  ch.name = i.value; persist();
  const box = sheetEls[pc.id], nm = ch.name || `New ${WORDS.char}`; box.querySelector('.nm').textContent = nm; box.querySelector('.nm').classList.toggle('empty', !ch.name); nodes[pc.id].title = nm; });
document.addEventListener('change', ev => { const s = ev.target.closest('select[data-act="wire"]'); if (!s) return; const pc = pcById[s.dataset.pc]; choicesOf(pc).wire = s.value || null; persist(); renderSheet(pc); });

// ---- the book's pages: every page is always drawn; pdf.js sharpens a page once you are close
let pdfDoc = null, pdfFailed = false;
// ---- the stencil (H, 15 Nov): the book is the reader's own copy. They download it from its maker, open it here, and it
// stays in this browser (IndexedDB); nothing about the book reaches a server. A stencil is made for one exact file: the
// copy is recognised by its SHA-256 (books/fingerprints.js, written by build.sh), and any other file is refused.
const BOOKFILE = (C.book.file || '').split('/').pop(), PRINT = (window.BOOK_PRINTS || {})[BOOKFILE] || null;
const bookStore = (() => { let db = null; const open = () => db || (db = new Promise(res => { try { const r = indexedDB.open('turnip-almanac-books', 1); r.onupgradeneeded = () => r.result.createObjectStore('files');
  r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch { res(null); } }));
  const tx = async (mode, fn) => { const d = await open(); if (!d) return null; return new Promise(res => { const q = fn(d.transaction('files', mode).objectStore('files')); q.onsuccess = () => res(q.result); q.onerror = () => res(null); }); };
  return { get: k => tx('readonly', st => st.get(k)), put: (k, v) => tx('readwrite', st => st.put(v, k)), del: k => tx('readwrite', st => st.delete(k)) }; })();
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
let copyState = PRINT ? 'none' : 'local';   // none · checking · open · wrong · local (no stencil: the developer's file)
let copyNote = '';
function renderCopyPanel() {
  const el = bk.querySelector('.copy') || bk.appendChild(Object.assign(document.createElement('div'), { className: 'copy' }));
  const getUrl = C.book.get?.url === '@self' ? `downloads/${BOOKFILE}` : C.book.get?.url;   // '@self': we host it (our own book), named as the stencil's exact file
  const get = C.book.get ? `<a class="keyb" href="${esc(getUrl)}" target="_blank" rel="noopener">1 · ${esc(C.book.get.label || 'Get the book')} ↗</a>` : '';
  const pick = `<label class="keyb primary">${get ? '2 · ' : ''}Open your copy<input type="file" accept="application/pdf,.pdf" hidden data-opencopy></label>`;
  el.innerHTML = copyState === 'open' ? `<span class="ok">✓ Your copy is open in this browser.</span><button class="keyb" data-forgetcopy>Forget it here</button>`
    : copyState === 'checking' ? `<span>Checking your copy…</span>`
    : copyState === 'local' ? '' : `<span>${copyState === 'wrong' ? `<b class="bad">${esc(copyNote)}</b>` : 'This table runs on <b>your own copy</b> of the book. It stays in your browser.'}</span>${get}${pick}`;
  bk.classList.toggle('needcopy', copyState !== 'open' && copyState !== 'local');
  if (copyState !== 'open' && copyState !== 'local') pageFrames.forEach(o => { if (!o._thumb) o.el.querySelector('.ph').innerHTML = `${o.n}<small>Open your copy<br>to see this page</small>`; });
}
async function openCopy(file) {
  if (!file) return; copyState = 'checking'; renderCopyPanel();
  const buf = await file.arrayBuffer(), h = hex(await crypto.subtle.digest('SHA-256', buf));
  if (PRINT && h !== PRINT.sha256) {
    copyState = 'wrong'; copyNote = `That file isn't the copy this table was made for (${file.name}, ${buf.byteLength.toLocaleString()} bytes; it needs ${C.book.get?.file || BOOKFILE}, ${PRINT.size.toLocaleString()} bytes). A different printing needs its own stencil.`;
    renderCopyPanel(); return false; }
  await bookStore.put(PRINT ? PRINT.sha256 : h, new Blob([buf], { type: 'application/pdf' }));
  await loadPdf(buf); historyNote(`Opened your copy of ${C.book.title}`); return true;
}
// pdf.js (320 KB from the CDN) loads only when a copy of the book is opened or kept in this browser: it used to be a
// blocking script on every table, read before anything was drawn, though most visitors never open a copy.
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
let pdfjsP = null;
function pdfjsReady() {
  if (window.pdfjsLib) return Promise.resolve(true);
  return pdfjsP || (pdfjsP = new Promise(res => { const s = document.createElement('script'); s.src = PDFJS; s.onload = () => res(!!window.pdfjsLib); s.onerror = () => { pdfjsP = null; res(false); }; document.head.appendChild(s); }));
}
async function loadPdf(buf) {
  if (!(await pdfjsReady())) { pdfFailed = true; return; }
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  pdfDoc = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise; copyState = 'open';
  pageFrames.forEach(o => { o._thumb = null; o._res = 0; o.el.querySelector('.ph').textContent = o.n; });
  renderCopyPanel(); dirty = true; cutArt();
}
// the art: the stencil marks each illustration (page + rect); it is cut from the reader's own copy, here, at runtime
const bookArt = window.__bookArt = {};   // rigs read window.__bookArt (art regions cut from the reader's copy) when they draw
async function cutArt() {
  for (const a of (C.print || []).filter(p => p.kind === 'art')) {
    try { const page = await pdfDoc.getPage(a.page), [x, y, w, h] = a.rect, k = a.use === 'map' ? Math.min(8, 4200 / w) : Math.min(4, 2400 / w), v = page.getViewport({ scale: k });   // the map is zoomed into: cut it finer
      const c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height); await page.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
      const o = document.createElement('canvas'); o.width = Math.round(w * k); o.height = Math.round(h * k); o.getContext('2d').drawImage(c, -x * k, -y * k);
      bookArt[a.id] = o.toDataURL('image/jpeg', 0.9); placeArt(a); } catch (e) { console.warn('art', a.id, e.message); }
      await new Promise(r => setTimeout(r, 40));   // one picture at a time, so a book full of art never stalls the table
  }
  if (typeof PCS !== 'undefined') PCS.forEach(pc => renderSheet(pc));   // rigs may use the art (e.g. a body's picture as the face)
}
const BOOK_PORTRAITS = {};
{ const po = portraitOf; portraitOf = (pc, S) => { const r = po(pc, S), b = BOOK_PORTRAITS[pc.id]; if (!b) return r;
    return { ...r, src: state.portraits[pc.id] ? r.src : b, options: [b, ...(r.options || []).filter(o => o !== b)] }; }; }
const artCards = {}; let artY = null;
function placeArt(a) {
  const src = bookArt[a.id];
  if (a.use === 'map' && a.id === C.mapArt) { const im = mapEl.querySelector('.mapimg'); im.src = src; im.hidden = false; mapEl.querySelector('.mapwait')?.remove(); return; }
  if (a.use === 'portrait' && !a.for) return;   // a picture the rig reads by itself (a morph's picture as the face): no card
  // a portrait from the book becomes that character's face (unless the table chose one) and joins the portrait choices
  if (a.use === 'portrait' && a.for && pcById[a.for]) { BOOK_PORTRAITS[a.for] = src; renderSheet(pcById[a.for]); renderTable?.(); return; }
  // scenes and pictures: in a strip west of the book (the quiet side), packed tight, each its own size
  if (artCards[a.id]) { artCards[a.id].querySelector('img').src = src; return; }
  const w = 1300, h = Math.round(w * a.rect[3] / a.rect[2]); if (artY == null) artY = BY;
  const e = add(world, 'card artcard bookart', -w - 160, artY, w, h + 70, `<img src="${src}" alt="${esc(a.title || 'Art from the book')}" draggable="false"><div class="cap">${esc(a.title || '')} <span>· p.${a.page}, from your copy</span></div>`);
  artCards[a.id] = e; reg(a.id + '-card', { el: e, title: `${a.title || 'Art'} · from the book`, kind: 'art', box: { x: -w - 160, y: artY, w, h: h + 70 } }); artY += h + 70 + 60;
}
(async () => {
  try {
    if (!PRINT && !(await pdfjsReady())) throw new Error('pdf.js did not load');
    if (!PRINT) { pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      pdfDoc = await pdfjsLib.getDocument(C.book.file).promise; dirty = true; cutArt(); return; }   // no stencil: the developer's own file
    const blob = await bookStore.get(PRINT.sha256);
    if (blob) { copyState = 'checking'; renderCopyPanel(); await loadPdf(await blob.arrayBuffer()); } else renderCopyPanel();
  } catch (e) { pdfFailed = true; console.warn('Book pages unavailable:', e.message); renderCopyPanel(); }
})();
document.addEventListener('change', ev => { const i = ev.target.closest?.('[data-opencopy]'); if (i) openCopy(i.files?.[0]); });
document.addEventListener('click', ev => { if (ev.target.closest?.('[data-forgetcopy]')) { bookStore.del(PRINT.sha256).then(() => location.reload()); return; }
  // a blank page asks for the copy: click it to open one
  const pf = ev.target.closest?.('.pagef'); if (pf && copyState !== 'open' && copyState !== 'local' && !pan?.moved) bk.querySelector('[data-opencopy]')?.click(); });
// drop a PDF anywhere: it is checked against this table's stencil
addEventListener('dragover', ev => { if ([...(ev.dataTransfer?.items || [])].some(i => i.type === 'application/pdf')) ev.preventDefault(); });
addEventListener('drop', ev => { const f = [...(ev.dataTransfer?.files || [])].find(f => f.type === 'application/pdf' || /\.pdf$/i.test(f.name)); if (!f) return; ev.preventDefault(); openCopy(f); flyTo(BK.id); });
// every page is always there (E1): a thumbnail first, sharpened only when it is big on screen; a few sharp pages at a time
let pagesBusy = 0;
const SHARP_MAX = matchMedia('(pointer: coarse)').matches ? 6 : 14;
function renderPage(o, width) {
  pagesBusy++; o._busy = true;
  return pdfDoc.getPage(o.n).then(page => { const v1 = page.getViewport({ scale: 1 }), v = page.getViewport({ scale: width / v1.width });
    const c = document.createElement('canvas'); c.width = Math.round(v.width); c.height = Math.round(v.height);
    return page.render({ canvasContext: c.getContext('2d'), viewport: v }).promise.then(() => { if (width <= 240) o._thumb = c; o.el.querySelector('.cv').replaceChildren(c); o._res = width; o._used = performance.now(); });
  }).catch(e => console.warn('page', o.n, e.message)).finally(() => { pagesBusy--; o._busy = false; dirty = true; });
}
// Deeper than a whole page can be drawn (H, 2 Dec: "all the way in… to the point where the B on Burning Hands is the size
// of the screen"): once the camera rests, the part of each page on screen is drawn at the screen's own resolution on a
// canvas laid over the canvas in screen space (#pagedet, above the world, under the threads and the quickbar), and
// hidden the moment the camera moves again (the page beneath is still drawn at up to PAGE_FULL px wide, so a pan shows
// it softer until the next rest). Not inside the world: a picture inside the world past ~1,500x was drawn with its top
// and left cut away (Chromium, measured 2 Dec: a fixed ~0.4 world-unit offset, whatever the clip, layer or placement).
// Cap: a detail canvas is the visible part of the page, at most DETAIL_PX pixels (4096², ~64 MB) and 8192 px a side
// (a 4K screen at 2x is ~33 MP: it is drawn a little softer rather than larger). While a page is flashing (a jump to a
// passage) its detail waits, so the highlight shows.
const PAGE_FULL = matchMedia('(pointer: coarse)').matches ? 1600 : 2400, DETAIL_PX = 4096 * 4096, DETAIL_SIDE = 8192;
var pageDet = document.createElement('div'); pageDet.id = 'pagedet'; pageDet.hidden = true; world.after(pageDet);   // var: apply() may run first
var detSig = '';
const camSig = () => cam.x + ',' + cam.y + ',' + cam.s + ',' + W() + ',' + H();
function detailHide() { if (pageDet && !pageDet.hidden) { pageDet.hidden = true; pageDet.replaceChildren(); } detSig = ''; }
function detailPass(scored, vw, vh, dpr) {
  const want = scored.filter(x => x.on && x.sw * dpr > PAGE_FULL * 1.1 && x.o._thumb);
  if (!want.length) { detailHide(); return; }
  if (busyMoving() || pagesBusy) { dirty = true; return; }
  const sig = camSig(); if (detSig === sig) return;
  if (want.some(x => x.o.el.querySelector('.hl'))) return;   // flashing: flash() asks again when it ends
  detSig = sig; renderDetails(want.map(x => x.o), dpr, sig);
}
async function renderDetails(os, dpr, sig) {
  pagesBusy++;
  try {
    const vr = vp.getBoundingClientRect(), out = [];
    for (const o of os) {
      const cv = o.el.querySelector('.cv'), r = cv.getBoundingClientRect();
      const ix0 = Math.max(r.left, vr.left), iy0 = Math.max(r.top, vr.top), ix1 = Math.min(r.right, vr.right), iy1 = Math.min(r.bottom, vr.bottom);
      if (ix1 - ix0 < 2 || iy1 - iy0 < 2) continue;
      const f = [(ix0 - r.left) / r.width, (iy0 - r.top) / r.height, (ix1 - r.left) / r.width, (iy1 - r.top) / r.height];
      const page = await pdfDoc.getPage(o.n); if (camSig() !== sig) return;
      const v1 = page.getViewport({ scale: 1 }); let k = r.width * dpr / v1.width;
      let cw = (f[2] - f[0]) * v1.width * k, ch = (f[3] - f[1]) * v1.height * k;
      const q = Math.min(1, Math.sqrt(DETAIL_PX / (cw * ch)), DETAIL_SIDE / cw, DETAIL_SIDE / ch); k *= q; cw *= q; ch *= q;
      const v0 = page.getViewport({ scale: k }), v = page.getViewport({ scale: k, offsetX: -f[0] * v0.width, offsetY: -f[1] * v0.height });
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(cw)); c.height = Math.max(1, Math.round(ch));
      c.style.cssText = `left:${ix0 - vr.left}px;top:${iy0 - vr.top}px;width:${ix1 - ix0}px;height:${iy1 - iy0}px`;
      await page.render({ canvasContext: c.getContext('2d'), viewport: v }).promise;
      if (camSig() !== sig) return;
      out.push(c); o._used = performance.now();
    }
    if (camSig() === sig) { pageDet.replaceChildren(...out); pageDet.hidden = !out.length; }
  } catch (e) { console.warn('page detail', e.message); detSig = ''; }
  finally { pagesBusy--; dirty = true; }
}
let thumbIdle = 0;
const COARSE = matchMedia('(pointer: coarse)').matches;   // a phone or tablet: smaller sharpenings, fewer kept
function pagesPass() {
  if (!pdfDoc) return;
  if (ptrs.size || fling) { dirty = true; return; }   // never render (on the main thread) under a finger or a coasting flick
  const vw = W(), vh = H(), dpr = Math.min(2, window.devicePixelRatio || 1);
  const scored = pageFrames.map(o => { const b = o.box, x0 = (b.x - cam.x) * cam.s, y0 = (b.y - cam.y) * cam.s, sw = b.w * cam.s;
    return { o, sw, on: !(x0 > vw || y0 > vh || x0 + sw < 0 || y0 + b.h * cam.s < 0) }; });
  for (const { o, sw, on } of scored.sort((a, b) => (b.on - a.on) || (b.sw - a.sw))) {
    if (pagesBusy >= 1) break;   // one at a time: drawing a page is main-thread work (parsing is in pdf.js's worker)
    if (o._busy) continue;
    // sharpen to the size it is actually shown at (in 25% steps), not a fixed jump to 2600 px
    const need = sw * dpr, step = r => Math.min(COARSE ? 1600 : 2400, Math.ceil(r / 400) * 400);
    const want = !o._thumb ? (on ? 200 : 0) : on && need > 260 ? step(need) : 0;
    if (want && (o._res || 0) < want * 0.8) renderPage(o, want);
  }
  // fill the remaining thumbnails only in idle moments, one per idle slot, never while the canvas moves
  if (pagesBusy < 1 && !thumbIdle && pageFrames.some(o => !o._thumb && !o._busy)) {
    thumbIdle = (window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 120)))(dl => { thumbIdle = 0;
      if (busyMoving() || pagesBusy || dl.timeRemaining() < 6) { dirty = true; return; }
      const o = pageFrames.find(o => !o._thumb && !o._busy); if (o) renderPage(o, 200); }, { timeout: 1500 }); }
  detailPass(scored, vw, vh, dpr);
  const sharp = scored.filter(x => (x.o._res || 0) >= 1300 && !x.on).sort((a, b) => a.o._used - b.o._used);
  const nSharp = pageFrames.filter(o => (o._res || 0) >= 1300).length;
  for (let k = 0; k < nSharp - SHARP_MAX && k < sharp.length; k++) { const o = sharp[k].o; if (o._thumb) { o.el.querySelector('.cv').replaceChildren(o._thumb); o._res = 200; } }
}
document.addEventListener('keydown', ev => {
  // only real text entry keeps the keys to itself; a slider, checkbox, colour well or button does not (H, 16 Nov:
  // "/" must always jump to the search bar, as in Turnip Works)
  const typing = ev.target.closest('textarea, select, [contenteditable="true"], [contenteditable=""], input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=color]):not([type=button]):not([type=file])');
  if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') { ev.preventDefault(); openPal(); return; }
  if (typing) { if (ev.key === 'Escape') ev.target.blur(); return; }
  if (ev.key === '/') { ev.preventDefault(); openPal(); }
  else if (ev.altKey && ev.key === 'ArrowLeft') goBack();
  else if (ev.altKey && ev.key === 'ArrowRight') goFwd();
  else if (ev.key === '0') overview();
  else if (ev.key === '+' || ev.key === '=') zoomAt(W() / 2, H() / 2, 1.4);
  else if (ev.key === '-') zoomAt(W() / 2, H() / 2, 1 / 1.4);
  else if (ev.key.startsWith('Arrow')) { const d = 120 / cam.s; if (ev.key === 'ArrowLeft') cam.x -= d; if (ev.key === 'ArrowRight') cam.x += d; if (ev.key === 'ArrowUp') cam.y -= d; if (ev.key === 'ArrowDown') cam.y += d; apply(); }
});
window.addEventListener('resize', apply);

// ------------------------------------------------------------------ start: the whole cluster
setView(viewFor(BOUNDS, 1.02));
const qinEl = document.getElementById('qin');
function qHint() { if (!qinEl) return; const long = WORDS.quickHint || 'Jump or do: a name, a skill, roll, round order…'; qinEl.placeholder = innerWidth < 640 ? 'Jump or do…' : long; }
qHint(); addEventListener('resize', qHint);
// ------------------------------------------------------------------ deep history (H, 14 Nov: "version controlled", like a
// document's edit history). Everything the table saves lives in one record; when it changes and settles, a version is
// committed to IndexedDB holding only the parts that changed, with a line saying what happened. Any version can be gone
// back to (which is itself a new version, so nothing is ever lost).
let histNotes = [];
function historyNote(t) { histNotes.push(t); }
const HIST = { vs: [], db: null, last: null, lastRaw: null, settle: null, settleT: 0 };
const HKEYS = { choices: 'characters', live: 'damage', rolls: 'rolls', notes: 'notes', log: 'the log', pockets: 'pockets', snotes: 'session notes', smeta: 'sessions', sessx: 'sessions', prepN: 'sessions',
  portraits: 'portraits', art: 'pictures', order: 'the party', removed: 'the party', rollCount: 'roll counts', extra: 'the party', done: 'builds', summons: 'summons', npcx: 'people', threadx: 'threads', pins: 'pins', foes: 'monsters' };
function histRebuild(upto = Infinity) { const o = {}; for (const v of HIST.vs) { if (v.id > upto) break; Object.assign(o, v.set); (v.del || []).forEach(k => delete o[k]); } return o; }
function histTx(mode) { return HIST.db.transaction('versions', mode).objectStore('versions'); }
(async () => {
  HIST.db = await new Promise(res => { try { const r = indexedDB.open('turnip-almanac-history', 1); r.onupgradeneeded = () => r.result.createObjectStore('versions', { keyPath: 'id', autoIncrement: true }).createIndex('k', 'k'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch { res(null); } });
  if (!HIST.db) return;
  HIST.vs = await new Promise(res => { const q = histTx('readonly').index('k').getAll(STORE_KEY); q.onsuccess = () => res(q.result.sort((a, b) => a.id - b.id)); q.onerror = () => res([]); });
  HIST.last = histRebuild(); HIST.lastRaw = JSON.stringify(HIST.last);
  try { const n = sessionStorage.getItem('turnip-almanac-histnote'); if (n) { histNotes.push(n); sessionStorage.removeItem('turnip-almanac-histnote'); } } catch {}
  renderHistory();
  if (!HIST.vs.length) { const v = { k: STORE_KEY, t: Date.now(), notes: ['Opened the campaign'], set: {}, del: [] };   // the first version: the campaign as it came
    await new Promise(res => { const q = histTx('readwrite').add(v); q.onsuccess = () => { v.id = q.result; HIST.vs.push(v); res(); }; q.onerror = res; }); HIST.lastRaw = null; renderHistory(); }
  setInterval(histTick, 1500); histTick();
})();
function histTick() {
  const raw = localStorage.getItem(STORE_KEY) || '{}', now = performance.now();
  if (raw === HIST.lastRaw) return;
  if (raw !== HIST.settle) { HIST.settle = raw; HIST.settleT = now; if (HIST.vs.length) return; }
  if (HIST.vs.length && now - HIST.settleT < 1800) return;
  let o; try { o = JSON.parse(raw); } catch { return; }
  const set = {}, del = [];
  for (const k in o) if (JSON.stringify(o[k]) !== JSON.stringify(HIST.last[k])) set[k] = o[k];
  for (const k in HIST.last) if (!(k in o)) del.push(k);
  HIST.lastRaw = raw; if (!Object.keys(set).length && !del.length) return;
  const counts = {}; histNotes.splice(0).forEach(n => counts[n] = (counts[n] || 0) + 1);
  const notes = Object.entries(counts).map(([n, c]) => c > 1 ? `${n} ×${c}` : n);
  if (!notes.length) notes.push('Changed ' + [...new Set(Object.keys(set).concat(del).map(k => HKEYS[k] || k))].join(', '));
  const v = { k: STORE_KEY, t: Date.now(), notes, set, del };
  const q = histTx('readwrite').add(v); q.onsuccess = () => { v.id = q.result; HIST.vs.push(v); HIST.last = o; renderHistory(); };
}
function histGoBack(id) {
  const v = HIST.vs.find(x => x.id === id); if (!v) return;
  localStorage.setItem(STORE_KEY, JSON.stringify(histRebuild(id))); FROZEN = true;
  try { sessionStorage.setItem('turnip-almanac-histnote', `Went back to ${new Date(v.t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`); } catch {}
  location.reload();
}
// in the left suburbs: just west of the map, where people seldom go; the past lies to the left (H, 14–15 Nov: packed tight)
const HBW = HISTW, HBH = Math.round(HBW * 1.618), HBX = -HBW - 160, HBY = Math.round(MH / 2 - HBH / 2);   // packed tight against the map, like the party on the east
label(world, 'History', HBX, HBY - 700, 560);
const histCard = add(world, 'card tablecard histcard', HBX, HBY, HBW, HBH, '');
reg('history', { el: histCard, title: 'History · every change, newest first', kind: 'table', box: { x: HBX, y: HBY, w: HBW, h: HBH } });
updateBounds();
function renderHistory() {
  const vs = HIST.vs.slice(-200).reverse(), day = t => new Date(t).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  let lastDay = '', rows = '';
  vs.forEach((v, i) => { const d = day(v.t); if (d !== lastDay) { rows += `<div class="hday">${esc(d)}</div>`; lastDay = d; }
    rows += `<div class="hrow"><span class="ht">${new Date(v.t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span><span class="hn">${v.notes.map(esc).join('<br>')}</span>${i ? `<button class="tb" data-hist="${v.id}">Go back to this</button>` : '<span class="now">now</span>'}</div>`; });
  histCard.innerHTML = `<h3>History <span class="sub3">every change, newest first</span></h3><div class="hlist scrolly">${rows || '<div class="none">Changes appear here as you make them.</div>'}</div>`;
}

// ------------------------------------------------------------------ roll counts (H, 14 Nov): every dice button keeps a tiny
// count of how often it was pressed; a build's characteristic rolls also go into the history.
const ROLLSEL = '[data-act="roll"], [data-act="rollchars"], [data-act="croll"], button.die, [data-troll]';
const rollKey = b => `${b.dataset.pc || b.closest('[data-id^="pc-"]')?.dataset.id || 'gm'}|${b.dataset.act || 'die'}|${b.dataset.label || b.dataset.skill || b.dataset.troll || b.dataset.target || ''}`;
function decorateCounts(root = document) {
  root?.querySelectorAll(ROLLSEL).forEach(b => { const n = state.rollCount[rollKey(b)] || 0; let c = b.querySelector(':scope > .rc');
    if (!n) { c?.remove(); return; } if (!c) { c = document.createElement('span'); c.className = 'rc'; b.appendChild(c); } c.textContent = n; c.title = `Pressed ${n} time${n === 1 ? '' : 's'}`; });
}
const ordinal = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
document.addEventListener('click', ev => {
  const b = ev.target.closest?.(ROLLSEL); if (!b || b.disabled) return;
  const k = rollKey(b), n = state.rollCount[k] = (state.rollCount[k] || 0) + 1, pc = pcById[b.dataset.pc];
  if (b.dataset.act === 'rollchars') { historyNote(`${choicesOf(pc).name || `A new ${WORDS.char}`} rolled characteristics (${ordinal(n)} time)`); logPush({ kind: 'note', who: pc.id, text: `rolled characteristics (${ordinal(n)} time)` }); }
  setTimeout(() => { persist(); decorateCounts(b.closest('.sheet, .card') || document); }, 0);
}, true);
{ const rs = renderSheet; renderSheet = function (pc) { rs(pc); decorateCounts(sheetEls[pc.id]); }; }
{ const rt = renderTable; renderTable = function () { rt(); decorateCounts(diceCard); }; }
decorateCounts();
document.addEventListener('click', ev => {
  const rm = ev.target.closest?.('[data-rmpc]'); if (rm) { removePc(rm.dataset.rmpc); return; }
  const h = ev.target.closest?.('[data-hist]'); if (h) histGoBack(+h.dataset.hist);
});
// ---- Options (H, 16 Nov: "we are ultimately going to need an options menu"). A small key in the quickbar; the first
// option is the look. Kept per browser.
// The looks come from the head script (window.DESK_LOOK): a table's genre brings its own (fantasy: three variants), then
// pulp and classic. The choice is kept per genre; a ?look= in the address follows the choice so the link stays true.
const LOOKS = window.DESK_LOOK?.looks || [['pulp', 'Pulp catalogue'], ['classic', 'Classic']];
const LOOK = () => window.DESK_LOOK?.current() || STYLE();
function setLook(k) { const before = STYLE();
  k = window.DESK_LOOK ? window.DESK_LOOK.apply(k) : (document.documentElement.dataset.style = k);
  try { localStorage.setItem(window.DESK_LOOK?.key || 'turnip-almanac-style', k); } catch {}
  const u = new URL(location.href); if (u.searchParams.has('look')) { u.searchParams.set('look', k); history.replaceState(history.state, '', u); }
  tuneApply(); labelsTheme(); dirty = true; if (typeof paperStart === 'function') paperStart(); if (typeof paperAll === 'function') setTimeout(paperAll, 50);
  if (STYLE() !== before) document.fonts?.ready.then(() => { PCS.forEach(renderSheet); sessionEls.forEach(x => fitCard(x.card)); renderTable(); dirty = true; }); }   // variants of one style share fonts and fits
(() => {
  const b = document.createElement('button'); b.type = 'button'; b.id = 'qopts'; b.title = 'Options'; b.setAttribute('aria-label', 'Options');
  b.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>';
  qb.insertBefore(b, qb.querySelector('kbd'));
  let m = null; const close = () => { m?.remove(); m = null; };
  b.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); });
  b.addEventListener('click', ev => { ev.stopPropagation(); if (m) return close();
    m = document.createElement('div'); m.id = 'optsmenu'; m.setAttribute('role', 'menu');
    const cur = LOOK();
    m.innerHTML = `<div class="nmh">Look</div><div class="nmseg">${LOOKS.map(([k, n]) => `<button data-look="${k}" class="${k === cur ? 'sel' : ''}" aria-pressed="${k === cur}">${n}</button>`).join('')}</div><button class="tunebtn" data-tune="1">Tune the look…</button><button class="tunebtn" data-speed="1">Speed tuner…</button><button class="tunebtn" data-twopen="1">Turnip Works table…</button><div class="nmfoot">Kept in this browser. More options will live here.</div>`;
    document.body.appendChild(m); const r = qb.getBoundingClientRect(); m.style.top = (r.bottom + 8) + 'px'; m.style.left = Math.max(12, Math.min(innerWidth - m.offsetWidth - 12, r.right - m.offsetWidth)) + 'px';
    m.addEventListener('click', e2 => { if (e2.target.closest('[data-twopen]')) { close(); openTwPanel(); return; } if (e2.target.closest('[data-tune]')) { close(); openTuner(); return; } if (e2.target.closest('[data-speed]')) { close(); openSpeed(); return; } const l = e2.target.closest('[data-look]'); if (!l) return; setLook(l.dataset.look); close(); }); });
  document.addEventListener('pointerdown', ev => { if (m && !ev.target.closest('#optsmenu, #qopts')) close(); }, true);
})();
// the chewed paper edge, made once as a mask tile (a rounded square whose rim wanders), then stretched around every card
// with a border mask: as cheap as a rounded corner. Live SVG filters cost ~0.4 s at every zoom (H, 16 Nov: froze).
// Three tiles with different wear, so neighbours differ. The tile is 240 px with 80 px corners; --corner sets the size.
const CHEW = [];
function makeChew(seed, amp) {
  const N = 240, R = 80, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  let s0 = seed; const rnd = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
  const K = 64, wob = Array.from({ length: K }, () => rnd() * 2 - 1);   // smooth noise around the rim
  const noise = t => { const x = t * K, i = Math.floor(x) % K, f = x - Math.floor(x), a = wob[i], b2 = wob[(i + 1) % K]; return a + (b2 - a) * (f * f * (3 - 2 * f)); };
  const fine = () => (rnd() - 0.5) * amp * 0.35;
  g.fillStyle = '#000'; g.beginPath();
  const P = 360, inset = amp + 2, w = N - 2 * inset, r = R - inset;
  for (let k = 0; k <= P; k++) {   // walk a rounded square; push each point in or out along its normal
    const t = k / P, per = 2 * (w - 2 * r) * 2 + 2 * Math.PI * r; let d = t * per, x, y, nx, ny; const L = w - 2 * r, q = Math.PI * r / 2;
    const seg = [[L, (u) => [inset + r + u, inset, 0, -1]], [q, (u) => { const a = -Math.PI / 2 + u / r; return [inset + w - r + Math.cos(a) * r, inset + r + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; }],
      [L, (u) => [inset + w, inset + r + u, 1, 0]], [q, (u) => { const a = u / r; return [inset + w - r + Math.cos(a) * r, inset + w - r + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; }],
      [L, (u) => [inset + w - r - u, inset + w, 0, 1]], [q, (u) => { const a = Math.PI / 2 + u / r; return [inset + r + Math.cos(a) * r, inset + w - r + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; }],
      [L, (u) => [inset, inset + w - r - u, -1, 0]], [q, (u) => { const a = Math.PI + u / r; return [inset + r + Math.cos(a) * r, inset + r + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; }]];
    for (const [len, f] of seg) { if (d <= len) { [x, y, nx, ny] = f(d); break; } d -= len; }
    const off = noise(t) * amp * 0.6 + fine(); g.lineTo(x + nx * off, y + ny * off);
  }
  g.closePath(); g.fill(); return c.toDataURL();
}
// (only the pulp look draws chewed edges: other looks never make the tiles; tuneApply makes them on a switch to pulp)
if (STYLE() === 'pulp') { [[7, 9], [131, 11], [977, 8]].forEach(([sd, amp]) => CHEW.push(makeChew(sd, amp)));
  CHEW.forEach((u, i) => document.documentElement.style.setProperty(`--chew${i + 1}`, `url(${u})`)); }

// ---- the look tuner (H, 16 Nov: "we are going to need a hand tuner"): sliders over the live canvas for the dials of the
// worn-paper look. Saved per browser; "Copy settings" puts them on the clipboard to send back.
const TUNE_KEY = 'turnip-almanac-tune', hexA = (h, a) => h + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0');
const DIALS = [   // [key, label, min, max, step, default] — wide ranges on purpose: find the edges, then come back
  ['pchew', 'Papers: edge chew (share of size)', 0, 0.2, 0.002, 0.06], ['pburnw', 'Papers: burn width (× chew)', 0, 8, 0.1, 2.4], ['pburn', 'Papers: burn darkness', 0, 1, 0.01, 0.6], ['pcorner', 'Papers: corner (share of size)', 0, 0.3, 0.005, 0.03],
  ['corner', 'Cards: corner roundness', 0, 160, 1, 26], ['chew', 'Cards: edge chew (px)', 0, 24, 0.5, 1.5], ['edgew', 'Ink rim width', 0, 16, 0.5, 7], ['edge', 'Ink rim darkness', 0, 1, 0.01, 0.45],
  ['tex', 'Paper texture strength', 0, 1, 0.01, 1], ['texsize', 'Texture scale', 100, 4000, 20, 900], ['burn', 'Cards: burned edge darkness', 0, 1, 0.01, 0.12], ['burnw', 'Cards: burned edge width', 0, 200, 2, 40],
  ['shy', 'Shadow distance (shows on the map and paper)', 0, 60, 0.5, 5], ['shblur', 'Shadow blur', 0, 80, 0.5, 12], ['shd', 'Shadow darkness', 0, 1, 0.01, 0.44],
  ['paperh', 'Paper hue', 0, 360, 1, 40], ['papers', 'Paper colour strength', 0, 100, 1, 45], ['paperl', 'Paper lightness', 20, 100, 0.5, 85],
  ['redh', 'Accent red: hue', 0, 360, 1, 8], ['reds', 'Accent red: strength', 0, 100, 1, 38], ['redl', 'Accent red: lightness', 0, 90, 1, 48],
  ['btnh', 'Button hue', 0, 360, 1, 39], ['btns', 'Button colour strength', 0, 100, 1, 68], ['btnl', 'Button lightness', 10, 95, 1, 64], ['btnr', 'Button rounding', 0, 60, 1, 16]];
const hslHex = (h, s, l) => { s /= 100; l /= 100; const f = n => { const k = (n + h / 30) % 12, c = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(c * 255).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
const hexHsl = hex => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = Math.round((h * 60 + 360) % 360);
  const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0; return [h, Math.round(s * 100), Math.round(l * 100)]; };
function tuneGet() { try { return JSON.parse(localStorage.getItem(TUNE_KEY) || '{}'); } catch { return {}; } }
function tuneApply(t = tuneGet()) {
  const r = document.documentElement.style, props = ['--corner', '--edge-c', '--edge-w', '--veil', '--tex-size', '--burn', '--burn-w', '--sh-x', '--sh-y', '--sh-blur', '--sh-c', '--ochre', '--ochre-soft', '--btn-c', '--btn-hi', '--btn-lo', '--btn-ledge', '--btn-corner', '--paper'];
  if (STYLE() !== 'pulp') { props.forEach(k => r.removeProperty(k)); return; }   // the dials belong to the worn-paper look
  const v = k => t[k] ?? DIALS.find(d => d[0] === k)[5];
  const paper = `hsl(${v('paperh')} ${v('papers')}% ${v('paperl')}%)`;
  r.setProperty('--corner', v('corner') + 'px'); r.setProperty('--edge-c', hexA('#3b2a1f', v('edge'))); r.setProperty('--edge-w', v('edgew') + 'px');
  r.setProperty('--paper', paper); r.setProperty('--veil', `hsl(${v('paperh')} ${v('papers')}% ${v('paperl')}% / ${1 - v('tex')})`);
  r.setProperty('--tex-size', v('texsize') + 'px'); r.setProperty('--burn', hexA('#8a5a20', v('burn'))); r.setProperty('--burn-w', v('burnw') + 'px');
  r.setProperty('--sh-x', (v('shy') * 0.6) + 'px'); r.setProperty('--sh-y', v('shy') + 'px'); r.setProperty('--sh-blur', v('shblur') + 'px'); r.setProperty('--sh-c', hexA('#0b0806', v('shd')));
  r.setProperty('--ochre', `hsl(${v('redh')} ${v('reds')}% ${v('redl')}%)`); r.setProperty('--ochre-soft', `hsl(${v('redh')} ${v('reds')}% ${v('redl')}% / .13)`);
  r.setProperty('--btn-c', `hsl(${v('btnh')} ${v('btns')}% ${v('btnl')}%)`); r.setProperty('--btn-hi', `hsl(${v('btnh')} ${v('btns')}% ${Math.min(97, v('btnl') + 16)}%)`); r.setProperty('--btn-lo', `hsl(${v('btnh')} ${v('btns')}% ${Math.max(5, v('btnl') - 12)}%)`);
  r.setProperty('--btn-ledge', `hsl(${v('btnh')} ${Math.min(100, v('btns') + 10)}% ${Math.max(4, v('btnl') - 34)}%)`); r.setProperty('--btn-corner', v('btnr') + 'px');
  if (['pchew', 'pburnw', 'pburn', 'pcorner'].some(k => tuneApply['_' + k] !== v(k))) { ['pchew', 'pburnw', 'pburn', 'pcorner'].forEach(k => tuneApply['_' + k] = v(k)); if (typeof paperAll === 'function') paperAll(); }
  const chewKey = v('chew') + ':' + v('corner');
  if (STYLE() === 'pulp' && tuneApply._chew !== chewKey) { tuneApply._chew = chewKey; const k = 80 / Math.max(6, v('corner'));   // world px → tile px
    [[7, 1], [131, 1.25], [977, .85]].forEach(([sd, f], i) => r.setProperty(`--chew${i + 1}`, `url(${makeChew(sd, Math.min(36, v('chew') * f * k))})`)); }
}
function openTuner() {
  document.querySelector('#tuner')?.remove(); const t = tuneGet(), p = document.createElement('div'); p.id = 'tuner';
  p.innerHTML = `<div class="th"><b>Tune the look</b><span>${esc(LOOKS.find(l => l[0] === LOOK())?.[1] || '')}</span><button data-tx="close" aria-label="Close">✕</button></div>
    <div class="tlooks">${LOOKS.map(([k, n]) => `<button data-tlook="${k}" class="${k === LOOK() ? 'sel' : ''}" aria-pressed="${k === LOOK()}">${esc(n)}</button>`).join('')}</div>
    ${STYLE() === 'pulp' ? '' : '<div class="tnote">The dials below tune the pulp look; pick a look above to compare.</div>'}
    <div class="tbody"><label class="pick"><span>Accent red (pick it)</span><input type="color" data-pick="red" value="${hslHex(t.redh ?? 8, t.reds ?? 38, t.redl ?? 48)}"></label>${DIALS.map(([k, n, lo, hi, st, def]) => `<label><span>${n}</span><input type="range" min="${lo}" max="${hi}" step="${st}" value="${t[k] ?? def}" data-dial="${k}"><output>${t[k] ?? def}</output></label>`).join('')}</div>
    <div class="tf"><button data-tx="copy">Copy settings</button><button data-tx="reset">Reset</button></div>`;
  document.body.appendChild(p);
  p.addEventListener('input', ev => {
    const pk = ev.target.closest('[data-pick]'); if (pk) { const [h, s2, l] = hexHsl(pk.value), t2 = tuneGet(); Object.assign(t2, { redh: h, reds: s2, redl: l });
      ['redh', 'reds', 'redl'].forEach((k, j) => { const i = p.querySelector(`[data-dial="${k}"]`); i.value = [h, s2, l][j]; i.nextElementSibling.textContent = i.value; });
      try { localStorage.setItem(TUNE_KEY, JSON.stringify(t2)); } catch {} tuneApply(t2); return; }
    const i = ev.target.closest('[data-dial]'); if (!i) return; const t2 = tuneGet(); t2[i.dataset.dial] = +i.value; i.nextElementSibling.textContent = i.value;
    try { localStorage.setItem(TUNE_KEY, JSON.stringify(t2)); } catch {} tuneApply(t2); });
  p.addEventListener('click', ev => { const tl = ev.target.closest('[data-tlook]'); if (tl) { setLook(tl.dataset.tlook); openTuner(); return; }
    const b = ev.target.closest('[data-tx]'); if (!b) return;
    if (b.dataset.tx === 'close') p.remove();
    if (b.dataset.tx === 'reset') { try { localStorage.removeItem(TUNE_KEY); } catch {} tuneApply({}); openTuner(); }
    if (b.dataset.tx === 'copy') { const txt = JSON.stringify({ look: STYLE(), ...tuneGet() }); navigator.clipboard?.writeText(txt).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Select and copy below'; p.querySelector('.tf').insertAdjacentHTML('beforeend', `<textarea readonly>${esc(txt)}</textarea>`); }); } });
}
tuneApply();
// ---- the desk sheet (H, 16 Nov): the chewed and burnt edge belongs "between the paper and the brown desktop", huge,
// "at the scale of all the way zoomed out", with margin. One sheet of paper under the whole table; its outline and
// burn are drawn once as two images sized to the layout (mask + burn), so zooming costs nothing extra.
function deskOutline(w, h, R, A, seed, inset = 0) {   // points around a rounded rectangle, each pushed in or out by layered noise
  let s0 = seed; const rnd = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
  const oct = [[9, 0.55], [37, 0.3], [140, 0.15]].map(([K, a]) => [K, a, Array.from({ length: K }, () => rnd() * 2 - 1)]);
  const noise = t => oct.reduce((sum, [K, a, wob]) => { const x = t * K, i = Math.floor(x) % K, f = x - Math.floor(x), p = wob[i], q = wob[(i + 1) % K]; return sum + a * (p + (q - p) * f * f * (3 - 2 * f)); }, 0);
  const r = Math.min(R, w / 2 - A, h / 2 - A), m = A * 0.45, L1 = w - 2 * m - 2 * r, L2 = h - 2 * m - 2 * r, q = Math.PI * r / 2, per = 2 * L1 + 2 * L2 + 4 * q, N = 1600, pts = [];
  const arc = (cx, cy, a0) => u => { const a = a0 + u / r; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; };
  const seg = [[L1, u => [m + r + u, m, 0, -1]], [q, arc(w - m - r, m + r, -Math.PI / 2)], [L2, u => [w - m, m + r + u, 1, 0]], [q, arc(w - m - r, h - m - r, 0)],
    [L1, u => [w - m - r - u, h - m, 0, 1]], [q, arc(m + r, h - m - r, Math.PI / 2)], [L2, u => [m, h - m - r - u, -1, 0]], [q, arc(m + r, m + r, Math.PI)]];
  for (let k = 0; k < N; k++) { let d = k / N * per, P; for (const [len, f] of seg) { if (d <= len) { P = f(d); break; } d -= len; } P = P || seg[0][1](0);
    const off = Math.min(m, noise(k / N) * A * 0.75 + (rnd() - 0.5) * A * 0.25) - inset; pts.push([P[0] + P[2] * off, P[1] + P[3] * off]); }   // never past the box
  return pts;
}
// ---- each section is its own paper (H, 17 Nov: "the individual highlighted sections, like characters, play sheets,
// the map or the history, are what is a piece of paper, and that's where you need the large edges … and behind that the
// actual table, dark brown"). Every major paper gets its own chewed outline and burnt rim, scaled to its size so they read
// zoomed all the way out, drawn once as two images sized to that paper (redrawn only if it changes size).
var PAPER_SEL = '.sheet, .map, .bk, .chapblk:not(.shellmeasure), .card:not(.entry), .pockettab, .inbox', paperDone = new WeakMap(), paperQ = new Set(), paperT = 0;   // var: the tuner may call in during load
function paperize(el) {
  if (STYLE() !== 'pulp' || !el.isConnected) return; const w = el.offsetWidth, h = el.offsetHeight; if (w < 60 || h < 60) return;
  const t = tuneGet(), dv = k => t[k] ?? DIALS.find(d => d[0] === k)[5];
  const key = [w, h, dv('pchew'), dv('pburnw'), dv('pburn'), dv('pcorner'), el.className].join(':'); if (paperDone.get(el) === key) return; paperDone.set(el, key);
  // how big the tear is for this kind of paper: the map and the book carry the big ragged look; sheets and cards hold
  // text near their edges, so theirs are smaller. Papers that let things show past their box (sheets, the book, its
  // chapters) put their paper a little beyond it, so the tear happens outside the content.
  const kind = el.classList.contains('map') || el.classList.contains('bk') ? 1 : el.classList.contains('chapblk') ? 0.8 : el.classList.contains('sheet') ? 0.6 : 0.45;
  const m = Math.min(w, h), A = Math.min(dv('pchew') * m * kind, 420), B = A * dv('pburnw'), R = Math.max(8, dv('pcorner') * m);
  const out = !el.classList.contains('map') && getComputedStyle(el).overflow === 'visible' ? Math.min(30, A * 0.8) : 0;
  el.style.setProperty('--pout', out + 'px');
  const ww = w + 2 * out, hh = h + 2 * out, k = 900 / Math.max(ww, hh), W = Math.max(8, Math.round(ww * k)), H = Math.max(8, Math.round(hh * k));
  let seed = 7; for (const ch of (el.dataset.id || el.className || 'p') + w + h) seed = (seed * 31 + ch.charCodeAt(0)) % 2147483647;
  const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const outer = deskOutline(W, H, R * k, Math.max(1, A * k), seed + 1);
  const mk = document.createElement('canvas'); mk.width = W; mk.height = H; const g = mk.getContext('2d'); g.fillStyle = '#000'; path(g, outer); g.fill();
  const bk = document.createElement('canvas'); bk.width = W; bk.height = H; const b = bk.getContext('2d');
  b.fillStyle = `rgba(70, 38, 12, ${dv('pburn')})`; path(b, outer); b.fill();
  b.globalCompositeOperation = 'destination-out'; b.filter = `blur(${Math.max(1, B * k * 0.45)}px)`; b.fillStyle = '#000'; path(b, deskOutline(W, H, R * k, Math.max(1, A * k), seed + 1, B * k)); b.fill();
  el.style.setProperty('--pmask', `url(${mk.toDataURL()})`); el.style.setProperty('--pburn', `url(${bk.toDataURL()})`); el.classList.add('paper');
}
function paperAll() { if (!PAPER_SEL) return; document.querySelectorAll(PAPER_SEL).forEach(e => paperQ.add(e)); clearTimeout(paperT); paperT = setTimeout(paperFlush, 60); }
function paperFlush() { const t0 = performance.now(); for (const e of paperQ) { paperQ.delete(e); paperize(e); if (performance.now() - t0 > 30) { paperT = setTimeout(paperFlush, 30); return; } } }
var paperRO = new ResizeObserver(es => { es.forEach(x => paperQ.add(x.target)); clearTimeout(paperT); paperT = setTimeout(paperFlush, 120); });
function paperWatch() { document.querySelectorAll(PAPER_SEL).forEach(e => { if (!e._pw) { e._pw = 1; paperRO.observe(e); } }); paperAll(); }
// (only the pulp look draws these papers: other looks start watching on a switch to pulp, see setLook)
const paperMO = new MutationObserver(() => { clearTimeout(paperWatch._t); paperWatch._t = setTimeout(paperWatch, 300); });
function paperStart() { if (paperStart.on || STYLE() !== 'pulp') return; paperStart.on = true; paperWatch(); paperMO.observe(world, { childList: true }); }
paperStart();
// ---- controls one zoom level deeper (H, 20 Nov): a card's visibility menu lives on the card, drawn small under an icon.
// The icon fades as you zoom in on it, the way headline labels do, and then the menu is what you are looking at (nothing
// appears or vanishes: E1). Clicking the icon flies you in. Pointer software by design: no keyboard or screen-reader path.
const VIS_SEL = '.sheet, .scard, .pcard, .bookart, .artcard:not(.bookart)';
const VIS_MODES = [['all', 'Everyone', 'eye'], ['gm', 'GM only', 'eyeoff'], ['me', 'Only me', 'person'], ['some', 'Some players', 'people']];
const VIS_ICON = { eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 5.4-1.6"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>', people: '<circle cx="9" cy="8" r="3.4"/><circle cx="17" cy="9" r="2.6"/><path d="M2.5 20c1.2-3.6 3.7-5.4 6.5-5.4s5.3 1.8 6.5 5.4M15.5 14.8c2.5 0 4.5 1.6 5.5 4.6"/>' };
const knobs = new Set();
const visOf = id => state.vis[id] || { mode: 'all', who: [] };
function knobHtml(id) {
  const v = visOf(id), m = VIS_MODES.find(x => x[0] === v.mode) || VIS_MODES[0];
  return `<div class="visicon" data-visfly="${id}" title="Who can see this (click to open)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${VIS_ICON[m[2]]}</svg></div>
    <div class="vispanel"><b>Who can see this</b>${VIS_MODES.map(([k, n, ic]) => `<button class="${k === v.mode ? 'sel' : ''}" data-vis="${k}" data-vt="${id}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${VIS_ICON[ic]}</svg>${n}</button>`).join('')}
    <div class="viswho">${PCS.map(pc => `<button class="${v.mode === 'some' && v.who.includes(pc.id) ? 'sel' : ''}" data-viswho="${pc.id}" data-vt="${id}">${esc(choicesOf(pc).name || WORDS.Char)}</button>`).join('')}</div>
    <i>Kept with the card; enforced once more than one seat joins.</i></div>`;
}
function attachKnob(el) {
  const id = el.dataset.id || el.querySelector?.('[data-id]')?.dataset.id; if (!id || el.querySelector(':scope > .visknob')) return;
  const w = el.offsetWidth, h = el.offsetHeight; if (!w || !h) return;
  const S = Math.round(Math.max(36, Math.min(150, Math.min(w, h) * 0.085)));
  const k = document.createElement('div'); k.className = 'visknob'; k.dataset.vid = id; k.style.width = k.style.height = S + 'px';
  k.style.setProperty('--vk', S / 300); k.innerHTML = knobHtml(id); el.appendChild(k); knobs.add(k);
  el.classList.toggle('vis-private', visOf(id).mode !== 'all');
}
function knobsAll() { document.querySelectorAll(VIS_SEL).forEach(e => { attachKnob(e); if (!e._kw) { e._kw = 1; knobMO.observe(e, { childList: true }); } }); dirty = true; }
// the icon's fade, by its size on screen: whole until ~110 px, gone by ~220 px; past that the menu is what you see
function knobsPass() {
  for (const k of knobs) { if (!k.isConnected) { knobs.delete(k); continue; }
    const on = k.offsetWidth * (k.closest('.chapblk') ? 1 : 1) * cam.s, ic = k.firstElementChild, o = on <= 110 ? 1 : on >= 220 ? 0 : 1 - (on - 110) / 110;
    if (k._o !== o) { ic.style.opacity = o.toFixed(2); ic.style.pointerEvents = o > 0.3 ? 'auto' : 'none'; ic.style.visibility = o < 0.01 ? 'hidden' : ''; k._o = o; } }
}
// A card's knob goes when the card is redrawn (its contents replaced) and comes back 200 ms later. Watched: the world's own
// children (a new card) and each card's own children (a redraw), not the whole world's subtree, which fired on every
// change anywhere inside the book (each stat card drawn: a 23 ms pass at 4x CPU).
const knobMO = new MutationObserver(() => { clearTimeout(knobsAll._t); knobsAll._t = setTimeout(knobsAll, 200); });
knobMO.observe(world, { childList: true });
setTimeout(knobsAll, 300);
document.addEventListener('click', ev => {
  const f = ev.target.closest?.('[data-visfly]'); if (f) { ev.stopPropagation(); const k = f.parentElement, r = k.getBoundingClientRect(); const b = { x: cam.x + r.left / cam.s, y: cam.y + r.top / cam.s, w: r.width / cam.s, h: r.height / cam.s }; flyToView(viewFor({ x: b.x - b.w * 0.15, y: b.y - b.w * 0.15, w: b.w * 1.3, h: b.h * 1.3 }, 1)); return; }
  const v = ev.target.closest?.('[data-vis], [data-viswho]'); if (!v) return; ev.stopPropagation();
  const id = v.dataset.vt, cur = visOf(id);
  if (v.dataset.vis) state.vis[id] = { mode: v.dataset.vis, who: cur.who || [] };
  else { const w = new Set(cur.who || []); w.has(v.dataset.viswho) ? w.delete(v.dataset.viswho) : w.add(v.dataset.viswho); state.vis[id] = { mode: 'some', who: [...w] }; }
  historyNote(`Visibility of ${nodes[id]?.title || id}: ${VIS_MODES.find(x => x[0] === state.vis[id].mode)[1]}`); persist();
  document.querySelectorAll(`.visknob[data-vid="${id}"]`).forEach(k => { k.innerHTML = knobHtml(id); k._o = null; k.parentElement.classList.toggle('vis-private', state.vis[id].mode !== 'all'); }); dirty = true;
}, true);
// live shells (see liveShells): the rulebook's slips and class cards, and the character sheets outside their builders
{ const book = [...world.querySelectorAll('.entry:not(.bookcard)')];
  // (a slip's title reads from ~40 px; a class card's level table shows its columns from ~30)
  // A slip's shell keeps its title and picture as they are and draws its text and page tab as a run of lines and a tab,
  // in the same boxes (a slip is simple and there are ~1,600: a measured painting of each took ~7 ms at 4x CPU to put in)
  freezeKind({ name: 'slip', items: () => book, box: e => nodes[e.dataset.id]?.box, inPx: 40, outPx: 22,
    shell: e => [...e.children].map(c => c.tagName === 'IMG' || c.tagName === 'H3' ? c.outerHTML
      : c.offsetHeight && (c.classList.contains('t') || c.classList.contains('pg')) ? `<div class="${c.classList.contains('t') ? 'lslip' : 'lslip-pg'}" style="left:${c.offsetLeft}px;top:${c.offsetTop}px;width:${c.offsetWidth}px;height:${c.offsetHeight}px"></div>` : '').join('') });
  const cls = [...world.querySelectorAll('.classcard')];
  freezeKind({ name: 'class card', items: () => cls.filter(c => c._fit), box: e => nodes[e.dataset.id]?.box, inPx: 30, outPx: 16, bigAt: 0.05 });
  freezeKind({ name: 'sheet', items: () => PCS.map(pc => sheetEls[pc.id]).filter(Boolean), box: e => nodes[e.dataset.id]?.box, inPx: 300, outPx: 170, bigAt: 0.012,
    root: e => e.querySelector(':scope > .main'), pinned: e => state.build?.pc === e.dataset.id || threadSrc?.pcId === e.dataset.id, after: e => fitSections(e) }); }
// ---- the speed tuner (dev build, H, 3 Dec 2026: "Let's get a tuner up in here … dials for how aggressively we drop page
// elements, and maybe a tick or two for fix 2 & 3, and let me fiddle with the dial and figure out what feels right").
// Settings live in SPEED (top of this file, saved under SPEED_KEY). What each part does:
//   live shells: one dial for the on-screen size at which things become full (stat cards are the reference; every kind
//     keeps its own proportion to it), one for the size past which they still become full under a gesture, one for how far
//     beyond the screen counts as near, and two for the quiet-moment sweep that puts far things back to shells
//   plain far-away cards (fix 2): below a slip's on-screen size, cards and slips drop their shadows, their own parchment
//     textures and their thin borders; their colour becomes their colour under the texture's average (computed), so at
//     that size they look the same; the sections behind them keep their one texture
//   regions as one picture (fix 3, prototype): far enough out, the book (and, ticked, each sheet, session card, people
//     card and the map) hides its insides (content-visibility: hidden) and shows one <canvas> drawn from the live layout:
//     its papers' fills, its painted shells' shapes, its pictures and its text (real text where it is readable at that
//     scale, a bar where it is not). Redrawn when its content changes.
//   sharp at rest (the notes-1202 blur fix, restWorld) and the camera's carrier (held animation or plain transform)
let speedKindsN = -1;
const KIND_REF = 90;   // the stat card's own inPx: the dial is stated in stat-card pixels
function speedKinds() { speedKindsN = LS.length;
  for (const K of LS) { if (!K._base) K._base = { inPx: K.inPx, outPx: K.outPx, busyPx: K.busyPx, prepPx: K.prepPx };
    const f = SPEED.fullAt / KIND_REF, g = SPEED.busyAt / 260, b = K._base;
    K.inPx = b.inPx * f; K.outPx = b.outPx * f; K.busyPx = Math.max(K.inPx, b.busyPx * g); if (b.prepPx != null) K.prepPx = Math.min(b.prepPx * f, K.inPx); } }
function speedSave() { const o = {}; for (const k in SPEED_DEF) if (SPEED[k] !== SPEED_DEF[k]) o[k] = SPEED[k]; try { localStorage.setItem(SPEED_KEY, JSON.stringify(o)); } catch {} }
function speedApply() { speedKinds(); speedHud(); if (worldT) setWorldTransform(worldT);
  picRoots(); for (const R of picEls) if (R._picCv && R._picRes !== picRes(R)) R._picDrawn = false; dirty = true; }

// -- the live readout: frame times over the last ~2 s from requestAnimationFrame, the text redrawn 4 times a second
let hudEl = null, hudRaf = 0, hudT = 0, hudLast = 0; const hudFr = [];
// -- drag lag (H, 3 Dec: "I'm able to get my mouse to outrun the drag"): how far the table trails the hand. At each frame
// of a drag: ms = the frame's time minus the hardware time of the newest pointer event that frame shows (a busy page
// shows old events: they wait in the queue), px = the hand's speed over the last few events times that. Cheap: a few
// numbers per event and per frame of a drag, nothing at rest. almanac.lag() gives the last drag's p50/p95;
// almanac.lagTrace(true) also records, per frame, where the grabbed point is on screen.
const LAG = { on: false, ev: [], fr: [], cur: null, last: null, trace: null, wx: 0, wy: 0 };
window.addEventListener('pointermove', ev => { if (!pan || !pan.moved) return; LAG.ev.push([ev.timeStamp, ev.clientX, ev.clientY]); if (LAG.ev.length > 8) LAG.ev.shift();
  if (!LAG.on) { LAG.on = true; LAG.fr = []; LAG.wx = pan.cx + pan.sx / cam.s; LAG.wy = pan.cy + pan.sy / cam.s; requestAnimationFrame(lagTick); } }, { capture: true, passive: true });
function lagTick(now) {
  if (!pan || !pan.moved) { LAG.on = false; LAG.ev = []; LAG.cur = null; if (LAG.fr.length) { const q = (i, p) => { const v = LAG.fr.map(f => f[i]).sort((a, b) => a - b); return v[Math.min(v.length - 1, Math.floor(p * (v.length - 1) + 0.5))]; };
      LAG.last = { ms50: q(0, 0.5), ms95: q(0, 0.95), px50: q(1, 0.5), px95: q(1, 0.95), n: LAG.fr.length }; } return; }
  const e = LAG.ev, a = e[0], b = e[e.length - 1];
  if (b[0] === LAG.seen) { LAG.cur = [0, 0]; requestAnimationFrame(lagTick); return; }   // no new event since the last frame: the hand is still, nothing trails
  LAG.seen = b[0]; const ms = Math.max(0, now - b[0]), sp = b[0] > a[0] ? Math.hypot(b[1] - a[1], b[2] - a[2]) / (b[0] - a[0]) : 0;
  LAG.cur = [ms, sp * ms]; if (LAG.fr.length < 3000) LAG.fr.push(LAG.cur);
  if (LAG.trace) LAG.trace.push([performance.timeOrigin + now, (LAG.wx - cam.x) * cam.s, (LAG.wy - cam.y) * cam.s]);
  requestAnimationFrame(lagTick); }
const lagP95 = () => { const v = LAG.fr.map(f => f[0]).sort((a, b) => a - b), w = LAG.fr.map(f => f[1]).sort((a, b) => a - b), i = Math.floor(0.95 * (v.length - 1) + 0.5); return v.length ? [v[i], w[i]] : [0, 0]; };
function speedHud() {
  if (!SPEED.hud) { hudEl?.remove(); hudEl = null; cancelAnimationFrame(hudRaf); hudRaf = 0; return; }
  if (!hudEl) { hudEl = document.createElement('div'); hudEl.id = 'speedhud'; hudEl.title = 'Speed readout (speed tuner); click to open the tuner'; document.body.appendChild(hudEl);
    hudEl.addEventListener('click', () => openSpeed()); }
  if (!hudRaf) { const tick = now => { if (hudLast) { hudFr.push([now, now - hudLast]); while (hudFr.length && now - hudFr[0][0] > 2000) hudFr.shift(); } hudLast = now;
      if (now - hudT > 250) { hudT = now; hudText(); } hudRaf = requestAnimationFrame(tick); }; hudRaf = requestAnimationFrame(tick); }
}
let hudCount = [0, 0], hudCountT = 0; const allEls = document.getElementsByTagName('*');
function hudText() {
  const d = hudFr.map(x => x[1]).sort((a, b) => a - b), q = p => d.length ? d[Math.min(d.length - 1, Math.floor(p * (d.length - 1) + 0.5))] : 0;
  const vs = d.length ? Math.max(6.9, Math.min(16.7, d[0])) : 16.7, dropped = d.reduce((t, x) => t + Math.max(0, Math.round(x / Math.max(vs, 6.9)) - 1), 0);
  const now = performance.now(); if (now - hudCountT > 1000) { hudCountT = now; let f = 0, sh = 0, pic = 0;
    for (const K of LS) for (const el of K.items()) { if (el._picR === undefined) el._picR = el.closest('.picroot'); if (el._picR?._picOn) { pic++; continue; } K.isShell(el) ? sh++ : f++; } hudCount = [f, sh, pic]; }
  const pics = picEls.filter(R => R._picOn).length, lp = LAG.cur ? lagP95() : null;
  const lag = LAG.cur ? `drag lag ${LAG.cur[0].toFixed(0)} ms ${LAG.cur[1].toFixed(0)} px (p95 ${lp[0].toFixed(0)} ms ${lp[1].toFixed(0)} px) · ` : LAG.last ? `last drag lag p95 ${LAG.last.ms95.toFixed(0)} ms ${LAG.last.px95.toFixed(0)} px · ` : '';
  hudEl.textContent = `${lag}frame ${q(0.5).toFixed(1)} / p95 ${q(0.95).toFixed(1)} ms · dropped ${dropped}/${d.length + dropped} · DOM ${allEls.length.toLocaleString()} · full ${hudCount[0]} · shells ${hudCount[1].toLocaleString()}${hudCount[2] ? ` · in pictures ${hudCount[2].toLocaleString()}` : ''} · ${(1 / cam.s).toFixed(cam.s > 1 ? 3 : 1)} units/px${pics ? ` · pictures ${pics}` : ''}${world._plain ? ' · plain' : ''}`;
}

// -- fix 2: plain far-away cards
const PLAIN_SEL = ['.chapblk .entry:not(.statcard):not(.classcard)', '.statcard', '.classcard', '.pagef', '.card:not(.entry)', '.sheet', '.inbox', '.pockettab', '.bstep', '.builder'];
let plainCss = null, plainRef = 0, texMean = null;
// (the class goes on the world's own children, never on the book while it is drawn as a picture far away: a class on
// #world restyled all ~20,000 elements at the crossing, a ~0.5 s stall mid-zoom at 4x CPU)
function plainSet(on) { const key = on + ':' + SPEED.pic; if (world._plainK === key && world.childElementCount === world._plainN) return; world._plainK = key; world._plainN = world.childElementCount; world._plain = on;
  for (const c of world.children) { const v = on && !(SPEED.pic && c.classList.contains('bk')); if (c.classList.contains('plainfar') !== v) c.classList.toggle('plainfar', v); } }
function texMeanOf(cb) {   // the average colour of the parchment texture (a multiplier per channel), measured once
  if (texMean) return cb(texMean); const m = /url\(["']?([^"')]+)["']?\)/.exec(getComputedStyle(document.documentElement).getPropertyValue('--parch-tex') || '');
  if (!m) { texMean = [1, 1, 1]; return cb(texMean); }
  const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 64, 64);
      const px = g.getImageData(0, 0, 64, 64).data; let r = 0, gg = 0, b = 0; for (let i = 0; i < px.length; i += 4) { r += px[i]; gg += px[i + 1]; b += px[i + 2]; } const n = px.length / 4;
      texMean = [r / n / 255, gg / n / 255, b / n / 255]; } catch { texMean = [1, 1, 1]; } cb(texMean); };
  im.onerror = () => { texMean = [1, 1, 1]; cb(texMean); }; im.src = m[1]; }
const spRgb = s => { s = s || ''; const c = /color\(srgb ([^)]+)\)/.exec(s); if (c) { const v = c[1].split(/[ /]+/).filter(Boolean).map(Number); return v.length >= 3 ? [Math.round(v[0] * 255), Math.round(v[1] * 255), Math.round(v[2] * 255), v[3] ?? 1] : null; }
  const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return v.length >= 3 ? [v[0], v[1], v[2], v[3] ?? 1] : null; };
// a face's colour: its background colour, else (a gradient face, a key) its gradient's visible stops averaged
const faceRgb = cs => { const b = spRgb(cs.backgroundColor); if (b && b[3] > 0.05) return b; const im = cs.backgroundImage || ''; if (!im.includes('gradient') || im.includes('url(') || !/^(auto|auto auto|100% 100%)$/.test(cs.backgroundSize)) return null;   // (a drawn rule, a small sized gradient, is not a face)
  const st = [...im.matchAll(/rgba?\([^)]+\)|color\(srgb [^)]+\)/g)].map(m => spRgb(m[0])).filter(v => v && v[3] > 0.05); if (!st.length) return null;
  return [0, 1, 2].map(i => Math.round(st.reduce((t, c) => t + c[i], 0) / st.length)).concat(1); };
function plainBuild() {
  texMeanOf(tm => { const rules = [];
    for (const sel of PLAIN_SEL) { const e = world.querySelector(sel); if (!e) continue; const cs = getComputedStyle(e);
      const tex = /url\(/.test(cs.backgroundImage) && /multiply/.test(cs.backgroundBlendMode), mean = `rgb(${tm.map(v => Math.round(v * 255)).join(',')})`;
      const thin = ['Top', 'Right', 'Bottom', 'Left'].every(s2 => parseFloat(cs['border' + s2 + 'Width']) <= 2);
      // (the texture becomes one flat layer of its average colour, multiplied as before: each card keeps its own colour)
      rules.push(`#world > .plainfar :is(${sel}), #world > .plainfar:is(${sel}) { box-shadow: none !important; ${tex ? `background-image: linear-gradient(${mean}, ${mean}) !important; background-size: auto !important; background-blend-mode: multiply !important;` : 'background-image: none !important;'}${thin ? ' border-color: transparent !important;' : ''} }`); }
    if (!plainCss) { plainCss = document.createElement('style'); plainCss.id = 'plainfar-css'; document.head.appendChild(plainCss); }
    plainCss.textContent = rules.join('\n'); plainCss._look = document.documentElement.dataset.style + ':' + document.documentElement.dataset.variant; dirty = true; });
  const ws = [...world.querySelectorAll('.chapblk .entry:not(.statcard):not(.classcard)')].map(e => e.offsetWidth).filter(Boolean).sort((a, b) => a - b);
  plainRef = ws.length ? ws[ws.length >> 1] : 300;
}

// -- fix 3: regions drawn as one picture
let picEls = [], picRootsOk = false;
const PIC_MORE = '.sheet, .card.scard, .card.pcard, .map';
function picRoots() { const L = [...world.querySelectorAll(':scope > .bk')]; if (SPEED.picMore) L.push(...world.querySelectorAll(`:scope > :is(${PIC_MORE})`));
  for (const R of picEls) if (!L.includes(R)) picOff(R, true);
  for (const R of L) if (!R.classList.contains('picroot')) { R.classList.add('picroot'); R._picDirty = true;
    R._picMO = new MutationObserver(ms => { if (ms.every(m => m.target === R._picCv || inShell(m.target, R))) return; clearTimeout(R._picMT); R._picMT = setTimeout(() => { R._picDirty = true; picRebuild(R); }, 1500); });
    R._picMO.observe(R, { childList: true, subtree: true, characterData: true }); }
  picEls = L; picRootsOk = true;
  for (const K of LS) for (const el of K.items()) el._picR = undefined; }
const inShell = (t, R) => { for (let x = t; x && x !== R; x = x.parentElement) if (x._lsKind || x.classList?.contains('regpic')) return true; return false; };
const picRes = R => { const s = Math.min(1, Math.min(4096, SPEED.picAt * Math.max(1, devicePixelRatio || 1)) / Math.max(R.offsetWidth, R.offsetHeight * 1)); return Math.round(s * 1e4) / 1e4; };
// the model: what is drawn, in the region's own pixels, read from the live layout (only while it is drawn as DOM)
function picModel(R, readS = null) {
  const rr = R.getBoundingClientRect(), k = rr.width / (R.offsetWidth || 1) || 1, ox = R.clientLeft, oy = R.clientTop, ops = [], tm = texMean || [0.93, 0.9, 0.84];
  const at = r => [(r.left - rr.left) / k - ox, (r.top - rr.top) / k - oy, r.width / k, r.height / k];
  const col = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${+((c[3] ?? 1) * a).toFixed(3)})`;
  const csK = new Map(); const csOf = e => { const key = e.tagName + '|' + e.className + '|' + (e.getAttribute('style') || '').length; let v = csK.get(key);
    if (!v) { const cs = getComputedStyle(e); v = { bg: faceRgb(cs), tex: /url\(/.test(cs.backgroundImage) && /multiply/.test(cs.backgroundBlendMode), grad: cs.backgroundImage.includes('gradient') ? cs.backgroundImage : '',
      color: spRgb(cs.color), font: `${cs.fontStyle} ${cs.fontWeight} {S}px ${cs.fontFamily}`, fs: parseFloat(cs.fontSize), tt: cs.textTransform, vis: cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.02, rad: parseFloat(cs.borderTopLeftRadius) || 0,
      bl: parseFloat(cs.borderLeftWidth) > 2 && cs.borderLeftStyle !== 'none' ? [parseFloat(cs.borderLeftWidth), spRgb(cs.borderLeftColor)] : null }; csK.set(key, v); } return v; };
  const walk = document.createTreeWalker(R, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.nodeType === 3) { const t = n.data.replace(/\s+/g, ' ').trim(); if (!t) continue; const e = n.parentElement, v = csOf(e); if (!v.vis || !v.color || v.color[3] < 0.05) continue;
      const rg = document.createRange(); rg.selectNodeContents(n); const rs = [...rg.getClientRects()].filter(r => r.width > 0.3);
      if (!rs.length) continue; const sc = (e.getBoundingClientRect().width / (e.offsetWidth || 1)) / k || 1, fs = v.fs * sc;
      if (rs.length === 1) { const [x, y, w, h] = at(rs[0]); ops.push({ t: 'x', x, y, w, h, s: v.tt === 'uppercase' ? t.toUpperCase() : t, font: v.font, fs, c: col(v.color) }); }
      else if (fs * (readS ?? picRes(R)) >= 3.5) {   // readable and wrapped: its lines, word by word
        const ln = []; for (const m of n.data.matchAll(/\S+/g)) { rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const r = rg.getClientRects()[0]; if (!r) continue;
          const L = ln[ln.length - 1]; if (L && Math.abs(L.r.top - r.top) < r.height * 0.5) { L.w.push(m[0]); L.right = r.right; } else ln.push({ r, w: [m[0]], right: r.right }); }
        for (const L of ln) { const [x, y, , h] = at(L.r), t2 = L.w.join(' '); ops.push({ t: 'x', x, y, w: (L.right - L.r.left) / k, h, s: v.tt === 'uppercase' ? t2.toUpperCase() : t2, font: v.font, fs, c: col(v.color) }); } }
      else for (const r of rs) { const [x, y, w, h] = at(r); ops.push({ t: 'b', x, y: y + h * 0.5 - fs * 0.2, w, h: fs * 0.42, c: col(v.color, 0.55) }); }
      continue; }
    const e = n; if (e.classList.contains('regpic')) continue; const v = csOf(e); if (!v.vis) { if (e.firstChild) { /* hidden subtree */ } continue; }
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; const [x, y, w, h] = at(r);
    if (e.tagName === 'IMG') { ops.push({ t: 'i', x, y, w, h, img: e }); continue; }
    if (e.tagName === 'CANVAS') { ops.push({ t: 'i', x, y, w, h, img: e }); continue; }
    if (v.bg && v.bg[3] > 0.05) ops.push({ t: 'f', x, y, w, h, r: v.rad * (r.width / k / (e.offsetWidth || 1)), c: v.tex ? `rgb(${v.bg.slice(0, 3).map((c2, i) => Math.round(c2 * tm[i])).join(',')})` : col(v.bg) });
    if (v.bl && v.bl[1]) { const s2 = r.width / k / (e.offsetWidth || 1); ops.push({ t: 'f', x, y, w: v.bl[0] * s2, h, c: col(v.bl[1]) }); }
    const st = e.getAttribute('style') || '';
    if (st.includes('linear-gradient(rgba') && st.includes('no-repeat')) { const s2 = r.width / k / (e.offsetWidth || 1);   // a painted shell (greekOf): its shapes
      for (const m of st.matchAll(/linear-gradient\((rgba\([^)]*\)),\s*rgba\([^)]*\)\)\s*([\d.-]+)px\s+([\d.-]+)px\s*\/\s*([\d.-]+)px\s+([\d.-]+)px/g))
        ops.push({ t: 'f', x: x + +m[2] * s2, y: y + +m[3] * s2, w: +m[4] * s2, h: +m[5] * s2, c: m[1] }); }
    else if (e.classList.contains('lslip')) { const s2 = r.width / k / (e.offsetWidth || 1);   // a slip's text drawn as lines (style.css .lslip)
      for (let yy = 5; yy + 7 <= e.offsetHeight; yy += 19.6) ops.push({ t: 'f', x, y: y + yy * s2, w, h: 7 * s2, c: 'rgba(74,58,42,0.34)' }); }
    else if (v.grad && !v.bg && e.classList.contains('lslip-pg')) ops.push({ t: 'f', x, y: y + h * 0.15, w: w * 0.34, h: h * 0.7, c: 'rgba(168,119,15,0.45)' });
  }
  return { w: R.offsetWidth, h: R.offsetHeight, ops };
}
function picDraw(R) {
  const M = R._picM; if (!M) return; const s = picRes(R); let cv = R._picCv;
  if (!cv) { cv = R._picCv = document.createElement('canvas'); cv.className = 'regpic'; cv.setAttribute('aria-hidden', 'true'); }
  if (cv.parentElement !== R) R.appendChild(cv);
  cv.width = Math.max(1, Math.round(M.w * s)); cv.height = Math.max(1, Math.round(M.h * s)); cv.style.width = M.w + 'px'; cv.style.height = M.h + 'px';
  const g = cv.getContext('2d'); g.setTransform(s, 0, 0, s, 0, 0); g.clearRect(0, 0, M.w, M.h);
  drawOps(g, M.ops, s, () => { R._picDrawn = false; dirty = true; });
  R._picRes = s; R._picDrawn = true;
}
// the picture drawer (region pictures, the motion picture): ops in some unit, s = canvas px per unit
function drawOps(g, ops, s, later) { g.textBaseline = 'middle';
  for (const o of ops) {
    if (o.t === 'f') { g.fillStyle = o.c; if (o.r > 0.5 && g.roundRect && o.r * s > 0.7) { g.beginPath(); g.roundRect(o.x, o.y, o.w, o.h, Math.min(o.r, o.w / 2, o.h / 2)); g.fill(); } else g.fillRect(o.x, o.y, o.w, o.h); }
    else if (o.t === 'b') { g.fillStyle = o.c; g.fillRect(o.x, o.y, o.w, o.h); }
    else if (o.t === 'x') { if (o.fs * s >= 3.5) { g.fillStyle = o.c; g.font = o.font.replace('{S}', o.fs.toFixed(2)); g.fillText(o.s, o.x, o.y + o.h / 2, o.w + 0.5); }
      else { g.fillStyle = o.c.replace(/[\d.]+\)$/, a => (parseFloat(a) * 0.55).toFixed(3) + ')'); g.fillRect(o.x, o.y + o.h / 2 - o.fs * 0.2, o.w, o.fs * 0.42); } }
    else if (o.t === 'i') { const im = o.img; try { if (im.tagName === 'IMG' && !im.complete) { im.addEventListener('load', later, { once: true }); continue; }
        // a picture cropped by its frame: draw it clipped to the frame it sits in (as shellOf keeps it)
        g.drawImage(im, o.x, o.y, o.w, o.h); } catch {} } }
}
function picRebuild(R) {   // read the layout again (if the region is a picture now, its insides are shown for the read)
  if (!R.isConnected) return; const on = R._picOn; if (on) picShow(R, false);
  R._picM = picModel(R); R._picDirty = false; R._picDrawn = false; if (on) { picDraw(R); picShow(R, true); } dirty = true; }
// the classes go on the region's children themselves: a class on the region with a rule for its children made the
// browser restyle the whole region (15,000 elements in the book) at every swap
function picShow(R, on) { R._picOn = on; R.classList.toggle('aspic', on); const m = SPEED.picHide;
  for (const c of R.children) { if (c === R._picCv) continue; c.classList.toggle('pichide', on && m === 'cv'); c.classList.toggle('pichide-vis', on && m === 'vis'); c.classList.toggle('pichide-op', on && m === 'op'); } }
function picOff(R, forget) { picShow(R, false); if (forget) { R._picMO?.disconnect(); R.classList.remove('picroot'); R._picCv?.remove(); R._picCv = null; R._picM = null; } }
let picWarmT = 0;
function speedPass() {
  if (SPEED.plain) { if (!plainCss || plainCss._look !== document.documentElement.dataset.style + ':' + document.documentElement.dataset.variant) { if (!plainBuild._busy) { plainBuild._busy = true; setTimeout(() => { plainBuild(); plainBuild._busy = false; }, 0); } }
    plainSet(plainRef * cam.s < SPEED.plainAt); }
  else if (world._plain) plainSet(false);
  if (!SPEED.pic) { for (const R of picEls) if (R._picOn) picOff(R); return; }
  if (!picRootsOk || picEls.some(R => !R.isConnected)) picRoots();
  for (const R of picEls) { const want = R.offsetWidth * cam.s < SPEED.picAt; if (R._picOp !== (SPEED.picHide === 'op')) { R._picOp = SPEED.picHide === 'op'; for (const c of R.children) if (c !== R._picCv) c.classList.toggle('picop', R._picOp); }
    if (want && !R._picM) { if (!settledAll()) continue; if (busyMoving()) { if (!picWarmT) picWarmT = setTimeout(() => { picWarmT = 0; dirty = true; }, 300); continue; } R._picM = picModel(R); R._picDirty = false; }
    if (want && !R._picDrawn) picDraw(R);
    // (the picture holds while a gesture is under way and gives way to the live insides when it rests: drawing the
    // insides again is one long repaint of the region, felt as a stall mid-zoom)
    if (!want && R._picOn && SPEED.picHold && busyMoving()) { if (!picWarmT) picWarmT = setTimeout(() => { picWarmT = 0; dirty = true; }, 150); continue; }
    if (want !== !!R._picOn) picShow(R, want); }
}
// models are read ahead, in a quiet moment once the table has settled, so the first zoom out does not wait for them
(function picWarm() { if (!SPEED.pic || !settledAll() || busyMoving()) { setTimeout(picWarm, 1000); return; } if (!picRootsOk) picRoots();
  const R = picEls.find(x => !x._picM || x._picDirty); if (!R) { setTimeout(picWarm, 3000); return; }
  (window.requestIdleCallback || (f => setTimeout(f, 50)))(() => { if (!busyMoving() && !R._picOn) { R._picM = picModel(R); R._picDirty = false; R._picDrawn = false; } setTimeout(picWarm, 200); }, { timeout: 2000 }); })();
new MutationObserver(() => { for (const R of picEls) { R._picDirty = true; clearTimeout(R._picMT); R._picMT = setTimeout(() => picRebuild(R), 1200); } plainCss && (plainCss._look = ''); dirty = true; })
  .observe(document.documentElement, { attributes: true, attributeFilter: ['data-style', 'data-variant'] });

// -- the motion picture (H, 3 Dec: "super crisp and responsive to movement … one big blurry image that drags in smoothly,
// and then it gets drawn properly as it sits"). One low-res canvas of the whole world, drawn here from the live layout by
// the same drawer as the region pictures (each child of #world: its own paper, then picModel of its insides), at most
// MP_SIDE px on its long side. It sits under #world in its own layer, riding the camera on its own held animation. A drag,
// wheel or pinch that starts farther out than SPEED.motionAt world units per screen px puts #world at opacity 0 (a
// compositor change: the table is neither painted nor rastered for those frames, and the frame loop's passes wait); after
// SPEED.restMs with no move and no finger down, #world comes back, and the picture stays under it until two frames and
// MP_HOLD ms later, so tiles not yet drawn show the picture, never the bare desk. Closer in nothing changes. Redrawn
// (in idle slices) when a child's content changes; live-shell swaps inside cards do not count.
var MP_SIDE = 4096, MP_HOLD = 120;
var MP = { el: null, cv: null, anim: null, B: null, s: 1, kids: new Map(), pend: new Set(), rects: [], lblCv: new Map(), soon: false, stateDirty: false, on: false, showing: false, ready: false, lastMove: 0, t: 0, building: false, drawn: 0 };
// Units: each child of the world, except that the book is its own paper (shallow) plus each of its sections, so a change
// in one section re-reads that section, not the whole book.
const MP_TRANSIENT = new Set(['pichide', 'pichide-op', 'pichide-vis', 'picop', 'aspic', 'aspic-vis', 'aspic-op', 'picroot', 'plainfar', 'cvis', 'fading', 'shell', 'drawn', 'close', 'rest', 'm2', 'm3', 'nphide']);
function mpUnits() { const L = [];
  for (const c of world.children) { if (c.tagName === 'svg' || c.id === 'pagedet') continue;
    if (c.classList.contains('bk')) { L.push(c); for (const s of c.children) if (!s.classList.contains('regpic')) L.push(s); } else L.push(c); }
  return L; }
const mpUnitOf = t => { for (let x = t; x && x !== world; x = x.parentElement) { const p = x.parentElement; if (p === world) return x; if (p?.parentElement === world && p.classList.contains('bk')) return x.classList.contains('regpic') ? null : x; } return null; };
function mpChild(c) {   // one unit as ops in world units: its own paper, then its insides (the book's own unit: its paper only)
  const r = c.getBoundingClientRect(); if (!r.width || !r.height) return null;
  const vr = vp.getBoundingClientRect(), X0 = cam.x + (r.left - vr.left) / cam.s, Y0 = cam.y + (r.top - vr.top) / cam.s, sc = r.width / cam.s / (c.offsetWidth || 1);
  const cs = getComputedStyle(c); if (cs.visibility === 'hidden' || cs.display === 'none') return null;
  const ops = [], bg = faceRgb(cs), tm = texMean || [0.93, 0.9, 0.84], tex = /url\(/.test(cs.backgroundImage) && /multiply/.test(cs.backgroundBlendMode);
  if (bg && bg[3] > 0.05) ops.push({ t: 'f', x: X0, y: Y0, w: r.width / cam.s, h: r.height / cam.s, r: (parseFloat(cs.borderTopLeftRadius) || 0) * sc, c: tex ? `rgb(${bg.slice(0, 3).map((v, i) => Math.round(v * tm[i])).join(',')})` : `rgba(${bg.join(',')})` });
  if (!c.classList.contains('bk')) { const sP = MP.B ? MP_SIDE / Math.max(MP.B.w, MP.B.h) : 0.1, M = picModel(c, sP * sc), ox = c.clientLeft, oy = c.clientTop;
    for (const o of M.ops) { o.x = X0 + (o.x + ox) * sc; o.y = Y0 + (o.y + oy) * sc; o.w *= sc; o.h *= sc; if (o.fs) o.fs *= sc; if (o.r) o.r *= sc; ops.push(o); } }
  // (only headlines carry their opacity: everything else is drawn as seen at rest, whatever a picture tick is doing to it)
  return { ops, a: c.classList.contains('lbl') ? Math.max(0, Math.min(1, +cs.opacity || 0)) : 1, box: [X0, Y0, r.width / cam.s, r.height / cam.s], sig: mpSig(c) }; }
// a cheap fingerprint of what a unit shows: place, size, element count, text length, picture sources
function mpSig(c) { let im = 0; for (const i of c.getElementsByTagName('img')) im += (i.getAttribute('src') || '').length;
  return `${c.offsetLeft},${c.offsetTop},${c.offsetWidth},${c.offsetHeight},${c.getElementsByTagName('*').length},${c.textContent.length},${im}`; }
function mpSetup() {
  if (MP.el) return; MP.el = document.createElement('div'); MP.el.id = 'motionw'; MP.el.setAttribute('aria-hidden', 'true'); vp.insertBefore(MP.el, world); }
function mpBounds() { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const k of MP.kids.values()) if (k) { const [x, y, w, h] = k.box; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + w); y1 = Math.max(y1, y + h); }
  return isFinite(x0) ? { x: x0 - 2000, y: y0 - 2000, w: x1 - x0 + 4000, h: y1 - y0 + 4000 } : null; }   // (a margin: a new card at the edge still fits)
const mpIdle = (f, t = 1500) => (window.requestIdleCallback || (g => setTimeout(() => g({ timeRemaining: () => 10 }), 30)))(f, { timeout: t });
function mpLabel(c, k) {   // a headline's own canvas
  MP.lblCv.get(c)?.remove(); MP.lblCv.delete(c); if (!k) return;
  const [x, y, w, h] = k.box, ls = Math.min(1024 / w, 512 / h, 1), lc = document.createElement('canvas'); lc.className = 'mplbl';
  lc.width = Math.max(1, Math.round(w * ls)); lc.height = Math.max(1, Math.round(h * ls)); Object.assign(lc.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  const lg = lc.getContext('2d'); lg.setTransform(ls, 0, 0, ls, -x * ls, -y * ls); drawOps(lg, k.ops, ls, () => {}); MP.lblCv.set(c, lc); MP.el.appendChild(lc); }
// the full build: every unit read (one per idle slice), then drawn onto a fresh canvas in idle slices and swapped in
function mpBuild() {
  if (MP.building || !SPEED.motion || !settledAll()) return; MP.building = true; mpSetup(); if (!MP.base || MP.baseDone) { MP.pend.clear(); MP.stateDirty = false; }
  const todo = mpUnits(), kids = new Map();
  const read = () => { if (busyMoving() && !MP.on) { setTimeout(() => mpIdle(read), 300); return; }
    const c = todo.shift(); if (c) { if (c.isConnected) kids.set(c, mpChild(c)); mpIdle(read); return; }
    MP.kids = kids;
    if (MP.base && !MP.baseDone) { MP.baseDone = true; MP.building = false; for (const [c, k] of kids) if (k && c.classList.contains('lbl')) mpLabel(c, k); mpSoon(); mpSaveSoon(); return; }   // a saved picture: only what differs is redrawn
    const B = mpBounds(); if (!B) { MP.building = false; return; } const s = MP_SIDE / Math.max(B.w, B.h);
    const cv = document.createElement('canvas'); cv.width = Math.round(B.w * s); cv.height = Math.round(B.h * s); const g = cv.getContext('2d'); g.setTransform(s, 0, 0, s, -B.x * s, -B.y * s);
    for (const c of [...MP.lblCv.keys()]) mpLabel(c, null); for (const [c, k] of kids) if (k && c.classList.contains('lbl')) mpLabel(c, k);
    const list = [...kids.entries()].filter(([c, k]) => k && !c.classList.contains('lbl')).map(e => e[1]); let i = 0, j = 0;
    const draw = dl => { const t0 = performance.now(), budget = Math.max(6, Math.min(14, dl.timeRemaining()));
      while (i < list.length && performance.now() - t0 < budget) { const k = list[i]; g.globalAlpha = k.a; drawOps(g, k.ops.slice(j, j + 1500), s, () => mpDirtyBox(k.box)); j += 1500; if (j >= k.ops.length) { i++; j = 0; } }
      if (i < list.length) { mpIdle(draw); return; }
      cv.className = 'mpic'; Object.assign(cv.style, { left: B.x + 'px', top: B.y + 'px', width: B.w + 'px', height: B.h + 'px' });
      if (MP.cv) MP.cv.replaceWith(cv); else MP.el.prepend(cv); MP.cv = cv; MP.B = B; MP.s = s; MP.ready = true; MP.readyAt = MP.readyAt || performance.now(); MP.drawn = performance.now(); MP.building = false; MP.base = null; mpSaveSoon();
      if (MP.pend.size || MP.rects.length) mpSoon(); };
    mpIdle(draw); };
  mpIdle(read);
}
// ---- keeping it current (H, 3 Dec: after adding a character and changing portraits a drag showed "who used to be there").
// Two hooks, so nothing that changes what the table shows is missed: (1) the DOM itself (#world's whole subtree: nodes
// added or removed, text, and style/class/src changes, which is how things are placed, moved, re-pictured and restyled):
// the picture is a picture of the DOM, so a change that does not touch the DOM does not change the picture; (2) every
// write of the table's saved state (lsSet, the one path state, notes, pockets, the log, monsters, the map, history
// and desk-link imports go through), which compares each unit's fingerprint, for any change made in a way (1) misses (a
// form value, a canvas drawn into). Live-shell swaps (a card drawn in full or as its shell: the same at that size) and
// the transient classes of the zoom passes are ignored. A changed unit's old and new boxes are repainted, only those
// rects, in idle time soon after (timeout 250 ms); a change outside the canvas or a new section rebuilds it all.
var mpSwap = new Set(), mpSwapT = 0;
function mpQuiet(el) { mpSwap.add(el); if (!mpSwapT) mpSwapT = setTimeout(() => { mpSwap.clear(); mpSwapT = 0; }); }
function mpPend(u) { if (!u || !MP.ready) return; MP.pend.add(u); mpSoon(); }
function mpDirtyBox(b) { if (b) { MP.rects.push(b); mpSoon(); } }
function mpSoon() { if (MP.soon || !MP.ready) return; MP.soon = true; mpIdle(() => { MP.soon = false; mpRefresh(); }, 250); }
function mpRefresh(only = null) {
  if (MP.building || !MP.cv) return true; if (MP.base && !MP.baseDone && !only) { return true; }
  if (MP.stateDirty) { MP.stateDirty = false; for (const u of mpUnits()) { const k = MP.kids.get(u); if (!k || k.sig !== mpSig(u)) MP.pend.add(u); } for (const u of MP.kids.keys()) if (!u.isConnected) MP.pend.add(u); }
  const units = only ? [...MP.pend].filter(only) : [...MP.pend]; const rects = MP.rects.splice(0);
  for (const u of units) { MP.pend.delete(u); const old = MP.kids.get(u); if (old) rects.push(old.box);
    const k = u.isConnected ? mpChild(u) : null; if (k) { MP.kids.set(u, k); rects.push(k.box); } else MP.kids.delete(u);
    if (u.classList.contains('lbl')) mpLabel(u, k); }
  if (!rects.length) return true; const B = MP.B, s = MP.s;
  if (rects.some(([x, y, w, h]) => x < B.x || y < B.y || x + w > B.x + B.w || y + h > B.y + B.h)) { mpBuild(); return false; }
  // paint order: the units in DOM order (the book's paper before its sections)
  const g = MP.cv.getContext('2d'), hit = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
  for (const r0 of rects) { const r = [r0[0] - 4, r0[1] - 4, r0[2] + 8, r0[3] + 8];
    g.save(); g.setTransform(s, 0, 0, s, -B.x * s, -B.y * s); g.beginPath(); g.rect(...r); g.clip(); g.clearRect(...r);
    for (const u of mpUnits()) if (!MP.kids.has(u) && !u.classList.contains('lbl') && hit(mpBoxNow(u), r)) MP.kids.set(u, mpChild(u));   // (a saved picture: units not read yet are read now)
    for (const [u, k] of MP.kids) if (k && !u.classList.contains('lbl') && hit(k.box, r)) { k._z = 1; }
    for (const u of mpUnits()) { const k = MP.kids.get(u); if (!k || !k._z) continue; k._z = 0; g.globalAlpha = k.a; drawOps(g, k.ops.filter(o => hit([o.x, o.y, o.w, o.h], r)), s, () => mpDirtyBox(k.box)); }
    g.restore(); }
  MP.drawn = performance.now(); if (MP.pend.size) mpSoon(); mpSaveSoon(); return true;
}
new MutationObserver(ms => { if (!MP.ready) return;
  for (const m of ms) { const t = m.target;
    if (m.type === 'attributes') { if (t.classList?.contains('lbl') && m.attributeName === 'style') continue;
      if (m.attributeName === 'class') { const a = new Set((m.oldValue || '').split(/\s+/).filter(x => x && !MP_TRANSIENT.has(x))), b = new Set([...t.classList].filter(x => !MP_TRANSIENT.has(x))); if (a.size === b.size && [...a].every(x => b.has(x))) continue; } }
    if (m.type === 'childList' && [...m.addedNodes, ...m.removedNodes].every(x => x.nodeType === 1 && (x.classList.contains('regpic') || x.classList.contains('region') || x.classList.contains('rt')))) continue;
    let sw = false; for (let x = t; x && x !== world; x = x.parentElement) if (mpSwap.has(x)) { sw = true; break; } if (sw) continue;
    if (t === world) { m.addedNodes.forEach(n => n.nodeType === 1 && mpPend(n)); m.removedNodes.forEach(n => n.nodeType === 1 && mpPend(n)); continue; }
    if (t.classList?.contains('bk') && m.type === 'childList') { m.addedNodes.forEach(n => n.nodeType === 1 && mpPend(n)); m.removedNodes.forEach(n => n.nodeType === 1 && mpPend(n)); }
    const uu = mpUnitOf(t); if (uu && !settledAll() && mpInBook(uu)) continue; mpPend(uu); } })
  .observe(world, { childList: true, subtree: true, characterData: true, attributes: true, attributeOldValue: true, attributeFilter: ['style', 'class', 'src', 'value', 'checked', 'open'] });
new MutationObserver(() => { if (MP.ready) mpBuild(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-style', 'data-variant'] });
function mpStateWrote() { if (!MP.ready) return; MP.stateDirty = true; mpSoon(); }
(function mpWarm() { if (SPEED.motion && settledAll() && (!MP.ready || (MP.base && !MP.baseDone)) && !MP.building && !busyMoving()) mpBuild(); if (!MP.ready || (MP.base && !MP.baseDone)) setTimeout(mpWarm, 1000); })();
// ---- a picture from the first frame (H, 3 Dec: "a brand new table is one where we can probably use a sort of default
// picture for that game"). Two sources, in order: the picture this browser saved last time (IndexedDB, per campaign and
// look), then the table's shipped default (motion-<campaign>.webp + .json beside the page, rendered at deploy time from the
// default campaign by tools/motion-default). Either is used only if its layout fingerprint (the look, and every unit's box)
// fits this table: its units whose boxes differ, and, when the saved state differs from the one it was drawn with, every
// unit outside the book, are marked changed and repainted by the partial redraw once the table settles; anything else
// (another layout, another look) falls back to the full build. Until the table settles, changes inside the book are not
// counted (the picture was drawn from the settled table that this load is converging to).
const MP_DB = 'turnip-almanac-motion', mpCampaign = () => (C.id || 'sample').replace(/:preview$/, '');
const mpLook = () => document.documentElement.dataset.style + ':' + (document.documentElement.dataset.variant || '');
const mpCls = u => [...u.classList].filter(c => !MP_TRANSIENT.has(c)).join(' ');   // (the zoom passes' passing classes are not part of a unit's name)
const mpKey = u => { if (u.dataset.id) return u.dataset.id; const p = u.parentElement, c = mpCls(u), same = [...p.children].filter(x => mpCls(x) === c); return (p === world ? 'w' : 'b') + ':' + c + '#' + same.indexOf(u); };
const mpBoxNow = u => { const vr = vp.getBoundingClientRect(), r = u.getBoundingClientRect(); return [cam.x + (r.left - vr.left) / cam.s, cam.y + (r.top - vr.top) / cam.s, r.width / cam.s, r.height / cam.s].map(v => Math.round(v)); };
const mpHash = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const mpState = () => { try { return mpHash(localStorage.getItem(STORE_KEY) || ''); } catch { return ''; } };
function mpFingerprint() { const units = {}; for (const u of mpUnits()) { const b = mpBoxNow(u); if (b[2] && b[3]) units[mpKey(u)] = b; } return { look: mpLook(), units }; }
const mpInBook = u => u.parentElement?.classList.contains('bk') || u.classList.contains('bk');
function mpDb(mode, f) { return new Promise((res, rej) => { if (!window.indexedDB) return rej(new Error('no idb')); const q = indexedDB.open(MP_DB, 1);
  q.onupgradeneeded = () => q.result.createObjectStore('pics'); q.onerror = () => rej(q.error);
  q.onsuccess = () => { const db = q.result, tx = db.transaction('pics', mode), r = f(tx.objectStore('pics')); tx.oncomplete = () => { db.close(); res(r?.result); }; tx.onerror = () => { db.close(); rej(tx.error); }; }; }); }
const mpIdbKey = () => mpCampaign() + '|' + mpLook();
// put a saved picture in place if it fits; returns true when the motion picture is ready from it
async function mpAdopt(src, blob, meta) {
  const fp = mpFingerprint(); if (!meta || meta.look !== fp.look || !meta.B) return false;
  const keys = Object.keys(meta.units), now = fp.units, bookOk = Object.entries(now).every(([k, b]) => !(k in meta.units) ? true : true);
  // the book must be the same (its sections are the costly part to redraw); the rest may differ and is patched
  for (const u of mpUnits()) if (mpInBook(u)) { const a = meta.units[mpKey(u)], b = now[mpKey(u)]; if (!a || !b || a.some((v, i) => Math.abs(v - b[i]) > 1)) return false; }
  const bm = await createImageBitmap(blob); mpSetup();
  const B = meta.B, s = MP_SIDE / Math.max(B.w, B.h), cv = document.createElement('canvas'); cv.width = bm.width; cv.height = bm.height; cv.getContext('2d').drawImage(bm, 0, 0); bm.close?.();
  cv.className = 'mpic'; Object.assign(cv.style, { left: B.x + 'px', top: B.y + 'px', width: B.w + 'px', height: B.h + 'px' });
  if (MP.cv) MP.cv.replaceWith(cv); else MP.el.prepend(cv); MP.cv = cv; MP.B = B; MP.s = cv.width / B.w; MP.ready = true; MP.readyAt = MP.readyAt || performance.now(); MP.base = src; MP.drawn = performance.now(); MP.adoptedAt = performance.now();
  // what to patch: units whose box moved or that are new or gone; with a different saved state, everything outside the book
  const sameState = meta.state === mpState();
  for (const u of mpUnits()) { const k = mpKey(u), a = meta.units[k], b = now[k]; if (!a || !b || a.some((v, i) => Math.abs(v - b[i]) > 1) || (!sameState && !mpInBook(u)) || u.classList.contains('lbl')) MP.pend.add(u); }
  for (const k of keys) if (!(k in now)) MP.rects.push(meta.units[k]);
  return true;
}
async function mpLoadSaved() {
  if (!SPEED.motion || MP.ready) return; const t0 = performance.now();
  try { const v = await mpDb('readonly', st => st.get(mpIdbKey())); if (v && await mpAdopt('saved', v.blob, v.meta)) { MP.loadMs = Math.round(performance.now() - t0); return; } } catch {}
  // (only when the deploy shipped one: it names it in <meta name="motion-default">, so a table without one asks for nothing)
  const md = document.querySelector('meta[name="motion-default"]')?.content; if (!md) return;
  try { const base = md; const [m, b] = await Promise.all([fetch(base + '.json').then(r => r.ok ? r.json() : null), fetch(base + '.webp').then(r => r.ok ? r.blob() : null)]);
    if (m && b && m.look === mpLook() && await mpAdopt('shipped', b, { ...m, state: m.state === 'empty' ? mpHash('') : m.state })) { MP.loadMs = Math.round(performance.now() - t0); return; } } catch {}
}
// the browser keeps its own last picture: saved a while after a redraw settles (WebP, encoded off the main thread)
let mpSaveT = 0;
function mpSaveSoon() { clearTimeout(mpSaveT); mpSaveT = setTimeout(() => mpIdle(mpSave, 3000), 4000); }
function mpSave() { if (!MP.cv || MP.building || MP.pend.size || !MP.B) return mpSaveSoon();
  const units = {}; for (const [u, k] of MP.kids) if (k && u.isConnected) units[mpKey(u)] = k.box.map(v => Math.round(v));
  if (Object.keys(units).length < mpUnits().length * 0.9) return;   // (not all read yet)
  const meta = { look: mpLook(), B: MP.B, units, state: mpState(), at: Date.now() };
  MP.cv.toBlob(blob => { if (blob) mpDb('readwrite', st => st.put({ blob, meta }, mpIdbKey())).then(() => { MP.savedAt = performance.now(); }, () => {}); }, 'image/webp', 0.82); }
// for tools/motion-default: the picture and its fingerprint, as made from this (default) table
async function mpExport() { const units = {}; for (const [u, k] of MP.kids) if (k && u.isConnected) units[mpKey(u)] = k.box.map(v => Math.round(v));
  const blob = await new Promise(r => MP.cv.toBlob(r, 'image/webp', 0.82)), url = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });
  return { webp: url, meta: { look: mpLook(), B: MP.B, units, state: localStorage.getItem(STORE_KEY) ? mpState() : 'empty', campaign: mpCampaign(), w: MP.cv.width, h: MP.cv.height } }; }
setTimeout(mpLoadSaved, 0);
function mpTransform(t) { if (!MP.el) return; const kf = [{ transform: t }, { transform: t }];
  if (MP.anim && MP.anim.playState !== 'idle') MP.anim.effect.setKeyframes(kf); else MP.anim = MP.el.animate ? MP.el.animate(kf, { duration: 1e9, fill: 'forwards' }) : (MP.el.style.transform = t, null); }
// a gesture starts: far enough out, the world goes see-through and the picture carries the view
function mpStart() { MP.lastMove = performance.now();
  if (MP.on || !SPEED.motion || !MP.ready || 1 / cam.s < SPEED.motionAt) return;
  // the safety net: a change not yet painted into the picture that is in or near the view is painted now (one card, a
  // sheet: a few ms); if that would mean reading a whole book section, this gesture keeps the real table instead
  if (MP.stateDirty || MP.pend.size || MP.rects.length) { const vr = vp.getBoundingClientRect(), V = [cam.x - W() / cam.s, cam.y - H() / cam.s, 3 * W() / cam.s, 3 * H() / cam.s];
    const hit = (a, b) => a && a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
    const now = u => { if (!u.isConnected) return null; const r = u.getBoundingClientRect(); return [cam.x + (r.left - vr.left) / cam.s, cam.y + (r.top - vr.top) / cam.s, r.width / cam.s, r.height / cam.s]; };
    if (MP.stateDirty) { MP.stateDirty = false; for (const u of mpUnits()) { const k = MP.kids.get(u); if (!k || k.sig !== mpSig(u)) MP.pend.add(u); } for (const u of MP.kids.keys()) if (!u.isConnected) MP.pend.add(u); }
    const near = u => hit(MP.kids.get(u)?.box, V) || hit(now(u), V), mine = [...MP.pend].filter(near);
    if (MP.building || mine.some(u => u.getElementsByTagName('*').length > 4000)) return;
    if (!mpRefresh(near)) return; }
  for (const [c, lc] of MP.lblCv) lc.style.opacity = c.style.opacity || getComputedStyle(c).opacity;
  mpTransform(worldT); MP.el.classList.add('show'); MP.showing = true; world.style.opacity = '0'; MP.on = true; clearTimeout(MP.hideT); mpWatch(); }
function mpWatch() { if (!MP.on) return;
  if (ptrs.size || fling || anim || pinch || performance.now() - MP.lastMove < SPEED.restMs) { setTimeout(mpWatch, 30); return; }
  // rest: the table comes back on top; the picture stays under it until the table's frame is in
  MP.on = false; world.style.opacity = ''; dirty = true; MP.restAt = performance.now();
  requestAnimationFrame(() => requestAnimationFrame(() => { MP.hideT = setTimeout(() => { if (MP.on) return; MP.el.classList.remove('show'); MP.showing = false; MP.sharpAt = performance.now(); }, MP_HOLD); })); }

// -- the panel
const SPEED_DIALS = [   // [key, words, min, max, step, unit]; wide on purpose: each end makes a visible difference
  ['fullAt', 'Cards become full at', 15, 600, 5, 'px on screen', 'A stat card this wide on screen is drawn in full; below about half of it, it goes back to a shell. Slips, class cards, sheets and builders keep their own proportion to it. Higher = fewer full cards = lighter.'],
  ['busyAt', 'While moving, only past', 60, 1500, 10, 'px', 'Under a drag or zoom a shell becomes full only if it is at least this wide (each one costs a repaint of the table in that frame).'],
  ['near', 'Near = the screen plus', 0, 3, 0.1, 'screens around it', 'How far beyond the edges things are made full ahead of time (and kept full; things farther than this plus half a screen go back).'],
  ['backAfter', 'Shells come back after', 50, 5000, 50, 'ms of quiet', 'How long the canvas must be still before far things are put back to shells.'],
  ['chunk', '…a batch of at most', 10, 600, 10, 'ms of work', 'The sweep puts shells back in batches of this much work (smaller = more, shorter stalls).']];
function openSpeed() {
  document.querySelector('#speedp')?.remove(); const p = document.createElement('div'); p.id = 'speedp'; p.className = 'speedp';
  const S = SPEED, chk = (k, words, hint) => `<label class="tick" title="${esc(hint)}"><input type="checkbox" data-sk="${k}" ${S[k] ? 'checked' : ''}><span>${words}</span></label>`;
  const dial = (k, words, lo, hi, st, unit, hint) => `<label title="${esc(hint)}"><span>${words}: <output>${S[k]}</output> ${unit}</span><input type="range" min="${lo}" max="${hi}" step="${st}" value="${S[k]}" data-sd="${k}"></label>`;
  p.innerHTML = `<div class="th"><b>Speed</b><span>dev build · applies live</span><button data-sx="close" aria-label="Close">✕</button></div>
    <div class="tbody">${chk('hud', 'Show the live readout', 'frame times over the last 2 s, DOM elements, full vs shell items, zoom')}
      <div class="sh">Dropping far things (live shells)</div>${SPEED_DIALS.map(d => dial(...d)).join('')}
      <div class="sh">Plain far-away cards</div>${chk('plain', 'Plain far-away cards', 'no shadows, own textures or thin borders on cards and slips when small; colours averaged so they look the same')}
      ${dial('plainAt', 'Plain when a slip is under', 5, 300, 1, 'px on screen', 'A rulebook slip (~316 units wide) this small on screen: every card is drawn plain. The whole table restyles once when you cross it.')}
      <div class="sh">Regions as one picture far away</div>${chk('pic', 'The book as one picture far away', 'the book block hides its insides and shows one canvas drawn from the live layout')}
      ${chk('picMore', '…and each sheet, session, person card and the map', 'the same for the party, sessions, people and the map')}
      ${dial('picAt', 'A picture when narrower than', 100, 6000, 50, 'px on screen', 'The book block (or a sheet, a card) narrower than this on screen is one picture.')}
      ${chk('picHold', 'Keep the picture until a zoom stops', 'zooming in past the size, the live insides come back when the camera rests (the picture is a little soft until then); untick to swap mid-gesture')}
      <div class="seglbl">Behind the picture, the insides are</div><div class="seg">${[['op', 'see-through (fast swap)'], ['cv', 'skipped'], ['vis', 'hidden']].map(([k, n]) => `<button data-hide="${k}" class="${S.picHide === k ? 'sel' : ''}" title="${k === 'op' ? 'each section is its own layer at opacity 0: painted once, swapping back costs no repaint' : k === 'cv' ? 'content-visibility: hidden: no layout or paint while far; swapping back repaints the region' : 'visibility: hidden: laid out but not painted; swapping back repaints the region'}">${n}</button>`).join('')}</div>
      <div class="sh">Motion picture</div>${chk('motion', 'Blurry picture while moving', 'far out, a drag, wheel or pinch moves one low-res picture of the whole table; the table is drawn properly once you rest')}
      ${dial('motionAt', 'Only farther out than', 0.05, 20, 0.05, 'world units per screen px', 'Closer in than this, moving shows the real table (small nudges while reading stay sharp).')}
      ${dial('restMs', 'Sharp again after', 0, 1000, 10, 'ms of rest', 'How long the camera must be still (and no finger down) before the real table comes back.')}
      <div class="sh">Camera</div>${chk('sharp', 'Sharp at rest (close in)', 'the notes-1202 blur fix: drawn crisp after resting close in; costs a repaint of the table when the next gesture starts')}
      <div class="seg"><button data-cam="anim" class="${S.cam === 'anim' ? 'sel' : ''}">Held animation</button><button data-cam="plain" class="${S.cam === 'plain' ? 'sel' : ''}">Plain transform</button></div></div>
    <div class="tf"><button data-sx="copy">Copy my settings</button><button data-sx="reset">Reset to defaults</button></div>`;
  document.body.appendChild(p);
  ['pointerdown', 'wheel'].forEach(t => p.addEventListener(t, ev => ev.stopPropagation()));
  p.addEventListener('input', ev => { const i = ev.target.closest('[data-sd]'); if (!i) return; SPEED[i.dataset.sd] = +i.value; i.parentElement.querySelector('output').textContent = i.value; speedSave(); speedApply(); });
  p.addEventListener('change', ev => { const i = ev.target.closest('[data-sk]'); if (!i) return; SPEED[i.dataset.sk] = i.checked; speedSave(); speedApply(); });
  p.addEventListener('click', ev => { const hd = ev.target.closest('[data-hide]'); if (hd) { SPEED.picHide = hd.dataset.hide; speedSave(); for (const R of picEls) if (R._picOn) picShow(R, true); speedApply(); p.querySelectorAll('[data-hide]').forEach(b => b.classList.toggle('sel', b === hd)); return; }
    const c = ev.target.closest('[data-cam]'); if (c) { SPEED.cam = c.dataset.cam; speedSave(); speedApply(); p.querySelectorAll('[data-cam]').forEach(b => b.classList.toggle('sel', b === c)); return; }
    const b = ev.target.closest('[data-sx]'); if (!b) return;
    if (b.dataset.sx === 'close') p.remove();
    if (b.dataset.sx === 'reset') { Object.assign(SPEED, SPEED_DEF); try { localStorage.removeItem(SPEED_KEY); } catch {} speedApply(); openSpeed(); }
    if (b.dataset.sx === 'copy') { const txt = JSON.stringify({ speed: { ...SPEED }, dpr: devicePixelRatio, screen: [innerWidth, innerHeight] });
      navigator.clipboard?.writeText(txt).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Select and copy below'; p.querySelector('.tf').insertAdjacentHTML('beforeend', `<textarea readonly>${esc(txt)}</textarea>`); }); } });
}
speedKinds(); speedHud();
window.almanac = { lsHydrate, cam, flyTo, nodes, hist: () => HIST, fitCell, fitSections, setView, viewFor, overview, state, R, renderSheet, pcById, sheetEls, newRunner, BK_K, BREG, BINNER, setBuild, BOUNDS, pdfState: () => ({ ok: !!pdfDoc, failed: pdfFailed, copy: copyState }), pdfDoc: () => pdfDoc, openCopy, bookArt, shelfReport: TL?.report || null, shelfTree: () => TL?.tree || null, speed: SPEED, speedApply, openSpeed, setPortrait, motionExport: () => mpExport(), motionFp: () => mpFingerprint(), motion: () => ({ readyAt: MP.readyAt, base: MP.base, loadMs: MP.loadMs, adoptedAt: MP.adoptedAt, savedAt: MP.savedAt, pend: MP.pend.size, ready: MP.ready, on: MP.on, showing: MP.showing, restAt: MP.restAt, sharpAt: MP.sharpAt, side: MP.cv ? [MP.cv.width, MP.cv.height] : null, drawn: MP.drawn }), lag: () => LAG.last, lagTrace: on => { const t = LAG.trace; LAG.trace = on ? [] : null; return t; } };   // for tests
// ---- the desk link to Turnip Works (docs/DESK-PROTOCOL.md; Harry, 20 Nov). The Desk is a desk client of a TW
// campaign's relay, through TW's GET API (CORS-open): rolls and chat go both ways, the party's pawns carry this sheet's
// own dice buttons (pressing one there presses it here, so every rules system rolls by its own rules), and a mechanics-
// only snapshot lets an AI seat read the table. Book text and art never cross.
const TW_KEY = 'turnip-almanac-tw:' + (C.id || 'ssr');
const tw = (() => { try { return JSON.parse(localStorage.getItem(TW_KEY) || 'null'); } catch { return null; } })() || {};
const twSave = () => { try { localStorage.setItem(TW_KEY, JSON.stringify(tw)); } catch {} };
const twId = (pre = 'alm') => pre + '_' + (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)).slice(0, 20);   // TW ids: /^[a-z]{1,6}_[0-9a-z]{4,24}$/
let twStatus = '', twAskFor = {}; const twSent = new Set();   // ids we sent: their echoes are skipped (the GM's own TW lines share our seat, so `you` is not enough)   // pc id → the ask id the next roll answers
function twPairing(b64) {   // #tw=<base64url {r: relay, c: campaign, a: area, s: seat token, p: TW page}>
  const o = JSON.parse(decodeURIComponent(escape(atob(b64.replace(/-/g, '+').replace(/_/g, '/')))));
  if (!o.r || !o.c || !o.s) throw new Error('That pairing link is missing its table');
  return { relay: String(o.r).replace(/\/$/, ''), cid: o.c, areaHint: o.a || null, token: o.s, page: o.p || null };
}
async function twGet(path, params = {}) {
  const q = new URLSearchParams({ ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, typeof v === 'object' ? JSON.stringify(v) : String(v)])), seat: tw.token });
  const r = await fetch(`${tw.relay}${path}?${q}`, { cache: 'no-store' }); const txt = await r.text();
  let body; try { body = JSON.parse(txt); } catch { body = txt; } if (!r.ok) throw new Error((body && body.error) || txt.slice(0, 160) || r.status); return body;
}
async function twPostJson(path, body) {   // big things (the snapshot) go as a body: a GET address holds ~16 kB
  const r = await fetch(`${tw.relay}${path}?seat=${encodeURIComponent(tw.token)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const b = await r.json().catch(() => ({})); if (!r.ok) throw new Error(b.why || b.error || r.status); return b;
}
const twDo = (cmd, args) => { if (args.id && /^(dice\.roll|chat\.say)$/.test(cmd)) { twSent.add(args.id); if (twSent.size > 300) twSent.delete(twSent.values().next().value); } return twGet(`/c/${tw.cid}/a/${tw.area}/do`, { cmd, nonce: twId(), ...args }); };
async function twLink(pair) {
  const was = tw.cid; Object.assign(tw, pair); if (was && was !== tw.cid) { tw.pawns = {}; tw.rev = 0; tw.synced = null; }
  const st = await twGet(`/c/${tw.cid}/state`);
  const areas = st.campaign?.areas || [], mine = (x => x?.location || x?.area)(st.campaign?.seats?.find?.(x => x.id === st.you?.id));
  tw.area = tw.areaHint || mine || areas[0]?.id; tw.seatName = st.you?.name || ''; tw.tableName = st.campaign?.name || ''; tw.role = st.you?.role === 'gm' ? 'gm' : 'player';
  if (!tw.area) throw new Error('No area found in that campaign');
  tw.after = ''; tw.pawns = tw.pawns || {}; tw.on = true; const fresh = tw.fresh; delete tw.fresh; twSave();
  if (fresh) { historyNote('Linked to a Turnip Works table'); toast({ msg: 'Linked to the Turnip Works table', note: 'Rolls and chat now go both ways.' }); }
  window.name = 'turnip-almanac:' + tw.cid; renderStart(); twPoll(); twSnapshotSoon(); await twStoreSync(true); return st;
}
function twUnlink() { tw.on = false; twSave(); twStatus = 'unlinked'; renderStart(); }
// a roll, described from the system's own roll markup (label, target line, dice, verdict): one reader for every rig
function twRollOf(rec) {
  const d = document.createElement('div'); d.innerHTML = rollHtml(rec);
  const tn = d.querySelector('.tn')?.textContent.trim() || '', verdict = d.querySelector('.verdict')?.textContent.trim() || '';
  const rolls = [...d.querySelectorAll('.dd i')].map(i => i.textContent.split('+').reduce((t, x) => t + (parseInt(x, 10) || 0), 0)).filter(n => !isNaN(n)).slice(0, 100);
  const total = Math.round(Number(rec.total ?? rec.succ ?? rec.hits ?? rec.roll ?? rolls.reduce((t, n) => t + n, 0)) || 0);
  const m = tn.match(/(\d+)\s*d\s*(\d+)/i) || tn.match(/^d(\d+)/i), expr = m ? (m[2] ? `${m[1]}d${m[2]}` : `1d${m[1]}`) : `${rolls.length || 1}d6`;
  return { expr, rolls: rolls.length ? rolls : [total], total, why: rec.label || 'Roll', verdict: `${tn}${tn && verdict ? ' → ' : ''}${verdict}`.slice(0, 80), level: rec.level || (rec.ok === true ? 'success' : rec.ok === false ? 'failure' : '') };
}
async function twSend(e) {
  if (!tw.on || e.ext) return;
  try {
    if (e.kind === 'roll') { const r = twRollOf(e.rec), pcId = e.who && e.who !== 'gm' ? e.who : null, ask = pcId && twAskFor[pcId]; if (ask) delete twAskFor[pcId];
      await twDo('dice.roll', { id: twId(), expr: r.expr, rolls: r.rolls, total: r.total, why: r.why, info: { src: 'almanac', sys: C.book.id.replace(/^book-/, ''), verdict: r.verdict, ...(r.level && { level: r.level }), ...(pcId && { pc: pcId }), ...(ask && { button: ask }) } }); }
    else if (e.kind === 'chat' && e.text) { const sp = speakerOf(e.who); await twDo('chat.say', { id: twId(), text: e.text, ...(sp?.name && e.who !== 'gm' && { as: sp.name }) }); }
    twStatus = 'linked';
  } catch (err) { twStatus = 'send failed: ' + err.message; }
}
{ const lp = logPush; logPush = function (e) { lp(e); twSend(e); }; }
{ const sp0 = speakerOf; speakerOf = function (id) { return typeof id === 'string' && id.startsWith('tw:') ? { name: id.slice(3) + ' · at the table', icon: null } : sp0(id); }; }
// the table, coming in: rolls, says and asks (long poll)
let twPolling = false;
async function twPoll() {
  if (twPolling || !tw.on) return; twPolling = true;
  while (tw.on) {
    try {
      const first = !tw.after, r = await twGet(`/c/${tw.cid}/changes`, { kinds: 'chat,roll,ask', after: tw.after || '', wait: first ? 0 : 25 });
      if (!first) for (const ev of r.events || []) twIn(ev);   // the first read only takes the cursor: no replay of old talk
      tw.after = r.cursor || tw.after; twSave(); twStatus = 'linked';
    } catch (err) { twStatus = 'connection: ' + err.message; await new Promise(res => setTimeout(res, 5000)); }
  }
  twPolling = false;
}
function twIn(ev) {
  if (ev.kind === 'ask') { twAnswer(ev.ask || ev); return; }
  if (ev.kind === 'ping' || (ev.id && twSent.has(ev.id)) || (!ev.id && ev.you)) return;   // our own echoes, and pointing
  const who = ev.as || ev.by || 'Table';
  if (ev.roll) { if (ev.roll.info?.src === 'almanac') return;
    logPushRaw({ kind: 'roll', who: 'tw:' + who, ext: true, rec: { ext: true, label: ev.roll.why || ev.roll.expr || 'Roll', expr: ev.roll.expr, rolls: ev.roll.rolls || [], total: ev.roll.total, verdict: ev.roll.info?.verdict || '' } }); return; }
  if (ev.text) logPushRaw({ kind: 'chat', who: 'tw:' + who, ext: true, text: ev.text });
}
const logPushRaw = e => logPush(e);   // external entries carry ext, which twSend skips
// an ask from a pawn's Sheet menu: press the same dice button on this character's sheet
function twAnswer(ev) {
  const pcId = ev.pc || Object.keys(tw.pawns || {}).find(k => tw.pawns[k] === ev.pawn); const box = sheetEls[pcId];
  if (box) lsHydrate(box);   // a sheet far away is a live shell: draw it in full first (as flyTo does), so its buttons are there
  const b = box && [...box.querySelectorAll(ROLLSEL)].find(x => twButtonId(x) === ev.button);
  if (!b) { logPushRaw({ kind: 'say', who: 'gm', ext: true, text: `The table asked for “${ev.label || ev.button}”, which this sheet no longer has.` }); return; }
  twAskFor[pcId] = ev.id; b.click();
}
// the buttons a pawn carries: this sheet's own dice buttons, grouped by the section they sit in
const twButtonId = b => rollKey(b).replace(/[^a-z0-9|:_-]/gi, '').slice(0, 60);
// a sheet to read from: the live one, or, when it is a live shell far away (its .main a painted outline, the real contents
// kept in _lsHtml), a copy of the real contents in an inert document (no pictures load, nothing on the canvas changes)
const twInert = document.implementation.createHTMLDocument('');
function twSheetOf(pcId) { const box = sheetEls[pcId]; if (!box) return null; const m = box.querySelector(':scope > .main');
  if (!m || !m._lsHtml || m._lsShell !== m.firstElementChild) return box;
  const c = twInert.createElement('div'); c.className = box.className; c.dataset.id = box.dataset.id; c.innerHTML = '<div class="main">' + m._lsHtml + '</div>'; return c; }
function twButtons(pc) {
  const box = twSheetOf(pc.id); if (!box) return []; const seen = new Set(), out = [];
  box.querySelectorAll('.main ' + ROLLSEL).forEach(b => { const id = twButtonId(b); if (seen.has(id) || out.length >= 60) return; seen.add(id);
    let label = (b.getAttribute('aria-label') || b.dataset.label || (b.title || '').replace(/:.*$/, '') || b.textContent).replace(/^(Roll|Test)\s+/i, '').trim();
    if (/^(sheet roll|\d+ dic?e)$/i.test(label) || /^⚄/.test(label)) label = 'Roll the pool'; label = label.slice(0, 40);
    const h = b.closest('section')?.querySelector('h4, .sec, .ahead .an'), group = ((h && [...h.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('')) || 'Rolls').replace(/[^\w &'-]/g, '').trim().slice(0, 24) || 'Rolls';
    if (label) out.push({ id, label, group }); });
  return out;
}
async function twPutParty() {   // the table is the truth about which pawn is whose (desk.pc), so a reload or a second
  // browser never makes duplicates; every character goes at once
  const list = PCS.filter(pc => choicesOf(pc).name), sys = C.book.id.replace(/^book-/, '');
  try { const a = await twGet(`/c/${tw.cid}/a/${tw.area}/state`); tw.pawns = {}; for (const t of a.tokens || []) if (t.desk?.pc && (!t.desk.sys || t.desk.sys === sys)) tw.pawns[t.desk.pc] = t.id; } catch {}
  const used = Object.keys(tw.pawns).length;
  await Promise.all(list.map(async (pc, k) => {
    const name = choicesOf(pc).name, url = location.origin + location.pathname + '#pc=' + pc.id, desk = { url, pc: pc.id, sys, buttons: twButtons(pc) };
    try { if (!tw.pawns[pc.id]) { const id = twId('tok'), i = used + k; await twDo('token.create', { id, name, x: (i % 4) * 8, z: Math.floor(i / 4) * 8 }); tw.pawns[pc.id] = id; }
      await twDo('token.set', { id: tw.pawns[pc.id], name, sheet: url, desk }); } catch (err) { twStatus = `pawn ${name}: ${err.message}`; }
  }));
  twSave(); historyNote(`Put ${list.length} on the Turnip Works table`); twSnapshotSoon();
}
// the desk snapshot: mechanics only, for the AI seat
let twSnapT = 0;
function twSnapshotSoon() { if (!tw.on) return; clearTimeout(twSnapT); twSnapT = setTimeout(twSnapshot, 3000); }
async function twSnapshot() {
  const party = PCS.filter(pc => choicesOf(pc).name).map(pc => { const box = twSheetOf(pc.id);
    const nums = box ? [...box.querySelectorAll('.main .pv[data-prov]')].slice(0, 80).map(v => [v.dataset.prov, v.textContent.trim()]) : [];
    return { pc: pc.id, name: choicesOf(pc).name, player: pc.player || '', pawn: tw.pawns?.[pc.id] || null, values: Object.fromEntries(nums), buttons: twButtons(pc) }; });
  const sessions = (typeof allSessions === 'function' ? allSessions() : C.sessions).map(x => ({ n: x.n, title: x.title, date: x.date, prep: !!x.prep }));
  try { await twPostJson(`/c/${tw.cid}/desk`, { app: 'Turnip Works Desk', sys: C.book.id.replace(/^book-/, ''), book: C.book.fullTitle || C.book.title, party, sessions, page: location.origin + location.pathname }); } catch (err) { twStatus = 'snapshot: ' + err.message; }
}
{ const rs = renderSheet; renderSheet = function (pc) { rs(pc); twSnapshotSoon(); }; }
{ const rc = renderCopyPanel; renderCopyPanel = function () { rc(); renderStart(); }; }
// THE STORE (item 11; Harry: "keeping everything on the server except for the uploaded book"). Linked, this campaign's
// saved record (STORE_KEY: characters, notes and their dropped pictures, sessions, log, counts) lives with the TW
// campaign; this browser is a cache. The book, and anything cut from it, is never in that record (it lives in
// IndexedDB and window.__bookArt), so it never leaves: the same mechanical firewall as the bridge.
const twLocal = () => localStorage.getItem(STORE_KEY) || '{}';
async function twStorePost(raw) {
  const r = await fetch(`${tw.relay}/c/${tw.cid}/desk/store?seat=${encodeURIComponent(tw.token)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rev: tw.rev || 0, state: JSON.parse(raw) }) });
  const body = await r.json().catch(() => ({})); return { status: r.status, body };
}
let twStoreBusy = false;
async function twStoreSync(first = false) {
  if (!tw.on || twStoreBusy || FROZEN) return; twStoreBusy = true;
  try {
    const raw = twLocal();
    if (first) {   // on link and on load: the early read (top of this file) already took a newer server copy; here we only
      // merge when both sides changed (ours unsaved, theirs newer)
      const g = (await twEarly) || await twGet(`/c/${tw.cid}/desk/store`).catch(() => ({ rev: 0 }));
      if (g === 'reloading') return;
      if (g.rev && g.rev !== tw.rev) {
        const theirs = JSON.stringify(g.state || {});
        if (raw === '{}' || raw === tw.synced || !tw.rev) { if (theirs !== raw) { lsSet(STORE_KEY, theirs); tw.rev = g.rev; tw.synced = theirs; twSave(); location.reload(); return; } tw.rev = g.rev; tw.synced = theirs; twSave(); }
        else { tw.rev = g.rev; twSave(); lsSet(STORE_KEY, JSON.stringify(twMerge(JSON.parse(tw.synced || '{}'), JSON.parse(raw), g.state || {}))); }
      }
    }
    const now = twLocal(); if (now === tw.synced) return;
    let r = await twStorePost(now);
    if (r.status === 409) {   // someone saved since: keep their keys, except the ones we changed since our last sync
      const merged = JSON.stringify(twMerge(JSON.parse(tw.synced || '{}'), JSON.parse(now), r.body.state || {}));
      tw.rev = r.body.rev; lsSet(STORE_KEY, merged); r = await twStorePost(merged);
      if (r.ok || r.status === 200) historyNote('Merged changes saved at the table');
    }
    if (r.status === 200 && r.body.rev) { tw.rev = r.body.rev; tw.synced = twLocal(); twSave(); twRedraw(); }
    else throw new Error((r.body && (r.body.why || r.body.error)) || 'store ' + r.status);
  } catch (err) { twStatus = 'saving: ' + err.message; twRedraw(); }
  finally { twStoreBusy = false; }
}
function twMerge(base, ours, theirs) { const out = { ...theirs }; for (const k in ours) if (JSON.stringify(ours[k]) !== JSON.stringify(base[k])) out[k] = ours[k]; return out; }
setInterval(() => twStoreSync(), 4000);
// THE FRAGMENT: #tw=<pairing> links (and leaves the address bar at once: the seat token is not left in history),
// #pc=<id>, #rule=<id>, #session=<n> fly there. One window per table: a second tab for the same table hands its
// deep link to the first and says so.
const bc = (() => { try { return new BroadcastChannel('turnip-almanac'); } catch { return null; } })();
let twDup = false;
function deepGo(h) {
  const q = new URLSearchParams(h.replace(/^#/, ''));
  const pc = q.get('pc'), rule = q.get('rule'), sess = q.get('session');
  if (pc && pcById[pc]) setTimeout(() => flyTo(pc), 400);
  else if (rule && nodes[rule]) setTimeout(() => flyTo(rule), 400);
  else if (sess) { const x = (typeof sessionEls !== 'undefined' ? sessionEls : []).find(e => String(e.s.n) === sess); if (x) setTimeout(() => flyTo(x.id || x.card?.dataset.id), 400); }
}
async function hashIn() {
  const h = location.hash; if (!h || h === '#') return;
  const q = new URLSearchParams(h.slice(1)), pair = q.get('tw');
  if (pair) { q.delete('tw'); history.replaceState(null, '', location.pathname + location.search + (q.toString() ? '#' + q : ''));
    try { await twLink({ ...twPairing(pair), fresh: true }); } catch (err) { twStatus = err.message; toast({ msg: 'Could not link to Turnip Works', note: err.message }); } }
  deepGo(location.hash);
}
if (bc) {
  bc.onmessage = ev => { const m = ev.data || {}; if (m.page !== location.pathname) return;
    if (m.t === 'hello' && !twDup) bc.postMessage({ t: 'here', page: location.pathname, id: m.id });
    if (m.t === 'go' && !twDup) { if (m.pair) { try { twLink(twPairing(m.pair)); } catch {} } deepGo(m.hash || ''); toast({ msg: 'Opened here', note: 'Another tab asked for this table; it is this one.' }); } };
  const me = Math.random().toString(36).slice(2); let older = false;
  const on = ev => { if (ev.data?.t === 'here' && ev.data.id === me) older = true; }; bc.addEventListener('message', on);
  bc.postMessage({ t: 'hello', page: location.pathname, id: me });
  setTimeout(() => { bc.removeEventListener('message', on);
    if (older) { twDup = true; const q = new URLSearchParams(location.hash.slice(1)), pair = q.get('tw'); q.delete('tw');
      history.replaceState(null, '', location.pathname + location.search);
      bc.postMessage({ t: 'go', page: location.pathname, hash: '#' + q, pair });
      document.body.insertAdjacentHTML('beforeend', '<div id="dupnote"><b>This table is already open in another tab.</b><span>It has your link; you can close this one.</span></div>');
    } else hashIn(); }, 350);
} else hashIn();
addEventListener('hashchange', () => { if (/[#&]tw=/.test(location.hash)) hashIn(); else deepGo(location.hash); });
if (tw.on) { window.name = 'turnip-almanac:' + tw.cid; twLink({}).catch(err => { twStatus = err.message; toast({ msg: 'Could not reach the Turnip Works table', note: err.message }); }); }
// Options → Turnip Works. Pairing is a click (Harry, 20 Nov): TW's "Open the desk" opens this page with #tw=…, or
// this panel opens a new TW table that pairs back. No pasting.
const TW_HOME = (window.TW_HOME || 'https://turnipworks.net/').replace(/\/?$/, '/');
const twWin = () => 'turnip-works:' + (tw.cid || 'new');
function twOpen(extra = '') {   // TW, in its one named window: a second click focuses and re-points it
  if (!tw.on) return window.open(`${TW_HOME}?desk=${encodeURIComponent(location.origin + location.pathname)}`, twWin());
  const page = tw.page || TW_HOME; return window.open(`${page}#s=${tw.token}${tw.area ? '&area=' + tw.area : ''}${extra}`, twWin());
}
function openTwPanel() {
  document.querySelector('#twpanel')?.remove(); const p = document.createElement('div'); p.id = 'twpanel';
  const draw = () => { const pcs = PCS.filter(pc => choicesOf(pc).name);
    p.innerHTML = `<div class="th"><b>Turnip Works table</b><button data-tw="close" aria-label="Close">✕</button></div>
    <div class="tbody">${tw.on ? `<p>Linked to the table <b>${esc(tw.tableName || tw.cid || '')}</b>${tw.seatName ? ` as ${esc(tw.seatName)}` : ''}. Rolls and chat go both ways; this campaign is kept on the server (the book stays in this browser).<br><span class="st">${esc(twStatus || 'connecting…')}${tw.rev ? ` · saved, version ${tw.rev}` : ''}</span></p>
      <button class="btn" data-tw="open">Open the table in Turnip Works</button><button class="btn" data-tw="party">Put the party on the table</button>
      ${pcs.filter(pc => tw.pawns?.[pc.id]).map(pc => `<button class="btn" data-tw="focus" data-pc="${pc.id}">Show ${esc(choicesOf(pc).name)} on the table</button>`).join('')}
      <button class="btn" data-tw="unlink">Unlink</button>`
    : `<p>Not linked. Open this table from Turnip Works (its <b>Open the desk</b> menu), or start a new Turnip Works table for this campaign: it links back here by itself.</p><button class="btn" data-tw="new">Open a Turnip Works table for this campaign</button><span class="st">${esc(twStatus)}</span>`}</div>`; };
  draw(); document.body.appendChild(p); p.twDraw = draw;
  p.addEventListener('click', async ev => { const b = ev.target.closest('[data-tw]'); if (!b) return; const k = b.dataset.tw;
    if (k === 'close') return p.remove();
    try { if (k === 'new' || k === 'open') twOpen();
      if (k === 'focus') twOpen('&focus=' + tw.pawns[b.dataset.pc]);
      if (k === 'unlink') twUnlink(); if (k === 'party') { twStatus = 'putting the party on the table…'; draw(); await twPutParty(); twStatus = twStatus.startsWith('pawn') ? twStatus : 'party on the table'; }
    } catch (err) { twStatus = err.message; }
    draw(); });
}
const twRedraw = () => document.querySelector('#twpanel')?.twDraw?.();
Object.assign(window.almanac, { tw, twRollOf, twButtons, twIn, twLink, twPairing, twStoreSync, twAnswer });   // for tests
requestAnimationFrame(frame);
// Once the table has settled, the big blocks that skipped layout while it was being built (content-visibility: auto on
// the book's chapter blocks, so the sheets' many fitting measurements never re-laid out the whole book) become ordinary
// content. Left on auto, every block that a pan or zoom brought back on screen was laid out and repainted whole in one
// frame (measured 2026-11-30: a 0.65 s frame at 4x CPU throttle when panning over the bestiary). Painting them once and
// keeping that paint makes later pans free. Done in an idle moment; nothing about what is shown changes.
// (one chapter block at a time, nearest the view first, each in its own quiet moment: all at once was a ~4 s layout and
// paint at 4x CPU in the first minute, which stalled gestures; then html.settled, for anything else that waits on it)
const settleNow = () => { if (busyMoving()) { setTimeout(settleNow, 300); return; }
  const cx = cam.x + W() / cam.s / 2, cy = cam.y + H() / cam.s / 2, d = e => { const r = nodes[e.dataset.id]?.box; return r ? Math.hypot(r.x + r.w / 2 - cx, r.y + r.h / 2 - cy) : 1e12; };
  const b = [...document.querySelectorAll('.chapblk:not(.cvis)')].sort((p, q) => d(p) - d(q))[0];
  if (!b) { document.documentElement.classList.add('settled'); return; }
  b.classList.add('cvis'); (window.requestIdleCallback || (f => setTimeout(f, 200)))(settleNow, { timeout: 3000 }); };
(document.fonts?.ready || Promise.resolve()).then(() => setTimeout(() => (window.requestIdleCallback || (f => setTimeout(f, 200)))(settleNow, { timeout: 4000 }), 1500));
})();
