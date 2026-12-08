import { orgPages } from "@/content/org-site";
import { pages } from "@/content/site";
import { isOrgSite } from "@/lib/site-mode";
import type { PageDef } from "@/lib/types";

/** Shared pages the nonprofit site links to. The rest of the guide-service pages stay on the commercial site. */
const orgSharedPaths = new Set([
  "/blog",
  "/about-lasting-adventures/privacy-policy",
  "/about-lasting-adventures/terms-of-service",
  "/about-lasting-adventures/cookie-policy",
]);

/** Pages for the site this process is serving. */
export function activePages(): PageDef[] {
  if (!isOrgSite()) return pages;
  return [...pages.filter((page) => orgSharedPaths.has(page.path)), ...orgPages];
}
