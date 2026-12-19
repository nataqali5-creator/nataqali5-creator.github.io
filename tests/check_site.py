"""Run with python3 tests/check_site.py from a checkout. No network requests."""
import json
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://nataqali5-creator.github.io/"


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.ids = set()
        self.links = []
        self.canonicals = []
        self.descriptions = []
        self.h1s = self.titles = 0
        self.noindex = False
        self.ld = None
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            assert a["id"] not in self.ids, ("duplicate id", a["id"])
            self.ids.add(a["id"])
        if tag == "h1":
            self.h1s += 1
        if tag == "title":
            self.titles += 1
        if tag == "link" and "canonical" in a.get("rel", "").split():
            self.canonicals.append(a["href"])
        if tag == "meta":
            if a.get("name") == "description":
                self.descriptions.append(a["content"].strip())
            if a.get("name") == "robots" and "noindex" in a["content"].lower():
                self.noindex = True
        if tag == "script" and a.get("type") == "application/ld+json":
            self.ld = []
        for attr in ("src", "href"):
            if a.get(attr):
                self.links.append(a[attr])

    def handle_data(self, data):
        if self.ld is not None:
            self.ld.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.ld is not None:
            json.loads("".join(self.ld))
            self.ld = None


def check():
    urls = [i.text for i in ET.parse(ROOT / "sitemap.xml").findall(".//{*}loc")]
    assert urls == (ROOT / "sitemap.txt").read_text().splitlines(), "Sitemaps differ"
    assert len(set(urls)) == len(urls), "Duplicate in sitemap"
    assert BASE in urls and BASE + "404.html" not in urls
    pages = {}
    for url in urls + [BASE + "404.html"]:
        assert url.startswith(BASE), url
        path = ROOT / (url[len(BASE):] or "index.html")
        assert path.is_file(), path
        if path.suffix == ".pdf":
            assert path.read_bytes().startswith(b"%PDF-"), path
            continue
        page = pages[url] = Page(path)
        assert page.h1s == page.titles == 1, path
        if path.name == "404.html":
            assert page.noindex
        else:
            assert page.canonicals == [url] and not page.noindex, path
            assert len(page.descriptions) == 1 and page.descriptions[0], path
    linked = {urljoin(BASE, item).split("#")[0] for item in pages[BASE].links}
    assert not set(urls) - linked, ("Missing from homepage", set(urls) - linked)
    for url, page in pages.items():
        for item in page.links:
            dest = urlsplit(urljoin(url, item))
            if dest.netloc != urlsplit(BASE).netloc:
                continue
            path = unquote(dest.path.lstrip("/"))
            target = ROOT / (path or "index.html")
            assert target.is_file(), (url, item)
            if target.suffix == ".html":
                dest_page = pages[BASE + path]
                if dest.fragment:
                    assert unquote(dest.fragment) in dest_page.ids, (url, item)
    print(f"OK: {len(pages)} HTML pages, {len(urls)} sitemap URLs")


if __name__ == "__main__":
    check()
