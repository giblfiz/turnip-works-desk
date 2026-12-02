# Our own art for the fifth-edition table (SRD 5.2.1)

The SRD 5.2.1 is text only, so this table draws its own pictures: one per class, the monsters a table meets most,
and a vignette per major chapter. One house style throughout: a classic sourcebook interior spot illustration, dip-pen
ink with cross-hatching under a restrained warm watercolour wash, the subject floating on the page with no frame.

## What is here

- `*.webp`: the images, transparent (the paper is taken out by colour-to-alpha, so ink and wash sit directly on the
  parchment cards in any look). Cards and slips are ~600 px on the long side; chapter vignettes ~1200 px.
- `index.js`: `window.OWN_ART = { <id>: { src, w, h, kind, credit[, chapter] } }`. Ids are the print-index ids the table
  already uses (`books/srd-print.json`): `srd-wizard` (the class's index slip), `srd-mon-adult-red-dragon` (the stat
  card), and `section-<slug>` with `chapter: '<chapter title>'` for vignettes. The page loads it from
  `src/scripts-srd.html`; without it nothing changes.
- `LOG.md`: provenance per image (model, prompt, date, attempts).

## Licence we assert

**Our own work.** Every image was generated for this project from our own written briefs, then selected and
post-processed by us: the classes and the first monsters with Google Gemini's image tool ("Nano Banana", through the
Antigravity CLI), the rest (the chapter vignettes and most monsters, 2026-12-02) with OpenAI's image generation through
the Codex CLI's built-in `image_gen`, both on subscriptions. `LOG.md` names the route per image. No image was
traced, edited or derived from any published book's art, and the briefs forbid imitating any specific book, artist or
publisher's signature look. The SRD itself has no art, so nothing here comes from it; the creature names and ideas
the images depict are in the SRD (CC BY 4.0, see `NOTICE-SRD.md`) or are generic folklore.

They are part of Turnip Works Desk and carry the same terms as the rest of this repository. One honest caveat: in the
US, purely machine-generated imagery may not attract copyright on its own (US Copyright Office guidance, 2023-2025);
our claim rests on the selection, arrangement and processing, and nobody else holds rights in these pictures.
If the project later wants them open, CC BY 4.0 is a one-line change here.

Not affiliated with or endorsed by Wizards of the Coast.
