import { navFromIa } from "@/content/ia";
import type { CollectionDef, DestinationId, NavItem, PageDef, Trip } from "@/lib/types";

export const destinations: {
  id: DestinationId;
  name: string;
  short: string;
  path: string;
  summary: string;
}[] = [
  {
    id: "yosemite",
    name: "Yosemite National Park",
    short: "Yosemite",
    path: "/yosemite-national-park-guide-service",
    summary: "Half Dome, the high country, valley day hikes, youth camps, and winter.",
  },
  {
    id: "olympic",
    name: "Olympic National Park",
    short: "Olympic",
    path: "/olympic-national-park-guide-service",
    summary: "Rainforest, wild coast, and alpine lakes — backpacks, day hikes, and camps.",
  },
  {
    id: "joshua-tree",
    name: "Joshua Tree National Park",
    short: "Joshua Tree",
    path: "/joshua-tree-national-park-guide-service",
    summary: "Desert backpacking, classic camping, and a winter youth camp.",
  },
  {
    id: "sequoia",
    name: "Sequoia & Kings Canyon",
    short: "Sequoia",
    path: "/sequoia-national-park-guide-service",
    summary: "An 8-day teen traverse of the high country, with private trips on request.",
  },
  {
    id: "lassen",
    name: "Lassen Volcanic National Park",
    short: "Lassen",
    path: "/lassen-volcanic-national-park-guide-service",
    summary: "Backpacking and summer camps, scheduled with the office.",
  },
];

const parkCopy: Record<DestinationId, string[]> = {
  yosemite: [
    "Yosemite is the park Lasting Adventures has guided since 1997. The catalog covers Half Dome Backpacks, high-country routes that skip the dome, private day hikes from the valley, Glacier Point, and Tioga Road, plus youth camps, winter snowshoe days, classic camping, and a lodge-based hiking week.",
    "Pick a trip below. Length, distance, difficulty, and price sit on every card, and the same facts follow you onto the trip page.",
  ],
  olympic: [
    "Olympic National Park holds three landscapes in one permit: the Pacific coast, temperate rainforest, and alpine lakes. Scheduled backpacks run from a 3-day Ozette loop to a 6-day Grand Valley traverse, with private day hikes, classic camping, and teen camps alongside them.",
  ],
  "joshua-tree": [
    "Joshua Tree trips are short and seasonal: a 4-day backpack, a 4-day camping and hiking base, and a 5-day youth camp over winter break. Desert miles are rocky and exposed, so read the difficulty before you request dates.",
  ],
  sequoia: [
    "The published Sequoia program is an 8-day teen backpack through the high country, including Alta Peak. Adult backpacking dates in Sequoia and Kings Canyon are arranged with the office rather than listed as set departures.",
  ],
  lassen: [
    "Lassen Volcanic backpacking trips and summer camps are part of the guide service, and current dates are confirmed by the office. Tell us who is coming and when you can travel, and we will match a route.",
  ],
};

function park(id: DestinationId, path: string, title: string, seoTitle: string, description: string, empty: string, extra?: (trip: Trip) => boolean): CollectionDef {
  return {
    path,
    title,
    seoTitle,
    description,
    kicker: "Destination",
    paragraphs: parkCopy[id],
    empty,
    match: (trip) => trip.destination === id && (extra ? extra(trip) : true),
  };
}

export const collections: CollectionDef[] = [
  park(
    "yosemite",
    "/yosemite-national-park-guide-service",
    "Yosemite National Park",
    "Yosemite Guided Trips, Day Hikes, and Youth Camps",
    "Guided Yosemite backpacking trips, day hikes, youth summer camps, winter tours, camping, and lodging.",
    "No Yosemite trips match this view.",
  ),
  park(
    "olympic",
    "/olympic-national-park-guide-service",
    "Olympic National Park",
    "Olympic National Park Guided Trips and Youth Camps",
    "Guided backpacking, day hikes, classic camping, and teen camps in Olympic National Park.",
    "No Olympic trips match this view.",
  ),
  park(
    "joshua-tree",
    "/joshua-tree-national-park-guide-service",
    "Joshua Tree National Park",
    "Joshua Tree Backpacking, Camping, and Youth Camps",
    "Guided Joshua Tree backpacking, classic camping, and a winter youth adventure.",
    "No Joshua Tree trips match this view.",
  ),
  park(
    "sequoia",
    "/sequoia-national-park-guide-service",
    "Sequoia & Kings Canyon",
    "Sequoia and Kings Canyon Guided Trips and Youth Camps",
    "Teen backpacking in Sequoia–Kings Canyon, with private dates arranged by the office.",
    "Published Sequoia departures are limited right now. Call the office and we will match a high-country route.",
  ),
  park(
    "lassen",
    "/lassen-volcanic-national-park-guide-service",
    "Lassen Volcanic National Park",
    "Lassen Volcanic Guided Trips and Summer Camps",
    "Backpacking trips and summer camps in Lassen Volcanic National Park, scheduled with the office.",
    "Lassen dates are set with the office. Call 1-800-513-8651 or send a trip request with your week.",
  ),
  {
    path: "/guided-backpacking-trips",
    title: "Backpacking trips",
    seoTitle: "Guided Backpacking Trips in Western National Parks",
    description: "Scheduled guided backpacking trips in Yosemite, Olympic, Joshua Tree, and beyond.",
    kicker: "Trip type",
    paragraphs: [
      "These are the scheduled backpacking routes. A private departure of any of them can be reserved for a family, a group of friends, or a company — use the trip request and say it is private.",
    ],
    empty: "No backpacking trips match.",
    match: (trip) => trip.type === "backpacking",
  },
  {
    path: "/yosemite-national-park-guide-service/backpacking-trips",
    title: "Yosemite backpacking",
    seoTitle: "Yosemite Backpacking Trips",
    description: "Guided Yosemite backpacking trips, with and without Half Dome.",
    kicker: "Backpacking",
    paragraphs: [
      "Half Dome routes are marked. The other trips stay in the high country, the Grand Canyon of the Tuolumne, or the quieter north side of the park. Difficulty and mileage are on each card so you can rule a route in or out before you open it.",
    ],
    empty: "No Yosemite backpacks match.",
    match: (trip) => trip.destination === "yosemite" && trip.type === "backpacking",
  },
  {
    path: "/olympic-national-park-guide-service/backpacking-trips",
    title: "Olympic backpacking",
    seoTitle: "Olympic National Park Backpacking Trips",
    description: "Guided backpacking trips on the Olympic coast, in the rainforest, and in the alpine lakes.",
    kicker: "Backpacking",
    paragraphs: ["Coast, rainforest, or high country. Each card shows days, miles, and difficulty before you commit to reading the route."],
    empty: "No Olympic backpacks match.",
    match: (trip) => trip.destination === "olympic" && trip.type === "backpacking",
  },
  {
    path: "/joshua-tree-national-park-guide-service/backpacking-trips",
    title: "Joshua Tree backpacking",
    seoTitle: "Joshua Tree Backpacking Trips",
    description: "Guided backpacking in Joshua Tree National Park.",
    kicker: "Backpacking",
    paragraphs: ["A 4-day desert backpack. Camping-based and youth dates are listed on the Joshua Tree destination page."],
    empty: "No Joshua Tree backpacks match.",
    match: (trip) => trip.destination === "joshua-tree" && trip.type === "backpacking",
  },
  {
    path: "/lassen-volcanic-national-park-guide-service/backpacking-trips",
    title: "Lassen backpacking",
    seoTitle: "Lassen Volcanic Backpacking Trips",
    description: "Guided backpacking in Lassen Volcanic National Park.",
    kicker: "Backpacking",
    paragraphs: ["Lassen backpacking dates are confirmed with the office."],
    empty: "Tell the office your dates and group size and we will match a Lassen backpack.",
    match: (trip) => trip.destination === "lassen" && trip.type === "backpacking",
  },
  {
    path: "/guided-day-hikes",
    title: "Day hikes",
    seoTitle: "Private Guided Day Hikes",
    description: "Private guided day hikes in Yosemite and Olympic National Parks.",
    kicker: "Trip type",
    paragraphs: [
      "Day hikes are private. You get a guide for your group, shaped to the landmark and the pace you want. Half Dome in a Day is the exception with a published per-person price. Every other hike is quoted for your party.",
    ],
    empty: "No day hikes match.",
    match: (trip) => trip.type === "day-hike",
  },
  {
    path: "/private-group-trips",
    title: "Private & group",
    seoTitle: "Private and Group Trips",
    description: "Private backpacking, camping, and group trips in Yosemite, Olympic, and Joshua Tree.",
    kicker: "Private trips",
    paragraphs: [
      "A scheduled backpack, camping trip, or lodge week can be reserved for your household, friends, or team. Dates depend on permits, campsites, and a guide being free.",
    ],
    empty: "No private trips match.",
    match: (trip) => trip.type === "backpacking" || trip.type === "camping" || trip.type === "lodging",
  },
  {
    path: "/yosemite-national-park-guide-service/day-hikes",
    title: "Yosemite day hikes",
    seoTitle: "Yosemite Guided Day Hikes",
    description: "Private guided day hikes in Yosemite Valley, from Glacier Point, and along Tioga Road.",
    kicker: "Day hikes",
    paragraphs: [
      "Start from the valley, from Glacier Point, or along Tioga Road. Open a starting area below, or scan the full list. Strenuous hikes, including Half Dome, are labeled so a first visit does not land on the wrong trail.",
    ],
    empty: "No Yosemite day hikes match.",
    match: (trip) => trip.destination === "yosemite" && trip.type === "day-hike",
  },
  {
    path: "/olympic-national-park-guide-service/day-hikes",
    title: "Olympic day hikes",
    seoTitle: "Olympic National Park Guided Day Hikes",
    description: "Private guided day hikes on the Olympic coast, at Hurricane Ridge, and in the Sol Duc valley.",
    kicker: "Day hikes",
    paragraphs: ["Tide pools, a coastal triangle, Hurricane Ridge, and rainforest loops. These are private days for your group."],
    empty: "No Olympic day hikes match.",
    match: (trip) => trip.destination === "olympic" && trip.type === "day-hike",
  },
  {
    path: "/yosemite-valley-day-hikes",
    title: "Day hikes from Yosemite Valley",
    seoTitle: "Yosemite Valley Guided Day Hikes",
    description: "Private day hikes that start in Yosemite Valley, including Half Dome, Yosemite Falls, and the Mist Trail.",
    kicker: "Day hikes",
    paragraphs: ["These hikes begin in Yosemite Valley. Half Dome in a Day is a full, strenuous summit day. The valley floor tour is the gentle end of the same list."],
    empty: "No valley day hikes match.",
    match: (trip) => trip.area === "valley",
  },
  {
    path: "/glacier-point-day-hikes",
    title: "Day hikes from Glacier Point",
    seoTitle: "Glacier Point Guided Day Hikes",
    description: "Private day hikes from Glacier Point, including Sentinel Dome, Taft Point, and the Panorama Trail.",
    kicker: "Day hikes",
    paragraphs: ["Glacier Point is the trailhead. One hike stays on the rim. The other descends the Panorama Trail toward the valley."],
    empty: "No Glacier Point day hikes match.",
    match: (trip) => trip.area === "glacier-point",
  },
  {
    path: "/tioga-road-yosemite-day-hikes",
    title: "Day hikes along Tioga Road",
    seoTitle: "Tioga Road Guided Day Hikes",
    description: "Private Yosemite day hikes along Tioga Road, including Clouds Rest, Tuolumne Meadows, and the sequoia groves.",
    kicker: "Day hikes",
    paragraphs: [
      "These hikes are the high-country day list: Clouds Rest, North Dome, Mount Hoffmann, Tuolumne Meadows, and the giant sequoias. Hetch Hetchy sits on the west side of the park and is included here because it is offered with the same seasonal window.",
    ],
    empty: "No Tioga Road day hikes match.",
    match: (trip) => trip.area === "tioga" || trip.area === "hetch-hetchy",
  },
  {
    path: "/outdoor-summer-camps",
    title: "Youth camps",
    seoTitle: "Outdoor Youth Summer Camps",
    description: "Backpacking summer camps and youth adventures in Yosemite, Olympic, Sequoia, and Joshua Tree.",
    kicker: "Youth",
    paragraphs: [
      "Youth camps run from a 6-day first backpack to a 20-day leadership expedition. Entering grades are printed on the card when the program states them. Grade levels refer to the school year participants will be entering in the fall following their summer adventure. Age requirements may also apply. Participants are grouped with campers of similar ages and developmental levels. Camps are the heart of the nonprofit: the guide service funds wilderness time for young people.",
    ],
    empty: "No youth camps match.",
    match: (trip) => trip.type === "youth-camp",
  },
  {
    path: "/yosemite-national-park-outdoor-summer-camps",
    title: "Yosemite youth camps",
    seoTitle: "Yosemite Youth Summer Camps",
    description: "Yosemite backpacking camps for kids and teens, from 6 days to a 20-day leadership expedition.",
    kicker: "Youth",
    paragraphs: ["Yosemite camps span a first backpack, high-country trips for experienced teens, a young women’s program, and a 20-day leadership expedition."],
    empty: "No Yosemite camps match.",
    match: (trip) => trip.destination === "yosemite" && trip.type === "youth-camp",
  },
  {
    path: "/olympic-national-park-outdoor-summer-camps",
    title: "Olympic youth camps",
    seoTitle: "Olympic National Park Youth Summer Camps",
    description: "Olympic backpacking camps for teens, including a young women’s program and a rainforest-to-glacier route.",
    kicker: "Youth",
    paragraphs: ["Olympic camps move through rainforest, alpine lakes, and the coast. Lengths run 6, 10, and 13 days."],
    empty: "No Olympic camps match.",
    match: (trip) => trip.destination === "olympic" && trip.type === "youth-camp",
  },
  {
    path: "/sequoia-national-park-outdoor-summer-camps",
    title: "Sequoia youth camps",
    seoTitle: "Sequoia Youth Summer Camps",
    description: "An 8-day Sequoia high-country backpacking camp for teens.",
    kicker: "Youth",
    paragraphs: ["One published Sequoia camp: 8 days in the high country for students entering grades 9–12."],
    empty: "No Sequoia camps match.",
    match: (trip) => trip.destination === "sequoia" && trip.type === "youth-camp",
  },
  {
    path: "/joshua-tree-national-park-winter-camps",
    title: "Joshua Tree youth camp",
    seoTitle: "Joshua Tree Winter Youth Camp",
    description: "A 5-day Joshua Tree youth backpacking camp over winter break.",
    kicker: "Youth",
    paragraphs: ["A winter-break backpacking camp in Joshua Tree for students entering grades 8–12. The desert backpack and camping trip for other groups are on the Joshua Tree page."],
    empty: "No Joshua Tree youth trips match.",
    match: (trip) => trip.destination === "joshua-tree" && trip.type === "youth-camp",
  },
  {
    path: "/lassen-volcanic-national-park-outdoor-summer-camps",
    title: "Lassen youth camps",
    seoTitle: "Lassen Volcanic Youth Summer Camps",
    description: "Youth summer camps in Lassen Volcanic National Park.",
    kicker: "Youth",
    paragraphs: ["Lassen youth camp dates are set with the office."],
    empty: "Call the office with the grade your camper will be entering and the weeks that work. We will match a Lassen session.",
    match: (trip) => trip.destination === "lassen" && trip.type === "youth-camp",
  },
  {
    path: "/outdoor-summer-camps/camps-by-age",
    title: "Camps by grade",
    seoTitle: "Youth Camps by Entering Grade",
    description: "Find a Lasting Adventures youth camp by the grade a student will be entering in the fall — first backpacks through teen leadership expeditions.",
    kicker: "Youth",
    paragraphs: [
      "Pick a camp by the entering grades printed on the card. Students entering grades 6–8 start on shorter routes; students entering grades 9–12 move into high-country and leadership trips. Young women’s programs are listed here alongside the mixed groups.",
      "Grade levels refer to the school year participants will be entering in the fall following their summer adventure. Age requirements may also apply. Participants are grouped with campers of similar ages and developmental levels.",
      "If you are not sure which camp fits, call the office with the grade your camper will be entering and the weeks that work.",
    ],
    empty: "No youth camps match.",
    match: (trip) => trip.type === "youth-camp",
  },
  {
    path: "/young-womens-summer-camps",
    title: "Young women’s camps",
    seoTitle: "Young Women's Summer Camps",
    description: "Backpacking camps for young women in Yosemite and Olympic National Parks.",
    kicker: "Youth",
    paragraphs: ["Young women’s programs in Yosemite and Olympic. The Yosemite program is offered as 6 or 13 days, for students entering grades 9–12."],
    empty: "No young women’s camps match.",
    match: (trip) => trip.audience.includes("women") && trip.type === "youth-camp",
  },
  {
    path: "/half-dome",
    title: "Half Dome",
    seoTitle: "Guided Half Dome Hikes and Backpacking Trips",
    description: "Guided ways up Half Dome: a one-day hike and multi-day backpacking routes from Glacier Point, Cathedral Lakes, and Tuolumne Meadows.",
    kicker: "Landmark",
    paragraphs: [
      "Half Dome is a granite dome at the east end of Yosemite Valley. Lasting Adventures guides it as a single strenuous day and as three backpacking routes that camp along the way. The backpack from Glacier Point is the most frequently booked.",
    ],
    empty: "No Half Dome trips match.",
    match: (trip) => trip.halfDome,
  },
  {
    path: "/yosemite-half-dome-backpacking-trips",
    title: "Half Dome backpacking",
    seoTitle: "Yosemite Half Dome Backpacking Trips",
    description: "Multi-day guided backpacking trips that summit Half Dome.",
    kicker: "Backpacking",
    paragraphs: ["Three backpacks summit Half Dome. They differ by trailhead and by how many days you have."],
    empty: "No Half Dome Backpacks match.",
    match: (trip) => trip.halfDome && trip.type === "backpacking",
  },
  {
    path: "/yosemite-national-park-guide-service/winter-adventures",
    title: "Yosemite winter",
    seoTitle: "Yosemite Winter Snowshoe and Hiking Tours",
    description: "Guided winter days and an overnight snowshoe in Yosemite.",
    kicker: "Winter",
    paragraphs: ["Winter trips are snowshoe days and one overnight. The valley tour is the gentlest. The overnight and Badger Pass route ask more of your legs."],
    empty: "No winter trips match.",
    match: (trip) => trip.type === "winter",
  },
  {
    path: "/family-adventures",
    title: "Family adventures",
    seoTitle: "Family Hiking, Camping, and First Backpacking Trips",
    description: "Trips that work for families: easier day hikes, classic camping, lodge-based hiking, and introductory youth camps.",
    kicker: "Who it’s for",
    paragraphs: [
      "This list keeps the strenuous summits out. It is camping and lodge bases, easier and moderate day hikes, and the introductory youth camps. A private version of a longer backpack is still possible — say so on the request form.",
    ],
    empty: "No family trips match.",
    match: (trip) => trip.audience.includes("families"),
  },
  {
    path: "/womens-adventures",
    title: "Women's Adventures",
    seoTitle: "Women's Adventures: All-Female Guided Trips",
    description: "Women's adventures led by female guides, with all-female backpacking and hiking itineraries at customizable difficulty across Yosemite and beyond.",
    kicker: "Who it’s for",
    paragraphs: [
      "At Lasting Adventures, we believe that the great outdoors is for everyone, and we are excited to offer an exclusive space for women who seek the camaraderie and empowerment that comes with shared outdoor experiences. Our Women-Only Backpacking and Hiking Trips are designed to create lasting memories, forge connections, and celebrate the strength and spirit of adventurous women.",
      "Our women-only trips are more than just outdoor adventures; they are a celebration of strength, resilience, and the unyielding spirit of women. Join us to connect with like-minded individuals, build lasting friendships, and experience the transformative power of nature.",
    ],
    empty: "No women’s adventures match.",
    match: (trip) =>
      [
        "/yosemite-national-park-guide-service/backpacking-trips/yosemite-yoga-retreat",
        "/yosemite-national-park-guide-service/backpacking-trips/glacier-point-to-half-dome",
        "/olympic-national-park-guide-service/backpacking-trips/hoh-rainforest-and-the-blue-glacier",
        "/yosemite-national-park-guide-service/backpacking-trips/yosemite-icons-backpacking",
        "/yosemite-national-park-guide-service/backpacking-trips/may-lake-to-snow-creek",
        "/olympic-national-park-guide-service/backpacking-trips/north-coast-backpack-trip",
        "/yosemite-national-park-classic-camping/yosemite-classic-camping-hiking",
        "/olympic-national-park-guide-service/backpacking-trips/enchanted-valley",
        "/joshua-tree-national-park-guide-service/camping-trips/joshua-tree-4-day-classic-camping",
      ].includes(trip.path),
  },
  {
    path: "/outdoor-education-programs",
    title: "Schools and groups",
    seoTitle: "School and Outdoor Education Programs",
    description: "Youth backpacking camps and custom outdoor education trips for schools and groups.",
    kicker: "Groups",
    paragraphs: ["Schools and youth groups usually start from the camp catalog, then adjust dates and focus with the office. Scout trips use the same programs."],
    empty: "No group programs match.",
    match: (trip) => trip.type === "youth-camp",
  },
  {
    path: "/outdoor-education-programs/backpacking-trips",
    title: "Backpacking for groups",
    seoTitle: "Group Backpacking Trips",
    description: "Scheduled backpacking routes that schools and groups can join or reserve privately.",
    kicker: "Groups",
    paragraphs: ["Any of these routes can be a private group departure. Tell us the ages, the dates, and whether you need a camp-style program or an adult trip."],
    empty: "No backpacking trips match.",
    match: (trip) => trip.type === "backpacking" || trip.type === "youth-camp",
  },
  {
    path: "/outdoor-education-programs/camping-and-lodging-trips",
    title: "Camping and lodging for groups",
    seoTitle: "Group Camping and Lodging Trips",
    description: "Classic camping and lodge-based hiking for groups that want a bed or a campground at night.",
    kicker: "Groups",
    paragraphs: ["These trips hike by day and sleep in a campground or a lodge. They are the right shape for groups that are not ready to carry a backpack."],
    empty: "No camping or lodging trips match.",
    match: (trip) => trip.type === "camping" || trip.type === "lodging",
  },
  {
    path: "/outdoor-summer-camps/boy-girl-scout-trips",
    title: "Scout trips",
    seoTitle: "Scout Backpacking Trips",
    description: "Youth backpacking programs that scout groups can join.",
    kicker: "Groups",
    paragraphs: ["Scout groups use the youth camp catalog. Email the office with the unit, the entering grades, and the weeks you have in mind."],
    empty: "No scout-ready programs match.",
    match: (trip) => trip.type === "youth-camp",
  },
];

const migration =
  "The longer version of this page is still moving over from the current site. For a trip you are booking now, call 1-800-513-8651 and the office will send the current guide.";

export const pages: PageDef[] = [
  {
    path: "/parks",
    title: "National parks",
    seoTitle: "National Parks We Guide",
    description: "Guided trips in Yosemite, Olympic, Joshua Tree, Sequoia and Kings Canyon, and Lassen Volcanic National Parks.",
    template: "article",
    kicker: "Parks",
    blocks: [
      {
        type: "paragraph",
        text: "Lasting Adventures guides backpacking trips, day hikes, and youth camps in five national parks. Each park has its own page, with the country, the kinds of trips, and the catalog for that park.",
      },
      {
        type: "paragraph",
        text: "Yosemite is the park the guide service has run since 1997. Olympic, Joshua Tree, Sequoia and Kings Canyon, and Lassen Volcanic sit alongside it, each with its own season and its own trails.",
      },
    ],
  },
  {
    path: "/about-lasting-adventures",
    title: "About Lasting Adventures",
    seoTitle: "About Lasting Adventures",
    description: "A 501(c)(3) national park guide service based in Groveland, California, guiding trips since 1997.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "Lasting Adventures, Inc. is a 501(c)(3) public benefit nonprofit founded in 1997 and based in Groveland, California. Guides lead backpacking trips, day hikes, and youth camps in Yosemite, Olympic, Joshua Tree, Sequoia–Kings Canyon, and Lassen Volcanic National Parks.",
      },
      {
        type: "paragraph",
        text: "The guide service is how the organization pays for its youth work. Trips introduce people to wild places, teach responsible recreation, and give young people time outside that many of them would not otherwise get.",
      },
      {
        type: "heading",
        text: "On this site",
      },
      {
        type: "links",
        items: [
          { href: "/about-lasting-adventures/our-mission/", label: "Mission" },
          { href: "/about-lasting-adventures/meet-our-team/", label: "Team" },
          { href: "/about-lasting-adventures/adventure-based-programming/", label: "Adventure-based programming" },
          { href: "/about-lasting-adventures/top-rated-backpacking-guide-service-reviews/", label: "Reviews" },
          { href: "/about-lasting-adventures/lasting-adventures-employment/", label: "Employment" },
          { href: "/about-lasting-adventures/partners-in-adventure-sponsors/", label: "Partners" },
          { href: "/about-lasting-adventures/non-profit-programs-causes-we-support/", label: "Support the nonprofit" },
          { href: "/about-lasting-adventures/contact/", label: "Contact" },
        ],
      },
    ],
  },
  {
    path: "/about-lasting-adventures/our-mission",
    title: "Our mission",
    seoTitle: "Our Mission",
    description: "Environmental stewardship, responsible recreation, and personal growth through wilderness trips.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "The mission is to foster environmental stewardship, teach responsible recreation, and give people — especially youth, families, and communities with less access to wild land — a real stretch of time in national parks.",
      },
      {
        type: "paragraph",
        text: "That shows up as guided trips with Leave No Trace practice built into the day, and as summer camps where education and the fun of being outside are given the same weight.",
      },
    ],
  },
  {
    path: "/about-lasting-adventures/meet-our-team",
    title: "Our team",
    seoTitle: "Meet the Lasting Adventures Team",
    description: "Guides and staff behind Lasting Adventures. Full profiles are moving onto this page.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "Guides, camp staff, and the Groveland office run the season. Individual profiles and photos are part of the content still moving onto this site, and they will keep the same kind of introduction the current site already publishes.",
      },
      { type: "note", text: migration },
      {
        type: "links",
        items: [
          { href: "/about-lasting-adventures/lasting-adventures-employment/", label: "Work a season" },
          { href: "/about-lasting-adventures/contact/", label: "Contact the office" },
        ],
      },
    ],
  },
  {
    path: "/about-lasting-adventures/lasting-adventures-employment",
    title: "Employment",
    seoTitle: "Backpacking Guide Jobs & Hiring",
    description: "Open backpacking guide jobs at Lasting Adventures. Applications are reviewed until every position is filled.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "Lasting Adventures hires guides and camp staff for the summer season and for scheduled trips. Email the office with your outdoor experience, relevant certifications, and the parks you want to work in.",
      },
      {
        type: "list",
        items: [
          "Where you have guided or instructed, and for which ages",
          "Wilderness First Responder or equivalent medical training, if you hold it",
          "The months you are available",
        ],
      },
      { type: "note", text: "Applications go to Staff@LastingAdventures.org until the content studio accepts them directly." },
    ],
  },
  {
    path: "/about-lasting-adventures/adventure-based-programming",
    title: "Adventure-based programming",
    seoTitle: "Adventure-Based Programming",
    description: "How Lasting Adventures uses extended wilderness trips as the setting for youth programs.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "Youth trips are built as adventure-based programs: several days on a route, a small group, and guides who teach camp craft, travel skills, and how to take care of the place you are walking through. The park is the classroom. The itinerary is the structure.",
      },
      {
        type: "paragraph",
        text: "Programs range from a first backpack to a 20-day leadership expedition where teens plan and guide. Entering grades and previous experience are listed on each camp.",
      },
      {
        type: "links",
        items: [
          { href: "/outdoor-summer-camps/safety-and-supervision/", label: "Safety and supervision" },
          { href: "/outdoor-summer-camps/", label: "Browse youth camps" },
        ],
      },
    ],
  },
  {
    path: "/outdoor-summer-camps/safety-and-supervision",
    title: "Safety and supervision",
    seoTitle: "Youth Camp Safety and Supervision",
    description: "How Lasting Adventures staffs, ratios, medical training, and supervises youth on national park backpacking camps.",
    template: "article",
    kicker: "Youth",
    blocks: [
      {
        type: "paragraph",
        text: "Parents asking about youth camps usually want the same facts: who is with their camper, what medical training the staff holds, how groups stay together on trail, and how the office communicates before and after the trip.",
      },
      {
        type: "heading",
        text: "Who is on the trip",
      },
      {
        type: "paragraph",
        text: "Camps run as small groups with Lasting Adventures guides. Ratios, entering grades, and previous experience are listed on each camp page. Guides teach camp craft, travel skills, and Leave No Trace as part of the itinerary — the park is the classroom.",
      },
      {
        type: "heading",
        text: "Training and medical readiness",
      },
      {
        type: "paragraph",
        text: "Field staff carry wilderness medical training appropriate to the route. Satellite messengers and park protocols sit behind the day-to-day decisions on trail. The office reviews medical forms before departure and keeps an emergency contact plan for every session.",
      },
      {
        type: "heading",
        text: "What you receive",
      },
      {
        type: "list",
        items: [
          "Clear packing lists and meeting-point instructions before the start date",
          "Guides who stay with the group for the full itinerary",
          "Photo and journal follow-up on many teen programs after the trip",
        ],
      },
      {
        type: "links",
        items: [
          { href: "/outdoor-summer-camps/", label: "Browse youth camps" },
          { href: "/outdoor-summer-camps/camps-by-age/", label: "Camps by grade" },
          { href: "/about-lasting-adventures/adventure-based-programming/", label: "Adventure-based programming" },
          { href: "/resources/faq/", label: "FAQs" },
        ],
      },
    ],
  },
  {
    path: "/about-lasting-adventures/top-rated-backpacking-guide-service-reviews",
    title: "Reviews",
    seoTitle: "Lasting Adventures Reviews",
    description: "Travelers’ Choice on Tripadvisor, 2012–2024, with more than 1,500 five-star reviews.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "Lasting Adventures has been a Travelers’ Choice operator on Tripadvisor from 2012 through 2024, with more than 1,500 five-star reviews. Reviews will be quoted here from the source, not rewritten.",
      },
      { type: "note", text: migration },
    ],
  },
  {
    path: "/about-lasting-adventures/partners-in-adventure-sponsors",
    title: "Partners in Adventure",
    seoTitle: "Partners in Adventure",
    description: "Sponsors and partners of Lasting Adventures.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "Partners help put youth in the parks and keep the guide service equipped. Sponsor names and the ways they contribute will be published from the office’s records.",
      },
      { type: "note", text: "To talk about a partnership, email Staff@LastingAdventures.org." },
    ],
  },
  {
    path: "/about-lasting-adventures/non-profit-programs-causes-we-support",
    title: "Support the nonprofit",
    seoTitle: "Support Lasting Adventures",
    description: "Lasting Adventures is a 501(c)(3). Donations support youth access to national parks.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "Lasting Adventures, Inc. is a 501(c)(3). Gifts support youth programs and access to national parks. The office can tell you what a gift is used for and how to send it.",
      },
      { type: "note", text: "Email Staff@LastingAdventures.org or call 1-800-513-8651 before this page accepts gifts directly." },
    ],
  },
  {
    path: "/about-lasting-adventures/contact",
    title: "Contact",
    seoTitle: "Contact Lasting Adventures",
    description: "Call, email, or write Lasting Adventures in Groveland, California.",
    template: "contact",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "The office answers the phone, books trips, and sends packing lists and meeting plans. A trip request on this site opens an email to the staff inbox with the trip you were looking at already filled in.",
      },
    ],
  },
  {
    path: "/about-lasting-adventures/privacy-policy",
    title: "Privacy policy",
    seoTitle: "Privacy Policy",
    description: "How Lasting Adventures handles personal information.",
    template: "article",
    kicker: "Policy",
    blocks: [
      {
        type: "paragraph",
        text: "The privacy policy that applies today is the one published on the current Lasting Adventures site. Its full text will be placed on this page unchanged before this site replaces that one. This page does not invent new terms.",
      },
    ],
  },
  {
    path: "/privacy-policy",
    title: "Privacy policy",
    seoTitle: "Privacy Policy",
    description: "How Lasting Adventures handles personal information.",
    template: "article",
    kicker: "Policy",
    blocks: [
      {
        type: "paragraph",
        text: "The privacy policy that applies today is the one published on the current Lasting Adventures site. Its full text will be placed on this page unchanged before this site replaces that one.",
      },
      {
        type: "links",
        items: [{ href: "/about-lasting-adventures/privacy-policy/", label: "Privacy policy" }],
      },
    ],
  },
  {
    path: "/about-lasting-adventures/terms-of-service",
    title: "Terms of service",
    seoTitle: "Terms of Service",
    description: "Terms that govern booking a trip with Lasting Adventures.",
    template: "article",
    kicker: "Policy",
    blocks: [
      {
        type: "paragraph",
        text: "Booking terms, including the 48-hour refund, lifetime credit, and date-change windows described on each trip, are part of a longer terms document. That document will be published here verbatim from the current site. Until then, the office will send the terms that apply to your trip when you book.",
      },
    ],
  },
  {
    path: "/about-lasting-adventures/cookie-policy",
    title: "Cookie policy",
    seoTitle: "Cookie Policy",
    description: "How this website uses cookies.",
    template: "article",
    kicker: "Policy",
    blocks: [
      {
        type: "paragraph",
        text: "The cookie policy will be published here verbatim from the current site before launch. This preview does not set advertising cookies.",
      },
    ],
  },
  {
    path: "/resources",
    title: "Resources",
    seoTitle: "Trip Planning Resources",
    description: "Difficulty, packing, meeting places, transportation, and policies for Lasting Adventures trips.",
    template: "directory",
    kicker: "Plan",
    blocks: [
      {
        type: "paragraph",
        text: "Use these guides after you have a trip in mind. The facts that decide whether a trip fits — days, miles, difficulty, price, entering grades — live on the trip card. These pages cover how to prepare and how to get there.",
      },
    ],
  },
  {
    path: "/resources/difficulty-levels",
    title: "Difficulty levels",
    seoTitle: "Trip Difficulty Levels",
    description: "How Lasting Adventures describes easy through strenuous trips, and which trips sit at each level.",
    template: "difficulty",
    kicker: "Resources",
    blocks: [
      {
        type: "paragraph",
        text: "Difficulty is about the walking, not about whether you are welcome. A strenuous day can be the right trip for someone who trains for it, and the wrong one for a first visit. The labels below are the same ones printed on the trip cards.",
      },
    ],
  },
  {
    path: "/resources/faq",
    title: "FAQs",
    seoTitle: "Frequently Asked Questions",
    description: "Booking, cancellation, private trips, and how to choose a Lasting Adventures program.",
    template: "faq",
    kicker: "FAQs",
    blocks: [
      {
        type: "paragraph",
        text: "Short answers to the questions that come up before a deposit. If yours is not here, call the office — a person in Groveland answers.",
      },
    ],
    faqs: [
      {
        question: "How do I book?",
        answer:
          "Open the trip, then request dates or call 1-800-513-8651. The request opens an email to Staff@LastingAdventures.org with the trip name filled in. The office confirms whether the date is running and what the next step is.",
      },
      {
        question: "Can I cancel?",
        answer:
          "Yes. Cancel within 48 hours of booking for a full refund. Cancel up to 30 days before the trip for a transferable lifetime credit. Date changes are free when made at least 30 days before both the old date and the new one.",
      },
      {
        question: "Are day hikes private?",
        answer:
          "Yes. Day hikes are guided for your group and quoted for the party, except Half Dome in a Day, which has a published per-person price. Backpacking trips are scheduled departures you can also reserve privately.",
      },
      {
        question: "How do I choose a trip?",
        answer:
          "Filter by park, length, difficulty, and who is going. The card shows days, miles, level, and price in the same places on every trip, so you can compare without opening ten pages.",
      },
      {
        question: "When are dates confirmed?",
        answer:
          "Departures stay tentative until they are confirmed about 23–24 weeks in advance. Ask the office which of your date options are already firm.",
      },
      {
        question: "Do you run trips for schools and scouts?",
        answer:
          "Yes. Youth camps are the usual starting point, and any backpacking route can be reserved for a group. Write the office with ages, group size, and the weeks you have.",
      },
    ],
  },
  {
    path: "/resources/equipment-lists",
    title: "Gear & packing",
    seoTitle: "Gear & Packing",
    description: "What to pack for a Lasting Adventures backpack, day hike, camp, or winter trip.",
    template: "article",
    kicker: "Resources",
    blocks: [
      {
        type: "paragraph",
        text: "Packing lists differ by trip type. A day hike, a summer backpack, a youth camp, and a winter snowshoe do not share one list. The office sends the list that matches your confirmation.",
      },
      {
        type: "list",
        items: [
          "Backpacking: shelter, sleep system, pack, layers, and the food plan your guide sets",
          "Day hike: footwear, layers, water, and sun or rain protection for that park",
          "Youth camp: the camp list, which is sized for teens and first-time backpackers",
          "Winter: insulation, traction, and the snowshoe setup the guide specifies",
        ],
      },
      { type: "note", text: migration },
    ],
  },
  {
    path: "/resources/guide-approved-backpacking-gear",
    title: "Gear we use",
    seoTitle: "Guide-Approved Backpacking Gear",
    description: "Gear Lasting Adventures guides use and recommend.",
    template: "article",
    kicker: "Resources",
    blocks: [
      {
        type: "paragraph",
        text: "Guides keep a short list of packs, shelters, and layers they actually take into these parks. That list will be published here with the products named, rather than as a generic shopping page.",
      },
      { type: "note", text: migration },
    ],
  },
  {
    path: "/resources/frequent-meeting-locations",
    title: "Meeting locations",
    seoTitle: "Trip Meeting Locations",
    description: "Where Lasting Adventures trips meet in Yosemite, Olympic, and the other parks.",
    template: "article",
    kicker: "Resources",
    blocks: [
      {
        type: "paragraph",
        text: "Each trip has a meeting point and a time on the confirmation. Yosemite Valley departures often use a numbered shuttle stop. High-country and Olympic trips meet at a trailhead or a lodge the guide names. Do not drive to a trailhead until that note is in your email.",
      },
      { type: "note", text: migration },
    ],
  },
  {
    path: "/resources/forms",
    title: "Forms",
    seoTitle: "Participant Forms",
    description: "Forms participants complete after booking a Lasting Adventures trip.",
    template: "article",
    kicker: "Resources",
    blocks: [
      {
        type: "paragraph",
        text: "After you book, the office sends the participant forms for your program: medical information, acknowledgements, and anything a youth camp requires from a parent. Those files will live here once the content studio is in place.",
      },
      { type: "note", text: migration },
    ],
  },
  {
    path: "/resources/payment-options",
    title: "Payment",
    seoTitle: "Payment Options",
    description: "How to pay for a Lasting Adventures trip.",
    template: "article",
    kicker: "Resources",
    blocks: [
      {
        type: "paragraph",
        text: "The office takes payment when a date is confirmed. Ask them which methods they are using this season, and ask about scholarships if cost is the reason a young person would miss a camp.",
      },
    ],
  },
  {
    path: "/resources/gift-certificates",
    title: "Gift certificates",
    seoTitle: "Gift Certificates",
    description: "Give a Lasting Adventures trip as a gift.",
    template: "article",
    kicker: "Resources",
    blocks: [
      {
        type: "paragraph",
        text: "Gift certificates can be used on any program. Email or call the office with the amount and how you want it delivered. Certificates will be issued from this site once payments are connected.",
      },
    ],
  },
  {
    path: "/resources/waitlist-instructions",
    title: "Waitlist",
    seoTitle: "Waitlist Instructions",
    description: "How the Lasting Adventures trip waitlist works.",
    template: "article",
    kicker: "Resources",
    blocks: [
      {
        type: "paragraph",
        text: "If a departure is full, ask the office to add you to the waitlist for that date. You will be contacted in order if a seat opens. Do not book a second trip expecting to sort it out later — tell the office what you actually want.",
      },
    ],
  },
  {
    path: "/resources/coupon-terms-conditions",
    title: "Coupon terms",
    seoTitle: "Coupon Terms and Conditions",
    description: "Terms for Lasting Adventures promotional coupons.",
    template: "article",
    kicker: "Resources",
    blocks: [
      {
        type: "paragraph",
        text: "Coupons apply only to the offer the office publishes, with the dates and trip types named on that offer. A code you have seen before may have expired. Current deals are confirmed by the office.",
      },
      { type: "links", items: [{ href: "/adventure-deals/", label: "Adventure deals" }] },
    ],
  },
  {
    path: "/resources/permits",
    title: "Permits",
    seoTitle: "National Park Permits and Reservations",
    description: "How wilderness permits, Half Dome permits, and park entrance reservations work on a Lasting Adventures trip.",
    template: "article",
    kicker: "Plan",
    blocks: [
      {
        type: "paragraph",
        text: "Wilderness permits, Half Dome permits, and park entrance reservations are issued by the National Park Service, not by this website. On a guided trip, Lasting Adventures handles the permits that belong with the itinerary. You still follow any entrance or vehicle rules the park publishes for the day you arrive.",
      },
      {
        type: "heading",
        text: "What the office handles",
      },
      {
        type: "list",
        items: [
          "Wilderness permits for the scheduled backpacking routes we guide",
          "Half Dome permits when the trip includes the cables",
          "Group sizes and dates that match the park’s permit window",
        ],
      },
      {
        type: "heading",
        text: "What you should check",
      },
      {
        type: "paragraph",
        text: "Road status, temporary closures, and day-use or entrance reservations change by season. Read the NPS page for the park you are entering, then use your Lasting Adventures confirmation for the meeting point and start time.",
      },
      {
        type: "links",
        items: [
          { href: "/resources/faq/", label: "Trip FAQs" },
          { href: "/resources/frequent-meeting-locations/", label: "Meeting locations" },
          { href: "/half-dome/", label: "Half Dome trips" },
        ],
      },
    ],
  },
  {
    path: "/adventure-deals",
    title: "Adventure deals",
    seoTitle: "Adventure Deals and Coupons",
    description: "Current Lasting Adventures discounts, confirmed by the office.",
    template: "article",
    kicker: "Deals",
    blocks: [
      {
        type: "paragraph",
        text: "Seasonal discounts have run as high as 25% off selected trips. This page will list a code only when it has a real end date and the trips it applies to. Until those offers are entered, the office will tell you what is live.",
      },
      { type: "note", text: "Call 1-800-513-8651 and ask what is discounted this month." },
    ],
  },
  {
    path: "/blog",
    title: "Blogs",
    seoTitle: "Blogs | Lasting Adventures",
    description: "Park guides, trip reports, and notes from Lasting Adventures guides.",
    template: "article",
    blocks: [
      {
        type: "paragraph",
        text: "Trip reports and park guides from Lasting Adventures guides: Half Dome, packing, seasons, and life on a youth trail.",
      },
    ],
  },
  {
    path: "/trip-request-form",
    title: "Request a trip",
    seoTitle: "Request a Trip",
    description: "Tell Lasting Adventures which trip you want and the dates that work.",
    template: "request",
    kicker: "Book",
    blocks: [
      {
        type: "paragraph",
        text: "Send the office a few date options, the size of your group, and the trip you were looking at. This form opens an email to the staff inbox. It does not take a deposit.",
      },
    ],
  },
  {
    path: "/yosemite-national-park-guide-service/private-backpacking-trips",
    title: "Private backpacking",
    seoTitle: "Private Yosemite Backpacking Trips",
    description: "Reserve a guided Yosemite backpacking route for your own group.",
    template: "article",
    kicker: "Private trips",
    blocks: [
      {
        type: "paragraph",
        text: "Any scheduled backpacking route can be reserved for your household or friends. You get the same itinerary and a guide, with the date chosen around your group. Private and group trips are gathered on one page, then the office confirms the week.",
      },
      {
        type: "links",
        items: [
          { href: "/private-group-trips/", label: "Private and group trips" },
          { href: "/yosemite-national-park-guide-service/backpacking-trips/", label: "Yosemite backpacking routes" },
          { href: "/trip-request-form/", label: "Request dates" },
        ],
      },
    ],
  },
  {
    path: "/yosemite-national-park-guide-service/corporate-retreats-group-adventures",
    title: "Corporate and group trips",
    seoTitle: "Corporate Retreats and Group Adventures",
    description: "Private guided trips for companies, teams, and other adult groups.",
    template: "article",
    kicker: "Groups",
    blocks: [
      {
        type: "paragraph",
        text: "Companies and other adult groups book a private version of a backpacking route, a camping base, or a lodge week. Tell the office the group size, the shape of the days you want, and whether anyone is new to hiking.",
      },
      {
        type: "links",
        items: [
          { href: "/guided-backpacking-trips/", label: "Backpacking routes" },
          { href: "/outdoor-education-programs/camping-and-lodging-trips/", label: "Camping and lodging" },
          { href: "/trip-request-form/", label: "Request dates" },
        ],
      },
    ],
  },
  {
    path: "/yosemite-landmarks",
    title: "Yosemite landmarks",
    seoTitle: "Yosemite Landmarks",
    description: "Half Dome, El Capitan, Glacier Point, the falls, Tuolumne, and the sequoia groves — and the trips that visit them.",
    template: "directory",
    kicker: "Yosemite",
    blocks: [
      {
        type: "paragraph",
        text: "Landmarks are a way to pick a trip when you know the place and not the itinerary. Each page points at the guided trips that actually go there.",
      },
    ],
  },
  {
    path: "/yosemite-landmarks/half-dome",
    title: "Half Dome",
    seoTitle: "Half Dome",
    description: "Guided trips that summit Half Dome.",
    template: "article",
    kicker: "Landmark",
    blocks: [
      {
        type: "paragraph",
        text: "Half Dome rises at the east end of Yosemite Valley. Guided options are a one-day hike and three backpacks that camp on the way.",
      },
      { type: "links", items: [{ href: "/half-dome/", label: "All Half Dome trips" }] },
    ],
  },
  {
    path: "/yosemite-landmarks/el-capitan",
    title: "El Capitan",
    seoTitle: "El Capitan",
    description: "A guided day hike to El Capitan.",
    template: "article",
    kicker: "Landmark",
    blocks: [
      {
        type: "paragraph",
        text: "El Capitan is the granite wall on the west side of Yosemite Valley. The guided visit is a day hike, not a climb.",
      },
      { type: "links", items: [{ href: "/yosemite-national-park-guide-service/day-hikes/el-capitan-day-hike/", label: "El Capitan day hike" }] },
    ],
  },
  {
    path: "/yosemite-landmarks/glacier-point",
    title: "Glacier Point",
    seoTitle: "Glacier Point",
    description: "Trips that start or end at Glacier Point.",
    template: "article",
    kicker: "Landmark",
    blocks: [
      {
        type: "paragraph",
        text: "Glacier Point is the rim viewpoint above Yosemite Valley. It is the start of the most booked Half Dome backpack and of two private day hikes.",
      },
      { type: "links", items: [{ href: "/glacier-point-day-hikes/", label: "Day hikes from Glacier Point" }, { href: "/yosemite-national-park-guide-service/backpacking-trips/glacier-point-to-half-dome/", label: "Glacier Point to Half Dome" }] },
    ],
  },
  {
    path: "/yosemite-landmarks/yosemite-falls",
    title: "Yosemite Falls",
    seoTitle: "Yosemite Falls",
    description: "A guided day hike to Yosemite Falls.",
    template: "article",
    kicker: "Landmark",
    blocks: [
      {
        type: "paragraph",
        text: "Yosemite Falls drops from the north rim of the valley. The guided trip is a strenuous day hike.",
      },
      { type: "links", items: [{ href: "/yosemite-national-park-guide-service/day-hikes/yosemite-falls-day-hike/", label: "Yosemite Falls day hike" }] },
    ],
  },
  {
    path: "/yosemite-landmarks/grand-canyon-of-the-tuolumne",
    title: "Grand Canyon of the Tuolumne",
    seoTitle: "Grand Canyon of the Tuolumne",
    description: "A five-day guided backpack through the Grand Canyon of the Tuolumne.",
    template: "article",
    kicker: "Landmark",
    blocks: [
      {
        type: "paragraph",
        text: "The Grand Canyon of the Tuolumne is the deep canyon of the Tuolumne River in northern Yosemite. The guided trip is a strenuous 5-day backpack.",
      },
      { type: "links", items: [{ href: "/yosemite-national-park-guide-service/backpacking-trips/grand-canyon-of-the-tuolumne/", label: "Grand Canyon of the Tuolumne" }] },
    ],
  },
  {
    path: "/yosemite-landmarks/giant-sequoia-groves",
    title: "Giant sequoia groves",
    seoTitle: "Giant Sequoia Groves",
    description: "Guided hikes and a winter snowshoe among Yosemite’s giant sequoias.",
    template: "article",
    kicker: "Landmark",
    blocks: [
      {
        type: "paragraph",
        text: "Yosemite’s sequoia groves can be a summer day hike or a winter hike and snowshoe. Both are guided.",
      },
      {
        type: "links",
        items: [
          { href: "/yosemite-national-park-guide-service/day-hikes/giant-sequoia-grove-hike/", label: "Summer day hike" },
          { href: "/yosemite-national-park-winter-adventures/giant-sequoia-grove-hike-snowshoe/", label: "Winter hike and snowshoe" },
        ],
      },
    ],
  },
  {
    path: "/yosemite-landmarks/tuolumne-meadows",
    title: "Tuolumne Meadows",
    seoTitle: "Tuolumne Meadows",
    description: "Guided trips that start in Tuolumne Meadows.",
    template: "article",
    kicker: "Landmark",
    blocks: [
      {
        type: "paragraph",
        text: "Tuolumne Meadows is the high-country hub along Tioga Road. It is the start of a Half Dome backpack and of a gentler guided day.",
      },
      {
        type: "links",
        items: [
          { href: "/yosemite-national-park-guide-service/backpacking-trips/tuolumne-meadows-to-half-dome/", label: "Tuolumne Meadows to Half Dome" },
          { href: "/yosemite-national-park-guide-service/day-hikes/tuolumne-meadows-tour/", label: "Tuolumne Meadows day tour" },
        ],
      },
    ],
  },
];

const parkResources: { path: string; title: string; seoTitle: string; text: string }[] = [
  {
    path: "/resources/yosemite-transportation",
    title: "Getting to Yosemite",
    seoTitle: "Yosemite Transportation",
    text: "Most Yosemite trips meet inside the park, not at the Groveland office. Your confirmation names the stop or trailhead. Check the National Park Service for entrance reservations and road openings, especially Tioga Road, before you drive.",
  },
  {
    path: "/resources/yosemite-adventure-shuttle",
    title: "Yosemite adventure shuttle",
    seoTitle: "Yosemite Adventure Shuttle",
    text: "Some trips include a shuttle to the trailhead. The meeting time and stop number are on your confirmation. If you are arriving without a car, tell the office when you request the trip.",
  },
  {
    path: "/resources/yosemite-lodging",
    title: "Yosemite lodging",
    seoTitle: "Yosemite Lodging",
    text: "The lodge-based hiking package uses Rush Creek Lodge. Other trips camp or stay in the backcountry. If you need a room the night before a valley meeting, ask the office which gateway towns they suggest that season.",
  },
  {
    path: "/resources/yosemite-weather",
    title: "Yosemite weather",
    seoTitle: "Yosemite Weather",
    text: "Valley days, Tioga Road days, and winter trips are different climates. Pack for the trip you booked, not for the forecast in a gateway town. The guide will update you if a road or pass changes the plan.",
  },
  {
    path: "/resources/olympic-transportation",
    title: "Getting to Olympic",
    seoTitle: "Olympic National Park Transportation",
    text: "Olympic trips meet on the peninsula — the coast, a rainforest trailhead, or Hurricane Ridge — as named on your confirmation. Seattle is the usual airport. Ask the office how much driving the meeting point adds.",
  },
  {
    path: "/resources/olympic-adventure-shuttle",
    title: "Olympic adventure shuttle",
    seoTitle: "Olympic Adventure Shuttle",
    text: "Trailhead shuttles, when a trip uses one, are described on your confirmation. Flag a car-free arrival when you request dates.",
  },
  {
    path: "/resources/olympic-lodging",
    title: "Olympic lodging",
    seoTitle: "Olympic Lodging",
    text: "Backpacking trips sleep in the backcountry. Classic camping uses campgrounds. Ask the office where to stay the night before if you are flying in.",
  },
  {
    path: "/resources/olympic-weather",
    title: "Olympic weather",
    seoTitle: "Olympic Weather",
    text: "The coast, the Hoh rainforest, and the alpine lakes can each be wet on a day the others are not. Pack the layers your packing list names, including rain, even in midsummer.",
  },
  {
    path: "/resources/joshua-tree-transportation",
    title: "Getting to Joshua Tree",
    seoTitle: "Joshua Tree Transportation",
    text: "Joshua Tree trips meet in or beside the park. Palm Springs is the usual airport. The confirmation names the exact point.",
  },
  {
    path: "/resources/joshua-tree-adventure-shuttle",
    title: "Joshua Tree adventure shuttle",
    seoTitle: "Joshua Tree Adventure Shuttle",
    text: "If your Joshua Tree trip includes a shuttle, the time is on the confirmation. Tell the office if you are not driving.",
  },
  {
    path: "/resources/lassen-national-park-transportation",
    title: "Getting to Lassen",
    seoTitle: "Lassen Volcanic Transportation",
    text: "Lassen meeting points depend on the route. The office sends the trailhead and the time when the date is set. Redding and Reno are the airports people usually compare.",
  },
];

for (const resource of parkResources) {
  pages.push({
    path: resource.path,
    title: resource.title,
    seoTitle: resource.seoTitle,
    description: resource.text,
    template: "article",
    kicker: "Getting there",
    blocks: [
      { type: "paragraph", text: resource.text },
      { type: "note", text: migration },
    ],
  });
}

export const resourceLinks = [
  { href: "/resources/difficulty-levels/", label: "Difficulty levels", note: "Easy through strenuous, with the trips at each level" },
  { href: "/resources/equipment-lists/", label: "Gear & Packing", note: "Lists by trip, and the gear guides use" },
  { href: "/resources/guide-approved-backpacking-gear/", label: "Gear we use", note: "Packs, tents, sleep systems, and the camp kitchen" },
  { href: "/resources/permits/", label: "Permits", note: "Wilderness, Half Dome, and park entrance rules" },
  { href: "/resources/links/", label: "Links", note: "Park, weather, and planning sites" },
  { href: "/resources/frequent-meeting-locations/", label: "Meeting locations", note: "Where the guide meets you" },
  { href: "/yosemite-landmarks/", label: "Yosemite landmarks", note: "Pick a trip from a place" },
  { href: "/resources/yosemite-transportation/", label: "Yosemite transportation", note: "Getting to the meeting point" },
  { href: "/resources/yosemite-adventure-shuttle/", label: "Yosemite adventure shuttle", note: "Trailhead rides named on the confirmation" },
  { href: "/resources/yosemite-lodging/", label: "Yosemite lodging", note: "Where to stay around a Yosemite trip" },
  { href: "/resources/yosemite-weather/", label: "Yosemite weather", note: "Valley, high country, and winter packing" },
  { href: "/resources/olympic-transportation/", label: "Olympic transportation", note: "Getting to the peninsula" },
  { href: "/resources/olympic-adventure-shuttle/", label: "Olympic adventure shuttle", note: "Trailhead rides named on the confirmation" },
  { href: "/resources/olympic-lodging/", label: "Olympic lodging", note: "Where to stay around an Olympic trip" },
  { href: "/resources/olympic-weather/", label: "Olympic weather", note: "Coast, rainforest, and alpine layers" },
  { href: "/resources/joshua-tree-transportation/", label: "Joshua Tree transportation", note: "Airports and meeting points" },
  { href: "/resources/joshua-tree-adventure-shuttle/", label: "Joshua Tree adventure shuttle", note: "Trailhead rides named on the confirmation" },
  { href: "/resources/lassen-national-park-transportation/", label: "Lassen transportation", note: "Airports and trailheads" },
  { href: "/resources/forms/", label: "Forms", note: "What you complete after booking" },
  { href: "/resources/payment-options/", label: "Payment", note: "How the office takes payment" },
  { href: "/resources/gift-certificates/", label: "Gift certificates", note: "Good on any program" },
  { href: "/resources/waitlist-instructions/", label: "Waitlist", note: "When a date is full" },
  { href: "/resources/terms-conditions/", label: "Terms & conditions", note: "Booking, payment, and cancellation" },
  { href: "/adventure-deals/", label: "Adventure deals", note: "Current discounts, confirmed by the office" },
  { href: "/resources/coupon-terms-conditions/", label: "Coupon terms", note: "How promotional codes apply" },
  { href: "https://lastingadventures.org/scholarships/", label: "Scholarships", note: "Aid for youth who could not otherwise go" },
  { href: "/influencer-giveaway/", label: "Influencer incentives", note: "The current influencer giveaway" },
];

/** Header nav is derived from the canonical IA — edit src/content/ia.ts, not this list. */
export const nav: NavItem[] = navFromIa();

export const difficultyCopy: { level: "easy" | "easy-moderate" | "moderate" | "moderate-strenuous" | "strenuous"; text: string }[] = [
  { level: "easy", text: "Shorter days and gentler grades. A fit first-time hiker can enjoy the day without training for it." },
  { level: "easy-moderate", text: "A full day of walking with some elevation. A good fit for regular walkers and for families who already hike together." },
  { level: "moderate", text: "Steady climbing, a real pack, or a long day on the trail. Plan to be comfortable on your feet for most of the day." },
  { level: "moderate-strenuous", text: "Longer miles, more elevation, or a heavier pack. Give yourself time to train, especially if the trip runs for several days." },
  { level: "strenuous", text: "Big miles, steep grades, or a summit like Half Dome. These trips assume you already hike and can handle a long, tiring day." },
];
