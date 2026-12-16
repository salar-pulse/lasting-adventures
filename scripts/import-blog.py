#!/usr/bin/env python3
"""Import published journal posts from lastingadventures.com/blog/.

Writes cleaned HTML and an index the site renders at the same /blog/… URLs.
Re-running replaces the journal files and leaves the other longform pages alone.
"""

from __future__ import annotations

import html
import json
import re
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from bs4 import BeautifulSoup, Comment, NavigableString, Tag

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "src" / "content" / "journal"
LONGFORM = ROOT / "src" / "content" / "longform"
UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
)
SITE_PREFIXES = (
    "https://www.lastingadventures.com",
    "http://www.lastingadventures.com",
    "https://lastingadventures.com",
    "http://lastingadventures.com",
)
DROP_TAGS = {"script", "style", "noscript", "svg", "form", "input", "button", "textarea", "select", "video", "source", "canvas", "iframe"}
UNWRAP_TAGS = {"div", "span", "section", "article", "figure", "header", "footer", "main", "aside", "center", "font"}


def clean_ws(value: str) -> str:
    return re.sub(r"\s+", " ", value or "").replace("\xa0", " ").strip()


def html_text(value: str) -> str:
    return clean_ws(BeautifulSoup(value or "", "html.parser").get_text(" ", strip=True))


def fetch(url: str) -> tuple[str, dict]:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json,text/xml,*/*"})
    with urllib.request.urlopen(req, timeout=60) as response:
        body = response.read().decode("utf-8", "replace")
        headers = {key.lower(): value for key, value in response.headers.items()}
    return body, headers


def normalize_path(url: str) -> str:
    path = url
    for prefix in SITE_PREFIXES:
        if path.startswith(prefix):
            path = path[len(prefix) :]
            break
    path = path.split("?")[0].split("#")[0]
    if not path.startswith("/"):
        path = "/" + path
    if path != "/":
        path = path.rstrip("/")
    return path


def local_href(href: str | None) -> str | None:
    if not href:
        return None
    href = href.strip()
    if href.startswith(("javascript:", "data:", "#")):
        return None
    if href.startswith(("mailto:", "tel:")):
        return href
    path = href
    for prefix in SITE_PREFIXES:
        if href.startswith(prefix):
            path = href[len(prefix) :] or "/"
            break
    else:
        if href.startswith("/"):
            path = href
        else:
            return href
    bare = path.split("?")[0].split("#")[0]
    if re.search(r"\.(pdf|jpe?g|png|gif|webp|zip|docx?|xlsx?)$", bare, re.I):
        if href.startswith("http"):
            return href.split("#")[0]
        return "https://lastingadventures.com" + bare
    if not bare.startswith("/"):
        bare = "/" + bare
    if bare != "/" and not bare.endswith("/"):
        bare += "/"
    return bare


def image_src(tag: Tag) -> str | None:
    src = (tag.get("src") or "").strip()
    if not src or src.startswith("data:"):
        best = ""
        best_width = -1
        for part in (tag.get("srcset") or "").split(","):
            bits = part.strip().split()
            if not bits:
                continue
            width = 0
            if len(bits) > 1 and bits[1].endswith("w"):
                try:
                    width = int(bits[1][:-1])
                except ValueError:
                    width = 0
            if width >= best_width:
                best_width = width
                best = bits[0]
        src = best
    if src.startswith("//"):
        src = "https:" + src
    if src.startswith("/"):
        src = "https://lastingadventures.com" + src
    if not src.startswith("http"):
        return None
    return src.split("?")[0]


def watch_url(src: str) -> str | None:
    src = src.strip()
    if src.startswith("//"):
        src = "https:" + src
    match = re.search(r"youtube(?:-nocookie)?\.com/embed/([\w-]+)", src)
    if match:
        return f"https://www.youtube.com/watch?v={match.group(1)}"
    match = re.search(r"youtu\.be/([\w-]+)", src)
    if match:
        return f"https://www.youtube.com/watch?v={match.group(1)}"
    match = re.search(r"vimeo\.com/(?:video/)?(\d+)", src)
    if match:
        return f"https://vimeo.com/{match.group(1)}"
    if src.startswith("http"):
        return src.split("?")[0]
    return None


def is_gallery(classes) -> bool:
    if not classes:
        return False
    values = classes if isinstance(classes, list) else [classes]
    return any("gallery" in value for value in values)


def make_img(soup: BeautifulSoup, src: str, alt: str) -> Tag:
    img = soup.new_tag("img")
    img["src"] = src
    img["alt"] = clean_ws(alt)[:180]
    img["loading"] = "lazy"
    return img


def clean_html(raw: str, title: str) -> str:
    soup = BeautifulSoup(raw or "", "html.parser")
    for comment in soup.find_all(string=lambda text: isinstance(text, Comment)):
        comment.extract()

    for iframe in list(soup.find_all("iframe")):
        url = watch_url(iframe.get("src") or "")
        if url:
            paragraph = soup.new_tag("p")
            link = soup.new_tag("a", href=url)
            link.string = "Watch the video"
            paragraph.append(link)
            iframe.replace_with(paragraph)
        else:
            iframe.decompose()

    for tag in reversed(list(soup.find_all(class_=is_gallery))):
        seen: list[tuple[str, str]] = []
        have: set[str] = set()
        captions = [clean_ws(caption.get_text(" ", strip=True)) for caption in tag.find_all("figcaption")]
        for img in tag.find_all("img"):
            src = image_src(img)
            if not src or src in have:
                continue
            have.add(src)
            seen.append((src, img.get("alt") or ""))
        if len(seen) >= 2:
            wrap = soup.new_tag("div")
            wrap["class"] = ["gallery"]
            for src, alt in seen:
                wrap.append(make_img(soup, src, alt))
            tag.replace_with(wrap)
            for text in captions:
                if not text:
                    continue
                paragraph = soup.new_tag("p")
                paragraph.string = text
                wrap.insert_after(paragraph)
        elif len(seen) == 1:
            tag.replace_with(make_img(soup, seen[0][0], seen[0][1]))

    for caption in list(soup.find_all("figcaption")):
        text = clean_ws(caption.get_text(" ", strip=True))
        if text:
            paragraph = soup.new_tag("p")
            paragraph.string = text
            caption.replace_with(paragraph)
        else:
            caption.decompose()

    for tag in list(soup.find_all(DROP_TAGS)):
        tag.decompose()

    for summary in list(soup.find_all("summary")):
        summary.name = "h3"
        summary.attrs = {}
    for details in list(soup.find_all("details")):
        details.unwrap()
    for tag in list(soup.find_all(["cite", "u", "sup", "time", "hr"])):
        if tag.name == "hr":
            tag.decompose()
        else:
            tag.unwrap()

    for image in list(soup.find_all("img")):
        if image.parent is None:
            continue
        src = image_src(image)
        if not src:
            image.decompose()
            continue
        image.replace_with(make_img(soup, src, image.get("alt") or ""))

    for link in list(soup.find_all("a")):
        if link.parent is None:
            continue
        href = local_href(link.get("href"))
        label = clean_ws(link.get_text(" ", strip=True))
        if link.find("img") and not label:
            link.unwrap()
            continue
        if not href or not label:
            link.unwrap()
            continue
        fresh = soup.new_tag("a", href=href)
        fresh.string = label
        link.replace_with(fresh)

    changed = True
    while changed:
        changed = False
        for tag in list(soup.find_all(UNWRAP_TAGS)):
            if tag.get("class") == ["gallery"]:
                continue
            tag.unwrap()
            changed = True

    for tag in list(soup.find_all(["b", "strong"])):
        tag.name = "strong"
        tag.attrs = {}
    for tag in list(soup.find_all(["i", "em"])):
        tag.name = "em"
        tag.attrs = {}
    for tag in list(soup.find_all(["h1", "h2", "h3", "h4", "h5", "h6"])):
        level = min(max(int(tag.name[1]), 2), 4)
        tag.name = f"h{level}"
        tag.attrs = {}
        for inner in list(tag.find_all(["strong", "em"])):
            inner.unwrap()
        if not tag.find("a"):
            text = clean_ws(tag.get_text(" ", strip=True))
            tag.clear()
            if text:
                tag.string = text

    for tag in soup.find_all(True):
        if tag.name == "div" and tag.get("class") == ["gallery"]:
            tag.attrs = {"class": ["gallery"]}
        elif tag.name == "a":
            href = tag.get("href")
            tag.attrs = {"href": href} if href else {}
        elif tag.name == "img":
            tag.attrs = {"src": tag.get("src") or "", "alt": tag.get("alt") or "", "loading": "lazy"}
        elif tag.name not in {"strong", "em"}:
            tag.attrs = {}

    def empty(tag: Tag) -> bool:
        if tag.name == "img":
            return not tag.get("src")
        if tag.name == "br":
            return False
        if tag.find("img"):
            return False
        return not clean_ws(tag.get_text(" ", strip=True))

    removed = True
    while removed:
        removed = False
        for tag in list(soup.find_all(["p", "h2", "h3", "h4", "li", "ul", "ol", "blockquote", "table", "div", "strong", "em", "a"])):
            if empty(tag):
                tag.decompose()
                removed = True

    body = soup.body or soup
    parts: list[str] = []
    title_key = title.lower()
    for child in list(body.children):
        if isinstance(child, NavigableString):
            text = clean_ws(str(child))
            if text:
                parts.append(f"<p>{html.escape(text)}</p>")
            continue
        if not isinstance(child, Tag):
            continue
        text = clean_ws(child.get_text(" ", strip=True))
        if child.name in {"h2", "h3"} and text.lower() == title_key and not parts:
            continue
        rendered = str(child).strip()
        if rendered:
            parts.append(rendered)
    return "\n".join(parts)


def strip_brand(title: str) -> str:
    return re.sub(r"\s+[|\-–—]\s+Lasting Adventures\s*$", "", title, flags=re.I).strip()


def file_name(path: str) -> str:
    slug = path.strip("/").split("/")[-1] or "post"
    slug = re.sub(r"[^a-z0-9-]+", "-", slug.lower()).strip("-")
    return f"{slug}.html"


def load_terms(kind: str) -> dict[int, str]:
    names: dict[int, str] = {}
    page = 1
    total_pages = 1
    while page <= total_pages:
        url = (
            "https://www.lastingadventures.com/wp-json/wp/v2/"
            f"{kind}?per_page=100&page={page}&_fields=id,name"
        )
        body, headers = fetch(url)
        total_pages = int(headers.get("x-wp-totalpages") or "1")
        for item in json.loads(body):
            names[int(item["id"])] = clean_ws(item.get("name") or "")
        print(f"fetched {kind} page {page}/{total_pages}")
        page += 1
        time.sleep(0.1)
    return names


def term_names(ids: list, lookup: dict[int, str]) -> list[str]:
    names: list[str] = []
    seen: set[str] = set()
    for raw in ids or []:
        try:
            name = lookup.get(int(raw), "")
        except (TypeError, ValueError):
            name = ""
        key = name.lower()
        if not name or key in seen or key == "uncategorized":
            continue
        seen.add(key)
        names.append(name)
    return names


def schema_nodes(yoast: dict) -> list[dict]:
    graph = (yoast.get("schema") or {}).get("@graph") or []
    return [node for node in graph if isinstance(node, dict)]


def meta_from(post: dict, tags: dict[int, str], categories: dict[int, str]) -> dict:
    yoast = post.get("yoast_head_json") or {}
    article = next((node for node in schema_nodes(yoast) if node.get("@type") == "Article"), {})
    image = next((node for node in schema_nodes(yoast) if node.get("@type") == "ImageObject"), {})
    keywords = article.get("keywords") or []
    if isinstance(keywords, str):
        keywords = [part.strip() for part in keywords.split(",")]
    keyword_names = []
    seen: set[str] = set()
    for item in keywords:
        name = clean_ws(str(item))
        key = name.lower()
        if not name or key in seen:
            continue
        seen.add(key)
        keyword_names.append(name[:80])
        if len(keyword_names) == 12:
            break
    pictures = yoast.get("og_image") or []
    picture = pictures[0] if pictures and isinstance(pictures[0], dict) else {}
    author = clean_ws(yoast.get("author") or "")
    if not author and isinstance(article.get("author"), dict):
        author = clean_ws(article["author"].get("name") or "")
    src = clean_ws(picture.get("url") or image.get("url") or "").split("?")[0]
    return {
        "author": author[:80],
        "tags": term_names(post.get("tags") or [], tags),
        "categories": term_names(post.get("categories") or [], categories),
        "keywords": keyword_names,
        "image": src[:500],
        "imageAlt": clean_ws(image.get("caption") or "")[:180],
        "modifiedAt": (post.get("modified") or "")[:10],
    }


def apply_meta(index: list[dict], posts: list[dict], tags: dict[int, str], categories: dict[int, str]) -> int:
    by_path = {}
    for post in posts:
        path = normalize_path(post.get("link") or f"/blog/{post.get('slug', '')}/")
        if path.startswith("/blog/"):
            by_path[path] = meta_from(post, tags, categories)
    updated = 0
    keys = ("author", "tags", "categories", "keywords", "image", "imageAlt", "modifiedAt")
    for item in index:
        meta = by_path.get(item.get("path"))
        if not meta:
            continue
        for key in keys:
            value = meta.get(key)
            if value:
                item[key] = value
            else:
                item.pop(key, None)
        updated += 1
    return updated


def load_posts() -> list[dict]:
    posts: list[dict] = []
    page = 1
    total_pages = 1
    while page <= total_pages:
        url = (
            "https://www.lastingadventures.com/wp-json/wp/v2/posts"
            f"?per_page=20&page={page}&status=publish"
            "&_fields=slug,link,date,modified,title,excerpt,content,yoast_head_json,status,tags,categories"
        )
        body, headers = fetch(url)
        total_pages = int(headers.get("x-wp-totalpages") or "1")
        posts.extend(json.loads(body))
        print(f"fetched page {page}/{total_pages}")
        page += 1
        time.sleep(0.15)
    return posts


def localize_existing_links() -> int:
    pattern = re.compile(r'href="https?://(?:www\.)?lastingadventures\.com(/blog/[^"]*)"')
    changed = 0
    for file in LONGFORM.glob("*.html"):
        original = file.read_text(encoding="utf-8")

        def replace(match: re.Match[str]) -> str:
            href = local_href(match.group(1)) or match.group(1)
            return f'href="{href}"'

        updated = pattern.sub(replace, original)
        if updated != original:
            file.write_text(updated, encoding="utf-8")
            changed += 1
    return changed


def sync_meta() -> None:
    index_path = OUT / "index.json"
    index = json.loads(index_path.read_text(encoding="utf-8"))
    tags = load_terms("tags")
    categories = load_terms("categories")
    posts = load_posts()
    updated = apply_meta(index, posts, tags, categories)
    index_path.write_text(json.dumps(index, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"updated metadata on {updated} of {len(index)} posts")


def main() -> None:
    if "--meta-only" in sys.argv:
        sync_meta()
        return
    OUT.mkdir(parents=True, exist_ok=True)
    posts = load_posts()
    tags = load_terms("tags")
    categories = load_terms("categories")
    index = []
    seen: set[str] = set()
    thin = []
    for post in posts:
        if post.get("status") != "publish":
            continue
        path = normalize_path(post.get("link") or f"/blog/{post.get('slug', '')}/")
        if not path.startswith("/blog/") or path in seen:
            continue
        seen.add(path)
        yoast = post.get("yoast_head_json") or {}
        title = strip_brand(html_text(post.get("title", {}).get("rendered") or "")) or path.rsplit("/", 1)[-1]
        seo_title = strip_brand(html_text(yoast.get("title") or "")) or title
        description = clean_ws(yoast.get("description") or "")
        if not description:
            description = html_text(post.get("excerpt", {}).get("rendered") or "")
            description = re.sub(r"\s*…\s*$", "", description)
        description = description[:300].strip() or title
        body = clean_html(post.get("content", {}).get("rendered") or "", title)
        text_len = len(clean_ws(BeautifulSoup(body, "html.parser").get_text(" ", strip=True)))
        if text_len < 40 and description and description != title and "<img" not in body:
            body = f"<p>{html.escape(description)}</p>" + (f"\n{body}" if body else "")
            thin.append(path)
        elif text_len < 40 and not body and description:
            body = f"<p>{html.escape(description)}</p>"
            thin.append(path)
        name = file_name(path)
        (OUT / name).write_text(body + ("\n" if body else ""), encoding="utf-8")
        published = (post.get("date") or "")[:10]
        entry = {
            "path": path,
            "title": title,
            "seoTitle": seo_title,
            "description": description,
            "publishedAt": published,
            "file": name,
        }
        for key, value in meta_from(post, tags, categories).items():
            if value:
                entry[key] = value
        index.append(entry)
    index.sort(key=lambda item: (item["publishedAt"], item["title"]), reverse=True)
    kept_files = {item["file"] for item in index}
    for old in OUT.glob("*.html"):
        if old.name not in kept_files:
            old.unlink()
    (OUT / "index.json").write_text(json.dumps(index, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    sitemap, _ = fetch("https://lastingadventures.com/post-sitemap.xml")
    sitemap_paths = {normalize_path(url) for url in re.findall(r"<loc>([^<]+)</loc>", sitemap)}
    imported = {item["path"] for item in index}
    missing = sorted(sitemap_paths - imported - {"/blog"})
    extra = sorted(imported - sitemap_paths)
    linked = localize_existing_links()
    print(f"saved {len(index)} posts")
    print(f"thin {len(thin)}")
    print(f"localized blog links in {linked} existing pages")
    print(f"sitemap missing from import: {len(missing)}")
    for path in missing[:20]:
        print(" missing", path)
    print(f"imported but not in sitemap: {len(extra)}")
    subprocess.check_call([sys.executable, str(Path(__file__).with_name("import-blog-images.py"))])


if __name__ == "__main__":
    main()
