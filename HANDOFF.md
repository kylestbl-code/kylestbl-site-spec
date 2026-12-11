# Handoff — 2026-12-11

Where the kylestbl.com redesign stands, for whoever picks it up next (Kyle, or Claude in a new session).

**Framer project:** Portfolio Site 3 (`0RAegkcBG0DygYGFhZP5`). Kyle publishes; nobody else does.
**Live:** published Dec 10, 2026, 11:26 PM UTC. Framer showed no unpublished changes on Dec 11.
**Repos:** this one (snapshot of the live site, recaptured Dec 11) and [`kylestbl-framer-code`](https://github.com/kylestbl-code/kylestbl-framer-code) (all 21 code files, exported Dec 11 and checked against Framer).

## Done this week

- **Phone layouts (390px, used below 1200px) on every linked page:** Home, About, Brand Motion, Opening Day, Mount Rushmore (Kyle's own), and the 10 other project pages. Desktop was left unchanged.
  - Project pages: a slim yellow "Phone Title Bubble" above the hero video, with the title and a short description (about 100 characters). The long desktop text stack is hidden on phone. You can edit the short text in that layer.
  - Side-by-side rows stack. Every other frame still is hidden on phone, never two in a row.
  - Footer 1 uses its Phone variant. The Bot Nav footer stacks name, email, location.
  - `/misc`: on phone, text comes before the video in every section (desktop zigzags).
  - `/instagram-stickers`: the Home Run panel shows the four separate sticker clips on phone instead of the wide clip.
- **Videos play fullscreen on phones** when you press play (`CustomMuxVideo`, "Phone Fullscreen" switch, on by default).
- **Home cards:** no hover preview on touch screens. After Safari's back button, cards return to their still frame.
- **Mail icon:** the first click's "Link Copied!" no longer looks rushed (frame-step cap plus a hidden warm-up).
- **About (phone):** the intro slide is off, and there's a "tap!" note with a hand-drawn arrow (`Scribble_Arrow`) pointing at the cube.

## Check on a phone

These were only checked in Framer screenshots:

1. **`/instagram-stickers`, Home Run panel:** two of the four sticker clips showed blank in screenshots. They may just start from an empty frame. If they're duplicates or really blank, hide them on the Phone breakpoint.
2. **The short phone descriptions on each project page:** Claude wrote them; reword any you don't like. Two weren't in the approved drafts: Big Arch March and the DAWG section on Play Free Bird.
3. **`/timetofly`:** one video box looked empty in a full-page screenshot but rendered fine on its own. Probably loading timing.

## Known bug (not fixed; needs Kyle's OK)

**`RiveIcon.tsx` (footer pin, About icons):** if the sharper canvas size ever fails, the `catch` calls `sharpen()` again forever and adds a resize listener on every try. `RiveMailCopy.tsx` had the same bug and was fixed on Dec 10. The fix is the same one: fall back to `resizeDrawingSurfaceToCanvas()` once. It only matters if the resize throws, which hasn't been seen, but it would lock up the page if it did.

## Still to do

See [`TODO.md`](TODO.md): the shared share image, and filtering Kyle's own visits out of Analytics.

Smaller ideas:
- Give `/dawgs` and `/style` phone layouts, if they matter (both are hidden from search).
- The site-spec capture only measures desktop. A second pass at 390px would record the phone layouts too.

## Rules for phone layouts

1. Readable without zooming beats compact.
2. Project heroes get the title bubble above the video: 24px Cooper Hewitt Bold title plus about 3 lines of 16px Plex.
3. On phone, hide every other image in "Image Grid 1080" grids, never two in a row.
4. Per-breakpoint component variants (Footer 1 Phone, Image Grid Phone) only work after the desktop copy has its variant set explicitly.
5. Framer tips for editing phone layouts:
   - Phone layers can be reordered on their own without touching desktop.
   - Text-only bubbles that came from desktop grids need height "auto" on phone.
