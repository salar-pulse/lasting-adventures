export const socialPlatforms = [
  { id: "facebook", label: "Facebook" },
  { id: "instagram", label: "Instagram" },
  { id: "tripadvisor", label: "Tripadvisor" },
  { id: "youtube", label: "YouTube" },
  { id: "x", label: "X" },
  { id: "tiktok", label: "TikTok" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "pinterest", label: "Pinterest" },
] as const;

export type SocialPlatform = (typeof socialPlatforms)[number]["id"];

export type SocialLink = {
  platform: SocialPlatform;
  href: string;
};

export const defaultSocialLinks: SocialLink[] = [
  { platform: "facebook", href: "https://www.facebook.com/LastingAdventures" },
  { platform: "instagram", href: "https://www.instagram.com/lastingadventures/" },
  {
    platform: "tripadvisor",
    href: "https://www.tripadvisor.com/Attraction_Review-g61000-d2148199-Reviews-Lasting_Adventures-Yosemite_National_Park_California.html",
  },
];

const platformIds = new Set<string>(socialPlatforms.map((item) => item.id));

export function socialLabel(platform: SocialPlatform) {
  return socialPlatforms.find((item) => item.id === platform)?.label ?? platform;
}

/** A saved list, including an empty one. Missing data means the site defaults. */
export function normalizeSocialLinks(value: unknown): SocialLink[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const links: SocialLink[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as { platform?: unknown; href?: unknown };
    if (typeof record.platform !== "string" || !platformIds.has(record.platform)) continue;
    if (typeof record.href !== "string") continue;
    const href = record.href.trim();
    if (!isWebAddress(href)) continue;
    links.push({ platform: record.platform as SocialPlatform, href });
  }
  return links.slice(0, 12);
}

export function socialLinksFromForm(platforms: string[], hrefs: string[]): { links: SocialLink[] } | { error: string } {
  if (platforms.length !== hrefs.length) return { error: "The social links could not be read. Try again." };
  if (platforms.length > 12) return { error: "Twelve social links is the limit." };
  const links: SocialLink[] = [];
  for (let index = 0; index < platforms.length; index += 1) {
    const platform = socialPlatforms.find((item) => item.id === platforms[index]);
    if (!platform) return { error: "Choose a platform from the list." };
    const href = hrefs[index]?.trim() ?? "";
    if (!href) return { error: `Add the web address for ${platform.label}, or remove that row.` };
    if (!isWebAddress(href)) return { error: `${platform.label} needs a full web address, starting with https://.` };
    links.push({ platform: platform.id, href });
  }
  return { links };
}

function isWebAddress(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
