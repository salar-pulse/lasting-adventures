#!/usr/bin/env python3
"""Copy long-form page HTML from lastingadventures.com.

Skips the journal (/blog/ and the post sitemap). Structured trip facts
in trips.json are left alone; this only stores the prose, itineraries,
lists, and photos that sit under each URL.
"""

from __future__ import annotations

import json
import re
import ssl
import time
import urllib.request
from pathlib import Path

from bs4 import BeautifulSoup, Comment, NavigableString, Tag

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "content" / "longform"
TRIPS = ROOT / "src" / "content" / "trips.json"
UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
)
SKIP = {"/", "/trip-finder", "/mytrip"}
DROP_TEXT = {
    "view trip dates",
    "check availability",
    "book now",
    "learn more",
    "read more",
    "- read more",
    "read less",
    "add your heading text here",
    "×",
    "x",
}

SKIP_WIDGET_PREFIXES = (
    "nav-menu",
    "mega-menu",
    "social-icons",
    "theme-site-logo",
    "jet-listing-grid",
    "menu-anchor",
)


def clean_ws(value: str) -> str:
    return re.sub(r"\s+", " ", value or "").strip()


def boundary_space(prev_text: str, next_text: str) -> bool:
    if not prev_text or not next_text:
        return False
    left, right = prev_text[-1], next_text[0]
    if left.isspace() or right.isspace():
        return False
    if left in "([/“\"'" or right in ".,;:!?)]”\"'%":
        return False
    return True


def normalize_path(url: str) -> str:
    path = url
    for prefix in (
        "https://www.lastingadventures.com",
        "http://www.lastingadventures.com",
        "https://lastingadventures.com",
        "http://lastingadventures.com",
    ):
        if path.startswith(prefix):
            path = path[len(prefix) :]
            break
    path = path.split("?")[0].split("#")[0]
    if not path.startswith("/"):
        path = "/" + path
    if path != "/":
        path = path.rstrip("/")
    return path


def is_blog(path: str) -> bool:
    return path == "/blog" or path.startswith("/blog/")


def rewrite_href(href: str | None) -> str | None:
    if not href:
        return None
    href = href.strip()
    if href.startswith(("javascript:", "data:")) or href.startswith("#"):
        return None
    if href.startswith(("mailto:", "tel:")):
        return href
    path = href
    for prefix in (
        "https://www.lastingadventures.com",
        "http://www.lastingadventures.com",
        "https://lastingadventures.com",
        "http://lastingadventures.com",
    ):
        if href.startswith(prefix):
            path = href[len(prefix) :] or "/"
            break
    else:
        if href.startswith("/"):
            path = href
        else:
            return href
    bare = path.split("?")[0].split("#")[0]
    bare = bare if bare.startswith("/") else "/" + bare
    if bare != "/" and not bare.endswith("/"):
        bare += "/"
    return bare


def img_src(tag: Tag) -> str | None:
    src = (tag.get("src") or tag.get("data-src") or tag.get("data-lazy-src") or "").strip()
    if not src or src.startswith("data:"):
        src = (tag.get("data-src") or tag.get("data-lazy-src") or "").strip()
    if not src or src.startswith("data:"):
        return None
    if src.startswith("//"):
        src = "https:" + src
    if src.startswith("/"):
        src = "https://lastingadventures.com" + src
    if not src.startswith("http"):
        return None
    lowered = src.lower()
    if any(bit in lowered for bit in ("wp-review-slider", "tripadvisor_stars", "svgicons", "placeholder", "all-inclusive.png")):
        return None
    classes = " ".join(tag.get("class") or []).lower()
    if any(bit in classes for bit in ("avatar", "star", "icon", "logo")):
        return None
    return src


def should_skip(tag: Tag) -> bool:
    if tag.name in {"script", "style", "noscript", "svg", "iframe", "form", "input", "textarea", "select", "button", "video"}:
        return True
    widget = tag.get("data-widget_type") or ""
    if widget.startswith(SKIP_WIDGET_PREFIXES):
        return True
    if tag.get("data-elementor-type") in {"header", "footer", "popup"}:
        return True
    classes = " ".join(tag.get("class") or [])
    if any(
        bit in classes
        for bit in (
            "elementor-widget-nav-menu",
            "elementor-widget-mega-menu",
            "elementor-widget-jet-listing-grid",
            "elementor-widget-social-icons",
            "wprevmodal",
            "elementor-location-popup",
            "wprs_rd_more",
            "wprs_rd_less",
            "wprevpro_btn_show_rdpop",
        )
    ):
        return True
    return False


def make_img(soup: BeautifulSoup, src: str, alt: str) -> Tag:
    img = soup.new_tag("img")
    img["src"] = src
    img["alt"] = clean_ws(alt)[:180]
    img["loading"] = "lazy"
    return img


def gallery_from(soup: BeautifulSoup, tag: Tag) -> Tag | None:
    seen: list[tuple[str, str]] = []
    have: set[str] = set()
    for img in tag.find_all("img"):
        src = img_src(img)
        if not src or src in have:
            continue
        have.add(src)
        seen.append((src, img.get("alt") or ""))
    if len(seen) < 2:
        return None
    wrap = soup.new_tag("div")
    wrap["class"] = "gallery"
    for src, alt in seen:
        wrap.append(make_img(soup, src, alt))
    return wrap


def review_blocks(soup: BeautifulSoup, tag: Tag) -> list[Tag]:
    blocks: list[Tag] = []
    cards = tag.select(".outerrevdiv")
    if not cards:
        return blocks
    for card in cards:
        title_el = card.select_one(".wprevreviewtitle")
        text_el = card.select_one(".readmoretextdiv") or card.select_one(".indrevtxt")
        name_el = card.select_one(".wprevname") or card.select_one(".t6displayname")
        date_el = card.select_one(".wprevdate") or card.select_one(".wprev_showdate_T1") or card.select_one(".wprev_showdate_T6")
        title = clean_ws(title_el.get_text(" ", strip=True) if title_el else "")
        if text_el:
            clone = BeautifulSoup(str(text_el), "html.parser")
            for node in clone.select(".wprevreviewtitle, .wprevpro_star_imgs_T1, .wprevpro_verified_svg, .svgicons"):
                node.decompose()
            text = clean_ws(clone.get_text(" ", strip=True))
        else:
            text = ""
        name = clean_ws(name_el.get_text(" ", strip=True) if name_el else "")
        date = clean_ws(date_el.get_text(" ", strip=True) if date_el else "")
        if len(text) < 40:
            continue
        quote = soup.new_tag("blockquote")
        if title:
            heading = soup.new_tag("p")
            strong = soup.new_tag("strong")
            strong.string = title
            heading.append(strong)
            quote.append(heading)
        body = soup.new_tag("p")
        body.string = text
        quote.append(body)
        who = " · ".join(bit for bit in (name, date) if bit)
        if who:
            foot = soup.new_tag("p")
            foot.string = who
            quote.append(foot)
        blocks.append(quote)
    return blocks


class Cleaner:
    def __init__(self, soup: BeautifulSoup):
        self.soup = soup

    def inline_children(self, tag: Tag) -> list:
        nodes = []
        for child in tag.children:
            if isinstance(child, Comment):
                continue
            if isinstance(child, NavigableString):
                text = clean_ws(str(child))
                if text:
                    nodes.append(text)
                continue
            if not isinstance(child, Tag) or should_skip(child):
                continue
            if child.name == "br":
                nodes.append(self.soup.new_tag("br"))
                continue
            if child.name == "img":
                src = img_src(child)
                if src:
                    nodes.append(make_img(self.soup, src, child.get("alt") or ""))
                continue
            if child.name == "a":
                href = rewrite_href(child.get("href"))
                label = clean_ws(child.get_text("", strip=True))
                if href and label and label.lower() not in DROP_TEXT:
                    link = self.soup.new_tag("a")
                    link["href"] = href
                    link.string = label
                    nodes.append(link)
                elif label and label.lower() not in DROP_TEXT:
                    nodes.append(label)
                continue
            if child.name in {"strong", "b", "em", "i", "sup", "sub"}:
                inner = clean_ws(child.get_text(" ", strip=True))
                if not inner or inner.lower() in DROP_TEXT:
                    continue
                el = self.soup.new_tag("strong" if child.name in {"strong", "b"} else "em" if child.name in {"em", "i"} else child.name)
                el.string = inner
                nodes.append(el)
                continue
            # unwrap spans and other inline wrappers
            nodes.extend(self.inline_children(child))
        return nodes

    def add_inline(self, parent: Tag, nodes: list) -> None:
        for node in nodes:
            if isinstance(node, str):
                node = clean_ws(node)
                if not node:
                    continue
            next_text = node if isinstance(node, str) else node.get_text()
            if parent.contents and next_text:
                prev = parent.contents[-1]
                prev_text = str(prev) if isinstance(prev, NavigableString) else prev.get_text()
                if boundary_space(prev_text, next_text):
                    if isinstance(prev, NavigableString):
                        prev.replace_with(str(prev) + " ")
                    else:
                        parent.append(" ")
            if isinstance(node, str):
                if parent.contents and isinstance(parent.contents[-1], NavigableString):
                    parent.contents[-1].replace_with(str(parent.contents[-1]) + node)
                else:
                    parent.append(node)
            else:
                parent.append(node)

    def paragraph(self, nodes: list) -> Tag | None:
        if not nodes:
            return None
        text = clean_ws("".join(n if isinstance(n, str) else n.get_text(" ", strip=True) for n in nodes))
        if text.lower() in DROP_TEXT or len(text) == 0:
            if not any(isinstance(n, Tag) and n.name == "img" for n in nodes):
                return None
        p = self.soup.new_tag("p")
        self.add_inline(p, nodes)
        return p

    def heading(self, level: int, tag: Tag) -> Tag | None:
        text = clean_ws(tag.get_text(" ", strip=True))
        if not text or text.lower() in DROP_TEXT:
            return None
        h = self.soup.new_tag(f"h{level}")
        h.string = text
        return h

    def table(self, tag: Tag) -> Tag | None:
        table = self.soup.new_tag("table")
        for tr in tag.find_all("tr"):
            row = self.soup.new_tag("tr")
            cells = tr.find_all(["th", "td"], recursive=False)
            if not cells:
                cells = tr.find_all(["th", "td"])
            for cell in cells:
                el = self.soup.new_tag("th" if cell.name == "th" else "td")
                bits = self.inline_children(cell)
                if not bits:
                    text = clean_ws(cell.get_text(" ", strip=True))
                    if text:
                        bits = [text]
                self.add_inline(el, bits)
                if el.get_text(strip=True):
                    row.append(el)
            if row.contents:
                table.append(row)
        return table if table.find("tr") else None

    def list_blocks(self, tag: Tag) -> list[Tag]:
        out: list[Tag] = []
        items: list[Tag] = []

        def flush() -> None:
            nonlocal items
            if not items:
                return
            lst = self.soup.new_tag(tag.name)
            for item in items:
                lst.append(item)
            out.append(lst)
            items = []

        for child in tag.children:
            if not isinstance(child, Tag):
                continue
            if child.name in {"h2", "h3", "h4", "h5", "h6"}:
                flush()
                out.extend(self.blocks(child))
                continue
            if child.name in {"ul", "ol"}:
                flush()
                out.extend(self.list_blocks(child))
                continue
            if child.name != "li":
                continue
            item = self.soup.new_tag("li")
            blocks = self.blocks(child)
            if len(blocks) == 1 and blocks[0].name == "p":
                self.add_inline(item, list(blocks[0].contents))
            else:
                for block in blocks:
                    item.append(block)
            if item.get_text(strip=True) or item.find("img"):
                items.append(item)
        flush()
        return out

    def blocks(self, tag: Tag) -> list[Tag]:
        if should_skip(tag):
            return []
        classes = " ".join(tag.get("class") or [])
        widget = tag.get("data-widget_type") or ""

        if "wprevpro" in classes or "wprev-slick-slider" in classes:
            return review_blocks(self.soup, tag)

        if widget.startswith("image-carousel") or (
            "swiper" in classes and "wprev" not in classes and tag.select_one("img.swiper-slide-image")
        ):
            gallery = gallery_from(self.soup, tag)
            return [gallery] if gallery else []

        if "e-n-tab-title-text" in classes:
            heading = self.heading(2, tag)
            return [heading] if heading else []
        if "e-n-accordion-item-title-text" in classes:
            heading = self.heading(3, tag)
            return [heading] if heading else []

        if tag.name in {"h1", "h2", "h3", "h4", "h5", "h6"}:
            level = min(int(tag.name[1]), 4)
            if level == 1:
                level = 2
            heading = self.heading(level, tag)
            return [heading] if heading else []

        if tag.name == "table":
            built = self.table(tag)
            return [built] if built else []

        if tag.name in {"ul", "ol"}:
            return self.list_blocks(tag)

        if tag.name == "img":
            src = img_src(tag)
            return [make_img(self.soup, src, tag.get("alt") or "")] if src else []

        if tag.name in {"p", "blockquote", "li", "td", "th", "figcaption"} or widget.startswith("text-editor") or widget.startswith("heading") or widget.startswith("icon-box"):
            # Fall through to child walk so nested blocks survive.
            pass

        found: list[Tag] = []
        inline: list = []

        def flush() -> None:
            nonlocal inline
            paragraph = self.paragraph(inline)
            inline = []
            if paragraph is not None:
                found.append(paragraph)

        for child in list(tag.children):
            if isinstance(child, Comment):
                continue
            if isinstance(child, NavigableString):
                text = clean_ws(str(child))
                if text:
                    inline.append(text)
                continue
            if not isinstance(child, Tag) or should_skip(child):
                continue
            if child.name in {"h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "table", "blockquote"} or self.opens_block(child):
                flush()
                found.extend(self.blocks(child))
                continue
            if child.name == "img":
                src = img_src(child)
                if src:
                    inline.append(make_img(self.soup, src, child.get("alt") or ""))
                continue
            if child.name == "br":
                inline.append(self.soup.new_tag("br"))
                continue
            if child.name == "a":
                href = rewrite_href(child.get("href"))
                label = clean_ws(child.get_text("", strip=True))
                if href and label and label.lower() not in DROP_TEXT:
                    link = self.soup.new_tag("a")
                    link["href"] = href
                    link.string = label
                    inline.append(link)
                elif label and label.lower() not in DROP_TEXT:
                    inline.append(label)
                continue
            if child.name in {"strong", "b", "em", "i"}:
                inner = self.inline_children(child)
                inline.extend(inner)
                continue
            # container: if it only holds inline, keep it inline; otherwise break out
            if self.opens_block(child) or child.find(["h1", "h2", "h3", "h4", "p", "ul", "ol", "table", "blockquote", "img"]):
                flush()
                found.extend(self.blocks(child))
            else:
                inline.extend(self.inline_children(child))
        flush()
        return found

    def opens_block(self, tag: Tag) -> bool:
        widget = tag.get("data-widget_type") or ""
        classes = " ".join(tag.get("class") or [])
        if widget.startswith(("image-carousel", "image.", "text-editor", "heading", "nested-tabs", "nested-accordion", "icon-box")):
            return True
        if any(bit in classes for bit in ("e-n-tabs", "e-n-accordion", "wprevpro", "swiper", "outerrevdiv", "e-n-tab-title-text", "e-n-accordion-item-title-text")):
            return True
        if tag.name in {"h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "table", "blockquote", "p"}:
            return True
        return False


def content_root(soup: BeautifulSoup) -> Tag | None:
    node = soup.select_one('div.elementor-location-single[data-elementor-type="single-post"]')
    if node:
        return node
    node = soup.select_one('div[data-elementor-type="wp-page"]')
    if node:
        return node
    return None


def meta_content(soup: BeautifulSoup, **attrs: str) -> str:
    tag = soup.find("meta", attrs=attrs)
    if tag and tag.get("content"):
        return clean_ws(tag["content"])
    return ""


def page_title(soup: BeautifulSoup) -> str:
    title = meta_content(soup, property="og:title")
    if not title and soup.title:
        title = clean_ws(soup.title.get_text(" ", strip=True))
    title = re.sub(r"\s+[|\-–—]\s+Lasting Adventures\s*$", "", title, flags=re.I)
    return title.strip()


def page_description(soup: BeautifulSoup) -> str:
    return meta_content(soup, name="description") or meta_content(soup, property="og:description")


def render(html: str) -> tuple[str, str, str]:
    soup = BeautifulSoup(html, "html.parser")
    title = page_title(soup)
    description = page_description(soup)
    root = content_root(soup)
    if root is None:
        return "", title, description
    for comment in root.find_all(string=lambda text: isinstance(text, Comment)):
        comment.extract()
    cleaner = Cleaner(soup)
    blocks = cleaner.blocks(root)
    kept: list[Tag] = []
    previous = ""
    seen_sections: set[str] = set()
    index = 0
    while index < len(blocks):
        block = blocks[index]
        text = clean_ws(block.get_text(" ", strip=True))
        lowered = text.lower()
        if lowered in DROP_TEXT:
            index += 1
            continue
        if text and lowered == previous:
            index += 1
            continue
        if block.name in {"h2", "h3", "h4"}:
            level = int(block.name[1])
            end = index + 1
            while end < len(blocks):
                nxt = blocks[end]
                if nxt.name in {"h2", "h3", "h4"} and int(nxt.name[1]) <= level:
                    break
                end += 1
            section_text = clean_ws(" ".join(part.get_text(" ", strip=True) for part in blocks[index:end]))
            if lowered in {"similar trips"} and section_text.lower() == lowered:
                index = end
                continue
            signature = section_text.lower()[:500]
            if signature in seen_sections:
                index = end
                continue
            seen_sections.add(signature)
        previous = lowered
        if title and block.name in {"h2", "h3"} and lowered == title.lower():
            index += 1
            continue
        kept.append(block)
        index += 1
    galleries = [block for block in kept if block.get("class") == ["gallery"]]
    prose = [block for block in kept if block.get("class") != ["gallery"]]
    if galleries:
        insert_at = 0
        for pos, block in enumerate(prose):
            if block.name == "p" and len(clean_ws(block.get_text())) > 80:
                insert_at = pos + 1
                break
        prose[insert_at:insert_at] = galleries
        kept = prose
    out = BeautifulSoup("<div></div>", "html.parser")
    wrap = out.div
    for block in kept:
        wrap.append(block)
    inner = wrap.decode_contents().strip()
    return inner, title, description


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html"})
    with urllib.request.urlopen(req, timeout=45) as response:
        return response.read().decode("utf-8", "replace")


def file_name(path: str) -> str:
    slug = path.strip("/").replace("/", "__") or "home"
    return slug + ".html"


def collect_urls() -> list[str]:
    trips = json.loads(TRIPS.read_text())
    urls = [f"https://lastingadventures.com{trip['path']}/" for trip in trips]
    sitemap = fetch("https://lastingadventures.com/page-sitemap.xml")
    locs = re.findall(r"<loc>([^<]+)</loc>", sitemap)
    urls.extend(locs)
    seen: set[str] = set()
    ordered: list[str] = []
    for url in urls:
        path = normalize_path(url)
        if path in seen or path in SKIP or is_blog(path):
            continue
        seen.add(path)
        ordered.append(f"https://lastingadventures.com{path if path == '/' else path + '/'}")
    return ordered


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.html"):
        old.unlink()
    urls = collect_urls()
    index = []
    failures = []
    for i, url in enumerate(urls, start=1):
        path = normalize_path(url)
        try:
            html = fetch(url)
            body, title, description = render(html)
        except Exception as error:  # noqa: BLE001 — keep going through the rest of the site
            failures.append({"path": path, "error": str(error)})
            print(f"FAIL {path} {error}")
            time.sleep(0.4)
            continue
        text_len = len(clean_ws(BeautifulSoup(body, "html.parser").get_text(" ", strip=True)))
        if text_len < 80:
            print(f"THIN {path} ({text_len})")
            time.sleep(0.15)
            continue
        name = file_name(path)
        (OUT / name).write_text(body, encoding="utf-8")
        index.append(
            {
                "path": path,
                "title": title or path.strip("/").replace("-", " ").title(),
                "description": description,
                "file": name,
            }
        )
        print(f"{i:03}/{len(urls)} {path} {text_len}")
        time.sleep(0.15)
    (OUT / "index.json").write_text(json.dumps(index, indent=2), encoding="utf-8")
    print(f"saved {len(index)} pages, {len(failures)} failures")
    if failures:
        Path("/tmp/la-longform-failures.json").write_text(json.dumps(failures, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
