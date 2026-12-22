import { navFromOrgIa } from "@/content/org-ia";
import { pictureFileName } from "@/lib/picture-file";
import type { NavItem, PageDef } from "@/lib/types";

const summerScholarshipForm = "https://docs.google.com/forms/d/1Xr0Ymc2vK-MOwNY5gl4n07EFaxb0UAfAvLBhXSFZpYw/viewform";
const groupScholarshipForm = "https://docs.google.com/forms/d/e/1FAIpQLSe00eG_NcprvP0bZqb8T9BzHYwb81kwxSkb3Kr_uHlLM3Etyg/viewform";

const scholarshipAppeal = {
  type: "paragraph" as const,
  text: "Since 1997 the organization has provided nearly 1,500 scholarships so youth and families can get into the parks regardless of cost. A gift to the scholarship fund is tax-deductible.",
};

function page(entry: PageDef): PageDef {
  return entry;
}

/** Homepage copy. The studio edits this record; the public homepage keeps its layout and reads the saved text. */
export const orgHomePage: PageDef = {
  path: "/",
  title: "Developing skills, attitudes, and memories to last a lifetime.",
  seoTitle: "Developing skills, attitudes, and memories to last a lifetime",
  description:
    "Wilderness trips for youth, families, and communities who would not otherwise get there. Stewardship, responsible recreation, and a week that stays with a person.",
  template: "article",
  kicker: "501(c)(3)",
  blocks: [
    { type: "heading", text: "Time outside, on purpose." },
    {
      type: "paragraph",
      text: "Lasting Adventures is a public benefit nonprofit in Groveland, California. Guides lead backpacking trips, day hikes, and youth camps in Yosemite, Olympic, Joshua Tree, Sequoia–Kings Canyon, and Lassen Volcanic, and on the Inyo National Forest.",
    },
    {
      type: "paragraph",
      text: "The guide service and the youth programs are the same organization. Trips that families book help pay for scholarships. Nearly a quarter of the youth who have come since 1997 came on a scholarship.",
    },
    {
      type: "note",
      text: "Our teen daughter had a fantastic time on Lasting Adventures’ teen hiking trip in Yosemite with guides Savannah and Jess. It was well planned, well communicated with the parents, and well implemented. We really loved the follow up that included photos and journal entries written along the journey by the girls themselves. — Summer camp parent, 2023",
    },
    {
      type: "note",
      text: "During the last three days of our trip, we climbed Clouds Rest and Half Dome, which were both extremely powerful. Though the trek was hard, the guides kept morale up with jokes and motivation. There is no reason why I would not recommend this trip, and because of this I have done trips with Lasting Adventures three times. — Sara, teenage summer camper, June 2019",
    },
    {
      type: "note",
      text: "My 11-year-old had the most wonderful experience at this summer camp. He came home exhausted, confident, and eager to return next year. The staff took time on the phone to explain everything and make sure we were comfortable. — Summer camp parent, June 2017",
    },
  ],
};

export const orgQuotes = [
  {
    quote:
      "Our teen daughter had a fantastic time on Lasting Adventures’ teen hiking trip in Yosemite with guides Savannah and Jess. It was well planned, well communicated with the parents, and well implemented. We really loved the follow up that included photos and journal entries written along the journey by the girls themselves.",
    name: "Summer camp parent, 2023",
  },
  {
    quote:
      "During the last three days of our trip, we climbed Clouds Rest and Half Dome, which were both extremely powerful. Though the trek was hard, the guides kept morale up with jokes and motivation. There is no reason why I would not recommend this trip, and because of this I have done trips with Lasting Adventures three times.",
    name: "Sara, teenage summer camper, June 2019",
  },
  {
    quote:
      "My 11-year-old had the most wonderful experience at this summer camp. He came home exhausted, confident, and eager to return next year. The staff took time on the phone to explain everything and make sure we were comfortable.",
    name: "Summer camp parent, June 2017",
  },
];

/** Header nav is derived from the org IA — edit src/content/org-ia.ts, not this list. */
export const orgNav: NavItem[] = navFromOrgIa();

const shot = (file: string) => {
  const name = pictureFileName(file);
  return name ? `/pictures/${name}` : "";
};

/** Photograph behind the nonprofit homepage headline. This is the youth-program photo on the current .org homepage. */
export const orgHeroImage = shot("2020/02/youth-yosemite-park-guide-service-4.jpg");

export type OrgProgram = {
  href: string;
  title: string;
  text: string;
  destination?: "yosemite" | "olympic" | "joshua-tree" | "sequoia" | "lassen";
  image: string;
  gallery: string[];
};

export const orgPrograms: OrgProgram[] = [
  {
    href: "/yosemite-outdoor-education/",
    title: "Yosemite",
    text: "The park this organization has taken youth into since 1997. First backpacks, high-country teens, young women, and a leadership expedition.",
    destination: "yosemite",
    image: shot("2020/02/Yosemite-Outdoor-Education-2.jpg"),
    gallery: [
      shot("2023/11/adventure-summer-camp-highlights-25.jpg"),
      shot("2023/11/adventure-summer-camp-highlights-1.jpg"),
      shot("2020/02/Yosemite-Adventure-Camp-for-Girls-1.jpg"),
      shot("2020/01/mm-scott-kids-hd.jpg"),
    ],
  },
  {
    href: "/olympic-national-park-summer-camp-for-kids/",
    title: "Olympic",
    text: "Coast, rainforest, and alpine lakes. Camps for students entering grades 6–8 and for teens entering grades 9–12, including a young women’s program.",
    destination: "olympic",
    image: shot("2023/11/olympic-national-park-youth-camps.jpg"),
    gallery: [
      shot("2024/03/olympic-youth-camps.jpg"),
      shot("2023/11/Olympic-National-Park-Summer-Camps-2.jpg"),
      shot("2022/07/kids-summer-camp-in-Olympic-National-Park.jpg"),
      shot("2022/07/Summer-Camp-in-Olympic-Park-8.jpg"),
    ],
  },
  {
    href: "/lassen-outdoor-summer-camps/",
    title: "Lassen Volcanic",
    text: "Private group adventures among cinder cones, lakes, and steam vents. Dates are set with the office.",
    destination: "lassen",
    image: shot("2020/02/LASSEN-OUTDOOR-SUMMER-CAMPS-1.jpg"),
    gallery: [shot("2020/01/lassen-volcanic-national-park-guide-service-1.jpg")],
  },
  {
    href: "/joshua-tree-national-park-youth-camps/",
    title: "Joshua Tree",
    text: "A five-day winter backpack for teens, through Joshua trees, canyons, and the park’s mining history.",
    destination: "joshua-tree",
    image: shot("2023/11/joshua-tree-guide-service-9.jpg"),
    gallery: [
      shot("2024/03/joshua-tree-youth-camps.jpg"),
      shot("2023/11/joshua-tree-guide-service-3.jpg"),
      shot("2023/11/IMG_9678.jpeg"),
    ],
  },
  {
    href: "/adventure-based-outdoor-education/",
    title: "Schools",
    text: "Custom three- to seven-day courses for schools, clubs, and teams, built with the group’s own leaders.",
    image: shot("2020/01/jenna-4.jpg"),
    gallery: [shot("2022/07/scout-trips-northern-california.jpg")],
  },
  {
    href: "/yosemite-boy-girl-scouts-trips/",
    title: "Scouts",
    text: "Discounted custom trips for troops of eight or more, led by an Eagle Scout’s organization.",
    image: shot("2020/10/boy-and-girl-scouts.jpg"),
    gallery: [
      shot("2020/02/yosemite-boy-girl-scout-guided-trips-4.jpg"),
      shot("2020/02/yosemite-boy-girl-scout-guided-trips-2.jpg"),
    ],
  },
  {
    href: "/inyo-national-forest-trips/",
    title: "Inyo",
    text: "A six-day alpine route from Mammoth Lakes through the Ansel Adams Wilderness into Yosemite.",
    image: shot("2024/03/inyo-mammoth-national-forest-guides-6.jpg"),
    gallery: [
      shot("2024/03/inyo-mammoth-national-forest-guides-2.jpg"),
      shot("2024/03/inyo-mammoth-national-forest-guides-3.jpg"),
    ],
  },
  {
    href: "/family-programs/",
    title: "Families",
    text: "Private or scheduled days and backpacks, with gear, meals, and a guide who can hold a mixed-age group.",
    image: shot("2020/10/Family-Programs.jpg"),
    gallery: [shot("2020/02/youth-yosemite-park-guide-service-3.jpg")],
  },
];

export function orgProgramByPath(path: string) {
  const key = path.endsWith("/") ? path : `${path}/`;
  return orgPrograms.find((program) => program.href === key) ?? null;
}

export const orgPages: PageDef[] = [
  page({
    path: "/programs",
    title: "Programs",
    seoTitle: "Youth, school, scout, and family programs",
    description: "National park programs for youth, schools, scouts, and families, with scholarships for people who could not otherwise go.",
    template: "article",
    kicker: "Programs",
    blocks: [
      {
        type: "paragraph",
        text: "Lasting Adventures runs backpacking camps, school courses, scout trips, and family adventures in national parks and on the Inyo National Forest. Dates are arranged with the Groveland office. This site does not take bookings.",
      },
    ],
  }),
  page({
    path: "/our-mission",
    title: "Our mission",
    seoTitle: "Our mission",
    description: "A 501(c)(3) that uses wilderness trips to build stewardship, character, and confidence for youth, families, and communities with less access to wild land.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "“Developing skills, attitudes, and memories to last a lifetime.”",
      },
      {
        type: "paragraph",
        text: "Lasting Adventures is a 501(c)(3) public benefit nonprofit. The mission is to foster environmental stewardship, teach responsible recreation, and provide opportunities for personal growth through wilderness experiences — especially for youth, families, and disadvantaged communities in America’s national parks and natural spaces.",
      },
      {
        type: "paragraph",
        text: "Since 1997 the program has introduced thousands of young people to the wilderness through adventure-based programming: backpacking trips, day hikes, and outdoor summer camps, with scholarships for youth and families who need them. The same aim holds for a summer camper and for a guest on a guided backpack. The trip should deepen a person’s connection with the outside world.",
      },
      {
        type: "heading",
        text: "What youth programs are built to do",
      },
      {
        type: "list",
        items: [
          "Increase personal confidence through activities that are physically and emotionally challenging.",
          "Practice integrity, honesty, responsibility, respect, compassion, and self-discipline.",
          "Give young people real turns at leadership and group problem-solving.",
          "Teach backpacking skills, wilderness ethics, and environmental awareness.",
          "Leave room for fun, friendship, and memories.",
        ],
      },
      {
        type: "heading",
        text: "Values",
      },
      {
        type: "paragraph",
        text: "Guides and counselors share a short set of values, from the guide house to the trail: adventure, connection, growth, respect, and stewardship.",
      },
      {
        type: "heading",
        text: "Leave No Trace",
      },
      {
        type: "paragraph",
        text: "Every participant learns the seven Leave No Trace principles. Lasting Adventures is a partner of the Leave No Trace Center for Outdoor Ethics. The principles are: plan ahead and prepare, travel and camp on durable surfaces, dispose of waste properly, leave what you find, minimize campfire impacts, respect wildlife, and be considerate of other visitors.",
      },
      {
        type: "links",
        items: [
          { href: "/justice-equity-diversity-inclusion/", label: "Justice, equity, diversity, and inclusion" },
          { href: "/programs/", label: "Programs" },
          { href: "/scholarships/", label: "Scholarships" },
          { href: "https://lnt.org", label: "Leave No Trace Center for Outdoor Ethics", note: "lnt.org" },
        ],
      },
    ],
  }),
  page({
    path: "/justice-equity-diversity-inclusion",
    title: "Justice, equity, diversity, and inclusion",
    seoTitle: "Justice, equity, diversity, and inclusion",
    description: "How Lasting Adventures works to remove barriers that keep young people out of national parks.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "Access to outdoor experiences is not guaranteed. Communities miss these trips for reasons that have nothing to do with wanting to go: cost and gear, not knowing the programs exist, safety, travel, a parent’s permission, or the feeling of being unwelcome.",
      },
      {
        type: "heading",
        text: "Commitment",
      },
      {
        type: "paragraph",
        text: "The organization tries to offer a wilderness experience to youth who would not otherwise get one. Scholarships support young people from across the country and from communities that have been underrepresented outdoors.",
      },
      {
        type: "heading",
        text: "Goals",
      },
      {
        type: "list",
        items: [
          "A culture of inclusion among the team, participants, and the communities where trips run.",
          "Data that can show whether the work is actually reaching the communities named in the mission.",
          "No tolerance for disrespectful words or actions toward any group, from staff, participants, or partners. Trips and workplaces are meant to be safe for everyone.",
        ],
      },
      {
        type: "heading",
        text: "How the work happens",
      },
      {
        type: "paragraph",
        text: "The practical tools are the scholarship program, partnerships, data collection, and accountability. Two full-time staff carry the JEDI work, and it is part of hiring, advertising, and how trips are run.",
      },
      {
        type: "paragraph",
        text: "Camp Bob Waldorf’s Witherbee Wilderness Program, based in Los Angeles, partners with Lasting Adventures so youth without wilderness access can backpack and climb in Joshua Tree and Yosemite. Determined to Succeed sends students on backpacking trips as a break from academic pressure and a place to practice leadership. The organization also looks for partnerships with Native American tribes who have historic ties to the land where trips run, so tribal youth can get out.",
      },
      {
        type: "paragraph",
        text: "As a large user of Yosemite wilderness, and with programs in other parks, Lasting Adventures collects demographic information about participants and guests in order to understand who is still missing.",
      },
      {
        type: "note",
        text: "Groups looking for outdoor programming can write the JEDI advisor at Groups@LastingAdventures.org.",
      },
      {
        type: "links",
        items: [
          { href: "/scholarships/", label: "Scholarship program" },
          { href: groupScholarshipForm, label: "Group scholarship inquiry", note: "Opens the form the office already uses" },
        ],
      },
    ],
  }),
  page({
    path: "/history",
    title: "History",
    seoTitle: "History of Lasting Adventures",
    description: "How Scott Gehrman’s childhood in Yosemite became a nonprofit guide service, and what the programs have done since 1997.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "“Everybody needs beauty… places to play in and pray in where nature may heal and cheer and give strength to the body and soul alike.” — John Muir",
      },
      {
        type: "paragraph",
        text: "Before Scott Gehrman started Lasting Adventures, his mother Sharyl took him camping in Yosemite. The Valley was her sanctuary during her treatment for breast cancer. Those trips — granite, sequoias, a fire, a view — were a family tradition, and she shared them with Scott and his siblings. Scott was 15 when she died, and the family camping stopped. What remained was a lifelong attachment to wild places.",
      },
      {
        type: "paragraph",
        text: "Scouting introduced him to backpacking and to adults who took the role of mentor. He earned Eagle Scout before he turned 18. In his senior year a high-school leadership teacher took the class to Sunrise Lakes and the summit of Clouds Rest, 9,926 feet, the highest point Scott had stood on, and a summit that required him to deal with a fear of heights. He has described that peak as the moment a passion became a calling: to pass on what his mother and his mentors had given him.",
      },
      {
        type: "paragraph",
        text: "In 1996, after a master’s in counseling and a thesis on youth development outdoors, he founded the Yosemite High Country Adventure. It ran from 1996 to 2007 under other nonprofits. In 2007 Lasting Adventures was incorporated as its own public-benefit guide service, with a mission to provide positive youth development and educational opportunities through safe outdoor experiences, and charitable help so disadvantaged youth could take part.",
      },
      {
        type: "paragraph",
        text: "In 2010 the guide service opened day hikes and backpacking trips to adults, families, and the general public. That work supplies much of the money used to scholarship more youth onto summer camps.",
      },
      {
        type: "paragraph",
        text: "Since 1997 the organization has led multi-day wilderness adventures for more than 5,500 youth, and nearly a quarter of those participants came on a scholarship. Since 2010 the guide service has taken another 10,700 adults and families on day hikes, camping trips, and backpacks. The programs are now in Yosemite, Olympic, Lassen Volcanic, Joshua Tree, and Sequoia–Kings Canyon, and on the Inyo National Forest.",
      },
      {
        type: "links",
        items: [
          { href: "/our-team/", label: "Our team" },
          { href: "/programs/", label: "Programs" },
        ],
      },
    ],
  }),
  page({
    path: "/faqs",
    title: "FAQs",
    seoTitle: "Frequently asked questions",
    description: "What Lasting Adventures is, who the youth programs are for, how scholarships work, and how to book.",
    template: "faq",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "Short answers from the mission, the scholarship program, and the booking rules the office already publishes. If yours is not here, call 1-800-513-8651.",
      },
    ],
    faqs: [
      {
        question: "What is Lasting Adventures?",
        answer:
          "A 501(c)(3) public benefit nonprofit based in Groveland, California. It fosters environmental stewardship, teaches responsible recreation, and uses wilderness trips for personal growth, with a particular focus on youth, families, and communities with less access to wild land.",
      },
      {
        question: "Who are the youth programs for?",
        answer:
          "Youth programs are for students entering grades 6 through 12. They run in Yosemite, Olympic, Sequoia–Kings Canyon, and Joshua Tree, with group programs in Lassen Volcanic and a high-Sierra route on the Inyo National Forest. Grade levels refer to the school year participants will be entering in the fall following their summer adventure. Age requirements may also apply. Entering grades and previous experience are printed on each trip.",
      },
      {
        question: "How do scholarships work?",
        answer:
          "Applications are accepted on a rolling basis and considered for partial or full aid. Summer-camp scholarships are for youth who need help paying for a camp. Group scholarships go to organizations whose mission includes getting youth outdoors. The forms are on the scholarships page. If a family cannot use the form, email Staff@LastingAdventures.org.",
      },
      {
        question: "How does the guide service relate to the nonprofit?",
        answer:
          "They are one organization. Day hikes, camping, and adult backpacks opened in 2010. Revenue from that guide service supplies much of what it takes to put more young people on scholarship. Profits from the guide service and from paid camp programs go back into the youth program.",
      },
      {
        question: "How do I book?",
        answer:
          "Open the trip and request dates, or call 1-800-513-8651. A request emails Staff@LastingAdventures.org with the trip name filled in. Trips that have a public listing can also be booked on the calendar.",
      },
      {
        question: "Can I cancel?",
        answer:
          "Cancel within 48 hours of booking for a full refund. Cancel up to 30 days before the trip for a transferable lifetime credit. Date changes are free when made at least 30 days before both the current date and the new one. Departures stay tentative until they are confirmed about 23–24 weeks out.",
      },
      {
        question: "Do you run trips for schools and scouts?",
        answer:
          "Yes. Schools, clubs, and other groups can book a custom outdoor-education course, usually three to seven days. Scout troops of eight or more can book a discounted custom trip. Write Groups@LastingAdventures.org with ages, group size, and the weeks you have.",
      },
    ],
  }),
  page({
    path: "/our-team",
    title: "Our team",
    seoTitle: "Our team",
    description: "The people who run Lasting Adventures, including founder Scott Gehrman and operations director William Heaps.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "heading",
        text: "Scott Gehrman, executive director and founder",
      },
      {
        type: "paragraph",
        text: "Scott founded Lasting Adventures and has led the Yosemite High Country Adventure since 1997, with more than 5,000 miles of guiding in the Yosemite backcountry. He is a credentialed school administrator and counselor with more than 25 years of youth work. He earned a bachelor’s in psychology and a master’s in counseling at Sonoma State University, holds a Wilderness First Responder certification through the Wilderness Medicine Institute of NOLS, and is trained in outdoor emergency care. He still guides youth camps each season. Off the trail, he snowboards in Tahoe.",
      },
      {
        type: "heading",
        text: "William Heaps, operations director",
      },
      {
        type: "paragraph",
        text: "Will learned the outdoors in Appalachia, found a taste for adventure in the Rockies, and settled in the Sierra. He became an Eagle Scout, then a climber and canyoneer in college. He graduated in therapeutic recreation, worked as a therapist near Zion, and started guiding full time with Lasting Adventures in the summer of 2015. He now teaches those skills to his partner and two daughters.",
      },
      {
        type: "paragraph",
        text: "The year-round team also includes Matthew Schilowitz, Kara Maceross, Hannah Jeruc, and Eric Meyer. Kara Maceross and William Heaps are the partnership coordinators for sponsors.",
      },
      {
        type: "links",
        items: [
          { href: "/working-for-lasting-adventures/", label: "Work a season" },
          { href: "/board-of-directors/", label: "Board of directors" },
          { href: "/contact/", label: "Contact the office" },
        ],
      },
    ],
  }),
  page({
    path: "/board-of-directors",
    title: "Board of directors",
    seoTitle: "Board of directors",
    description: "The board of Lasting Adventures, including chairman Jansen Hayhurst and director Michael Cramer.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "heading",
        text: "Jansen Hayhurst, chairman",
      },
      {
        type: "paragraph",
        text: "Jansen has been with Lasting Adventures since its founding in 1996. He started as a youth on one of the earliest trips and now chairs the board. He retired from the United States Marine Corps as a helicopter pilot and lives in northern Colorado with his wife, three children, two dogs, and a betta fish.",
      },
      {
        type: "heading",
        text: "Michael Cramer, director",
      },
      {
        type: "paragraph",
        text: "Michael is one of the original board members and lives in North Lake Tahoe. He is a real estate advisor and a backpacker. He brings experience in transactions, lending, and property management, and he has coached and volunteered in his community. He and his wife Lorrie have been married for more than thirty years and have two sons.",
      },
      {
        type: "paragraph",
        text: "Scott Gehrman, the founder, directs operations and staff and still guides youth camps each season. His account of why the organization exists is on the history page.",
      },
      {
        type: "links",
        items: [
          { href: "/history/", label: "History" },
          { href: "/our-team/", label: "Staff" },
        ],
      },
    ],
  }),
  page({
    path: "/working-for-lasting-adventures",
    title: "Working for Lasting Adventures",
    seoTitle: "Guide and camp jobs",
    description: "Seasonal guide and camp jobs with Lasting Adventures. Applications go to the Groveland office.",
    template: "article",
    kicker: "About",
    blocks: [
      {
        type: "paragraph",
        text: "Lasting Adventures hires guides and camp staff for the summer season and for scheduled trips. The office reviews applications until the positions are filled.",
      },
      {
        type: "paragraph",
        text: "Email Staff@LastingAdventures.org with your outdoor experience, the ages you have worked with, any wilderness medicine certification you hold, and the months you can work.",
      },
      {
        type: "list",
        items: [
          "Where you have guided or instructed, and for which ages",
          "Wilderness First Responder or equivalent medical training, if you hold it",
          "The parks you want to work in and the months you are available",
        ],
      },
      {
        type: "links",
        items: [{ href: "/contact/", label: "Contact the office" }],
      },
    ],
  }),
  page({
    path: "/yosemite-outdoor-education",
    title: "Yosemite National Park",
    seoTitle: "Yosemite youth programs",
    description: "Backpacking summer camps in Yosemite for students entering grades 6 through 12, from a first trip to a leadership expedition.",
    template: "article",
    kicker: "Programs",
    blocks: [
      {
        type: "paragraph",
        text: "Yosemite backpacking camps are the program Lasting Adventures started with. Since 1997 the organization has provided scholarships so young people who could not otherwise afford the park can still go.",
      },
      {
        type: "paragraph",
        text: "Camps include a first backpack for younger participants, high-country trips for teens, programs for young women, and a longer leadership expedition. Most days are three to five hours of walking, with a layover the group chooses. Guides carry participants to well-known places and to quieter lakes, waterfalls, and meadows. Gear for the youth programs is outfitted with partners including Gregory.",
      },
      {
        type: "paragraph",
        text: "The point of the week is not only the view. Guides trained in adventure-based programming use the day for goal setting, group tasks, and a debrief, often around a fire, plus backpacking skills and Leave No Trace.",
      },
      scholarshipAppeal,
    ],
  }),
  page({
    path: "/olympic-national-park-summer-camp-for-kids",
    title: "Olympic National Park",
    seoTitle: "Olympic National Park youth camps",
    description: "Youth backpacking camps on the Olympic coast, in the rainforest, and in the alpine country of the park.",
    template: "article",
    kicker: "Programs",
    blocks: [
      {
        type: "paragraph",
        text: "The Yosemite camp model now runs in Olympic National Park: a shorter introduction for students entering grades 6–8, teen backpacks for students entering grades 9–12, and a young women’s program. The landscape is the Pacific coast, mossy rainforest, and alpine crests.",
      },
      {
        type: "paragraph",
        text: "The younger coastal camp uses shorter days. Campers look into tide pools and sea caves, sleep on the beach, and walk trails that move between headlands and old-growth forest. Teen trips spend more of the day on the trail, with one layover the group agrees on. Hiking days are often four to six hours.",
      },
      scholarshipAppeal,
    ],
  }),
  page({
    path: "/lassen-outdoor-summer-camps",
    title: "Lassen Volcanic National Park",
    seoTitle: "Lassen Volcanic group programs",
    description: "Private group adventures in Lassen Volcanic National Park for youth and adults.",
    template: "article",
    kicker: "Programs",
    blocks: [
      {
        type: "paragraph",
        text: "Lassen programs are private group adventures for youth, adults, or both. The park’s curriculum is the landscape itself: volcanoes, cinder cones, lakes, boiling mud pots, and steam vents. A usual route includes the Cinder Cone and quieter volcanic lakes and hydrothermal areas.",
      },
      {
        type: "paragraph",
        text: "Days on the trail are typically four to six hours, with a layover the group chooses. Guides add games and a debrief so the trip is also a team experience, not only a tour of the geology. There is no standing public departure list for Lassen. Tell the office who is coming and which week you have.",
      },
      scholarshipAppeal,
      {
        type: "links",
        items: [
          { href: "/contact/", label: "Contact the office" },
        ],
      },
    ],
  }),
  page({
    path: "/joshua-tree-national-park-youth-camps",
    title: "Joshua Tree National Park",
    seoTitle: "Joshua Tree youth camps",
    description: "A five-day winter backpacking camp in Joshua Tree National Park for students entering grades 8–12.",
    template: "article",
    kicker: "Programs",
    blocks: [
      {
        type: "paragraph",
        text: "The Joshua Tree program is a winter backpack for students entering grades 8–12, added for the 2023–2024 winter. The route crosses Joshua tree woodland, rocky summits, canyons, and mining ruins. Days are about four to six hours, with a layover the group chooses.",
      },
      {
        type: "paragraph",
        text: "The camp is built for new and experienced backpackers. Teamwork starts on the first day. Guides teach the desert’s plants, animals, geology, and human history along with camp skills and Leave No Trace.",
      },
      scholarshipAppeal,
    ],
  }),
  page({
    path: "/adventure-based-outdoor-education",
    title: "Schools and outdoor education",
    seoTitle: "Adventure-based outdoor education",
    description: "Custom outdoor education for schools, clubs, teams, and other groups in the national parks where Lasting Adventures guides.",
    template: "article",
    kicker: "Programs",
    blocks: [
      {
        type: "paragraph",
        text: "Alongside the summer camps, Lasting Adventures builds reduced-rate outdoor education for public and private schools, clubs, sports teams, scouts, and other groups. Courses run in the parks where the organization already guides, including Joshua Tree and Olympic, and they are planned with the group’s own leaders.",
      },
      {
        type: "paragraph",
        text: "A course is usually three to seven days, with a curriculum and a backpacking itinerary made for that group. The daily pattern comes from more than two decades of youth work in Yosemite. The four tests for an activity are the same ones used on every youth trip: significant, challenging, supportive, and fun.",
      },
      {
        type: "heading",
        text: "Course emphases",
      },
      {
        type: "list",
        items: [
          "Geology, natural history, cultural history, and environmental science",
          "Watersheds, rivers, and lakes",
          "Leadership, team building, communication, and problem solving",
          "Academic habits and goal setting",
          "Backpacking skills, backcountry ethics, and environmental awareness",
        ],
      },
      {
        type: "note",
        text: "“The Lasting Adventures program provides for an invaluable growth opportunity for our students in the natural classroom of Yosemite. The staff understand how to push young people towards challenging goals while providing constant support.” — Ingermarie Davis, San Carlos Charter Learning Center",
      },
      {
        type: "links",
        items: [
          { href: "/contact/", label: "Contact the office" },
          { href: groupScholarshipForm, label: "Ask about group aid", note: "Opens the group form" },
        ],
      },
    ],
  }),
  page({
    path: "/yosemite-boy-girl-scouts-trips",
    title: "Scout trips",
    seoTitle: "Scout trips",
    description: "Custom backpacking adventures for scout troops of eight or more, at a discounted rate.",
    template: "article",
    kicker: "Programs",
    blocks: [
      {
        type: "paragraph",
        text: "Lasting Adventures was founded by an Eagle Scout. Troops of eight or more can book a custom adventure at a discounted rate. A portion of scholarship gifts supports scout programs.",
      },
      {
        type: "paragraph",
        text: "A troop trip is usually three to seven days and can cover 25 to 50 miles, with four to five hours of hiking and time to fish or swim. Mornings start with a circle: games, highlights, praise, stretching, the map, and a goal for the day. Guides practice Leave No Trace for the length of the trip.",
      },
      {
        type: "list",
        items: [
          "Leave No Trace",
          "Leadership and team building",
          "Group communication and problem solving",
          "Backpacking skills, ethics, and environmental awareness",
        ],
      },
      {
        type: "paragraph",
        text: "Yosemite, Olympic, and Sequoia–Kings Canyon run May through October. Joshua Tree runs November through March. Spring and fall can be a long weekend. Summer weeks should be booked early. A troop that already has its own systems can also hire a single guide.",
      },
      {
        type: "heading",
        text: "What a custom scout trip includes",
      },
      {
        type: "list",
        items: [
          "Guides and counselors",
          "Permits and insurance",
          "Meals on the trail",
          "Backpack, sleeping bag and pad, tent, and eating gear",
          "A souvenir T-shirt",
        ],
      },
      {
        type: "note",
        text: "Write Groups@LastingAdventures.org with the unit, the entering grades, and the weeks you have. Scholarship details can go in the group inquiry form.",
      },
      {
        type: "links",
        items: [
          { href: "/contact/", label: "Contact the office" },
          { href: "/programs/", label: "Youth programs" },
        ],
      },
    ],
  }),
  page({
    path: "/inyo-national-forest-trips",
    title: "Inyo National Forest",
    seoTitle: "Inyo National Forest youth trips",
    description: "A six-day alpine backpack from Mammoth Lakes through the Ansel Adams Wilderness into Yosemite, for students entering grades 9–12.",
    template: "article",
    kicker: "Programs",
    blocks: [
      {
        type: "paragraph",
        text: "The Inyo program started in 2024. It is a six-day backpack for students entering grades 9–12, from Mammoth Lakes through the Ansel Adams Wilderness and over passes into the Yosemite high country. Camp is beside alpine lakes, with 13,000-foot peaks overhead. Most trips have a chance to climb a summit or walk to a nearby lake, waterfall, or geologic feature. Ancient bristlecone pines are part of the country the route travels.",
      },
      {
        type: "paragraph",
        text: "Days are about four to six hours, with one layover. Guides teach natural and human history, backpacking, and leadership inside the same daily pattern used on the other youth trips: a goal, a group task, a debrief, and Leave No Trace.",
      },
      scholarshipAppeal,
      {
        type: "links",
        items: [{ href: "/contact/", label: "Contact the office" }],
      },
    ],
  }),
  page({
    path: "/family-programs",
    title: "Family programs",
    seoTitle: "Family programs",
    description: "Guided days and backpacks for families, private or shared, with gear and meals included on the overnight trips.",
    template: "article",
    kicker: "Programs",
    blocks: [
      {
        type: "paragraph",
        text: "Family trips grew out of the youth camps. A family can come for a day or a week, with children who are still young or already grown. The office looks at ages, fitness, and previous backpacking, then helps choose highlights and an itinerary. A trip can be private or shared with other guests. A private trip can add a guide.",
      },
      {
        type: "heading",
        text: "What a family trip includes",
      },
      {
        type: "list",
        items: [
          "Guides trained in youth development and adventure programming",
          "Gear on overnight trips: packs, tents, sleep system, and kitchen",
          "Meals planned with the family, including most dietary needs",
          "Trail knowledge, stories told for the ages in the group, and games",
        ],
      },
      scholarshipAppeal,
    ],
  }),
  page({
    path: "/scholarships",
    title: "Scholarships",
    seoTitle: "Scholarships",
    description: "Partial and full scholarships for summer camps and for groups bringing youth outdoors.",
    template: "article",
    kicker: "Support",
    blocks: [
      {
        type: "paragraph",
        text: "Lasting Adventures has shared national parks with more than 5,500 youth since 1997 and has given nearly 1,500 scholarships to young people who could not have paid to go. Applications stay open, and each one is considered for partial or full aid.",
      },
      {
        type: "heading",
        text: "Summer camps",
      },
      {
        type: "paragraph",
        text: "These awards are for youth and teens who need financial help to attend a summer camp. Families without a Google account can email Staff@LastingAdventures.org instead of using the form.",
      },
      {
        type: "heading",
        text: "Groups",
      },
      {
        type: "paragraph",
        text: "Group scholarships go to organizations that are trying to get youth onto public land and cannot cover the cost. Past partners include Camp Bob Waldorf, Determined to Succeed, and SOS Outreach. The scholarship program is also the main way the organization acts on its JEDI commitment.",
      },
      {
        type: "note",
        text: "“This program is absolutely amazing. Our 15 year old daughter had a blast and will never forget her experience. The staff were beyond amazing. We were blessed with a great scholarship for our daughter and will forever be grateful.” — a parent, on Tripadvisor",
      },
      {
        type: "links",
        items: [
          { href: summerScholarshipForm, label: "Apply for a summer camp scholarship", note: "The form published on the current scholarships page" },
          { href: groupScholarshipForm, label: "Apply for a group scholarship", note: "For organizations" },
          { href: "/donate/", label: "Make a scholarship possible" },
          { href: "/justice-equity-diversity-inclusion/", label: "Why scholarships exist" },
        ],
      },
    ],
  }),
  page({
    path: "/donate",
    title: "Support Lasting Adventures",
    seoTitle: "Support Lasting Adventures",
    description: "Tax-deductible gifts to Lasting Adventures, Inc., a 501(c)(3), support scholarships for youth and families.",
    template: "article",
    kicker: "Support",
    blocks: [
      {
        type: "paragraph",
        text: "“Must we always teach our children with books? Let them look at the stars and the mountains above. Let them look at the waters and the trees and flowers on Earth. Then they will begin to think, and to think is the beginning of a real education.” — David Polis",
      },
      {
        type: "paragraph",
        text: "Since 1997, gifts have helped send more than 5,000 children into the parks and funded nearly 1,500 scholarships. A contribution to Lasting Adventures, Inc. is tax-deductible. The office can tell you what a gift is used for and send an acknowledgment.",
      },
      {
        type: "paragraph",
        text: "To give, call 1-800-513-8651 or email Staff@LastingAdventures.org with the amount and whether it is for the scholarship fund. The office sends the secure card form. This page does not take card numbers.",
      },
      {
        type: "links",
        items: [
          { href: "/scholarships/", label: "Where scholarships go" },
          { href: "/current-sponsors/", label: "Sponsor a program" },
          { href: "/contact/", label: "Contact the office" },
        ],
      },
    ],
  }),
  page({
    path: "/current-sponsors",
    title: "Corporate sponsors",
    seoTitle: "Corporate sponsors",
    description: "How brands partner with Lasting Adventures to equip youth programs and fund scholarships.",
    template: "article",
    kicker: "Support",
    blocks: [
      {
        type: "paragraph",
        text: "Corporate sponsors equip the programs and widen the scholarship fund. In return, Lasting Adventures offers a partnership promotion program: co-marketing that a brand cannot get on its own, plus the tax treatment of a gift to a 501(c)(3).",
      },
      {
        type: "heading",
        text: "What a partner can receive",
      },
      {
        type: "list",
        items: [
          "Product use by guides, and sampling among the people who come on trips each year",
          "A place in the gear the guides actually recommend",
          "Feedback from guides and the gear manager",
          "A logo listing, a press note to the newsletter list, a blog story, social posts, and photos of the product in the parks",
        ],
      },
      {
        type: "paragraph",
        text: "The partnership coordinators are Kara Maceross and William Heaps. To nominate a brand, email Staff@LastingAdventures.org.",
      },
      {
        type: "links",
        items: [{ href: "/contact/", label: "Write the office" }],
      },
    ],
  }),
  page({
    path: "/our-giving",
    title: "Our giving",
    seoTitle: "Our giving",
    description: "Organizations Lasting Adventures supports alongside its own scholarship program.",
    template: "article",
    kicker: "Support",
    blocks: [
      {
        type: "paragraph",
        text: "Beyond scholarships for children and families, Lasting Adventures raises money for other groups with a similar purpose, and for neighbors who needed help. These are organizations the fundraising has supported:",
      },
      {
        type: "list",
        items: [
          "California Wildfire Relief",
          "Camp Bob Waldorf",
          "Boys & Girls Clubs of the North Valley, Chico",
          "Boulder Valley Women’s Health Center",
          "Determined to Succeed",
          "SOS Outreach",
          "Tuolumne River Trust",
          "United Negro College Foundation",
          "Yosemite Conservancy",
          "Yosemite Gateway Partners",
          "Outdoor Women’s Alliance",
          "Latino Outdoors",
          "Women Conquering Cancer",
          "Groveland Grocery Fund, during COVID",
          "Groveland schools",
        ],
      },
    ],
  }),
  page({
    path: "/contact",
    title: "Contact",
    seoTitle: "Contact Lasting Adventures",
    description: "Call, email, or write Lasting Adventures in Groveland, California.",
    template: "contact",
    kicker: "Contact",
    blocks: [
      {
        type: "paragraph",
        text: "The Groveland office answers the phone, books trips, and sends packing lists and meeting plans. A message here goes to Staff@LastingAdventures.org. Groups can also write Groups@LastingAdventures.org.",
      },
    ],
  }),
];
