export type MenuLink = {
  id: string;
  label: string;
  href: string;
  note?: string;
};

export type HeaderMenuItem = MenuLink & {
  children: MenuLink[];
};

export type FooterMenuColumn = {
  id: string;
  title: string;
  links: MenuLink[];
};

export type SiteMenus = {
  header: HeaderMenuItem[];
  footer: FooterMenuColumn[];
  legal: MenuLink[];
};

export type MenuPageChoice = {
  path: string;
  title: string;
  kind: string;
};

export function newMenuId(prefix = "m") {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function publicMenuHref(path: string) {
  const key = path.trim();
  if (!key || key === "/") return "/";
  if (/^(https?:\/\/|mailto:|tel:|#)/i.test(key)) return key;
  const withSlash = key.startsWith("/") ? key : `/${key}`;
  const [base, extra = ""] = splitHref(withSlash);
  if (base === "/") return extra ? `/${extra}` : "/";
  if (/\.[a-z0-9]+$/i.test(base)) return `${base}${extra}`;
  return `${base.replace(/\/+$/, "")}/${extra}`;
}

function splitHref(value: string) {
  const cut = value.search(/[?#]/);
  if (cut < 0) return [value, ""] as const;
  return [value.slice(0, cut), value.slice(cut)] as const;
}

export function normalizeMenuHref(value: string) {
  const raw = value.trim();
  if (!raw) return null;
  if (/^(https?:\/\/|mailto:|tel:|#)/i.test(raw)) return raw;
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return null;
  return publicMenuHref(raw);
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function parseLink(value: unknown, fallbackId: string): MenuLink | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { id?: unknown; label?: unknown; href?: unknown; note?: unknown };
  const label = text(record.label);
  const href = normalizeMenuHref(text(record.href));
  if (!label || !href) return null;
  const link: MenuLink = {
    id: text(record.id) || fallbackId,
    label,
    href,
  };
  const note = text(record.note);
  if (note) link.note = note;
  return link;
}

function parseHeaderItem(value: unknown, index: number): HeaderMenuItem | null {
  const link = parseLink(value, `header-${index + 1}`);
  if (!link || !value || typeof value !== "object") return null;
  const childrenRaw = (value as { children?: unknown }).children;
  const children = Array.isArray(childrenRaw)
    ? childrenRaw.map((child, childIndex) => parseLink(child, `${link.id}-child-${childIndex + 1}`)).filter((child): child is MenuLink => !!child)
    : [];
  return { ...link, children };
}

function parseColumn(value: unknown, index: number): FooterMenuColumn | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { id?: unknown; title?: unknown; links?: unknown };
  const title = text(record.title);
  if (!title) return null;
  const links = Array.isArray(record.links)
    ? record.links.map((link, linkIndex) => parseLink(link, `footer-${index + 1}-${linkIndex + 1}`)).filter((link): link is MenuLink => !!link)
    : [];
  return {
    id: text(record.id) || `footer-${index + 1}`,
    title,
    links,
  };
}

function linkReady(value: unknown) {
  if (!value || typeof value !== "object") return false;
  const record = value as { label?: unknown; href?: unknown };
  return !!text(record.label) && !!normalizeMenuHref(text(record.href));
}

/** True when every row has words and a usable address, so a save does not drop unfinished links. */
export function siteMenusReady(value: unknown): value is SiteMenus {
  if (!value || typeof value !== "object") return false;
  const record = value as { header?: unknown; footer?: unknown; legal?: unknown };
  if (!Array.isArray(record.header) || record.header.length === 0) return false;
  for (const item of record.header) {
    if (!linkReady(item)) return false;
    const children = item && typeof item === "object" ? (item as { children?: unknown }).children : [];
    if (children != null && !Array.isArray(children)) return false;
    if (Array.isArray(children) && children.some((child) => !linkReady(child))) return false;
  }
  if (record.footer != null && !Array.isArray(record.footer)) return false;
  if (Array.isArray(record.footer)) {
    for (const column of record.footer) {
      if (!column || typeof column !== "object" || !text((column as { title?: unknown }).title)) return false;
      const links = (column as { links?: unknown }).links;
      if (links != null && !Array.isArray(links)) return false;
      if (Array.isArray(links) && links.some((link) => !linkReady(link))) return false;
    }
  }
  if (record.legal != null && !Array.isArray(record.legal)) return false;
  if (Array.isArray(record.legal) && record.legal.some((link) => !linkReady(link))) return false;
  return true;
}

/** Saved menus. Null means the site should keep the built-in defaults. */
export function parseSiteMenus(value: unknown): SiteMenus | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { header?: unknown; footer?: unknown; legal?: unknown };
  if (!Array.isArray(record.header) || record.header.length === 0) return null;
  const header = record.header.map((item, index) => parseHeaderItem(item, index)).filter((item): item is HeaderMenuItem => !!item);
  if (header.length === 0) return null;
  const footer = Array.isArray(record.footer)
    ? record.footer.map((column, index) => parseColumn(column, index)).filter((column): column is FooterMenuColumn => !!column)
    : [];
  const legal = Array.isArray(record.legal)
    ? record.legal.map((link, index) => parseLink(link, `legal-${index + 1}`)).filter((link): link is MenuLink => !!link)
    : [];
  return { header, footer, legal };
}

export function emptyHeaderItem(): HeaderMenuItem {
  return { id: newMenuId("header"), label: "", href: "/", children: [] };
}

export function emptyMenuLink(): MenuLink {
  return { id: newMenuId("link"), label: "", href: "/" };
}

export function emptyFooterColumn(): FooterMenuColumn {
  return { id: newMenuId("column"), title: "", links: [] };
}
