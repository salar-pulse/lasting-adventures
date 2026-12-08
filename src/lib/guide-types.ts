export type GuidePick = {
  id: string;
  name: string;
  path: string;
  why: string;
  price: string;
  priceNote: string;
  bookLabel: string;
  detail: string;
  xolaId?: string;
  xolaOptions?: { id: string; label: string }[];
  requestHref: string;
};

export type KnowledgeSource = {
  id: string;
  kind: "document" | "link";
  title: string;
  url: string;
  body: string;
  included: boolean;
};

export type KnowledgeRow = {
  path: string;
  title: string;
  kind: "Trip" | "Page" | "Guide";
  included: boolean;
  off: boolean;
};
