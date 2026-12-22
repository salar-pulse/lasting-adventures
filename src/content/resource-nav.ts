export type ResourceNavLink = {
  href: string;
  label: string;
  note?: string;
  external?: boolean;
};

export type ResourceNavGroup = {
  id: string;
  title: string;
  links: ResourceNavLink[];
};

export const resourceNavGroups: ResourceNavGroup[] = [
  {
    id: "prepare",
    title: "How to prepare",
    links: [
      { href: "/resources/", label: "All resources", note: "Every planning guide in one place" },
      { href: "/resources/difficulty-levels/", label: "Difficulty levels", note: "Easy through strenuous, with the trips at each level" },
      { href: "/resources/equipment-lists/", label: "Gear & packing", note: "Lists by trip type" },
      { href: "/resources/guide-approved-backpacking-gear/", label: "Gear we use", note: "Packs, tents, sleep systems, and the camp kitchen" },
      { href: "/resources/permits/", label: "Permits", note: "Wilderness, Half Dome, and park entrance rules" },
      { href: "/resources/links/", label: "Links", note: "Park, weather, and planning sites" },
    ],
  },
  {
    id: "arrive",
    title: "How to get there",
    links: [
      { href: "/resources/frequent-meeting-locations/", label: "Meeting locations", note: "Where the guide meets you" },
      { href: "/yosemite-landmarks/", label: "Yosemite landmarks", note: "Pick a trip from a place" },
      { href: "/resources/yosemite-transportation/", label: "Yosemite transportation", note: "Getting to the meeting point" },
      { href: "/resources/yosemite-adventure-shuttle/", label: "Yosemite adventure shuttle" },
      { href: "/resources/yosemite-lodging/", label: "Yosemite lodging" },
      { href: "/resources/yosemite-weather/", label: "Yosemite weather" },
      { href: "/resources/olympic-transportation/", label: "Olympic transportation", note: "Getting to the peninsula" },
      { href: "/resources/olympic-adventure-shuttle/", label: "Olympic adventure shuttle" },
      { href: "/resources/olympic-lodging/", label: "Olympic lodging" },
      { href: "/resources/olympic-weather/", label: "Olympic weather" },
      { href: "/resources/joshua-tree-transportation/", label: "Joshua Tree transportation", note: "Airports and meeting points" },
      { href: "/resources/joshua-tree-adventure-shuttle/", label: "Joshua Tree adventure shuttle" },
      { href: "/resources/lassen-national-park-transportation/", label: "Lassen transportation", note: "Airports and trailheads" },
    ],
  },
  {
    id: "booking",
    title: "Booking & policies",
    links: [
      { href: "/resources/forms/", label: "Forms", note: "What you complete after booking" },
      { href: "/resources/payment-options/", label: "Payment", note: "How the office takes payment" },
      { href: "/resources/gift-certificates/", label: "Gift certificates", note: "Good on any program" },
      { href: "/resources/waitlist-instructions/", label: "Waitlist", note: "When a date is full" },
      { href: "/resources/terms-conditions/", label: "Terms & conditions", note: "Booking, payment, and cancellation" },
      { href: "/adventure-deals/", label: "Adventure deals", note: "Current discounts, confirmed by the office" },
      { href: "/resources/coupon-terms-conditions/", label: "Coupon terms" },
      { href: "https://lastingadventures.org/scholarships/", label: "Scholarships", note: "Aid for youth who could not otherwise go", external: true },
      { href: "/influencer-giveaway/", label: "Influencer incentives" },
    ],
  },
];

export const resourceHubLinks: ResourceNavLink[] = resourceNavGroups.flatMap((group) => group.links.filter((link) => link.href !== "/resources/"));

/** Short list for the right column. The full catalog lives on /resources/. */
export const sidebarResourceLinks: ResourceNavLink[] = [
  { href: "/resources/", label: "All resources" },
  { href: "/resources/difficulty-levels/", label: "Difficulty levels" },
  { href: "/resources/equipment-lists/", label: "Gear & packing" },
  { href: "/resources/permits/", label: "Permits" },
  { href: "/resources/frequent-meeting-locations/", label: "Meeting locations" },
  { href: "/resources/forms/", label: "Forms" },
  { href: "/resources/payment-options/", label: "Payment" },
  { href: "/resources/gift-certificates/", label: "Gift certificates" },
  { href: "/resources/terms-conditions/", label: "Terms & conditions" },
];
