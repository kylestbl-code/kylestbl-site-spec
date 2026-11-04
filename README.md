# kylestbl.com — site spec

A readable, version-controlled snapshot of **[kylestbl.com](https://www.kylestbl.com)**, the motion design portfolio of Kyle Stiebel, built in **Framer**.

This repo is **not** the site's source code. Framer doesn't export source. It records what the published site *is*: design tokens, typography, layout, copy, SEO, media, and interactions, measured from the live pages. You can use it for reference, for diffing changes over time, and as context for LLMs.

**Last captured:** 2026-11-04 · desktop viewport 1440px · site published Nov 1, 2026, 11:08 PM UTC · generator `Framer 1683339`

The custom React code lives in a separate repo, [`kylestbl-framer-code`](https://github.com/kylestbl-code/kylestbl-framer-code).

## Start here (for humans and LLMs)

| File | What's in it |
|---|---|
| [`design-tokens.json`](design-tokens.json) | Colors (including Framer's named color tokens), font families, the named text styles, layout widths and gaps, corner radii |
| [`components-and-interactions.md`](components-and-interactions.md) | Header, footer, home grid, video players, Lottie animations, entrance motion, SEO notes. Each item is marked *observed*, *from Framer*, or *unverified*. |
| [`pages/`](pages/README.md) | One Markdown file per page: URL, SEO, all copy in page order with its text style, prev/next links, and every video and image with its source URL |
| [`layout/`](layout/) | Full layout tree for each page: every frame with its Framer layer name, size and position, flex direction, gap, padding, color, radius, and text style |
| [`media.csv`](media.csv) | Every image and video on the site, listed once per page (217 rows, 202 unique URLs) |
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
- `LOTTIE` marks a Lottie animation. `APPEAR` marks a Framer appear effect.
- `op=0` means opacity 0, i.e. hidden in the current state or before an animation.

## Site at a glance

- **Pages:** Home (a 4×3 project grid), About, 12 project pages, plus 1 published but unlinked page (`/dawgs`, which is in the sitemap). The prev/next links join the 12 projects into one loop.
- **Fonts:** Cooper Hewitt (display, custom upload), IBM Plex Sans Condensed (body), Inter (footer labels only)
- **Palette:** beige `#f8f2ed` background, ink `#1d1d1d`, pink accent `#cd1653`, plus a header band color set per page
- **Media:** videos hosted on Mux (1080p MP4), images and fonts on framerusercontent.com, logo and arrows as Lottie
- **Responsive:** desktop only (`viewport width=1440`). Every page has a single "Desktop" breakpoint.
- **CMS:** none. The project has no collections.

## What this does *not* capture

- The Lottie JSON files themselves
- The media files themselves, only their URLs. For an offline copy of everything, add a static export, e.g. from a Framer-to-HTML exporter, into an `export/` folder.
- Unpublished edits. This snapshot shows the live site, so anything changed in Framer but not yet published won't appear. On the capture date, `/about` had an unpublished change.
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

Hand-written files (`README.md`, `design-tokens.json`, `components-and-interactions.md`) are not regenerated, so update them yourself when the design changes.
