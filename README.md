# AGAR

![AGAR — culture specimens](assets/og.png)

**Procedural culture specimens.** AGAR builds dithered blobs, stars, rings, worms and colonies cell by cell in the browser. Each one is inked in five colours on cream paper, and sometimes a plate slips off register.

There are three pages:

- **Catalogue**: a sheet of 24, 48 or 96 specimens from one seed.
- **Generator**: build one specimen by hand and export it as PNG or SVG.
- **Posters**: six layouts for whole compositions at 1800 × 1200.

It's plain HTML and ES modules, with no build step and no dependencies.

**Live:** https://saulofilho.github.io/AGAR/ (once GitHub Pages is on)

---

## Contents

- [How a specimen is made](#how-a-specimen-is-made)
- [Kinds](#kinds)
- [Styles](#styles)
- [Inks and plates](#inks-and-plates)
- [Catalogue](#catalogue)
- [Generator](#generator)
- [Posters](#posters)
- [Run it](#run-it)
- [URL parameters](#url-parameters)
- [Use the engine in code](#use-the-engine-in-code)
- [Files](#files)
- [Regenerate the images](#regenerate-the-images)
- [Add a kind or a style](#add-a-kind-or-a-style)

---

## How a specimen is made

Every specimen is a square grid of ink cells. A cell holds one of six inks, or nothing (bare paper). The grid is drawn with nearest-neighbour scaling, so each cell stays a crisp square.

1. **Shape.** A *kind* is a signed field `(u, v) → value`. The value is positive inside the shape. Sampling it on the grid gives a mask.
2. **Measures.** From the mask, the engine works out:
   - a chamfer distance inside and outside the shape, used for bands, rims and halos;
   - a blurred height field, used for lighting, contour lines and halftone.
3. **Ink.** A *style* turns those measures into ink cells. It uses Bayer, clustered-dot or stochastic dither, noise and Voronoi cells.
4. **Plates.** Each ink is its own plate. About four times in ten, one or two plates shift by a cell or two, like a print that slipped.

The same seed gives the same specimen at any grid size, because widths that are counted in cells scale with the grid.

## Kinds

![The 11 kinds, three specimens each](assets/readme/kinds.jpg)

| kind | shape |
|---|---|
| `blobs` | a smooth union of gaussian balls, grown as a chain |
| `arms` | a core with 4–8 curved, tapering arms |
| `star` | a polar star with 5–9 points and a noisy radius |
| `ring` | a wobbly ring of varying width |
| `amoeba` | a domain-warped noise blob |
| `colony` | a scatter of separate small cells |
| `worm` | a wavy capsule that tapers at both ends |
| `shard` | one or two warped triangles |
| `cloud` | patchy thresholded noise |
| `pill` | a capsule |
| `disc` | a slightly wobbly disc |

Each kind lists the styles it suits. In the generator you can pick any style for any kind.

## Styles

![The 10 styles, three specimens each](assets/readme/styles.jpg)

| style | what it does |
|---|---|
| `bands` | contour bands from the inside distance, edges broken by a Bayer matrix, sometimes with "eyes" in the core |
| `halo` | bands plus a dotted halo on a lattice outside the shape |
| `lit` | normals from the height field, lit from the upper left and dithered down an ink ramp, with a rim and sometimes a drop shadow |
| `glow` | a soft blurred tone with stochastic dither, no hard edge |
| `topo` | one-cell contour lines of the height field, solid or dotted |
| `spots` | a filled body with noise spots ringed in black and a dithered outline |
| `mosaic` | blocky quantised noise in four or five inks, with a rim or a fringe |
| `lace` | a Voronoi lace with paper holes |
| `stripes` | diagonal, slightly wavy stripes inside an outline |
| `halftone` | a clustered-dot screen, coloured by height |

## Inks and plates

| ink | hex |
|---|---|
| black | `#2a292b` |
| yellow | `#f1c92b` |
| blue | `#3c7ddc` |
| green | `#2e9a4a` |
| red | `#ea4933` |
| white | `#fbfaf4` |

The paper is `#ebe9e1`, with low-frequency mottling, fine grain, a few specks and two faint folds. Plates print in this order: yellow, green, blue, red, black, white.

The **plates** view shows a specimen = its plates, fanned out:

![A specimen and its plates](assets/readme/poster-plates.jpg)

## Catalogue

![The catalogue](assets/readme/catalogue.jpg)

`index.html` shows 24, 48 or 96 specimens from one seed, with filters for kind and style.

- **Reroll** (or the `R` key) picks a new seed. The seed goes in the URL, so a sheet can be shared.
- **Sheet PNG** saves the whole sheet on paper, with labels.
- Click a specimen to open it larger, with two views:
  - **Detail**: the specimen and a magnified crop. The crop is placed where it holds the most ink and the most colours.
  - **Plates**: the specimen and its plates.
- From that dialog you can export the specimen as PNG or SVG, or open it in the generator or the poster page.

## Generator

![The generator](assets/readme/generator.jpg)

`generator.html` builds one specimen with every choice in your hands:

| group | controls |
|---|---|
| **Shape** | kind; seed and **New shape** (`Space`); zoom (how much of the grid the shape fills); cells (grid size, 24–200) |
| **Ink** | style; ink seed and **Re-ink** (`I`), which keeps the shape and inks it again; six ink swaps (click a swatch to change what that ink prints as); **Shuffle inks**, **Reset inks** |
| **Register** | slip: by chance, always or never; amount (0.5–4 cells) |
| **View & export** | specimen, detail or plates view; PNG at ×4, ×8 or ×16, on paper or transparent; SVG; **Copy link** |

Under the preview there's a row of eight variations: four new shapes, then four re-inks of the current shape. Click one to keep it. Every setting lives in the URL, so a link brings back the exact specimen.

## Posters

`poster.html` draws compositions at 1800 × 1200 on paper with grain. The title and the two lines beside it can be edited, **Reroll** (`R`) picks a new seed, and **PNG** saves the poster.

| | |
|---|---|
| ![cluster](assets/readme/poster-cluster.jpg) **cluster**: overlapping specimens over a typewriter mark field (`x x x à 5 e`); soft styles at the back, sharp ones on top | ![row](assets/readme/poster-row.jpg) **row**: five large specimens across the sheet under a big title |
| ![sheet](assets/readme/poster-sheet.jpg) **sheet**: a labelled 6 × 4 specimen sheet | ![detail](assets/readme/poster-zoom.jpg) **detail**: one specimen and a magnified crop |
| ![plates](assets/readme/poster-plates.jpg) **plates**: one specimen = its plates | ![field](assets/readme/poster-field.jpg) **field**: a full-bleed crop of one large mosaic specimen |

## Run it

The pages use ES modules, so they need a local server rather than `file://`:

```bash
python3 -m http.server 9093 --bind 127.0.0.1 --directory agar
```

Then open http://127.0.0.1:9093. The fonts (Space Grotesk and Space Mono) load from Google Fonts. Without a network, the pages fall back to system fonts.

## URL parameters

| page | parameters |
|---|---|
| `index.html` | `seed`, `kind`, `style` |
| `generator.html` | `seed`, `iseed` (ink seed), `kind`, `style`, `n` (cells), `span` (zoom), `slip` (`auto` / `on` / `off`), `reg` (slip amount), `remap` (six digits, one ink index per ink, e.g. `032345` prints yellow as green) |
| `poster.html` | `seed`, `layout` (`cluster`, `row`, `sheet`, `zoom`, `plates`, `field`), `el` (pin one specimen seed), `kind`, `style`, `bare` (canvas only) |

## Use the engine in code

`agar.js` has no dependencies. `generate()` is pure, so it also runs in Node (see `tools/icons.mjs`). The drawing helpers need a DOM canvas.

```js
import { generate, drawEl, toSVG, makePaper, grain } from './agar.js';

const el = generate(303, { N: 96, kind: 'star', style: 'bands' });
// el = { seed, kind, style, N, g: Int8Array (ink index or -1), off: per-ink [dx, dy], inks, palette }

const cv = document.createElement('canvas');
cv.width = cv.height = 768;
const cx = cv.getContext('2d');
cx.drawImage(makePaper(768, 768, 1), 0, 0);
cx.globalCompositeOperation = 'multiply';
drawEl(cx, el, 0, 0, 768);           // { only: inkIndex } draws a single plate
grain(cx, 768, 768, 0.6);

const svg = toSVG(el, 8);             // one <path> per plate, offsets included
```

These are the options `generate(seed, options)` takes:

| option | meaning |
|---|---|
| `N` | grid size in cells (default 88) |
| `kind`, `style` | pin the kind or the style; if left out, the seed picks them |
| `span` | the field's half-width; smaller zooms in (default 1.04) |
| `inkSeed` | ink the same shape again with different style choices |
| `remap` | an array of six ink indices that swaps inks after inking |
| `register` | slip size in cells; `0` turns slipping off |
| `slip` | `true` always slips, `false` never, left out leaves it to chance |

## Files

| file | what it is |
|---|---|
| `agar.js` | the engine: noise, the kinds, the styles, `generate()`, plate composition, SVG export, paper, grain and the mark field |
| `views.js` | the detail (crop) and plates compositions |
| `index.html` | the catalogue |
| `generator.html` | the generator |
| `poster.html` | the posters |
| `assets/icon.svg`, `icon-32.png`, `icon-180.png` | favicons |
| `assets/og.png` | the 1200 × 630 share image |
| `assets/readme/` | the images in this README |
| `tools/icons.mjs` | writes the favicons from the engine (Node, no dependencies) |
| `tools/og.html` | draws the share image |
| `tools/readme.html` | draws the kinds and styles tables |
| `tools/readme.sh` | captures every README image with headless Chrome |

## Regenerate the images

With the server running on port 9093, from the `agar` folder:

```bash
node tools/icons.mjs
```

```bash
sh tools/readme.sh
```

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --hide-scrollbars --window-size=1200,630 --virtual-time-budget=8000 --screenshot=assets/og.png http://127.0.0.1:9093/tools/og.html
```

The share tags in each page point at `https://saulofilho.github.io/AGAR/`.

## Add a kind or a style

- **Kind:** add an entry to `KINDS` in `agar.js`. It needs a `make(r)` that draws its parameters from `r()` and returns `(u, v) => signed value`, plus a `styles` list. Keep the shape within about 0.85 of the centre, so halos and glows still fit.
- **Style:** add a function to `STYLES`. It receives `{ N, g, m, din, dout, H, hr, r, sc }`, writes ink indices into `g`, and returns `{ inks }`. Scale any width counted in cells by `sc`, so specimens look the same at every grid size.

Then add a row to the tables above and run `sh tools/readme.sh`.
