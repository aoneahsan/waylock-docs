# Search console fix log: waylock-docs.aoneahsan.com

Newest entry first. This repo has GitHub Issues off; its boxes live on waylock-website#1 (the comment with the
waylock-docs URL list). Excluded from the docs build and the content lint.

## Lighter first load · 2026-12-23

Status: live, gh-pages d17e7233 (main 6320ab9); 15 files on the live site equal the build.

SEO-33 and SEO-34 on the home page: Google's script, live for the first time since 20 December, held a slowed phone for about half a second as the page opened. Views are now queued from the first moment and the script comes at the first touch, or 8 seconds after the page has loaded. Only the path is sent. The publish check looks for the id where it now lives, and still refuses a build without it.

## Lighter first load · 2026-12-23

Status: live, gh-pages ed10efd9 (main d60dd97); 15 files on the live site equal the build.

SEO-34, blocking time on the home page. Most of the first layout went on waiting for the font of each text size on a very long page. The lower blocks now wait: they are laid out in turns, in idle moments after the page has loaded, and a press on a section link lays out the rest first, so it lands on its heading. Built with the three analytics IDs from the vault, which the live guides had lacked since 20 December. The owner approved the changed words on /sitemap/, /feed/, route controls, and account and data on 23 December (publication.json); the publish check passes

## Lighter first load · 2026-12-23

Status: superseded; it went live with the entry above (gh-pages `ed10efd9`).

SEO-34, the blocking time. Code samples stay as served while a page starts; their buttons come alive one by one after the first touch, key or wheel turn, or after 8 seconds, and at once under the mouse (`src/theme/CodeBlock/`). Pushed, not published: the words on `/sitemap/` wait for the owner's approval.

## 2026-12-23 — page speed: a lighter start

Status: live since 2026-12-23 (gh-pages `ed10efd9`), after the owner approved the changed words that day. Until then: pushed, not deployed. `yarn publish:check` holds it for two reasons, both older than this change:

- The words on `/sitemap/` changed on 21 and 22 December (the new home page, "About the developer") and differ from the
  Story Gate 4 approval in `src/content/publication.json`. The owner has to approve them.
- The live guides have carried no analytics since the deploy of 20 December, 14:15 (gh-pages `7e1a72b`): it and the later
  ones were built without the IDs. The next deploy must be built with them.

React has a file of its own, the code highlighter loads only on a page with code, links on screen are fetched one at a
time, the typefaces are declared and preloaded in the head, and a long page's lower blocks are laid out as they come near.
Start-up script: 553,351 to 442,904 bytes (174 to 141 KB compressed). A followed section link lays the whole page out
first, so it lands on its heading: 20 links on the longest guides checked at 390 px, none off. No guide's words changed.
Clarity waits for the reader's first touch.

## 2026-12-20 — compare pages checked again, prices added to each

Status: live since 2026-12-20, commit `1e3056e`, gh-pages `7e1a72be`. Rendered at 1440 and 390; live pages match the build; IndexNow 200.

**Why.** The twenty rival pages still said "Checked on 7 November 2026", past the 30-day limit, and none of them showed a price: a reader had to leave for the website to see one.

**Fix.** Every rival's own pages were opened again on 20 December 2026 and the website's competitor data was updated first; these pages follow it. All 21 files in `docs/compare/` carry the new date. Each rival page has a new "What does each cost?" section with that rival's prices as its own pages show them and Waylock's Free, Pro and Family prices from the Plans catalogue. Bullets changed where the point changed: `route4me.md` (its three business plans are now quote only), `roadwarrior.md` (Teams from $49 a month), `sygic.md` (free with no time limit; Premium+ 15.99 € a year). No rival has closed.

**Check.** `yarn typecheck` passes. Every page's words changed, so the 21 `/guide/compare/` rows in `src/content/page-dates.json` need new fingerprints from `yarn ledger` and the date 2026-12-20 before the build passes.

**Live proof.** See the status line.

## 2026-12-19 — "More from Zaions" in the owner's order

The vendored roster follows the owner's order of 2026-12-19 (`projects-finalization-record` commit `18807c9`). The band before the footer shows every product with a `mainOrder`, lowest number first, without this host's own product. `/ecosystem` shows every product, main ones first, then the rest by id. aoneahsan.com (button "Visit aoneahsan.com") and SlackVault joined the list, each with a line written for this site.

The build's contract counts the band's followed product links, so a short or missing band stops the build. Retest: open the home page without scripts and compare the band with the roster's `mainOrder`.

## 2026-12-19 — aoneahsan/waylock-website#1, docs list (raise indexing odds, part 3): link to the aoneahsan.com project page

**Why.** The search audit's "raise indexing odds" box asks that product, docs and the aoneahsan.com project page link each other both ways with descriptive anchors. The website already links `https://aoneahsan.com/projects/com.aoneahsan.waylock` (200); the guides did not. Issues are off on this repo, so the list lives on waylock-website#1.

**Fix.** Footer column "Waylock": "The Waylock project page" (`docusaurus.config.ts:140`, the website's own wording, `ecosystem.projectPage`), so every page carries it, do-follow. Footer words are outside the page-dates fingerprints: no page-dates.json row changed, and `src/content/publication.json` is untouched.

**Contract.** `src/build/seo-contract.mts:169-170` adds the project page to the links every page's footer must carry; the link-law check (`:98`) fails it if it is ever nofollow/ugc/sponsored. Replacing it in `build/index.html` fails ("/: the footer does not link https://aoneahsan.com/projects/com.aoneahsan.waylock", exit 1); restored, "SEO contract passed: 42 indexable pages, sitemap equal to canonicals."

**Live proof.** live 2026-12-20 (gh-pages).

## More from Zaions: lines from this site's own angle · 2026-12-18

Status: live-verified 2026-12-18 (commit `d3f188d`, gh-pages `5b8aae4`). Owner approved Story Gate 4 for the changed words in session (recorded in `src/content/publication.json`); `yarn publish:check` passes (it now reads `feed/index.html` under trailingSlash). `/`, `/ecosystem/`, `/sitemap/`, `/guide/route-controls/` and `sitemap.xml` byte-identical to `build/`; rendered live at 1440 and 390, no errors; IndexNow 200 (42 URLs).

Status: live-verified 2026-12-18 (committed, publish held).

| Box | What was wrong (evidence) | Root fix | Check | Live proof |
|---|---|---|---|---|
| projects-finalization-record#2 (B), ecosystem law: each host describes each product from its own angle | A cross-host audit of the "More from Zaions" lines (11 hosts, 263 lines) found 171 near-paraphrase pairs: five marketing sites summarised the same roster facts in nearly the same words | `src/content/ecosystem.ts`: four lines (Capacitor Auth Manager, Empora, Video Controls Plus, CallVault) rewritten around what each product's guides cover. Not published: the site waits for Story Gate 4 | every line compared with every other host's line for the same product (sequence ratio under 0.7, different first four words); 0 pairs left across the 11 hosts | live page matches the build; IndexNow sent |

Owner wording behind it: *"instead of repeating one same text … we write it from scratch in a different angle"* (rules-detail/ecosystem-showcase.md).

## waylock-website#1 (docs list) + projects-finalization-record#2 (A, B) · 2026-12-18 · commit `4385042` · not published

Status: live since 2026-12-23 (gh-pages `ed10efd9`), after the owner approved the words that day. Until then: committed and pushed 2026-12-18; **publish held** at Story Gate 4. `yarn publish:check` refuses the build because the words of `/sitemap/`, `/guide/route-controls/` and `/guide/account-and-data/` changed and the owner has not approved them yet (`src/content/publication.json` still holds the approved words). Typecheck, lint, build, the SEO contract (42 pages) and the bundle local-path gate pass. Nothing below is live.

| Box | SA | What was wrong (evidence) | Root fix (file:line) | Contract test | Live proof |
|---|---|---|---|---|---|
| Two URL forms per page | SA-P26/P27 | live `/guide/route-controls` and `/guide/route-controls/` both 200, the slashed one a noindex hop | `trailingSlash: true` `docusaurus.config.ts:31`; `listRoutes()` `src/build/site-output.ts:26` slashed; slash hops removed | "flat .html page", canonical = `host + route` | awaiting Story Gate 4, then publish |
| No JSON-LD | SA-P30 | none in the build | Person, Zaions, WebSite, SoftwareApplication with offers `src/data/structured-data.ts`, headTag `docusaurus.config.ts:162` | Person/Zaions/SoftwareApplication/WebSite checks on every page | awaiting Story Gate 4, then publish |
| 7+ tag pages thin | SA-P32 | nine tag pages built | tags retired: front matter removed from 24 guides, `docs/tags.yml` `{}` + `onInlineTags: 'throw'` (`:61`), theme overrides deleted, redirects `src/build/seo-removed-paths.json` via `:77` | "a removed URL has no redirect", "a tag page is built again" | awaiting Story Gate 4, then publish |
| Docs home: intro 150-250, Start here 3-5, Popular guides 8-12, FAQ 4-6 + FAQPage, last updated, 500+ words | SA-P32 | 354 visible main words, none of the blocks | `src/pages/index.tsx:18,87,91,100`, words `src/content/home.ts` (intro 197 words, main 968) | `checkHome()` in `src/build/seo-contract.mts` | awaiting Story Gate 4, then publish |
| Ecosystem block + footer links to product home, /plans, download, /ecosystem/ | ecosystem standard | none | `src/theme/Footer/index.tsx`, `src/components/EcosystemBand.tsx`, `src/pages/ecosystem.tsx`, footer `docusaurus.config.ts:135` | band hosts 8+, footer link checks | awaiting Story Gate 4, then publish |
| robots.txt names AI crawlers; llms.txt slash form | SA-P05 | generic robots; slashless llms links | `static/robots.txt`, `static/llms.txt` | both checked | awaiting Story Gate 4, then publish |
| Third-party link followed | link law | Standard Webhooks link without nofollow | `docs/developers/webhooks.md` | "third-party link without nofollow" | awaiting Story Gate 4, then publish |

Overruled by owner law (2026-11-27): "noindex,follow the tag pages / white-label pages" → tag pages retired with
redirects; white-label pages kept indexable (shingle overlap with sister sites 10% or less).

Contract: `yarn build` = `docusaurus build && yarn seo:contract` (`node src/build/seo-contract.mts`), not a postBuild
hook. Fail-before: 130 failures on the pre-change build. Planted defects (noindex on a guide, the FAQ wrapped in
`<div hidden>`, a sitemap URL dropped, a removed redirect deleted) each fail it. Pass-after: "42 indexable pages,
sitemap equal to canonicals."

### Pending

| Box | Why not done | Who | Next action |
|---|---|---|---|
| Story Gate 4 for changed words | `/sitemap/`, `/guide/route-controls/`, `/guide/account-and-data/` lost their tag chips or topic cards, so `yarn publish:check` refuses until approved; agents never approve words | owner | approve, then record the new fingerprints in `src/content/publication.json` |
| Deploy + live proof + IndexNow | main session owns deploys | main session | build, push `build/` to `gh-pages` (fetch `o gh-pages` first), retest below |
| 19 compare pages | prices last checked 2026-11-07 | comparison-hub refresh agent | re-source and date |
| Click-dummy D-108 review | drawn, not yet approved | owner | review `waylock-click-dummy/docs-home.html` |

### Retest

```
curl -sI https://waylock-docs.aoneahsan.com/guide/route-controls | head -3   # expect 301 to the slashed URL
curl -s https://waylock-docs.aoneahsan.com/guide/route-controls/ | grep -o 'rel=canonical href=[^ >]*'
curl -s https://waylock-docs.aoneahsan.com/guide/tags/routes/ | grep -o 'url=[^"]*'
curl -s https://waylock-docs.aoneahsan.com/ | grep -c 'ld+json'
curl -s https://waylock-docs.aoneahsan.com/sitemap.xml | grep -c '<loc>'   # expect 42
```

### 2026-12-21 · seo-submit · docs

- IndexNow: 42 addresses, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-21 · seo-submit · docs

- IndexNow: 43 addresses, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-23 · seo-submit · docs

- IndexNow: 43 new or changed addresses in groups of 100, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-24 · seo-submit · docs

- IndexNow: nothing new or changed since the last submission
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-24 · seo-submit · docs

- IndexNow: nothing new or changed since the last submission
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-26 · seo-submit · docs

- IndexNow: 392 new or changed addresses in groups of 100, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-26 · seo-submit · docs

- IndexNow: failed: fetch failed
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-26 · guides published (gh-pages f888296)

- The developer guide was 456 to 563 px wide on a 390 px phone in every language, and the Russian "About the developer" page 458 px. Both fit now; 430 page views at 390 and 129 at 320 found none too wide.
- Two empty table corners in the developer guide have names, in ten languages.
- Live gates after the publish, with Lighthouse: SEO 0 open, AEO 0 open.

### 2026-12-26 · seo-submit · docs

- IndexNow: 10 new or changed addresses in groups of 100, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-27 · seo-submit · docs

- IndexNow: failed: fetch failed
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2026-12-27 · seo-submit · docs

- IndexNow: 460 new or changed addresses in groups of 100, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2027-01-01 · seo-submit · docs

- IndexNow: 220 new or changed addresses in groups of 100, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)

### 2027-01-01 · seo-submit · docs

- IndexNow: 260 new or changed addresses in groups of 100, 200
- Google sitemap: sc-domain:aoneahsan.com, 204
- Bing API: not sent, no key (IndexNow covers Bing)
- Yandex API: not sent, no token (IndexNow covers Yandex)
