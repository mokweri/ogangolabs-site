# Ogango Labs website: visual design handoff

For the coding agent building ogangolabs.com. The website specification decides **what** to build (Astro, Sanity, Netlify, Giscus, Buttondown, Plausible). This package decides **how it looks and behaves**. If the two disagree on a visual point, follow this file.

- Website specification: https://claude.ai/artifact/QQvmRaZseWguq8XH5LzU9b
- Design canvas, clickable: https://claude.ai/artifact/UvBeFUfXbEnu1JSc8jymo3

## What is in this package

| Path | Use it for |
|---|---|
| `ogango.css` | The real stylesheet: colour tokens for both themes, type stacks, layout classes, breakpoints. Start from it. |
| `reference/*.html` | Every page as plain HTML and CSS. Open in a browser; copy exact sizes from the markup. |
| `reference/design-system.html` | Colours with contrast, type scale, component states in both themes, spacing. |
| `screens/*.jpg` | What each page must look like: desktop 1440, phone 390, dark and light. |
| `brand/*` | Logo, favicon and app icons for the site. |
| `art/*.svg` | Hero drawing, contour field and five board drawings. All colours come from CSS variables. |

The reference pages are static. Behaviour is described below. Do not copy their inline styles into the site: move them into Astro components with scoped styles that use the tokens.

## Decisions made here

1. **Light by default, with a dark theme.** Every first visit opens in light, whatever the device prefers. The header button switches to dark; keep the choice in `localStorage` and set `data-theme` on `<html>` in a small inline script before first paint. Light uses the specification's Mist palette, dark a green-tinted charcoal. The menu bar is one step darker than the page (`--header`) with a firmer bottom line, so it stays visible above the hero.
2. **The official brand sets the palette.** Canopy `#0E3A2E`, Laterite `#D35400`, Mist `#F7F8F4`. These replace the greens and reds in the website specification. `--laterite` is for the logo's dot and the main chip on every board drawing: shapes only, because it is too light for small text on Mist. Green carries the brand and measured results. `--accent` is for key words in the hero, key numbers, primary buttons, selected filters and the winning bar in a chart. Nothing else.
3. **Earth colours mean "you can click this text".** `--link` is a deep laterite (`#A84300`) on light and a lighter one (`#F28C4B`) on dark. It is also the focus outline.
4. **Canopy `#0E3A2E` is the one bold moment.** One large Canopy field per page, identical in both themes. It is solid everywhere except the home hero, where it eases into the page colour behind the drawing (left to right on desktop, top to bottom on phones) and the contour lines fade in with it. There is no hard edge between the two halves. The gradient is in `ogango.css` under `.hero`; use gradients nowhere else. On it, use only the `--on-field*` colours. The latest-article panel in the hero shares the hero's material and counts as part of that field; the video poster in an article is the one other place it appears.
5. **Type follows embedl.com, at Obed's request.** Montserrat 600 and 700 for headings, Geist for everything else (body text, interface, key numbers), Geist Mono for code only. This replaces the three faces named in the specification. There is no serif.

## Logo

The name is the logo. Its O is a ring with an orange dot at the upper left, like the pin-one mark that shows where to start counting on a chip. The files are in `brand/`. Never set the name in a font or redraw it.

- **Menu bar and footer:** inline `logo-inline.svg`. It takes its ink from `currentColor` (`--logo`) and its dot from `--laterite`, so it follows the theme. 36px high in the menu bar, 30px under 860px, 42px in the footer.
- **Do not place the ring symbol beside the name.** The name already contains it. The symbol is for the favicon, app icon and profile picture.
- **Favicon:** `favicon.svg` with `favicon.ico` as fallback, `apple-touch-icon-180.png`, and `app-icon-192.png`, `app-icon-512.png` and `maskable-512.png` in the web manifest. Theme colour `#0E3A2E`.
- **Square corners still apply to the interface.** Only the logo and app icon are round.

The full guidelines are in the Ogango Labs brand system: https://claude.ai/artifact/VvjXkW6VSVyunA9UoxKqG1

## Rules that must hold

- Square corners everywhere. No shadows. Hairline borders (`--line`) separate things.
- No all-caps labels, no arrows on buttons or links, no middle dots between metadata items (use a 20px gap). The footer place line, "Ogango, Kisii · Sweden", is the one exception, because it is fixed copy.
- Numbered markers only on a series page, where order is real.
- One motion only: the latest-article panel rises 14px and fades in over 0.7s on the home page. Off under `prefers-reduced-motion`. Hover changes underline thickness or border colour, nothing moves.
- Every text pair in `ogango.css` meets 4.5:1. Recheck if you change a colour.
- Touch targets are at least 44px high.
- Real photographs and Obed's own boards only. No stock imagery.

## Pages

| Route | Reference | Notes |
|---|---|---|
| `/` | `home.html` | Announcement strip (optional), hero, statement, five latest articles, footer |
| `/articles` | `articles.html` | Search, hardware filter, tag filter, log, pagination |
| `/articles/[slug]` | `article.html` | See Article below |
| `/series/[slug]` | `series.html` | Ordered parts, status, planned parts shown quietly |
| `/tags/[slug]` | `tag.html` | `/tags` opens the tag with the most articles, or a plain index |
| `/hardware/[slug]` | `hardware.html` | Same template as a tag, plus the board drawing |
| `/about` | `about.html` | |
| `/subscribe` | `subscribe.html` | The field, one sentence, the form, nothing else |
| `404` | `404.html` | |

The canvas holds three further states: home before the first article, home in dark, article in dark.

## Components

**SiteHeader**: `current` page. Logo, Articles, Tags, About, search, theme button, Subscribe. Under 860px the links and Subscribe collapse into Menu, which opens a panel under the header. Set `aria-expanded`; Escape closes it. The search icon goes to `/articles` and focuses the search field.

**AnnouncementStrip**: `label`, `text`, `linkText`, `url`. Hidden when no announcement is set in Sanity. Text wraps on phones; never truncate or scroll it.

**Hero**: always shows the identity panel and the drawing. `LatestArticle` appears only when an article exists. With none, show nothing in its place. Under 860px the order is identity, drawing (340px), latest article.

**LogRow**: used in every list. Board drawing, title, plain summary, date, board, tags, key result. Key result = `value` (large) + `unit` (smaller, same colour) + `caption` (muted). On a phone the drawing moves to the top right and the key result goes under the text.

**FilterChips**: `<button aria-pressed>` with a count. One hardware and one tag can be active together; clicking an active chip clears it. Counts reflect the search and the *other* filter. A chip whose count is 0 stays, at 55% opacity. On phones each row scrolls sideways. On tag and hardware pages the same chips are links with `aria-current="page"`.

**Search**: filters as you type and announces the result count through `aria-live`. The filters and query live in the URL (`?q=&hardware=&tag=&page=`). Empty state copy is in the canvas: "Nothing matches yet. Remove a filter or try a broader word."

**SeriesStatus**: Ongoing (outline, half-filled circle) or Complete (solid, tick). Never colour alone.

**CodeBlock**: file name, Copy button that reads "Copied" for 1.6s, sideways scroll. Use Shiki with a theme built from `--code-key`, `--code-str`, `--code-dim` and `--text`. Do not ship a stock theme.

**Figure**: picture or diagram plus caption. Diagrams are SVG with token colours, so they follow the theme. Wide diagrams scroll inside `.scroll-x` on phones.

**VideoEmbed**: poster first. Load the YouTube player (`youtube-nocookie.com`) only on click.

**ResultChart**: horizontal bars, 24px thick, baseline in `--bar-base`, the measured design in `--accent`, value at the bar end, hairline gridlines, one axis. A "Better" marker with a short arrow points in the good direction. The caption must say how it was measured.

**SpecTable**: plain `<table class="spec">`.

**Downloads**, **SeriesNav** (previous and next part only, never "related articles"), **SubscribePrompt** (one sentence with a link).

**Comments**: Giscus, loaded lazily. Give it a custom theme CSS built from these tokens, for dark and light, and send it a theme message when the reader switches. The box in the reference is a stand-in for its size and tone.

## Article page

Canopy header with: series link ("Part 2 of 4 in TileCNN", only when in a series), title, plain summary, date, board, tags, and the key result at 104px. Then a 700px reading column at 18/31. Over 1100px, a contents list sits on the left, built from the `h2`s, and may be sticky. The usual sections are The problem, The constraints, The architecture, The decisions, The build, The results, The lessons, but the template must not require them.

## Content fields the design needs

The specification's schema covers most of this. Make sure these exist:

- **article**: `title`, `slug`, `publishedAt`, `tags[]`, `hardware[]`, `summary` (required, one plain sentence), `keyResult { value, unit?, caption }` (required), `body`, `downloads[] { file, label, kind }`, `series?`, `partNumber?`, `video?`
- **series**: `title`, `slug`, `description`, `status` (ongoing or complete), `plannedParts` (total), optional titles for unpublished parts
- **hardware**: `name`, `slug`, `description`, `drawing` (choice of the files in `art/`, or an uploaded SVG)
- **tag**: `name`, `slug`, `description?`
- **siteSettings**: `announcement?`, social links, contact email

If an article lists several boards, show the first one's drawing and name them all. If a board has no drawing, leave the drawing column empty; do not use a generic icon.

## Artwork

Inline the SVGs, because an `<img>` cannot read the CSS variables. Render each board once per page as a `<symbol>` and reuse it with `<use>`. The hero drawing is about 110 KB before compression; keep it in the static HTML and mark decorative instances `aria-hidden="true"`. In the log, wrap drawings in `.log-art`, which strengthens the lines at small size. The board drawings are simplified illustrations, not exact layouts.

To draw another board in the same style: isometric (30 degrees), 1.3px outline, 1px parts, faces from `--art-top`, `--art-left` and `--art-right`, with `--art-accent` only on the main chip.

## Share image

1200 by 630, generated per article at build time from title, key result and first board. See `screens/share-image.jpg`. Pages without a key result show the title alone.

## Layout

Content width 1184px inside a 1280px container with 48px side padding, 20px on phones. Breakpoints are 1100px (contents list hides) and 860px (one column). `ogango.css` uses container queries on `.ol-page`; keep them or convert to media queries at the same widths. Nothing scrolls sideways at 360px except code, wide diagrams and filter rows. Self-host the three font families as Latin subset woff2.

## Sample content to replace

Nothing below is real. Do not ship it.

- Every article, date and file in the log, including "3.2×", which is the specification's own example figure. Zeros such as "00 ms" stand for numbers Obed has yet to measure.
- Everything in [square brackets]: video title, parts 3 and 4, Obed's story, email address, article sections, photo captions
- The portrait and bench photo spaces
- GitHub, YouTube and LinkedIn links, which point at each site's front page

The hero, statement and "Named after home" copy comes from Obed's own Ogango Labs document and can ship as written. The other interface copy is new and his to approve.

## Done when

- Each page matches its screenshot at 1440 and 390, in both themes
- The site works with zero, one and many articles, and with an article that has no series, video or downloads
- There is no flash of the wrong theme on load
- Keyboard focus is visible everywhere, including on Canopy
- Lighthouse accessibility scores 100 on home and article
