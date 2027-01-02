/**
 * Every place Waylock is released — the ONLY place a store or surface URL lives in this docs site
 * (standard aoneahsan-cccs-platform-links). Each surface passed its release proof on `verified`:
 * the website, its download page and this site answered 200. Android links the download page, never a file, and is
 * primary because Waylock is a phone app. Google Play joins the list when the listing is live.
 * Its words are in i18n/<language>/words/apps.json, under the surface's id.
 */
export type PlatformId = 'android' | 'web' | 'docs';

export interface Platform {
  id: PlatformId;
  href: string;
  primary?: boolean;
  verified: string;
}

export const PLATFORMS: readonly Platform[] = [
  {id: 'android', href: 'https://waylock.aoneahsan.com/download', primary: true, verified: '2027-01-02'},
  {id: 'web', href: 'https://waylock.aoneahsan.com', verified: '2026-11-20'},
  {id: 'docs', href: 'https://waylock-docs.aoneahsan.com', verified: '2026-11-20'},
];

/** This site is the docs surface. */
export const CURRENT_SURFACE: PlatformId = 'docs';
export const OTHER_PLATFORMS: readonly Platform[] = PLATFORMS.filter((platform) => platform.id !== CURRENT_SURFACE);
export const PRIMARY_PLATFORM: Platform = PLATFORMS.find((platform) => platform.primary) ?? PLATFORMS[0];
export function platformHref(id: PlatformId): string {
  const found = PLATFORMS.find((platform) => platform.id === id);
  if (!found) throw new Error(`Unknown platform: ${id}`);
  return found.href;
}
/** `/apps` changes only when this list does: its sitemap date is the newest proof date. */
export const APPS_LASTMOD: string = PLATFORMS.map((platform) => platform.verified).sort().at(-1) ?? '2026-11-20';
