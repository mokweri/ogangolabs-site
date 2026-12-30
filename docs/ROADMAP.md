# Ogango Labs website roadmap

Prepared 24 December 2026. This covers Phase 1 (Launch) of the specification in detail, and Phases 2 and 3 in outline. There are no dates: each milestone ends when its check passes.

## Where things stand

Updated 30 December 2026. **The site is live at [ogangolabs.com](https://ogangolabs.com) and open to search engines**, with seven articles in the DeepTile series. Milestones 0 to 4 are built, and what is left is listed here.

**Before sharing the site widely**

1. [x] Connect the Buttondown newsletter. A test sign-up went through on 30 December 2026. Emails about new articles are written by hand for now: sending them from the RSS feed needs the Basic plan, about $9 a month.
2. [x] Settle [Decision 2](#decisions-needed): Obed's Netlify account is not on credit-based pricing, so credits are not a concern for now.
3. [x] Make a first backup of the articles, 30 December 2026. Repeat after each new article, following [SANITY.md](SANITY.md).

**Soon after**

4. [ ] Write the About story and add a contact email under Site settings.
5. [ ] Write and publish one article in the Studio without help, following [WRITING.md](WRITING.md).
6. [x] Add the site to Google Search Console.
7. [ ] Publish the first video, or soften the lines on About that promise videos. No article has one yet.

**Can wait**

8. [ ] Plausible, for visitor numbers. About $9 a month.
9. [ ] Draft previews with click-to-edit.

## Sources, in order of authority

1. Visual questions: [DESIGN.md](../ogango-labs-design-handoff/DESIGN.md), with `reference/` for sizes and `screens/` for the target look.
2. What to build: the [website specification](https://claude.ai/artifact/QQvmRaZseWguq8XH5LzU9b).
3. Logo use: the [brand kit README](../ogango-labs-brand-kit/README.md).

The specification still lists older colours, older typefaces and an open palette question. The design handoff settles all three: light by default with a dark option, Montserrat and Geist, Canopy `#0E3A2E`.

## Decisions needed

| #   | Question                                                                                                                                              | Recommendation                                                                                                                                     | Needed by   |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| 1   | How does a published change reach the live site?                                                                                                      | Static site, rebuilt when an article is published. See below.                                                                                      | Milestone 2 |
| 2   | Pay for hosting at launch?                                                                                                                            | Start free and watch usage. Upgrade before sharing an article widely.                                                                              | Milestone 7 |
| 3   | How is a series article titled in lists? The design shows "TileCNN, part 2: a tiling strategy" in lists, but "A tiling strategy" on the article page. | Store the short title. Build the list title from series, part number and title, and keep the capital letter: "TileCNN, part 2: A tiling strategy". | Milestone 2 |
| 4   | Articles per page? The sample shows 5 of 6.                                                                                                           | 10                                                                                                                                                 | Milestone 4 |

Obed agreed to the recommendations for 1 and 3 on 27 December 2026.

On 30 December 2026 Obed confirmed that the Netlify account is not on credit-based pricing. The credit figures under Decision 1 do not apply to it.

### Decision 1: publishing and Netlify's credits

The specification asks for a static site, a free host, and changes that are live immediately. Those three conflict:

- A static site must rebuild after each change, so a change appears after the build, not at once.
- Netlify's free plan gives 300 credits a month. Each production deploy costs 15, so 20 deploys would use them all.
- Traffic uses the same credits: 20 per GB, plus 2 per 10,000 requests.
- When credits run out, Netlify takes the site offline until the next billing cycle.

**Recommended:** stay static. Trigger a rebuild only for changes readers can see, make small corrections in batches, and check work on deploy previews, which cost no credits.

**Alternative:** render pages on request and cache them, clearing the cache when Sanity publishes. Changes appear almost at once and use no deploy credits. The cost is more moving parts, and pages missing from the cache depend on Sanity being up.

## Issues found in the handoff

| Issue                                                                                                                                                                          | Plan                                                                      |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| In the light theme, the focus outline (`#A84300`) on Canopy has 2.08:1 contrast. That is below the 3:1 minimum and fails the handoff's own "focus is visible on Canopy" check. | Use `--on-field-link` (5.19:1) for focus on Canopy fields.                |
| Click-to-edit preview in Sanity needs server rendering. The public site is static.                                                                                             | Add separate server-rendered preview routes. Public pages stay static.    |
| Share images cannot read CSS variables, and the board drawings depend on them.                                                                                                 | Replace the variables with the Canopy colours at build time.              |
| The specification reserves Resources and IP-core content types; DESIGN.md does not mention them.                                                                               | Define both schemas now and keep them hidden in the Studio.               |
| `ogango.css` is scoped to `.ol-page`, and the reference pages set the theme there. The site sets it on `<html>`.                                                               | Works as written. Set `data-theme` on `<html>` only, never on `.ol-page`. |

## Stack

One repository and one package: Astro with the Sanity Studio embedded at `/studio`.

| Part               | Choice                                                                                                                            |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Runtime            | Node 24. The Studio's code-block plugin needs 24.11 or later.                                                                     |
| Site               | Astro 7, TypeScript 6 (Astro's checker does not accept 7 yet). `@astrojs/netlify` is added in Milestone 6 for the preview routes. |
| Content            | Sanity 7 with `@sanity/astro`, `astro-portabletext`, `@sanity/code-input`                                                         |
| Code blocks        | Shiki, with a theme built from the design tokens                                                                                  |
| Share images       | Satori and resvg, at build time                                                                                                   |
| Search and filters | Plain browser script over the article list. No search service.                                                                    |
| Tests              | Playwright for screenshots and behaviour, axe for accessibility                                                                   |

React is installed because the Studio needs it. Public pages must not load it.

## Folder structure

```text
ogangolabs-site/
├── docs/                      Roadmap and later project notes
├── ogango-labs-brand-kit/     Source material, not deployed
├── ogango-labs-design-handoff/  Source material, not deployed
├── public/                    Favicon and app icons, served unchanged
├── sanity/
│   ├── schemas/
│   │   ├── documents/         article, series, tag, hardware, siteSettings
│   │   ├── objects/           keyResult, download, figure, video, chart, table
│   │   └── reserved/          resource, ipCore (hidden until Phase 3)
│   └── structure/             Studio sidebar and preview setup
├── src/
│   ├── assets/
│   │   ├── art/               Hero, contour field, five boards (inlined)
│   │   ├── brand/             Logo for the header, footer and share images
│   │   └── fonts/             Self-hosted woff2 files
│   ├── components/
│   │   ├── art/               BoardArt
│   │   ├── layout/            SiteHeader, SiteFooter, CanopyBand, PageHeader
│   │   ├── home/              Hero, LatestArticle
│   │   ├── log/               LogRow, KeyResult, FilterChips, BrowsePage, SeriesStatus
│   │   ├── article/           ArticleHeader, ArticleBody, Contents, SeriesNav, Downloads
│   │   └── portable-text/     CodeBlock, Photo, Diagram, VideoEmbed, ResultChart, SpecTable
│   ├── layouts/               Base page and Canopy-header page
│   ├── lib/                   Dates, titles, filter logic, share images
│   │   └── sanity/            Client, queries, types
│   ├── pages/                 One file per route, plus RSS and 404
│   ├── scripts/               Browser code: theme, menu, filters, copy button
│   └── styles/                ogango.css (tokens and layout), fonts
└── tests/                     Screenshot, behaviour and accessibility tests
```

The root also holds the configuration files. No settings need to be kept in a private file so far.

## Phase 1: Launch

### Milestone 0: Foundations

- [x] Install Node 24 and start the Git repository.
- [x] Set up Astro, TypeScript, formatting and the test runner.
- [x] Make the first commit, then connect GitHub and Netlify.
- Setup steps and upkeep are written down in [SETUP.md](SETUP.md).
- **Check:** an empty page builds locally and on a Netlify deploy preview.

### Milestone 1: Design base

- [x] Tokens, self-hosted fonts, base layout, header with phone menu, footer, 404.
- [x] Theme button and the script that prevents a flash of the wrong theme.
- [x] Inline artwork, with each board defined once per page and reused.
- **Check:** 404 matches its screenshot, and the shared header and footer match at 1440 and 390 in both themes. The menu works by keyboard. Focus is visible on Canopy.

### Milestone 2: Content model

- [x] Sanity project, schemas, validation (summary and key result required) and Studio at `/studio`.
- [x] Typed queries. Sample content in a separate `development` dataset, so it cannot reach production.
- [ ] Obed writes and publishes an article in the Studio, following [WRITING.md](WRITING.md). The first seven were prepared outside the Studio and imported.
- **Check:** a complete article can be written in the Studio without touching code, and an incomplete one cannot be published.

### Milestone 3: Article page

The core of the site, so it comes before the lists.

- [x] Canopy header, contents list, all body blocks, downloads, series links, subscribe prompt.
- The comments section is added in Milestone 6, together with Giscus.
- The site is wider than the handoff, at Obed's request: content up to 1560px instead of 1184px, and article text up to 1340px instead of 700px, beside a narrow contents list. Pictures, diagrams and videos stop at 1000px.
- Spacing is tighter than the handoff, at Obed's request on 27 December 2026: text is 17px with 1.5 line spacing instead of 18px with 1.7.
- **Check:** matches the light and dark screenshots. Also works with no series, no video, no downloads and unusual section names.

### Milestone 4: Lists and browsing

- [x] LogRow, articles page with search, both filters, page links and URL state.
- [x] Tag, hardware and series pages.
- Tighter than the handoff, like the article page. Filters are ordered by number of articles.
- **Check:** filter counts, clearing, empty results and shared URLs are covered by tests. The article list is still readable with JavaScript off.

### Milestone 5: Home, About, Subscribe

- [x] Hero in both states, statement, five latest articles, optional announcement strip.
- [x] About and the Buttondown form, including error and success states.
- [x] Obed adds the portrait under Site settings in the live Studio.
- [x] Obed adds the Buttondown username there.
- [ ] Obed adds the story and contact email there.
- About differs from the handoff, at Obed's request on 30 December 2026: an upright portrait with the introduction beside it, and the promises across the full width. A short paragraph on the PhD and the lab shows until the story is written.
- The hero's fade differs from the handoff: one eased curve through sage green, slightly tilted, with fine grain. The original showed a vertical edge on wide screens. See `src/lib/fade.ts`.
- After a reader presses Subscribe, Buttondown sends them on to `/check-your-inbox`, and to `/subscribed` once they confirm. Both addresses are set in Buttondown, not here. Its documentation asks for a normal form, because it may need to show a check against robots.
- **Check:** home works with zero, one and many articles. A test address reaches Buttondown.

### Milestone 6: Services and sharing

- [x] RSS, sitemap, page metadata, share images. Their addresses follow the main domain set in Netlify.
- [x] Giscus with matching light and dark themes, built from `ogango.css`.
- [ ] Plausible.
- [x] Publish trigger from Sanity. The steps are in [SANITY.md](SANITY.md#automatic-updates).
- [ ] Draft preview routes with click-to-edit.
- **Check:** publishing in the Studio updates the site, drafts never appear publicly, and a shared link shows the right image.

### Milestone 7: Launch

- [x] Connect ogangolabs.com.
- [x] Replace all sample content. The samples exist only in the `development` dataset.
- [x] Remove the `noindex` tag, which hid the site from search engines until launch.
- [x] Publish the first articles: the DeepTile series, 30 December 2026.
- [x] Lighthouse on home and article, 30 December 2026: accessibility, best practices and SEO 100 on both, performance 95 and 98.
- [x] No sideways scroll at 360px on any of the 17 public pages.
- [ ] Go through the rest of the "Done when" list in DESIGN.md: every page against its screenshot in both themes, allowing for the changes Obed asked for.
- **Check:** the site is live with the first real article published.

Milestones 3, 4 and 5 depend on 1 and 2.

## What only Obed can still provide

- A Plausible account, if wanted
- A contact email
- The About story and bench photographs
- Approval of the new interface copy

## Monthly cost at launch

| Service    | Expected | Note                                                                  |
| ---------- | -------- | --------------------------------------------------------------------- |
| Sanity     | $0       | The free plan allows public datasets only                             |
| Netlify    | $0       | See Decision 1                                                        |
| Giscus     | $0       |                                                                       |
| Buttondown | $0       | First 100 subscribers. Emailing from RSS needs Basic, about $9        |
| Plausible  | About $9 | Up to 10,000 page views, from third-party sources. Confirm at sign-up |

## Later phases

**Phase 2, Grow** (once publishing is regular): turn on newsletter sends, refine search using what readers look for, review analytics.

**Phase 3, Expand** (if Obed pursues IP-core distribution): show the reserved Resources and IP-core types, and add a Results page that collects key results across builds.
