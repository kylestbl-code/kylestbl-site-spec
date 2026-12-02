# Components and interactions

Hand-written. Each item is marked:

- *observed*: measured on the published site
- *from Framer*: read from the Framer project's settings or code
- *unverified*: inferred, and not confirmed by watching it run

Source for the custom code: [`kylestbl-framer-code`](https://github.com/kylestbl-code/kylestbl-framer-code).

Captured 2026-12-02. The site was last published Nov 30, 2026, and Framer had no unpublished changes on the capture date.

## Page shell

All pages share the **Main Layout** template: Top Nav bar, page content, Bot Nav Bar. The template has color variables for the nav, the page background and the footer, set per page, plus an **Active Nav** setting that picks which nav link is bold. *from Framer*

There's one breakpoint, "Desktop". The site sets `viewport width=1440` and has no mobile layout. *observed, from Framer*

## The bubble style

The site is built from rounded "bubbles". The values below are *from Framer*, because the capture doesn't record borders or shadows.

- **Outer panel:** 1px black border, 26px radius, 30px padding, no shadow. Project heroes mostly use 70px top and bottom padding.
- **Inner bubble:** a bright fill (orange, yellow, red or pink), 1px black border, 26px radius, 30px padding, and an inset bottom shadow, `inset 0 -8px 0 0 rgba(160, 40, 0, 0.2)`.
- **Flavor bubble:** an inner bubble with 24px padding and one line of Cooper Hewitt Medium 18px ending in "→". Yellow or pink.
- **Media frame:** 1px `#1d1d1d` border, 10px radius.
- Panels stack 30px apart in a "Main Stack" up to 1280px wide. *observed*

`/style` on the live site shows all of these together.

## Header (Top Nav bar)

- 125px tall and full width, with its content in a row 72% wide. *observed*
- The fill is the page's Nav Color. It's pale yellow `#fff0b3` on most pages, beige on Home, and matches the footer on a few project pages. See `pageColorsByPage` in [`design-tokens.json`](design-tokens.json). *observed*
- **Logo:** a Rive animation (`RiveLogo`, `Logo` artboard) in a 437×153 canvas, with a transparent 85×40 link over the "Stbl" text. On hover the blob smashes the logo, and the eyes follow the cursor. Clicking goes home, or reloads Home if you're already there. After a click, the logo ignores the cursor until it has left once. A poster image shows until the animation has loaded. *from Framer*
- **Work and About links:** normal Framer links. Clicking the link for the page you're on scrolls to the top and replays the page's intro instead of navigating. *from Framer*
- **Current page:** the active link is Cooper Hewitt Semibold (600); the other is Medium (500). Both are ink. *observed*

## Footer (Bot Nav Bar)

- 240px tall and full width, with its content in a row 72% wide and 25px top padding. *observed*
- The fill is the page's Footer Color: pale yellow on most pages, bright yellow on Home. *observed*
- **Contact:** "Kyle Stiebel", then a Rive mail icon with `mail@kylestbl.com` and a Rive pin icon with "St. Louis, MO", Cooper Hewitt Medium 16px. Clicking the email copies it and shows a "Link Copied!" tooltip. *observed, from Framer*

## Prev/next links (project pages)

- "Footer 1", above the footer on every project page: two 150px Lottie arrows (`footer-left`, `footer-right`) using the same `help18.json`, the right one rotated 180°. Each plays frames 0→19 once on hover and re-arms when the mouse leaves. *from Framer*
- The labels are Inter 16px, the only use of Inter on the site. *observed*

**Project order** *observed*: Opening Day 2026 → Brand Motion → Play Free Bird → Kids Sunday Headshots → Pregame Segments → Tarps Off → Big Arch March → Instagram Stickers → Time To Fly → Shout Video → Holiday E-Card → Misc Projects → back to Opening Day 2026.

`/dawgs` links out to Pregame Segments and Big Arch March, but no page links to it. *observed*

## Home grid

- A 1320px beige panel (50px padding, 26px radius) on a pale yellow page, holding three row bubbles 20px apart: orange `#fa9e58`, yellow `#f9ea60`, red `#fa6e64`. Each is 1220px wide with 30px padding. *observed*
- 12 **Project Card 3** instances, four per row, about 281×334 with 12px gaps. Only the outer corners of each row are rounded (10px). *observed, from Framer*

### Loading reveal

- Each card has a `CoverFill` block in its row's bubble color, which fades out on load. *from Framer*
- Delays run from 0.25s to 0.76s and fades from 0.17s to 0.30s, set per card, so the reveal moves roughly row by row without being strict. The values are listed in `kylestbl-framer-code`. *from Framer*
- Clicking "Work" while on Home plays the reveal again. *from Framer*

### Card hover

*from Framer*

- Mouse enter switches the card from Variant 1 to Variant 2. Mouse leave switches it back.
- In Variant 2, the video's `playing` setting turns on and the image above it goes to opacity 0.
- The transition is a spring: 0.4s duration, 0.2 bounce.
- The video is Framer's built-in Video component. `withResetVideo` rewinds it on leave and restarts it from 0 each time it plays.
- The result hasn't been watched running in a browser. *unverified*

## About page

- An orange panel holding a photo bubble and a text bubble side by side, both pale yellow. *observed*
- Under "I'm interested in:", each line starts with a Rive icon: Repeat, Cube and Keycap (28–30px). Hover and click animate them. *from Framer*
- "you can reach me at" is followed by the same Rive email component as the footer, at 24px. *from Framer*

## Video players

- **`CustomMuxVideo`:** 19 instances on 11 project pages and `/dawgs`, plus 1 on `/style`. Each shows a poster and a centered play button until first played. Then a control bar appears and auto-hides after 2.5s. *from Framer*
- Three of the videos on `/misc` are muted. Six instances, one per page on six pages, show a volume control that starts at 25%. *from Framer*
- **`4:3 Video PausePlay 2`, `4:3 Video PausePlay`:** canvas components placed on project pages for looping clips, with poster images. Their behavior isn't documented here. *unverified*
- All videos are 1080p MP4s from `stream.mux.com`. *observed*

## Rive animations

All from one file, `website_icons.riv`, uploaded to Framer. *from Framer*

| Artboard | Where | Behavior |
|---|---|---|
| `Logo` | Header | Smash on hover, eyes follow the cursor |
| `MailIcon` | Footer, About | Hover animates; click copies the address and shows "Link Copied!" |
| `PinIcon` | Footer | Hover and click animate |
| `RepeatIcon`, `CubeIcon`, `KeycapIcon` | About list | Hover and click animate |

## Lottie animations

| Trigger ID | Where | File | Playback | Fallback image |
|---|---|---|---|---|
| `footer-left` | Prev/next links | `help18.json` | Once, 0→19 | no |
| `footer-right` | Prev/next links, rotated 180° | `help18.json` | Once, 0→19 | no |

Hovering another layer fires a window event, `interactive-lottie-logo-trigger`, and the instance with the matching ID responds. The header logo listens for the same event under `nav-logo`. *from Framer*

## Entrance motion

- **Project pages, `/dawgs` and `/style`:** `MainStackAppear` slides "Main Stack" up, `y` 100px → 0 over 0.3s with cubic-bezier `(0.1, 1, 0.1, 1)`. Opacity doesn't animate. *from Framer*
- **About:** `withAboutIntro` slides "Main Stack" up 120px over 0.5s after 0.03s, ease `(0, 0.68, 0.21, 1)`, and replays when you click "About" while on About. *from Framer*
- **Page transitions:** none are set. *from Framer*

## Brand Motion page

- 8 **Animation Library Card** and 7 **Animation Library Card Video** instances. *from Framer*
- `AnimationLibraryPanel`, a static recreation of an After Effects panel, is the backdrop, with header scale 1.5. *from Framer*
- `CheckerGrid` draws the transparency checkerboard inside the cards. *from Framer*

## CMS

The project has no collections. Every page is built by hand. *from Framer*

## Unlinked pages

*observed*

- `/dawgs`: a project page no page links to. Hidden from search and left out of the sitemap.
- `/page`: a test page with a Rive logo and email test layers. Hidden from search and left out of the sitemap.
- `/style`: a style reference page showing the colors, type, bubbles, components, Rive icons and motion values. Hidden from search and left out of the sitemap.
- `/page2` returns a 404.

## SEO notes

*observed*

- Every linked page has its own title and description, for example "Opening Day 2026 | Kyle Stiebel". Home keeps "Kyle Stiebel | Motion Design Portfolio". `/dawgs` and `/page` still use the site defaults.
- All 113 images have empty alt text.
- No page has JSON-LD structured data.
- Each page has a canonical URL, Open Graph and Twitter tags, and a 1200×630 share image shared by every page.
- `robots.txt` allows everything. The sitemap lists the 14 linked pages.
- There are separate favicons for light and dark mode. *from Framer*

## Unused items in the Framer project

*from Framer*

- **Code:** `MediaPreview`, `withLottieHoverAbout` and `withLottieHoverTrigger` aren't used anywhere.
- **Colors:** `CD1653` isn't used.
- **Rive:** the `.riv` has an `InteractiveIcon` artboard that no layer uses.
- **Page names:** many Framer page names don't match their URLs. For example, the `/brand-motion` page is named "Misc". This doesn't affect the live site.
