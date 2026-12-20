import { normalizeMenuHref, parseSiteMenus, publicMenuHref } from "./menu-types";

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

assert(publicMenuHref("/half-dome") === "/half-dome/", "internal paths get a trailing slash");
assert(publicMenuHref("/") === "/", "home stays /");
assert(publicMenuHref("/llms.txt") === "/llms.txt", "files keep their ending");
assert(normalizeMenuHref("guided-day-hikes") === "/guided-day-hikes/", "bare paths become site addresses");
assert(normalizeMenuHref("https://lastingadventures.org/") === "https://lastingadventures.org/", "outside links stay intact");
assert(normalizeMenuHref("javascript:alert(1)") === null, "unsafe links are dropped");

const parsed = parseSiteMenus({
  header: [
    {
      id: "trips",
      label: "Trips",
      href: "/trip-finder",
      children: [{ label: "Day Hikes", href: "/guided-day-hikes" }, { label: "", href: "/missing" }],
    },
  ],
  footer: [{ title: "Plan", links: [{ label: "FAQs", href: "/resources/faq" }] }],
  legal: [{ label: "Privacy", href: "/about-lasting-adventures/privacy-policy" }],
});

assert(parsed?.header[0]?.href === "/trip-finder/", "header hrefs are normalized");
assert(parsed?.header[0]?.children.length === 1, "blank child labels are dropped");
assert(parsed?.footer[0]?.links[0]?.href === "/resources/faq/", "footer hrefs are normalized");
assert(parseSiteMenus({ header: [] }) === null, "an empty header is not a saved menu");

console.log("menus ok");
