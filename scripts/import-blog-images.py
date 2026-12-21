#!/usr/bin/env python3
"""Download journal photos and point the essays at copies on this site.

Reads src/content/journal/*.html and the featured images in index.json,
saves files under public/journal/, and rewrites image addresses so nothing
still points at lastingadventures.com. Safe to run again: files already
saved are left in place.
"""

from __future__ import annotations

import json
import re
import time
import urllib.error
import urllib.request
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from urllib.parse import quote, unquote, urlparse

ROOT = Path(__file__).resolve().parents[1]
JOURNAL = ROOT / "src" / "content" / "journal"
OUT = ROOT / "public" / "journal"
UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
)
SIZE = re.compile(r"-(\d+)x(\d+)(?=\.(?:jpe?g|png|gif|webp)$)", re.I)
SRC = re.compile(r'src="([^"]+)"')
OLD = ("lastingadventures.com",)


def canonical_path(url: str) -> str | None:
    if not any(host in url for host in OLD):
        return None
    path = unquote(urlparse(url).path.split("?")[0])
    if not re.search(r"\.(?:jpe?g|png|gif|webp)$", path, re.I):
        return None
    return SIZE.sub("", path)


def pixel_area(url: str) -> int:
    match = SIZE.search(unquote(urlparse(url).path))
    if not match:
        return 10**12
    return int(match.group(1)) * int(match.group(2))


def local_stem(path: str) -> tuple[str, str]:
    parts = [part for part in path.split("/") if part]
    year = parts[-3] if len(parts) >= 3 and parts[-3].isdigit() else "img"
    month = parts[-2] if len(parts) >= 2 and parts[-2].isdigit() else "00"
    file_name = unquote(parts[-1])
    stem, ext = file_name.rsplit(".", 1) if "." in file_name else (file_name, "jpg")
    stem = re.sub(r"[^a-z0-9]+", "-", stem.lower()).strip("-")[:80] or "photo"
    ext = ".jpg" if ext.lower() == "jpeg" else f".{ext.lower()}"
    return f"{year}-{month}-{stem}", ext


def assign_names(paths: list[str]) -> dict[str, str]:
    used: dict[str, str] = {}
    assigned: dict[str, str] = {}
    for path in sorted(paths):
        stem, ext = local_stem(path)
        name = f"{stem}{ext}"
        number = 2
        while name in used and used[name] != path:
            name = f"{stem}-{number}{ext}"
            number += 1
        used[name] = path
        assigned[path] = f"/journal/{name}"
    return assigned


def looks_like_image(data: bytes) -> bool:
    if len(data) < 32:
        return False
    if data.startswith(b"\xff\xd8"):
        return True
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return True
    if data.startswith(b"GIF87a") or data.startswith(b"GIF89a"):
        return True
    if data.startswith(b"RIFF") and data[8:12] == b"WEBP":
        return True
    return False


def site_url(url_or_path: str) -> str:
    path = unquote(urlparse(url_or_path).path) if url_or_path.startswith("http") else url_or_path
    return "https://lastingadventures.com" + quote(path, safe="/%")


def download(url: str) -> bytes | None:
    request = urllib.request.Request(site_url(url), headers={"User-Agent": UA, "Accept": "image/*,*/*;q=0.8"})
    try:
        with urllib.request.urlopen(request, timeout=45) as response:
            data = response.read()
    except (urllib.error.URLError, TimeoutError, UnicodeError, OSError):
        return None
    if not looks_like_image(data):
        return None
    return data


def fetch_one(path: str, urls: list[str], dest: Path) -> str:
    if dest.exists() and dest.stat().st_size > 32:
        with dest.open("rb") as handle:
            if looks_like_image(handle.read(32)):
                return "kept"
    ordered = [site_url(path)]
    ordered.extend(sorted(urls, key=pixel_area, reverse=True))
    seen: set[str] = set()
    for url in ordered:
        if url in seen:
            continue
        seen.add(url)
        data = download(url)
        if data is None:
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        temporary = dest.with_suffix(dest.suffix + ".part")
        temporary.write_bytes(data)
        temporary.replace(dest)
        return "saved"
    return "failed"


def collect() -> dict[str, set[str]]:
    found: dict[str, set[str]] = defaultdict(set)
    for file in JOURNAL.glob("*.html"):
        for match in SRC.finditer(file.read_text(encoding="utf-8")):
            path = canonical_path(match.group(1))
            if path:
                found[path].add(match.group(1).split("?")[0])
    index_file = JOURNAL / "index.json"
    if index_file.exists():
        for entry in json.loads(index_file.read_text(encoding="utf-8")):
            url = str(entry.get("image") or "").split("?")[0]
            path = canonical_path(url)
            if path:
                found[path].add(url)
    return found


def local_image(url: str, assigned: dict[str, str]) -> str | None:
    path = canonical_path(url)
    return assigned.get(path or "")


def rewrite(assigned: dict[str, str]) -> int:
    changed = 0
    for file in JOURNAL.glob("*.html"):
        original = file.read_text(encoding="utf-8")

        def replace(match: re.Match[str]) -> str:
            local = local_image(match.group(1), assigned)
            if not local:
                return match.group(0)
            return f'src="{local}"'

        updated = SRC.sub(replace, original)
        if updated != original:
            file.write_text(updated, encoding="utf-8")
            changed += 1
    index_file = JOURNAL / "index.json"
    if index_file.exists():
        entries = json.loads(index_file.read_text(encoding="utf-8"))
        index_changed = False
        for entry in entries:
            local = local_image(str(entry.get("image") or ""), assigned)
            if local and entry.get("image") != local:
                entry["image"] = local
                index_changed = True
        if index_changed:
            index_file.write_text(json.dumps(entries, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
            changed += 1
    return changed


def main() -> None:
    found = collect()
    assigned = assign_names(list(found))
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = [(path, sorted(urls), OUT / assigned[path].rsplit("/", 1)[-1]) for path, urls in found.items()]
    saved = kept = failed = 0
    failures: list[str] = []
    done = 0
    with ThreadPoolExecutor(max_workers=6) as pool:
        future_map = {pool.submit(fetch_one, path, urls, dest): path for path, urls, dest in jobs}
        for future in as_completed(future_map):
            path = future_map[future]
            result = future.result()
            done += 1
            if result == "saved":
                saved += 1
            elif result == "kept":
                kept += 1
            else:
                failed += 1
                failures.append(path)
            if done % 50 == 0 or done == len(jobs):
                print(f"{done}/{len(jobs)} saved {saved} kept {kept} failed {failed}", flush=True)
    downloaded = {path for path, urls, dest in jobs if dest.exists()}
    linked = rewrite({path: url for path, url in assigned.items() if path in downloaded})
    remaining = 0
    for file in JOURNAL.glob("*.html"):
        remaining += file.read_text(encoding="utf-8").count("lastingadventures.com")
    index_file = JOURNAL / "index.json"
    if index_file.exists():
        remaining += index_file.read_text(encoding="utf-8").count("lastingadventures.com")
    print(f"rewrote {linked} essays")
    print(f"old-site references left: {remaining}")
    if failures:
        print(f"failed {len(failures)}")
        for path in failures[:30]:
            print(" ", path)


if __name__ == "__main__":
    main()
