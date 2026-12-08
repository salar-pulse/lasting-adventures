export type SiteKind = "com" | "org";

export const STUDIO_SITE_COOKIE = "la_studio_site";

const railwayHosts: Record<string, SiteKind> = {
  "lasting-adventures-production.up.railway.app": "com",
  "lasting-adventures-org-production.up.railway.app": "org",
};

function hostname(host: string) {
  return host.split(":")[0]?.trim().toLowerCase().replace(/\.$/, "") ?? "";
}

/** A public hostname is pinned to one site. The studio switch does not change it. */
export function siteFromHost(host: string): SiteKind | null {
  const name = hostname(host);
  if (railwayHosts[name]) return railwayHosts[name];
  if (name === "lastingadventures.org" || name.endsWith(".lastingadventures.org")) return "org";
  if (name === "lastingadventures.com" || name.endsWith(".lastingadventures.com")) return "com";
  return null;
}

export function resolveSite(input: { host: string; pathname: string; cookie?: string | undefined }): SiteKind {
  const pinned = siteFromHost(input.host);
  if (pinned) return pinned;
  return process.env.SITE === "org" ? "org" : "com";
}

export function canonicalSiteUrl(site: SiteKind) {
  return site === "org" ? "https://lastingadventures.org/" : "https://lastingadventures.com/";
}

/** Public preview for the site currently selected in the studio. */
export function previewHrefFor(host: string, site: SiteKind) {
  const pinned = siteFromHost(host);
  if (!pinned || pinned === site) return "/";
  if (hostname(host).endsWith(".up.railway.app")) {
    return site === "org" ? "https://lasting-adventures-org-production.up.railway.app/" : "https://lasting-adventures-production.up.railway.app/";
  }
  return canonicalSiteUrl(site);
}
