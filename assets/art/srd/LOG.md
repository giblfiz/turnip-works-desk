# Provenance

Every image: generated 2026-11-30 to 2026-12-02 for this project (Gemini’s image tool, then Codex image_gen once Gemini’s quota ran out). One house style, put verbatim at the top of every prompt:

> Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
> - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
> - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
> - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
> - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
> - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
> - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
> - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.

Each worker brief also said: the image tool only, no code drawing, no web APIs, no other files read.
Accepted: 49. Rejected and regenerated (or dropped) after our own check at card size: 8
- class-fighter attempt 1 (ours): shield hand gripping the shield's face, letter-like marks on the breastplate; replaced by the worker's attempt 2
- worker self-rejections before keeping: class-barbarian x2 (second axe; framing), class-bard x1 (extra horn point, bow hold)
- mon-adult-red-dragon b04 (ours): two tails; regenerated in b11
- class-ranger b03 (ours): bowstring missing its lower half; replaced by the b12 retry
- worker self-rejections: class-ranger b12 x1 (half draw, hawk inside the bowstring), class-warlock x1 (rune-like etching on the dagger)
- section-playing-the-game codex-s1 (ours): read as a famous fellowship pastiche (braided dwarf, blond elf archer, barefoot halfling with a frying pan) and an all-white cast; regenerated
- section-classes codex-s1 (ours): a pointed-hat white-bearded wizard of a famous look and an all-white cast; regenerated
- mon-hobgoblin-warrior codex-m3 (ours): samurai-coded (lacquered lamellar, topknot), a culture-coded monster and close to an old publisher look; our brief's 'lacquered' invited it; regenerated as a plain iron-and-mail soldier

### class-barbarian.webp  (srd-barbarian)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A barbarian in action: a broad-shouldered middle-aged human woman with dark brown skin and grey-streaked braided hair, mid-swing with a two-handed greataxe, mouth open in a battle roar, wearing furs, leather and a bear-claw necklace, one foot planted on a rock. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (aspect ratio 3:4): A barbarian in action: a broad-shouldered middle-aged human woman with dark brown skin (rendered with warm transparent burnt-umber and raw-sienna watercolour wash over crisp hand-drawn dip-pen ink cross-hatching) and grey-streaked braided hair, mid-swing with a two-handed greataxe, mouth open in a battle roar, wearing furs, leather and a bear-claw necklace, one foot planted on a rock. Dynamic diagonal mid-swing action pose: her torso twists as she cleaves through the air with the heavy plain-steel two-handed greataxe, with BOTH of her hands gripping the long straight wooden haft of the greataxe firmly together (both hands wrapped around the weapon shaft, five fingers on each hand, no empty raised fist) and delicate ink motion lines trailing the blade. Zero runes, zero markings, and zero symbols on the axe blade or armour. Full figure including the entire greataxe blade, haft, boots, and rock is framed well inside the page with a wide margin of pure blank white paper on all four sides and clean white paper at all edges and corners.
- Attempts: 3. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 476x600 WebP.

### class-bard.webp  (srd-bard)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A bard in action: a slender young tiefling man with small curled horns, a long tail and dark curly hair, leaping onto a tavern stool while playing a fiddle, coat-tails flying, a few motes of magical light spiralling off the strings like musical sparks. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (aspect ratio 3:4): A bard in action: a slender young tiefling man with small curled horns, a long tail and dark curly hair, leaping onto a tavern stool while playing a fiddle, coat-tails flying, a few motes of magical light spiralling off the strings like musical sparks (exactly two symmetrical small curled ram-like horns emerging cleanly from his brow, proper fiddle hold with right hand gripping the frog end of the violin bow and left hand fingering the neck with five fingers per hand, tiny glowing dots of light only with zero musical note symbols or text, full figure including horns, fiddle, bow, coat-tails, single tail, boots, and four-legged wooden stool completely inside wide clean white paper margins on all four sides).
- Attempts: 2. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 433x600 WebP.

### class-cleric.webp  (srd-cleric)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A cleric in action: an elderly East Asian man with a long white beard, wearing chain mail under a simple tabard, holding up a sun-disc holy symbol that radiates soft golden light, a flanged mace in his other hand, standing firm. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (aspect ratio 3:4): A cleric in action: an elderly East Asian man with a long white beard, wearing chain mail under a simple tabard, holding up a sun-disc holy symbol that radiates soft golden light, a flanged mace in his other hand, standing firm (purely geometric sun-disc and plain tabard with zero characters, runes, or text; full figure from raised sun-disc and radiating light down to boots and flanged mace completely inside wide clean white paper margins on all four sides).
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 426x600 WebP.

### class-druid.webp  (srd-druid)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A druid in action: a weathered human woman with olive skin and close-cropped white hair, in layered moss-green and brown robes, sweeping a gnarled wooden staff so that thorny vines burst up from the ground, a fox crouched at her feet, leaves whirling. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (aspect ratio 3:4): A druid in action: a weathered human woman with olive skin and close-cropped white hair, in layered moss-green and brown robes, sweeping a gnarled wooden staff so that thorny vines burst up from the ground, a fox crouched at her feet, leaves whirling (no runes or markings anywhere; correct human and fox anatomy; keep the entire figure, staff, bursting vines, fox, and all whirling leaves well inside wide clean white paper margins so all four edges and corners remain pure blank white paper).
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 523x600 WebP.

### class-fighter.webp  (srd-fighter)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A fighter in action: a stocky dwarf woman with a thick red braid, in battered plate armour, braced behind a round shield and thrusting a longsword forward, scarred and determined. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (aspect ratio 3:4): A fighter in action: a stocky dwarf woman with a thick red braid, in battered plate armour, braced behind a round shield and thrusting a longsword forward, scarred and determined (viewer sees the convex outer front face of the plain battered wooden-and-iron round shield with a central metal boss held on her left arm protecting her torso, with her left arm hidden behind the shield and her right gauntlet properly gripping the hilt of a straight longsword thrusting forward; zero runes, emblems, or lettering anywhere; full figure including entire longsword tip, round shield, thick red braid, and armoured boots completely inside wide clean white paper margins on all four sides).
- Attempts: 2. Our check: worker's attempt 2 (it preferred attempt 1 for a faint edge line, which our edge fade removes); attempt 1 rejected by us: shield hand gripping the front of the shield and letter-like marks on the breastplate.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 555x600 WebP.

### class-monk.webp  (srd-monk)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A monk in action: a tall lean Black woman with short natural hair, in simple wrapped linen garments and cloth hand-wraps, caught mid-air in a high flying kick, barefoot, a swirl of motion lines and dust below. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (aspect ratio 3:4): A monk in action: a tall lean Black woman with short natural hair, in simple wrapped linen garments and cloth hand-wraps, caught mid-air in a high flying kick, barefoot, a swirl of motion lines and dust below (plain linen garments with no symbols or characters; clean athletic anatomy with two arms, two legs, five fingers per hand, and five toes per bare foot; entire airborne figure, kicking foot, and swirl of ink motion lines and dust below completely inside wide clean white paper margins on all four sides).
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 473x600 WebP.

### class-paladin.webp  (srd-paladin)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A paladin in action: a big green-skinned orc man with small tusks and a neat black beard, in heavy plate armour and a white surcoat, raising a longsword that glows with holy light, a kite shield on his other arm, solemn and protective. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (3:4 portrait aspect ratio): A paladin in action: a big green-skinned orc man with small tusks and a neat black beard, in heavy plate armour and a white surcoat, raising a longsword that glows with holy light, a kite shield on his other arm, solemn and protective. Full-body spot vignette centered with generous blank white paper margins on all four sides, ensuring the entire tip of the raised sword, shield, and feet are completely visible well inside the white page edges; the holy light around the blade is rendered with fine radiating ink lines and a delicate pale ochre watercolour wash against pure white paper.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 397x600 WebP.

### class-ranger.webp  (srd-ranger)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A ranger in action: a freckled elf woman with pointed ears and auburn hair, in a hooded green-brown travelling cloak, kneeling in ferns and drawing a longbow to full draw, a hawk taking off from her shoulder. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (3:4 vertical portrait composition, centered with wide blank white paper margins on all four sides):
  > A ranger in action: a freckled elf woman with pointed ears and auburn hair, in a hooded green-brown travelling cloak (hood down/back so her pointed ears, freckles, and auburn hair are clearly visible), kneeling in forest ferns and drawing a curved wooden longbow to a deep full draw: her bow arm is fully extended forward holding the bow grip, and her drawing hand is pulled all the way back to anchor beside her cheek/jaw, holding the nock of the arrow so the single taut bowstring runs cleanly from the upper bow tip to her drawing hand and from her drawing hand down to the lower bow tip in a sharp, unmistakable V shape (nothing obstructing the bow or bowstring). A hawk is taking off upward from her back shoulder (her drawing-arm shoulder, completely clear of the bow and bowstring), wings spread wide as it launches into flight. Keep the longbow's upper and lower tips, the arrow point, the hawk's full spread wings, her kneeling boots, cloak, and the small cluster of ink ferns completely inside generous margins of pure unshaded white paper on all four edges and corners.
- Attempts: 2. Our check: retry (b12) with a V-shaped bowstring note; worker's attempt 2; the first ranger (b03) was replaced.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 457x600 WebP.

### class-rogue.webp  (srd-rogue)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A rogue in action: a grinning halfling man with tousled black hair and light brown skin, in dark leather, crouched on a narrow rooftop ledge with a dagger in each hand, ready to spring, a coin pouch on his belt. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (aspect ratio 3:4): A rogue in action: a grinning halfling man with tousled black hair and light brown skin, in dark leather, crouched on a narrow rooftop ledge with a dagger in each hand, ready to spring, a coin pouch on his belt. He has nimble, compact halfling proportions and crouches coiled on a small vignette section of a narrow stone-and-slate rooftop ledge whose loose ink lines and light muted wash fade quickly into pure blank white paper well before all four image edges (no sky, no background buildings, no border). Each of his two hands (five fingers each, anatomically accurate) firmly grips the hilt of one plain unornamented steel dagger; a plain tied leather coin pouch hangs from his belt with zero symbols, runes, or text anywhere. Full figure including both dagger tips and the small rooftop ledge vignette is framed completely inside a wide margin of clean white paper on all four sides and corners.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 460x600 WebP.

### class-sorcerer.webp  (srd-sorcerer)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A sorcerer in action: a bronze-scaled dragonborn woman (dragon-headed humanoid, no wings, no tail), in flowing robes whipped by wind, unleashing a torrent of flame from both open hands, her eyes glowing. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (3:4 portrait aspect ratio): A sorcerer in action: a bronze-scaled dragonborn woman (dragon-headed humanoid, no wings, no tail), in flowing robes whipped by wind, unleashing a torrent of flame from both open hands, her eyes glowing. Strictly wingless and tailless bipedal dragon-headed humanoid (no wings on back, no tail). Full-body spot vignette centered on plain white paper with generous blank white margins on all four sides; the swirling torrent of flame is rendered with dynamic hand-drawn ink linework and transparent ochre, raw sienna, and madder-red watercolour washes that stay compactly inside the frame and fade cleanly into pure white paper well before all four edges, with no dark background or smoke cloud.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 476x600 WebP.

### class-warlock.webp  (srd-warlock)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A warlock in action: a pale, red-haired human woman in a long dark coat, one hand outstretched hurling a crackling beam of violet eldritch energy, a faint shadowy shape of a huge watching eye looming behind her shoulder, a pact dagger in her other hand. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (3:4 vertical portrait composition, centered with wide blank white paper margins on all four sides):
  > A warlock in action: a pale, red-haired human woman (human rounded ears, five fingers on each hand) in a long dark coat, standing in a dynamic casting stance with one hand outstretched hurling a crackling beam of muted violet eldritch energy (drawn as jagged dip-pen ink lightning-like arcs and a restrained translucent dusty-violet watercolour wash, with NO runes, sigils, or letter-like symbols, tapering off inside the composition well before reaching the image edge), a faint shadowy shape of a huge watching eye looming behind her shoulder (delicate ink cross-hatching and pale smoky wash floating behind her shoulder and fading softly into the pure white paper well inside the margins, with NO dark background rectangle), and a curved dark-iron pact dagger held properly by its hilt in her other hand (the dagger blade must be completely smooth, plain, unengraved steel with NO runes, glyphs, inscriptions, or decorative marks on the blade or fuller). Keep her entire coat hem, boots, pact dagger, eldritch beam, and the faint looming eye completely inside wide margins of pure unshaded white paper on all four edges and corners.
- Attempts: 2. Our check: accepted at card size on candlelit parchment (ranger: retry, bowstring now complete).
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 489x600 WebP.

### class-wizard.webp  (srd-wizard)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A wizard in action: a middle-aged South Asian woman with spectacles and a grey-streaked bun, in a deep blue robe, a thick spellbook floating open before her (pages blank or covered only in abstract squiggles, no readable writing), conjuring a crackling orb of arcane light between her hands. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (aspect ratio 3:4): A wizard in action: a middle-aged South Asian woman with spectacles and a grey-streaked bun, in a deep blue robe (rendered as a restrained transparent deep slate-blue watercolour wash over hand-drawn dip-pen ink cross-hatching), full figure standing in a dynamic casting stance with a generous margin of plain white paper around her on all four sides. A thick leather-bound spellbook floats open in the air before her with completely blank, unprinted pages (no writing, no runes, no symbols, no lines or marks on the pages or cover). Between her two hands (five fingers on each hand, anatomically accurate) she conjures a crackling orb of arcane light, drawn strictly with crisp dip-pen ink energy arcs and a light pale-ochre watercolour wash on pure white paper with no digital glow and clean white paper at all four edges and corners.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 423x600 WebP.

### mon-adult-red-dragon.webp  (srd-mon-adult-red-dragon)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A great red dragon: a massive winged red dragon with swept-back horns, a frilled spine and long tail, perched on a rocky outcrop, wings half spread, breathing a gout of fire. Exactly ONE tail, four legs and two wings, anatomy clearly connected. Aspect 4:3.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (horizontal 4:3 aspect ratio): A great red dragon: a massive winged red dragon with swept-back horns, a frilled spine and long tail, perched on a rocky outcrop, wings half spread, breathing a gout of fire. Exactly ONE tail, four legs and two wings, anatomy clearly connected. Render the dragon in hand-drawn dip-pen black ink linework and fine cross-hatching tinted with restrained transparent washes of deep madder red, raw sienna, warm ochre, and burnt umber, with dusty slate blue and muted sage washes on the rocky outcrop. Render the gout of fire in expressive ink linework and a light transparent wash of ochre, raw sienna, and madder red fading cleanly into the blank white background with no dark smoke backdrop. Center the entire vignette with generous pure white margins on all four sides and corners so both half-spread wings, swept-back horns, fire gout, all four clawed legs on the rocks, and the entire single curved tail remain completely inside the frame without cropping.
- Attempts: 1. Our check: retry with a one-tail note; one tail, four legs, two wings.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x465 WebP.

### mon-basilisk.webp  (srd-mon-basilisk)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A basilisk: a low, heavy, eight-legged reptile with dull green scales, a row of bony spines along its back, and a menacing stare from glowing eyes, stone-grey petrified small animal nearby. Aspect 4:3.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy rulebook interior spot illustration, landscape 4:3
  > Input images: supplied images are style references only; echo their hand-inked dip-pen contour, delicate crosshatching, and transparent watercolor wash without copying subjects or composition.
  > Primary request: One heavy, low-slung basilisk, a dull sage-green reptile with a bony dorsal-spine row, a broad reptilian head and EXACTLY EIGHT LEGS: four legs on the visible side and four legs on the far side. Make the eight limbs clear and countable. It fixes two glowing amber eyes on the viewer. A stone-grey petrified mouse lies near its front.
  > Scene/backdrop: OPAQUE PLAIN WHITE PAPER background, not transparency. A sparse pale ochre-and-slate wash under the beast fades into white well before all page edges.
  > Style/medium: confident hand-drawn black dip-pen ink with varied line weight and fine cross-hatching, restrained transparent watercolor in muted earth colors. Original sourcebook interior vignette.
  > Composition/framing: landscape 4:3; centered complete vignette, full tail and every limb inside wide white margins.
  > Constraints: opaque white canvas, clean pure-white corners and edges. No frame, border, panel, box, scenery, or filled background. No words, writing, lettering, numbers, signature, watermark, runes, or glyphs. No extra limbs, heads, eyes, tails, or creatures. Not 3D, digital painting, anime, glossy, or photographic.
- Attempts: 2. Our check: accepted at card size; basilisk eight legs, spider legs checked.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x331 WebP.

### mon-bugbear-warrior.webp  (srd-mon-bugbear-warrior)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A bugbear: a tall, hulking, shaggy-furred goblinoid with a bearish face and long arms, carrying a heavy spiked morningstar, sneaking forward hunched. Aspect 3:4.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy tabletop rulebook interior spot illustration
  > Input images: the three supplied images are style references only; match their hand-drawn ink-and-wash treatment, not their subjects or composition.
  > Primary request: A bugbear: a tall, hulking, shaggy-furred goblinoid with a bearish face and long arms, carrying a heavy spiked morningstar, sneaking forward hunched.
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight. A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > Composition/framing: portrait 3:4 canvas; entire figure and morningstar visible with a white margin. Drawn on PLAIN WHITE PAPER. Vignette composition: subject floats on blank white page. Only a few suggestive ground strokes and loose wash under and around it, fading to pure white well before image edges. All four edges and corners clean white paper.
  > Constraints: Original design; no frame, no border, no panel edge, no filled background rectangle. Correct anatomy: two arms, two legs, two hands, and a single heavy spiked morningstar firmly held in one hand; shaggy fur and bear-like face. Do not crop limbs or weapon.
  > Avoid: ABSOLUTELY NO TEXT: no lettering, captions, labels, signature, watermark, runes, glyphs, or writing.
- Attempts: 1. Our check: accepted at card size; hydra five heads, wyvern two legs.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 535x600 WebP.

### mon-dire-wolf.webp  (srd-mon-dire-wolf)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A dire wolf: an enormous, muscular, shaggy wolf with a thick ruff, mid-stride and snarling, teeth bared. Aspect 4:3.
- Prompt as sent (worker's log):

  > Use case: illustration-story. Asset type: original classic fantasy-rulebook interior spot illustration, LANDSCAPE 4:3. The three supplied images are style references only: match their confident handmade dip-pen ink, varied fine crosshatching, muted transparent watercolor and clean white-page vignette, but copy no subject or pose.
  > Primary request: A gigantic, muscular dire wolf with a thick shaggy ruff, mid-stride, snarling with teeth bared. It is a single realistic wolf with four legs, one tail, two ears, one head, and no harness or rider.
  > Scene/backdrop: opaque plain white paper; a few very loose pale earth-and-slate ground strokes beneath paws, fading to pure white long before all four image edges.
  > Composition: complete wolf centered with paws and tail fully within a generous white margin.
  > Style: black dip-pen linework, fine hatching, thin restrained watercolor in muted grey, raw sienna, ochre, umber and slate blue.
  > Constraints: no frame, border, panel, filled backdrop, scenery, words, writing, labels, signature, watermark, runes or glyphs. Correct anatomy. Not 3D, glossy, digital painting, anime or photographic.
- Attempts: 1. Our check: accepted at card size; basilisk eight legs, spider legs checked.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x401 WebP.

### mon-gelatinous-cube.webp  (srd-mon-gelatinous-cube)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A gelatinous cube: a large, translucent, slightly greenish cube of jelly filling a stone dungeon corridor section, with a skeleton, a sword and some coins suspended inside it. Aspect 1:1.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight. A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic. Drawn on completely OPAQUE PLAIN WHITE PAPER, RGB white (#ffffff) all the way to every pixel along all four edges and corners: no transparency or alpha background. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge. Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company. ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > 
  > Square 1:1. A large translucent, slightly greenish gelatinous cube of jelly, shown complete, containing a skeleton, a sword, and some coins suspended inside. Suggest only small loose fragments of a stone dungeon floor and two short wall-stub strokes behind it; these must fade to blank white paper, not form a rectangle. Ensure opaque white paper background and a generous white margin.
- Attempts: 2. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x515 WebP.

### mon-ghoul.webp  (srd-mon-ghoul)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A ghoul: an emaciated, grey-skinned undead with long claws and a long tongue, crouched on all fours like a scavenging animal, wild hungry eyes. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight. A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic. Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper. Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge. Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company. ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls. Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Portrait 3:4. A ghoul: an emaciated grey-skinned undead with long claws and a long tongue, crouched on all fours like a scavenging animal, wild hungry eyes. Full body, anatomically coherent four-limbed humanoid anatomy, no cropping.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x531 WebP.

### mon-giant-spider.webp  (srd-mon-giant-spider)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A giant spider: a huge hairy black spider the size of a horse, on a tangle of thick web, fangs dripping, eight legs correctly drawn. Aspect 4:3.
- Prompt as sent (worker's log):

  > Use case: illustration-story. Asset type: original classic fantasy-rulebook interior spot illustration, LANDSCAPE 4:3. Supplied images are style references only: match their confident handmade dip-pen ink, fine crosshatching, restrained transparent watercolor, and white-page vignette, but do not copy their subjects or pose.
  > Primary request: One huge hairy black giant spider, horse-sized, perched on a tangle of thick web strands. Its fangs glisten with a few clear drops of venom. It must have EXACTLY EIGHT JOINTED LEGS, all eight visibly distinct and countable, with no extra legs.
  > Scene/backdrop: OPAQUE plain white paper with only a few loose dusty slate-blue and pale umber wash strokes around the web; all marks fade into clean white well before the edges.
  > Composition: whole spider and complete web tangle centered inside broad white margins; no legs or web cropped at any edge.
  > Style: black dip-pen outline with varied line weight, fine crosshatching, transparent muted watercolor wash: charcoal black, dusty slate, umber, subdued sage.
  > Constraints: correct spider anatomy, exactly eight eyes in a subtle cluster if visible, no words/writing/letters/numbers/signature/watermark/runes/glyphs, no frame/border/panel/filled background/scenery. Not 3D, glossy, digital painting, anime, or photographic.
- Attempts: 1. Our check: accepted at card size; basilisk eight legs, spider legs checked.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x414 WebP.

### mon-gnoll-warrior.webp  (srd-mon-gnoll-warrior)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A gnoll: a tall hyena-headed humanoid with spotted fur and a bristling mane, wielding a crude spear, cackling with bared teeth, hunched and feral. Aspect 3:4.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy tabletop rulebook interior spot illustration
  > Input images: the three supplied images are style references only; match their hand-drawn ink-and-wash treatment, not their subjects or composition.
  > Primary request: A gnoll: a tall hyena-headed humanoid with spotted fur and a bristling mane, wielding a crude spear, cackling with bared teeth, hunched and feral.
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight. A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > Composition/framing: portrait 3:4 canvas; entire figure and spear visible with a white margin. Drawn on PLAIN WHITE PAPER. Vignette composition: subject floats on blank white page. Only a few suggestive ground strokes and loose wash under and around it, fading to pure white well before image edges. All four edges and corners clean white paper.
  > Constraints: Original design; no frame, no border, no panel edge, no filled background rectangle. Correct anatomy: one hyena head, two arms, two legs, two hands holding one crude spear properly; spotted fur, bristling mane, open cackling mouth with bared teeth. Do not crop limbs or weapon.
  > Avoid: ABSOLUTELY NO TEXT: no lettering, captions, labels, signature, watermark, runes, glyphs, or writing.
- Attempts: 1. Our check: accepted at card size; hydra five heads, wyvern two legs.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 507x600 WebP.

### mon-goblin-warrior.webp  (srd-mon-goblin-warrior)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A goblin warrior: a small wiry green-skinned goblin with big pointed ears and a toothy sneer, crouched low with a short scimitar and a battered wooden shield, ragged leathers. Aspect 1:1.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (1:1 square composition, centered with wide blank white paper margins on all four sides):
  > A goblin warrior: a small wiry green-skinned goblin (rendered with muted sage-olive watercolour wash over crisp dip-pen ink linework and cross-hatching) with big pointed ears and a toothy sneer, crouched low in an alert fighting stance, gripping the hilt of a curved short scimitar in one hand and holding a battered round wooden shield (plain weathered wood planks and iron boss, NO painted symbols, runes, or letters) on the other arm, wearing patched ragged brown leathers. Keep his big ears, scimitar blade tip, shield edge, crouched legs, and feet completely inside generous margins of pure unshaded white paper on all four edges and corners, with only a few minimal ink ground strokes beneath his feet.
- Attempts: 1. Our check: accepted at card size on candlelit parchment (ranger: retry, bowstring now complete).
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x588 WebP.

### mon-hill-giant.webp  (srd-mon-hill-giant)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A hill giant: an enormous, slovenly giant in patched hides and furs, hurling a boulder, a tiny tree and rocks at its feet to show scale. Aspect 3:4.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy rulebook interior spot illustration, portrait 3:4.
  > Input images: supplied images are style references only; match their hand-inked, restrained transparent watercolour and white-page vignette treatment, not their subjects or composition.
  > Primary request: A hill giant: an enormous, slovenly giant in patched hides and furs, captured mid-throw hurling one large boulder. A tiny tree and a small cluster of rocks at its feet clearly show scale.
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION. Confident dip-pen ink linework with fine cross-hatching, hand-drawn varied line weight. Light transparent watercolour wash, warm muted ochre, raw sienna, burnt umber, muted sage green, dusty slate blue and a small deep-madder accent. Never glossy, digital-painterly, 3D, anime, or photographic.
  > Scene/backdrop: PLAIN WHITE PAPER. Subject floats as a vignette with a few suggestive ground strokes and loose wash only, fading entirely to pure white well before every image edge. All four edges and corners clean white paper; no frame or panel.
  > Composition/framing: full giant body in powerful throwing pose, airborne boulder fully inside the page, full tiny tree and all feet visible, generous white margin around all elements.
  > Constraints: Original design. ABSOLUTELY NO TEXT, letters, captions, signature, watermark, runes, glyphs, or writing. Correct anatomy: one head, two arms, two legs, two feet, natural hands; no extra limbs or fingers. The giant's throwing hand releases the boulder convincingly.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 490x600 WebP.

### mon-hobgoblin-warrior.webp  (srd-mon-hobgoblin-warrior)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A hobgoblin warrior: a disciplined, muscular goblinoid soldier with dark orange-red skin, a flat nose and short black hair, in a plain iron breastplate over mail with a round iron helmet and a long rectangular wooden shield, longsword raised, in formation stance. Generic medieval European soldier kit; NOT samurai or East Asian armour, no topknot. Aspect 3:4.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy tabletop roleplaying rulebook interior spot illustration, 3:4 portrait.
  > Input images: the three supplied images are reference images only; match their restrained ink-and-watercolour visual treatment, whitespace, and vignette presentation. Do not reproduce any of their subjects or compositions.
  > Primary request: A hobgoblin warrior: a disciplined, muscular goblinoid soldier with dark orange-red skin, a flat nose and short black hair, in a plain iron breastplate over mail with a round iron helmet and a long rectangular wooden shield, longsword raised, in a disciplined formation stance. Generic medieval European soldier kit; not samurai or East Asian armour, no topknot.
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine hand-drawn cross-hatching for shadow and varied line weight. A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, glossy, digital-painterly, 3D-rendered, anime, or photographic.
  > Scene/backdrop: PLAIN WHITE PAPER. Vignette composition: the single soldier floats on the blank white page. Only sparse suggestive ground strokes and loose wash beneath and immediately around boots that fade to pure white well before every image edge.
  > Composition/framing: full standing figure, 3:4 portrait; white-paper margin around the entire subject. Do not crop helmet, limbs, sword, shield, or any other element at the image edge. All four edges and corners must be clean white paper. Shield at the soldier's side; sword held properly in one hand, raised but entirely inside the composition.
  > Constraints: original design; anatomically correct single humanoid with one head, two arms, two hands with five fingers each, and two legs; weapon and shield held correctly. No frame, border, panel edge, filled background rectangle, text, lettering, captions, labels, signature, watermark, pages, scrolls, runes, glyphs, or writing of any kind. Do not imitate a specific published book, artist, or game company.
- Attempts: 1. Our check: retry: plain iron-and-mail soldier.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 401x600 WebP.

### mon-hydra.webp  (srd-mon-hydra)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A hydra: a massive reptilian beast with five long serpentine necks each ending in a snapping dragon-like head, rising from a swamp. Aspect 4:3.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy tabletop rulebook interior spot illustration
  > Input images: the three supplied images are style references only; match their hand-drawn ink-and-wash treatment, not their subjects or composition.
  > Primary request: A hydra: a massive reptilian beast with exactly five long serpentine necks, each ending in a snapping dragon-like head, rising from a swamp.
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight. A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > Composition/framing: landscape 4:3 canvas; full creature entirely visible with all five heads and long necks clearly distinct. Drawn on PLAIN WHITE PAPER. Vignette composition: subject floats on blank white page. Only a few swamp-water ripples, reeds, and loose wash under and around the subject, fading to pure white well before image edges. All four edges and corners clean white paper; generous white margin around subject.
  > Constraints: Original design; no frame, no border, no panel edge, no filled background rectangle. Anatomy correct: exactly five heads, five necks, one reptilian body, four limbs, one tail. Do not crop limbs, necks, heads, or tail.
  > Avoid: ABSOLUTELY NO TEXT: no lettering, captions, labels, signature, watermark, runes, glyphs, or writing.
- Attempts: 1. Our check: accepted at card size; hydra five heads, wyvern two legs.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x465 WebP.

### mon-kobold-warrior.webp  (srd-mon-kobold-warrior)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A kobold: a small scaly reptilian humanoid with a dog-like dragon snout and small horns, rust-red scales, holding a short spear and a sling, wary and cunning. Aspect 1:1.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject (1:1 square composition, centered with wide blank white paper margins on all four sides):
  > A kobold: a small scaly reptilian humanoid with an elongated dog-like dragon snout and small swept-back horns, rust-red scales (rendered in restrained transparent burnt sienna, ochre, and muted madder red watercolour wash over fine dip-pen ink scale linework and cross-hatching), wearing simple leather harness straps, standing in a wary and cunning hunched posture, one clawed hand properly gripping the wooden shaft of a short iron-tipped spear and the other clawed hand holding a simple leather cord-and-pouch sling. Keep the entire short spear from butt to point, the dangling sling, horns, clawed feet, and scaly reptilian tail completely inside wide margins of pure unshaded white paper on all four edges and corners, with only a few loose ink pebble/ground strokes under its feet.
- Attempts: 1. Our check: accepted at card size on candlelit parchment (ranger: retry, bowstring now complete).
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 584x600 WebP.

### mon-kraken.webp  (srd-mon-kraken)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A kraken: a colossal squid-like sea monster rising from waves, enormous tentacles wrapping around the mast of a small sailing ship, one great eye visible. Aspect 4:3.
- Prompt as sent (worker's log):

  > Use case: illustration-story. Asset type: original classic fantasy-rulebook interior spot illustration, landscape 4:3. Input images are style references only: emulate their confident dip-pen ink outlines, fine cross-hatching, light restrained transparent watercolor washes, and floating white-page vignette, without copying any subject or pose.
  > Primary request: A colossal squid-like kraken rises from stylized slate-blue waves. Several enormous tentacles wrap around the mast of ONE small sailing ship; exactly one great eye is visible on the kraken. Keep the full ship and mast clearly legible.
  > Style: hand-drawn black dip-pen ink, varied line weight, fine hatching; muted transparent wash palette of ochre, raw sienna, burnt umber, muted sage, dusty slate blue, deep madder accent.
  > Composition: centered complete scene with large clean white margin; waves and loose wash fade to pure white long before all image edges. OPAQUE plain white paper background, not transparency.
  > Constraints: no frames, border, panel, background rectangle, horizon, sky scenery, writing, letters, numbers, labels, signature, watermark, runes, or glyphs. No cropped tentacle, mast, hull, or sail. No digital painting, 3D, anime, photographic, or glossy look.
- Attempts: 1. Our check: accepted at card size; basilisk eight legs, spider legs checked.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x403 WebP.

### mon-lich.webp  (srd-mon-lich)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A lich: a skeletal undead sorcerer in rich decaying robes and a tarnished crown, glowing eyes in a skull face, holding a small glowing gem-like box in one bony hand, arcane fire in the other. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject: A lich: a skeletal undead sorcerer in rich decaying robes and a tarnished crown, glowing eyes in a skull face, holding a small glowing gem-like box in one bony hand, arcane fire in the other. Heavy layered decaying robes with raw frayed sleeve cuffs and completely plain unbordered fabric throughout—no decorative trim borders, no cuff patterns, no embroidery, no squiggles, and no runes or glyphs anywhere on the sleeves, collar, stole, crown, or box. No staff or extra props; five distinct skeletal digits on each hand, standing on sparse ink ground strokes on pure bright white paper.
- Attempts: 3. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 469x600 WebP.

### mon-manticore.webp  (srd-mon-manticore)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A manticore: a lion-bodied monster with leathery bat-like wings, a long tail ending in a cluster of iron spikes, and a fierce bearded humanoid face with a mane, crouched to pounce. Aspect 4:3.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy tabletop rulebook interior spot illustration
  > Input images: the three supplied images are style references only; match their hand-drawn ink-and-wash treatment, not their subjects or composition.
  > Primary request: A manticore: lion-bodied monster with leathery bat-like wings, a long tail ending in a cluster of iron spikes, and a fierce bearded humanoid face framed by a mane, crouched to pounce.
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight. A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > Composition/framing: landscape 4:3 canvas; full creature entirely visible. Drawn on PLAIN WHITE PAPER. Vignette composition: subject floats on blank white page. Only a few suggestive ground strokes and loose wash under and around it, fading to pure white well before image edges. All four edges and corners clean white paper; generous white margin around subject.
  > Constraints: Original design; no frame, no border, no panel edge, no filled background rectangle. Correct anatomy: four lion legs, two wings, one long tail terminating in a distinct cluster of metal spikes; fierce bearded humanoid face and mane. Do not crop limbs, wings, or tail.
  > Avoid: ABSOLUTELY NO TEXT: no lettering, captions, labels, signature, watermark, runes, glyphs, or writing.
- Attempts: 1. Our check: accepted at card size; hydra five heads, wyvern two legs.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x412 WebP.

### mon-medusa.webp  (srd-mon-medusa)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A medusa: a woman with scaly skin and a head of living writhing snakes for hair, wearing a draped gown, holding a shortbow, her eyes glowing; beside her a stone statue of a warrior. Aspect 3:4.
- Prompt as sent (worker's log):

  > Use case: illustration-story. Asset type: original classic fantasy rulebook interior spot illustration, PORTRAIT 3:4. The supplied images are style references only: match their handmade dip-pen ink contours, fine crosshatching, restrained transparent watercolor, and white-paper vignette, without copying any subject or pose.
  > Primary request: A full-length medusa: one woman with subtle scaly skin, a head of distinct living writhing snakes for hair, wearing a draped gown and correctly holding a simple shortbow. Her two eyes glow. Beside her stands one stone-grey statue of an armored warrior.
  > Scene/backdrop: opaque plain white paper; a few faded earth-toned ground strokes only, all wash fades to clean white before every edge.
  > Composition: portrait 3:4, complete figure, bow, snakes, and statue all inside a generous white margin.
  > Style: hand-drawn black dip-pen, varied line weights, fine hatching, sparse transparent washes in muted sage, ochre, dusty slate blue, burnt umber, and deep madder accent.
  > Constraints: no text, writing, letters, numbers, labels, signature, watermark, runes, or glyphs; no frame/border/panel/filled background. Exactly one woman, two human eyes, proper hands and fingers, no extra arms. Not 3D, digital painting, anime, photographic, or glossy.
- Attempts: 1. Our check: accepted at card size; basilisk eight legs, spider legs checked.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 442x600 WebP.

### mon-mimic.webp  (srd-mon-mimic)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A mimic: a wooden iron-banded treasure chest that is revealed as a monster, its lid a gaping mouth lined with jagged teeth and a long pink tongue, pseudopods emerging. Aspect 1:1.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight. A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic. Drawn on completely OPAQUE PLAIN WHITE PAPER, RGB white (#ffffff) all the way to every pixel along all four edges and corners: no transparency or alpha background. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge. Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company. ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > 
  > Square 1:1. A wooden iron-banded treasure chest revealed as a monster: its lid is a gaping mouth lined with jagged teeth and a long pink tongue, with several pseudopods emerging. Keep the whole chest and every pseudopod comfortably inside the white page margin; only faint ground strokes. Ensure opaque white paper background.
- Attempts: 2. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x522 WebP.

### mon-mummy.webp  (srd-mon-mummy)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A mummy: a tall undead figure wrapped in yellowed, unravelling linen bandages, ancient gold collar, lurching forward with one arm raised, dust falling. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight. A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic. Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper. Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge. Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company. ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls. Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Portrait 3:4. A mummy: a tall undead figure wrapped in yellowed, unravelling linen bandages, an ancient gold collar, lurching forward with one arm raised, dust falling. Full body and all bandage ends visible, no cropping.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 374x600 WebP.

### mon-ogre.webp  (srd-mon-ogre)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: An ogre: a huge, brutish, pot-bellied giant in crude hides, carrying a massive tree-trunk club over its shoulder, dim and hungry expression. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight. A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic. Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper. Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge. Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company. ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls. Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Portrait 3:4. An ogre: a huge, brutish, pot-bellied giant in crude hides, carrying a massive tree-trunk club securely over its shoulder, with a dim hungry expression. Full body, clearly visible feet and club, no cropping.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 430x600 WebP.

### mon-owlbear.webp  (srd-mon-owlbear)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: An owlbear: a huge bear-bodied beast with the head, beak and feathered face of a great horned owl, feathers blending into brown fur, rearing up on its hind legs with claws spread, screeching. Aspect 1:1.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject: An owlbear: a huge bear-bodied beast with the head, beak and feathered face of a great horned owl, feathers blending into brown fur, rearing up on its hind legs with claws spread, screeching.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x565 WebP.

### mon-rust-monster.webp  (srd-mon-rust-monster)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A rust monster: an insect-like armadillo creature with a long tail ending in a paddle and two long feathery antennae, rusty brown carapace, sniffing at a rusted sword. Aspect 4:3.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy rulebook interior spot illustration, landscape 4:3.
  > Input images: supplied images are style references only; use their pen-and-watercolour treatment and white-page vignette layout only.
  > Primary request: Rust monster, side-profile anatomy diagram clarity without labels: a low insect-like armadillo creature in rusty brown, with a segmented corroded carapace. It has exactly THREE legs visible on the near side and exactly THREE legs visible on the far side (six legs total), arranged as three paired segments. No other legs or shadow shapes that could read as legs. Exactly two long feathery antennae. Exactly one long segmented tail ending in one broad paddle. It lowers its head to sniff one rusted longsword on the ground.
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION: confident dip-pen ink outlines, fine crosshatching, varied hand-drawn line weight, restrained transparent watercolour wash in warm muted ochre, raw sienna, burnt umber, muted sage, dusty slate blue, touch of deep madder. Not glossy, not digital painting, 3D, anime, or photography.
  > Scene/backdrop: PLAIN WHITE PAPER, subject as a floating vignette, only sparse ground strokes and pale wash fading away far before the edge. Every corner and all edges are pure clean white paper.
  > Composition/framing: the whole creature, both antennae, all six legs, tail paddle, and complete sword all fully inside the frame with generous white margins.
  > Constraints: Original design. ABSOLUTELY NO TEXT, letters, labels, captions, signature, watermark, runes, glyphs, or writing. One creature only; no duplicated limbs; no extra antennae or tail; clean readable silhouette.
- Attempts: 2. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x285 WebP.

### mon-skeleton.webp  (srd-mon-skeleton)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: An animated human skeleton warrior, bones yellowed, holding a rusty shortsword and a cracked round shield, tiny points of light in its empty eye sockets, scraps of old cloth. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject: An animated human skeleton warrior, bones yellowed, holding a rusty shortsword and a cracked round shield, tiny points of light in its empty eye sockets, scraps of old cloth. Plain bare unpainted cracked wooden planks with a simple iron boss and iron rim on the round shield—strictly no paint, heraldry, bands, or markings on the shield. Isolated book-page spot illustration on a completely uniform pure white page with zero corner shading or photograph lighting cast; five distinct bony digits gripping the shortsword hilt properly and five toes on each skeletal foot.
- Attempts: 3. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 491x600 WebP.

### mon-troll.webp  (srd-mon-troll)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A troll: a tall, gangly, rubbery green-skinned giant with a long nose, dark matted hair, long arms ending in claws, hunched and snarling, warty skin. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject: A troll: a tall, gangly, rubbery green-skinned giant with a long nose, dark matted hair, long arms ending in claws, hunched and snarling, warty skin.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 438x600 WebP.

### mon-vampire.webp  (srd-mon-vampire)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A vampire: an aristocratic undead nobleman with pale skin, swept-back dark hair and a high-collared cloak, baring fangs, one clawed hand raised, bats fluttering behind. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight. A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic. Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper. Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge. Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company. ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls. Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Portrait 3:4. A vampire: an aristocratic undead nobleman with pale skin, swept-back dark hair and a high-collared cloak, baring fangs, one clawed hand raised; a few small bats fluttering behind as separate silhouettes. Full figure, no cropping.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 420x600 WebP.

### mon-werewolf.webp  (srd-mon-werewolf)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A werewolf: a hulking wolf-headed humanoid with shaggy grey fur and torn human clothes, claws out, howling, a moon-shaped wash behind. Aspect 3:4.
- Prompt as sent (worker's log):

  > Use case: illustration-story. Asset type: original classic fantasy-rulebook interior spot illustration, PORTRAIT 3:4. Style references only: hand-drawn dip-pen ink, fine cross-hatching and light restrained watercolor like the supplied images; original design, no copied subject or pose.
  > Draw ONE hulking wolf-headed humanoid werewolf with shaggy grey fur, torn human clothes, claws out and howling. A pale moon-shaped wash behind it, sparse ground marks below. It has exactly one head, two arms, two legs, and one tail; all limbs, tail, and moon are inside the page.
  > IMPORTANT OUTPUT BACKGROUND: a fully OPAQUE RGB image of PLAIN WHITE PAPER from edge to edge. Every corner and edge must be solid clean white (#FFFFFF): do NOT use transparency or cutout/alpha. Subject floats as a vignette with broad untouched white margins.
  > Style: varied black dip-pen line, fine hatching, transparent muted watercolor in grey-blue, ochre, umber, sage and little madder.
  > Avoid: all text, numbers, letters, labels, signature, watermark, runes/glyphs; frame, border, panel, filled background/scenery; cropped parts; extra body parts; 3D, glossy, digital painting, anime, photographic.
- Attempts: 2. Our check: accepted at card size; basilisk eight legs, spider legs checked.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 428x600 WebP.

### mon-wight.webp  (srd-mon-wight)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A wight: a gaunt undead warrior in ancient corroded chain mail and a tattered cloak, desiccated face with burning pale eyes, holding a notched longsword. Aspect 3:4.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy rulebook interior spot illustration, portrait 3:4.
  > Input images: the three supplied images are style references only; match their traditional ink-and-wash treatment, white-page vignette layout, line weight, and restrained palette. Do not copy their subjects, composition, or any identifiable published illustration.
  > Primary request: A wight: a gaunt undead warrior in ancient corroded chain mail and a tattered cloak, desiccated face with burning pale eyes, holding a notched longsword.
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight. A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > Scene/backdrop: PLAIN WHITE PAPER. Vignette composition: subject floats on blank white page. Only a few suggestive ground strokes and loose wash under and around the figure, fading to pure white well before image edges. All four edges and corners must be clean white paper.
  > Composition/framing: full body, dynamic guarded stance, leave a generous white-paper margin around every edge; do not crop cloak, sword, limbs, or any body part.
  > Constraints: Original design. ABSOLUTELY NO TEXT: no lettering, captions, labels, signatures, watermarks, runes, glyphs resembling letters, or writing. Correct humanoid anatomy: one head, two arms, two legs, two hands; hands grip the longsword convincingly.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 449x600 WebP.

### mon-wraith.webp  (srd-mon-wraith)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A wraith: a floating, hooded spectral figure of shadow and tattered dark robes, no legs, its face an empty darkness with two pale points of light, long ghostly clawed hands reaching out, translucent. Aspect 3:4.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy rulebook interior spot illustration, portrait 3:4.
  > Input images: supplied images are style references only; match their traditional pen-and-watercolour treatment and white-page vignette layout. Do not copy their subjects or compositions.
  > Primary request: A wraith: a single floating, hooded spectral figure formed of shadow and tattered dark robes; no legs, its face is empty darkness with exactly two pale points of light; long ghostly clawed hands reaching outward; translucent trailing hem dissolving into mist.
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION. Confident hand-drawn dip-pen ink linework with fine cross-hatching and varied line weight, with restrained transparent watercolour wash in warm muted earth tones, muted sage and dusty slate blue, with sparse deep madder accents. No glossy digital painting, 3D, anime, or photography.
  > Scene/backdrop: PLAIN WHITE PAPER. Subject floats as a vignette, with only a few faint loose wash strokes beneath that fade completely to white well before all edges. Every edge and corner is clean blank white paper.
  > Composition/framing: full figure with generous margins; hood and both claws fully visible; no crop.
  > Constraints: Original design. ABSOLUTELY NO TEXT, lettering, labels, signature, watermark, runes, glyphs, or writing. Correct anatomy: one head, two arms, two ghostly hands, no legs; each hand reads as a believable skeletal/ghostly hand.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 419x600 WebP.

### mon-wyvern.webp  (srd-mon-wyvern)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A wyvern: a two-legged winged dragon-like beast (wings for forelimbs, no front legs) with a long tail ending in a scorpion-like stinger, swooping with jaws open. Aspect 4:3.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy tabletop rulebook interior spot illustration
  > Input images: the three supplied images are style references only; match their hand-drawn ink-and-wash treatment, not their subjects or composition.
  > Primary request: A wyvern: a two-legged winged dragon-like beast, swooping with jaws open. Its wings are its forelimbs: it has no front legs. Its long tail ends in a clear scorpion-like stinger.
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight. A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > Composition/framing: landscape 4:3 canvas; entire wyvern clearly visible in a dramatic diving silhouette, with both wings, two hind legs, and stinger tail fully in frame. Drawn on PLAIN WHITE PAPER. Vignette composition: subject floats on blank white page. Only a few loose motion and ground-shadow strokes fading to pure white well before image edges. All four edges and corners clean white paper; generous white margin.
  > Constraints: Original design; no frame, no border, no panel edge, no filled background rectangle. Correct anatomy: exactly two hind legs, exactly two wings attached where forelimbs would be, no front legs or arms, one tail with scorpion stinger. Do not crop any body part.
  > Avoid: ABSOLUTELY NO TEXT: no lettering, captions, labels, signature, watermark, runes, glyphs, or writing.
- Attempts: 1. Our check: accepted at card size; hydra five heads, wyvern two legs.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 600x440 WebP.

### mon-zombie.webp  (srd-mon-zombie)
- Date: 2026-11-30. Model and route: Google Gemini image tool (`generate_image`, "Nano Banana") via the Antigravity CLI (`agy-run`, worker model gemini-4-carbon-high), subscription.
- Brief: house style (top of this file) + subject: A shambling zombie: a rotting human corpse in tattered farm clothes, grey-green skin, lurching forward with arms outstretched, slack jaw. Grim but not gory. Aspect 3:4.
- Prompt as sent (worker's log):

  > Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook:
  > - Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight.
  > - A restrained, transparent watercolour wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > - Drawn on PLAIN WHITE PAPER. Vignette composition: the subject floats on the blank white page. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes / loose wash under and around the subject that fade out to pure white paper well before the image edges. All four edges and corners of the image must be clean white paper.
  > - Leave a margin of white paper around the subject; do not crop limbs, wings, tails or weapons at the image edge.
  > - Original design. Do NOT imitate any specific published book's illustrations, any specific artist, or the signature look of any game company.
  > - ABSOLUTELY NO TEXT: no lettering, no captions, no labels, no signature, no watermark, no runes or glyphs that resemble letters, no writing on pages or scrolls.
  > - Anatomy must be correct: right number of fingers, limbs, eyes; hands holding weapons properly.
  > 
  > Subject: A shambling zombie: a rotting human corpse in tattered farm clothes, grey-green skin, lurching forward with arms outstretched, slack jaw. Grim but not gory.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 426x600 WebP.

### section-bestiary.webp  (section-bestiary)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A tangle of monsters in a ruined landscape: a dragon perched on a crumbling tower in the distance, a troll, a goblin and a giant spider in the foreground, an owl-headed bear lurking - a bestiary frontispiece. Aspect 16:9.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: wide fantasy tabletop-roleplaying rulebook interior spot illustration, 16:9 landscape.
  > Input images: the three supplied images are style references only; match their confident dip-pen line weight, fine hand-drawn cross-hatching, restrained transparent watercolor wash, and clean white-paper vignette presentation. Do not copy their compositions or subjects.
  > Primary request: A bestiary frontispiece: a tangle of monsters amid the remnants of a ruined landscape. In the distance, a red-brown dragon, fully visible and small in scale, perches atop a crumbling round stone tower. In the foreground, a muscular mossy troll, a small crouched goblin, and a giant spider with exactly eight legs and eight eyes occupy distinct readable positions. An owl-headed bear lurks partially behind a broken arch, fully anatomically coherent. Use original creature designs.
  > Scene/backdrop: only a sparse ruined landscape suggested by a few broken stones, tower fragments, loose ground strokes, and fading watercolor marks; the setting dissolves into blank paper.
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook: confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand; varied line weight. A restrained, transparent watercolor wash over the ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > Composition/framing: wide landscape vignette with a generous clean white-paper margin on all sides; no creature, limb, wing, tail, tower, or prop touches or crops at any image edge. Foreground creatures form a balanced triangular cluster; the distant dragon and tower remain clearly separated and readable.
  > Constraints: Drawn on PLAIN WHITE PAPER. Vignette composition: all four edges and corners must be clean white paper. NO frame, NO border, NO panel edge, NO filled background rectangle. Only a few suggestive ground strokes and loose washes, fading to pure white well before the image edges. ABSOLUTELY NO TEXT: no lettering, captions, labels, signature, watermark, runes, glyphs that resemble letters, or writing. Correct anatomy: dragon has two wings, four legs, one head and one tail; troll has one head, two arms, two legs; goblin has one head, two arms, two legs; giant spider has one body and exactly eight legs plus eight eyes; owl-headed bear has one owl head, two arms, two legs. No weapons. Original design; do not imitate any specific published book illustration, artist, or game company.
  > Avoid: text, symbols resembling letters, borders, panels, backgrounds filling the canvas, cropped forms, malformed or extra limbs, extra heads, digital painting, 3D rendering, photorealism.
- Attempts: 1. Our check: checked at vignette size; spider legs counted (eight), dragon one tail.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 1200x667 WebP.

### section-character-creation.webp  (section-character-creation)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A still life on a wooden table: a few polyhedral dice, an inkwell and quill, a blank sheet of paper, a small sword and a hooded cloak draped over a chair, a candle - the beginning of a new hero. Aspect 16:9.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: 16:9 landscape interior spot illustration for a fantasy tabletop roleplaying rulebook.
  > Primary request: Still life, beginning of a new hero: an old wooden table with a candle, quill in inkwell, one completely blank parchment sheet, a small sword, and a hooded cloak over a chair. Add several simple smooth unmarked ivory polyhedral game pieces: they are completely featureless faceted solids, NOT printed dice—every visible facet is blank, with no numeral, pip, decorative mark, symbol, or inscription. 
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook: confident dip-pen ink linework with fine hand-drawn cross-hatching and varied line weight; restrained transparent watercolour wash in warm muted ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, and a touch of deep madder red. Not saturated, glossy, digital-painterly, 3D-rendered, anime, or photographic.
  > Composition/framing: wide landscape 16:9 vignette on PLAIN WHITE PAPER. Center the still life with a generous white margin around every side. Use only a few suggestive loose wash and ground strokes; all four corners must remain pure clean white paper.
  > Constraints: original design. No frame, border, panel, or filled backdrop. Absolutely no text, lettering, captions, labels, signature, watermark, numbers, letters, pips, symbols, runes, glyphs, or writing anywhere in the entire image. Do not crop objects at image edges.
- Attempts: 3. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 1200x681 WebP.

### section-classes.webp  (section-classes)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: Six adventurers of different classes and species around a campfire at night, seen from the side, chatting: a dragonborn fighter in scale armour, a South Asian woman wizard in a dark red robe with a short staff (NO pointed hat), a halfling rogue with a hooded cloak, a Black cleric with a sun holy symbol, an orc ranger with a longbow, a stout human barbarian woman with a greataxe. Varied skin tones; original characters; no long white beard, no pointed wizard hat. Aspect 16:9.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: full-resolution, 16:9 landscape fantasy rulebook interior spot illustration.
  > Input images: the three supplied images are style references only. Match their confident black dip-pen contour lines, fine cross-hatching, restrained transparent watercolor wash, and generous blank white-paper vignette; do not reuse their subjects or compositions.
  > Primary request: Six original adventurers of different classes and species around a campfire at night, seen in side profile as they quietly chat: a dragonborn fighter in scale armour, a South Asian woman wizard in a dark red robe holding a short staff (no pointed hat), a halfling rogue in a hooded cloak, a Black cleric wearing a sun holy symbol, an orc ranger with a longbow, and a stout human barbarian woman with a greataxe. Varied skin tones. Do not include a long white beard, a pointed wizard hat, or famous characters.
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand, varied line weight. Restrained transparent watercolor wash over ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > Composition/framing: wide 16:9 landscape composition, full figures with a clear white margin around every person, weapon, bow, tail, and campfire. Plain white paper; the group floats as a vignette on blank page. Only small loose ground strokes, a little smoke wash and a few faded firelit strokes beneath and around the group; every edge and corner remains pure clean white paper. No frame, no border, no panel edge, no filled background rectangle.
  > Lighting/mood: night suggested only by muted slate-blue washes near the figures and warm small campfire light; intimate conversation.
  > Constraints: exactly six adventurers, one of each described; correct anatomy, hands, limbs, heads, fingers, tails; weapons held or resting naturally and correctly. The holy symbol must be a simple sun disc with rays, not writing.
  > Avoid: ABSOLUTELY NO TEXT, lettering, captions, labels, signatures, watermarks, runes, glyphs, writing, numbers, or symbols resembling letters anywhere. No pointed hat, no long white beard, no letterlike marks.
- Attempts: 1. Our check: retry with named, varied original characters; accepted (the dragonborn has a tail, which the SRD's dragonborn lack: lore, not anatomy).
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 1200x606 WebP.

### section-equipment.webp  (section-equipment)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: An adventurer's kit laid out on the ground: a backpack, coiled rope, a lantern, a bedroll, a longsword, a round shield, a bow and quiver, a waterskin, a crowbar and a tinderbox. Aspect 16:9.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy tabletop roleplaying rulebook interior section spot illustration, saved as a 16:9 landscape wide PNG.
  > Input images: all three supplied images are style references only; use their dip-pen line weight, restrained transparent washes, paper treatment, and vignette composition. Do not copy their subjects or any specific published illustration.
  > Primary request: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. An adventurer's kit laid neatly but naturally on the ground: a backpack, a coiled rope, a lantern, a rolled bedroll, a sheathed longsword, a round shield, a bow with a quiver of arrows, a waterskin, a crowbar, and a closed tinderbox. Every listed item must be clearly distinguishable, complete, and fully within the composition.
  > Style/medium: confident hand-drawn dip-pen ink linework, varied line weight, fine cross-hatching in shadows; restrained transparent watercolour wash over ink. Warm muted earth palette: ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, with a touch of deep madder red. Not saturated, glossy, digital-painterly, 3D-rendered, anime, or photographic.
  > Composition/framing: wide 16:9 landscape vignette, balanced top-down three-quarter view with ample white margin. Drawn on plain white paper; the subject floats on the white page. Only a few loose ground strokes and faint wash beneath it, fading to pure white well before every edge.
  > Constraints: all four edges and corners must be clean blank white paper; no frame, border, panel edge, or filled background rectangle. Original design. ABSOLUTELY NO TEXT: no lettering, captions, labels, signature, watermark, runes, glyphs resembling letters, or writing. No markings on the kit. Correct perspective and equipment construction; keep bow unbroken, sword fully sheathed, arrows visible in quiver.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 1200x686 WebP.

### section-magic-items.webp  (section-magic-items)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A treasure hoard: a glowing sword stuck in a pile of coins, a jewelled ring, a wand, a crystal orb, a flowing cloak, a potion bottle with glowing liquid, an ornate helm. Aspect 16:9.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy tabletop roleplaying rulebook interior section spot illustration, saved as a 16:9 landscape wide PNG.
  > Input images: all three supplied images are style references only; use their dip-pen line weight, restrained transparent washes, paper treatment, and vignette composition. Do not copy their subjects or any specific published illustration.
  > Primary request: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. A compact treasure hoard: a gently glowing sword stuck upright in a pile of coins, a jewelled ring, a wand, a crystal orb, a flowing folded cloak, a potion bottle with softly glowing liquid, and an ornate helm. Every item must be fully visible.
  > Style/medium: confident hand-drawn dip-pen ink linework, varied line weight, fine cross-hatching in shadows; restrained transparent watercolour wash over ink. Warm muted earth palette: ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, with a touch of deep madder red. Not saturated, glossy, digital-painterly, 3D-rendered, anime, or photographic.
  > Composition/framing: wide 16:9 landscape vignette, well-balanced treasure arrangement with a generous white margin. Drawn on plain white paper; the subject floats on the white page. Only a few loose ground strokes and faint wash beneath it, fading to pure white well before every edge.
  > Constraints: all four edges and corners must be clean blank white paper; no frame, border, panel edge, or filled background rectangle. Original design. ABSOLUTELY NO TEXT: no lettering, captions, labels, signature, watermark, runes, glyphs resembling letters, or writing. Do not put letters or symbols on sword, ring, wand, bottle, helm, or coin faces. Correct perspective and complete weapon/object forms.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 1200x669 WebP.

### section-playing-the-game.webp  (section-playing-the-game)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A party of four adventurers at the arched stone entrance of a dungeon at dusk, peering into the dark stairway: a young Black woman in a quilted gambeson holding up a lantern, a stocky grey-bearded dwarf man with brown skin and a warhammer, a tall elf with short silver hair and a spear, and a bespectacled gnome woman with a satchel of scrolls. Original characters; NOT a famous fellowship, no hobbit with a frying pan, no blond elf archer. Aspect 16:9.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: full-resolution, 16:9 landscape fantasy rulebook interior spot illustration.
  > Input images: the three supplied images are style references only. Match their confident black dip-pen contour lines, fine cross-hatching, restrained transparent watercolor wash, and generous blank white-paper vignette; do not reuse their subjects or compositions.
  > Primary request: A party of exactly four original adventurers at the arched stone entrance of a dungeon at dusk, leaning forward and peering into a dark descending stairway. From left to right: a young Black woman in a quilted gambeson holding a glowing lantern high; a stocky brown-skinned grey-bearded dwarf man gripping a warhammer; a tall elf with short silver hair carrying a spear; a bespectacled gnome woman with a satchel containing blank scrolls. Original fantasy characters, no famous fellowship, no hobbit with a frying pan, no blond elf archer.
  > Style/medium: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. Confident dip-pen ink linework with fine cross-hatching for shadow, drawn by hand, varied line weight. Restrained transparent watercolor wash over ink: warm muted earth palette (ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, a touch of deep madder red). Not saturated, not glossy, not digital-painterly, not 3D-rendered, not anime, not photographic.
  > Composition/framing: wide 16:9 landscape composition. An arched stone doorway and short visible stairway are a compact vignette around the four figures, with a white margin around all subjects. Plain white paper; subject floats on blank page. Only a few loose ground strokes and faded wash around the group; every edge and corner remains pure clean white paper. No frame, no border, no panel edge, no filled background rectangle. Do not crop bodies, weapons, lantern, or doorway at edges.
  > Lighting/mood: dusk and warm lantern light, exploratory and tense.
  > Constraints: exactly four characters; correct anatomy, hands, limbs, heads, fingers; weapons held properly. The dungeon stairway can be dark but must contain no text-like marks.
  > Avoid: ABSOLUTELY NO TEXT, lettering, captions, labels, signatures, watermarks, runes, glyphs, writing, numbers, or symbols resembling letters anywhere. Blank scrolls only.
- Attempts: 2. Our check: retry with named, varied original characters; accepted (the dragonborn has a tail, which the SRD's dragonborn lack: lore, not anatomy).
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 1200x733 WebP.

### section-spells.webp  (section-spells)
- Date: 2026-12-02. Model and route: OpenAI image generation (Codex built-in `image_gen`) via the Codex CLI (`codex exec`, ChatGPT login, worker model gpt-5.6-terra), subscription.
- Brief: house style (top of this file) + subject: A spellbook lying open on a lectern, swirls of arcane light and floating sparks rising from its blank pages, a crystal, a candle and a few spell components (feathers, a bat wing, a small vial) around it. Aspect 16:9.
- Prompt as sent (worker's log):

  > Use case: illustration-story
  > Asset type: fantasy tabletop roleplaying rulebook interior section spot illustration, saved as a 16:9 landscape wide PNG.
  > Input images: all three supplied images are style references only; use their dip-pen line weight, restrained transparent washes, paper treatment, and vignette composition. Do not copy their subjects or any specific published illustration.
  > Primary request: Classic fantasy-sourcebook INTERIOR SPOT ILLUSTRATION, as printed in the body of a tabletop roleplaying rulebook. A spellbook lying open on a wooden lectern, swirls of arcane light and small floating sparks rising from its entirely blank pages; a faceted crystal, a short candle, loose feathers, a small bat wing, and a small vial arranged nearby.
  > Style/medium: confident hand-drawn dip-pen ink linework, varied line weight, fine cross-hatching in the shadows; restrained transparent watercolour wash over the ink. Warm muted earth palette: ochre, raw sienna, burnt umber, muted sage green, dusty slate blue, with a touch of deep madder red. Not saturated, glossy, digital-painterly, 3D-rendered, anime, or photographic.
  > Composition/framing: wide 16:9 landscape vignette, book and lectern centered with all objects fully visible and a generous margin. Drawn on plain white paper; subject floats on a white page. Only a few loose ground strokes and faint wash beneath it, fading to pure white well before every edge.
  > Constraints: all four edges and corners must be clean blank white paper; no frame, border, panel edge, or filled background rectangle. Original design. ABSOLUTELY NO TEXT: no lettering, captions, labels, signature, watermark, runes, glyphs resembling letters, or writing on the pages. Keep the book pages truly blank. Correct object anatomy and perspective.
- Attempts: 1. Our check: accepted at card size on candlelit parchment.
- Processed: colour-to-alpha on the paper, edge fade, trimmed, 1200x750 WebP.

## 2026-12-02 — the 7 section vignettes re-encoded for load (branch perf-2)
The vignettes were 1200 px wide, 210–380 KB each (half of every file was its lossless alpha). They are drawn at most
~550 CSS px wide at their section's zoom, so they are now 1000 px wide (enough for a 1.8x screen there), WebP quality
80 with alpha quality 70 (`cwebp -q 80 -alpha_q 70 -m 6 -alpha_filter best -resize 1000 0`, from the decoded originals):
2.10 MB → 1.32 MB for the seven. Transparency kept. index.js keeps the 1200-px w/h (only their ratio is used; the
ratio moved by <0.1%), so the shelf's layout is unchanged. Mean composited difference at display size ~2/255.
