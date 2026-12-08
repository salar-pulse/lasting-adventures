/**
 * Permanent public URL consolidations for the new .com IA.
 * Consumed by next.config.ts. Trip and journal article paths stay put.
 */
export const permanentRedirects: { source: string; destination: string }[] = [
  // Duplicate park hubs → canonical destination hubs
  { source: "/yosemite-trips", destination: "/yosemite-national-park-guide-service" },
  { source: "/olympic-trips", destination: "/olympic-national-park-guide-service" },
  { source: "/yosemite-backpacking-adventures", destination: "/yosemite-national-park-guide-service/backpacking-trips" },
  { source: "/yosemite-national-park-guide-service/yosemite-family-adventures", destination: "/family-adventures" },

  // Legal / resource consolidations
  { source: "/resources/terms-conditions", destination: "/about-lasting-adventures/terms-of-service" },
  { source: "/resources/links", destination: "/resources/permits" },

  // Crawl-noted blog aliases
  { source: "/blog/the-top-ten-day-hikes-in-yosemite", destination: "/blog/ten-best-day-hikes-in-yosemite" },
  { source: "/blog/top-10-things-i-learned-from-attending-yosemites-firefall", destination: "/blog/top-10-things-to-know-about-the-yosemite-firefall" },

  // Malformed redirect-chain endpoints → clean trip URLs
  {
    source: "/olympic-national-park-guide-service/backpacking-trips/the-ozette-coast",
    destination: "/olympic-national-park-guide-service/backpacking-trips/the-ozette-triangle",
  },
  {
    source: "/olympic-national-park-guide-service/backpacking-trips/the-ozette-coast/olympic-national-park-guide-service/backpacking-trips/the-ozette-triangle",
    destination: "/olympic-national-park-guide-service/backpacking-trips/the-ozette-triangle",
  },
  {
    source: "/yosemite-national-park-guide-service/day-hikes/mount-hoffman-hike",
    destination: "/yosemite-national-park-guide-service/day-hikes/mount-hoffmann-hike",
  },
  {
    source: "/yosemite-national-park-guide-service/day-hikes/mount-hoffman-hike/yosemite-national-park-guide-service/day-hikes/mount-hoffmann-hike",
    destination: "/yosemite-national-park-guide-service/day-hikes/mount-hoffmann-hike",
  },
];
