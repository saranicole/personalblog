#!/usr/bin/env python3
"""Convert a WordPress WXR export into Hugo page bundles.

Usage:
    python3 tools/wp2hugo.py <export.xml> [--site .] [--no-download]

Requires: beautifulsoup4, markdownify  (pip install -r tools/requirements.txt)

What it does
  * Published posts  -> content/posts/<slug>/index.md   (URL kept as /<slug>/)
  * Published pages  -> content/<slug>/index.md
  * Drafts / private -> _unpublished/<slug>/index.md    (git-ignored, never built)
  * Images referenced by a post are downloaded next to it (page bundle).
    Images that no longer exist on the live site are looked up on the
    Wayback Machine; if they are gone there too, the <img> is dropped.
  * Comments are not migrated (the export holds only 2 approved ones).
"""
import argparse
import hashlib
import html
import os
import re
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime

from bs4 import BeautifulSoup, Comment
from markdownify import MarkdownConverter

NS = {
    "wp": "http://wordpress.org/export/1.2/",
    "content": "http://purl.org/rss/1.0/modules/content/",
    "excerpt": "http://wordpress.org/export/1.2/excerpt/",
    "dc": "http://purl.org/dc/elements/1.1/",
}

# Tidy up the WordPress taxonomy a little.
CATEGORY_MAP = {
    "uncategorized": None,
    "virtualreality": "virtual reality",
    "raspberrypi": "raspberry pi",
    "tech-talk": "technology",
}
PAGE_SLUG_MAP = {"about-2": "about"}  # old slug -> new slug (old kept as alias)

IMG_EXT = re.compile(r"\.(jpe?g|png|gif|webp|svg)$", re.I)
UA = {"User-Agent": "Mozilla/5.0 (wp2hugo static-site migration)"}
_download_cache = {}


# --------------------------------------------------------------------------- #
# HTML clean-up
# --------------------------------------------------------------------------- #
BLOCK_TAGS = (
    "table|thead|tfoot|caption|col|colgroup|tbody|tr|td|th|div|dl|dd|dt|ul|ol|li|pre|"
    "form|map|area|blockquote|address|math|style|p|h[1-6]|hr|fieldset|legend|section|"
    "article|aside|hgroup|header|footer|nav|figure|figcaption|details|menu|summary|iframe"
)


def wpautop(text: str) -> str:
    """Rough port of WordPress' wpautop() for classic-editor posts."""
    pres = []

    def stash(m):
        pres.append(m.group(0))
        return f"\x00PRE{len(pres) - 1}\x00"

    text = re.sub(r"<pre[\s\S]*?</pre>", stash, text, flags=re.I)
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    # Put block tags on their own lines so they are not wrapped in <p>.
    text = re.sub(rf"(<(?:{BLOCK_TAGS})[\s/>])", r"\n\n\1", text, flags=re.I)
    text = re.sub(rf"(</(?:{BLOCK_TAGS})>)", r"\1\n\n", text, flags=re.I)
    out = []
    for chunk in re.split(r"\n\s*\n", text):
        chunk = chunk.strip()
        if not chunk:
            continue
        if re.match(rf"</?(?:{BLOCK_TAGS})[\s/>]", chunk, flags=re.I) or chunk.startswith("\x00PRE"):
            out.append(chunk)
        else:
            out.append("<p>" + chunk.replace("\n", "<br />\n") + "</p>")
    text = "\n".join(out)
    return re.sub(r"\x00PRE(\d+)\x00", lambda m: pres[int(m.group(1))], text)


def expand_shortcodes(text: str) -> str:
    def caption(m):
        attrs, inner = m.group(1), m.group(2)
        cap_attr = re.search(r'caption="([^"]*)"', attrs)
        img = re.search(r"(<a[^>]*>\s*)?<img[^>]*>(\s*</a>)?", inner)
        img_html = img.group(0) if img else ""
        cap = cap_attr.group(1) if cap_attr else inner.replace(img_html, "").strip()
        return f"<figure>{img_html}<figcaption>{cap}</figcaption></figure>"

    text = re.sub(r"\[caption([^\]]*)\]([\s\S]*?)\[/caption\]", caption, text)
    text = re.sub(
        r"\[(?:code|sourcecode)[^\]]*\]([\s\S]*?)\[/(?:code|sourcecode)\]",
        lambda m: "<pre><code>" + html.escape(html.unescape(m.group(1).strip("\n"))) + "</code></pre>",
        text,
    )
    return text


# --------------------------------------------------------------------------- #
# Media
# --------------------------------------------------------------------------- #
def canonical_media_url(url: str) -> str:
    url = html.unescape(url).strip()
    # Jetpack Photon CDN: https://i0.wp.com/<host>/<path>?fit=...
    m = re.match(r"https?://i\d\.wp\.com/([^?]+)", url)
    if m:
        url = "https://" + m.group(1)
    if url.startswith("//"):
        url = "https:" + url
    return url.split("?")[0].split("#")[0]


def fetch(url: str):
    try:
        req = urllib.request.Request(urllib.parse.quote(url, safe=":/%~-._"), headers=UA)
        with urllib.request.urlopen(req, timeout=25) as r:
            ctype = r.headers.get("Content-Type", "")
            data = r.read()
            if r.status == 200 and ctype.startswith("image/") and data:
                return data
    except Exception:
        pass
    return None


CACHE_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), ".media-cache")


def download(url: str, enabled: bool):
    """Return bytes for an image URL, trying the live URL then the Wayback Machine.

    Successful downloads are cached in tools/.media-cache so re-runs are stable
    even when the Wayback Machine rate-limits us.
    """
    if url in _download_cache:
        return _download_cache[url]
    cached = os.path.join(CACHE_DIR, hashlib.sha1(url.encode()).hexdigest())
    data = None
    if os.path.exists(cached):
        with open(cached, "rb") as f:
            data = f.read()
    elif enabled:
        data = fetch(url)
        for attempt in range(3):
            if data is not None:
                break
            data = fetch(f"https://web.archive.org/web/2010id_/{url}")
            if data is None:
                time.sleep(3 * (attempt + 1))
        if data is not None:
            os.makedirs(CACHE_DIR, exist_ok=True)
            with open(cached, "wb") as f:
                f.write(data)
    _download_cache[url] = data
    return data


def local_name(url: str, used: set) -> str:
    name = os.path.basename(urllib.parse.urlparse(url).path)
    name = urllib.parse.unquote(name)
    name = re.sub(r"[^A-Za-z0-9._-]+", "-", name).strip("-").lower() or "image"
    if not IMG_EXT.search(name):
        name += ".jpg"
    base, ext = os.path.splitext(name)
    if len(base) > 60:  # long Facebook-style names
        base = base[:20] + "-" + hashlib.sha1(base.encode()).hexdigest()[:8]
    name, i = base + ext, 1
    while name in used:
        i += 1
        name = f"{base}-{i}{ext}"
    used.add(name)
    return name


def localize_images(soup, bundle_dir, download_enabled, stats):
    used, mapping = set(), {}

    def save(url):
        url = canonical_media_url(url)
        if url in mapping:
            return mapping[url]
        data = download(url, download_enabled)
        if data is None:
            mapping[url] = None
            stats["missing"].append(url)
            return None
        name = local_name(url, used)
        os.makedirs(bundle_dir, exist_ok=True)
        with open(os.path.join(bundle_dir, name), "wb") as f:
            f.write(data)
        mapping[url] = name
        stats["images"] += 1
        return name

    for img in soup.find_all("img"):
        src = img.get("src")
        name = save(src) if src else None
        if not name:
            parent = img.parent
            img.decompose()
            if parent and parent.name == "a" and not parent.get_text(strip=True) and not parent.find("img"):
                parent.decompose()
            continue
        img["src"] = name
        for a in ("width", "height", "class", "srcset", "sizes", "loading", "data-id", "style"):
            img.attrs.pop(a, None)
        if not img.get("alt"):
            img["alt"] = ""

    # Links that point straight at an image file (classic "click to enlarge").
    for a in soup.find_all("a", href=True):
        href = a["href"]
        if IMG_EXT.search(canonical_media_url(href)):
            inner = a.find("img")
            if inner:
                a.unwrap()  # the inline image is enough
            else:
                name = save(href)
                if name:
                    a["href"] = name


# --------------------------------------------------------------------------- #
# Markdown
# --------------------------------------------------------------------------- #
class Converter(MarkdownConverter):
    def escape(self, text, parent_tags):
        # Text that was escaped HTML in WordPress (e.g. "&lt;a href&gt;" in a tutorial)
        # must stay literal text, not become live HTML in the Markdown.
        text = super().escape(text, parent_tags)
        return text.replace("<", "&lt;").replace(">", "&gt;")

    def convert_figure(self, el, text, *args, **kwargs):
        img = el.find("img")
        cap = el.find("figcaption")
        if img is None:
            return text
        alt = (img.get("alt") or "").replace('"', "'")
        if cap and cap.get_text(strip=True):
            c = cap.get_text(" ", strip=True).replace('"', "'")
            return f'\n\n{{{{< figure src="{img["src"]}" alt="{alt}" caption="{c}" >}}}}\n\n'
        return f"\n\n![{alt}]({img['src']})\n\n"

    def convert_iframe(self, el, text, *args, **kwargs):
        src = el.get("src", "")
        m = re.search(r"youtube(?:-nocookie)?\.com/embed/([\w-]+)", src)
        if m:
            return f"\n\n{{{{< youtube {m.group(1)} >}}}}\n\n"
        return f"\n\n[Embedded content: {src}]({src})\n\n" if src else ""

    def convert_pre(self, el, text, *args, **kwargs):
        code = el.get_text()
        lang = ""
        cls = " ".join(el.get("class", []) + (el.code.get("class", []) if el.code else []))
        m = re.search(r"(?:language|lang)-([\w+-]+)", cls)
        if m:
            lang = m.group(1)
        fence = "```"
        while fence in code:
            fence += "`"
        return f"\n\n{fence}{lang}\n{code.rstrip()}\n{fence}\n\n"


def to_markdown(html_text: str) -> str:
    md = Converter(heading_style="ATX", bullets="-", strong_em_symbol="*", escape_underscores=False,
                   escape_misc=False).convert(html_text)
    md = re.sub(r"[ \t]+\n", "\n", md)
    md = re.sub(r"\n{3,}", "\n\n", md)
    md = md.replace("](https://sarajarjoura.com/", "](/")  # internal links -> site-relative
    return md.strip() + "\n"


# --------------------------------------------------------------------------- #
# Front matter
# --------------------------------------------------------------------------- #
def yaml_str(s: str) -> str:
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'


def slugify(s: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
    return s or "untitled"


def summary_from(md: str, limit=180) -> str:
    text = re.sub(r"\{\{<.*?>\}\}|!\[[^\]]*\]\([^)]*\)|```[\s\S]*?```", " ", md)
    text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text)
    text = re.sub(r"<(https?://[^>\s]+)>", r"\1", text)
    text = re.sub(r"(?m)^\s*(?:[-*+]|#+|>|\d+\.)\s+", " ", text)
    text = re.sub(r"[*_`|]+", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    if len(text) <= limit:
        return text
    return text[:limit].rsplit(" ", 1)[0].rstrip(",.;:") + "…"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("export")
    ap.add_argument("--site", default=".")
    ap.add_argument("--no-download", action="store_true")
    args = ap.parse_args()

    channel = ET.parse(args.export).getroot().find("channel")
    stats = {"posts": 0, "pages": 0, "unpublished": 0, "images": 0, "missing": []}

    for item in channel.findall("item"):
        ptype = item.findtext("wp:post_type", namespaces=NS)
        status = item.findtext("wp:status", namespaces=NS)
        if ptype not in ("post", "page"):
            continue

        title = html.unescape(item.findtext("title") or "").strip() or "Untitled"
        slug = urllib.parse.unquote(item.findtext("wp:post_name", namespaces=NS) or "") or slugify(title)
        date = item.findtext("wp:post_date", namespaces=NS) or "2000-01-01 00:00:00"
        modified = item.findtext("wp:post_modified", namespaces=NS) or date
        raw = item.findtext("content:encoded", namespaces=NS) or ""
        excerpt = (item.findtext("excerpt:encoded", namespaces=NS) or "").strip()

        cats, tags = [], []
        for c in item.findall("category"):
            name = html.unescape(c.text or "").strip()
            key = (c.get("nicename") or name).lower()
            if c.get("domain") == "category":
                name = CATEGORY_MAP.get(key, CATEGORY_MAP.get(name.lower(), name.lower()))
                if name and name not in cats:
                    cats.append(name)
            elif c.get("domain") == "post_tag":
                t = name.lower()
                if t not in tags:
                    tags.append(t)

        published = status == "publish"
        if published and ptype == "post":
            bundle = os.path.join(args.site, "content", "posts", slug)
        elif published:
            bundle = os.path.join(args.site, "content", PAGE_SLUG_MAP.get(slug, slug))
        else:
            bundle = os.path.join(args.site, "_unpublished", f"{date[:10]}-{slug}")

        # ---- HTML -> Markdown
        is_block = "<!-- wp:" in raw
        body = re.sub(r"<!--\s*/?wp:[\s\S]*?-->", "", raw)
        body = expand_shortcodes(body)
        if not is_block:
            body = wpautop(body)
        soup = BeautifulSoup(body, "html.parser")
        for c in soup.find_all(string=lambda s: isinstance(s, Comment)):
            c.extract()
        for p in soup.find_all("p"):
            if not p.get_text(strip=True) and not p.find(["img", "iframe"]):
                p.decompose()
        localize_images(soup, bundle, published and not args.no_download, stats)
        md = to_markdown(str(soup))

        # ---- front matter
        fm = ["---", f"title: {yaml_str(title)}", f"date: {date.replace(' ', 'T')}"]
        if modified[:10] != date[:10] and not modified.startswith("0000"):
            fm.append(f"lastmod: {modified.replace(' ', 'T')}")
        if ptype == "post" and published:
            fm.append(f"slug: {yaml_str(slug)}")
        if ptype == "page" and slug in PAGE_SLUG_MAP:
            fm.append(f'aliases: ["/{slug}/"]')
        desc = html.unescape(re.sub(r"<[^>]+>", "", excerpt)) if excerpt else summary_from(md)
        if desc:
            fm.append(f"description: {yaml_str(desc)}")
        if cats:
            fm.append("categories: [" + ", ".join(yaml_str(c) for c in cats) + "]")
        if tags:
            fm.append("tags: [" + ", ".join(yaml_str(t) for t in tags) + "]")
        if not published:
            fm.append("draft: true")
            fm.append(f"# WordPress status: {status}")
        fm.append("---")

        os.makedirs(bundle, exist_ok=True)
        with open(os.path.join(bundle, "index.md"), "w", encoding="utf-8") as f:
            f.write("\n".join(fm) + "\n\n" + md)

        if not published:
            stats["unpublished"] += 1
        elif ptype == "post":
            stats["posts"] += 1
        else:
            stats["pages"] += 1
        print(f"[{status:7}] {ptype:4} {bundle}", file=sys.stderr)

    print(
        f"\nposts: {stats['posts']}  pages: {stats['pages']}  unpublished: {stats['unpublished']}  "
        f"images saved: {stats['images']}  images unavailable: {len(stats['missing'])}",
        file=sys.stderr,
    )
    for u in sorted(set(stats["missing"])):
        print("  missing:", u, file=sys.stderr)


if __name__ == "__main__":
    main()
