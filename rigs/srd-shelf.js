// The fifth-edition table's shelf as a tree (H, 30 Nov: "trees everywhere", our cards outrank the book's pages, truly
// different scales by importance). The engine lays any such tree out (src/app.js, "the shelf as a tree"); this file is
// only our organisation of the SRD: sections → groups → entries, each section with the book's pages as a strip of
// small thumbnails. The engine enforces the fan-out (every group holds 4–12 things: too many are split into bands,
// too few are merged with a neighbour), so groups here are named by what they mean, not by how big they are.
//   node:  { t: title, kids: [node | entry], w?: scale multiplier (importance, R2), lead?: entry, pages?: [[from, to]], art?: vignette id }
//   tree.names(title, parentTitle, node): a hand-written name for a heading the fan-out made, or nothing to keep it
//   entry: { e: print id, card?: 'stat' | 'class', h?: slip height, band?: label for split titles, tag?: slip line }
// Hand-written names for the headings the fan-out makes when it splits or joins a group (H, 30 Nov: short, plain names,
// not "Lifestyle and services (2 of 2) and buying magic" or "CR 0: Baboon to Goat"). Keyed by the generated name, or by
// "parent › generated" where one name comes up under several parents. Rules below the table cover whole families.
const SHELF_NAMES = {
  'Gaining levels (1 of 2)': 'Levels and tiers', 'Gaining levels (2 of 2)': 'Starting at higher levels',
  'Multiclassing and trinkets (1 of 2)': 'Multiclassing', 'Multiclassing and trinkets (2 of 2)': 'Multiclass spells and trinkets',
  'Becoming a sorcerer (1 of 2)': 'Becoming a sorcerer', 'Becoming a sorcerer (2 of 2)': 'Metamagic and spells',
  'Becoming a warlock, C–D': 'Becoming a warlock', 'Becoming a warlock, E–M': 'Eldritch invocations', 'Becoming a warlock, M–W': 'Pacts and spells',
  'Feats › Part 1 of 2': 'General feats', 'Feats › Part 2 of 2': 'Fighting styles',
  'Conditions, B–G': 'Conditions, A to G', 'Conditions, I–U': 'Conditions, I to U',
  'Tables inside spells (1 of 2)': 'Tables inside spells', 'Tables inside spells (2 of 2)': 'More spell tables',
  'Transmutation, A–H': 'Transmutation', 'Transmutation, K–S': 'More transmutation',
  'Mounts and vehicles (1 of 2)': 'Mounts and saddles', 'Mounts and vehicles (2 of 2)': 'Vehicles',
  'Lifestyle and services (1 of 2)': 'Lifestyles', 'Lifestyle and services (2 of 2) and buying magic': 'Services and buying magic',
  'Crafting (1 of 2)': 'Crafting gear and potions', 'Crafting (2 of 2)': 'Scribing scrolls',
  'Common, varying and by bonus, armour to wands': 'Any rarity: arms, potions, wands', 'Common, varying and by bonus, scrolls and wondrous items': 'Any rarity: scrolls and wondrous items',
  'Rules glossary › G–C': 'A to C', 'Rules glossary › D–D': 'D', 'Rules glossary › D–G': 'D to G', 'Rules glossary › H–P': 'H to P', 'Rules glossary › R–W': 'R to W',
  'G–A': 'Conventions and A', 'A–O': 'A and B', 'A to C › C': 'C, continued',
};
function shelfNames(t, parentT) {
  const hit = SHELF_NAMES[`${parentT} › ${t}`] || SHELF_NAMES[t]; if (hit) return hit;
  let m;
  if ((m = /^Class features, levels (.*)$/.exec(t))) return `Features at levels ${m[1]}`;
  // a creature type's challenge bands carry the type (H: "Beasts, challenge 1–2")
  const kind = /^Beasts/.test(parentT) ? 'Beasts' : /^Monstrosities/.test(parentT) ? 'Monstrosities' : '';
  if (kind && (m = /^Challenge (.*)$/.exec(t))) return `${kind}, challenge ${m[1]}`;
  return null;
}
window.SHELF = function ({ print, R }) {
  const D = R.D, byId = Object.fromEntries(print.map(p => [p.id, p]));
  const inPages = (a, b) => print.filter(p => !p.home && p.page >= a && p.page <= b && p.kind !== 'art' && p.kind !== 'monster' && p.kind !== 'item');
  const slip = (p, more) => ({ e: p.id, ...more });
  // split a run of entries where a heading starts a new group: heads = [[group title, first entry's title], …]
  function byHeads(list, heads, more) {
    const out = heads.map(([t]) => ({ t, kids: [] })); let at = 0;
    list.forEach(p => { const nx = heads.findIndex(([, first], i) => i > at && first === p.title); if (nx > at) at = nx; out[at].kids.push(slip(p, more)); });
    return out.filter(g => g.kids.length);
  }
  const used = new Set(), take = list => { list.forEach(p => used.add(p.id)); return list; };
  const crN = cr => (cr || '0').includes('/') ? 1 / +cr.split('/')[1] : +cr;
  const capital = s => s.charAt(0).toUpperCase() + s.slice(1);
  const ord = n => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0] || 'th');

  // ---------------------------------------------------------------- Character creation and classes
  const ccRules = take(inPages(19, 27));
  const making = byHeads(ccRules, [['Choosing a class and origin', 'Choose a Character Sheet'], ['Languages and ability scores', 'Choose Languages'],
    ['Alignment and details', 'Step 4: Alignment'], ['Gaining levels', 'Level Advancement'], ['Multiclassing and trinkets', 'Multiclassing']]);
  const classSlips = take(inPages(28, 82));
  // a class's entries run from its heading to the next class's heading, in the book's order
  const starts = D.classes.map(c => classSlips.findIndex(p => p.id === c.src));
  const classes = D.classes.map((c, ci) => {
    const featIds = new Set(c.features.map(f => f.id)), lvOf = Object.fromEntries(c.features.map(f => [f.id, f.lv]));
    const end = Math.min(...starts.filter(s => s > starts[ci]), classSlips.length), mine = classSlips.slice(starts[ci] + 1, end);
    const subAt = mine.findIndex(p => /-subclass-/.test(p.id) || p.id === c.subclass?.src);
    const sub = subAt >= 0 ? mine.slice(subAt) : [], rest = subAt >= 0 ? mine.slice(0, subAt) : mine;
    const feats = rest.filter(p => featIds.has(p.id)), intro = rest.filter(p => !featIds.has(p.id));
    return { t: c.name, id: 'class-' + c.id, lead: { e: c.src, card: 'class' }, kids: [
      { t: `Becoming a ${c.name.toLowerCase()}`, kids: intro.map(p => slip(p)) },
      { t: 'Class features', kids: feats.map(p => slip(p, { band: 'level ' + lvOf[p.id] })) },
      ...(sub.length ? [{ t: `Subclass: ${c.subclass?.name || 'the book’s'}`, kids: sub.map(p => slip(p)) }] : []),
    ] };
  });
  const origins = take(inPages(83, 86)), feats = take(inPages(87, 88));
  const species = origins.filter(p => p.page >= 83 && !feats.includes(p) && print.indexOf(p) >= print.findIndex(q => q.id === 'srd-character-species'));
  const backgrounds = origins.filter(p => !species.includes(p) && !feats.includes(p));
  const characters = { t: 'Character creation and classes', art: 'section-character-creation', w: 1.27, pages: [[19, 88]], kids: [
    { t: 'Making a character', kids: making },
    { t: 'Classes', art: 'section-classes', kids: classes },
    { t: 'How species work', kids: species.slice(0, species.findIndex(p => p.title === 'Dragonborn')).map(p => slip(p)) },
    { t: 'The species', kids: species.slice(species.findIndex(p => p.title === 'Dragonborn')).map(p => slip(p)) },
    { t: 'Backgrounds', kids: backgrounds.map(p => slip(p)) },
    { t: 'Feats', kids: byHeads(feats, [['Origin feats', 'Feat Descriptions'], ['General feats', 'General Feats'], ['Fighting style feats', 'Fighting Style Feats'], ['Epic boons', 'Epic Boon Feats']]) },
  ] };

  // ---------------------------------------------------------------- Playing the game, the glossary, conditions
  const play = take(inPages(1, 18));
  const condNames = new Set(D.conditions.map(c => c.name));
  const gloss = take(inPages(176, 191)), conds = gloss.filter(p => condNames.has(p.title)), words = gloss.filter(p => !condNames.has(p.title));
  // a glossary entry's letter; a table printed under an entry (Water Needs per Day under Dehydration) keeps its entry's
  // (a run of entries whose letter is above or below both neighbours is such a table, or a sub-entry)
  const gBand = words.map(p => p.title[0].toUpperCase()), runs = [];
  gBand.forEach((b, i) => { if (!runs.length || runs.at(-1).b !== b) runs.push({ b, i0: i, i1: i }); else runs.at(-1).i1 = i; });
  const orig = runs.map(r => r.b), fixed = orig.slice();
  for (let r = 1; r < runs.length - 1; r++) { const p = orig[r - 1], n = orig[r + 1], b = orig[r];
    if (runs[r].i1 - runs[r].i0 < 2 && ((b > p && b > n) || (b < p && b < n))) fixed[r] = fixed[r - 1]; }
  const firstA = gBand.indexOf('A'); for (let i = 0; i < firstA; i++) gBand[i] = 'A';   // front matter (Glossary Conventions) files under A
  runs.forEach((r, k) => { for (let i = Math.max(r.i0, firstA); i <= r.i1; i++) gBand[i] = fixed[k]; });
  const playing = { t: 'Playing the game', art: 'section-playing-the-game', w: 1.27, pages: [[1, 18], [176, 191], [192, 203]], kids: [
    { t: 'Abilities and tests', kids: byHeads(play.filter(p => print.indexOf(p) < print.findIndex(q => q.id === 'srd-actions')),
      [['Abilities', 'Rhythm of Play'], ['D20 tests', 'D20 Tests'], ['Saving throws and attacks', 'Saving Throws'], ['Advantage and proficiency', 'Rolling 20 or 1'], ['Skills', 'Skills']]) },
    { t: 'Actions and exploration', kids: byHeads(play.filter(p => print.indexOf(p) >= print.findIndex(q => q.id === 'srd-actions') && p.page <= 12),
      [['Actions', 'Actions'], ['Social interaction', 'Social Interaction'], ['Vision and light', 'Exploration'], ['Objects', 'Interacting with Objects'], ['Hazards and travel', 'Hazards']]) },
    { t: 'Combat', kids: byHeads(play.filter(p => p.page >= 13 && print.indexOf(p) < print.findIndex(q => q.id === 'srd-damage-and-healing')),
      [['The order of combat', 'Combat'], ['Movement and position', 'Movement and Position'], ['Making an attack', 'Making an Attack'], ['Mounted and underwater', 'Mounted Combat']]) },
    { t: 'Damage and healing', kids: byHeads(play.filter(p => print.indexOf(p) >= print.findIndex(q => q.id === 'srd-damage-and-healing')),
      [['Damage', 'Damage and Healing'], ['Resistance and healing', 'Resistance and Vulnerability'], ['Dropping to 0', 'Dropping to 0 Hit Points'], ['Temporary hit points', 'Temporary Hit Points']]) },
    { t: 'Conditions', w: 1.27, kids: conds.map(p => slip(p, { band: p.title[0] })) },
    { t: 'Rules glossary', kids: words.map((p, i) => slip(p, { band: gBand[i] })) },
  ] };

  // ---------------------------------------------------------------- Spells: by level, then school
  const spellIds = new Set(D.spells.map(s => s.src)), spellRules = take(inPages(103, 175)).filter(p => !spellIds.has(p.id));
  const crafting = spellRules.filter(p => p.page === 103 || ['Wearing and Wielding Items'].includes(p.title)); crafting.forEach(p => used.add(p.id));
  const howSpells = spellRules.filter(p => !crafting.includes(p));
  const firstTable = howSpells.findIndex(p => p.title === 'Animated Object');
  const sp = D.spells.filter(s => byId[s.src]);
  const comp = s => [...s.comp].join(', ') + (s.mat ? ' (costly)' : '');
  const spTag = s => `${s.lv ? ord(s.lv) + '-level' : 'Cantrip,'} ${s.school.toLowerCase()} · ${s.time} · ${s.range} · ${comp(s)} · ${s.dur}${s.conc ? ', concentration' : ''}${s.ritual ? ' · ritual' : ''}`;
  const schools = [...new Set(sp.map(s => s.school))].sort();
  // the spells by level come first, cantrips (level 0) leading (H, 2 Dec: he looked for Minor Illusion under 1st and 2nd level)
  const spells = { t: 'Spells', art: 'section-spells', pages: [[103, 175]], kids: [
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(lv => ({ t: lv ? `${ord(lv)}-level spells` : 'Cantrips (level 0)', kids: schools.map(sc => ({ t: sc,
      kids: sp.filter(s => s.lv === lv && s.school === sc).sort((a, b) => a.name.localeCompare(b.name)).map(s => ({ e: s.src, h: 196, tag: spTag(s), band: s.school })) })).filter(g => g.kids.length) })),
    { t: 'How spells work', kids: [{ t: 'Gaining and casting', kids: howSpells.slice(0, howSpells.findIndex(p => p.title === 'School of Magic')).map(p => slip(p)) },
      { t: 'Reading a spell', kids: howSpells.slice(howSpells.findIndex(p => p.title === 'School of Magic'), firstTable).map(p => slip(p)) },
      { t: 'Tables inside spells', kids: howSpells.slice(firstTable).map(p => slip(p)) }] },
  ] };
  sp.forEach(s => used.add(s.src));

  // ---------------------------------------------------------------- Bestiary: by creature type, then challenge
  const monRules = take(inPages(254, 257));
  const baseType = t => { const m = /^Swarm of Tiny (.*?)s?$/.exec(t); return (m ? m[1] : t).replace(/ \(.*\)$/, ''); };
  const sub = t => (/\((.*)\)/.exec(t) || [])[1] || '';
  const mons = D.monsters.filter(m => byId[m.src]).map(m => ({ m, ty: baseType(m.type), sub: sub(m.type), n: crN(m.cr) })).sort((a, b) => a.n - b.n || a.m.name.localeCompare(b.m.name));
  const card = x => ({ e: x.m.src, card: 'stat', w: 0.62, band: 'challenge ' + x.m.cr });
  const of = (pred, title) => ({ t: title, kids: mons.filter(pred).map(card) });
  const T = ty => mons.filter(x => x.ty === ty);
  const fam = ['Black', 'Blue', 'Green', 'Red', 'White', 'Brass', 'Bronze', 'Copper', 'Gold', 'Silver'];
  const dragons = T('Dragon'), inFam = c => x => new RegExp(`\\b${c} Dragon`).test(x.m.name);
  const bestiary = { t: 'Bestiary', art: 'section-bestiary', pages: [[254, 364]], kids: [
    { t: 'Reading a stat block', kids: byHeads(monRules, [['The stat block', 'Stat Block Overview'], ['Armor, hit points, speed', 'Armor Class'], ['Abilities and defenses', 'Ability Scores'],
      ['Gear, senses, languages', 'Gear'], ['Challenge and experience', 'Challenge Rating'], ['Traits and actions', 'Traits']]) },
    // the book's Animals chapter folds in here: animals are Beasts (our tree goes by creature type, not by chapter)
    { t: 'Beasts and animals', kids: T('Beast').map(card) },
    { t: 'Celestials and fiends', kids: [{ t: 'Celestials', kids: T('Celestial').map(card) }, of(x => x.ty === 'Fiend' && x.sub === 'Demon', 'Demons'), of(x => x.ty === 'Fiend' && x.sub === 'Devil', 'Devils'), of(x => x.ty === 'Fiend' && !x.sub, 'Other fiends')] },
    { t: 'Constructs, oozes and plants', kids: [of(x => x.ty === 'Construct', 'Constructs'), of(x => x.ty === 'Ooze', 'Oozes'), of(x => x.ty === 'Plant', 'Plants')] },
    { t: 'Dragons', kids: [...fam.map(c => ({ t: `${c} dragons`, kids: dragons.filter(inFam(c)).map(card) })), { t: 'Other dragons', kids: dragons.filter(x => !fam.some(c => inFam(c)(x))).map(card) }] },
    { t: 'Elementals and fey', kids: [{ t: 'Elementals', kids: T('Elemental').map(card) }, of(x => x.ty === 'Fey' && !x.sub, 'Fey'), of(x => x.ty === 'Fey' && x.sub === 'Goblinoid', 'Goblinoids')] },
    { t: 'Giants and humanoids', kids: [of(x => x.ty === 'Giant', 'Giants'), { t: 'Humanoids', kids: T('Humanoid').map(card) }] },
    { t: 'Monstrosities', kids: T('Monstrosity').map(card) },
    { t: 'Aberrations and undead', kids: [of(x => x.ty === 'Aberration', 'Aberrations'), { t: 'Undead', kids: T('Undead').map(card) }] },
  ] };
  const placed = new Set(); const walk = n => (n.kids || []).forEach(k => k.e ? placed.add(k.e) : walk(k)); walk(bestiary);
  const strays = mons.filter(x => !placed.has(x.m.src)); if (strays.length) bestiary.kids.push({ t: 'Other creatures', kids: strays.map(card) });

  // ---------------------------------------------------------------- Magic items: by rarity, then kind
  const itemRules = take(inPages(204, 253));
  const rarOf = it => typeof it.rarity === 'string' ? it.rarity : 'by bonus';
  const items = D.items.filter(i => byId[i.src]);
  const kindName = { 'Wondrous Item': 'Wondrous items', Armor: 'Armour', Weapon: 'Weapons', Potion: 'Potions', Ring: 'Rings', Rod: 'Rods', Scroll: 'Scrolls', Staff: 'Staffs', Wand: 'Wands' };
  const kinds = ['Armor', 'Weapon', 'Potion', 'Ring', 'Rod', 'Staff', 'Wand', 'Scroll', 'Wondrous Item'];
  const rarity = (title, pred) => ({ t: title, kids: kinds.map(k => ({ t: kindName[k], kids: items.filter(i => pred(rarOf(i)) && i.category === k).sort((a, b) => a.name.localeCompare(b.name)).map(i => ({ e: i.src, h: 250, band: kindName[k] })) })).filter(g => g.kids.length) });
  const magic = [
    { t: 'How magic items work', art: 'section-magic-items', kids: byHeads(itemRules, [['Categories', 'Magic Item Categories'], ['Rarity and use', 'Magic Item Rules'], ['Crafting', 'Crafting Magic Items'], ['Sentient items', 'Sentient Magic Items']]) },
    rarity('Common, varying and by bonus', r => ['common', 'varies', 'by bonus'].includes(r)), rarity('Uncommon', r => r === 'uncommon'), rarity('Rare', r => r === 'rare'),
    rarity('Very rare', r => r === 'very rare'), rarity('Legendary and artifacts', r => r === 'legendary' || r === 'artifact'),
  ];

  // ---------------------------------------------------------------- Equipment: by kind
  const eq = take(inPages(89, 102));
  const eqG = Object.fromEntries(byHeads(eq, [['Coins', 'Coins'], ['Weapons', 'Weapons'], ['Weapon properties', 'Properties'], ['Weapon mastery', 'Mastery Properties'], ['Armour', 'Armor'], ['Tools', 'Tools'],
      ['Adventuring gear', 'Adventuring Gear'], ['Mounts and vehicles', 'Mounts and Vehicles'], ['Lifestyle and services', 'Lifestyle Expenses'], ['Buying magic', 'Magic Items']]).map(g => [g.t, g]));
  const pickG = (...t) => t.map(x => eqG[x]).filter(Boolean);
  // mundane gear and magic items share a section (Harry's fan-out: five big sections read at a glance, not seven of
  // which two were too small to name from the overview); the mundane groups weigh more (players reach for them)
  const gear = { t: 'Equipment and magic items', art: 'section-equipment', pages: [[89, 102], [204, 253]], kids: [
    { t: 'Weapons and armour', w: 1.27, kids: pickG('Coins', 'Weapons', 'Weapon properties', 'Weapon mastery', 'Armour') },
    { t: 'Gear, tools and mounts', w: 1.27, kids: pickG('Tools', 'Adventuring gear', 'Mounts and vehicles') },
    { t: 'Living, buying and crafting', w: 1.27, kids: [...pickG('Lifestyle and services', 'Buying magic'), { t: 'Crafting', kids: crafting.map(p => slip(p)) }] },
    ...magic,
  ] };

  // ---------------------------------------------------------------- Gameplay toolbox (smaller: the GM's drawer)
  const tb = take(inPages(192, 203));
  playing.kids.push({ t: 'The game master’s toolbox', w: 0.79, kids: byHeads(tb, [['Travel', 'Travel Pace'], ['Creating a background', 'Creating a Background'], ['Curses and contagions', 'Curses and'],
    ['Environmental effects', 'Environmental Effects'], ['Fear and poison', 'Fear and Mental Stress'], ['Traps and encounters', 'Traps']]) });

  // anything the tree did not place keeps a home (nothing is lost): it joins the section whose pages hold it
  const tree = { t: 'SRD 5.2.1', kids: [characters, playing, spells, bestiary, gear], names: shelfNames };
  const rest = print.filter(p => !p.home && p.kind !== 'art' && p.kind !== 'monster' && p.kind !== 'item' && !used.has(p.id));
  rest.forEach(p => { const s = tree.kids.find(s => (s.pages || []).some(([a, b]) => p.page >= a && p.page <= b)) || playing; let g = s.kids.find(k => k.t === 'More from these pages');
    if (!g) s.kids.push(g = { t: 'More from these pages', kids: [] }); g.kids.push(slip(p)); });
  return tree;
};
