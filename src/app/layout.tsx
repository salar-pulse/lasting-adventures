import { JsonLd } from "@/components/json-ld";
import { PublicChrome } from "@/components/public-chrome";
import { OrgFooter } from "@/components/org-footer";
import { OrgHeader } from "@/components/org-header";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getOrg, getSocialLinks } from "@/lib/cms";
import { getSiteMenus } from "@/lib/menus";
import { organizationJsonLd } from "@/lib/seo";
import { readStore } from "@/lib/content-store";
import { siteFontClass } from "@/lib/site-fonts";
import { isOrgSite } from "@/lib/site-mode";
import { themeCss } from "@/lib/theme";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const organization = getOrg();
  const nonprofit = isOrgSite();
  return {
    metadataBase: new URL(organization.url),
    title: {
      default: nonprofit
        ? "Youth programs and scholarships in the national parks"
        : "Yosemite Backpacking Guides and Youth Summer Camps",
      template: "%s",
    },
    description: nonprofit
      ? "Lasting Adventures is a 501(c)(3) introducing youth, families, and communities to national parks through backpacking camps, outdoor education, and scholarships. Since 1997."
      : "Guided Yosemite backpacking trips, Olympic and Joshua Tree adventures, day hikes, and youth summer camps. Nonprofit national park guide service since 1997.",
    applicationName: organization.name,
    icons: nonprofit ? { icon: "/lasting-adventures-org-logo.png" } : undefined,
    openGraph: {
      siteName: organization.name,
      locale: "en_US",
      type: "website",
    },
  };
}

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const organization = getOrg();
  const social = getSocialLinks();
  const nonprofit = isOrgSite();
  const menus = getSiteMenus();
  const theme = readStore().theme;
  return (
    <html lang="en" className={siteFontClass}>
      <body className="font-sans antialiased">
        {theme ? <style>{themeCss(theme)}</style> : null}
        <JsonLd data={organizationJsonLd()} />
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-gold focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <PublicChrome
          header={
            nonprofit ? (
              <OrgHeader menu={menus.header} phoneDisplay={organization.phoneDisplay} phoneTel={organization.phoneTel} social={social} />
            ) : (
              <SiteHeader menu={menus.header} reviews={organization.reviews} phoneDisplay={organization.phoneDisplay} phoneTel={organization.phoneTel} social={social} />
            )
          }
          footer={nonprofit ? <OrgFooter /> : <SiteFooter />}
          seller={organization.xolaSeller}
          phoneDisplay={organization.phoneDisplay}
          phoneTel={organization.phoneTel}
          showGuide={!nonprofit}
        >
          {children}
        </PublicChrome>
      </body>
    </html>
  );
}
