import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {themes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import noGlobalHighlighter from './src/build/no-global-highlighter';
import reactApart from './src/build/react-apart';
import waylockBuildPlugin from './src/build/plugin';
import localPaths from './src/build/local-paths';
import wordsPlugin from './src/build/words-plugin';
import {buildingLocale, readWords} from './src/i18n/files';
import {DEFAULT_LOCALE, LOCALES, PUBLISHED, localeBase, websiteHref} from './src/i18n/locales';
import {OTHER_PLATFORMS} from './src/data/platforms';
import {SITE_NAME, publisherGraph} from './src/data/structured-data';
import {AUTHOR, KEYWORDS} from './src/build/site-identity';
import removedPaths from './src/build/seo-removed-paths.json';

const siteUrl = 'https://waylock-docs.aoneahsan.com';
const siteDir = fileURLToPath(new URL('.', import.meta.url));
// Docusaurus loads this file once for each language it builds.
const locale = buildingLocale();
const language = LOCALES[locale];
const base = localeBase(locale);
const words = readWords(siteDir, locale, 'site');
/** The picture a shared link shows, for the language being built (`locale`). */
const previewImage = `${siteUrl}/img/waylock-guides-og${locale === DEFAULT_LOCALE ? '' : `-${locale}`}.png`;
/** A header or footer link to one of our own sites: followed, and that site may see where its reader came from. */
const ownSite = (label: string, href: string) => ({label, href: websiteHref(href, locale), rel: 'noopener'});
// Analytics ids come from the deploy shell (FilesHub Waylock vault); this repo is public, so none is committed.
// `yarn publish:check` refuses a deploy whose built pages lack any of the three.
const analytics = {
  gaId: process.env.GA_MEASUREMENT_ID ?? '',
  clarityId: process.env.CLARITY_PROJECT_ID ?? '',
  amplitudeKey: process.env.AMPLITUDE_API_KEY ?? '',
};

// The one Appearance control, in the header at every width; src/client/appearance.ts opens the panel.
const icon = (name: string) => readFileSync(new URL(`./src/icons/${name}.svg`, import.meta.url), 'utf8').trim()
  .replace('<svg ', `<svg class="theme-icon-${name}" aria-hidden="true" `);
const themeButton = `<button type="button" class="waylock-theme-button" data-action="theme" aria-label="${words['nav.appearance']}" aria-expanded="false">${icon('moon')}${icon('sun')}</button>`;

/**
 * The two typefaces, declared in the head and not in custom.css: the bundler gives a stylesheet's font a second address,
 * so a preloaded file would be fetched twice and the page laid out again when the late copy arrived.
 */
const FACES = [
  {family: 'Bricolage', file: 'bricolage-grotesque-latin-wght-normal', weight: '200 800'},
  {family: 'DMSans', file: 'dm-sans-latin-wght-normal', weight: '100 1000'},
];

const config: Config = {
  title: words['site.title'],
  tagline: words['site.tagline'],
  url: siteUrl,
  baseUrl: '/',
  favicon: 'img/favicon.svg',
  organizationName: 'aoneahsan',
  projectName: 'waylock-docs',
  // GitHub Pages serves folder/index.html and 301s /x to /x/, so every URL is the slashed form (SA-P26/P27).
  trailingSlash: true,
  onBrokenLinks: 'throw',
  baseUrlIssueBanner: false,
  future: {v4: true, faster: true},
  // Unnamespaced, so Docusaurus reads the plain `theme` key static/appearance-prepaint.js writes before it runs.
  storage: {type: 'localStorage', namespace: false},
  // The languages are listed once, in src/i18n/locales.ts. Each has a fixed base, so building one alone keeps its folder.
  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    locales: [...PUBLISHED],
    localeConfigs: Object.fromEntries(PUBLISHED.map(id => [id, {
      label: LOCALES[id].label, direction: LOCALES[id].direction, htmlLang: LOCALES[id].htmlLang, baseUrl: localeBase(id), translate: id !== DEFAULT_LOCALE,
    }])),
  },
  markdown: {hooks: {onBrokenMarkdownLinks: 'throw'}},
  presets: [
    [
      'classic',
      {
        docs: {
          path: 'docs',
          routeBasePath: 'guide',
          sidebarPath: './sidebars.ts',
          showLastUpdateTime: false,
          exclude: [
            'PACKAGES.md',
            '**/_*.{js,jsx,ts,tsx,md,mdx}',
            '**/_*/**',
            '**/*.test.{js,jsx,ts,tsx}',
            '**/__tests__/**',
            'MANUAL-TASKS.md',
            'story/**',
            'search-consoles/**',
            'features/**',
          ],
          // Tag pages are retired (SA-P32): an empty tags file plus 'throw' stops the build if a tag comes back.
          tags: 'tags.yml',
          onInlineTags: 'throw',
        },
        blog: false,
        // src/build/site-output.ts writes sitemap.xml from the page ledger. Plugins' postBuild hooks run concurrently, so this one would race it.
        sitemap: false,
        theme: {customCss: ['./src/css/custom.css', './src/css/appearance.css', './src/css/languages.css']},
      },
    ],
  ],
  customFields: {analytics},
  clientModules: ['./src/client/quietPrefetch.ts', './src/client/layOutInTurns.ts', './src/client/legal-notice.ts', './src/client/analytics.ts', './src/client/appearance.ts'],
  plugins: [
    reactApart,
    noGlobalHighlighter,
    waylockBuildPlugin,
    localPaths,
    // The Waylock API, its OpenAPI document and the MCP server name `/docs/developers` as the docs address.
    // The retired tag pages point at the guide that covered each topic (src/build/seo-removed-paths.json).
    // Only English ever had those addresses.
    ['@docusaurus/plugin-client-redirects', {redirects: locale === DEFAULT_LOCALE ? [{from: '/docs/developers', to: '/guide/developers/'}, ...removedPaths.redirects] : []}],
  ],
  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        indexDocs: true,
        indexPages: true,
        indexBlog: false,
        docsRouteBasePath: '/guide',
        language: language.search,
        docsDir: locale === DEFAULT_LOCALE ? 'docs' : `i18n/${locale}/docusaurus-plugin-content-docs/current`,
        highlightSearchTermsOnTargetPage: true,
        searchResultLimits: 12,
        // Ctrl+K could not be changed by the reader, so the box has no shortcut and shows no hint of one.
        searchBarShortcut: false,
        searchBarShortcutHint: false,
      },
    ],
    wordsPlugin,
  ],
  themeConfig: {
    // The Appearance panel (src/client/appearance.ts) is the one theme control; it drives data-theme for Infima.
    // Docusaurus keeps reading the stored theme the pre-paint script writes; its own toggle renders nothing
    // (src/theme/ColorModeToggle), so the Appearance button stays the one control.
    colorMode: {defaultMode: 'light', disableSwitch: false, respectPrefersColorScheme: false},
    // The theme's default colours, with the two that were too dim on their ground (comments 2.8:1, booleans 4.48:1) made lighter.
    prism: {theme: {...themes.palenight, styles: [...themes.palenight.styles, {types: ['comment'], style: {color: '#9aa3c7'}}, {types: ['boolean'], style: {color: '#ff7a90'}}]}},
    navbar: {
      title: words['site.brand'],
      logo: {alt: 'Waylock', src: 'img/favicon.svg', width: 32, height: 32},
      items: [
        {to: '/guide/release-status', label: words['nav.releaseStatus'], position: 'left'},
        {to: '/guide/route-controls', label: words['nav.routeControls'], position: 'left'},
        {to: '/guide/developers', label: words['nav.developers'], position: 'left'},
        {
          type: 'dropdown',
          label: words['nav.get'],
          position: 'right',
          items: [
            ...OTHER_PLATFORMS.map(platform => ownSite(words[`nav.${platform.id}`], platform.href)),
            {label: words['nav.allApps'], to: '/apps'},
          ],
        },
        {type: 'custom-language', position: 'right'},
        {type: 'html', position: 'right', className: 'waylock-theme-item', value: themeButton},
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {title: words['nav.get'], items: [
          ...OTHER_PLATFORMS.map(platform => ownSite(words[`nav.${platform.id}`], platform.href)),
          {label: words['nav.allApps'], to: '/apps'},
        ]},
        {title: words['footer.guides'], items: [
          {label: words['footer.overview'], to: '/'},
          {label: words['nav.releaseStatus'], to: '/guide/release-status'},
          {label: words['nav.routeControls'], to: '/guide/route-controls'},
          {label: words['nav.developers'], to: '/guide/developers'},
          {label: words['footer.sitemap'], to: '/sitemap'},
          {label: words['footer.updates'], to: '/feed'},
        ]},
        {title: 'Waylock', items: [
          ownSite(words['footer.home'], 'https://waylock.aoneahsan.com/'),
          ownSite(words['footer.plans'], 'https://waylock.aoneahsan.com/plans'),
          ownSite(words['footer.availability'], 'https://waylock.aoneahsan.com/download'),
          {label: words['footer.ecosystem'], to: '/ecosystem/'},
          {label: words['footer.aboutDeveloper'], to: '/about-developer/'},
          ownSite(words['footer.project'], 'https://aoneahsan.com/projects/com.aoneahsan.waylock'),
          ownSite(words['footer.privacy'], 'https://waylock.aoneahsan.com/privacy'),
          ownSite(words['footer.terms'], 'https://waylock.aoneahsan.com/terms'),
          ownSite(words['footer.deletion'], 'https://waylock.aoneahsan.com/delete-account'),
          {label: words['footer.whiteLabel'], to: '/guide/white-label'},
        ]},
      ],
      // The about-developer credit: the product owns the copyright, the Zaions team built it.
      copyright: `${words['footer.credit']} · ${words['footer.copyright'].replace('{year}', String(new Date().getUTCFullYear()))}`,
    },
    metadata: [
      {property: 'og:site_name', content: SITE_NAME},
      {name: 'author', content: AUTHOR},
      {name: 'keywords', content: KEYWORDS},
      {name: 'theme-color', content: '#15392f'},
      {name: 'twitter:card', content: 'summary_large_image'},
      {name: 'twitter:image', content: previewImage},
      {property: 'og:image', content: previewImage},
    ],
  },
  headTags: [
    ...FACES.map(({file}) => ({
      tagName: 'link',
      attributes: {rel: 'preload', href: `/fonts/${file}.woff2`, as: 'font', type: 'font/woff2', crossorigin: 'anonymous'},
    })),
    {
      tagName: 'style',
      attributes: {},
      innerHTML: FACES.map(({family, file, weight}) => `@font-face{font-family:${family};src:url('/fonts/${file}.woff2') format('woff2');font-weight:${weight};font-display:swap}`).join(''),
    },
    ...(language.font ? [{tagName: 'link', attributes: {rel: 'stylesheet', href: `/fonts/${language.font}/font.css`}}] : []),
    // Code reads from the left in every language. Here and not in a stylesheet: the right-to-left build turns those round.
    ...(language.direction === 'rtl' ? [{tagName: 'style', attributes: {}, innerHTML: '[dir=rtl] :is(pre,code,kbd,samp){direction:ltr;unicode-bidi:isolate}[dir=rtl] pre,[dir=rtl] pre code{text-align:left}'}] : []),
    // Blocking, before Docusaurus's own colour script: every appearance axis lands before first paint.
    {tagName: 'script', attributes: {src: '/appearance-prepaint.js'}},
    {
      tagName: 'meta',
      attributes: {name: 'yandex-verification', content: 'bfb02722189028cf'},
    },
    {tagName: 'link', attributes: {rel: 'alternate', type: 'application/rss+xml', title: readWords(siteDir, locale, 'feed')['discovery.feed.channel.title'], href: `${siteUrl}${base}feed.xml`}},
    // Publisher, Zaions, this site and Waylock itself, in the HTML every page is served with.
    {tagName: 'script', attributes: {type: 'application/ld+json'}, innerHTML: JSON.stringify(publisherGraph(words, language.htmlLang, base)).replace(/</g, '\\u003c')},
  ],
};

export default config;
