import {readFileSync} from 'node:fs';
import {themes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import noGlobalHighlighter from './src/build/no-global-highlighter';
import reactApart from './src/build/react-apart';
import waylockBuildPlugin from './src/build/plugin';
import localPaths from './src/build/local-paths';
import {OTHER_PLATFORMS} from './src/data/platforms';
import {publisherGraph} from './src/data/structured-data';
import removedPaths from './src/build/seo-removed-paths.json';

const siteUrl = 'https://waylock-docs.aoneahsan.com';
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
const themeButton = `<button type="button" class="waylock-theme-button" data-action="theme" aria-label="Appearance" aria-expanded="false">${icon('moon')}${icon('sun')}</button>`;

/**
 * The two typefaces, declared in the head and not in custom.css: the bundler gives a stylesheet's font a second address,
 * so a preloaded file would be fetched twice and the page laid out again when the late copy arrived.
 */
const FACES = [
  {family: 'Bricolage', file: 'bricolage-grotesque-latin-wght-normal', weight: '200 800'},
  {family: 'DMSans', file: 'dm-sans-latin-wght-normal', weight: '100 1000'},
];

const config: Config = {
  title: 'Waylock guides',
  tagline: 'Route controls, release status and account help',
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
  i18n: {defaultLocale: 'en-GB', locales: ['en-GB']},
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
        theme: {customCss: ['./src/css/custom.css', './src/css/appearance.css']},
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
    ['@docusaurus/plugin-client-redirects', {redirects: [{from: '/docs/developers', to: '/guide/developers/'}, ...removedPaths.redirects]}],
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
        language: ['en'],
        highlightSearchTermsOnTargetPage: true,
        searchResultLimits: 12,
        // Ctrl+K could not be changed by the reader, so the box has no shortcut and shows no hint of one.
        searchBarShortcut: false,
        searchBarShortcutHint: false,
      },
    ],
  ],
  themeConfig: {
    // The Appearance panel (src/client/appearance.ts) is the one theme control; it drives data-theme for Infima.
    // Docusaurus keeps reading the stored theme the pre-paint script writes; its own toggle renders nothing
    // (src/theme/ColorModeToggle), so the Appearance button stays the one control.
    colorMode: {defaultMode: 'light', disableSwitch: false, respectPrefersColorScheme: false},
    // The theme's default colours, with the two that were too dim on their ground (comments 2.8:1, booleans 4.48:1) made lighter.
    prism: {theme: {...themes.palenight, styles: [...themes.palenight.styles, {types: ['comment'], style: {color: '#9aa3c7'}}, {types: ['boolean'], style: {color: '#ff7a90'}}]}},
    navbar: {
      title: 'WAYLOCK · GUIDES',
      logo: {alt: 'Waylock', src: 'img/favicon.svg', width: 32, height: 32},
      items: [
        {to: '/guide/release-status', label: 'Release status', position: 'left'},
        {to: '/guide/route-controls', label: 'Route controls', position: 'left'},
        {to: '/guide/developers', label: 'Developers', position: 'left'},
        {
          type: 'dropdown',
          label: 'Get Waylock',
          position: 'right',
          items: [
            ...OTHER_PLATFORMS.map(platform => ({label: platform.name, href: platform.href})),
            {label: 'All apps', to: '/apps'},
          ],
        },
        {type: 'html', position: 'right', className: 'waylock-theme-item', value: themeButton},
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {title: 'Get Waylock', items: [
          ...OTHER_PLATFORMS.map(platform => ({label: platform.name, href: platform.href})),
          {label: 'All apps', to: '/apps'},
        ]},
        {title: 'Guides', items: [
          {label: 'Overview', to: '/'},
          {label: 'Release status', to: '/guide/release-status'},
          {label: 'Route controls', to: '/guide/route-controls'},
          {label: 'Developers', to: '/guide/developers'},
          {label: 'Sitemap', to: '/sitemap'},
          {label: 'Updates', to: '/feed'},
        ]},
        {title: 'Waylock', items: [
          {label: 'Waylock home', href: 'https://waylock.aoneahsan.com/'},
          {label: 'Plans and prices', href: 'https://waylock.aoneahsan.com/plans'},
          {label: 'Check availability', href: 'https://waylock.aoneahsan.com/download'},
          {label: 'More from Zaions', to: '/ecosystem/'},
          {label: 'About the developer', to: '/about-developer/'},
          {label: 'The Waylock project page', href: 'https://aoneahsan.com/projects/com.aoneahsan.waylock'},
          {label: 'Privacy Policy', href: 'https://waylock.aoneahsan.com/privacy'},
          {label: 'Terms of Service', href: 'https://waylock.aoneahsan.com/terms'},
          {label: 'Account deletion', href: 'https://waylock.aoneahsan.com/delete-account'},
          {label: 'White-label', to: '/guide/white-label'},
        ]},
      ],
      // The about-developer credit: the product owns the copyright, the Zaions team built it.
      copyright: `Waylock — developed with love by the Zaions team · © ${new Date().getUTCFullYear()} Waylock`,
    },
    metadata: [
      {name: 'theme-color', content: '#15392f'},
      {name: 'twitter:card', content: 'summary_large_image'},
      {name: 'twitter:image', content: `${siteUrl}/img/waylock-guides-og.png`},
      {property: 'og:image', content: `${siteUrl}/img/waylock-guides-og.png`},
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
    // Blocking, before Docusaurus's own colour script: every appearance axis lands before first paint.
    {tagName: 'script', attributes: {src: '/appearance-prepaint.js'}},
    {
      tagName: 'meta',
      attributes: {name: 'yandex-verification', content: 'bfb02722189028cf'},
    },
    {tagName: 'link', attributes: {rel: 'alternate', type: 'application/rss+xml', title: 'Waylock guide updates', href: `${siteUrl}/feed.xml`}},
    // Publisher, Zaions, this site and Waylock itself, in the HTML every page is served with.
    {tagName: 'script', attributes: {type: 'application/ld+json'}, innerHTML: JSON.stringify(publisherGraph).replace(/</g, '\\u003c')},
  ],
};

export default config;
