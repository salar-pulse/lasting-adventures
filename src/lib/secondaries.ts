import "server-only";

import { parseAlertIds } from "@/lib/alerts";
import { getCollection, getTrips, normalizePath, tripsInCollection } from "@/lib/cms";
import { readStore } from "@/lib/content-store";
import { filterTrips } from "@/lib/query";
import type {
  SecondaryCatalog,
  SecondaryDef,
  SecondaryFact,
  SecondaryFaq,
  SecondaryHidden,
  SecondaryLink,
  SecondaryNote,
  SecondaryNoteItem,
  SecondaryNoteRow,
  SecondaryReason,
  SecondaryTile,
} from "@/lib/secondary-types";
import type { Audience, DestinationId, Trip, TripType } from "@/lib/types";

export type {
  SecondaryCatalog,
  SecondaryDef,
  SecondaryFact,
  SecondaryFaq,
  SecondaryHidden,
  SecondaryLink,
  SecondaryNote,
  SecondaryNoteItem,
  SecondaryNoteRow,
  SecondaryReason,
  SecondaryTile,
};

const destinations = new Set<DestinationId>(["yosemite", "olympic", "joshua-tree", "sequoia", "lassen"]);
const types = new Set<TripType>(["backpacking", "day-hike", "youth-camp", "camping", "lodging", "winter"]);
const audiences = new Set<Audience>(["adults", "youth", "teens", "families", "women", "groups"]);

const halfDomeFaqs: SecondaryFaq[] = [
  {
    question: "When can you climb the cables?",
    answer: "The cables usually go up around Memorial Day weekend and come down the day after the second Monday in October. Weather can move those dates.",
  },
  {
    question: "When is the best time of year to summit?",
    answer: "Any week the cables are up and you can get a permit. After Labor Day the park is often quieter, and the mornings are cooler on the climb.",
  },
  {
    question: "Do you need a permit?",
    answer: "Yes. A Half Dome permit is required for every person on the cables. Guided trips with Lasting Adventures include the permit.",
  },
  {
    question: "How do you apply for a permit on your own?",
    answer: "Day hikers apply on Recreation.gov in March, and results usually arrive around mid-April. A daily lottery opens two days ahead. After permits are released, Half Dome in a Day availability is on that trip page. Backpackers need a wilderness permit from a Half Dome trailhead, which can include the cables.",
  },
  {
    question: "What gear helps on the cables?",
    answer: "Trekking poles help on the long approach. Gloves with a grip help on the cables. A harness is a personal choice and can lower risk; we do not provide one.",
  },
  {
    question: "What if you cannot get a permit on your own?",
    answer: "A guided trip is one way up, with the permit included. The park also runs a daily lottery two days ahead. If neither works, there is always another season.",
  },
];

const halfDomeBackpackReasonsText =
  "A Half Dome backpack is a different trip from the one-day hike. You take the days at a walking pace, spend real time in Yosemite, and still stand on the cables.\n\nAfter years of guiding this summit, these are the reasons people choose Half Dome Backpacks over Half Dome in a Day.";

const halfDomeBackpackReasons: SecondaryReason[] = [
  {
    title: "Quieter cables",
    text: "Most people hike Half Dome and back in a single day, so they start around the same hour, climb the Vernal and Nevada Fall stairs together, and reach the cables in the same midday window. A backpack puts the summit inside a longer trip, with quieter country around it, and the cables can land when the group has them mostly to itself.",
  },
  {
    title: "Sunrise or sunset",
    text: "A midday summit often means sharing the top with a crowd. A backpack can take the cables at sunrise or sunset, often with just the group. Guides count that hour as a favorite of the park. There are two chances: the last evening or the last morning, depending on the group and the weather.",
  },
  {
    title: "A slower climb",
    text: "Half Dome in a Day is grueling: nearly 5,000 feet up and back down. Many problems happen on the race down before dark, especially on the Mist Trail. A backpack lets the group take the miles at a steadier pace and adjust to the altitude across the days before.",
  },
  {
    title: "More of the park",
    text: "The day hike is beautiful. A backpack also gives time to swim in high lakes, rest by the Merced, and on some routes summit Clouds Rest, a thousand feet higher than the dome, with a view many people prefer. The walk out still passes Nevada and Vernal Falls.",
  },
  {
    title: "Gear, meals, and guides",
    text: "A day hike usually means lodging the night before and the night after, plus food around the park, and the parking and traffic on those days. A Half Dome backpack includes required gear, meals, and the guides, with more time in the backcountry than a day hike plus those nights in town.",
  },
  {
    title: "First trip or tenth",
    text: "Every trip works for a first backpack or a tenth. Required gear is included, and the guides can teach the skills for going out on your own later.",
  },
  {
    title: "Let the guides take camp",
    text: "With the guides, guests can rest, walk a lake, and leave cooking, cleaning, and the campfire to the crew. Half Dome can be more than a summit charge: lakes, granite, waterfalls, rivers, wildlife, sunsets, friends, and campfires.",
  },
  {
    title: "The days together",
    text: "Several days on the trail with the same group leave friendships and memories that a single summit day does not.",
  },
];

const seedSecondaries: SecondaryDef[] = [
  {
    path: "/yosemite-half-dome-backpacking-trips",
    eyebrow: "Backpacking",
    title: "Half Dome, with the days around it",
    text: "Three Yosemite backpacks summit the dome. You camp on the way, then take the cables with the group.",
    image: "/pictures/2022-02-half-dome-cables.jpg",
    imageAlt: "Hikers on the Half Dome cables above Yosemite",
    facts: [
      { label: "Routes", value: "3 backpack options" },
      { label: "Length", value: "4 or 5 days" },
      { label: "Cables", value: "May to October" },
      { label: "Permit", value: "Included" },
    ],
    intro: {
      kicker: "The climb",
      title: "The summit is one day of a longer trip",
      text: "Half Dome sits at the east end of Yosemite Valley. On a backpack you camp on the way, then take the cables with the same group you have been walking with. The summit is still the point of the trip, and the days around it are the rest of Yosemite.",
    },
    notes: [
      {
        kicker: "The landmark",
        title: "The granite dome people come to stand on",
        text: "Half Dome is named for the sheer face that makes the granite look cut in half. It rises nearly 5,000 feet above Yosemite Valley, and that silhouette is the one people look for from the overlooks and the trail.\n\nThe usual summit day from the Valley is about 16 miles round trip. Hikers climb the back of the dome, then take the last 400 feet on steel cables. The summit sits at 8,839 feet.",
        image: "/pictures/2022-02-guy-looking-at-half-dome.jpg",
        imageAlt: "A hiker looking across the Valley at Half Dome",
      },
      {
        kicker: "One long day",
        title: "Half Dome in a Day is a full summit push",
        text: "Done in a single day, Half Dome tests legs and patience. A typical start is around 5:30 in the morning, after a wake-up near 4. The climb is about 8 miles and nearly 5,000 feet to the base of the dome, past Vernal and Nevada Falls.\n\nThen comes half an hour to an hour on the 400 feet of cables. Groups spend time on top for the view, then walk back down. The round trip is about 17 miles. Most days run 10 to 12 hours, and finishing before dark is the goal.",
        image: "/pictures/2022-02-halfdomedhbackground2026.jpg",
        imageAlt: "Hikers walking toward Half Dome on the day hike",
      },
      {
        kicker: "The backpack",
        title: "The last stretch comes after camp",
        text: "A backpack takes Half Dome as part of a longer wilderness trip. You camp on the way, keep a slower pace, and still stand on the cables with the same group.\n\nThe miles spread across the days before, so the cables can land at sunrise or sunset. The trip still includes lakes, granite, and the walk out past the falls. After years of guiding this climb, these are the reasons people choose a backpack over the one-day hike.",
        image: "/pictures/2022-07-yosemite-backpacking-glacier-point-to-half-dome-6.jpg",
        imageAlt: "A guided backpacking group with Half Dome behind them",
      },
    ],
    waysTitle: "",
    ways: [
      {
        href: "/yosemite-national-park-guide-service/day-hikes/half-dome-in-a-day/",
        eyebrow: "One long day",
        title: "Half Dome in a Day",
        text: "A 5:30 start, the waterfalls, nearly 5,000 feet, then half an hour to an hour on the cables and the walk back. Most groups are out 10 to 12 hours.",
        image: "/pictures/2022-02-halfdomedhbackground2026.jpg",
      },
      {
        href: "#trips",
        eyebrow: "Camp on the way",
        title: "A Half Dome backpack",
        text: "Four or five days on the trail. The climb comes in pieces, the cables can land at sunrise or sunset, and the days around the summit are lakes, the Merced, and high country.",
        image: "/pictures/2023-04-yosemite-half-dome-backpacking-trips.jpg",
      },
    ],
    listTitle: "",
    reasonsKicker: "Why backpack",
    reasonsTitle: "A backpack, instead of one long day",
    reasonsText: halfDomeBackpackReasonsText,
    reasons: halfDomeBackpackReasons,
    feature: {
      eyebrow: "The most booked",
      title: "Glacier Point to Half Dome",
      text: "Four days from Glacier Point into Little Yosemite Valley, with a Half Dome summit and a walk out past Nevada and Vernal Falls.",
      image: "/pictures/2022-09-gp2hdbackground2026.jpg",
      imageAlt: "Sunset from Glacier Point, with Half Dome across the valley",
      links: [
        { label: "See the trip", href: "/yosemite-national-park-guide-service/backpacking-trips/glacier-point-to-half-dome/" },
        { label: "All Half Dome trips", href: "/half-dome/" },
      ],
    },
    faqsTitle: "Half Dome questions",
    faqs: halfDomeFaqs,
    quote: {
      text: "It was my most challenging and yet rewarding day ever.",
      who: "A guest, after a Half Dome summit",
    },
    story: {
      kicker: "The guides",
      title: "Guiding Half Dome since 1997.",
      text: "Since 1997, Lasting Adventures has guided groups up these cables. The catalog includes Half Dome Backpacks and Half Dome in a Day, and those trips are among the most requested in Yosemite. Every guided trip includes the permit. If two routes both look right, call with the length you have and the weeks that work.",
      image: "/pictures/2022-11-group-shot-in-front-of-half-dome.jpg",
      imageAlt: "A guided group standing in front of Half Dome",
      href: "/half-dome/",
      linkLabel: "All Half Dome trips",
    },
    catalog: { destination: "yosemite", type: "backpacking" },
  },
  {
    path: "/yosemite-national-park-guide-service/day-hikes",
    eyebrow: "Day hikes",
    title: "Yosemite day hikes",
    text: "Custom Yosemite hiking tours, from an easy valley walk to Clouds Rest and Half Dome.",
    image: "/pictures/2022-02-yosemite-guided-day-hikes-glacier-point.jpg",
    imageAlt: "A guided group looking across Yosemite from Glacier Point, with Half Dome ahead",
    primary: { label: "See the hikes", href: "#trips" },
    secondary: { label: "Half Dome in a Day", href: "/yosemite-national-park-guide-service/day-hikes/half-dome-in-a-day/" },
    facts: [
      { label: "Hikes", value: "15 guided days" },
      { label: "Pace", value: "Easy to strenuous" },
      { label: "Style", value: "Private tours" },
      { label: "Guided since", value: "1997" },
    ],
    intro: {
      kicker: "Yosemite hiking tours",
      title: "Yosemite hiking tours",
      text: "Come relax and experience iconic Yosemite hiking at its finest, and let us take care of the rest! Our custom Yosemite hiking tours are designed with and for you based on your interest and ability.",
    },
    notes: [
      {
        kicker: "The hikes",
        title: "A day shaped around your interest and ability",
        text: "Our professional guides can take you and your family on an easy hike in the valley, on a moderate hike to view a spectacular sunset, through some awesome high-elevation meadows where wildflowers are endless, to the top of some of the most famous waterfalls, or to the summit of famous peaks such as Clouds Rest and Half Dome. Hike Mt Hoffmann for a more strenuous, but rewarding challenge or try 4-Mile Trail to Glacier Point for an easier, scenic hike.\n\nOn all of our Yosemite hiking tours, our experienced and fun guides will teach you about some of the history, ecology, and geology of the Yosemite area. Guides will also introduce you to some wilderness ethics and Leave No Trace principles.\n\nStill trying to figure out which Yosemite hiking tours are best for you? In addition to the choices of hikes listed below, you can feel free to contact us regarding different Yosemite hiking tours that would best suit your needs or altering any specific itinerary listed below.",
        image: "/pictures/2023-04-yosemite-day-hikes-4.jpg",
        imageAlt: "Hikers on a Yosemite day hike",
      },
      {
        kicker: "Half Dome",
        title: "Half Dome in a Day",
        text: "The Half Dome hike in Yosemite is truly a trip of a lifetime! Hiking Half Dome in a day consists of a 16-mile round-trip trek that takes all day and ascends nearly 5,000 feet, passing two majestic waterfalls and ascending a steep cable route before arriving at the top of the famous 8,842′ granite dome. While this is one of the most strenuous Yosemite hiking tours we offer, our guides will take the necessary time to educate you on the natural history, geology, and prominent figures who helped shape Yosemite as we know it today.\n\nHalf Dome is the signature landmark of Yosemite National Park and the most photographed natural landmark in the world. Day hikers will begin their journey in Happy Isles and ascend hundreds of steep granite steps via the steep Mist Trail next to both Vernal and Nevada Fall. This hike culminates with a steep cable system where you will climb the last 425 vertical feet using a 1/2-inch steel cable handrail. While it is a guaranteed adrenaline rush, our knowledgeable guides will provide guidance and techniques to keep you as comfortable as possible while ascending. Once atop this famous landmark (featured on the 2005 US Quarter) you will have unparalleled views of Yosemite Valley, Glacier Point, El Capitan, Clouds Rest, Tenaya Canyon, and almost the entire Yosemite high country.",
        image: "/pictures/2022-02-halfdomedhbackground2026.jpg",
        imageAlt: "Hikers walking toward Half Dome on the day hike",
      },
      {
        kicker: "The Valley",
        title: "Yosemite hiking tours from Yosemite Valley",
        text: "The Yosemite Valley is one of the most iconic natural landmarks in the world, featuring stunning views of Half Dome, El Capitan, Bridalveil Falls and more.\n\nWe offer customizable route options ranging from easy and informative valley tours to intense and adventurous mountain ascents, featuring some of the best trails in and around Yosemite Valley! Explore the park’s life-changing views and rich history with our expert staff guiding you through encounters with both well known icons and local secrets.\n\nTo get the most out of Yosemite on a time crunch, there’s no better experience than a day tour with our knowledgable guides!",
        image: "/pictures/2022-02-valleytourbackground2026-1.jpg",
        imageAlt: "A guided walk on the Yosemite Valley floor",
      },
      {
        kicker: "Tioga Road",
        title: "Yosemite hiking tours along Tioga Road",
        text: "Ditch the Yosemite Valley crowds and explore lesser-known gems on one of our Yosemite hiking tours along Tioga Road.\n\nHike to the top of Clouds Rest, North Dome or Mount Hoffman, immerse yourself in a grove of giant sequioas, or stroll the stunning beauty of Tuolumne Meadows.\n\nNo matter your interest or ability, we have a perfect day hike adventure for you!",
        image: "/pictures/2022-02-yosemite-national-park-tuolumne-meadows-guided-day-hike.jpg",
        imageAlt: "A guided day hike in Tuolumne Meadows",
      },
      {
        kicker: "Rates",
        title: "Yosemite hiking tours – 2023 rates",
        text: "Full Day Hikes (<8 hours): groups of 1-2 people: $600 for a private hike. Groups of 3-4 people: $700 for a private hike. 5+ people: $150/each. There is an additional cost for day hikes requiring bus tickets, amounting to about $30/person.\n\nExtended Day Hikes (>8 hours): groups of 1-2 people: $700 for a private hike. Groups of 3-4 people: $800 for a private hike. 5+ people at $200/each.\n\nHalf Dome in Day Hike (Bringing your own permit): groups of 1-2 people: $750 for a private hike. 3+ people at $375/each.\n\nPlease contact us at staff@lastingadventures.com for group rates for parties of 9 or larger.",
        image: "/pictures/2023-04-yosemite-guided-tours-4.jpg",
        imageAlt: "A guided Yosemite hiking tour",
      },
    ],
    waysTitle: "Where the day starts",
    ways: [
      {
        href: "/yosemite-valley-day-hikes/",
        eyebrow: "The Valley",
        title: "Yosemite Valley",
        text: "Easy valley tours, waterfall climbs, and the long summit days that begin in Happy Isles.",
        image: "/pictures/2022-02-valleytourbackground2026-1.jpg",
      },
      {
        href: "/glacier-point-day-hikes/",
        eyebrow: "Glacier Point",
        title: "Glacier Point",
        text: "Rim walks to Sentinel Dome and Taft Point, and the Panorama Trail down toward the Valley.",
        image: "/pictures/2022-02-4miletogpbackground2026.jpg",
      },
      {
        href: "/tioga-road-yosemite-day-hikes/",
        eyebrow: "High country",
        title: "Tioga Road",
        text: "Clouds Rest, North Dome, Mount Hoffmann, Tuolumne Meadows, and the giant sequoia groves.",
        image: "/pictures/2022-02-yosemite-national-park-clouds-rest-guided-day-hike.jpg",
      },
    ],
    listTitle: "Every Yosemite day hike",
    reasonsKicker: "",
    reasonsTitle: "",
    reasonsText: "",
    reasons: [],
    feature: {
      eyebrow: "The long day",
      title: "Half Dome in a Day",
      text: "A 16-mile round trip, the Mist Trail, and the cables, with the permit handled. This is the strenuous Yosemite hiking tour most people come hoping to do.",
      image: "/pictures/2022-02-halfdomedhbackground2026.jpg",
      imageAlt: "Hikers walking toward Half Dome on the summit slabs",
      links: [
        { label: "See the hike", href: "/yosemite-national-park-guide-service/day-hikes/half-dome-in-a-day/" },
        { label: "All Half Dome trips", href: "/half-dome/" },
      ],
    },
    faqsTitle: "Questions",
    faqs: [],
    quote: { text: "", who: "" },
    story: {
      kicker: "The guides",
      title: "History, ecology, and geology on the trail.",
      text: "On all of our Yosemite hiking tours, our experienced and fun guides will teach you about some of the history, ecology, and geology of the Yosemite area. Guides will also introduce you to some wilderness ethics and Leave No Trace principles. Still trying to figure out which Yosemite hiking tours are best for you? You can feel free to contact us regarding different Yosemite hiking tours that would best suit your needs or altering any specific itinerary listed below.",
      image: "/pictures/2023-04-yosemite-guided-tours-5-2.jpg",
      imageAlt: "A guided group on a Yosemite day hike",
      href: "/about-lasting-adventures/contact/",
      linkLabel: "Contact us",
    },
    catalog: { destination: "yosemite", type: "day-hike" },
  },
  {
    path: "/half-dome",
    eyebrow: "Yosemite",
    title: "Half Dome",
    text: "A one-day hike, or a backpack that camps on the way to the cables.",
    image: "/pictures/2022-02-half-dome-hike.jpg",
    imageAlt: "Half Dome rising above Yosemite",
    primary: { label: "See the trips", href: "#trips" },
    secondary: { label: "Half Dome Backpacks", href: "/yosemite-half-dome-backpacking-trips/" },
    facts: [
      { label: "Summit", value: "8,839 feet" },
      { label: "Cables", value: "May to October" },
      { label: "Permit", value: "Required" },
      { label: "Guided since", value: "1997" },
    ],
    intro: {
      kicker: "The landmark",
      title: "The granite dome at the end of the Valley",
      text: "Half Dome is the Yosemite landmark people picture first: a granite dome whose sheer face makes the rock look cut in half. It shows up across the park, and it is the climb many hikers save for a Yosemite trip.",
    },
    notes: [
      {
        kicker: "The Valley",
        title: "Nearly 5,000 feet above the Valley floor",
        text: "Half Dome is a granite dome at the east end of Yosemite Valley. It rises nearly 5,000 feet above the Valley floor, about 1,500 meters, and the silhouette shows from many overlooks in the park.\n\nPhotographers and artists have made that profile a symbol of Yosemite. Hikers come for the summit: a long round trip, a steep climb up the back of the dome, then the last stretch on metal cables.",
        image: "/pictures/2022-02-guy-looking-at-half-dome.jpg",
        imageAlt: "A hiker looking across the Valley at Half Dome",
      },
      {
        kicker: "The summit",
        title: "A long climb, then 400 feet of cables",
        text: "The summit sits at 8,839 feet. Thousands of hikers and backpackers come for it each season. The day is physically hard and worth the work: a long uphill at altitude, then the last 400 feet on steel cables.\n\nFrom the Valley the usual round trip is about 16 miles. The cables usually go up around Memorial Day weekend and come down the day after the second Monday in October. A permit is required for every person on the cables. There are two ways to do it: one long day, or a backpack that camps on the way.",
        image: "/pictures/2022-02-half-dome-cables.jpg",
        imageAlt: "Hikers on the Half Dome cables",
      },
      {
        kicker: "One long day",
        title: "Half Dome in a Day is a full summit push",
        text: "Done in a single day, Half Dome tests legs and patience. A typical start is around 5:30 in the morning, after a wake-up near 4. The climb is about 8 miles and nearly 5,000 feet to the base of the dome, past Vernal and Nevada Falls.\n\nThen comes half an hour to an hour on the 400 feet of cables. Groups spend time on top for the view, then walk back down. The round trip is about 17 miles. Most days run 10 to 12 hours, and finishing before dark is the goal.",
        image: "/pictures/2022-02-halfdomedhbackground2026.jpg",
        imageAlt: "Hikers walking toward Half Dome on the day hike",
      },
      {
        kicker: "The backpack",
        title: "The same summit, with the park around it",
        text: "A backpack takes Half Dome as part of a longer wilderness trip. You camp on the way, keep a slower pace, and still stand on the cables. The days around the summit are lakes, the Merced, and granite, and the walk out still passes the falls.\n\nAfter years of guiding this climb, these are the reasons people choose a Half Dome backpack over the one-day hike.",
        image: "/pictures/2022-07-yosemite-backpacking-glacier-point-to-half-dome-6.jpg",
        imageAlt: "A guided backpacking group with Half Dome behind them",
      },
    ],
    waysTitle: "Two ways up",
    ways: [
      {
        href: "/yosemite-national-park-guide-service/day-hikes/half-dome-in-a-day/",
        eyebrow: "One long day",
        title: "Half Dome in a Day",
        text: "A 5:30 start, the waterfalls, nearly 5,000 feet, then the cables and the walk back. A test of legs and patience, done in one day of 10 to 12 hours.",
        image: "/pictures/2022-02-halfdomedhbackground2026.jpg",
      },
      {
        href: "/yosemite-half-dome-backpacking-trips/",
        eyebrow: "Camp on the way",
        title: "Half Dome Backpacks",
        text: "Three routes, four or five days, quieter hours on the cables, sunrise or sunset on the summit, and more of Yosemite than the climb alone.",
        image: "/pictures/2023-04-yosemite-half-dome-backpacking-trips.jpg",
      },
    ],
    listTitle: "Every Half Dome trip",
    reasonsKicker: "Why backpack",
    reasonsTitle: "A backpack, instead of one long day",
    reasonsText: halfDomeBackpackReasonsText,
    reasons: halfDomeBackpackReasons,
    feature: {
      eyebrow: "The most booked backpack",
      title: "Glacier Point to Half Dome",
      text: "Four days from Glacier Point, a night near the dome, and a walk out on the Mist Trail. This is the shortest Half Dome backpack and the one most people book.",
      image: "/pictures/2022-07-yosemite-backpacking-glacier-point-to-half-dome.jpg",
      imageAlt: "Backpackers on the trail toward Half Dome",
      links: [
        { label: "See the trip", href: "/yosemite-national-park-guide-service/backpacking-trips/glacier-point-to-half-dome/" },
        { label: "Half Dome in a Day", href: "/yosemite-national-park-guide-service/day-hikes/half-dome-in-a-day/" },
      ],
    },
    faqsTitle: "Half Dome questions",
    faqs: halfDomeFaqs,
    quote: {
      text: "It was my most challenging and yet rewarding day ever.",
      who: "A guest, after a Half Dome summit",
    },
    story: {
      kicker: "The guides",
      title: "Guiding Half Dome since 1997.",
      text: "Since 1997, Lasting Adventures has guided groups up these cables. The catalog includes Half Dome Backpacks and Half Dome in a Day, and those trips are among the most requested in Yosemite. Every guided trip includes the permit. If you are choosing between the day hike and a backpack, call with the weeks that work.",
      image: "/pictures/2022-11-group-shot-in-front-of-half-dome.jpg",
      imageAlt: "A guided group standing in front of Half Dome",
      href: "https://lastingadventures.org/scholarships/",
      linkLabel: "Scholarships",
    },
  },
  {
    path: "/womens-adventures",
    eyebrow: "Women's Adventures",
    title: "Women's Adventures",
    text: "Empower Your Journey: All-Female Backpacking and Hiking Trips",
    image: "/pictures/2024-02-womens-outdoor-trips.jpg",
    imageAlt: "Women on a Lasting Adventures outdoor trip",
    facts: [],
    intro: {
      kicker: "Women's Adventures",
      title: "Empower Your Journey: All-Female Backpacking and Hiking Trips",
      text: "At Lasting Adventures, we believe that the great outdoors is for everyone, and we are excited to offer an exclusive space for women who seek the camaraderie and empowerment that comes with shared outdoor experiences. Our Women-Only Backpacking and Hiking Trips are designed to create lasting memories, forge connections, and celebrate the strength and spirit of adventurous women.",
    },
    notes: [
      {
        kicker: "Women's Adventures",
        title: "Women's Adventures",
        text: "Our women-only trips are more than just outdoor adventures; they are a celebration of strength, resilience, and the unyielding spirit of women. Join us to connect with like-minded individuals, build lasting friendships, and experience the transformative power of nature.",
        image: "/pictures/2024-02-womens-backpacking-trips-8.jpg",
        imageAlt: "Women backpacking together",
      },
      {
        kicker: "Women Exclusive Dates",
        title: "Women Exclusive Dates",
        text: "",
        image: "",
        imageAlt: "",
        rows: [
          { label: "Yosemite Yoga Retreat", value: "5/29-5-31, 7/10-7/12, 8/21-8/23, 9/18-9/20", href: "/yosemite-national-park-guide-service/backpacking-trips/yosemite-yoga-retreat/" },
          { label: "Glacier Point to Half Dome", value: "7/2-7/5", href: "/yosemite-national-park-guide-service/backpacking-trips/glacier-point-to-half-dome/" },
          { label: "Hoh Rainforest and the Blue Glacier", value: "7/5-7/9", href: "/olympic-national-park-guide-service/backpacking-trips/hoh-rainforest-and-the-blue-glacier/" },
          { label: "Yosemite Icons Backpacking", value: "7/31 - 8/4", href: "/yosemite-national-park-guide-service/backpacking-trips/yosemite-icons-backpacking/" },
          { label: "May Lake to Snow Creek", value: "8/24-8/27", href: "/yosemite-national-park-guide-service/backpacking-trips/may-lake-to-snow-creek/" },
          { label: "The North Coast", value: "", href: "/olympic-national-park-guide-service/backpacking-trips/north-coast-backpack-trip/" },
          { label: "Yosemite Classic Camping/Hiking", value: "9/21-9/25", href: "/yosemite-national-park-classic-camping/yosemite-classic-camping-hiking/" },
        ],
      },
      {
        kicker: "Women's Adventures",
        title: "Women's Adventure Trip Highlights",
        text: "",
        image: "",
        imageAlt: "",
        items: [
          {
            title: "1. Empowered Exploration:",
            text: "Our women-only trips provide a supportive environment for women of all ages and experience levels. Whether you're a seasoned hiker or a first-time backpacker, our experienced guides are here to ensure you feel confident and empowered throughout your journey.",
          },
          {
            title: "2. Expert Guides:",
            text: "Led by knowledgeable and passionate female guides, our trips offer expert insights, hands-on skills training, and a wealth of information about the flora, fauna, and history of the areas we explore.",
          },
          {
            title: "3. Build Lasting Connections:",
            text: "Forge meaningful connections with other women who share your love for adventure. Our trips foster a sense of community and camaraderie that extends beyond the trail, creating friendships that can last a lifetime.",
          },
          {
            title: "4. Customized Itineraries:",
            text: "Tailored to the preferences and abilities of our diverse group of participants, our itineraries include a variety of hikes, backpacking routes, and outdoor activities. Choose the adventure that suits your spirit, from challenging summit climbs to leisurely nature walks.",
          },
        ],
      },
    ],
    waysTitle: "",
    ways: [],
    listTitle: "Women's Adventures",
    reasonsKicker: "",
    reasonsTitle: "",
    reasonsText: "",
    reasons: [],
    feature: {
      eyebrow: "Young women",
      title: "All-Female Summer Camp Programs for Young Women in Yosemite & Olympic National Parks",
      text: "Our Young Women's Backpacking Summer Camp Adventure Programs are aimed at instilling confidence and leadership skills in the next generation of female adventurers! These unique girls summer camps for students entering grades 9–12 are led by our top female guides and focus on showing young women their true potential in both an outdoor setting and in their day-to-day lives, while teaching the practical skills of backpacking and outdoor safety. Our all-girls summer camp programs are offered in Yosemite and Olympic National Parks as either a 6-day and 13-day backpacking trip.",
      image: "/pictures/2019-03-yosemite-young-women-adventure-camp-5.jpg",
      imageAlt: "Young women on a Yosemite adventure camp",
      links: [{ label: "Learn More", href: "/young-womens-summer-camps/" }],
    },
    faqsTitle: "Questions",
    faqs: [],
    quote: { text: "", who: "" },
    story: {
      kicker: "Request a trip",
      title: "Not seeing the trip or dates that work best for you or your group?",
      text: "Use the form below to tell us what you have in mind, and we'll help you explore other options for your all-women's adventure.",
      image: "/pictures/2024-02-womens-backpacking-camping-trips-4.jpg",
      imageAlt: "Women on a backpacking and camping trip",
      href: "https://docs.google.com/forms/d/e/1FAIpQLScR20Gm-UfhbH16n5nDZCpJGnEhwyMnsBSXZm-4MNrjYp9TNQ/viewform",
      linkLabel: "Request a Women's Trip",
    },
    hidden: { facts: true, ways: true, reasons: true, faqs: true, quote: true },
  },
];

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function link(value: unknown): SecondaryLink | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as { label?: unknown; href?: unknown };
  const label = text(record.label);
  const href = text(record.href);
  if (!label || !href) return undefined;
  return { label, href };
}

function fact(value: unknown): SecondaryFact | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { label?: unknown; value?: unknown };
  const label = text(record.label);
  const amount = text(record.value);
  if (!label || !amount) return null;
  return { label, value: amount };
}

function tile(value: unknown): SecondaryTile | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { href?: unknown; eyebrow?: unknown; title?: unknown; text?: unknown; image?: unknown };
  const title = text(record.title);
  if (!title) return null;
  return {
    href: text(record.href) || "/trip-finder/",
    eyebrow: text(record.eyebrow),
    title,
    text: text(record.text),
    image: text(record.image),
  };
}

function reason(value: unknown): SecondaryReason | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { title?: unknown; text?: unknown };
  const title = text(record.title);
  if (!title) return null;
  return { title, text: text(record.text) };
}

function noteItem(value: unknown): SecondaryNoteItem | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { title?: unknown; text?: unknown };
  const title = text(record.title);
  const body = text(record.text);
  if (!title && !body) return null;
  return { title, text: body };
}

function noteRow(value: unknown): SecondaryNoteRow | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { label?: unknown; value?: unknown; href?: unknown };
  const label = text(record.label);
  const amount = text(record.value);
  if (!label && !amount) return null;
  const href = text(record.href);
  return href ? { label, value: amount, href } : { label, value: amount };
}

function note(value: unknown): SecondaryNote | null {
  if (!value || typeof value !== "object") return null;
  const record = value as {
    kicker?: unknown;
    title?: unknown;
    text?: unknown;
    paragraphs?: unknown;
    image?: unknown;
    imageAlt?: unknown;
    items?: unknown;
    rows?: unknown;
  };
  const title = text(record.title);
  const paragraphs = Array.isArray(record.paragraphs) ? record.paragraphs.map(text).filter(Boolean) : [];
  const body = text(record.text) || paragraphs.join("\n\n");
  const items = Array.isArray(record.items) ? record.items.map(noteItem).filter((item): item is SecondaryNoteItem => Boolean(item)) : [];
  const rows = Array.isArray(record.rows) ? record.rows.map(noteRow).filter((item): item is SecondaryNoteRow => Boolean(item)) : [];
  if (!title && !body && items.length === 0 && rows.length === 0) return null;
  return {
    kicker: text(record.kicker),
    title,
    text: body,
    image: text(record.image),
    imageAlt: text(record.imageAlt),
    ...(items.length > 0 ? { items } : {}),
    ...(rows.length > 0 ? { rows } : {}),
  };
}

function faq(value: unknown): SecondaryFaq | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { question?: unknown; answer?: unknown };
  const question = text(record.question);
  const answer = text(record.answer);
  if (!question || !answer) return null;
  return { question, answer };
}

export function parseSecondaryCatalog(value: unknown): SecondaryCatalog {
  if (!value || typeof value !== "object") return {};
  const record = value as { destination?: unknown; type?: unknown; audience?: unknown };
  const catalog: SecondaryCatalog = {};
  const destination = text(record.destination) as DestinationId;
  const type = text(record.type) as TripType;
  const audience = text(record.audience) as Audience;
  if (destinations.has(destination)) catalog.destination = destination;
  if (types.has(type)) catalog.type = type;
  if (audiences.has(audience)) catalog.audience = audience;
  return catalog;
}

export function parseSecondaryHidden(value: unknown): SecondaryHidden {
  if (!value || typeof value !== "object") return {};
  const record = value as SecondaryHidden;
  const hidden: SecondaryHidden = {};
  for (const key of ["facts", "intro", "notes", "ways", "trips", "reasons", "feature", "faqs", "quote", "story"] as const) {
    if (record[key] === true) hidden[key] = true;
  }
  return hidden;
}

export function parseSecondary(value: unknown, path: string): SecondaryDef | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const title = text(record.title);
  if (!title) return null;
  const intro = record.intro && typeof record.intro === "object" ? (record.intro as Record<string, unknown>) : {};
  const feature = record.feature && typeof record.feature === "object" ? (record.feature as Record<string, unknown>) : {};
  const quote = record.quote && typeof record.quote === "object" ? (record.quote as Record<string, unknown>) : {};
  const story = record.story && typeof record.story === "object" ? (record.story as Record<string, unknown>) : {};
  return {
    path,
    eyebrow: text(record.eyebrow),
    title,
    text: text(record.text),
    image: text(record.image),
    imageAlt: text(record.imageAlt),
    primary: link(record.primary),
    secondary: link(record.secondary),
    facts: Array.isArray(record.facts) ? record.facts.map(fact).filter((item): item is SecondaryFact => Boolean(item)) : [],
    intro: {
      kicker: text(intro.kicker),
      title: text(intro.title) || title,
      text: text(intro.text),
    },
    notes: Array.isArray(record.notes) ? record.notes.map(note).filter((item): item is SecondaryNote => Boolean(item)) : [],
    waysTitle: typeof record.waysTitle === "string" ? text(record.waysTitle) : "Ways in",
    waysLayout: record.waysLayout === "calendar" ? "calendar" : "cards",
    ways: Array.isArray(record.ways) ? record.ways.map(tile).filter((item): item is SecondaryTile => Boolean(item)) : [],
    listTitle: typeof record.listTitle === "string" ? text(record.listTitle) : "The trips",
    reasonsKicker: text(record.reasonsKicker),
    reasonsTitle: text(record.reasonsTitle),
    reasonsText: text(record.reasonsText),
    reasons: Array.isArray(record.reasons) ? record.reasons.map(reason).filter((item): item is SecondaryReason => Boolean(item)) : [],
    feature: {
      eyebrow: text(feature.eyebrow),
      title: text(feature.title),
      text: text(feature.text),
      image: text(feature.image),
      imageAlt: text(feature.imageAlt),
      links: Array.isArray(feature.links) ? feature.links.map(link).filter((item): item is SecondaryLink => Boolean(item)) : [],
    },
    faqsTitle: text(record.faqsTitle) || "Questions",
    faqs: Array.isArray(record.faqs) ? record.faqs.map(faq).filter((item): item is SecondaryFaq => Boolean(item)) : [],
    quote: { text: text(quote.text), who: text(quote.who) },
    story: {
      kicker: text(story.kicker),
      title: text(story.title),
      text: text(story.text),
      image: text(story.image),
      imageAlt: text(story.imageAlt),
      href: text(story.href),
      linkLabel: text(story.linkLabel),
    },
    catalog: parseSecondaryCatalog(record.catalog),
    hidden: parseSecondaryHidden(record.hidden),
    alerts: parseAlertIds(record.alerts),
  };
}

export function seedSecondary(path: string) {
  const key = normalizePath(path);
  return seedSecondaries.find((page) => page.path === key) ?? null;
}

export function secondaryFor(path: string) {
  const key = normalizePath(path);
  const stored = readStore().secondaries[key];
  const parsed = stored?.content ? parseSecondary(stored.content, key) : null;
  if (parsed) {
    return {
      ...parsed,
      catalog: parseSecondaryCatalog(stored?.catalog ?? parsed.catalog),
      hidden: parseSecondaryHidden(stored?.hidden ?? parsed.hidden),
    };
  }
  return seedSecondary(key);
}

export function blankSecondary(input: { path: string; title: string; text: string }): SecondaryDef {
  return {
    path: input.path,
    eyebrow: input.title,
    title: input.title,
    text: input.text,
    image: "/pictures/2022-02-half-dome-hike.jpg",
    imageAlt: "",
    primary: { label: "See the trips", href: "#trips" },
    facts: [],
    intro: { kicker: "The page", title: input.title, text: input.text },
    notes: [],
    waysTitle: "Ways in",
    ways: [],
    listTitle: "The trips",
    reasonsKicker: "",
    reasonsTitle: "",
    reasonsText: "",
    reasons: [],
    feature: { eyebrow: "", title: "", text: "", image: "", imageAlt: "", links: [] },
    faqsTitle: "Questions",
    faqs: [],
    quote: { text: "", who: "" },
    story: { kicker: "", title: "", text: "", image: "", imageAlt: "", href: "", linkLabel: "" },
    catalog: {},
    hidden: { quote: true, story: true, feature: true },
    alerts: [],
  };
}

export function tripsForSecondary(path: string, page: SecondaryDef): Trip[] {
  const collection = getCollection(path);
  if (collection) return tripsInCollection(collection);
  return filterTrips(getTrips(), page.catalog ?? {});
}

export function secondaryLook(path: string) {
  const key = normalizePath(path);
  const stored = readStore().secondaries[key];
  const color = stored?.overlayColor && /^#[0-9a-fA-F]{6}$/.test(stored.overlayColor) ? stored.overlayColor : "#17352a";
  const opacity = typeof stored?.overlayOpacity === "number" ? stored.overlayOpacity : 48;
  return { overlayColor: color, overlayOpacity: Math.min(100, Math.max(0, Math.round(opacity))) };
}
