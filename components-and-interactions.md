# Components and interactions

Hand-written. Each item is marked:

- *observed*: measured on the published site
- *from Framer*: read from the Framer project's settings or code
- *unverified*: inferred, and not confirmed by watching it run

Source for the custom code: [`kylestbl-framer-code`](https://github.com/kylestbl-code/kylestbl-framer-code).

Captured 2026-11-04.

## Page shell

All pages share the **Main Layout** template: Top Nav bar, page content, Bot Nav Bar. *from Framer*

There's one breakpoint, "Desktop". The site sets `viewport width=1440` and has no mobile layout. *observed, from Framer*

## Header (Top Nav bar)

- 125px tall and full width, with its content in a 1200px row. *observed*
- The band color is a variable set per page. It's white on several pages, so not every project has a colored band. See `headerBandByPage` in [`design-tokens.json`](design-tokens.json). *observed, from Framer*
- **Logo:** a Lottie (`nav-logo`, `happy2.json`) with a transparent 85×40 link over it. Hovering plays frames 0→23, then loops 23→69. Clicking does a full page load to `/`, or a reload if already there. After a click, the logo won't replay until the cursor has left it once. *from Framer*
- **Work link:** full page load to `/`, or a reload if already there. It uses the older `GoHomeOrReload` from `ForceReload.tsx`. *from Framer*
- **About link:** a normal Framer link, so it doesn't force a page load. *from Framer*
- **Current page:** on Home, "Work" is pink `#cd1653` and "About" is ink. *observed*

## Footer (Bot Nav Bar)

- 240px tall and full width, with its content in a 1200px row and `25px 62px 0` padding. *observed*
- **Contact:** "Kyle Stiebel", `mail@kylestbl.com`, "St. Louis, MO". *observed*
- **Prev/next (project pages):** two Lottie arrows (`footer-left`, `footer-right`) using the same `help18.json`, with the right one rotated 180°. Each plays frames 0→19 once on hover and re-arms when the mouse leaves. *from Framer*
- The labels are Inter 16px, the only use of Inter on the site. *observed*

**Project order** *observed*: Opening Day 2026 → Brand Motion → Play Free Bird → Kids Sunday Headshots → Pregame Segments → Tarps Off → Big Arch March → Instagram Stickers → Time To Fly → Shout Video → Holiday E-Card → Misc Projects → back to Opening Day 2026.

`/dawgs` links out to Pregame Segments and Big Arch March, but no page links to it. *observed*

## Home grid

- Three rounded "bubbles", each 1228px wide with 26px radius and 30px padding, 20px apart. Colors are `#fa9e58`, `#fff0b3` and `#fa6e64`. *observed*
- 12 **Project Card 3** instances, four per bubble. *from Framer*

### Loading reveal

- 12 `CoverFill` blocks (`#d8d2ca`) sit over the cards in "Stack Fills", which uses `PassThrough` so they never block clicks. *from Framer*
- Each fades over 0.2s, with a delay by row: **0.25s, 0.45s, 0.65s**. *from Framer*

### Card hover

*from Framer*

- Mouse enter switches the card from Variant 1 to Variant 2. Mouse leave switches it back.
- In Variant 2, the video's `playing` setting turns on and the image above it goes to opacity 0.
- The transition is a spring: 0.4s duration, 0.2 bounce.
- The video is Framer's built-in Video component. `withResetVideo` rewinds it on leave and restarts it from 0 each time it plays.
- The result hasn't been watched running in a browser. *unverified*

## Video players

- **`CustomMuxVideo`:** 19 instances on 12 project pages, showing a poster and a centered play button until first played. Then a control bar appears and auto-hides after 2.5s. *from Framer*
- Three of the videos on `/misc` are muted. Six instances, one per page on six pages, show a volume control that starts at 25%. *from Framer*
- **`4:3 Video PausePlay 2`, `4:3 Video PausePlay`:** canvas components placed on project pages. Their behavior isn't documented here. *unverified*
- All videos are 1080p MP4s from `stream.mux.com`. *observed*

## Lottie animations

| Trigger ID | Where | File | Playback | Fallback image |
|---|---|---|---|---|
| `nav-logo` | Header | `happy2.json` | Transition 0→23, loop 23→69 | yes |
| `about-sparkle` | About | `sparkle4.json` | Once, 0→22, speed 0.9 | yes |
| `footer-left` | Footer | `help18.json` | Once, 0→19 | no |
| `footer-right` | Footer, rotated 180° | `help18.json` | Once, 0→19 | no |

Hovering another layer fires a window event, `interactive-lottie-logo-trigger`, and the instance with the matching ID responds. *from Framer*

## Entrance motion

- **Project pages:** `MainStackAppear` slides "Main Stack" up, `y` 100px → 0 over 0.3s with cubic-bezier `(0.1, 1, 0.1, 1)`. Opacity doesn't animate. *from Framer*
- **`/ks-headshots`:** the same override is also on its "Desktop" breakpoint, so that page may move differently from the others. *from Framer; the visual effect is unverified*
- **About:** one Framer appear effect. *observed*
- **Page transitions:** none are set on any page's Desktop breakpoint. *from Framer*

## Brand Motion page

- 8 **Animation Library Card** and 7 **Animation Library Card Video** instances. *from Framer*
- `AnimationLibraryPanel`, a static recreation of an After Effects panel, is the backdrop, with header scale 1.5. *from Framer*
- `CheckerGrid` draws the transparency checkerboard inside the cards. *from Framer*

## CMS

The project has no collections. Every page is built by hand. *from Framer*

## Pages in Framer that aren't live

`/page` exists in the Framer project with an empty "Desktop" breakpoint, and returns a 404 on the live site. `/page2` also returns a 404. *observed, from Framer*

## SEO notes

*observed*

- All 15 pages share one title ("Kyle Stiebel | Motion Design Portfolio") and one description ("Motion Designer based in St. Louis, Missouri.").
- All 111 images have empty alt text.
- No page has JSON-LD structured data.
- Each page has a canonical URL, Open Graph and Twitter tags, and a 1200×630 share image.
- `robots.txt` allows everything, and the sitemap lists all 15 pages, including the unlinked `/dawgs`.
- There are separate favicons for light and dark mode. *from Framer*

## Unused items in the Framer project

*from Framer*

- **Code:** `MediaPreview`, `CoverRow1`–`CoverRow3`, `GoAboutOrReload`, and `withLottieHoverTrigger` aren't live on any page.
- **Canvas components not placed anywhere:** Project Card 2, Project Card 4, Hero Video, Carousel Not Ugly, Image Component, Animation Library Component.
- **Page names:** many Framer page names don't match their URLs. For example, the `/brand-motion` page is named "Misc". This doesn't affect the live site.
