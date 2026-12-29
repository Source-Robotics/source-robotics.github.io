"""Build a static, version-aware section index from the public manuals and the local Motor GUI guide."""
from __future__ import annotations

import hashlib
import json
import logging
import os
import re
import subprocess
import time
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://docs.source-robotics.com/"
# Inclusion is explicit. Never discover unpublished sites by walking the workspace.
MANUALS = {
    "parol6": ("PAROL6", "PAROL-docs"),
    "msg": ("MSG", "MSG-gripper-docs"),
    "ssg48": ("SSG-48", "SSG48-gripper-docs"),
    "stepfoc": ("STEPFOC", "STEPFOC-docs"),
    "spectral": ("Spectral Micro", "Spectral-BLDC-docs"),
}
LOG = logging.getLogger("mkdocs.manual-search")
_gui = {}


class Sections(HTMLParser):
    """Keep text and real section targets. Never pass markup through to the results UI."""

    def __init__(self, split=False):
        super().__init__()
        self.split = split
        self.sections = [["", [], []]]
        self.heading = False
        self.ignored = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "svg"):
            self.ignored += 1
        if not self.ignored and self.split and tag in ("h1", "h2", "h3"):
            anchor = dict(attrs).get("id")
            if anchor and tag != "h1":
                self.sections.append(["#" + anchor, [], []])
            self.heading = True

    def handle_endtag(self, tag):
        if tag in ("script", "style", "svg"):
            self.ignored = max(0, self.ignored - 1)
        if tag in ("h1", "h2", "h3"):
            self.heading = False

    def handle_data(self, data):
        if not self.ignored:
            self.sections[-1][1 if self.heading else 2].append(data)


def compact(chunks):
    return " ".join(" ".join(chunks).split())


def plain(raw):
    parser = Sections()
    parser.feed(raw)
    parser.close()
    return compact(parser.sections[0][2])


def check_location(location):
    path = unquote(location).partition("#")[0]
    if (path.startswith("/") or re.search(r"[:\\?\x00-\x1f]", path)
            or any(bit in (".", "..") for bit in path.split("/"))):
        raise ValueError(f"Bad manual location {location!r}")


def entries(index):
    rows = []
    seen = set()
    for doc in index["docs"]:
        location = doc["location"]
        check_location(location)
        if location not in seen:
            text = plain(doc.get("text", ""))
            if location.startswith("reference/can/"):
                text = re.sub(r"^ID (\d+)(host|driver) → (host|driver)", r"ID \1 · \2 → \3 · ", text)
                text = text.replace("bytesPython:", "bytes · Python:").replace("bytePython:", "byte · Python:")
            rows.append([location, plain(doc["title"]), text])
            seen.add(location)
    if not rows:
        raise ValueError("Empty manual search index")
    return rows


def releases(versions):
    latest = [v for v in versions if "latest" in v["aliases"]]
    if len(latest) != 1:
        raise ValueError("Expected one latest release")
    names = [v["version"] for v in versions]
    if len(set(names)) != len(names) or not all(re.fullmatch(r"\d+(\.\d+)*", v) for v in names):
        raise ValueError("Unexpected manual version")
    newest = latest[0]["version"]
    return [newest, *[v for v in names if v != newest]]


def published(repo, path):
    url = f"{ORIGIN}{repo}/{path}"
    for delay in (0, 1, 3):
        time.sleep(delay)
        try:
            with urlopen(url, timeout=15) as response:
                return json.load(response)
        except (OSError, ValueError):
            if delay == 3:
                raise


def snapshot(repo, path):
    folder = ROOT.parent / repo
    result = subprocess.run(
        ["git", "-c", "safe.directory=" + folder.as_posix(), "-C", str(folder),
         "show", "origin/gh-pages:" + path], check=True, capture_output=True,
        env={**os.environ, "GIT_NO_LAZY_FETCH": "1", "GIT_TERMINAL_PROMPT": "0"},
    )
    return json.loads(result.stdout)


def js(value):
    # All strings are data, even when a manual contains a script example.
    return json.dumps(value, ensure_ascii=True, separators=(",", ":")).replace("<", "\\u003c")


def write_pack(out, key, version, rows, facts=None):
    raw = js([rows, facts])
    digest = hashlib.sha256(raw.encode()).hexdigest()[:14]
    file = f"{key}-{version}-{digest}.js"
    # Same lazy loader works for a static Pages deployment and a downloaded file:// preview.
    (out / file).write_text(f"window.srManualPacks[{js(file)}]={raw};\n", encoding="utf-8")
    return {"version": version, "file": file, "pages": len({r[0].partition("#")[0] for r in rows})}


def verified_facts(key, release, rows, read, repo):
    """Never carry an old lookup card into a new release, including a retagged build."""
    path = ROOT / "firmware-reference.json"
    if not path.is_file():
        return None
    facts = json.loads(path.read_text(encoding="utf-8")).get(key)
    if not facts or facts["version"] != release:
        return None
    schema = read(repo, f"{release}/assets/can/protocol-V{release}.json")
    if (schema["firmware"] != "V" + release or len(schema["commit"]) < 10
            or not facts["commit"].startswith(schema["commit"])):
        raise ValueError(f"{repo} protocol and lookup have different firmware sources")
    # Match the generated reference and the section destination before advertising a lookup.
    targets = {loc: text for loc, _, text in rows}
    return {**facts, "parameters": [
        p for p in facts["parameters"] if p["symbol"] in targets.get(p["location"], "")
    ]}


def build(out, local, mode):
    if mode not in ("auto", "local", "published"):
        raise ValueError("SR_SEARCH must be auto, local or published")
    if mode == "published" and os.environ.get("SR_OFFLINE") == "1":
        raise ValueError("Cannot fetch published manuals in offline mode")
    read = published if mode == "published" else snapshot
    out.mkdir(parents=True, exist_ok=True)
    catalog = []
    for key, (title, repo) in MANUALS.items():
        if mode == "auto" and not (ROOT.parent / repo / ".git").exists():
            continue
        versions = releases(read(repo, "versions.json"))
        packs = []
        for version in versions:
            rows = entries(read(repo, f"{version}/search/search_index.json"))
            facts = verified_facts(key, version, rows, read, repo) if not packs else None
            packs.append(write_pack(out, key, version, rows, facts))
        catalog.append({"key": key, "title": title, "base": ORIGIN + repo + "/", "packs": packs})
    if local:
        rows = [r for page in sorted(local) for r in local[page]]
        catalog.append({"key": "gui", "title": "Motor GUI", "base": "",
                        "packs": [write_pack(out, "gui", "current", rows)]})
    if not catalog:
        raise ValueError("No searchable documents")
    (out / "catalog.js").write_text(
        "window.srManualPacks=Object.create(null);\nwindow.srManuals=" + js(catalog) + ";\n", encoding="utf-8")
    LOG.info("Indexed %d guides, %d current pages across %d release packs", len(catalog),
             sum(c["packs"][0]["pages"] for c in catalog), sum(len(c["packs"]) for c in catalog))
    return catalog


def on_pre_build(config):
    _gui.clear()


def on_page_content(html, page, config, files):
    if page.file.src_uri.startswith("motor-gui/"):
        parser = Sections(split=True)
        parser.feed(html)
        parser.close()
        _gui[page.url] = [[page.url + anchor, compact(title) or page.title, compact(body)]
                          for anchor, title, body in parser.sections]


def on_post_build(config):
    build(Path(config.site_dir) / "assets" / "manual-search", _gui, os.getenv("SR_SEARCH", "auto"))
