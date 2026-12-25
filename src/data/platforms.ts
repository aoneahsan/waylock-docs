/**
 * Every place Waylock is released — the ONLY place a store or surface URL lives in this docs site
 * (standard aoneahsan-cccs-platform-links). Each surface passed its release proof on `verified`:
 * the website and this site answered 200. The Android app is in internal testing, so it is not listed.
 * Its words are in i18n/<language>/words/apps.json, under the surface's id.
 */
export type PlatformId = 'web' | 'docs';

export interface Platform {
  id: PlatformId;
  href: string;
  primary?: boolean;
  verified: string;
}

export const PLATFORMS: readonly Platform[] = [
  {id: 'web', href: 'https://waylock.aoneahsan.com', primary: true, verified: '2026-11-20'},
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
