"""Build the two product tools from the manuals and verified, public release assets."""
from __future__ import annotations

import hashlib
import json
import os
import re
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from pathlib import Path
from urllib.request import Request, urlopen

import yaml

ROOT = Path(__file__).resolve().parents[1]
DOCS = "https://docs.source-robotics.com/"
GH = "https://github.com/Source-Robotics/"
# No workspace discovery. Driver keys also determine which binary a gripper uses.
PRODUCTS = {
    "stepfoc": ("STEPFOC", "STEPFOC-docs", "stepfoc"),
    "spectral": ("Spectral Micro", "Spectral-BLDC-docs", "spectral"),
    "parol6": ("PAROL6", "PAROL-docs", None),
    "msg": ("MSG", "MSG-gripper-docs", "stepfoc"),
    "ssg48": ("SSG-48", "SSG48-gripper-docs", "spectral"),
}
REPOS = {
    "stepfoc": "STEPFOC-stepper-controller", "spectral": "Spectral-Micro-BLDC-controller",
    "msg": "MSG-compliant-AI-stepper-gripper", "ssg48": "SSG-48-adaptive-electric-gripper",
    "parol6": "PAROL6-Desktop-robot-arm",
}
PREFIX = {"stepfoc": "stepfoc", "spectral": "spectral-bldc"}
# Only combinations explicitly described as usable with fewer features.
LIMITED = {"112": ("1.23", "0.8.0"), "111": ("1.22", "0.7.0"), "110": ("1.21", "")}
PAGES = ("downloads.md", "compatibility.md")
_catalog = None


def fetch(url, limit=1_000_000):
    for delay in (0, 1, 3):
        time.sleep(delay)
        try:
            with urlopen(Request(url, headers={"User-Agent": "Source-Robotics-docs"}), timeout=18) as res:
                data = res.read(limit + 1)
            if not data or len(data) > limit:
                raise ValueError(f"Unexpected download size at {url}")
            return data
        except OSError:
            if delay == 3:
                raise


def number(value):
    if not re.fullmatch(r"\d+(?:\.\d+)*", str(value)):
        raise ValueError(f"Invalid release number {value!r}")
    return str(value)


def software(text, partial=""):
    """Read only the explicit range at the start of the documented requirement."""
    match = re.match(r"^(\d+(?:\.\d+)+)(?: or newer| to (\d+(?:\.\d+)+))\b", text)
    if not match or (partial and partial not in text):
        raise ValueError(f"Review the compatibility rule for {text}")
    return dict(min=match[1], max=match[2], partial=partial, note=text)


def image(driver, v, meta, blob, protocol):
    name = f"{PREFIX[driver]}-firmware-V{number(v)}.bin"
    base = f"{GH}{REPOS[driver]}/releases/download/V{v}/"
    sha = hashlib.sha256(blob).hexdigest()
    if not (meta["version"] == protocol["firmware"] == "V" + v and meta["firmware"] == name
            and meta["target"] == "STM32F103CB" and meta["app_base_address"] == "0x08003000"
            and 0 < meta["size"] == len(blob) <= 118784 and meta["sha256"] == sha
            and re.fullmatch(r"[a-f0-9]{40}", meta["commit"]) and len(protocol["commit"]) >= 10
            and meta["commit"].startswith(protocol["commit"])):
        raise ValueError(f"{driver} V{v} binary, manifest and CAN source disagree")
    return dict(url=base + name, manifest=base + "firmware.json", size=len(blob), sha256=sha, commit=meta["commit"])


def download(pair):
    driver, v = pair
    base = f"{GH}{REPOS[driver]}/releases/download/V{v}/"
    protocol = json.loads(fetch(f"{DOCS}{PRODUCTS[driver][1]}/{v}/assets/can/protocol-V{v}.json"))
    meta = json.loads(fetch(base + "firmware.json", 8192))
    blob = fetch(f"{base}{PREFIX[driver]}-firmware-V{v}.bin", 118784)
    return pair, image(driver, v, meta, blob, protocol)


def product(key, versions, table):
    name, repo, driver = PRODUCTS[key]
    docs = number(versions["docs_version"])
    fw = versions["firmware"]
    current = number(fw.get("version", docs))
    if fw["repository"] != GH + REPOS[driver or key] or fw["tag"] != "V" + current:
        raise ValueError(f"{name} has a different firmware source")
    releases = []
    for row in table["rows"]:
        v = number(row["firmware" if driver else "release"])
        if driver and int(v) < 109:  # Older protocols have no comparable download metadata.
            continue
        if not isinstance(row["date"], date) or (driver and v == current and row["date"] != fw.get("released")):
            raise ValueError(f"{name} V{v} compatibility date does not match the published release")
        if driver == key:
            boards = [row["pcb"]]
        elif driver:
            boards = re.findall(r"V[\d.]+", row["gripper"].split("(")[0])
        else:
            boards = re.findall(r"v[\d.]+", row["board"])
        py, gui = LIMITED.get(v, ("", "")) if driver == key else ("", "")
        entry = dict(version=v, date=str(row["date"]), boards=boards, python=software(row["python"], py),
                     hardware=row.get("pcb") or row.get("gripper") or row.get("board"))
        if driver:
            entry["bootloader"] = row["bootloader"]
            if driver == key:
                entry["gui"] = software(row["motor_gui"], gui)
        else:
            entry.update(firmware=row["firmware"], grippers=row["grippers"], commander=row["commander"])
        releases.append(entry)
    names = [r["version"] for r in releases]
    if not names or names[0] != current or len(set(names)) != len(names):
        raise ValueError(f"{name} requires one leading compatibility row for V{current}")
    item = dict(key=key, title=name, driver=driver, manual=DOCS + repo + "/", docs=docs,
                repo=GH + REPOS[key], source=GH + REPOS[driver or key], releases=releases)
    if driver == key:
        sw = versions["software"]
        item["python"] = number(sw["python_library"]["tag"].removeprefix("v"))
        item["boot"] = number(sw["bootloader"]["tag"].removeprefix("V"))
    if not driver:
        item["python"] = number(versions["software"]["python_api"]["tag"].removeprefix("v"))
    if "robot_descriptions" in versions.get("models", {}):
        item["models"] = number(versions["models"]["robot_descriptions"]["tag"].removeprefix("v"))
    return item


def read_product(key, published):
    repo = PRODUCTS[key][1]

    def read(name):
        if published:
            return fetch(f"https://raw.githubusercontent.com/Source-Robotics/{repo}/main/{name}")
        return (ROOT.parent / repo / name).read_bytes()

    item = product(key, yaml.safe_load(read("versions.yml")), yaml.safe_load(read("compatibility.yml")))
    if published:
        versions = json.loads(fetch(item["manual"] + "versions.json"))
        if [v["version"] for v in versions if "latest" in v["aliases"]] != [item["docs"]]:
            raise ValueError(f"{repo} has not published the pinned manual yet")
    return item


def build(mode):
    published = mode == "published"
    keys = [k for k, (_, repo, _) in PRODUCTS.items()
            if mode != "auto" or (ROOT.parent / repo / "versions.yml").is_file()]
    with ThreadPoolExecutor(5) as pool:
        items = dict(zip(keys, pool.map(lambda key: read_product(key, published), keys)))
        pairs = [(k, r["version"]) for k in PREFIX if k in items for r in items[k]["releases"]]
        binaries = dict(pool.map(download, pairs)) if published else {}
    for p in items.values():
        driver = p["driver"]
        if not driver:
            continue
        if driver not in items:
            if mode == "auto":
                continue
            raise ValueError("Missing driver for " + p["title"])
        parent = items[driver]
        p.update(python=parent["python"], boot=parent["boot"])
        for r in p["releases"]:
            v = r["version"]
            source = next((x for x in parent["releases"] if x["version"] == v), None)
            if not source or source["date"] != r["date"]:
                raise ValueError(f"{p['title']} V{v} differs from its driver")
            if published:
                r["binary"] = binaries[driver, v]
    return [p for p in items.values() if "python" in p]


def on_pre_build(config):
    global _catalog
    _catalog = None


def on_page_content(html, page, config, files):
    global _catalog
    if page.file.src_uri not in PAGES:
        return html
    if _catalog is None:
        mode = os.getenv("SR_SEARCH", "auto")
        if mode == "published" and os.getenv("SR_OFFLINE") == "1":
            raise ValueError("Offline preview cannot request published files")
        _catalog = json.dumps(build(mode), separators=(",", ":"), ensure_ascii=True).replace("<", "\\u003c")
    return html + '<script type="application/json" id="rc-data">' + _catalog + '</script>'


def on_post_build(config):
    if _catalog:
        (Path(config.site_dir) / "assets" / "releases.json").write_text(_catalog + "\n", encoding="utf-8")
