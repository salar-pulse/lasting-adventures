import "server-only";

import { previewHrefFor, resolveSite, STUDIO_SITE_COOKIE, type SiteKind } from "@/lib/site-host";
import { workUnitAsyncStorage } from "next/dist/server/app-render/work-unit-async-storage.external";

export type { SiteKind };

/**
 * One app serves the guide service and the nonprofit site.
 * Public pages follow the hostname. The studio follows the site switch.
 */
function requestSite(): SiteKind | null {
  const store = workUnitAsyncStorage.getStore();
  if (!store || store.type !== "request") return null;
  const marked = store.headers.get("x-la-site");
  if (marked === "org" || marked === "com") return marked;
  return resolveSite({
    host: store.headers.get("host") ?? "",
    pathname: store.url.pathname,
    cookie: store.cookies.get(STUDIO_SITE_COOKIE)?.value,
  });
}

export function siteKind(): SiteKind {
  return requestSite() ?? (process.env.SITE === "org" ? "org" : "com");
}

export function isOrgSite() {
  return siteKind() === "org";
}

/** Where the studio's "View the site" link should open for the site being edited. */
export function studioPreviewHref() {
  const store = workUnitAsyncStorage.getStore();
  const host = store && store.type === "request" ? (store.headers.get("host") ?? "") : "";
  return previewHrefFor(host, siteKind());
}
