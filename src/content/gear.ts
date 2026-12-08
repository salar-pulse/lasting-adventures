export type PackingList = {
  title: string;
  where: string;
  href: string;
};

export type GearItem = {
  name: string;
  detail?: string;
  text: string;
  href: string;
  image?: string;
};

export type GearGroup = {
  id: string;
  label: string;
  note: string;
  items: GearItem[];
};

export const youthLists: PackingList[] = [
  {
    title: "Sierra youth summer camps",
    where: "Yosemite, Inyo, Sequoia and Kings Canyon",
    href: "https://docs.google.com/document/d/1KjhvDmcAWvbwfp4YlEtlo-qbQXUQUL18o8A2DCjd1kw/edit?usp=sharing",
  },
  {
    title: "Olympic youth summer camps",
    where: "Washington",
    href: "https://docs.google.com/document/d/1eB470CgFMPyhMPE5Fu15D5Aww6gosTZ0tpe9BfpkMmQ/edit",
  },
  {
    title: "Joshua Tree youth winter camp",
    where: "Joshua Tree National Park",
    href: "https://docs.google.com/document/d/1Qt05AWC74JE69gA_sWv9VBFxG0alkpTijJXQ0vzPfCY/edit?usp=sharing",
  },
];

export const guideLists: PackingList[] = [
  {
    title: "Backpacking",
    where: "Multi-day trips with a pack and a camp",
    href: "https://docs.google.com/document/d/16aD3eb-MrBS42Slj1u7PX7nTovjpMUqrNp0sQcvRKwE/edit?usp=sharing",
  },
  {
    title: "Day hikes",
    where: "Includes Half Dome in a Day",
    href: "https://docs.google.com/document/d/1V6WXy8Jxxy6KeygmD-bLJEjqVghlZk6G05A2OiCkr-4/edit?usp=sharing",
  },
  {
    title: "Classic camping",
    where: "Campground nights, with days on the trail",
    href: "https://docs.google.com/document/d/1eXpzcb_dgT72iYpfQhd779i9BqhvSpb0THGqunWd6E8/edit?usp=sharing",
  },
  {
    title: "Lodging and hiking",
    where: "A bed at night, a pack for the day",
    href: "https://docs.google.com/document/d/1_w-Sw7qsG4SyOzc4BXO2RhYn3KWw_qIktJ7yWfOb7Cc/edit?usp=sharing",
  },
  {
    title: "Winter camping",
    where: "Snow, insulation, and a cold camp",
    href: "https://docs.google.com/document/d/1L8y35zL359EyLDhb9PnTpJvI2ZzEZ8lHicu1R1qSOGw/edit?usp=sharing",
  },
  {
    title: "Winter day hikes",
    where: "A cold day out, and back the same evening",
    href: "https://docs.google.com/document/d/1XYzHkAQJFrvwSjsH9LaPUES7wuK3QJLpmi1c6u-kNZo/edit?usp=sharing",
  },
];

export const gearGroups: GearGroup[] = [
  {
    id: "packs",
    label: "Packs",
    note: "Gregory packs we can lend on request for backpacking trips. The Deva and Baltoro are the packs guides and guests use most.",
    items: [
      {
        name: "Deva",
        detail: "Women’s · 60 and 70 liters",
        image: "/pictures/gear/deva.jpg",
        href: "https://www.gregory.com/packs/backpacking/deva-70/157DEV70.html",
        text: "A staple for guests and guides on multi-day trips. The hip belt and suspension adjust for a beginner or someone who has carried a pack for years, and we keep it in 60 and 70 liter sizes.",
      },
      {
        name: "Baltoro",
        detail: "Men’s · multi-day",
        image: "/pictures/gear/baltoro.jpg",
        href: "https://www.gregory.com/packs/backpacking/baltoro-75/157BAL75.html",
        text: "Gregory’s multi-day pack for men. The Response A3 suspension stays comfortable once the pack is loaded, and a sidekick daypack comes off for the miles away from camp.",
      },
      {
        name: "Wander",
        detail: "Youth · 70 liters",
        image: "/pictures/gear/wander.jpg",
        href: "https://www.gregory.com/packs/backpacking/wander-70/149327XXXX.html",
        text: "Built for young adults who need a real pack, not a scaled-down one. The fit adjusts as they grow, so the same pack works for more than one season.",
      },
    ],
  },
  {
    id: "tents",
    label: "Tents",
    note: "Big Agnes tents we can lend on request for backpacking trips. Guide service trips can also include a tent in the group kit.",
    items: [
      {
        name: "Seedhouse SL1",
        detail: "Big Agnes · 1 person, and a 2-person model",
        image: "/pictures/gear/seedhouse.jpg",
        href: "https://www.bigagnes.com/collections/tents?filter.p.m.custom.capacity_facet=1+Person",
        text: "A guides’ favorite: light, and built to last a season in the backcountry. The SL line is Big Agnes’ backpacking tent, in one- and two-person models.",
      },
      {
        name: "Sheep Mountain 2",
        detail: "Big Agnes · 2 person, 3 season",
        image: "/pictures/gear/sheep-mountain.jpg",
        href: "https://www.bigagnes.com/products/sheep-mountain-2",
        text: "A roomy two-person tent for base camp or a first backpack. It sets up easily and has more floor space than most tents of its size.",
      },
      {
        name: "Copper Spur HV 3",
        detail: "Big Agnes · 3 person, 3 season",
        image: "/pictures/gear/copper-spur.jpg",
        href: "https://www.bigagnes.com/products/copper-spur-ul-three",
        text: "A sturdier three-person tent in the Copper Spur line. Steep walls, two doors, and two vestibules so three people and their packs can live in it.",
      },
    ],
  },
  {
    id: "sleep",
    label: "Sleep",
    note: "Bags and pads can be borrowed on backpacking trips. A 0° bag is available on request.",
    items: [
      {
        name: "Elise 15",
        detail: "Big Agnes · women’s, three-season",
        image: "/pictures/gear/elise.png",
        href: "https://www.bigagnes.com/collections/sleeping-bags?filter.p.m.custom.gender_facet=Women%27s&filter.p.m.custom.temperature_rating_facet=15%C2%B0F+to+30%C2%B0F",
        text: "A light three-season mummy bag with a roomier cut than a classic mummy, so it is warm without feeling sealed shut.",
      },
      {
        name: "Benchmark 20",
        detail: "Big Agnes · under 3 lb",
        image: "/pictures/gear/benchmark-20.jpg",
        href: "https://www.bigagnes.com/products/benchmark-20",
        text: "A synthetic mummy under three pounds. The cut holds heat, and the fill keeps working if the night turns damp.",
      },
      {
        name: "Benchmark 0",
        detail: "Big Agnes · cold nights",
        image: "/pictures/gear/benchmark-0.jpg",
        href: "https://www.bigagnes.com/products/benchmark-0",
        text: "High-loft synthetic fill and a water-repellent shell for cold, wet camps. The mummy shape holds warmth and still leaves room to move.",
      },
      {
        name: "Z Lite Sol",
        detail: "Therm-a-Rest · foam pad",
        image: "/pictures/gear/z-lite.webp",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=15897&pw=422113&mi=33449&pt=3&pri=222",
        text: "A closed-cell foam pad. It packs flat, needs no air, and is the simple pad we lend when an inflatable is more than the night calls for.",
      },
      {
        name: "TwisterCane BioFoam",
        detail: "Big Agnes · our usual pad",
        image: "/pictures/gear/twistercane.jpeg",
        href: "https://www.bigagnes.com/products/twistercane-bio-foam-pad",
        text: "The pad we reach for from warm summer trips to high alpine nights. It is light, comfortable, and made from sugarcane biomass in a process that removes carbon from the atmosphere.",
      },
    ],
  },
  {
    id: "poles",
    label: "Poles",
    note: "LEKI poles we can lend on request for backpacking trips. Day hikes can include poles as well.",
    items: [
      {
        name: "Legacy Lite COR-TEC",
        detail: "LEKI · aluminum, with antishock",
        image: "/pictures/gear/legacy.jpg",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=10225&pw=422113&mi=20269&pt=3&pri=853",
        text: "Ultralite aluminum shafts, an antishock system, and COR-TEC grips. It is the pole LEKI built from decades of making trekking poles.",
      },
      {
        name: "Cressida",
        detail: "LEKI · women’s",
        image: "/pictures/gear/cressida.jpg",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=10225&pw=422113&mi=20269&pt=3&pri=795",
        text: "Among LEKI’s best-selling women’s poles. The COR-TEC grips are smaller, so the hand sits on the pole the way it should.",
      },
    ],
  },
  {
    id: "kitchen",
    label: "Kitchen",
    note: "Mugs, bowls, and a foon can be borrowed on backpacking trips. Stoves, pots, and the group kitchen come with the trip.",
    items: [
      {
        name: "Infinity mug",
        detail: "GSI Outdoors",
        image: "/pictures/gear/infinity-mug.webp",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=9761&pw=422113&mi=23345&pt=3&pri=844",
        text: "An upright mug that sips cleanly and does not keep yesterday’s coffee in the plastic. An insulated version is available too.",
      },
      {
        name: "Cascadian bowl",
        detail: "GSI Outdoors",
        image: "/pictures/gear/bowl.jpg",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=9761&pw=422113&mi=23345&pt=3&pri=854",
        text: "A light, tough, recyclable camp bowl. It does not hold odors, so tonight’s dinner stays tonight’s dinner.",
      },
      {
        name: "Folding foon",
        detail: "GSI Outdoors",
        image: "/pictures/gear/foon.jpg",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=9761&pw=422113&mi=23345&pt=3&pri=843",
        text: "A spoon-fork that folds from 6.1 inches down to under 3.7, small enough for a shirt pocket or the corner of a cookset.",
      },
      {
        name: "WhisperLite",
        detail: "MSR · group stove",
        image: "/pictures/gear/whisperlite.jpg",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=15897&pw=422113&mi=33449&pt=3&pri=129",
        text: "The stove outdoor travelers have cooked on for more than 25 years, and the one we have used for nearly that long. Compact, and fixable in the field.",
      },
      {
        name: "Alpine 4-pot set",
        detail: "MSR · group pots",
        image: "/pictures/gear/alpine-pots.jpg",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=15897&pw=422113&mi=33449&pt=3&pri=155",
        text: "Stainless pots that stand up to a lot of meals. This is the set for cooking for a group, night after night.",
      },
      {
        name: "Alpine deluxe kitchen set",
        detail: "MSR · knife, spatula, spoon",
        image: "/pictures/gear/alpine-kitchen.jpg",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=15897&pw=422113&mi=33449&pt=3&pri=175",
        text: "The small kit that makes camp cooking feel like a kitchen: a knife, a spatula, and a serving spoon.",
      },
      {
        name: "Pinnacle frypan",
        detail: "GSI Outdoors",
        image: "/pictures/gear/frypan.webp",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=9761&pw=422113&mi=23345&pt=3&pri=614",
        text: "A tough nonstick pan. The coating spreads heat and resists the scratches a camp kitchen hands out.",
      },
    ],
  },
  {
    id: "water",
    label: "Water",
    note: "Group filters and purifiers come with every backpacking trip. You still bring a bottle or bladder to drink from.",
    items: [
      {
        name: "Guardian purifier",
        detail: "MSR · pump",
        image: "/pictures/gear/guardian.jpg",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=15897&pw=422113&mi=33449&pt=3&pri=46",
        text: "A pump purifier built from a military design. Fast, and the extra step when the water needs more than a filter.",
      },
      {
        name: "AutoFlow XL",
        detail: "MSR · 10 liter gravity filter",
        image: "/pictures/gear/autoflow.webp",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=15897&pw=422113&mi=33449&pt=3&pri=136",
        text: "Hang it and ten liters filters while camp goes up. Fewer trips to the creek, and no pumping, which is why groups like it.",
      },
      {
        name: "Guardian Gravity",
        detail: "MSR · 10 liter purifier",
        image: "/pictures/gear/guardian-gravity.webp",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=15897&pw=422113&mi=33449&pt=3&pri=71",
        text: "A hang-and-forget purifier that removes viruses, bacteria, protozoa, sediment, and microplastics. The 10 liter reservoir covers a group for the day.",
      },
    ],
  },
  {
    id: "bears",
    label: "Bear cans",
    note: "A bear canister is provided on every overnight trip in California and Washington.",
    items: [
      {
        name: "BV500 Journey",
        detail: "BearVault · about 7 days of food",
        image: "/pictures/gear/bv500.png",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=18225&pw=422113&mi=22357&pt=3&pri=1",
        text: "The canister on every overnight. It holds about a week of food, opens without tools, and the clear walls make it easy to find what you packed.",
      },
      {
        name: "BV450 Jaunt",
        detail: "BearVault · about 4 days, our snack can",
        image: "/pictures/gear/bv450.png",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=18225&pw=422113&mi=22357&pt=3&pri=3",
        text: "The mid-size can. We use it for snacks and for shorter overnights, when a week of food would be more canister than the trip needs.",
      },
    ],
  },
  {
    id: "essentials",
    label: "Essentials",
    note: "Personal kit worth owning before you go. These are not part of the group lend.",
    items: [
      {
        name: "Hydrate",
        detail: "Gnarly · electrolytes",
        image: "/pictures/gear/hydrate.jpg",
        href: "https://gognarly.com/products/electrolyte-powder",
        text: "A low-sugar electrolyte mix for long days. Sodium and magnesium are what keep hydration, nerves, and muscles working once you are sweating.",
      },
      {
        name: "Explorer first aid kit",
        detail: "Adventure Medical Kits",
        image: "/pictures/gear/explorer.webp",
        href: "https://adventuremedicalkits.com/products/mountain-series-medical-kit-explorer",
        text: "A compact, water-resistant kit sized for a family or a small group on a week-long trip, with supplies for the cuts and illnesses a trail actually produces.",
      },
      {
        name: "Contour 2L",
        detail: "HydraPak · reservoir",
        image: "/pictures/gear/contour.webp",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=9381&pw=422113&mi=22577&pt=3&pri=344",
        text: "A low-profile two-liter bladder. The shaped bottom and side port sit cleanly in a pack for a long hiking day.",
      },
      {
        name: "Personal towel",
        detail: "PackTowl",
        image: "/pictures/gear/towel.webp",
        href: "https://www.avantlink.com/click.php?tt=pl&ti=15897&pw=422113&mi=33449&pt=3&pri=312",
        text: "A small towel in half-recycled fabric. It absorbs about four times its weight, dries much faster than cotton, and the odor treatment keeps it usable all week.",
      },
    ],
  },
];
