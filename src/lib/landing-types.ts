import type { Audience, DestinationId, TripType } from "@/lib/types";

export type LandingLink = { label: string; href: string };

export type LandingTile = {
  href: string;
  eyebrow: string;
  title: string;
  text: string;
  image: string;
};

export type LandingPark = {
  destination: DestinationId;
  href: string;
  image: string;
  text: string;
};

export type LandingCatalog = {
  destination?: DestinationId;
  type?: TripType;
  audience?: Audience;
};

export type LandingPrice = {
  label: string;
  value: string;
};

export type LandingPricing = {
  kicker: string;
  title: string;
  text: string;
  rows: LandingPrice[];
  cta?: LandingLink;
};

export type LandingHidden = {
  search?: boolean;
  intro?: boolean;
  pricing?: boolean;
  parks?: boolean;
  ways?: boolean;
  feature?: boolean;
  trips?: boolean;
  quote?: boolean;
  story?: boolean;
};

/** A second-level homepage. Other program pages can use the same shape. */
export type LandingDef = {
  path: string;
  eyebrow: string;
  title: string;
  text: string;
  image: string;
  imageAlt: string;
  primary?: LandingLink;
  secondary?: LandingLink;
  intro: { kicker: string; title: string; text: string; highlights?: string[] };
  pricing?: LandingPricing;
  parksKicker: string;
  parksTitle: string;
  parksText: string;
  parks: LandingPark[];
  waysTitle: string;
  ways: LandingTile[];
  feature: {
    eyebrow: string;
    title: string;
    text: string;
    image: string;
    imageAlt: string;
    links: LandingLink[];
  };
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
  listTitle: string;
  catalog?: LandingCatalog;
  hidden?: LandingHidden;
  /** Alerts placed on this page from +. Automatic alerts stay unless they are also listed here. */
  alerts?: string[];
};
