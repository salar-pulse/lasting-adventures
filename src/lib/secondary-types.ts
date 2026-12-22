import type { Audience, DestinationId, TripType } from "@/lib/types";

export type SecondaryLink = { label: string; href: string };

export type SecondaryFact = { label: string; value: string };

export type SecondaryTile = {
  href: string;
  eyebrow: string;
  title: string;
  text: string;
  image: string;
};

export type SecondaryReason = { title: string; text: string };

export type SecondaryNoteItem = { title: string; text: string };

export type SecondaryNoteRow = { label: string; value: string; href?: string };

export type SecondaryNote = {
  kicker: string;
  title: string;
  text: string;
  image: string;
  imageAlt: string;
  items?: SecondaryNoteItem[];
  rows?: SecondaryNoteRow[];
};

export type SecondaryFaq = { question: string; answer: string };

export type SecondaryCatalog = {
  destination?: DestinationId;
  type?: TripType;
  audience?: Audience;
};

export type SecondaryHidden = {
  facts?: boolean;
  intro?: boolean;
  ways?: boolean;
  notes?: boolean;
  trips?: boolean;
  reasons?: boolean;
  feature?: boolean;
  faqs?: boolean;
  quote?: boolean;
  story?: boolean;
};

/** A visual topic page: between a landing page and a trip page. */
export type SecondaryDef = {
  path: string;
  eyebrow: string;
  title: string;
  text: string;
  image: string;
  imageAlt: string;
  primary?: SecondaryLink;
  secondary?: SecondaryLink;
  facts: SecondaryFact[];
  intro: { kicker: string; title: string; text: string };
  notes: SecondaryNote[];
  waysTitle: string;
  waysLayout?: "cards" | "calendar";
  ways: SecondaryTile[];
  listTitle: string;
  reasonsKicker: string;
  reasonsTitle: string;
  reasonsText: string;
  reasons: SecondaryReason[];
  feature: {
    eyebrow: string;
    title: string;
    text: string;
    image: string;
    imageAlt: string;
    links: SecondaryLink[];
  };
  faqsTitle: string;
  faqs: SecondaryFaq[];
  quote: { text: string; who: string };
  story: {
    kicker: string;
    title: string;
    text: string;
    image: string;
    imageAlt: string;
    href: string;
    linkLabel: string;
  };
  catalog?: SecondaryCatalog;
  hidden?: SecondaryHidden;
  /** Alerts placed on this page from +. Automatic alerts stay unless they are also listed here. */
  alerts?: string[];
};
