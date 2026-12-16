import type { Metadata } from "next";
import { getOrg, getSocialLinks } from "@/lib/cms";
import { googleReviewFacts } from "@/lib/google-reviews";
import { isOrgSite } from "@/lib/site-mode";

export function absoluteUrl(path: string) {
  const root = getOrg().url;
  if (!path || path === "/") return `${root}/`;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${root}${clean.endsWith("/") ? clean : `${clean}/`}`;
}

export function brandedTitle(title: string) {
  if (/lasting adventures/i.test(title)) return title;
  return `${title} | Lasting Adventures`;
}

export function pageMetadata({
  title,
  description,
  path,
  image,
  imageAlt,
  noIndex = false,
  brand = true,
  keywords,
  article,
}: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  imageAlt?: string;
  noIndex?: boolean;
  brand?: boolean;
  keywords?: string[];
  article?: { publishedAt?: string };
}): Metadata {
  const url = absoluteUrl(path);
  const branded = brand ? brandedTitle(title) : title;
  return {
    title: { absolute: branded },
    description,
    keywords: keywords?.length ? keywords : undefined,
    alternates: { canonical: url },
    robots: noIndex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: {
      title: branded,
      description,
      url,
      siteName: getOrg().name,
      locale: "en_US",
      images: image ? [{ url: image, alt: imageAlt || undefined }] : undefined,
      ...(article ? { type: "article" as const, publishedTime: article.publishedAt } : { type: "website" as const }),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: branded,
      description,
    },
  };
}

export function organizationJsonLd() {
  const org = getOrg();
  const reviews = googleReviewFacts();
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "TouristInformationCenter"],
    name: org.legalName,
    alternateName: org.name,
    url: org.url,
    logo: `${org.url}/${isOrgSite() ? "lasting-adventures-org-logo.png" : "lasting-adventures-logo.webp"}`,
    email: org.email,
    telephone: org.phoneDisplay,
    foundingDate: String(org.founded),
    nonprofitStatus: "Nonprofit501c3",
    description:
      "Nonprofit guide service leading backpacking trips, day hikes, and youth camps in western national parks since 1997.",
    address: {
      "@type": "PostalAddress",
      streetAddress: org.street,
      addressLocality: org.locality,
      addressRegion: org.region,
      postalCode: org.postalCode,
      addressCountry: "US",
    },
    areaServed: [
      "Yosemite National Park",
      "Olympic National Park",
      "Joshua Tree National Park",
      "Sequoia and Kings Canyon National Parks",
      "Lassen Volcanic National Park",
    ],
    sameAs: getSocialLinks().map((link) => link.href),
    ...(reviews
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: reviews.rating,
            reviewCount: reviews.count,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
  };
}

export function breadcrumbJsonLd(crumbs: { href: string; label: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.label,
      item: absoluteUrl(crumb.href),
    })),
  };
}

export function tripJsonLd(input: {
  name: string;
  description: string;
  path: string;
  image?: string | null;
  destination: string;
  priceFrom: number | null;
  durationDays: number;
}) {
  const org = getOrg();
  return {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: input.name,
    description: input.description,
    url: absoluteUrl(input.path),
    image: input.image ?? undefined,
    touristType: "National park visitors",
    provider: {
      "@type": "Organization",
      name: org.legalName,
      url: org.url,
    },
    itinerary: {
      "@type": "Place",
      name: input.destination,
    },
    offers: input.priceFrom
      ? {
          "@type": "Offer",
          price: input.priceFrom,
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
          url: absoluteUrl(input.path),
        }
      : undefined,
  };
}

export function articleJsonLd(input: {
  title: string;
  description: string;
  path: string;
  publishedAt?: string;
  updatedAt?: string;
  image?: string | null;
  keywords?: string[];
  author?: string;
}) {
  const org = getOrg();
  const logo = `${org.url}/${isOrgSite() ? "lasting-adventures-org-logo.png" : "lasting-adventures-logo.webp"}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    description: input.description,
    datePublished: input.publishedAt,
    dateModified: input.updatedAt || input.publishedAt,
    mainEntityOfPage: absoluteUrl(input.path),
    url: absoluteUrl(input.path),
    image: input.image || undefined,
    keywords: input.keywords?.length ? input.keywords.join(", ") : undefined,
    author: input.author
      ? { "@type": "Person", name: input.author }
      : { "@type": "Organization", name: org.legalName, url: org.url },
    publisher: {
      "@type": "Organization",
      name: org.legalName,
      url: org.url,
      logo: { "@type": "ImageObject", url: logo },
    },
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function itemListJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}
