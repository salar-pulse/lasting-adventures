const SMALL = new Set(["a", "an", "the", "and", "or", "but", "for", "nor", "on", "at", "to", "from", "by", "of", "in", "with", "as", "if"]);

const KEEP = new Map(
  [
    "Half Dome Backpacks",
    "Half Dome in a Day",
    "Founders Fall Adventure",
    "Partners in Adventure",
    "Leave No Trace",
    "Women's Adventures",
    "Empower Your Journey: All-Female Backpacking and Hiking Trips",
    "Our 2027 Women's Adventure Calendar",
    "Women's Adventure Trip Highlights",
    "All-Female Summer Camp Programs for Young Women in Yosemite & Olympic National Parks",
    "Women Exclusive Dates",
    "1. Empowered Exploration:",
    "2. Expert Guides:",
    "3. Build Lasting Connections:",
    "4. Customized Itineraries:",
    "Yosemite Yoga & Easy Backpacking",
    "Yosemite Icons Backpacking",
    "Olympic's North Coast",
    "Joshua Tree Classic Camping/Hiking",
    "The Enchanted Valley",
  ].map((name) => [name.toLowerCase(), name]),
);

const PROPER = [
  "Sequoia and Kings Canyon National Park",
  "Sequoia–Kings Canyon National Park",
  "Sequoia - Kings Canyon National Park",
  "Lassen Volcanic National Park",
  "Joshua Tree National Park",
  "Yosemite National Park",
  "Olympic National Park",
  "Grand Canyon of the Tuolumne River",
  "Grand Canyon of the Tuolumne",
  "Gregory Mountain Products",
  "Yosemite Chamber of Commerce",
  "Sierra Nevada Geotourism",
  "National Park Service",
  "Little Yosemite Valley",
  "Glen Aulin High Sierra Camp",
  "Strait of Juan de Fuca",
  "Straight of Juan de Fuca",
  "Hurricane Ridge Visitors Center",
  "Badger Pass Ski Area",
  "Seven Lakes Basin",
  "Tuolumne Meadows",
  "Inyo National Forest",
  "Sequoia & Kings Canyon",
  "Sequoia and Kings Canyon",
  "Sequoia–Kings Canyon",
  "Sequoia-Kings Canyon",
  "High Sierra Trail",
  "Rae Lakes",
  "Big 5 Lakes",
  "Cinder Cone",
  "Lasting Adventures",
  "Outside Magazine",
  "Rush Creek Lodge",
  "Leave No Trace",
  "Partners in Adventure",
  "Founders Fall Adventure",
  "Half Dome Backpacks",
  "Half Dome in a Day",
  "High Sierra Camps",
  "High Sierra Camp",
  "Olympic Peninsula",
  "Colorado Plateau",
  "Mojave Desert",
  "Puget Sound",
  "Vancouver Island",
  "Mount Olympus",
  "Mt. Olympus",
  "Mt Olympus",
  "Mount Hoffman",
  "Mt. Hoffman",
  "Mt Hoffman",
  "Mount Hoffmann",
  "Mt. Hoffmann",
  "Mt. Storm King",
  "Mt Storm King",
  "Mount Dana",
  "Cascade Mountains",
  "Olympic Mountains",
  "Sierra Nevada Mountains",
  "Sierra Nevada",
  "Yosemite Valley",
  "Yosemite Falls",
  "Yosemite High Country",
  "Glacier Point Road",
  "Glacier Point Rd",
  "Glacier Point",
  "El Capitan Meadow",
  "El Capitan",
  "Clouds Rest",
  "Cloud's Rest",
  "Cloud’s Rest",
  "Half Dome",
  "Nevada Falls",
  "Vernal Falls",
  "Mirror Lake",
  "Merced River",
  "Merced Lake",
  "Merced Grove",
  "Tuolumne Grove",
  "Tuolumne Pass",
  "Tuolumne Falls",
  "Tuolumne River",
  "Tenaya Lake",
  "May Lake",
  "Snow Creek",
  "Glen Aulin",
  "Cathedral Lakes",
  "Sentinel Dome",
  "Taft Point",
  "North Dome",
  "Dewey Point",
  "Badger Pass",
  "Hetch Hetchy",
  "Wapama Falls",
  "Mist Trail",
  "Panorama Trail",
  "John Muir Trail",
  "Tioga Road",
  "Tioga Pass",
  "Alta Peak",
  "Kings Canyon",
  "Joshua Tree",
  "Lassen Volcanic",
  "Enchanted Valley",
  "Hoh Rainforest",
  "Hoh River Valley",
  "Hoh River",
  "Hoh Lake",
  "Blue Glacier",
  "High Divide Trail",
  "High Divide",
  "Lake Ozette",
  "Ozette Triangle",
  "Ozette Coast",
  "Sand Point",
  "Hurricane Hill",
  "Hurricane Ridge",
  "Klahhane Ridge",
  "Bailey Ridge",
  "Lake Crescent",
  "Marymere Falls",
  "Sol Duc Falls",
  "Sol Duc Mountains",
  "Sol Duc",
  "Grand Valley",
  "Grand Ridge",
  "Maiden Peak",
  "Deer Park",
  "Rialto Beach",
  "Wedding Rocks",
  "White Cascade",
  "Waterwheel Falls",
  "Boy Scout",
  "Girl Scout",
  "Eagle Scout",
  "TripAdvisor",
  "Tripadvisor",
  "SignNow",
  "America Outdoors",
  "BearVault",
  "Big Agnes",
  "Ahwahneechee",
  "John Muir",
  "Scott Gehrman",
  "Pacific Northwest",
  "Los Angeles",
  "Groveland",
  "California",
  "Washington",
  "Yosemite",
  "Olympic",
  "Sequoia",
  "Lassen",
  "Tuolumne",
  "Tenaya",
  "Hetchy",
  "Ozette",
  "Makah",
  "Sierra",
  "Pacific",
  "American West",
  "America",
  "Gregory",
  "LEKI",
  "Google",
  "Facebook",
  "Instagram",
].sort((a, b) => b.length - a.length);

function escapeName(name: string) {
  return name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
}

export function readableHeading(text: string) {
  const letters = text.replace(/[^A-Za-z]/g, "");
  if (letters.length < 2 || letters !== letters.toUpperCase()) return text;
  return text.toLowerCase().replace(/[a-z0-9]+(?:['’][a-z0-9]+)*/g, (word, offset, full) => {
    const before = full.slice(0, offset);
    const starts = offset === 0 || /[.!?]\s*$/.test(before);
    const isLast = !/[a-z]/i.test(full.slice(offset + word.length));
    if (/^i(?:['’]|$)/.test(word)) return `I${word.slice(1)}`;
    if (!starts && !isLast && SMALL.has(word)) return word;
    return word.charAt(0).toUpperCase() + word.slice(1);
  });
}

function skipSentenceCase(text: string) {
  if (!/[A-Za-z]/.test(text)) return true;
  if (/@/.test(text)) return true;
  if (/^p\.?\s*o\.?\s*box\b/i.test(text)) return true;
  return false;
}

export function sentenceHeading(text: string) {
  const source = readableHeading(text.trim());
  if (!source || skipSentenceCase(source)) return source;
  const kept = KEEP.get(source.toLowerCase());
  if (kept) return kept;
  const exact = PROPER.find((name) => name.toLowerCase() === source.toLowerCase());
  if (exact) return exact;

  let next = source.toLowerCase();
  next = next.replace(/^([^A-Za-z]*)([a-z])/, (_match, lead: string, letter: string) => `${lead}${letter.toUpperCase()}`);
  next = next.replace(/([.!?]\s+)([a-z])/g, (_match, lead: string, letter: string) => `${lead}${letter.toUpperCase()}`);
  next = next.replace(/\bi\b/g, "I");

  for (const name of PROPER) {
    next = next.replace(new RegExp(`(?<![A-Za-z])${escapeName(name)}(?![A-Za-z])`, "gi"), name);
  }

  next = next.replace(/\bfaqs\b/gi, "FAQs");
  next = next.replace(/\bfaq\b/gi, "FAQ");
  next = next.replace(/\blnt\b/gi, "LNT");
  next = next.replace(/\bgiant Sequoias?\b/g, (match) => match.replace("Sequoia", "sequoia"));
  next = next.replace(/\bGiant Sequoias?\b/g, (match) => match.replace("Sequoia", "sequoia"));
  return next;
}

export function sentenceHeadingsInHtml(html: string) {
  return html.replace(/<(h[2-4])(\b[^>]*)>([\s\S]*?)<\/\1>/gi, (full, tag: string, attrs: string, inner: string) => {
    if (/<[a-z]/i.test(inner)) return full;
    const text = inner
      .replace(/&amp;/g, "&")
      .replace(/&nbsp;/g, " ")
      .replace(/&#8217;|&rsquo;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
    if (!text) return full;
    return `<${tag}${attrs}>${sentenceHeading(text)}</${tag}>`;
  });
}
