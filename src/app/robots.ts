import { getOrg } from "@/lib/cms";
import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/admin/", "/design-review", "/design-review/"],
    },
    sitemap: `${getOrg().url}/sitemap.xml`,
  };
}
