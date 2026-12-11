# kylestbl.com — site spec

A readable, version-controlled snapshot of **[kylestbl.com](https://www.kylestbl.com)**, the motion design portfolio of Kyle Stiebel, built in **Framer**.

This repo is **not** the site's source code. Framer doesn't export source. It records what the published site *is*: design tokens, typography, layout, copy, SEO, media, and interactions, measured from the live pages. You can use it for reference, for diffing changes over time, and as context for LLMs.

**Last captured:** 2026-12-11 · desktop viewport 1440px · site published Dec 10, 2026, 11:26 PM UTC · generator `Framer fd4290c`

**Picking up the redesign?** Read [`HANDOFF.md`](HANDOFF.md) first.

The custom React code lives in a separate repo, [`kylestbl-framer-code`](https://github.com/kylestbl-code/kylestbl-framer-code).

## Start here (for humans and LLMs)

| File | What's in it |
|---|---|
| [`design-tokens.json`](design-tokens.json) | Colors (including Framer's named color tokens and the nav, page and footer colors on each page), font families, text styles, layout widths and gaps, corner radii, borders |
| [`components-and-interactions.md`](components-and-interactions.md) | The bubble style, header, footer, Home grid, About, the Mount Rushmore game page, video players, Rive and Lottie animations, entrance motion, SEO notes. Each item is marked *observed*, *from Framer*, or *unverified*. |
| [`pages/`](pages/README.md) | One Markdown file per page: URL, SEO, all copy in page order with its text style, prev/next links, and every video and image with its source URL |
| [`layout/`](layout/) | Full layout tree for each page: every frame with its Framer layer name, size and position, flex direction, gap, padding, color, radius, and text style |
| [`media.csv`](media.csv) | Every image and video on the site, listed once per page (237 rows, 201 unique URLs) |
| [`TODO.md`](TODO.md) | Things to do on the site |
| [`raw/`](raw/) | Unprocessed capture data: Framer's search index (all page text), `@font-face` rules with font file URLs, `<head>` tags, and the full capture JSON |

### Reading a layout file

```
div[Main Stack] 1080x2296.7@180,125 col gap=30px pad=30px 0px 0px
  h1 750x36@345,635 F2 "Opening Day 2026"
```

- `[Main Stack]` is the layer name from Framer. Layers without a custom name don't have one.
- `1080x2296.7@180,125` is width × height at page position x, y, measured at a 1440px viewport.
- `col` / `row` / `grid` is the layout direction.
- `F2` refers to a text style defined at the top of the same file. Style numbers are per file.
- `bg=` is the background color and `r=` is the corner radius.
- `LOTTIE` marks a Lottie animation. `APPEAR` marks a Framer appear effect. Rive animations show up as a `canvas` inside a layer named `Rive …`.
- `op=0` means opacity 0, i.e. hidden in the current state or before an animation.

## Site at a glance

- **Pages:** Home (a 4×3 project grid), About, Mount Rushmore (a game, linked from the nav) and 12 project pages, plus 2 published pages that nothing links to and that are hidden from search: `/dawgs` and `/style` (a style reference page). The prev/next links join the 12 projects into one loop.
- **Fonts:** Cooper Hewitt (display, custom upload), IBM Plex Sans Condensed (body), Inter (prev/next labels only)
- **Look:** rounded "bubbles" with 1px black borders and an inset bottom shadow. Beige `#f8f2ed` page, pale yellow `#fff0b3` nav, footer and outer panels, ink `#1d1d1d`, and four bright bubble colors (orange, yellow, red, pink). Home swaps beige and pale yellow.
- **Media:** videos hosted on Mux (1080p MP4), images and fonts on framerusercontent.com. The logo and the mail, pin and About icons are Rive, and so is the whole Mount Rushmore game; the prev/next arrows are Lottie.
- **Responsive:** every linked page has Desktop (1200px and up) and Phone (390px, used below 1200px) breakpoints and sets `width=device-width`. Only `/dawgs` and `/style` are still desktop only (`width=1200`). This capture measures desktop only, so the `layout/` files don't describe the phone layouts. Phone-only text (the short descriptions in each project's "Phone Title Bubble") does appear in `raw/search-index.json`.
- **CMS:** none. The project has no collections.

## What this does *not* capture

- The Lottie JSON files and the Rive `.riv` file themselves
- The media files themselves, only their URLs. For an offline copy of everything, add a static export, e.g. from a Framer-to-HTML exporter, into an `export/` folder.
- Unpublished edits. This snapshot shows the live site, so anything changed in Framer but not yet published won't appear. On the capture date, Framer had one unpublished change, which is invisible on the page: leftover code for a removed Save shape had been deleted.
- The phone layout. Pages are measured at 1440px only, so `/mount-rushmore`'s Phone breakpoint is described in `components-and-interactions.md` and not measured.
- Anything drawn inside a canvas. The Mount Rushmore game is one Rive canvas, so its text and layout don't appear in `pages/` or `layout/`.
- Most interaction states. The capture reads each page at rest, so hover states come from Framer's settings or stay marked *unverified*.

## Updating the snapshot

**Automatic.** Needs Node 22+, Python 3, and Chrome or Edge:

1. Run `node tools/run-capture.mjs`. It writes `raw/capture.json` after a minute or two.
2. Run `python3 tools/build.py` (on Windows, `python tools/build.py`).
3. Commit. `git diff` now shows what changed on the site.

**Manual.** To capture from your own browser instead:

1. Open kylestbl.com in desktop Chrome.
2. Open DevTools → Console, paste [`tools/capture-in-browser.js`](tools/capture-in-browser.js), and press Enter. It downloads `capture.json` after about a minute.
3. Replace `raw/capture.json` with the downloaded file, then continue from step 2 above.

Hand-written files (`README.md`, `design-tokens.json`, `components-and-interactions.md`) are not regenerated, so update them yourself when the design changes. The build doesn't delete files either: when a page is removed from the site, delete its files in `pages/` and `layout/` by hand.

The capture switches off Windows contrast themes and dark mode in the browser it starts, so the colours it records are the site's own. The manual route below doesn't: on a computer with a contrast theme on, it records the theme's colours instead.

The capture finds pages through `sitemap.xml` plus the `EXTRA_PATHS` list near the top of `tools/capture-in-browser.js`. Pages hidden from search aren't in the sitemap, so add any new hidden page to that list.
