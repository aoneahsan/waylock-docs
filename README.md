# Waylock guides

This repository holds the public Waylock guides for `https://waylock-docs.aoneahsan.com/`. It uses Docusaurus 3, TypeScript and Yarn. The pages describe the Android app, which anyone can download from the [Waylock website](https://waylock.aoneahsan.com/download). It is not on Google Play yet.

## Local checks

```bash
corepack enable
yarn install --immutable
yarn typecheck
yarn lint
yarn build
yarn serve
```

The build produces `build/` with prerendered pages, `sitemap.xml`, `feed.xml`, `llms.txt`, and `CNAME`. The build check verifies required routes and their canonical URLs. Unknown paths must return 404.

## Languages

The guides can be read in ten languages: `en`, `zh-Hans`, `hi`, `es`, `ar`, `fr`, `pt-BR`, `ru`, `ja` and `ur`. `src/i18n/locales.ts` holds them, and its `PUBLISHED` list names the ones readers see. English has no prefix; every other language lives at `/<language>/`.

### Translator's sheet

One language is these files, copied from the English ones and then written over:

| Write | From | What it holds |
| --- | --- | --- |
| `i18n/<language>/words/*.json` (10 files) | `i18n/en/words/` | Pages, header, footer, search, notices, titles and descriptions |
| `i18n/<language>/docusaurus-plugin-content-docs/current/**/*.md` (37 files) | the same path in `docs/` | The guides. Leave out `PACKAGES.md`, `features/` and `search-consoles/` |

What stays exactly as it is:

- Keys on the left of a JSON line, and anything in braces: `{page}`, `{count}`. They may move within the sentence.
- Code, in blocks and in `backticks`, and everything inside a link's round brackets.
- Front matter names, and the values of `id`, `slug` and `sidebar_position`. Translate `title`, `description` and `sidebar_label`.
- The number and order of headings, lists and table cells.

Two things to add:

- Each heading below the title ends with its English address, so shared links keep working: `## Trouver un arrêt {/* #find-a-stop */}`. The check names the address each heading needs.
- A key ending in `.plurals` takes every form your language has, split by `|`, in the order zero, one, two, few, many, other. Arabic writes six, Russian four, Japanese one.

Check one language at any time. It lists each line left to fix, with its file:

```bash
yarn words fr
```

Leave `page-dates.json` alone; a command writes it.

### Publishing a language

1. `yarn words fr` reports nothing to fix.
2. Add it to `PUBLISHED` in `src/i18n/locales.ts` and to `locales` in `seo/project.seo.json`, in the same order.
3. Run `yarn ledger fr <YYYY-MM-DD>`, then `yarn build`, which stops on the new pages; run the same `yarn ledger` command again to record them, then `yarn build`.
4. Once the words are approved, copy the fingerprints of `/sitemap/`, `/feed/`, `/guide/route-controls/` and `/guide/account-and-data/` from that language's `page-dates.json` into `translationApprovedWords` in `src/content/publication.json`, then run `yarn publish:check`.

When an English page changes, the build stops on each published translation of it until that translation is checked and its date recorded again.

## Content and release

- Start page: `src/pages/index.tsx`; approved visual reference: the separate Waylock click dummy's `docs-home.html`.
- Task guides: `docs/` and `sidebars.ts`. Keep claims tied to observed app behaviour and the release-status page.
- Site config, SEO and host: `docusaurus.config.ts`, `src/build/` (a local plugin: page-ledger checks, `sitemap.xml`, `feed.xml`, 404, the Content-Security-Policy tag and the `waylock:*` commands), `static/robots.txt`, and `static/CNAME`.
- Public links to Waylock's Privacy Policy, Terms and deletion page point to the marketing host. Verify those pages are live before publishing this site.
- Story Gate 4 covers every page here. `yarn publish:check` requires the approved release facts and live website links. Device and deletion proof later determine when cautious wording can change. The guides link to the website's download page, never to a file.
- After a words change, `yarn build` names the page that moved; `yarn ledger` prints the fingerprints for `src/content/page-dates.json`.

The project owner controls Play submission and DNS. Account deletion will use signed-in self-service on the website and fresh Google confirmation in-app; both require live proof before publication.
