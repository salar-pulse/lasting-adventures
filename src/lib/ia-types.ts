export type IaKind = "home" | "hub" | "collection" | "trip" | "landmark" | "page" | "article" | "search";

export type IaPageRef = {
  path: string;
  title: string;
  kind: IaKind;
  /** Commercial or org section id. */
  section: string;
  sub: string;
  note?: string;
  href: string | null;
  included: boolean;
  hidden: boolean;
};

export type IaNodePages = {
  section: string;
  sub: string;
  label: string;
  filter: boolean;
  planned: boolean;
  href?: string;
  pages: IaPageRef[];
  count: number;
};

export type IaResolvedSection = {
  id: string;
  name: string;
  tag?: string;
  href?: string;
  nodes: IaNodePages[];
  count: number;
};

export type IaResolved = {
  home: IaPageRef | null;
  main: IaResolvedSection[];
  util: IaResolvedSection;
  pages: IaPageRef[];
  totals: { pages: number; bySection: Record<string, number> };
};

export type IaSitemapRow = {
  path: string;
  title: string;
  kind: string;
  parentPath: string;
  depth: number;
  included: boolean;
  hidden: boolean;
  locked: boolean;
  href: string | null;
  section: string;
  sub: string;
};
