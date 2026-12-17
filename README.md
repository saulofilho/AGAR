# AGAR

![AGAR — culture specimens](assets/og.png)

Procedural culture specimens: dithered blobs, rings, stars and colonies inked in five colours on cream paper, built cell by cell in the browser.

Each specimen is made from three things:

1. **A kind**: a shape field that is positive inside (`blobs`, `arms`, `star`, `ring`, `amoeba`, `colony`, `worm`, `shard`, `cloud`, `pill`, `disc`).
2. **A style**: how the shape gets inked onto the grid:

| style | what it does |
|---|---|
| `bands` | contour bands from the inside distance, edges broken by a Bayer matrix, sometimes with "eyes" in the core |
| `halo` | bands plus a dotted halo on a lattice outside the shape |
| `lit` | normals from a blurred mask, lit and dithered down an ink ramp (ordered or stochastic), with a rim |
| `glow` | a soft blurred tone with stochastic dither, no hard edge |
| `topo` | one-cell contour lines of the height field, solid or dotted |
| `spots` | a filled body with noise spots ringed in black and a dithered outline |
| `mosaic` | blocky quantised noise in four or five inks, with a rim or a fringe |
| `lace` | a Voronoi lace with paper holes |
| `stripes` | diagonal, slightly wavy stripes inside an outline |
| `halftone` | a clustered-dot screen with colour by height |

3. **Plates**: black, yellow, blue, green, red and white. Sometimes one or two plates slip off register by a cell or two.

The same seed gives the same specimen at any grid size.

## Pages

- `index.html`: the catalogue. 24, 48 or 96 specimens, filters by kind and style, `?seed=` in the URL, and a contact sheet PNG. Click a specimen for the **detail** view (the specimen and a magnified crop) and the **plates** view (the specimen = its plates fanned out). Each specimen exports as PNG or SVG (one path per plate).
- `poster.html`: posters at 1800 × 1200. Layouts: `cluster` (overlapping specimens over a typewriter mark field), `row`, `sheet`, `detail`, `plates` and `field` (a full-bleed crop of one big specimen). The title and the two lines are editable; export as PNG.

## Run

```bash
python3 -m http.server 9093 --bind 127.0.0.1 --directory agar
```

Then open http://127.0.0.1:9093. There's no build step and no dependencies. The fonts (Space Grotesk, Space Mono) load from Google Fonts.

## Files

- `agar.js`: the engine. It holds the kinds, the styles, `generate()`, plate composition, SVG export, the paper texture, the grain and the mark field.
- `views.js`: the detail and plates compositions.
- `index.html`, `poster.html`: the pages.
- `tools/icons.mjs`: writes the favicons (`assets/icon.svg`, `icon-32.png`, `icon-180.png`) from the engine. Run it with `node tools/icons.mjs`.
- `tools/og.html`: renders the share image `assets/og.png` (1200 × 630). Serve the folder, then capture it with headless Chrome:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --hide-scrollbars --window-size=1200,630 --virtual-time-budget=8000 --screenshot=assets/og.png http://127.0.0.1:9093/tools/og.html
```

The share tags point at https://saulofilho.github.io/AGAR/.

## Add a specimen

Add an entry to `KINDS` in `agar.js` with a `make(r)` that returns `(u, v) => signed value` and the list of styles it allows. Then add the kind to the list above.
