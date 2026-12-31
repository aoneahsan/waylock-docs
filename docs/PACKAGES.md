# Packages — waylock-docs

**Last Updated:** 2027-01-01 (Strata Storage 5 and TypeScript 7.1). Kept out of the published guide by the docs plugin's `exclude`.
**Manifest unit:** one, the repository root `package.json`. **Package manager:** Yarn 4.19.0. Only `yarn.lock` may exist.
**Node:** 26.13.1 LTS (`.nvmrc`, `engines.node >=26.13.1`, since 2026-11-16); `.yarnrc.yml` keeps `npmMinimalAgeGate: 0`.

| Package | Version | Purpose |
|---|---|---|
| `@docusaurus/core`, `faster`, `preset-classic`, `theme-classic`, `theme-common` | 3.10.2 | The site, its theme and the faster bundler |
| `@docusaurus/plugin-client-redirects` | 3.10.2 | Sends `/docs/developers`, the address the Waylock API names, to `/guide/developers` |
| `@easyops-cn/docusaurus-search-local` | 0.55.3 | Search with no outside service |
| `@mdx-js/react`, `clsx`, `prism-react-renderer` | 3.1.1 / ^2.1.1 / ^2.4.1 | Docusaurus peers |
| `react`, `react-dom` | ^19.3.1 | Rendering |
| `strata-storage` | ^5.0.1 | Remembers the legal notice was shown; the only code that touches web storage |
| dev `@docusaurus/module-type-aliases`, `plugin-content-docs`, `types` | 3.10.2 | Types |
| dev `typescript`, `@types/node`, `@types/react` | ~7.1.2 / ^26.6.12 / ^19.3.4 | `yarn typecheck` |

Yarn 4.19.0: `yarn install`, `yarn install --immutable`, `yarn typecheck` and `yarn build` passed; the build verified 50 routes, sitemap.xml, feed.xml and CNAME. Yarn still reports YN0086 for transitive Docusaurus/Algolia peers.

2026-12-25 (later the same day): build-tool advisories. `yarn up -R` refreshed every flagged package inside its range, and three `resolutions` lift what Docusaurus 3.10.2 (the latest release) still pins low: `tinypool` 2.2, `websocket-driver` 0.8 and `serialize-javascript` 7.1. Both critical advisories are gone; the full ten-language build, typecheck, lint, publish check and link sweep pass with them. Still reported, all in build tools and none in the published pages: `css-what`, `domutils`, `parse5` and `whatwg-encoding` (through `cheerio` 1.0.0-rc.12, which Docusaurus pins exactly) and `uuid` 8 (through the development server's `sockjs`). **Recheck:** at the next Docusaurus release; remove each resolution once Docusaurus asks for that version itself.

2026-12-25: `npx -y npm-check-updates -u` and `yarn install`. [Strata Storage 5](https://github.com/aoneahsan/strata-storage/blob/main/CHANGELOG.md) throws `StorageReadError` when a browser refuses a read, where version 4 answered as if the key were empty; every read here already sits inside a `catch`, so no code changed. `yarn typecheck`, `yarn lint` and `yarn build` passed (43 pages, SEO contract).

2026-12-02: `npx -y npm-check-updates -u` and `yarn install` moved the three outdated direct packages. [Strata Storage 4](https://github.com/aoneahsan/strata-storage/blob/main/CHANGELOG.md) changes its native Capacitor target but leaves this site's web `defineStorage` calls unchanged; the existing `keyPrefix: false` preserves the physical appearance keys read before paint. TypeScript `~7.0.2` remains supported here because the docs build has no `typescript-eslint` or Capacitor CLI. `yarn typecheck`, `yarn lint`, `yarn publish:check` and `yarn build` passed; the build verified 50 routes, sitemap.xml, feed.xml and CNAME. `yarn install --immutable` exits 0 with existing transitive Docusaurus/Algolia peer notices; the root project's Strata and React peers are satisfied or intentionally optional. Controlled browser and live checks are owned by the release pass.

2026-11-16: Node 26.13.1 pin added and `npmMinimalAgeGate: 0` set; `ncu -u` found every package at latest stable. `yarn typecheck`, `yarn lint` and `yarn build` green on Node 26.13.1.

## 2027-01-01: every package at its latest

- **`package.json`:** 1 updated; no majors.
- Node 26.15.1; indirect packages refreshed inside their ranges.
- This section replaces older notes below that say otherwise.
